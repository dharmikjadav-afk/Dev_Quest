-- DevQuest Database Schema for Supabase

-- 1. Profiles (User data extension)
CREATE TABLE profiles (
  id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
  username TEXT UNIQUE NOT NULL,
  email TEXT UNIQUE NOT NULL,
  avatar_url TEXT,
  xp INTEGER DEFAULT 0,
  level INTEGER DEFAULT 1,
  title TEXT DEFAULT 'Apprentice Coder',
  streak INTEGER DEFAULT 0,
  longest_streak INTEGER DEFAULT 0,
  joined_at TIMESTAMPTZ DEFAULT NOW(),
  last_active_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Roadmaps
CREATE TABLE roadmaps (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  category TEXT NOT NULL, -- fullstack, devops, etc.
  icon_key TEXT,
  accent_color TEXT,
  difficulty TEXT, -- beginner, intermediate, advanced
  estimated_hours INTEGER,
  is_custom BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Quests
CREATE TABLE quests (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  roadmap_id UUID REFERENCES roadmaps(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  short_description TEXT,
  description TEXT,
  prerequisite_ids UUID[] DEFAULT '{}',
  tasks JSONB DEFAULT '[]', -- Array of {id, label}
  resources JSONB DEFAULT '[]', -- Array of {id, type, title, url, source}
  quiz JSONB DEFAULT '[]', -- Array of {id, question, options, correctOptionId, explanation}
  xp_reward INTEGER DEFAULT 100,
  estimated_minutes INTEGER DEFAULT 30,
  position_x INTEGER DEFAULT 0,
  position_y INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. User Progress
CREATE TABLE user_progress (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  quest_id UUID REFERENCES quests(id) ON DELETE CASCADE,
  status TEXT DEFAULT 'unlocked', -- in_progress, verified
  verification_type TEXT, -- quiz, github
  verification_url TEXT, -- github repo url
  quiz_score INTEGER,
  completed_at TIMESTAMPTZ,
  UNIQUE(user_id, quest_id)
);

-- 5. Badges
CREATE TABLE badges (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  icon_key TEXT,
  rarity TEXT,
  requirement TEXT
);

-- 6. User Badges
CREATE TABLE user_badges (
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  badge_id UUID REFERENCES badges(id) ON DELETE CASCADE,
  earned_at TIMESTAMPTZ DEFAULT NOW(),
  PRIMARY KEY (user_id, badge_id)
);

-- Enable RLS on profiles so users can only edit their own profile
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public profiles are viewable by everyone." ON profiles FOR SELECT USING (true);
CREATE POLICY "Users can insert their own profile." ON profiles FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "Users can update own profile." ON profiles FOR UPDATE USING (auth.uid() = id);

-- Make roadmaps and quests viewable by all
ALTER TABLE roadmaps ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Roadmaps are viewable by everyone." ON roadmaps FOR SELECT USING (true);

ALTER TABLE quests ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Quests are viewable by everyone." ON quests FOR SELECT USING (true);

-- User progress is private to the user
ALTER TABLE user_progress ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own progress." ON user_progress FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own progress." ON user_progress FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own progress." ON user_progress FOR UPDATE USING (auth.uid() = user_id);
