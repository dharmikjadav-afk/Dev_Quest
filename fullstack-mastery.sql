-- 🗺️ 1. Create the Ultimate Full-Stack Roadmap
INSERT INTO roadmaps (
  id, title, slug, description, category, icon_key, accent_color, difficulty, estimated_hours, is_custom
) VALUES (
  '00000000-0000-0000-0000-000000000001',
  'The Ultimate Full-Stack Developer',
  'full-stack-ultimate',
  'The definitive journey from web foundations to becoming a professional Full-Stack engineer. Master Frontend, Backend, and DevOps in one elite path.',
  'Software Engineering',
  'Globe',
  'violet',
  'Beginner to Advanced',
  320,
  false
) ON CONFLICT (id) DO NOTHING;

-- 🏗️ 2. Inject the Granular Quest Modules
-- Phase 1: Git & Version Control
INSERT INTO quests (id, roadmap_id, title, short_description, description, xp_reward, estimated_minutes, position_x, position_y, tasks, resources, quiz, prerequisite_ids) VALUES (
  '10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001',
  'Git & GitHub Gateway', 'The engine of professional collaboration.',
  'Master the art of version control. Learn how to track changes, collaborate with teams, and host your professional portfolio.\n\nTopics:\n- Git Installation & Config\n- git init, add, commit\n- Push to GitHub\n- Branching Basics',
  100, 30, 400, 100,
  '[{"id":"g1","label":"Configure Git name and email"},{"id":"g2","label":"Push your first repository to GitHub"}]'::jsonb,
  '[{"id":"r1","type":"youtube","title":"Git Crash Course","url":"https://www.youtube.com/watch?v=RGOj5yH7evk","source":"Traversy"}]'::jsonb,
  '[{"id":"q1","question":"Which command stages changes?","options":[{"id":"a","text":"git push"},{"id":"b","text":"git add"}],"correctOptionId":"b"}]'::jsonb,
  '[]'::jsonb
);

-- Phase 2: HTML Mastery (Granular Breakdown)
INSERT INTO quests (id, roadmap_id, title, short_description, description, xp_reward, estimated_minutes, position_x, position_y, tasks, resources, quiz, prerequisite_ids) VALUES (
  '10000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000001',
  'HTML: Document Structure', 'The skeleton of the digital world.',
  'Learn the core anatomy of an HTML document. From the Doctype to the Head and Body tags.\n\nTopics:\n- <!DOCTYPE html>\n- The <html> root\n- <head> vs <body>\n- Character encoding (UTF-8)',
  120, 20, 400, 220,
  '[{"id":"h1","label":"Create a valid HTML5 boilerplate"}]'::jsonb,
  '[{"id":"r2","type":"youtube","title":"HTML Structure","url":"https://www.youtube.com/watch?v=ok-plXXHlWw","source":"Mosh"}]'::jsonb,
  '[{"id":"q2","question":"Where does the title tag go?","options":[{"id":"a","text":"<head>"},{"id":"b","text":"<body>"}],"correctOptionId":"a"}]'::jsonb,
  '["10000000-0000-0000-0000-000000000001"]'::jsonb
);

INSERT INTO quests (id, roadmap_id, title, short_description, description, xp_reward, estimated_minutes, position_x, position_y, tasks, resources, quiz, prerequisite_ids) VALUES (
  '10000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000001',
  'HTML: Text & Semantics', 'Writing meaningful code.',
  'Master the semantic tags that search engines love. Learn hierarchy and structural meaning.\n\nTopics:\n- h1-h6 Headings\n- Paragraphs & Spans\n- <header>, <main>, <article>, <footer>\n- Lists (ul, ol, li)',
  130, 30, 400, 340,
  '[{"id":"h2","label":"Build a semantic article structure"},{"id":"h2b","label":"Implement nested lists"}]'::jsonb,
  '[{"id":"r3","type":"youtube","title":"Semantic HTML","url":"https://www.youtube.com/watch?v=mJgBOloGzLI","source":"SuperSimpleDev"}]'::jsonb,
  '[{"id":"q3","question":"Which tag is best for navigation?","options":[{"id":"a","text":"<nav>"},{"id":"b","text":"<div>"}],"correctOptionId":"a"}]'::jsonb,
  '["10000000-0000-0000-0000-000000000002"]'::jsonb
);

INSERT INTO quests (id, roadmap_id, title, short_description, description, xp_reward, estimated_minutes, position_x, position_y, tasks, resources, quiz, prerequisite_ids) VALUES (
  '10000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000001',
  'HTML: Multimedia & Forms', 'Interactivity and rich media.',
  'Make your web apps alive with images, video, and user inputs.\n\nTopics:\n- img with alt text\n- video & audio embeds\n- form, label, input types\n- Select & Textarea',
  150, 45, 400, 460,
  '[{"id":"h3","label":"Embed a YouTube video"},{"id":"h3b","label":"Build a multi-input contact form"}]'::jsonb,
  '[{"id":"r4","type":"youtube","title":"HTML Forms & Media","url":"https://www.youtube.com/watch?v=fNcJuPIZ2WE","source":"Traversy"}]'::jsonb,
  '[{"id":"q4","question":"Which attribute is critical for img SEO?","options":[{"id":"a","text":"src"},{"id":"b","text":"alt"}],"correctOptionId":"b"}]'::jsonb,
  '["10000000-0000-0000-0000-000000000003"]'::jsonb
);

-- Phase 3: CSS Precision
INSERT INTO quests (id, roadmap_id, title, short_description, description, xp_reward, estimated_minutes, position_x, position_y, tasks, resources, quiz, prerequisite_ids) VALUES (
  '10000000-0000-0000-0000-000000000005', '00000000-0000-0000-0000-000000000001',
  'CSS: The Visuals', 'Painting with code.',
  'Master selectors, colors, and the Box Model. Understand how to position elements with precision.\n\nTopics:\n- Selectors (Class, ID, Tag)\n- Colors & Backgrounds\n- Padding, Margin, Border\n- Width & Height',
  200, 60, 400, 600,
  '[{"id":"c1","label":"Style your form with modern colors"},{"id":"c1b","label":"Master the Box Model padding/margin"}]'::jsonb,
  '[{"id":"r5","type":"youtube","title":"CSS Box Model","url":"https://www.youtube.com/watch?v=rIO5326FgPE","source":"Kevin Powell"}]'::jsonb,
  '[{"id":"q5","question":"What box layer is outermost?","options":[{"id":"a","text":"padding"},{"id":"b","text":"margin"}],"correctOptionId":"b"}]'::jsonb,
  '["10000000-0000-0000-0000-000000000004"]'::jsonb
);

INSERT INTO quests (id, roadmap_id, title, short_description, description, xp_reward, estimated_minutes, position_x, position_y, tasks, resources, quiz, prerequisite_ids) VALUES (
  '10000000-0000-0000-0000-000000000005b', '00000000-0000-0000-0000-000000000001',
  'CSS: Layouts (Flexbox & Grid)', 'Structuring the modern web.',
  'Master the layout engines that power modern UI. From centering elements to complex grids.\n\nTopics:\n- Flex Container & Items\n- Justify & Align\n- CSS Grid Templates\n- Responsive @media queries',
  250, 90, 400, 720,
  '[{"id":"c2","label":"Center a div using Flexbox"},{"id":"c2b","label":"Build a responsive 12-column grid"}]'::jsonb,
  '[{"id":"r5b","type":"youtube","title":"Flexbox Mastery","url":"https://www.youtube.com/watch?v=phWxA89Dy94","source":"Web Dev Simplified"}]'::jsonb,
  '[{"id":"q5b","question":"Which property centers along main axis in Flex?","options":[{"id":"a","text":"align-items"},{"id":"b","text":"justify-content"}],"correctOptionId":"b"}]'::jsonb,
  '["10000000-0000-0000-0000-000000000005"]'::jsonb
);

-- MODULE: JavaScript (The Logic)
INSERT INTO quests (id, roadmap_id, title, short_description, description, xp_reward, estimated_minutes, position_x, position_y, tasks, resources, quiz, prerequisite_ids) VALUES (
  '10000000-0000-0000-0000-000000000006', '00000000-0000-0000-0000-000000000001',
  'JavaScript: Fundamentals', 'The language of the web.',
  'Learn the logic that powers interactivity. Variables, functions, and control flow.\n\nTopics:\n- let, const, var\n- Arrow Functions\n- Array Methods (map, filter)\n- Template Literals',
  300, 60, 400, 860,
  '[{"id":"j1","label":"Calculate BMI using a JS function"},{"id":"j1b","label":"Manipulate an array of user objects"}]'::jsonb,
  '[{"id":"r6","type":"youtube","title":"JS for Beginners","url":"https://www.youtube.com/watch?v=W6NZfCO5SIk","source":"Mosh"}]'::jsonb,
  '[{"id":"q6","question":"Declare a block-scoped variable?","options":[{"id":"a","text":"var"},{"id":"b","text":"let"}],"correctOptionId":"b"}]'::jsonb,
  '["10000000-0000-0000-0000-000000000005b"]'::jsonb
);

INSERT INTO quests (id, roadmap_id, title, short_description, description, xp_reward, estimated_minutes, position_x, position_y, tasks, resources, quiz, prerequisite_ids) VALUES (
  '10000000-0000-0000-0000-000000000006b', '00000000-0000-0000-0000-000000000001',
  'JavaScript: DOM & Events', 'Making pages alive.',
  'Learn how to manipulate the document and respond to user actions.\n\nTopics:\n- Document Object Model (DOM)\n- querySelector & getElementById\n- addEventListener\n- Dynamic HTML injection',
  350, 90, 400, 980,
  '[{"id":"j2","label":"Build a dynamic button click counter"},{"id":"j2b","label":"Toggle a CSS class using JS"}]'::jsonb,
  '[{"id":"r6b","type":"youtube","title":"DOM Manipulation","url":"https://www.youtube.com/watch?v=y17RuWkWdn8","source":"Traversy"}]'::jsonb,
  '[{"id":"q6b","question":"How do you select by ID?","options":[{"id":"a","text":"querySelector(\".id\")"},{"id":"b","text":"getElementById(\"id\")"}],"correctOptionId":"b"}]'::jsonb,
  '["10000000-0000-0000-0000-000000000006"]'::jsonb
);

-- MODULE: Full-Stack Bridges (React, Node, DB)
INSERT INTO quests (id, roadmap_id, title, short_description, description, xp_reward, estimated_minutes, position_x, position_y, tasks, resources, quiz, prerequisite_ids) VALUES (
  '10000000-0000-0000-0000-000000000007', '00000000-0000-0000-0000-000000000001',
  'React: Component Architecture', 'Modern frontend engineering.',
  'Step into the modern frontend ecosystem. Learn Components, Props, and State Management.\n\nTopics:\n- JSX Syntax\n- Components & Props\n- useState Hook\n- useEffect & Side Effects',
  500, 150, 400, 1120,
  '[{"id":"react1","label":"Create your first React Component"},{"id":"react2","label":"Build a dynamic state-driven UI"}]'::jsonb,
  '[{"id":"r7","type":"youtube","title":"React Full Course","url":"https://www.youtube.com/watch?v=bMknfKXIFA8","source":"Net Ninja"}]'::jsonb,
  '[{"id":"q7","question":"Which hook handles state?","options":[{"id":"a","text":"useState"},{"id":"b","text":"useEffect"}],"correctOptionId":"a"}]'::jsonb,
  '["10000000-0000-0000-0000-000000000006b"]'::jsonb
);

INSERT INTO quests (id, roadmap_id, title, short_description, description, xp_reward, estimated_minutes, position_x, position_y, tasks, resources, quiz, prerequisite_ids) VALUES (
  '10000000-0000-0000-0000-000000000008', '00000000-0000-0000-0000-000000000001',
  'Node.js & Databases', 'Backend engineering.',
  'Master the server-side. Express servers, PostgreSQL data, and AWS deployment.\n\nTopics:\n- Express API Routes\n- SQL & Postgres\n- Deployment with GitHub Actions',
  1000, 240, 400, 1300,
  '[{"id":"b1","label":"Build a secure Login API"},{"id":"b2","label":"Deploy your Full-Stack app"}]'::jsonb,
  '[{"id":"r8","type":"youtube","title":"Node + Postgres","url":"https://www.youtube.com/watch?v=zsjvFFKOm3c","source":"Fireship"}]'::jsonb,
  '[{"id":"q8","question":"What does res.send() do?","options":[{"id":"a","text":"Sends response"},{"id":"b","text":"Receives request"}],"correctOptionId":"a"}]'::jsonb,
  '["10000000-0000-0000-0000-000000000007"]'::jsonb
);
