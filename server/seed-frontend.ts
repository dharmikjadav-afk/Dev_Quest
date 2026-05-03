import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL || '';
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || ''; 

if (!supabaseUrl || !supabaseKey) {
  console.error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function seed() {
  console.log('🚀 Starting Expanded Frontend Mastery Seeding...');

  // 1. Find or Create Roadmap
  let roadmap;
  const { data: existing } = await supabase.from('roadmaps').select().eq('slug', 'frontend-mastery').single();
  
  if (existing) {
    roadmap = existing;
    console.log('📦 Using Existing Roadmap:', roadmap.title);
    // Clear existing quests for this roadmap to avoid duplicates during seed
    await supabase.from('quests').delete().eq('roadmap_id', roadmap.id);
  } else {
    const { data: created, error: rmError } = await supabase
      .from('roadmaps')
      .insert({
        title: 'Frontend Mastery',
        slug: 'frontend-mastery',
        description: 'A complete, professional journey from your first commit to shipping production-grade web applications. Master HTML, CSS, JavaScript, and modern frameworks.',
        category: 'Web Development',
        icon_key: 'Code',
        accent_color: 'cyan',
        difficulty: 'Beginner',
        estimated_hours: 120,
        is_custom: false
      })
      .select()
      .single();
    if (rmError) throw rmError;
    roadmap = created;
    console.log('✅ Roadmap Created:', roadmap.title);
  }

  // 2. Define Quests
  const quests = [
    {
      title: 'Git & GitHub Essentials',
      short_description: 'The standard for professional engineering.',
      description: 'Master Git basics: init, add, commit, push. Every professional project starts with version control.',
      xp_reward: 100, estimated_minutes: 45, position_x: 400, position_y: 100,
      tasks: [{ id: 'g1', label: 'Create a GitHub account' }, { id: 'g2', label: 'Push your first README' }],
      resources: [{ id: 'r1', type: 'youtube', title: 'Git for Beginners', url: 'https://www.youtube.com/watch?v=RGOj5yH7evk', source: 'Traversy Media' }],
      quiz: [{ id: 'q1', question: 'Which command saves changes to the local repo?', options: [{id:'a', text:'git push'}, {id:'b', text:'git commit'}], correctOptionId: 'b' }]
    },
    {
      title: 'HTML: The Skeleton (Doctype & Structure)',
      short_description: 'Building the foundation of every webpage.',
      description: 'Learn the core anatomy of a document: <!DOCTYPE>, <html>, <head>, and <body>.',
      xp_reward: 120, estimated_minutes: 20, position_x: 400, position_y: 200,
      tasks: [{ id: 'h1', label: 'Create index.html with basic structure' }],
      resources: [{ id: 'r2', type: 'youtube', title: 'HTML Boilerplate Explained', url: 'https://www.youtube.com/watch?v=ok-plXXHlWw', source: 'Mosh' }],
      quiz: [{ id: 'q2', question: 'Where does the visible content go?', options: [{id:'a', text:'<head>'}, {id:'b', text:'<body>'}], correctOptionId: 'b' }]
    },
    {
      title: 'HTML: Typography & Text',
      short_description: 'Headings, Paragraphs, and Spacing.',
      description: 'Master h1-h6, p, br, and hr tags to structure your content hierarchy.',
      xp_reward: 120, estimated_minutes: 20, position_x: 400, position_y: 300,
      tasks: [{ id: 'h2', label: 'Add a heading and two paragraphs to your page' }],
      resources: [{ id: 'r3', type: 'youtube', title: 'HTML Text Elements', url: 'https://www.youtube.com/watch?v=mJgBOloGzLI', source: 'SuperSimpleDev' }],
      quiz: [{ id: 'q3', question: 'Which heading tag is the most important?', options: [{id:'a', text:'<h6>'}, {id:'b', text:'<h1>'}], correctOptionId: 'b' }]
    },
    {
      title: 'HTML: Links & Navigation',
      short_description: 'Connecting the world wide web.',
      description: 'Learn the <a> tag, href attributes, and target="_blank" for navigation.',
      xp_reward: 130, estimated_minutes: 25, position_x: 400, position_y: 400,
      tasks: [{ id: 'h3', label: 'Add an external link and an internal page link' }],
      resources: [{ id: 'r4', type: 'youtube', title: 'HTML Links Tutorial', url: 'https://www.youtube.com/watch?v=OPE3_NdfNis', source: 'FreeCodeCamp' }],
      quiz: [{ id: 'q4', question: 'Which attribute defines the link destination?', options: [{id:'a', text:'src'}, {id:'b', text:'href'}], correctOptionId: 'b' }]
    },
    {
      title: 'HTML: Lists & Data',
      short_description: 'Ordered and Unordered lists.',
      description: 'Master <ul>, <ol>, and <li> for structured data presentation.',
      xp_reward: 120, estimated_minutes: 15, position_x: 400, position_y: 500,
      tasks: [{ id: 'h4', label: 'Create a navigation list using <ul>' }],
      resources: [{ id: 'r5', type: 'youtube', title: 'Lists in HTML', url: 'https://www.youtube.com/watch?v=09oErCBjVns', source: 'W3Schools' }],
      quiz: [{ id: 'q5', question: 'Which tag creates a bulleted list?', options: [{id:'a', text:'<ol>'}, {id:'b', text:'<ul>'}], correctOptionId: 'b' }]
    },
    {
      title: 'HTML: Multimedia (Images & Video)',
      short_description: 'Visualizing your content.',
      description: 'Learn the <img> and <video> tags, including alt text and source management.',
      xp_reward: 150, estimated_minutes: 30, position_x: 400, position_y: 600,
      tasks: [{ id: 'h5', label: 'Embed an image with alt text and a video' }],
      resources: [{ id: 'r6', type: 'youtube', title: 'HTML Images & Video', url: 'https://www.youtube.com/watch?v=vVw16x5O9yQ', source: 'Web Dev Simplified' }],
      quiz: [{ id: 'q6', question: 'What attribute provides text for screen readers?', options: [{id:'a', text:'title'}, {id:'b', text:'alt'}], correctOptionId: 'b' }]
    },
    {
      title: 'HTML: Tables & Tabular Data',
      short_description: 'Structuring complex data.',
      description: 'Master <table>, <tr>, <th>, and <td> for grid-based content.',
      xp_reward: 140, estimated_minutes: 25, position_x: 400, position_y: 700,
      tasks: [{ id: 'h6', label: 'Build a 3x3 data table' }],
      resources: [{ id: 'r7', type: 'youtube', title: 'HTML Tables', url: 'https://www.youtube.com/watch?v=CoN3PPzmvS4', source: 'Dave Gray' }],
      quiz: [{ id: 'q7', question: 'Which tag defines a table row?', options: [{id:'a', text:'<td>'}, {id:'b', text:'<tr>'}], correctOptionId: 'b' }]
    },
    {
      title: 'HTML: Forms (The Engine)',
      short_description: 'Collecting user input.',
      description: 'Learn the <form> container, <label>, and basic <input> types.',
      xp_reward: 180, estimated_minutes: 40, position_x: 400, position_y: 800,
      tasks: [{ id: 'h7', label: 'Create a contact form with name and email' }],
      resources: [{ id: 'r8', type: 'youtube', title: 'HTML Forms Crash Course', url: 'https://www.youtube.com/watch?v=fNcJuPIZ2WE', source: 'Traversy' }],
      quiz: [{ id: 'q8', question: 'Which attribute links a label to an input?', options: [{id:'a', text:'for'}, {id:'b', text:'id'}], correctOptionId: 'a' }]
    },
    {
      title: 'HTML: Advanced Inputs & Buttons',
      short_description: 'Checkboxes, Radio, and Select.',
      description: 'Master advanced input types and interactive buttons.',
      xp_reward: 160, estimated_minutes: 30, position_x: 400, position_y: 900,
      tasks: [{ id: 'h8', label: 'Add a dropdown and radio buttons to your form' }],
      resources: [{ id: 'r9', type: 'youtube', title: 'Advanced HTML Inputs', url: 'https://www.youtube.com/watch?v=M-5T62lX00Q', source: 'Kevin Powell' }],
      quiz: [{ id: 'q9', question: 'Which type allows selecting only one option?', options: [{id:'a', text:'checkbox'}, {id:'b', text:'radio'}], correctOptionId: 'b' }]
    },
    {
      title: 'HTML: Semantic Web & SEO',
      short_description: 'Writing meaningful code.',
      description: 'Master <header>, <main>, <article>, <section>, and <footer> for SEO and accessibility.',
      xp_reward: 200, estimated_minutes: 45, position_x: 400, position_y: 1000,
      tasks: [{ id: 'h9', label: 'Refactor your page using 5+ semantic tags' }],
      resources: [{ id: 'r10', type: 'youtube', title: 'Semantic HTML in 100 Seconds', url: 'https://www.youtube.com/watch?v=Se_9Vp6R1eY', source: 'Fireship' }],
      quiz: [{ id: 'q10', question: 'Which tag is best for the primary content of a page?', options: [{id:'a', text:'<div>'}, {id:'b', text:'<main>'}], correctOptionId: 'b' }]
    },
    {
      title: 'Practical Challenge: HTML Portfolio',
      short_description: 'Ship your first professional build.',
      description: `Final HTML Mission: Construct a complete portfolio skeleton using every concept learned. You must provide a GitHub link to your repository to complete this roadmap.

This is your first major proof of work. No CSS yet—focus on pure structure and accessibility.`,
      xp_reward: 500, estimated_minutes: 90, position_x: 400, position_y: 1150,
      tasks: [{ id: 'h10', label: 'Build and push a complete HTML-only portfolio' }],
      resources: [{ id: 'r11', type: 'docs', title: 'MDN: HTML Best Practices', url: 'https://developer.mozilla.org/en-US/docs/Learn/HTML/Introduction_to_HTML/Getting_started', source: 'MDN' }],
      quiz: [{ id: 'q11', question: 'Is semantic HTML important for SEO?', options: [{id:'a', text:'No, styles matter more'}, {id:'b', text:'Yes, it helps search engines understand content'}], correctOptionId: 'b' }],
    }
  ];

  // Insert Quests and link them
  let prevQuestId: string | null = null;
  for (const qData of quests) {
    const { data: inserted, error: qError } = await supabase
      .from('quests')
      .insert({
        roadmap_id: roadmap.id,
        ...qData,
        prerequisite_ids: prevQuestId ? [prevQuestId] : []
      })
      .select()
      .single();

    if (qError) {
      console.error('Quest Error:', qData.title, qError);
      continue;
    }
    prevQuestId = inserted.id;
    console.log('✅ Quest Added:', inserted.title);
  }

  console.log('🏁 Extended Seeding Complete!');
}

seed();
