export interface Profile {
  nameLines: string[];
  roles: string[];
  email: string;
  phone: string;
  handle: string;
  githubUrl: string;
  telegramUrl: string;
  photoWebp: string;
}

export interface Experience {
  title: string;
  subtitle: string;
  period: string;
  note?: string;
}

export interface Education {
  title: string;
  field: string;
  university: string;
  period: string;
}

export interface Certification {
  title: string;
  instructor: string;
  provider: string;
}

export interface SkillGroup {
  label: string;
  items: string[];
}

export interface Project {
  name: string;
  tagline: string;
  description: string;
  stack: string[];
  url: string;
}

export interface ProjectPage {
  header: string;
  footer?: string;
  projects: Project[];
  link?: { label: string; url: string };
}

export const displayUrl = (url: string) => url.replace(/^https?:\/\//, "");

export const projectAnchor = (name: string) =>
  `project-${name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")}`;

export const profile: Profile = {
  nameLines: ["Nasrollahi", "Amir Hossein"],
  roles: ["Full stack Web Developer", "UI/UX and Graphic Designer"],
  email: "amirhossein.nasrollahi.dev@gmail.com",
  phone: "09306853363",
  handle: "@amir83nasr",
  githubUrl: "https://github.com/amir83nasr",
  telegramUrl: "https://t.me/amir83nasr",
  photoWebp: "profile.webp",
};

export const about: string[] = [
  "I am a full-stack web developer and UI/UX designer passionate about computers and building reliable products.",
  "Since childhood, art and design have inspired me, leading me to blend creativity with software engineering.",
  "Alongside my Computer Engineering studies at the University of Tehran, I build Persian-first web platforms.",
  "I refine every project until it meets the quality standard I have in mind.",
  "I believe in building things properly rather than taking shortcuts.",
  "I value clean architecture, readable code, and thoughtful interfaces, and I deliver work with precision.",
  "Organization and attention to detail, in both my work and daily life, are principles I never compromise on.",
];

export const skillGroups: SkillGroup[] = [
  {
    label: "Design",
    items: ["Photoshop", "Illustrator", "Figma"],
  },
  {
    label: "Frontend",
    items: ["TypeScript", "React", "Next.js"],
  },
  {
    label: "Backend & Tools",
    items: ["FastAPI", "PostgreSQL", "MongoDB", "Redis", "Docker", "Git", "Network+"],
  },
];

export const mainSkills: string[] = skillGroups.flatMap((group) => group.items);

export const experiences: Experience[] = [
  {
    title: "Graphic Team Lead",
    subtitle: "CARO Company",
    period: "2023 (1402)",
  },
  {
    title: "UI/UX Designer",
    subtitle: "Codinto",
    period: "2024 (1403)",
  },
  {
    title: "Head of Graphic Design",
    subtitle: "CYSP Conferences",
    period: "2023, 2024, 2025",
  },
  {
    title: "Teaching Assistant",
    subtitle: "Fundamentals of Computer and Programming",
    period: "2024 (1403)",
    note: "Under supervision of Dr. Razieh Gheyasi",
  },
  {
    title: "Teaching Assistant",
    subtitle: "Advanced Programming (OOP)",
    period: "2023 (1402)",
    note: "Under supervision of Dr. Razieh Gheyasi",
  },
  {
    title: "Media Manager",
    subtitle: "Scientific Association, University of Tehran",
    period: "2024 (1403)",
  },
];

export const educations: Education[] = [
  {
    title: "Master's",
    field: "Information Technology (IT)",
    university: "University of Tehran, Farabi",
    period: "2026 - Present",
  },
  {
    title: "Bachelor's",
    field: "Computer Engineering",
    university: "University of Tehran, Farabi",
    period: "2022 - 2026",
  },
];

export const certifications: Certification[] = [
  { title: "Git and GitHub", instructor: "Jadi Mirmirani", provider: "Maktab Khooneh" },
  { title: "LPIC 1", instructor: "Jadi Mirmirani", provider: "Maktab Khooneh" },
  { title: "Docker", instructor: "Mohammad Mehrabi", provider: "Maktab Khooneh" },
  { title: "Network+", instructor: "Ardeshir Kaviani", provider: "" },
  { title: "Python, FastAPI", instructor: "Jadi Mirmirani", provider: "Maktab Khooneh" },
];

export const projectPages: ProjectPage[] = [
  {
    header: "Personal Projects",
    footer: `Git Hub: ${displayUrl(profile.githubUrl)}`,
    projects: [
      {
        name: "ToopSet",
        tagline: "Full-Stack Sports Court Reservation Platform",
        description:
          "A Persian-first sports court discovery and reservation platform designed for real-world booking workflows. Includes role-based dashboards, real-time availability, booking management, payment processing, authentication, and administrative tools.",
        stack: [
          "Next.js",
          "React",
          "TypeScript",
          "Tailwind CSS",
          "FastAPI",
          "SQLAlchemy",
          "PostgreSQL",
          "Redis",
          "Docker",
        ],
        url: "https://github.com/Amir83Nasr/ToopSet",
      },
      {
        name: "Mahdis",
        tagline: "Clothing Retail Suite: Storefront, Back Office & Cashier",
        description:
          "A Persian-first retail platform for a clothing business, uniting an online storefront, back-office management, production workshop workflows, and a point-of-sale cashier system in a single Turborepo monorepo.",
        stack: [
          "Next.js",
          "NestJS",
          "TypeScript",
          "Prisma",
          "PostgreSQL",
          "Redis",
          "Bun",
          "Turborepo",
        ],
        url: "https://github.com/Amir83Nasr/Mahdis",
      },
      {
        name: "Tarhino",
        tagline: "Teacher Lesson Planning & Schedule Management Platform",
        description:
          "A mobile-first Persian RTL teacher toolkit that brings class books, a Jalali planner, lesson plans, a file library, and the Shahr Riyazi math game together in one workspace for daily classroom workflows.",
        stack: [
          "Next.js",
          "React",
          "TypeScript",
          "Tailwind CSS",
          "Zustand",
          "FastAPI",
          "PostgreSQL",
          "Bun",
          "Turborepo",
        ],
        url: "https://github.com/Amir83Nasr/Tarhino",
      },
      {
        name: "ChaharSooq",
        tagline: "Product Management & Accounting Panel",
        description:
          "A Persian, RTL-first product management and accounting platform covering inventory, pricing, sales, invoices, and reports in one administrative workspace, backed by a FastAPI and PostgreSQL backend.",
        stack: [
          "Next.js",
          "React",
          "TypeScript",
          "Tailwind CSS",
          "shadcn/ui",
          "FastAPI",
          "SQLAlchemy",
          "PostgreSQL",
          "Docker",
        ],
        url: "https://github.com/Amir83Nasr/ChaharSooq",
      },
    ],
  },
  {
    header: "Personal Projects",
    footer: `Git Hub: ${displayUrl(profile.githubUrl)}`,
    projects: [
      {
        name: "Renamiq",
        tagline: "Cross-Platform Media Organization Desktop App",
        description:
          "A local-first desktop application for organizing movie and TV libraries. It scans media folders, parses noisy release filenames, matches subtitles, previews rename operations, detects collisions, and provides undoable batch operations.",
        stack: ["Tauri 2", "React", "TypeScript", "Vite", "Tailwind CSS", "Rust", "SQLite"],
        url: "https://github.com/Amir83Nasr/Renamiq",
      },
      {
        name: "Sep",
        tagline: "Iranian Payment Gateway Platform",
        description:
          "A modern Iranian payment gateway platform focused on secure online payments, merchant management, transaction processing, and payment tracking, designed with a clean, accessible interface and a scalable architecture.",
        stack: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Figma", "GitHub Actions"],
        url: "https://github.com/Amir83Nasr/Sep",
      },
      {
        name: "FormBuilder",
        tagline: "Persian Program Landing, Application Form & Admin Panel",
        description:
          "A full-stack Persian RTL platform featuring a program landing page, online application form, and a protected admin panel for reviewing submissions, built on Next.js, raw SQL with PostgreSQL, and Zod validation.",
        stack: ["Next.js", "React", "TypeScript", "Tailwind CSS", "PostgreSQL", "Zod", "Docker"],
        url: "https://github.com/Amir83Nasr/FormBuilder",
      },
    ],
  },
  {
    header: "Personal Projects",
    footer: `Git Hub: ${displayUrl(profile.githubUrl)}`,
    projects: [
      {
        name: "@amir83nasr/map",
        tagline: "MapLibre GL Location Picker for React",
        description:
          "A publish-ready React MapLibre location picker with Persian RTL support, vector tiles, search, GPS, and reverse geocoding without an API key, shipped as an npm package with built-in Qom neighborhood suggestions.",
        stack: ["TypeScript", "React", "MapLibre GL", "Vite", "OpenStreetMap", "npm"],
        url: "https://github.com/Amir83Nasr/Map",
      },
      {
        name: "BymaxBotVPN",
        tagline: "Telegram Bot for PiVPN & WireGuard Management",
        description:
          "A Persian-language Telegram bot for managing PiVPN and WireGuard servers, covering accounts, multiple configurations, monthly usage metering, GiB-based Toman billing, and an admin panel for approvals and access.",
        stack: ["Python", "Telegram Bot API", "PiVPN", "WireGuard", "SQLite"],
        url: "https://github.com/Amir83Nasr/BymaxBotVPN",
      },
      {
        name: "Rastin (dsh-rastin)",
        tagline: "Persian RTL Bundle for DeepSeek Harness Web GUI",
        description:
          "A Persian RTL Cordis bundle for the DeepSeek Harness Web GUI, bringing right-to-left chat, queue, and task surfaces in embedded IranYekanX typography with per-message direction handling and custom terminal styling.",
        stack: ["JavaScript", "Cordis", "CSS", "IranYekanX", "pnpm"],
        url: "https://github.com/Amir83Nasr/dsh-rastin",
      },
    ],
  },
];
