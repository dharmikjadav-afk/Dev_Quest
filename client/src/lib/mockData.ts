import type {
  ActivityDay,
  Badge,
  LeaderboardEntry,
  Quest,
  Resource,
  Roadmap,
  User,
} from "./types";

let nextId = 1;
const id = (prefix: string) => `${prefix}_${nextId++}`;

// ---------- Resource helpers ----------
function res(
  type: Resource["type"],
  title: string,
  source: string,
  url: string,
  durationMinutes?: number,
): Resource {
  return { id: id("res"), type, title, source, url, ...(durationMinutes ? { durationMinutes } : {}) };
}

function quizQ(question: string, options: string[], correctIdx: number, explanation: string) {
  const opts = options.map((text) => ({ id: id("opt"), text }));
  return {
    id: id("q"),
    question,
    options: opts,
    correctOptionId: opts[correctIdx]!.id,
    explanation,
  };
}

// ---------- Helpers to build Quests ----------
type QuestSpec = {
  title: string;
  shortDescription: string;
  description: string;
  prereqs: string[]; // local keys
  tasks: string[];
  resources: Resource[];
  quiz: ReturnType<typeof quizQ>[];
  xp: number;
  minutes: number;
};

function buildRoadmap(args: {
  slug: string;
  title: string;
  description: string;
  category: Roadmap["category"];
  iconKey: string;
  accentColor: string;
  difficulty: Roadmap["difficulty"];
  estimatedHours: number;
  questsByKey: Record<string, QuestSpec>;
  layout: { key: string; col: number; row: number }[];
}): { roadmap: Roadmap; quests: Quest[] } {
  const roadmapId = id("rm");
  const keyToId: Record<string, string> = {};
  for (const k of Object.keys(args.questsByKey)) keyToId[k] = id("qst");

  const quests: Quest[] = args.layout.map(({ key, col, row }) => {
    const spec = args.questsByKey[key]!;
    return {
      id: keyToId[key]!,
      roadmapId,
      title: spec.title,
      shortDescription: spec.shortDescription,
      description: spec.description,
      prerequisiteIds: spec.prereqs.map((k) => keyToId[k]!).filter(Boolean),
      tasks: spec.tasks.map((label) => ({ id: id("tsk"), label })),
      resources: spec.resources,
      quiz: spec.quiz,
      xpReward: spec.xp,
      estimatedMinutes: spec.minutes,
      position: { x: 80 + col * 240, y: 80 + row * 170 },
    };
  });

  const roadmap: Roadmap = {
    id: roadmapId,
    slug: args.slug,
    title: args.title,
    description: args.description,
    category: args.category,
    iconKey: args.iconKey,
    accentColor: args.accentColor,
    difficulty: args.difficulty,
    estimatedHours: args.estimatedHours,
    questIds: quests.map((q) => q.id),
  };

  return { roadmap, quests };
}

// ============ FULL-STACK ROADMAP ============
const fullStack = buildRoadmap({
  slug: "full-stack",
  title: "Full-Stack Development",
  description: "Master the modern web from HTML to deployed PostgreSQL-backed apps. The complete journey from absolute beginner to shipping production-grade full-stack systems.",
  category: "fullstack",
  iconKey: "Layers",
  accentColor: "cyan",
  difficulty: "beginner",
  estimatedHours: 180,
  questsByKey: {
    html: {
      title: "HTML & Semantic Web",
      shortDescription: "The structure of the web — semantic tags, forms, accessibility.",
      description: "Build a strong foundation in semantic HTML. Understand document structure, forms, accessibility primitives, and why semantics matter for SEO and screen readers.",
      prereqs: [],
      tasks: ["Build a semantic landing page", "Create an accessible contact form", "Validate with WAVE"],
      resources: [
        res("docs", "HTML — Living Standard", "MDN", "https://developer.mozilla.org/en-US/docs/Web/HTML"),
        res("youtube", "HTML Crash Course", "YouTube — Traversy Media", "https://www.youtube.com/watch?v=UB1O30fR-EE", 60),
        res("github", "html5-boilerplate", "GitHub — h5bp", "https://github.com/h5bp/html5-boilerplate"),
        res("exercise", "HTML Exercises", "freeCodeCamp", "https://www.freecodecamp.org/learn/2022/responsive-web-design/"),
      ],
      quiz: [
        quizQ("Which tag denotes the main content of a page for accessibility?", ["<div>", "<main>", "<section>", "<article>"], 1, "<main> is the semantic landmark for the dominant content of a document."),
        quizQ("Which attribute is required on <img> for accessibility?", ["title", "src", "alt", "id"], 2, "alt provides a textual description for screen readers."),
        quizQ("What does the <form> attribute 'method=\"post\"' do?", ["Validates inputs", "Sends data in the URL", "Sends data in the request body", "Encrypts the form"], 2, "POST sends form data in the HTTP request body, not the URL."),
      ],
      xp: 80,
      minutes: 90,
    },
    css: {
      title: "CSS & Layout Foundations",
      shortDescription: "Box model, Flexbox, Grid, and responsive design.",
      description: "From cascade fundamentals to Flexbox and Grid mastery. Learn responsive design, modern layout, and how to think in terms of layout systems instead of pixel hacking.",
      prereqs: ["html"],
      tasks: ["Recreate a magazine layout with Grid", "Build a responsive navbar", "Master Flexbox via Flexbox Froggy"],
      resources: [
        res("docs", "CSS Reference", "MDN", "https://developer.mozilla.org/en-US/docs/Web/CSS"),
        res("youtube", "CSS Grid in 20 Minutes", "YouTube — Web Dev Simplified", "https://www.youtube.com/watch?v=9zBsdzdE4sM", 22),
        res("exercise", "Flexbox Froggy", "Flexbox Froggy", "https://flexboxfroggy.com/"),
        res("exercise", "Grid Garden", "Grid Garden", "https://cssgridgarden.com/"),
      ],
      quiz: [
        quizQ("Which property creates a flex container?", ["display: block", "display: flex", "flex: 1", "position: flex"], 1, "display: flex on a parent turns it into a flex container."),
        quizQ("In CSS Grid, what does '1fr' mean?", ["1 fixed pixel", "1 fraction of available space", "1 frame per second", "1 fixed rem"], 1, "fr is the fractional unit — 1fr takes one share of remaining space."),
        quizQ("What is the default 'box-sizing' value?", ["border-box", "content-box", "padding-box", "inherit"], 1, "Browsers default to content-box; most resets switch to border-box."),
      ],
      xp: 100,
      minutes: 120,
    },
    js: {
      title: "JavaScript Core",
      shortDescription: "Types, closures, async/await, modules, and the event loop.",
      description: "Go from variables to closures to async/await. Build a deep mental model of how JavaScript executes — the event loop, microtasks, modules, and the prototype chain.",
      prereqs: ["css"],
      tasks: ["Build a vanilla JS to-do app", "Implement debounce from scratch", "Solve 10 array-method exercises"],
      resources: [
        res("docs", "JavaScript Guide", "MDN", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide"),
        res("youtube", "JavaScript: The Hard Parts", "YouTube — Codesmith", "https://www.youtube.com/watch?v=Xs1EMmBLpn4", 110),
        res("github", "you-dont-know-js", "GitHub — getify", "https://github.com/getify/You-Dont-Know-JS"),
        res("exercise", "JavaScript Track", "Exercism", "https://exercism.org/tracks/javascript"),
      ],
      quiz: [
        quizQ("What does 'typeof null' return?", ["'null'", "'undefined'", "'object'", "'string'"], 2, "Famous historical bug: typeof null returns 'object'."),
        quizQ("Which is true about 'const'?", ["The value can never change", "The binding cannot be reassigned", "It must be a primitive", "It is hoisted to the top"], 1, "const prevents reassignment of the binding; objects can still mutate internally."),
        quizQ("Which queue runs first in the event loop?", ["Macrotasks", "Microtasks", "I/O callbacks", "setImmediate"], 1, "After each task, all microtasks (Promises) drain before the next macrotask."),
      ],
      xp: 150,
      minutes: 180,
    },
    git: {
      title: "Git & Version Control",
      shortDescription: "Commits, branches, merging, rebasing, and pull requests.",
      description: "Stop fearing Git. Master commits, branches, merges, rebases, conflict resolution, and the PR workflow that every team uses.",
      prereqs: ["html"],
      tasks: ["Initialize a repo and push to GitHub", "Resolve a real merge conflict", "Open a pull request"],
      resources: [
        res("docs", "Pro Git Book", "git-scm.com", "https://git-scm.com/book/en/v2"),
        res("youtube", "Git Tutorial for Beginners", "YouTube — Programming with Mosh", "https://www.youtube.com/watch?v=8JJ101D3knE", 70),
        res("exercise", "Learn Git Branching", "learngitbranching.js.org", "https://learngitbranching.js.org/"),
      ],
      quiz: [
        quizQ("Which command creates and switches to a new branch?", ["git branch new", "git checkout -b new", "git switch new", "git new branch"], 1, "git checkout -b new (or git switch -c new) creates and switches in one step."),
        quizQ("What does git rebase do?", ["Merges branches", "Replays commits onto another base", "Deletes a branch", "Creates a tag"], 1, "Rebase moves commits onto a new base — cleaner history than a merge commit."),
        quizQ("Which file lists ignored paths?", [".gitignore", ".git/ignore", ".gitconfig", "ignore.git"], 0, ".gitignore is committed and tells Git which paths to skip."),
      ],
      xp: 90,
      minutes: 75,
    },
    react: {
      title: "React Fundamentals",
      shortDescription: "Components, props, state, and the rendering model.",
      description: "Learn React's mental model: components, props, state, controlled inputs, and the render lifecycle. Build small UIs without reaching for a framework.",
      prereqs: ["js"],
      tasks: ["Build a counter and todo list", "Lift state up between components", "Compose a small dashboard"],
      resources: [
        res("docs", "React Docs", "react.dev", "https://react.dev/learn"),
        res("youtube", "React JS Crash Course", "YouTube — Traversy Media", "https://www.youtube.com/watch?v=w7ejDZ8SWv8", 100),
        res("github", "react", "GitHub — facebook", "https://github.com/facebook/react"),
      ],
      quiz: [
        quizQ("How do you pass data from parent to child?", ["context", "state", "props", "redux"], 2, "Props are the standard one-way data flow from parent to child."),
        quizQ("Which hook stores local component state?", ["useEffect", "useState", "useMemo", "useRef"], 1, "useState is the primary hook for local component state."),
        quizQ("What does React do with the virtual DOM?", ["Renders directly to canvas", "Diffs and applies minimal updates", "Stores HTML strings", "Replaces the entire page"], 1, "React diffs the new tree against the previous one and applies minimal real-DOM updates."),
      ],
      xp: 180,
      minutes: 200,
    },
    hooks: {
      title: "React Hooks Deep Dive",
      shortDescription: "useEffect, custom hooks, and dependency arrays.",
      description: "Master useEffect, useMemo, useCallback, useRef, and authoring custom hooks. Understand why dependency arrays matter and how to spot stale closures.",
      prereqs: ["react"],
      tasks: ["Write a useDebounce hook", "Build a useLocalStorage hook", "Refactor a component into custom hooks"],
      resources: [
        res("docs", "Built-in Hooks", "react.dev", "https://react.dev/reference/react/hooks"),
        res("youtube", "10 React Hooks You Need to Know", "YouTube — Web Dev Simplified", "https://www.youtube.com/watch?v=TNhaISOUy6Q", 35),
        res("github", "usehooks-ts", "GitHub — juliencrn", "https://github.com/juliencrn/usehooks-ts"),
      ],
      quiz: [
        quizQ("When does useEffect run by default?", ["Only on mount", "After every render", "Before render", "On unmount only"], 1, "Without a dependency array, useEffect runs after every render."),
        quizQ("What does an empty dependency array do?", ["Runs on every render", "Runs once after mount", "Never runs", "Runs on unmount"], 1, "[] runs the effect once after mount and cleans up on unmount."),
        quizQ("Why use useCallback?", ["To memoize values", "To memoize functions for stable identity", "To replace useState", "To run side effects"], 1, "useCallback returns a stable function reference across renders."),
      ],
      xp: 200,
      minutes: 180,
    },
    node: {
      title: "Node.js Basics",
      shortDescription: "Modules, npm, fs, http, and the event loop on the server.",
      description: "Understand Node's runtime: modules, npm, the event loop, fs, streams, and how Node differs from the browser.",
      prereqs: ["js"],
      tasks: ["Write a CLI script with fs", "Spin up a raw http server", "Publish a tiny npm module locally"],
      resources: [
        res("docs", "Node.js Docs", "nodejs.org", "https://nodejs.org/en/docs/"),
        res("youtube", "Node.js Crash Course", "YouTube — Traversy Media", "https://www.youtube.com/watch?v=fBNz5xF-Kx4", 90),
        res("github", "node", "GitHub — nodejs", "https://github.com/nodejs/node"),
      ],
      quiz: [
        quizQ("Which module reads files synchronously?", ["http", "fs", "os", "path"], 1, "fs (file system) provides both sync and async file APIs."),
        quizQ("What does require() return for a file module?", ["module.exports", "exports", "default export", "the file path"], 0, "require() returns module.exports of the resolved module."),
        quizQ("Which is true about Node's event loop?", ["It runs on multiple threads by default", "It is single-threaded but non-blocking via libuv", "It blocks on I/O", "It only runs in Chrome"], 1, "Node uses a single JS thread with libuv handling async I/O via a thread pool."),
      ],
      xp: 140,
      minutes: 130,
    },
    express: {
      title: "Express Routing & Middleware",
      shortDescription: "REST APIs, middleware, error handling, and routers.",
      description: "Build production-shaped Express APIs: routers, middleware chains, validation, error handling, and structured controllers.",
      prereqs: ["node"],
      tasks: ["Create a CRUD API for notes", "Add validation middleware", "Wire a centralized error handler"],
      resources: [
        res("docs", "Express Guide", "expressjs.com", "https://expressjs.com/en/guide/routing.html"),
        res("youtube", "Express JS Crash Course", "YouTube — Traversy Media", "https://www.youtube.com/watch?v=L72fhGm1tfE", 65),
        res("github", "express", "GitHub — expressjs", "https://github.com/expressjs/express"),
      ],
      quiz: [
        quizQ("What does next() do in middleware?", ["Sends a response", "Passes control to the next middleware", "Closes the server", "Restarts the request"], 1, "next() yields to the next middleware in the chain (or error handler)."),
        quizQ("How do you parse JSON bodies in Express 4+?", ["Manually with JSON.parse", "express.json()", "body-parser is required", "It's automatic"], 1, "express.json() is the built-in body parser since Express 4.16."),
        quizQ("Where does Express look for route params like /users/:id?", ["req.body", "req.query", "req.params", "req.headers"], 2, "Path parameters live on req.params."),
      ],
      xp: 180,
      minutes: 150,
    },
    rest: {
      title: "REST API Design",
      shortDescription: "Resources, status codes, versioning, and idempotency.",
      description: "Design REST APIs that don't feel like an afterthought. Learn resource modeling, proper status codes, idempotency, pagination, and versioning strategies.",
      prereqs: ["express"],
      tasks: ["Design a paginated /posts endpoint", "Document with OpenAPI", "Audit an existing API for REST violations"],
      resources: [
        res("article", "REST API Tutorial", "restfulapi.net", "https://restfulapi.net/"),
        res("docs", "OpenAPI Specification", "openapis.org", "https://www.openapis.org/"),
        res("github", "awesome-rest", "GitHub — marmelab", "https://github.com/marmelab/awesome-rest"),
      ],
      quiz: [
        quizQ("Which method should be idempotent?", ["POST", "PUT", "PATCH", "CONNECT"], 1, "PUT is defined as idempotent — calling it N times has the same effect as once."),
        quizQ("Which status code means 'created'?", ["200", "201", "204", "301"], 1, "201 Created is the canonical response for successful resource creation."),
        quizQ("Where should pagination metadata live?", ["Only in the body", "Only in headers", "Either body or Link headers — both are common", "URL fragment"], 2, "Both response body fields and Link headers (RFC 5988) are valid patterns."),
      ],
      xp: 160,
      minutes: 120,
    },
    pg: {
      title: "PostgreSQL Foundations",
      shortDescription: "Tables, joins, indexes, and transactions.",
      description: "Stop fearing SQL. Master tables, joins, indexes, transactions, and how Postgres explains its query plans.",
      prereqs: ["rest"],
      tasks: ["Design a normalized schema for a blog", "Write joins across 3 tables", "Read an EXPLAIN ANALYZE plan"],
      resources: [
        res("docs", "PostgreSQL Documentation", "postgresql.org", "https://www.postgresql.org/docs/"),
        res("youtube", "Learn PostgreSQL Tutorial", "YouTube — freeCodeCamp", "https://www.youtube.com/watch?v=qw--VYLpxG4", 240),
        res("exercise", "SQL Bolt", "sqlbolt.com", "https://sqlbolt.com/"),
      ],
      quiz: [
        quizQ("Which join returns rows that match in BOTH tables?", ["LEFT JOIN", "RIGHT JOIN", "INNER JOIN", "FULL OUTER JOIN"], 2, "INNER JOIN returns only rows with matches on both sides."),
        quizQ("Which index type is the Postgres default?", ["GIN", "GiST", "B-tree", "Hash"], 2, "B-tree is the default and best for equality and range queries."),
        quizQ("What does ACID's 'I' stand for?", ["Independence", "Isolation", "Indexing", "Idempotency"], 1, "Isolation — concurrent transactions don't see each other's intermediate state."),
      ],
      xp: 200,
      minutes: 180,
    },
    orm: {
      title: "ORMs & Drizzle",
      shortDescription: "Type-safe DB access with migrations and schemas.",
      description: "Wire up Drizzle (or Prisma) for type-safe queries, migrations, and schema-first development. Understand when to drop down to raw SQL.",
      prereqs: ["pg"],
      tasks: ["Define a schema with Drizzle", "Write a migration", "Query with relations"],
      resources: [
        res("docs", "Drizzle ORM Docs", "orm.drizzle.team", "https://orm.drizzle.team/docs/overview"),
        res("github", "drizzle-orm", "GitHub — drizzle-team", "https://github.com/drizzle-team/drizzle-orm"),
        res("youtube", "Drizzle ORM in 100 Seconds", "YouTube — Fireship", "https://www.youtube.com/watch?v=i_mAHOhpBSA", 5),
      ],
      quiz: [
        quizQ("What is a migration?", ["A backup", "A versioned schema change", "A query optimizer", "An ORM-only file"], 1, "Migrations are versioned, ordered scripts that evolve the schema."),
        quizQ("Why prefer prepared statements?", ["They're faster always", "They prevent SQL injection", "They auto-cache", "They are required by Postgres"], 1, "Prepared statements separate code from data, eliminating injection."),
        quizQ("When should you drop to raw SQL with an ORM?", ["Never", "For complex queries the ORM struggles to express", "For all SELECTs", "For migrations"], 1, "ORMs cover 95% — raw SQL is the right escape hatch for complex queries."),
      ],
      xp: 220,
      minutes: 160,
    },
    auth: {
      title: "Auth, JWT & Cookies",
      shortDescription: "Sessions, JWTs, HttpOnly cookies, and CSRF.",
      description: "Build secure auth: hash passwords correctly, choose between sessions and JWTs, store tokens safely, and defeat XSS/CSRF.",
      prereqs: ["express"],
      tasks: ["Implement signup/login with bcrypt", "Issue a JWT in an HttpOnly cookie", "Add a protected middleware"],
      resources: [
        res("docs", "JWT Introduction", "jwt.io", "https://jwt.io/introduction"),
        res("youtube", "JWT Auth With Node & Express", "YouTube — Web Dev Simplified", "https://www.youtube.com/watch?v=mbsmsi7l3r4", 30),
        res("article", "Auth Best Practices", "OWASP Cheat Sheet", "https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html"),
      ],
      quiz: [
        quizQ("Why use HttpOnly cookies for tokens?", ["They are faster", "JS cannot read them, blocking XSS theft", "They expire faster", "They are smaller"], 1, "HttpOnly cookies are inaccessible to document.cookie, mitigating XSS token theft."),
        quizQ("What does bcrypt's cost factor control?", ["Hash length", "Salt length", "Hashing iterations (work factor)", "Cipher"], 2, "The cost factor exponentially increases iterations to slow brute force."),
        quizQ("Which header carries a Bearer JWT?", ["X-Token", "Cookie", "Authorization", "WWW-Authenticate"], 2, "Authorization: Bearer <token>."),
      ],
      xp: 220,
      minutes: 180,
    },
    deploy: {
      title: "Deployment & Production",
      shortDescription: "Hosting, env management, observability, and CI.",
      description: "Ship to the world. Deploy frontends to Vercel, backends to Render or Railway, manage env vars, set up CI/CD, and add basic observability.",
      prereqs: ["orm", "auth"],
      tasks: ["Deploy a frontend to Vercel", "Deploy an API + DB to Render", "Wire a GitHub Actions CI"],
      resources: [
        res("docs", "Vercel Deployment", "vercel.com", "https://vercel.com/docs/deployments/overview"),
        res("docs", "Render Docs", "render.com", "https://render.com/docs"),
        res("youtube", "GitHub Actions Tutorial", "YouTube — TechWorld with Nana", "https://www.youtube.com/watch?v=R8_veQiYBjI", 35),
      ],
      quiz: [
        quizQ("Why never commit .env files?", ["They are huge", "They contain secrets", "They break Git", "They are platform-specific"], 1, "Environment files contain credentials and must stay out of version control."),
        quizQ("What's a 'twelve-factor' app principle?", ["Single deployment per repo", "Strict separation of config from code", "Always use Docker", "Always SSR"], 1, "12-factor: config in environment, never in code."),
        quizQ("Best place to store DB credentials in production?", ["Code", "Environment variables / secret manager", "README", "Frontend bundle"], 1, "Secret managers / env vars — never in source control or client code."),
      ],
      xp: 250,
      minutes: 220,
    },
  },
  layout: [
    { key: "html", col: 0, row: 0 },
    { key: "css", col: 0, row: 1 },
    { key: "git", col: 2, row: 0 },
    { key: "js", col: 1, row: 2 },
    { key: "react", col: 0, row: 3 },
    { key: "hooks", col: 0, row: 4 },
    { key: "node", col: 2, row: 2 },
    { key: "express", col: 2, row: 3 },
    { key: "rest", col: 2, row: 4 },
    { key: "pg", col: 1, row: 5 },
    { key: "orm", col: 1, row: 6 },
    { key: "auth", col: 2, row: 5 },
    { key: "deploy", col: 1, row: 7 },
  ],
});

// ============ DEVOPS ROADMAP ============
const devOps = buildRoadmap({
  slug: "devops",
  title: "DevOps & Cloud Engineering",
  description: "From bare-metal Linux to Kubernetes orchestration. Build the muscle to ship, scale, and observe production systems with confidence.",
  category: "devops",
  iconKey: "Boxes",
  accentColor: "violet",
  difficulty: "intermediate",
  estimatedHours: 220,
  questsByKey: {
    linux: {
      title: "Linux Fundamentals",
      shortDescription: "Filesystem, processes, permissions, and pipes.",
      description: "Become fluent in the shell: navigating the filesystem, processes, permissions, redirection, and pipes — the bedrock of DevOps.",
      prereqs: [],
      tasks: ["Master 30 essential shell commands", "Set permissions with chmod", "Compose commands with pipes"],
      resources: [
        res("docs", "The Linux Documentation Project", "tldp.org", "https://tldp.org/"),
        res("youtube", "Linux Crash Course", "YouTube — NetworkChuck", "https://www.youtube.com/watch?v=ROjZy1WbCIA", 60),
        res("exercise", "Linux Journey", "linuxjourney.com", "https://linuxjourney.com/"),
      ],
      quiz: [
        quizQ("Which command lists files including hidden ones?", ["ls", "ls -a", "dir", "show"], 1, "ls -a includes dotfiles."),
        quizQ("What does chmod 755 mean?", ["rwxr-xr-x", "rw-rw-rw-", "rwxrwxrwx", "r--r--r--"], 0, "7=rwx, 5=r-x, 5=r-x → rwxr-xr-x."),
        quizQ("Which signal does kill send by default?", ["SIGKILL", "SIGTERM", "SIGINT", "SIGHUP"], 1, "kill defaults to SIGTERM, allowing graceful shutdown."),
      ],
      xp: 100,
      minutes: 100,
    },
    shell: {
      title: "Shell Scripting",
      shortDescription: "Bash scripting, variables, loops, and conditionals.",
      description: "Automate everything. Write robust Bash scripts with variables, loops, conditionals, error handling, and proper quoting.",
      prereqs: ["linux"],
      tasks: ["Write a backup script", "Parse CLI arguments", "Add proper error handling with set -euo pipefail"],
      resources: [
        res("docs", "Bash Reference Manual", "gnu.org", "https://www.gnu.org/software/bash/manual/bash.html"),
        res("youtube", "Bash Scripting Full Course", "YouTube — freeCodeCamp", "https://www.youtube.com/watch?v=tK9Oc6AEnR4", 180),
        res("article", "Defensive Bash Programming", "kvz.io", "https://kvz.io/bash-best-practices.html"),
      ],
      quiz: [
        quizQ("What does 'set -e' do?", ["Echoes commands", "Exits on error", "Enables debug mode", "Exports vars"], 1, "set -e exits the script on any non-zero exit code."),
        quizQ("Which is the proper way to quote a variable?", ["$var", "$(var)", "\"$var\"", "'${var}'"], 2, "Double-quote variables to prevent word splitting and globbing."),
        quizQ("What does 2>&1 do?", ["Silences stderr", "Redirects stderr to stdout", "Doubles output", "Reads stdin twice"], 1, "Redirects file descriptor 2 (stderr) to wherever 1 (stdout) currently points."),
      ],
      xp: 130,
      minutes: 120,
    },
    gitflow: {
      title: "Git Workflows",
      shortDescription: "Trunk-based, GitFlow, and PR review culture.",
      description: "Scale Git for teams: trunk-based vs. GitFlow, branch strategies, code review etiquette, and conventional commits.",
      prereqs: [],
      tasks: ["Adopt conventional commits", "Run a self code review", "Practice rebasing onto main"],
      resources: [
        res("article", "Trunk-Based Development", "trunkbaseddevelopment.com", "https://trunkbaseddevelopment.com/"),
        res("docs", "Conventional Commits", "conventionalcommits.org", "https://www.conventionalcommits.org/"),
        res("youtube", "Git Workflows Compared", "YouTube — GitKraken", "https://www.youtube.com/watch?v=Rg4Ozoxd7-c", 18),
      ],
      quiz: [
        quizQ("In trunk-based dev, how long do feature branches live?", ["Months", "Hours to days", "A sprint", "Until merged once"], 1, "Trunk-based favors very short-lived branches to reduce merge pain."),
        quizQ("Which conventional commit type is for new features?", ["fix:", "chore:", "feat:", "ci:"], 2, "feat: signals a user-facing feature addition."),
        quizQ("Why squash merge?", ["Faster", "Cleaner history — one commit per PR", "Required by GitHub", "Triggers CI"], 1, "Squash collapses a PR to a single, semantic commit on main."),
      ],
      xp: 110,
      minutes: 90,
    },
    docker: {
      title: "Docker Fundamentals",
      shortDescription: "Images, containers, layers, and Dockerfiles.",
      description: "Containerize applications. Understand images vs containers, Dockerfile best practices, layer caching, and multi-stage builds.",
      prereqs: ["shell"],
      tasks: ["Containerize a Node.js app", "Optimize with multi-stage builds", "Push an image to a registry"],
      resources: [
        res("docs", "Docker Get Started", "docker.com", "https://docs.docker.com/get-started/"),
        res("youtube", "Docker Crash Course", "YouTube — Fireship", "https://www.youtube.com/watch?v=gAkwW2tuIqE", 12),
        res("github", "awesome-docker", "GitHub — veggiemonk", "https://github.com/veggiemonk/awesome-docker"),
      ],
      quiz: [
        quizQ("What is a Docker image?", ["A running container", "A read-only template", "A Linux distro", "A Dockerfile"], 1, "Images are read-only templates; containers are running instances."),
        quizQ("Which Dockerfile instruction sets the working directory?", ["CWD", "DIR", "WORKDIR", "PWD"], 2, "WORKDIR sets the cwd for subsequent instructions and the container's entry."),
        quizQ("Why use multi-stage builds?", ["Faster runtime", "Smaller final images by discarding build deps", "Required for Alpine", "To support multi-arch"], 1, "Multi-stage lets you copy only artifacts to a slim final image."),
      ],
      xp: 200,
      minutes: 160,
    },
    volumes: {
      title: "Docker Volumes & Networking",
      shortDescription: "Persistent storage and container networking.",
      description: "Persist data with named volumes and bind mounts. Connect containers via user-defined networks. Understand the lifecycle of data outside containers.",
      prereqs: ["docker"],
      tasks: ["Create a named volume for Postgres", "Connect two containers via a network", "Inspect volume drivers"],
      resources: [
        res("docs", "Manage Data in Docker", "docker.com", "https://docs.docker.com/storage/"),
        res("youtube", "Docker Volumes Explained", "YouTube — TechWorld with Nana", "https://www.youtube.com/watch?v=p2PH_YPCsis", 18),
      ],
      quiz: [
        quizQ("What's the difference between volumes and bind mounts?", ["No difference", "Volumes are Docker-managed; binds reference host paths", "Volumes are slower", "Bind mounts cannot be shared"], 1, "Volumes are Docker-managed and portable; bind mounts tie to host paths."),
        quizQ("Where are named volumes stored?", ["Anywhere on disk", "/var/lib/docker/volumes by default", "In the image", "In the container"], 1, "/var/lib/docker/volumes is the default location on Linux."),
        quizQ("How do containers on the same user-defined network reach each other?", ["By IP only", "By container name (DNS)", "Via host network", "They cannot"], 1, "User-defined networks provide automatic DNS resolution by container name."),
      ],
      xp: 180,
      minutes: 130,
    },
    compose: {
      title: "Docker Compose",
      shortDescription: "Multi-container apps with one YAML file.",
      description: "Orchestrate multi-container stacks: services, networks, volumes, env files, and depends_on. The path from one container to a real local stack.",
      prereqs: ["volumes"],
      tasks: ["Compose web + api + db", "Use env_file for secrets", "Add a healthcheck"],
      resources: [
        res("docs", "Compose File Reference", "docker.com", "https://docs.docker.com/compose/compose-file/"),
        res("github", "awesome-compose", "GitHub — docker", "https://github.com/docker/awesome-compose"),
        res("youtube", "Docker Compose in 12 Minutes", "YouTube — TechWorld with Nana", "https://www.youtube.com/watch?v=Qw9zlE3t8Ko", 12),
      ],
      quiz: [
        quizQ("Which command starts a Compose stack?", ["docker compose start", "docker compose up", "docker compose run", "docker run compose"], 1, "docker compose up creates and starts services from compose.yaml."),
        quizQ("What does depends_on do?", ["Waits until other service is healthy by default", "Just controls startup order", "Mounts volumes", "Forwards ports"], 1, "By default depends_on only orders startup; healthchecks add condition: service_healthy."),
        quizQ("Where do environment variables go?", ["Only in the Dockerfile", "environment: or env_file: in compose", "command line only", "image labels"], 1, "Compose supports both inline environment and external env_file."),
      ],
      xp: 200,
      minutes: 140,
    },
    ci: {
      title: "CI with GitHub Actions",
      shortDescription: "Automated test, lint, build, and deploy pipelines.",
      description: "Build CI/CD pipelines that run on every PR: lint, test, type-check, build, and deploy. Master matrix builds, caching, and secrets.",
      prereqs: ["gitflow", "docker"],
      tasks: ["Run tests on PR", "Cache node_modules between runs", "Deploy on tag push"],
      resources: [
        res("docs", "GitHub Actions Docs", "github.com", "https://docs.github.com/en/actions"),
        res("youtube", "GitHub Actions Tutorial", "YouTube — TechWorld with Nana", "https://www.youtube.com/watch?v=R8_veQiYBjI", 35),
        res("github", "awesome-actions", "GitHub — sdras", "https://github.com/sdras/awesome-actions"),
      ],
      quiz: [
        quizQ("What is a workflow file?", ["A bash script", "A YAML in .github/workflows", "A Python file", "A JSON in /actions"], 1, ".github/workflows/*.yml defines GitHub Actions workflows."),
        quizQ("How do you reuse a curated step?", ["copy-paste", "uses: actions/checkout@v4", "imports", "include:"], 1, "uses: <action>@<ref> pulls in a reusable composite or JS action."),
        quizQ("Where do you store secrets for Actions?", ["In the YAML", "Repository or organization Secrets", "In env files committed to repo", "In the README"], 1, "Use GitHub-managed Secrets — never commit them."),
      ],
      xp: 220,
      minutes: 160,
    },
    k8s: {
      title: "Kubernetes Intro",
      shortDescription: "Pods, deployments, services, and kubectl.",
      description: "Take the leap from Compose to Kubernetes. Understand pods, deployments, services, and the kubectl workflow.",
      prereqs: ["compose"],
      tasks: ["Run a kind cluster locally", "Deploy a sample app", "Expose it with a Service"],
      resources: [
        res("docs", "Kubernetes Basics", "kubernetes.io", "https://kubernetes.io/docs/tutorials/kubernetes-basics/"),
        res("youtube", "Kubernetes Course", "YouTube — TechWorld with Nana", "https://www.youtube.com/watch?v=X48VuDVv0do", 240),
        res("github", "kubernetes", "GitHub — kubernetes", "https://github.com/kubernetes/kubernetes"),
      ],
      quiz: [
        quizQ("What is a Pod?", ["A node", "Smallest deployable unit, one+ containers", "A service mesh", "A deployment"], 1, "A Pod is the atomic deployment unit in K8s — typically one container."),
        quizQ("Which resource manages replicas?", ["Pod", "Deployment", "Service", "ConfigMap"], 1, "A Deployment owns ReplicaSets which own Pods."),
        quizQ("What does a Service do?", ["Builds images", "Provides stable network identity for pods", "Stores secrets", "Schedules pods"], 1, "Services give a stable IP/DNS routing to a set of pods."),
      ],
      xp: 280,
      minutes: 240,
    },
    terraform: {
      title: "Infrastructure as Code with Terraform",
      shortDescription: "Declarative cloud infra with HCL.",
      description: "Provision cloud infra declaratively. Master providers, state, modules, and the plan/apply workflow.",
      prereqs: ["ci"],
      tasks: ["Provision a VPC and EC2", "Use a community module", "Manage state remotely"],
      resources: [
        res("docs", "Terraform Documentation", "terraform.io", "https://developer.hashicorp.com/terraform/docs"),
        res("youtube", "Terraform in 100 Seconds", "YouTube — Fireship", "https://www.youtube.com/watch?v=tomUWcQ0P3k", 5),
        res("github", "terraform", "GitHub — hashicorp", "https://github.com/hashicorp/terraform"),
      ],
      quiz: [
        quizQ("What does terraform plan do?", ["Applies changes", "Shows what would change", "Destroys infra", "Initializes providers"], 1, "plan computes a diff between desired state and current state."),
        quizQ("Where should state live in production?", ["Local file in repo", "Remote backend (S3 + DynamoDB lock)", "In the application DB", "Memory"], 1, "Remote, locked state is essential for team collaboration."),
        quizQ("What is a module?", ["A provider", "A reusable bundle of Terraform configs", "A backend", "A resource"], 1, "Modules package related resources for reuse."),
      ],
      xp: 240,
      minutes: 200,
    },
    awsec2: {
      title: "AWS EC2 & Networking",
      shortDescription: "Instances, security groups, VPCs, subnets.",
      description: "Master AWS compute basics: launch EC2, design VPCs, configure security groups, and connect to the internet via NAT and Internet Gateways.",
      prereqs: ["linux"],
      tasks: ["Launch and SSH into an EC2 instance", "Design a public/private subnet VPC", "Configure security groups"],
      resources: [
        res("docs", "Amazon EC2 User Guide", "aws.amazon.com", "https://docs.aws.amazon.com/ec2/index.html"),
        res("youtube", "AWS EC2 Tutorial", "YouTube — Be A Better Dev", "https://www.youtube.com/watch?v=TxT6PNJts-s", 25),
      ],
      quiz: [
        quizQ("What is a Security Group?", ["A user role", "A stateful virtual firewall around an instance", "A subnet", "An IAM policy"], 1, "Security Groups are stateful, instance-level firewalls."),
        quizQ("Public subnet means what?", ["Public IPs auto-assigned", "Has a route to an Internet Gateway", "No firewall", "Owned by AWS"], 1, "Public subnet = subnet routed to an IGW."),
        quizQ("What's the cheapest EC2 purchase option for spiky workloads?", ["On-Demand", "Reserved", "Spot", "Dedicated"], 2, "Spot is cheapest but interruptible — ideal for fault-tolerant jobs."),
      ],
      xp: 220,
      minutes: 180,
    },
    awss3: {
      title: "AWS S3 & Object Storage",
      shortDescription: "Buckets, signed URLs, lifecycle, and CDN.",
      description: "Use S3 right: buckets, presigned URLs, lifecycle rules, versioning, and fronting with CloudFront.",
      prereqs: ["awsec2"],
      tasks: ["Host a static site on S3", "Generate a presigned upload URL", "Add a lifecycle rule"],
      resources: [
        res("docs", "Amazon S3 User Guide", "aws.amazon.com", "https://docs.aws.amazon.com/s3/index.html"),
        res("youtube", "AWS S3 in 10 Minutes", "YouTube — Be A Better Dev", "https://www.youtube.com/watch?v=e6w9LwZJFIA", 12),
      ],
      quiz: [
        quizQ("What is a presigned URL?", ["A URL with embedded creds", "A short-lived signed URL granting limited access", "A CloudFront URL", "A bucket policy"], 1, "Presigned URLs let third parties access objects with time-bound credentials."),
        quizQ("Bucket names must be:", ["Globally unique", "Region unique", "Account unique", "Anything"], 0, "S3 bucket names are globally unique across all AWS accounts."),
        quizQ("Which feature retains object versions?", ["Lifecycle", "Versioning", "Replication", "Encryption"], 1, "Bucket versioning preserves and retrieves every object version."),
      ],
      xp: 200,
      minutes: 130,
    },
    monitor: {
      title: "Monitoring & Observability",
      shortDescription: "Metrics, logs, traces — Prometheus & Grafana.",
      description: "You can't fix what you can't see. Instrument apps, scrape with Prometheus, visualize with Grafana, and design alerts that don't burn engineers out.",
      prereqs: ["k8s", "awss3"],
      tasks: ["Run Prometheus locally", "Build a Grafana dashboard", "Define a meaningful alert"],
      resources: [
        res("docs", "Prometheus Docs", "prometheus.io", "https://prometheus.io/docs/introduction/overview/"),
        res("docs", "Grafana Docs", "grafana.com", "https://grafana.com/docs/"),
        res("youtube", "Prometheus and Grafana Crash Course", "YouTube — TechWorld with Nana", "https://www.youtube.com/watch?v=h4Sl21AKiDg", 30),
      ],
      quiz: [
        quizQ("What is a 'gauge' metric?", ["Always-increasing counter", "Value that can go up or down", "A histogram", "A label"], 1, "Gauges represent current values like CPU use that fluctuate."),
        quizQ("Which is a Prometheus query language?", ["SQL", "PromQL", "GraphQL", "JMESPath"], 1, "PromQL is Prometheus's functional query language."),
        quizQ("Best alerting practice?", ["Alert on everything", "Alert on user-impacting symptoms", "Email every WARN", "No alerts"], 1, "Alert on symptoms (e.g. error rate, latency) — not every cause."),
      ],
      xp: 280,
      minutes: 220,
    },
  },
  layout: [
    { key: "linux", col: 0, row: 0 },
    { key: "shell", col: 0, row: 1 },
    { key: "gitflow", col: 2, row: 0 },
    { key: "docker", col: 1, row: 2 },
    { key: "volumes", col: 0, row: 3 },
    { key: "compose", col: 1, row: 4 },
    { key: "ci", col: 2, row: 3 },
    { key: "k8s", col: 1, row: 5 },
    { key: "terraform", col: 2, row: 4 },
    { key: "awsec2", col: 0, row: 5 },
    { key: "awss3", col: 0, row: 6 },
    { key: "monitor", col: 1, row: 7 },
  ],
});

// ============ DATA SCIENCE ROADMAP ============
const dataSci = buildRoadmap({
  slug: "data-science",
  title: "Data Science & ML",
  description: "From Python fundamentals to deploying neural networks. The path to becoming a working data scientist who ships models, not notebooks.",
  category: "data-science",
  iconKey: "BrainCircuit",
  accentColor: "emerald",
  difficulty: "intermediate",
  estimatedHours: 240,
  questsByKey: {
    py: {
      title: "Python Foundations",
      shortDescription: "Syntax, data types, comprehensions, and idioms.",
      description: "Become Pythonic. Learn the core syntax, data structures, list comprehensions, and idiomatic patterns that make Python so productive for data work.",
      prereqs: [],
      tasks: ["Solve 20 list-comprehension exercises", "Build a CLI tool", "Use virtualenv & pip"],
      resources: [
        res("docs", "Python Tutorial", "python.org", "https://docs.python.org/3/tutorial/"),
        res("youtube", "Python for Beginners", "YouTube — Programming with Mosh", "https://www.youtube.com/watch?v=_uQrJ0TkZlc", 360),
        res("exercise", "Python Track", "Exercism", "https://exercism.org/tracks/python"),
      ],
      quiz: [
        quizQ("Which is a list comprehension?", ["{x for x in xs}", "[x for x in xs]", "(x for x in xs)", "x.map()"], 1, "[expr for x in xs] is a list comprehension; {} is a set, () is a generator."),
        quizQ("What does PEP 8 cover?", ["Type hints", "Style guide", "Async syntax", "Packaging"], 1, "PEP 8 is Python's official style guide."),
        quizQ("Which is the immutable sequence type?", ["list", "tuple", "set", "dict"], 1, "Tuples are immutable; lists, sets, and dicts are mutable."),
      ],
      xp: 100,
      minutes: 120,
    },
    numpy: {
      title: "NumPy",
      shortDescription: "Arrays, broadcasting, and vectorized math.",
      description: "Vectorize everything. Master ndarrays, broadcasting, slicing, and the performance leap from Python loops to NumPy ops.",
      prereqs: ["py"],
      tasks: ["Vectorize a Python loop", "Master broadcasting rules", "Build a small image filter"],
      resources: [
        res("docs", "NumPy User Guide", "numpy.org", "https://numpy.org/doc/stable/user/index.html"),
        res("youtube", "NumPy Tutorial", "YouTube — Keith Galli", "https://www.youtube.com/watch?v=GB9ByFAIAH4", 60),
      ],
      quiz: [
        quizQ("What is broadcasting?", ["A network protocol", "Aligning shapes for vectorized ops", "Parallelism", "Type promotion"], 1, "Broadcasting auto-aligns array shapes following well-defined rules."),
        quizQ("Default dtype of np.array([1,2,3])?", ["float64", "int32", "int64", "object"], 2, "Integer arrays default to int64 on 64-bit platforms."),
        quizQ("What does .reshape(-1, 4) do?", ["Errors", "Infers the first dim", "Transposes", "Flattens"], 1, "-1 tells NumPy to infer that dimension from the total size."),
      ],
      xp: 140,
      minutes: 130,
    },
    pandas: {
      title: "Pandas",
      shortDescription: "DataFrames, joins, group-by, and time series.",
      description: "Wrangle real data. DataFrames, indexing, merging, group-by, time series, and reshaping are the data scientist's bread and butter.",
      prereqs: ["numpy"],
      tasks: ["Clean a messy CSV", "Group-by and aggregate", "Resample time series"],
      resources: [
        res("docs", "Pandas Documentation", "pandas.pydata.org", "https://pandas.pydata.org/docs/"),
        res("youtube", "Pandas Tutorial", "YouTube — Corey Schafer", "https://www.youtube.com/watch?v=ZyhVh-qRZPA", 90),
        res("exercise", "Pandas Exercises", "GitHub — guipsamora", "https://github.com/guipsamora/pandas_exercises"),
      ],
      quiz: [
        quizQ("Which method joins two DataFrames on a key?", [".merge()", ".concat()", ".join_on()", ".union()"], 0, "merge() does SQL-style joins; concat stacks frames."),
        quizQ("What does df.iloc[0] return?", ["Row by label", "Row by position", "Column by name", "Single value"], 1, "iloc is positional; loc is label-based."),
        quizQ("Best way to handle missing values?", ["Always drop them", "Always fill with 0", "Depends on context — drop, fill, impute, or model", "Convert to strings"], 2, "Strategy depends on the data and downstream model."),
      ],
      xp: 200,
      minutes: 180,
    },
    plot: {
      title: "Visualization with Matplotlib",
      shortDescription: "Plots, axes, styling, and storytelling with data.",
      description: "Tell stories with charts. Master figures, axes, plot types, and the design choices that turn data into insight.",
      prereqs: ["pandas"],
      tasks: ["Plot a multi-axis time series", "Style a chart for publication", "Build a small dashboard"],
      resources: [
        res("docs", "Matplotlib Docs", "matplotlib.org", "https://matplotlib.org/stable/contents.html"),
        res("youtube", "Matplotlib Tutorial", "YouTube — Corey Schafer", "https://www.youtube.com/watch?v=UO98lJQ3QGI", 30),
      ],
      quiz: [
        quizQ("What's the difference between figure and axes?", ["No difference", "Figure is the canvas; axes is a single plot", "Axes is the title", "Figure is one bar"], 1, "Figure is the whole canvas; axes is a coordinate system inside it."),
        quizQ("Which library wraps Matplotlib for stats charts?", ["Plotly", "Seaborn", "Altair", "Bokeh"], 1, "Seaborn provides high-level statistical plot wrappers."),
        quizQ("Best chart for trends over time?", ["Pie", "Line", "Stacked bar", "Heatmap"], 1, "Line charts are the canonical choice for trends over time."),
      ],
      xp: 130,
      minutes: 100,
    },
    stats: {
      title: "Statistics for ML",
      shortDescription: "Distributions, hypothesis tests, and Bayes basics.",
      description: "Build statistical intuition: distributions, sampling, hypothesis tests, confidence intervals, and Bayes' theorem.",
      prereqs: ["numpy"],
      tasks: ["Run a t-test on real data", "Bootstrap a confidence interval", "Apply Bayes to a classifier"],
      resources: [
        res("article", "Think Stats", "greenteapress.com", "https://greenteapress.com/wp/think-stats-2e/"),
        res("youtube", "Statistics for Data Science", "YouTube — freeCodeCamp", "https://www.youtube.com/watch?v=xxpc-HPKN28", 60),
      ],
      quiz: [
        quizQ("What does a p-value of 0.03 mean?", ["3% chance the null is true", "3% chance of seeing data this extreme if null is true", "97% chance of being right", "Not significant"], 1, "p-value is P(data | null), not P(null | data)."),
        quizQ("Which distribution is the bell curve?", ["Poisson", "Normal", "Uniform", "Binomial"], 1, "The normal (Gaussian) distribution is the classic bell curve."),
        quizQ("Bootstrap is mainly for:", ["Optimization", "Estimating sampling distributions", "Boosting models", "Initialization"], 1, "Bootstrapping resamples to approximate sampling distributions."),
      ],
      xp: 200,
      minutes: 180,
    },
    sql: {
      title: "SQL for Analytics",
      shortDescription: "Window functions, CTEs, and analytical queries.",
      description: "Go beyond SELECT *. Master window functions, CTEs, advanced GROUP BY, and the analytical patterns every data scientist needs.",
      prereqs: ["pandas"],
      tasks: ["Compute a 7-day rolling average in SQL", "Rank rows with ROW_NUMBER()", "Refactor a query into CTEs"],
      resources: [
        res("docs", "PostgreSQL Window Functions", "postgresql.org", "https://www.postgresql.org/docs/current/tutorial-window.html"),
        res("youtube", "Advanced SQL", "YouTube — Mode Analytics", "https://www.youtube.com/watch?v=Qh1mJSWE9Yg", 40),
        res("exercise", "Mode SQL Tutorial", "Mode", "https://mode.com/sql-tutorial/"),
      ],
      quiz: [
        quizQ("What is a CTE?", ["A type of join", "A WITH-clause named subquery", "A column type", "A trigger"], 1, "Common Table Expression — readable named subqueries via WITH."),
        quizQ("Which window fn assigns unique row numbers?", ["RANK()", "DENSE_RANK()", "ROW_NUMBER()", "NTILE()"], 2, "ROW_NUMBER() always gives unique sequential numbers."),
        quizQ("Why use HAVING over WHERE?", ["Faster", "Filters aggregates after GROUP BY", "Same thing", "Required for DISTINCT"], 1, "WHERE filters rows before grouping; HAVING filters groups after."),
      ],
      xp: 180,
      minutes: 150,
    },
    sklearn: {
      title: "scikit-learn Essentials",
      shortDescription: "Pipelines, train/test, and the estimator API.",
      description: "Master the unified scikit-learn API: fit/predict, pipelines, cross-validation, and the train/test/validation discipline.",
      prereqs: ["stats", "sql"],
      tasks: ["Build a Pipeline with preprocessing + model", "Run cross-validation", "Tune with GridSearchCV"],
      resources: [
        res("docs", "scikit-learn User Guide", "scikit-learn.org", "https://scikit-learn.org/stable/user_guide.html"),
        res("github", "scikit-learn", "GitHub — scikit-learn", "https://github.com/scikit-learn/scikit-learn"),
        res("youtube", "scikit-learn Tutorial", "YouTube — Data School", "https://www.youtube.com/watch?v=elojMnjn4kk", 90),
      ],
      quiz: [
        quizQ("Why split into train/test?", ["To save memory", "To estimate generalization", "To speed up training", "It's optional"], 1, "Train/test estimates how well the model generalizes to unseen data."),
        quizQ("What does Pipeline do?", ["Saves models", "Chains transformers and an estimator", "Parallelizes training", "Visualizes results"], 1, "Pipelines compose transformers + final estimator into one object."),
        quizQ("What does cross-validation reduce?", ["Bias", "Variance in performance estimate", "Compute time", "Feature count"], 1, "CV reduces the variance of the generalization estimate."),
      ],
      xp: 240,
      minutes: 200,
    },
    linear: {
      title: "Linear & Logistic Models",
      shortDescription: "The workhorses: regression and classification baselines.",
      description: "Build the most useful baselines in ML: linear regression, logistic regression, regularization, and the math you should actually understand.",
      prereqs: ["sklearn"],
      tasks: ["Train a logistic regression on a tabular dataset", "Compare L1 vs L2 regularization", "Interpret coefficients"],
      resources: [
        res("article", "An Introduction to Statistical Learning", "statlearning.com", "https://www.statlearning.com/"),
        res("youtube", "Logistic Regression Explained", "YouTube — StatQuest", "https://www.youtube.com/watch?v=yIYKR4sgzI8", 8),
      ],
      quiz: [
        quizQ("What does L2 regularization do?", ["Drives coefs to zero", "Penalizes large coefs (smaller, not zero)", "Removes features", "Boosts training speed"], 1, "L2 (ridge) shrinks coefficients but rarely to exactly zero — that's L1 (lasso)."),
        quizQ("Logistic regression outputs:", ["Continuous values", "Probabilities via sigmoid", "Class labels only", "Distances"], 1, "Linear combination → sigmoid → probability ∈ (0,1)."),
        quizQ("Best metric for imbalanced classification?", ["Accuracy", "Precision/recall/F1 or AUC", "MSE", "R²"], 1, "Accuracy hides minority-class failures; use PR curves, F1, or AUC."),
      ],
      xp: 220,
      minutes: 180,
    },
    trees: {
      title: "Tree-Based Models",
      shortDescription: "Decision trees, random forests, and gradient boosting.",
      description: "Master the most powerful tabular ML family: decision trees, random forests, and gradient boosting (XGBoost / LightGBM).",
      prereqs: ["linear"],
      tasks: ["Train a random forest baseline", "Train an XGBoost model", "Compare feature importances"],
      resources: [
        res("docs", "XGBoost Docs", "xgboost.readthedocs.io", "https://xgboost.readthedocs.io/"),
        res("youtube", "Gradient Boost Explained", "YouTube — StatQuest", "https://www.youtube.com/watch?v=3CC4N4z3GJc", 16),
        res("github", "xgboost", "GitHub — dmlc", "https://github.com/dmlc/xgboost"),
      ],
      quiz: [
        quizQ("Random forests reduce variance via:", ["Boosting", "Bagging + feature subsampling", "Stacking", "Pruning"], 1, "RF averages many decorrelated trees — bagging plus per-split feature subsets."),
        quizQ("Gradient boosting builds trees:", ["Independently in parallel", "Sequentially, each correcting prior errors", "Always one big tree", "Randomly"], 1, "Boosting builds sequential weak learners on residuals/gradients."),
        quizQ("Why are tree models popular for tabular data?", ["They handle non-linearity & mixed types", "They're always fastest", "They never overfit", "They beat deep nets on images"], 0, "Trees handle non-linearity, mixed types, and missing data with little prep."),
      ],
      xp: 240,
      minutes: 200,
    },
    nn: {
      title: "Neural Network Foundations",
      shortDescription: "Perceptrons, backprop, and the loss landscape.",
      description: "Build the mental model: forward pass, loss, backprop, gradients, and why deep nets work. Implement a tiny one from scratch.",
      prereqs: ["linear"],
      tasks: ["Implement a 1-hidden-layer net in NumPy", "Hand-derive backprop", "Visualize a loss landscape"],
      resources: [
        res("article", "CS231n Notes", "Stanford", "https://cs231n.github.io/"),
        res("youtube", "Neural Networks From Scratch", "YouTube — 3Blue1Brown", "https://www.youtube.com/watch?v=aircAruvnKk", 19),
      ],
      quiz: [
        quizQ("What activation introduces non-linearity?", ["Linear", "ReLU/sigmoid/tanh", "Identity", "Bias"], 1, "Non-linear activations let networks model non-linear functions."),
        quizQ("What does backprop compute?", ["Loss", "Gradients of loss w.r.t. params", "Predictions", "Initial weights"], 1, "Backprop applies chain rule to compute parameter gradients."),
        quizQ("Why use mini-batches?", ["Always faster", "Trade-off between SGD noise and full-batch stability", "Required by GPUs", "More accurate"], 1, "Mini-batches balance gradient quality with hardware utilization."),
      ],
      xp: 280,
      minutes: 240,
    },
    pytorch: {
      title: "PyTorch Essentials",
      shortDescription: "Tensors, autograd, and training loops.",
      description: "Get fluent in PyTorch: tensors, autograd, modules, optimizers, and the canonical training loop.",
      prereqs: ["nn"],
      tasks: ["Train MNIST end-to-end", "Build a custom Dataset", "Use an LR scheduler"],
      resources: [
        res("docs", "PyTorch Tutorials", "pytorch.org", "https://pytorch.org/tutorials/"),
        res("youtube", "PyTorch Crash Course", "YouTube — freeCodeCamp", "https://www.youtube.com/watch?v=IC0_FRiX-sw", 240),
        res("github", "pytorch", "GitHub — pytorch", "https://github.com/pytorch/pytorch"),
      ],
      quiz: [
        quizQ("What does .backward() do?", ["Resets gradients", "Computes gradients via autograd", "Steps the optimizer", "Saves the model"], 1, ".backward() runs reverse-mode autodiff on the loss tensor."),
        quizQ("Why call optimizer.zero_grad()?", ["Resets weights", "Clears accumulated gradients", "Closes the model", "Skips a step"], 1, "Gradients accumulate by default — clear before each backward pass."),
        quizQ("nn.Module subclasses must implement:", ["__call__", "forward", "__init__ only", "step"], 1, "Override forward(); __call__ wraps it with hooks."),
      ],
      xp: 280,
      minutes: 240,
    },
    deployml: {
      title: "Model Deployment",
      shortDescription: "Serve models with FastAPI, monitor drift, ship.",
      description: "Take models from notebook to API: serve with FastAPI, containerize, monitor drift, and version reproducibly.",
      prereqs: ["pytorch", "trees"],
      tasks: ["Wrap a model in a FastAPI endpoint", "Containerize and deploy", "Add a basic drift monitor"],
      resources: [
        res("docs", "FastAPI Docs", "fastapi.tiangolo.com", "https://fastapi.tiangolo.com/"),
        res("article", "Designing ML Systems", "Chip Huyen", "https://huyenchip.com/ml-interviews-book/contents/2.2.5-system-design.html"),
        res("youtube", "Deploy ML with FastAPI", "YouTube — KGP Talkie", "https://www.youtube.com/watch?v=h5wLuVDr0oc", 35),
      ],
      quiz: [
        quizQ("Why monitor for drift?", ["Models break loudly", "Inputs and outputs shift silently in prod", "Drift is rare", "Only for images"], 1, "Distribution shift can silently degrade models — monitoring catches it."),
        quizQ("What's a feature store?", ["A model registry", "Centralized, versioned feature pipeline", "An A/B test", "A GPU"], 1, "Feature stores standardize and version features across train/serve."),
        quizQ("Best place to log predictions?", ["Nowhere", "Structured logs and a metrics backend", "Stdout only", "User emails"], 1, "Structured logs + metrics enable monitoring, auditing, and A/B."),
      ],
      xp: 320,
      minutes: 260,
    },
  },
  layout: [
    { key: "py", col: 1, row: 0 },
    { key: "numpy", col: 0, row: 1 },
    { key: "pandas", col: 0, row: 2 },
    { key: "plot", col: 0, row: 3 },
    { key: "stats", col: 1, row: 2 },
    { key: "sql", col: 2, row: 2 },
    { key: "sklearn", col: 1, row: 4 },
    { key: "linear", col: 0, row: 5 },
    { key: "trees", col: 0, row: 6 },
    { key: "nn", col: 2, row: 5 },
    { key: "pytorch", col: 2, row: 6 },
    { key: "deployml", col: 1, row: 7 },
  ],
});

// ---------- Badges ----------
export const badges: Badge[] = [
  { id: "bdg_1", name: "First Quest", description: "Conquered your very first quest. The journey begins.", iconKey: "Sparkles", rarity: "common", requirement: "Complete 1 quest" },
  { id: "bdg_2", name: "Container Captain", description: "All Docker quests cleared. You think in layers now.", iconKey: "Boxes", rarity: "rare", requirement: "Complete all Docker quests" },
  { id: "bdg_3", name: "Hook Master", description: "All React Hooks quests conquered. Stale closures fear you.", iconKey: "Anchor", rarity: "rare", requirement: "Complete all React quests" },
  { id: "bdg_4", name: "Pipeline Plumber", description: "Built and broke and rebuilt CI pipelines until they sang.", iconKey: "GitMerge", rarity: "epic", requirement: "Complete CI + Deployment quests" },
  { id: "bdg_5", name: "Data Whisperer", description: "Tamed Pandas and made DataFrames behave.", iconKey: "Database", rarity: "rare", requirement: "Complete Pandas + SQL quests" },
  { id: "bdg_6", name: "Streak Sentinel", description: "Held a 7-day streak. Showed up when it counted.", iconKey: "Flame", rarity: "common", requirement: "Maintain a 7-day streak" },
  { id: "bdg_7", name: "Streak Sentinel II", description: "Thirty unbroken days. Habit, not motivation.", iconKey: "Flame", rarity: "epic", requirement: "Maintain a 30-day streak" },
  { id: "bdg_8", name: "Roadmap Conqueror", description: "Cleared an entire roadmap, end to end.", iconKey: "Trophy", rarity: "legendary", requirement: "Complete a full roadmap" },
  { id: "bdg_9", name: "Architect's Mark", description: "Reached the rank of Architect. The map is yours now.", iconKey: "Crown", rarity: "legendary", requirement: "Reach Level 35" },
  { id: "bdg_10", name: "Quiz Slayer", description: "Aced 10 Boss Quizzes without a single retry.", iconKey: "Swords", rarity: "epic", requirement: "Pass 10 quizzes on first attempt" },
];

// ---------- Activity heatmap (last 365 days) ----------
function generateActivity(): ActivityDay[] {
  const days: ActivityDay[] = [];
  const today = new Date();
  for (let i = 364; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    // Realistic-ish: random with bursts and quiet stretches.
    const seed = Math.sin(i * 12.9898) * 43758.5453;
    const r = seed - Math.floor(seed); // 0..1
    let xp = 0;
    let qc = 0;
    if (i < 12) {
      // current streak — last 12 days active
      xp = 60 + Math.floor(r * 280);
      qc = 1 + Math.floor(r * 3);
    } else if (r > 0.55) {
      xp = Math.floor(r * 380);
      qc = Math.floor(r * 4);
    } else if (r > 0.40) {
      xp = Math.floor(r * 100);
      qc = r > 0.45 ? 1 : 0;
    }
    days.push({ date: d.toISOString().slice(0, 10), xpEarned: xp, questsCompleted: qc });
  }
  return days;
}

// ---------- Default user ----------
const allRoadmaps = [fullStack, devOps, dataSci];
const fullStackQuests = fullStack.quests;
// Pick first 6 + a couple from devops/data-sci to look like real progress
const defaultCompleted = [
  fullStackQuests[0]!.id, // html
  fullStackQuests[1]!.id, // css
  fullStackQuests[2]!.id, // git
  fullStackQuests[3]!.id, // js
  fullStackQuests[4]!.id, // react
  fullStackQuests[5]!.id, // hooks
  fullStackQuests[6]!.id, // node
  fullStackQuests[7]!.id, // express
  devOps.quests[0]!.id,   // linux
  devOps.quests[1]!.id,   // shell
  devOps.quests[3]!.id,   // docker
  dataSci.quests[0]!.id,  // py
  dataSci.quests[1]!.id,  // numpy
];

export const defaultUser: User = {
  id: "user_1",
  username: "Aerith.dev",
  email: "aerith@devquest.io",
  avatarUrl: "",
  xp: 3280,
  level: 7,
  title: "Junior Developer",
  streak: 12,
  longestStreak: 24,
  completedQuestIds: defaultCompleted,
  earnedBadgeIds: ["bdg_1", "bdg_3", "bdg_5", "bdg_6", "bdg_2", "bdg_10"],
  joinedAt: "2025-09-14T10:00:00.000Z",
  lastActiveAt: new Date().toISOString(),
};

// ---------- Leaderboard ----------
export const leaderboard: LeaderboardEntry[] = [
  { rank: 1, user: { id: "u_legend", username: "n3on.zero", avatarUrl: "", level: 47, xp: 96420, streak: 188, title: "Architect" } },
  { rank: 2, user: { id: "u_2", username: "kira.codes", avatarUrl: "", level: 41, xp: 71250, streak: 64, title: "Architect" } },
  { rank: 3, user: { id: "u_3", username: "ghost.fn", avatarUrl: "", level: 38, xp: 53400, streak: 22, title: "Architect" } },
  { rank: 4, user: { id: "u_4", username: "drift.io", avatarUrl: "", level: 33, xp: 48720, streak: 41, title: "Tech Specialist" } },
  { rank: 5, user: { id: "u_5", username: "voidstack", avatarUrl: "", level: 29, xp: 35400, streak: 7, title: "Tech Specialist" } },
  { rank: 6, user: { id: "u_6", username: "rune.dev", avatarUrl: "", level: 25, xp: 24900, streak: 18, title: "Tech Specialist" } },
  { rank: 7, user: { id: "u_7", username: "echo.bit", avatarUrl: "", level: 21, xp: 16800, streak: 4, title: "Tech Specialist" } },
  { rank: 8, user: { id: "u_8", username: "cipher.sh", avatarUrl: "", level: 18, xp: 14400, streak: 0, title: "Senior Apprentice" } },
  { rank: 9, user: { id: "u_9", username: defaultUser.username, avatarUrl: "", level: defaultUser.level, xp: defaultUser.xp, streak: defaultUser.streak, title: defaultUser.title } },
  { rank: 10, user: { id: "u_10", username: "axiom.dev", avatarUrl: "", level: 6, xp: 2400, streak: 9, title: "Junior Developer" } },
  { rank: 11, user: { id: "u_11", username: "loop.guard", avatarUrl: "", level: 5, xp: 1700, streak: 11, title: "Junior Developer" } },
  { rank: 12, user: { id: "u_12", username: "nullbyte", avatarUrl: "", level: 4, xp: 1100, streak: 2, title: "Apprentice Coder" } },
];

export const allActivity: ActivityDay[] = generateActivity();

export const allQuests: Quest[] = [
  ...fullStack.quests,
  ...devOps.quests,
  ...dataSci.quests,
];

export const allRoadmapsList: Roadmap[] = allRoadmaps.map((r) => r.roadmap);

// In-memory dynamic roadmaps (created via the Generate page)
export const dynamicRoadmaps: { roadmap: Roadmap; quests: Quest[] }[] = [];
