export async function generateAIRoadmap(topic: string) {
  const t = topic.toLowerCase();
  
  const getDetailedQuests = (domain: string) => {
    if (domain === "web") {
      return [
        { 
          title: "Internet Fundamentals", 
          desc: "How the web works, DNS, HTTP, and Browsers.", 
          tasks: ["Understand HTTP/HTTPS", "How DNS works", "What is a Domain Name", "Browsers and how they work"],
          content: "The internet is a global network of computers connected together. When you type a URL, your browser uses DNS to find the IP address of the server, then sends an HTTP request to fetch the HTML, CSS, and JS files."
        },
        { 
          title: "HTML Basics", 
          desc: "Semantic HTML, Forms, and Validations.", 
          tasks: ["Basic Tags", "Forms and Validations", "Conventions and Best Practices", "Semantic HTML"],
          content: "HTML is the skeleton of the web. Semantic HTML uses tags like <article>, <section>, and <nav> to give meaning to your content, which helps with SEO and Accessibility."
        },
        { 
          title: "CSS Fundamentals", 
          desc: "Layouts, Box Model, and Selectors.", 
          tasks: ["Learn the basics", "Box Model", "Selectors", "Colors & Units"],
          content: "CSS is what makes the web look beautiful. The Box Model is the most important concept, consisting of Margin, Border, Padding, and Content."
        },
        { 
          title: "Modern CSS Layouts", 
          desc: "Flexbox and CSS Grid mastery.", 
          tasks: ["Flexbox", "CSS Grid", "Responsive Design", "Media Queries"],
          content: "Flexbox is for 1D layouts (rows or columns), while CSS Grid is for 2D layouts. Using these with Media Queries allows you to create responsive apps for any device."
        },
        { 
          title: "JavaScript Mastery", 
          desc: "Variables, Functions, and Async logic.", 
          tasks: ["Syntax & Basic Constructs", "DOM Manipulation", "Fetch API / Ajax", "ES6+ Features"],
          content: "JavaScript is the engine of the web. Modern JS (ES6+) introduced Arrow Functions, Template Literals, and Destructuring. The Fetch API allows you to talk to servers without refreshing the page."
        }
      ];
    }
    // ... default AI/General paths follow the same pattern
    return [
      { title: "Phase 1: Foundations", desc: `Basic core concepts of ${topic}.`, tasks: ["Setting up tools", "Core syntax"], content: `Welcome to ${topic}. We start by setting up your local environment and understanding the absolute basics.` },
      { title: "Phase 2: Intermediate", desc: "Moving towards professional usage.", tasks: ["Best practices", "Modularization"], content: "Now that you know the basics, we focus on writing clean, reusable, and scalable code." },
      { title: "Phase 3: Advanced", desc: "Complex architectures and scaling.", tasks: ["Optimization", "Deployment"], content: "The final stage is about performance. We'll learn how to optimize your app and deploy it to millions of users." }
    ];
  };

  let domain = "general";
  if (t.includes("web") || t.includes("front") || t.includes("back") || t.includes("full")) domain = "web";
  else if (t.includes("ai") || t.includes("data") || t.includes("prompt")) domain = "ai";

  const rawQuests = getDetailedQuests(domain);
  const quests = rawQuests.map((q, i) => ({
    id: `q-${i}`,
    title: q.title,
    shortDescription: q.desc,
    description: q.content, // Using content as the main description
    xpReward: 100 + (i * 20),
    estimatedMinutes: 45 + (q.tasks.length * 15),
    position: { x: (i % 2 === 0 ? 80 : 380), y: 80 + (i * 180) },
    tasks: q.tasks.map((taskLabel, ti) => ({ id: `t-${i}-${ti}`, label: taskLabel })),
    resources: [
      { id: `r-${i}-1`, type: "docs", title: "MDN Web Docs", url: "https://developer.mozilla.org", source: "Mozilla" },
      { id: `r-${i}-2`, type: "video", title: "Tutorial Video", url: "https://youtube.com", source: "YouTube" }
    ],
    quiz: q.tasks.slice(0, 2).map((taskLabel, qi) => ({
      id: `quiz-${i}-${qi}`,
      question: `Which concept is key to ${taskLabel}?`,
      options: [
        { id: "o1", text: "Fundamental logic" },
        { id: "o2", text: "Random guessing" }
      ],
      correctOptionId: "o1",
      explanation: "Always stick to the core principles."
    }))
  }));

  return {
    title: `${topic.charAt(0).toUpperCase() + topic.slice(1)} Pro Path`,
    description: `A hyper-detailed, content-rich curriculum for ${topic}. Includes lessons, tasks, and quizzes.`,
    category: "custom",
    difficulty: "professional",
    estimatedHours: quests.length * 4,
    quests: quests
  };
}
