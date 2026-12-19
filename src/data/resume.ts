export interface Profile {
  nameLines: string[];
  roles: string[];
  email: string;
  phone: string;
  handle: string;
  githubUrl: string;
  photo: string;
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
  college: string;
  period: string;
}

export interface FocusArea {
  title: string;
  description: string;
}

export interface Certification {
  title: string;
  instructor: string;
  provider: string;
}

export interface Project {
  name: string;
  tagline: string;
  description: string;
  stack: string[];
}

export interface AdditionalProject {
  name: string;
  description: string;
}

export interface ProjectPage {
  header: string;
  footer?: string;
  projects: Project[];
  additional?: AdditionalProject[];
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
  photo: "profile.jpg",
  photoWebp: "profile.webp",
};

export const focusAreas: FocusArea[] = [
  {
    title: "Web Development",
    description: "Type-safe React, Next.js & TypeScript apps.",
  },
  {
    title: "UI/UX & Design",
    description: "Interfaces & visual identity in Figma & Adobe.",
  },
  {
    title: "Tools & Systems",
    description: "Docker, Git, Linux & networking fundamentals.",
  },
];

export const about: string[] = [
  "I'm an energetic and passionate person who loves computers, learning new tech, and building cool stuff.",
  "Ever since I was a kid, I've loved art and design — so naturally, I ended up blending creativity with technology.",
  "I'm more than committed to things that matter to me. I won't let go until I reach the quality I have in mind.",
  "I believe in doing things the right and proper way, not just the easiest way.",
  "I always try to deliver my work precisely and with excellence.",
  "Organization and attention to detail whether in real life or in my work are my number one principles.",
];

export const mainSkills: string[] = [
  "Photoshop",
  "Illustrator",
  "Figma",
  "FastAPI",
  "PostgreSQL",
  "MongoDB",
  "TypeScript",
  "React",
  "Next.js",
  "Docker",
  "Git",
  "Network+",
];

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
    title: "Bachelor Student",
    field: "Computer Engineering",
    university: "University of Tehran",
    college: "College of Farabi",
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
          "A Persian-first sports court discovery and reservation platform designed for real-world booking workflows. Includes role-based dashboards, real-time availability, booking management, payment simulation, authentication, and administrative tools.",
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
      },
      {
        name: "1DRouter",
        tagline: "Local AI Routing Gateway & Dashboard",
        description:
          "An OpenAI-compatible local AI gateway that routes requests across multiple upstream providers. Provides model and account fallback, OAuth and API-key management, token usage tracking, request/response translation, and a web dashboard.",
        stack: ["TypeScript", "Next.js", "Node.js", "OpenAI-Compatible APIs", "Docker", "npm"],
      },
      {
        name: "Renamiq",
        tagline: "Cross-Platform Media Organization Desktop App",
        description:
          "A local-first desktop application for organizing movie and TV libraries. It scans media folders, parses noisy release filenames, matches subtitles, previews rename operations, detects collisions, and provides undoable batch operations.",
        stack: ["Tauri 2", "React", "TypeScript", "Vite", "Tailwind CSS", "Rust", "SQLite"],
      },
    ],
  },
  {
    header: "Personal Projects",
    footer: `Git Hub: ${displayUrl(profile.githubUrl)}`,
    projects: [
      {
        name: "Rastin",
        tagline: "Farsi Translation Chrome Extension",
        description:
          "A lightweight Chrome extension that translates non-Persian web pages into Farsi while preserving technical content. Provides full-page translation, RTL layout, select-to-translate, intelligent code detection, translation caching, progressive rendering, and instant restoration.",
        stack: [
          "JavaScript",
          "Chrome Extension API",
          "Manifest V3",
          "Google Translate API",
          "RTL",
          "Iran Yekan X",
        ],
      },
      {
        name: "Tarhino",
        tagline: "Teacher Lesson Planning & Schedule Management Platform",
        description:
          "A mobile-first Persian and RTL platform for lesson planning and schedule management. Designed around school, class, subject, schedule, and teacher workflows with a modern full-stack architecture.",
        stack: [
          "Next.js",
          "React",
          "TypeScript",
          "Tailwind CSS",
          "shadcn/ui",
          "Zustand",
          "TanStack Query",
          "FastAPI",
          "PostgreSQL",
          "pnpm",
          "Turborepo",
          "uv",
        ],
      },
    ],
    additional: [
      {
        name: "ShahrAra",
        description:
          "Municipal engagement platform for reporting urban problems and submitting improvement ideas through an interactive map.",
      },
      {
        name: "Habitt",
        description:
          "Terminal-based habit tracker with Todo management, activity tracking, Jalali calendar, Pomodoro, statistics, and an extensible plugin system.",
      },
      {
        name: "@amir83nasr/map",
        description:
          "Publish-ready React MapLibre location picker with Persian RTL support, vector maps, search, reverse geocoding, snap-to-road interaction, configurable controls, and built-in Persian map typography.",
      },
    ],
    link: { label: "GitHub:", url: "https://github.com/Amir83Nasr" },
  },
];
