import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';
import cookieParser from 'cookie-parser';
import { createClient } from '@supabase/supabase-js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Supabase Setup
const supabaseUrl = process.env.SUPABASE_URL || '';
const supabaseKey = process.env.SUPABASE_ANON_KEY || '';

if (!supabaseUrl || !supabaseKey) {
  console.warn('Missing SUPABASE_URL or SUPABASE_ANON_KEY env variables.');
}

export const supabase = createClient(supabaseUrl, supabaseKey);

// Admin client for database writes
const supabaseAdmin = createClient(
  supabaseUrl,
  process.env.SUPABASE_SERVICE_ROLE_KEY || ''
);

// AI Logic
import { generateAIRoadmap } from './gemini';

// Helper to get titles
const getTitleForLevel = (level: number) => {
  if (level >= 50) return 'Nexus Sovereign';
  if (level >= 40) return 'Legendary Architect';
  if (level >= 30) return 'Cyber Master';
  if (level >= 20) return 'Tech Titan';
  if (level >= 10) return 'Elite Developer';
  if (level >= 5) return 'Senior Coder';
  return 'Apprentice Coder';
};

// Log Daily Activity and Handle Streaks
async function logActivity(userId: string, xpGained: number) {
  const today = new Date().toISOString().split('T')[0];
  
  try {
    // 1. Update/Insert Daily Activity
    const { data: activity } = await supabaseAdmin
      .from('user_activity')
      .select('*')
      .eq('user_id', userId)
      .eq('activity_date', today)
      .single();

    if (activity) {
      await supabaseAdmin
        .from('user_activity')
        .update({ xp_gained: activity.xp_gained + xpGained })
        .eq('id', activity.id);
    } else {
      await supabaseAdmin
        .from('user_activity')
        .insert({ user_id: userId, activity_date: today, xp_gained: xpGained });
        
      // 2. Update Streak if it's a new day
      const { data: user } = await supabaseAdmin.from('profiles').select('*').eq('id', userId).single();
      if (user) {
        const lastActive = user.last_active_at ? new Date(user.last_active_at).toISOString().split('T')[0] : null;
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayStr = yesterday.toISOString().split('T')[0];

        let newStreak = user.streak || 0;
        if (lastActive === yesterdayStr) {
          newStreak += 1;
        } else if (lastActive !== today) {
          newStreak = 1;
        }

        const longestStreak = Math.max(newStreak, user.longest_streak || 0);
        
        await supabaseAdmin
          .from('profiles')
          .update({ 
            streak: newStreak, 
            longest_streak: longestStreak,
            last_active_at: new Date().toISOString()
          })
          .eq('id', userId);
      }
    }
    
    // Always refresh last_active_at to ensure presence is tracked
    await supabaseAdmin
      .from('profiles')
      .update({ last_active_at: new Date().toISOString() })
      .eq('id', userId);

  } catch (err) {
    console.error("Failed to log activity:", err);
  }
}

// Middleware
app.use(helmet());
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:3000',
  credentials: true
}));
app.use(morgan('dev'));
app.use(express.json());
app.use(cookieParser());

// AI Roadmap Generation
app.post('/api/generate-roadmap', async (req, res) => {
  const { topic } = req.body;
  if (!topic) return res.status(400).json({ error: 'Topic is required' });

  try {
    console.log(`Generating AI Roadmap for: ${topic}...`);
    const roadmapData = await generateAIRoadmap(topic);

    // 1. Insert Roadmap
    const { data: roadmap, error: rmError } = await supabaseAdmin
      .from('roadmaps')
      .insert({
        title: roadmapData.title,
        description: roadmapData.description,
        slug: `${topic.toLowerCase().replace(/ /g, '-')}-${Math.random().toString(36).substring(2, 7)}`,
        category: roadmapData.category,
        icon_key: 'Sparkles',
        accent_color: 'violet',
        difficulty: roadmapData.difficulty,
        estimated_hours: roadmapData.estimatedHours,
        is_custom: true
      })
      .select()
      .single();

    if (rmError) throw rmError;

    // 2. Insert Quests
    const questsToInsert = roadmapData.quests.map((q: any) => ({
      roadmap_id: roadmap.id,
      title: q.title,
      short_description: q.shortDescription,
      description: q.description,
      xp_reward: q.xpReward,
      estimated_minutes: q.estimatedMinutes,
      position_x: q.position.x,
      position_y: q.position.y,
      tasks: q.tasks,
      resources: q.resources,
      quiz: q.quiz,
      prerequisite_ids: [] // We'll handle dependencies in a future update
    }));

    const { error: qError } = await supabaseAdmin
      .from('quests')
      .insert(questsToInsert);

    if (qError) throw qError;

    res.json({ success: true, slug: roadmap.slug });
  } catch (error: any) {
    console.error('Generation Failed:', error);
    res.status(500).json({ error: error.message });
  }
});

// Quest Completion & Leveling
app.post('/api/submit-task', async (req, res) => {
  const { userId, questId, taskId, githubUrl } = req.body;
  if (!userId || !questId || !taskId || !githubUrl) return res.status(400).json({ error: 'Missing requirements' });

  try {
    // 1. Fetch current progress and quest details
    const [progressRes, questRes] = await Promise.all([
      supabaseAdmin.from('user_progress').select('*').eq('user_id', userId).eq('quest_id', questId).maybeSingle(),
      supabaseAdmin.from('quests').select('*').eq('id', questId).single()
    ]);

    const progress = progressRes.data;
    const quest = questRes.data;

    if (!quest) throw new Error('Quest not found');

    const currentSubmissions = progress?.task_submissions || {};
    const newSubmissions = { ...currentSubmissions, [taskId]: githubUrl };

    // 2. Determine if all tasks are shipped
    const allTaskIds = quest.tasks.map((t: any) => typeof t === 'object' ? (t.id || t.label) : t);
    const allTasksDone = allTaskIds.every((id: string) => !!newSubmissions[id]);

    let updateData: any = {
      task_submissions: newSubmissions,
      github_url: githubUrl // Store latest as main ref
    };

    // 3. Upsert progress (Don't auto-complete yet!)
    const { error: upError } = await supabaseAdmin
      .from('user_progress')
      .upsert({
        user_id: userId,
        quest_id: questId,
        ...updateData
      }, { onConflict: 'user_id, quest_id' });

    if (upError) throw upError;

    // Log activity for shipping a build
    await logActivity(userId, 0);

    res.json({ 
      success: true, 
      allTasksDone, 
      submissions: newSubmissions
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/complete-quest', async (req, res) => {
  const { questId, userId, xpReward, github_url } = req.body;
  
  try {
    // 1. Record progress
    const { error: prError } = await supabaseAdmin
      .from('user_progress')
      .upsert({
        user_id: userId,
        quest_id: questId,
        completed_at: new Date().toISOString(),
        status: 'completed',
        github_url: github_url
      });

    if (prError) throw prError;

    // Log the activity!
    await logActivity(userId, xpReward);

    // 2. Update User XP & Level
    const { data: profile, error: pfError } = await supabaseAdmin
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();

    if (pfError) throw pfError;

    let newXp = (profile.xp || 0) + xpReward;
    let newLevel = profile.level || 1;
    let leveledUp = false;

    // Simple Leveling Logic: 500 XP per level
    const targetLevel = Math.floor(newXp / 500) + 1;
    if (targetLevel > newLevel) {
      newLevel = targetLevel;
      leveledUp = true;
    }

    const { error: upError } = await supabaseAdmin
      .from('profiles')
      .update({ xp: newXp, level: newLevel })
      .eq('id', userId);

    if (upError) throw upError;

    // Log activity
    await logActivity(userId, xpReward);

    // 3. Check for Badges (Automated Milestones)
    const { data: userBadges } = await supabaseAdmin.from('user_badges').select('badge_id').eq('user_id', userId);
    const ownedBadgeIds = new Set((userBadges || []).map(b => b.badge_id));
    
    const badgesToAward = [];
    
    // Milestone: First Quest
    if (!ownedBadgeIds.has('first-quest')) badgesToAward.push('first-quest');
    // Milestone: Level 2
    if (newLevel >= 2 && !ownedBadgeIds.has('level-2')) badgesToAward.push('level-2');
    // Milestone: 1000 XP
    if (newXp >= 1000 && !ownedBadgeIds.has('xp-1000')) badgesToAward.push('xp-1000');

    // 4. Technology Specialization Badge (Retroactive)
    const { data: quest } = await supabaseAdmin.from('quests').select('title, badge_id, roadmap_id').eq('id', questId).single();
    if (quest) {
      if (quest.badge_id) {
        badgesToAward.push(quest.badge_id);
      } else {
        // Forge a retroactive badge
        const { data: newBadge } = await supabaseAdmin.from('badges').insert({
          name: `${quest.title} Specialist`,
          icon_key: "Zap",
          description: `Mastered the ${quest.title} technology chain`,
          rarity: "rare",
          requirement: `Complete the ${quest.title} technology`
        }).select().single();
        
        if (newBadge) {
          await supabaseAdmin.from('quests').update({ badge_id: newBadge.id }).eq('id', questId);
          badgesToAward.push(newBadge.id);
        }
      }
    }

    // 3. Check for Roadmap Completion Badge
    const { data: currentQuest } = await supabaseAdmin.from('quests').select('roadmap_id').eq('id', questId).single();
    if (currentQuest?.roadmap_id) {
      const { data: roadmap } = await supabaseAdmin
        .from('roadmaps')
        .select('title, badge_id')
        .eq('id', currentQuest.roadmap_id)
        .single();
      
      const { data: allQuests } = await supabaseAdmin
        .from('quests')
        .select('id')
        .eq('roadmap_id', currentQuest.roadmap_id);
      
      const { data: userProgress } = await supabaseAdmin
        .from('user_progress')
        .select('quest_id')
        .eq('user_id', userId)
        .eq('status', 'completed');
      
      const completedIds = new Set(userProgress?.map(p => p.quest_id) || []);
      const isRoadmapComplete = allQuests?.every(q => completedIds.has(q.id));

      if (isRoadmapComplete && roadmap) {
        if (roadmap.badge_id) {
          badgesToAward.push(roadmap.badge_id);
        } else {
          // Forge a retroactive roadmap badge
          const { data: newRmBadge } = await supabaseAdmin.from('badges').insert({
            name: `${roadmap.title} Sovereign`,
            icon_key: "Award",
            description: `Mastered the entire ${roadmap.title} curriculum`,
            rarity: "legendary",
            requirement: `Complete all missions in ${roadmap.title}`
          }).select().single();

          if (newRmBadge) {
            await supabaseAdmin.from('roadmaps').update({ badge_id: newRmBadge.id }).eq('id', currentQuest.roadmap_id);
            badgesToAward.push(newRmBadge.id);
          }
        }
      }
    }

    const earnedBadges = [];
    for (const badgeId of badgesToAward) {
      const { data: badge } = await supabaseAdmin.from('user_badges').upsert({
        user_id: userId,
        badge_id: badgeId,
        awarded_at: new Date().toISOString()
      }, { onConflict: 'user_id, badge_id' }).select('badge_id, badges(*)').single();
      
      if (badge?.badges) {
        earnedBadges.push(badge.badges);
      }
    }

    res.json({ 
      success: true, 
      xpGained: xpReward, 
      totalXp: newXp, 
      level: newLevel,
      leveledUp,
      newBadges: earnedBadges
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Quiz Verification
app.post('/api/submit-quiz', async (req, res) => {
  const { questId, userId, answers } = req.body;
  
  try {
    const { data: quest, error: qError } = await supabaseAdmin
      .from('quests')
      .select('*')
      .eq('id', questId)
      .single();

    if (qError) throw qError;

    const quiz = quest.quiz || [];
    let correctCount = 0;
    const total = quiz.length;

    quiz.forEach((q: any) => {
      if (answers[q.id] === q.correctOptionId) {
        correctCount++;
      }
    });

    const score = (correctCount / total) * 100;
    const passed = score >= 70;

    let xpAwarded = 0;
    let leveledUp = false;
    let newLevel = 0;
    let updatedUser = null;
    let earnedBadges: any[] = [];

    if (passed) {
      // 1. Mark quest as completed
      await supabaseAdmin
        .from('user_progress')
        .upsert({
          user_id: userId,
          quest_id: questId,
          status: 'completed',
          completed_at: new Date().toISOString()
        }, { onConflict: 'user_id, quest_id' });

      // 2. Award XP
      xpAwarded = quest.xp_reward;
      const { data: user } = await supabaseAdmin.from('profiles').select('*').eq('id', userId).single();
      if (user) {
        const totalXp = (user.xp || 0) + xpAwarded;
        const level = Math.floor(totalXp / 1000) + 1;
        const leveled = level > (user.level || 1);
        
        const { data: upUser } = await supabaseAdmin
          .from('profiles')
          .update({ 
            xp: totalXp, 
            level,
            title: leveled ? getTitleForLevel(level) : user.title
          })
          .eq('id', userId)
          .select()
          .single();
          
        updatedUser = upUser;
        leveledUp = leveled;
        newLevel = level;

        // Log activity
        await logActivity(userId, xpAwarded);

        // 3. Check for Badges
        const { data: userBadges } = await supabaseAdmin.from('user_badges').select('badge_id').eq('user_id', userId);
        const ownedBadgeIds = new Set((userBadges || []).map(b => b.badge_id));
        const badgesToAward = [];

        // Milestone: First Quest
        if (!ownedBadgeIds.has('first-quest')) badgesToAward.push('first-quest');
        
        // 4. Technology Specialization Badge (Retroactive)
        const { data: quest } = await supabaseAdmin.from('quests').select('title, badge_id, roadmap_id').eq('id', questId).single();
        if (quest) {
          if (quest.badge_id) {
            badgesToAward.push(quest.badge_id);
          } else {
            const { data: newBadge } = await supabaseAdmin.from('badges').insert({
              name: `${quest.title} Specialist`,
              icon_key: "Zap",
              description: `Mastered the ${quest.title} technology chain`,
              rarity: "rare",
              requirement: `Complete the ${quest.title} technology`
            }).select().single();
            if (newBadge) {
              await supabaseAdmin.from('quests').update({ badge_id: newBadge.id }).eq('id', questId);
              badgesToAward.push(newBadge.id);
            }
          }

          // 5. Course Mastery Badge (Retroactive)
          if (quest.roadmap_id) {
            const { data: roadmap } = await supabaseAdmin.from('roadmaps').select('title, badge_id').eq('id', quest.roadmap_id).single();
            const { data: allQuests } = await supabaseAdmin.from('quests').select('id').eq('roadmap_id', quest.roadmap_id);
            const { data: userProgress } = await supabaseAdmin.from('user_progress').select('quest_id').eq('user_id', userId).eq('status', 'completed');
            
            const completedIds = new Set(userProgress?.map(p => p.quest_id) || []);
            const isRoadmapComplete = allQuests?.every(q => completedIds.has(q.id));

            if (isRoadmapComplete && roadmap) {
              if (roadmap.badge_id) {
                badgesToAward.push(roadmap.badge_id);
              } else {
                const { data: newRmBadge } = await supabaseAdmin.from('badges').insert({
                  name: `${roadmap.title} Sovereign`,
                  icon_key: "Award",
                  description: `Mastered the entire ${roadmap.title} curriculum`,
                  rarity: "legendary",
                  requirement: `Complete all missions in ${roadmap.title}`
                }).select().single();
                if (newRmBadge) {
                  await supabaseAdmin.from('roadmaps').update({ badge_id: newRmBadge.id }).eq('id', quest.roadmap_id);
                  badgesToAward.push(newRmBadge.id);
                }
              }
            }
          }
        }

        for (const badgeId of badgesToAward) {
          const { data: badge } = await supabaseAdmin.from('user_badges').upsert({
            user_id: userId,
            badge_id: badgeId,
            awarded_at: new Date().toISOString()
          }, { onConflict: 'user_id, badge_id' }).select('badge_id, badges(*)').single();
          
          if (badge?.badges) {
            earnedBadges.push(badge.badges);
          }
        }
      }
    }

    res.json({ 
      passed, 
      score, 
      correctCount,
      total,
      xpAwarded,
      leveledUp,
      newLevel,
      user: updatedUser,
      newBadges: earnedBadges
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Heatmap Data
app.get('/api/activity/:userId', async (req, res) => {
  const { userId } = req.params;
  try {
    const { data: activity, error } = await supabaseAdmin
      .from('user_activity')
      .select('activity_date, xp_gained')
      .eq('user_id', userId)
      .order('activity_date', { ascending: true });

    if (error) throw error;
    res.json(activity || []);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});


// Admin Intelligence
app.get('/api/admin/stats', async (req, res) => {
  try {
    const { count: userCount } = await supabaseAdmin.from('profiles').select('*', { count: 'exact', head: true });
    const { count: roadmapCount } = await supabaseAdmin.from('roadmaps').select('*', { count: 'exact', head: true });
    const { data: xpData } = await supabaseAdmin.from('profiles').select('xp');
    
    const totalXp = (xpData || []).reduce((sum, p) => sum + (p.xp || 0), 0);
    
    res.json({
      totalUsers: userCount || 0,
      totalRoadmaps: roadmapCount || 0,
      totalXpAwarded: totalXp,
      systemHealth: '100%'
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/admin/users', async (req, res) => {
  try {
    // 1. Fetch profiles
    const { data: profiles, error: pError } = await supabaseAdmin
      .from('profiles')
      .select('*')
      .order('joined_at', { ascending: false });

    if (pError) throw pError;

    // 2. Fetch progress counts
    const { data: progress, error: prError } = await supabaseAdmin
      .from('user_progress')
      .select('user_id')
      .eq('status', 'completed');

    if (prError) throw prError;

    // 3. Map progress to profiles
    const usersWithProgress = profiles.map(p => ({
      ...p,
      completed_count: progress.filter(pr => pr.user_id === p.id).length
    }));

    res.json(usersWithProgress);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/admin/submissions', async (req, res) => {
  try {
    const { data: submissions, error } = await supabaseAdmin
      .from('user_progress')
      .select(`
        *,
        profiles:user_id(username, email),
        quests:quest_id(title)
      `)
      .not('github_url', 'is', null)
      .order('completed_at', { ascending: false });

    if (error) throw error;
    res.json(submissions);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/admin/roadmaps', async (req, res) => {
  const { roadmap, quests } = req.body;
  
  try {
    // 1. Create Roadmap
    // Decouple badge fields from roadmap table insert
    const { badge_name, badge_icon, ...roadmapData } = roadmap;
    
    const { data: rm, error: rmError } = await supabaseAdmin
      .from('roadmaps')
      .insert({
        ...roadmapData,
        slug: roadmap.title.toLowerCase().replace(/ /g, '-'),
        is_custom: false
      })
      .select()
      .single();

    if (rmError) throw rmError;

    // 1b. Handle Roadmap Badge
    if (badge_name) {
      const { data: badge } = await supabaseAdmin.from('badges').insert({
        name: badge_name,
        icon_key: badge_icon || "Award",
        description: `Mastered the ${roadmap.title} roadmap`,
        rarity: "legendary",
        requirement: `Complete all quests in ${roadmap.title}`
      }).select().single();
      
      if (badge) {
        await supabaseAdmin.from('roadmaps').update({ badge_id: badge.id }).eq('id', rm.id);
      }
    }

    // 2. Create Quests
    for (const [i, q] of quests.entries()) {
      // Decouple badge fields from quest table insert
      const { badge_name: qBadgeName, badge_icon: qBadgeIcon, ...questData } = q;

      const { data: qResult, error: qError } = await supabaseAdmin
        .from('quests')
        .insert({
          ...questData,
          roadmap_id: rm.id,
          position_x: 400,
          position_y: 100 + (i * 150),
        })
        .select()
        .single();

      if (qError) throw qError;

      // 2b. Handle Quest Badge
      if (qBadgeName) {
        const { data: qBadge } = await supabaseAdmin.from('badges').insert({
          name: qBadgeName,
          icon_key: qBadgeIcon || "Zap",
          description: `Specialized in ${q.title}`,
          rarity: "rare",
          requirement: `Complete the ${q.title} technology`
        }).select().single();

        if (qBadge) {
          await supabaseAdmin.from('quests').update({ badge_id: qBadge.id }).eq('id', qResult.id);
        }
      }
    }

    res.json({ success: true, roadmap: rm });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.patch('/api/admin/roadmaps/:id', async (req, res) => {
  const { id } = req.params;
  const { roadmap, quests } = req.body;
  console.log(`[ADMIN] Starting roadmap update for ID: ${id}`);
  
  try {
    // 1. Update Roadmap
    console.log(`[ADMIN] Final roadmap payload for Supabase:`, {
      title: roadmap.title,
      slug: roadmap.title.toLowerCase().replace(/ /g, '-'),
      estimated_hours: roadmap.estimated_hours || roadmap.estimatedHours
    });
    // 1. Update Roadmap
    // Decouple badge fields
    const { badge_name, badge_icon, ...roadmapData } = roadmap;

    const { error: rmError } = await supabaseAdmin
      .from('roadmaps')
      .update({
        title: roadmapData.title,
        description: roadmapData.description,
        category: roadmapData.category,
        difficulty: roadmapData.difficulty,
        estimated_hours: roadmapData.estimated_hours || roadmapData.estimatedHours,
        icon_key: roadmapData.icon_key || roadmapData.iconKey,
        accent_color: roadmapData.accent_color || roadmapData.accentColor,
        slug: roadmapData.title.toLowerCase().replace(/ /g, '-')
      })
      .eq('id', id);

    if (rmError) throw rmError;

    // Handle Roadmap Badge Update
    if (badge_name) {
      // Find existing badge_id
      const { data: currentRm } = await supabaseAdmin.from('roadmaps').select('badge_id').eq('id', id).single();
      if (currentRm?.badge_id) {
        await supabaseAdmin.from('badges').update({
          name: badge_name,
          icon_key: badge_icon || "Award"
        }).eq('id', currentRm.badge_id);
      } else {
        const { data: newBadge } = await supabaseAdmin.from('badges').insert({
          name: badge_name,
          icon_key: badge_icon || "Award",
          description: `Mastered the ${roadmapData.title} roadmap`,
          rarity: "legendary",
          requirement: `Complete all quests in ${roadmapData.title}`
        }).select().single();
        if (newBadge) {
          await supabaseAdmin.from('roadmaps').update({ badge_id: newBadge.id }).eq('id', id);
        }
      }
    }

    // 2. Update Quests (Delete & Re-insert strategy)
    await supabaseAdmin.from('quests').delete().eq('roadmap_id', id);

    for (const [i, q] of quests.entries()) {
      const { badge_name: qBadgeName, badge_icon: qBadgeIcon, ...questData } = q;
      
      const { data: newQ, error: qError } = await supabaseAdmin
        .from('quests')
        .insert({
          ...questData,
          roadmap_id: id,
          position_x: 400,
          position_y: 100 + (i * 150),
        })
        .select()
        .single();

      if (qError) throw qError;

      // Handle Quest Badge Update
      if (qBadgeName && newQ) {
        const { data: qBadge } = await supabaseAdmin.from('badges').insert({
          name: qBadgeName,
          icon_key: qBadgeIcon || "Zap",
          description: `Specialized in ${q.title}`,
          rarity: "rare",
          requirement: `Complete the ${q.title} technology`
        }).select().single();

        if (qBadge) {
          await supabaseAdmin.from('quests').update({ badge_id: qBadge.id }).eq('id', newQ.id);
        }
      }
    }
    console.log(`[ADMIN] New quests inserted successfully.`);

    res.json({ success: true });
  } catch (error: any) {
    console.error("[ADMIN] PATCH Roadmap Error:", error);
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/admin/roadmaps/:id', async (req, res) => {
  const { id } = req.params;
  console.log(`[ADMIN] Deleting roadmap ID: ${id}`);
  
  try {
    const { error } = await supabaseAdmin
      .from('roadmaps')
      .delete()
      .eq('id', id);

    if (error) throw error;
    console.log(`[ADMIN] Roadmap ${id} successfully deleted.`);
    res.json({ success: true });
  } catch (error: any) {
    console.error("[ADMIN] DELETE Roadmap Error:", error);
    res.status(500).json({ error: error.message });
  }
});

// Health Check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Routes
app.get('/', (req, res) => {
  res.send('DevQuest API is running');
});

// Base Badge Seeding
async function seedBadges() {
  const baseBadges = [
    { id: 'first-quest', name: 'First Quest', icon_key: 'Trophy', description: 'Completed your first quest!', rarity: 'common', requirement: 'Complete any quest' },
    { id: 'level-2', name: 'Level 2 Explorer', icon_key: 'Zap', description: 'Reached Level 2!', rarity: 'uncommon', requirement: 'Reach Level 2' },
    { id: 'xp-1000', name: 'XP Millennium', icon_key: 'Medal', description: 'Earned 1000 XP!', rarity: 'rare', requirement: 'Accumulate 1000 XP' }
  ];

  try {
    for (const b of baseBadges) {
      await supabaseAdmin.from('badges').upsert(b, { onConflict: 'id' });
    }
    console.log('✅ Base badges seeded');
  } catch (err) {
    console.error('Failed to seed badges:', err);
  }
}

// Start Server
app.listen(PORT, async () => {
  console.log(`Server running on http://localhost:${PORT}`);
  await seedBadges();
});
