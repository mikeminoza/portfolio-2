import type {
  Education,
  Homepage,
  Profile,
  ProjectContent,
  Role,
  ServicesPage,
  SkillGroup,
} from "@/lib/content";

/**
 * The text the site starts with, and what it shows wherever a field in Studio
 * is blank. Not the place to edit the site: change it in Studio, which offers
 * to load all of this into its blank fields.
 *
 * Data only, because Studio imports it too.
 */
const homepage: Homepage = {
  headline: "I’m Mike. I build web apps, front and back",
  contactButton: "Let’s talk",
  buildVisible: true,
  buildHeading: "Every app starts as loose pieces.",
  buildSteps: [
    {
      title: "The database gives them a place",
      text: "I design the tables: what to keep, and how it all connects.",
    },
    {
      title: "The API sets them moving",
      text: "It checks each request, does the work and sends back an answer.",
    },
    {
      title: "The interface makes them useful",
      text: "The part people see and touch, on any size of screen.",
    },
  ],
  sections: [
    { key: "work", heading: "Work" },
    { key: "about", heading: "About" },
    { key: "tools", heading: "Tools" },
    { key: "experience", heading: "Experience" },
    { key: "ask", heading: "Try it" },
  ],
  moreHeading: "More projects",
  otherToolsHeading: "Also in my projects",
  askHeading: "Ask about Mike’s work",
  askText: "An AI assistant answers from what is on this site.",
  challengeHeading: "Solve a coding problem",
  challengeText:
    "Write JavaScript or Python and run it against real test cases, right in your browser.",
  challengeButton: "Open the editor",
  greeting: "Hi. Ask me anything about Mike’s work.",
  questions: [
    "What does he do?",
    "Where does he work?",
    "Show me his projects",
    "Does he know Laravel?",
  ],
  contactHeading: "Say hello.",
  notFoundHeading: "This page isn’t here",
  notFoundText:
    "The link may be old, or the address may have a typo. My work is still here, so pick a project or start from the homepage.",
  notFoundButton: "Go to the homepage",
};

const services: ServicesPage = {
  visible: true,
  label: "Services",
  heading: "What I can build for you",
  intro:
    "Online stores, web apps, phone apps and websites. I can build the whole thing, or join a project you already have.",
  button: "Email me about a project",
  items: [
    {
      title: "Online stores",
      text: "New features for a store you already run, from product options to a design editor, and a backend that keeps up as it grows.",
      includes: ["New features", "Laravel APIs", "Bug fixes", "Speed improvements"],
      projects: ["musticker", "stickerjapan"],
    },
    {
      title: "Web apps",
      text: "A complete app around the way you work: the database, the API and the screens people use every day.",
      includes: ["Accounts and roles", "Dashboards and charts", "Bookings and forms", "AI features"],
      projects: ["trackle", "sparkquiz", "mednexus"],
    },
    {
      title: "Phone apps",
      text: "One app for Android and iPhone that keeps working offline and catches up when the connection returns.",
      includes: ["Android and iPhone", "Offline use", "Sign-in and sync"],
      projects: ["lotling"],
    },
    {
      title: "Websites",
      text: "A site with a look of its own, quick to load on any screen, with words and pictures you can change yourself.",
      includes: ["Custom design", "Animation", "Easy editing", "Search basics"],
      projects: ["sumi", "ember-and-oak"],
    },
  ],
  stepsHeading: "How it works",
  steps: [
    {
      title: "Tell me what you need",
      text: "Send an email with the problem, your deadline and any examples you like.",
    },
    {
      title: "Agree on a plan",
      text: "I reply with questions, then what I would build, the cost and the timeline.",
    },
    {
      title: "Try it early",
      text: "You get a link while I build, so you can use it and change direction.",
    },
    {
      title: "Put it online",
      text: "I launch it with you and show you how to run it.",
    },
  ],
};

const profile: Profile = {
  name: "Mike Arthur Miñoza",
  title: "Full-Stack Developer",
  openToWork: true,
  availability: "Available for work",
  introduction:
    "By day I write the Laravel APIs behind Musticker, a sticker store in Korea. On my own time I build whole products in Next.js.",
  about:
    "At Glophics, I build APIs and work with databases. In my own projects, I follow the data all the way to the screen. With Trackle, that meant turning a spending log into a way to see where the money goes.",
  intro: [
    "I build web applications end to end — Laravel and PHP on the server, React, Vue and Next.js on the front, MySQL and Postgres underneath.",
    "Currently at Glophics, working on Musticker — a Korea-based custom sticker platform preparing for global expansion.",
  ],
  email: "mikearthurminoza@gmail.com",
  location: "Cebu City, Philippines",
  timeZone: "Asia/Manila",
  socials: [
    { label: "GitHub", href: "https://github.com/mikeminoza" },
    {
      label: "LinkedIn",
      href: "https://www.linkedin.com/in/mike-arthur-mi%C3%B1oza",
    },
    { label: "Email", href: "mailto:mikearthurminoza@gmail.com" },
  ],
};

const experience: Role[] = [
  {
    company: "Glophics",
    description:
      "I build and maintain the Laravel APIs behind Musticker, a custom sticker platform in Korea. I work with the Nuxt.js team to connect new features, trace performance issues and document how each endpoint works.",
    title: "Backend Web Developer",
    period: "Nov 2025 — Present",
    employment: "Full time",
    highlights: [
      "Develops and maintains backend services in PHP, Laravel and Nuxt.js, applying MVC and OOP principles.",
      "Contributes to Musticker, a Korea-based e-commerce platform for custom stickers with plans for global expansion.",
      "Designs and enhances backend features, APIs and database interactions to improve reliability, scalability and performance.",
      "Integrates API features with the frontend and works with frontend developers to resolve technical issues.",
      "Handles debugging, troubleshooting and performance optimisation, and writes the technical documentation that goes with it.",
      "Uses Claude Code for AI-assisted development and Jira for sprint planning.",
    ],
  },
  {
    company: "Applus Velosi Philippines",
    description:
      "I led a team of interns building a job posting system. I wrote the core posting APIs in Laravel, tested and documented them in Postman, and built the responsive frontend in Next.js.",
    title: "Full Stack Developer",
    period: "Feb 2025 — May 2025",
    employment: "Internship",
    highlights: [
      "Built the core job posting features and REST APIs in Laravel.",
      "Tested and documented REST APIs with Postman, validating request and response accuracy.",
      "Led a team of interns as Project Manager for the Job Posting System.",
      "Designed a responsive frontend in Next.js, and reviewed code alongside usability and performance testing.",
    ],
  },
];

const projects: ProjectContent[] = [
  {
    slug: "musticker",
    title: "Musticker",
    caption:
      "A custom sticker store in Korea, getting ready to sell worldwide. I work on its Laravel backend: new API features, database design and performance.",
    summary:
      "A Korea-based e-commerce platform for custom stickers, now preparing for global expansion. Contributed to the backend as part of the team at Glophics — API features, database design and performance work.",
    year: "2025 — Present",
    role: "Backend",
    kind: "professional",
    color: "#f6df4b",
    features: [],
    stack: ["Laravel", "PHP", "Nuxt.js", "MySQL"],
    demo: "https://www.musticker.com/kr",
    staticCover: {
      src: "/projects/musticker.jpg",
      alt: "The Musticker storefront, showing the custom sticker product range.",
    },
  },
  {
    slug: "trackle",
    title: "Trackle",
    caption:
      "Say what you spent and it’s logged. Trackle turns those entries into budgets and charts, and Gemini writes a daily note on where the money is going.",
    summary:
      "Trackle helps people log their expenses and understand their spending. It uses Gemini to surface patterns and answer questions about transactions.",
    year: "2025",
    role: "Full-stack",
    kind: "personal",
    color: "#1c1924",
    features: [],
    stack: ["Next.js", "TypeScript", "Supabase", "Gemini AI"],
    repo: "https://github.com/mikeminoza/Trackle",
    demo: "https://trackle-web.vercel.app",
    staticCover: {
      src: "/projects/trackle.jpg",
      alt: "The Trackle landing page, introducing its budgeting and insights features.",
    },
  },
  {
    slug: "sparkquiz",
    title: "SparkQuiz",
    caption:
      "Give it a topic and a difficulty, and Gemini drafts a multiple-choice quiz. You can edit every question before you share it.",
    summary:
      "SparkQuiz uses Gemini to draft multiple-choice quizzes from a title, a description and a difficulty. Users can edit every question before sharing the quiz.",
    year: "2025",
    role: "Full-stack",
    kind: "personal",
    color: "#6b2bd9",
    features: [],
    stack: ["Next.js", "React", "Supabase", "Gemini AI"],
    repo: "https://github.com/mikeminoza/SparkQuiz",
    demo: "https://sparkquiz.vercel.app",
    staticCover: {
      src: "/projects/sparkquiz.jpg",
      alt: "The SparkQuiz landing page, showing its quiz generation flow.",
    },
  },
  {
    slug: "sumi",
    title: "Sumi",
    caption:
      "A concept site for a twelve-seat sushi counter in Cebu. Scrolling serves the nine courses in order, then introduces the chef and takes a booking.",
    summary:
      "A concept site for a sushi restaurant in Cebu City. I used GSAP to guide readers through a nine-course menu, introduce the chef and lead into a sample reservation flow.",
    year: "2026",
    role: "Frontend",
    kind: "personal",
    color: "#efeae0",
    features: [],
    stack: ["Next.js", "GSAP", "Tailwind CSS"],
    repo: "https://github.com/mikeminoza/sumi.git",
    demo: "https://sumi-jp.vercel.app/",
  },
  {
    slug: "ember-and-oak",
    title: "Ember & Oak",
    caption:
      "A concept site for a Portland café. The page runs from 6am to 6pm as you scroll, and its clock shows the real time in Portland.",
    summary:
      "A concept site for a Portland café. I built the page around the rhythm of a day in the shop, with sections for the menu, sourcing and planning a visit.",
    year: "2026",
    role: "Frontend",
    kind: "personal",
    color: "#f2702f",
    features: [],
    stack: ["Next.js", "Tailwind CSS"],
    repo: "https://github.com/mikeminoza/Ember-Oak",
    demo: "https://ember-oak-pt.vercel.app/",
  },
  {
    slug: "mednexus",
    title: "MedNexus",
    caption:
      "A clinic system for a school. Students and employees book visits and send documents; doctors and staff see only what their role allows.",
    summary:
      "A school clinic management system handling appointments and medical documents for students and employees.",
    year: "2024",
    role: "Full-stack",
    kind: "personal",
    color: "#cfe3f1",
    features: ["Appointments", "Consultations", "Prescriptions", "Medical documents"],
    stack: ["Laravel", "PHP", "MySQL", "Bootstrap"],
    repo: "https://github.com/mikeminoza/MedNexus",
  },
];

const skills: SkillGroup[] = [
  {
    title: "Languages",
    items: ["PHP", "JavaScript", "TypeScript", "Python", "Java", "C", "HTML", "CSS"],
    atWork: ["PHP", "JavaScript", "TypeScript", "HTML", "CSS"],
  },
  {
    title: "Frameworks & libraries",
    items: [
      "Laravel",
      "React",
      "Next.js",
      "Vue.js",
      "Nuxt.js",
      "Tailwind CSS",
      "Bootstrap",
    ],
  },
  {
    title: "Database & backend",
    items: [
      "MySQL",
      "PostgreSQL",
      "Supabase",
      "RESTful APIs",
      "Eloquent ORM",
      "Microservices",
    ],
  },
  {
    title: "Tools",
    items: [
      "Git",
      "GitHub",
      "Docker",
      "Postman",
      "Composer",
      "Vite",
      "AWS",
      "Vercel",
      "Figma",
      "Claude Code",
      "Jira",
    ],
    atWork: [
      "Git",
      "GitHub",
      "Docker",
      "Postman",
      "Composer",
      "Vite",
      "AWS",
      "Figma",
      "Claude Code",
      "Jira",
    ],
  },
  {
    title: "Practices",
    items: ["MVC architecture", "OOP", "Agile", "API design", "CRUD"],
  },
];

const education: Education[] = [
  {
    degree: "Bachelor of Science in Information Systems",
    school: "Cebu Technological University — Main Campus",
    period: "2021 — 2025",
    honors: "Cum Laude",
  },
];

export const DEFAULTS = { homepage, services, profile, experience, projects, skills, education };
