-- ☢️ NUCLEAR RESET: Clear all existing roadmaps and quests
DELETE FROM quests;
DELETE FROM roadmaps;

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
);

-- 🏗️ 2. Inject the Granular Quest Modules (FRONTEND)
-- Node: HTML
INSERT INTO quests (
  id, roadmap_id, title, short_description, description, xp_reward, estimated_minutes, position_x, position_y, tasks, resources, quiz, prerequisite_ids
) VALUES (
  '10000000-0000-0000-0000-000000000001',
  '00000000-0000-0000-0000-000000000001',
  'HTML: The Skeleton of the Web',
  'Frontend Foundations - Phase 1',
  'What is HTML?\nHTML is a language for describing web pages. Full form of HTML is Hyper Text Markup Language.\n\nTopics:\n- Document Structure (<html>, <head>, <body>)\n- Text elements (h1-h6, p, br, hr)\n- Multimedia (img, video, audio)\n- Tables & Lists\n- Forms & Validations\n- Semantic HTML5',
  150, 60, 400, 100,
  '[{"id":"h1","label":"Build a personal bio page"},{"id":"h2","label":"Create a detailed registration form"}]'::jsonb,
  '[{"id":"r1","type":"youtube","title":"HTML Full Course","url":"https://www.youtube.com/watch?v=ok-plXXHlWw","source":"Programming with Mosh"}]'::jsonb,
  '[{"id":"q1","question":"What does HTML stand for?","options":[{"id":"a","text":"Hyper Text Markup Language"},{"id":"b","text":"High Tech Modern Language"}],"correctOptionId":"a"}]'::jsonb,
  '[]'::jsonb
);

-- Node: CSS
INSERT INTO quests (
  id, roadmap_id, title, short_description, description, xp_reward, estimated_minutes, position_x, position_y, tasks, resources, quiz, prerequisite_ids
) VALUES (
  '10000000-0000-0000-0000-000000000002',
  '00000000-0000-0000-0000-000000000001',
  'CSS: Visual Mastery',
  'Frontend Foundations - Phase 2',
  'What is CSS?\nCascading Style Sheets (CSS) is a style sheet language used for describing the presentation of a document written in a markup language like HTML.\n\nTopics:\n- Selectors & Specificity\n- Colors & Backgrounds\n- The Box Model (Padding, Margin, Border)\n- Flexbox & Grid Layouts\n- Responsive Design (@media)',
  200, 90, 400, 220,
  '[{"id":"c1","label":"Style your bio page with modern CSS"},{"id":"c2","label":"Build a 3-column Flexbox layout"}]'::jsonb,
  '[{"id":"r2","type":"youtube","title":"CSS Crash Course","url":"https://www.youtube.com/watch?v=1PnVor36_40","source":"FreeCodeCamp"}]'::jsonb,
  '[{"id":"q2","question":"What is the outermost box model layer?","options":[{"id":"a","text":"Padding"},{"id":"b","text":"Margin"}],"correctOptionId":"b"}]'::jsonb,
  '["10000000-0000-0000-0000-000000000001"]'::jsonb
);

-- Node: JavaScript
INSERT INTO quests (
  id, roadmap_id, title, short_description, description, xp_reward, estimated_minutes, position_x, position_y, tasks, resources, quiz, prerequisite_ids
) VALUES (
  '10000000-0000-0000-0000-000000000003',
  '00000000-0000-0000-0000-000000000001',
  'JavaScript: The Logic Engine',
  'Frontend Interactivity - Phase 3',
  'What is JavaScript?\nJavaScript is a high-level, often just-in-time compiled language that conforms to the ECMAScript specification. It is the language of the web.\n\nTopics:\n- Variables (let, const)\n- Functions & Arrow Functions\n- DOM Manipulation\n- Fetch API & Promises\n- LocalStorage',
  300, 120, 400, 340,
  '[{"id":"j1","label":"Build a dynamic Todo List"},{"id":"j2","label":"Fetch data from a public API"}]'::jsonb,
  '[{"id":"r3","type":"youtube","title":"JS for Beginners","url":"https://www.youtube.com/watch?v=W6NZfCO5SIk","source":"Mosh"}]'::jsonb,
  '[{"id":"q3","question":"How do you declare a constant?","options":[{"id":"a","text":"var"},{"id":"b","text":"const"}],"correctOptionId":"b"}]'::jsonb,
  '["10000000-0000-0000-0000-000000000002"]'::jsonb
);

-- Node: React
INSERT INTO quests (
  id, roadmap_id, title, short_description, description, xp_reward, estimated_minutes, position_x, position_y, tasks, resources, quiz, prerequisite_ids
) VALUES (
  '10000000-0000-0000-0000-000000000004',
  '00000000-0000-0000-0000-000000000001',
  'React: Modern UI Library',
  'Advanced Frontend - Phase 4',
  'What is React?\nReact is a free and open-source front-end JavaScript library for building user interfaces based on components.\n\nTopics:\n- Components & Props\n- State Mastery (useState)\n- Effect Hook (useEffect)\n- React Router\n- Context API',
  400, 150, 400, 460,
  '[{"id":"react1","label":"Create a multi-page React application"},{"id":"react2","label":"Manage global state with Context"}]'::jsonb,
  '[{"id":"r4","type":"youtube","title":"React 18 Tutorial","url":"https://www.youtube.com/watch?v=bMknfKXIFA8","source":"Net Ninja"}]'::jsonb,
  '[{"id":"q4","question":"Which hook handles side effects?","options":[{"id":"a","text":"useState"},{"id":"b","text":"useEffect"}],"correctOptionId":"b"}]'::jsonb,
  '["10000000-0000-0000-0000-000000000003"]'::jsonb
);

-- Node: Node.js & Backend
INSERT INTO quests (
  id, roadmap_id, title, short_description, description, xp_reward, estimated_minutes, position_x, position_y, tasks, resources, quiz, prerequisite_ids
) VALUES (
  '10000000-0000-0000-0000-000000000005',
  '00000000-0000-0000-0000-000000000001',
  'Node.js & Express: The Server',
  'Backend Development - Phase 5',
  'What is Node.js?\nNode.js is an open-source, cross-platform, JavaScript runtime environment that executes JavaScript code outside a web browser.\n\nTopics:\n- Express.js Servers\n- Middleware Architecture\n- RESTful API Design\n- JWT Authentication\n- Error Handling',
  500, 180, 400, 580,
  '[{"id":"n1","label":"Build a secure Login API with JWT"},{"id":"n2","label":"Create a CRUD API for a blog"}]'::jsonb,
  '[{"id":"r5","type":"youtube","title":"Express.js Crash Course","url":"https://www.youtube.com/watch?v=L72fhGm1tfE","source":"Traversy"}]'::jsonb,
  '[{"id":"q5","question":"What does res.json() do?","options":[{"id":"a","text":"Sends a JSON response"},{"id":"b","text":"Receives JSON body"}],"correctOptionId":"a"}]'::jsonb,
  '["10000000-0000-0000-0000-000000000004"]'::jsonb
);

-- Node: Databases & DevOps
INSERT INTO quests (
  id, roadmap_id, title, short_description, description, xp_reward, estimated_minutes, position_x, position_y, tasks, resources, quiz, prerequisite_ids
) VALUES (
  '10000000-0000-0000-0000-000000000006',
  '00000000-0000-0000-0000-000000000001',
  'Databases & AWS Deployment',
  'The Production Cycle - Final Phase',
  'Bringing it all together.\nLearn how to persist data and deploy your application to the cloud.\n\nTopics:\n- PostgreSQL & SQL Mastery\n- AWS EC2 & S3 Basics\n- CI/CD with GitHub Actions\n- Docker & Containerization',
  1000, 240, 400, 700,
  '[{"id":"f1","label":"Deploy your Full-Stack app to AWS"},{"id":"f2","label":"Automate deployment with GitHub Actions"}]'::jsonb,
  '[{"id":"r6","type":"youtube","title":"Deployment Masterclass","url":"https://www.youtube.com/watch?v=zsjvFFKOm3c","source":"Fireship"}]'::jsonb,
  '[{"id":"q6","question":"Which command creates a table?","options":[{"id":"a","text":"CREATE TABLE"},{"id":"b","text":"NEW TABLE"}],"correctOptionId":"a"}]'::jsonb,
  '["10000000-0000-0000-0000-000000000005"]'::jsonb
);
