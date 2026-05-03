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
  console.log('🚀 Starting The Ultimate MERN Stack Seeding...');

  // 1. Wipe everything
  console.log('🧹 Clearing all old roadmaps...');
  await supabase.from('quests').delete().neq('id', '00000000-0000-0000-0000-000000000000');
  await supabase.from('roadmaps').delete().neq('id', '00000000-0000-0000-0000-000000000000');

  // 2. Create The Ultimate MERN Stack Roadmap
  const { data: roadmap, error: rmError } = await supabase
    .from('roadmaps')
    .insert({
      title: 'The Ultimate MERN Stack Development',
      slug: 'mern-stack-ultimate',
      description: 'The definitive journey from web foundations to becoming a professional MERN stack engineer. Master MongoDB, Express, React, and Node.js.',
      category: 'Full-Stack Development',
      icon_key: 'Globe',
      accent_color: 'cyan',
      difficulty: 'Beginner to Advanced',
      estimated_hours: 280,
      is_custom: false
    })
    .select()
    .single();

  if (rmError) throw rmError;
  console.log('✅ Roadmap Created:', roadmap.title);

  // 3. Define Granular Quests (Matching your Photo)
  const quests = [
    {
      title: 'Beginner Level 1: HTML Development',
      short_description: 'Foundations of Web Development - 0.5 day.',
      description: `What is HTML?
HTML is a language for describing web pages. Full form of HTML is Hyper Text Markup Language.
HTML is used to create web pages and web applications.
You can not say HTML is a programming language, it is a markup language.
HTML files are recognized by .html extension.

Example:
<!-- comments in html -->
<p>There is some text</p>
<p>There is second text</p>

Key Topics:
- Basic Structure of HTML Web page
- Common HTML Tags
- HTML MEDIA TAG
- HTML LIST TAG
- HTML TABLE TAG
- HTML FORM TAG
- HTML Entities and Special Characters
- HTML5 Semantic Elements`,
      xp_reward: 150, estimated_minutes: 45, position_x: 400, position_y: 100,
      tasks: [{id:'h1', label:'Create basic HTML boilerplate'}, {id:'h2', label:'Practice List and Table tags'}, {id:'h3', label:'Build a basic Form'}],
      resources: [{id:'r1', type:'youtube', title:'HTML Full Course', url:'https://www.youtube.com/watch?v=ok-plXXHlWw', source:'Mosh'}],
      quiz: [{id:'q1', question:'What is the full form of HTML?', options:[{id:'a',text:'Hyper Text Markup Language'},{id:'b',text:'High Tech Modern Language'}], correctOptionId:'a'}]
    },
    {
      title: 'Beginner Level 1: CSS Development',
      short_description: 'Visual Foundations - 0.5 day.',
      description: `What is CSS?
CSS stands for Cascading Style Sheets. It describes how HTML elements are to be displayed on screen, paper, or in other media.

CSS saves a lot of work. It can control the layout of multiple web pages all at once.

Topics Covered:
- CSS Selectors
- Colors & Backgrounds
- The Box Model (Padding, Border, Margin)
- CSS Typography
- CSS Layouts (Flexbox & Grid)`,
      xp_reward: 150, estimated_minutes: 45, position_x: 400, position_y: 220,
      tasks: [{id:'c1', label:'Style your HTML document'}, {id:'c2', label:'Master the Box Model'}, {id:'c3', label:'Build a Flexbox layout'}],
      resources: [{id:'r2', type:'youtube', title:'CSS Mastery', url:'https://www.youtube.com/watch?v=1PnVor36_40', source:'FreeCodeCamp'}],
      quiz: [{id:'q2', question:'What does CSS stand for?', options:[{id:'a',text:'Cascading Style Sheets'},{id:'b',text:'Creative Style System'}], correctOptionId:'a'}]
    },
    {
      title: 'Beginner Level 1: Essential Exercises',
      short_description: 'Practical Lab - 2 days.',
      description: 'Combine HTML and CSS to build real-world components. This lab focuses on layout precision, responsiveness, and clean code structure.',
      xp_reward: 300, estimated_minutes: 120, position_x: 400, position_y: 340,
      tasks: [{id:'e1', label:'Build a responsive landing page skeleton'}, {id:'e2', label:'Submit your GitHub link for verification'}],
      resources: [{id:'r3', type:'youtube', title:'HTML/CSS Projects', url:'https://www.youtube.com/watch?v=91b96-PZ280', source:'Traversy'}],
      quiz: [{id:'q3', question:'Which tag is used for semantic main content?', options:[{id:'a',text:'<main>'},{id:'b',text:'<div>'}], correctOptionId:'a'}]
    },
    {
      title: 'Level 2: Front-End Development (React)',
      short_description: 'Interactive UI with React - 5 days.',
      description: 'Step into the modern frontend ecosystem. Learn Components, Props, State, and Hooks.',
      xp_reward: 500, estimated_minutes: 240, position_x: 400, position_y: 480,
      tasks: [{id:'react1', label:'Create your first React App'}, {id:'react2', label:'Master UseState and UseEffect'}],
      resources: [{id:'r4', type:'youtube', title:'React 18 Tutorial', url:'https://www.youtube.com/watch?v=bMknfKXIFA8', source:'Net Ninja'}],
      quiz: [{id:'q4', question:'Which hook is used for side effects?', options:[{id:'a',text:'useState'},{id:'b',text:'useEffect'}], correctOptionId:'b'}]
    }
  ];

  let prevQuestId: string | null = null;
  for (const q of quests) {
    const { data: inserted, error: qError } = await supabase
      .from('quests')
      .insert({ roadmap_id: roadmap.id, ...q, prerequisite_ids: prevQuestId ? [prevQuestId] : [] })
      .select().single();
    if (qError) { console.error('Quest Error:', q.title, qError); continue; }
    prevQuestId = inserted.id;
    console.log('✅ Quest Added:', inserted.title);
  }

  console.log('🏁 The Ultimate MERN Academy Seeding Complete!');
}

seed();
