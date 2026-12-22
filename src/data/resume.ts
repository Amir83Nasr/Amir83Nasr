import { toEnglishDigits } from "../lib/i18n";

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
  period?: string;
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

const ONGOING_PERIOD_RE = /\b(present|current|now)\b|اکنون|تاکنون|حال حاضر/i;

function getLatestPeriodYear(period?: string): number {
  if (!period) return Number.NEGATIVE_INFINITY;
  if (ONGOING_PERIOD_RE.test(period)) return Number.POSITIVE_INFINITY;
  const matches = toEnglishDigits(period).match(/\d{4}/g);
  if (!matches) return Number.NEGATIVE_INFINITY;
  return Math.max(...matches.map(Number));
}

export function sortByPeriodDesc<T extends { period?: string }>(items: readonly T[]): T[] {
  return [...items].sort((a, b) => getLatestPeriodYear(b.period) - getLatestPeriodYear(a.period));
}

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
  "I am an energetic, curious person who loves computers, good design, and building things that genuinely work well.",
  "Since childhood, art and design have inspired me to blend creativity with engineering.",
  "Alongside my studies at the University of Tehran, I put that energy into turning ideas into clean, thoughtful products.",
  "When I care about something, I stay committed all the way to the end and keep refining until it reaches my standard.",
  "I believe in doing things the proper and cleanest way, not taking shortcuts just to finish faster.",
  "Organization and attention to detail, in both my work and everyday life, are principles I never compromise on.",
  "I thrive in positive, upbeat environments where people enjoy what they do and take pride in building something great together.",
  "For me, great work feels just as good to create as it does to use.",
];

export const skillGroups: SkillGroup[] = [
  {
    label: "Design",
    items: ["Photoshop", "Illustrator", "InDesign", "Figma"],
  },
  {
    label: "Frontend",
    items: ["Next.js", "Tailwind CSS", "TypeScript", "React"],
  },
  {
    label: "Backend",
    items: ["FastAPI", "NestJS", "Redis", "PostgreSQL", "MongoDB"],
  },
  {
    label: "DevOps & Infra",
    items: ["Docker", "Linux", "CI/CD", "GitHub Actions", "Git", "Network+", "PaaS", "IaaS"],
  },
];

export const mainSkills: string[] = skillGroups.flatMap((group) => group.items);

export const experiences: Experience[] = [
  {
    title: "Admin Panel Developer",
    subtitle: "ChaharSooq Group",
    period: "2026 (1405)",
  },
  {
    title: "CEO & Founder",
    subtitle: "ToopSet",
    period: "2026 (1405)",
  },
  {
    title: "Graphic Team Lead",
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
    title: "Media Team Lead",
    subtitle: "Scientific Association, University of Tehran",
    period: "2024 (1403)",
  },
  {
    title: "Teaching Assistant",
    subtitle: "Advanced Programming (OOP)",
    period: "2023 (1402)",
    note: "Under supervision of Dr. Razieh Gheyasi",
  },
  {
    title: "Accountant",
    subtitle: "Mahdis Group",
    period: "2025 (1404)",
  },
  {
    title: "Typist",
    subtitle: "Chakavak Group",
    period: "2025 (1404)",
  },
  {
    title: "Cyberspace Lab Member",
    subtitle: "University of Tehran",
    period: "2022 - 2025",
  },
  {
    title: "Graphic Designer & Editor",
    subtitle: "University of Tehran Publication",
    period: "2026 (1405)",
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
        url: "https://toopset.ir",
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
