import {
  about,
  certifications,
  displayUrl,
  educations,
  experiences,
  mainSkills,
  profile,
  projectPages,
  skillGroups,
  type Certification,
  type Education,
  type Experience,
  type Profile,
  type ProjectPage,
  type SkillGroup,
} from "./resume";
import { toPersianDigits, type Language } from "../lib/i18n";

export interface ResumeStrings {
  pageTitle: string;
  awayTitle: string;
  shareText: string;
  shareResumeLabel: string;
  copiedToast: (name: string) => string;
  copyFailedToast: (name: string) => string;
  shareCopied: string;
  shareFailed: string;
  copyBadge: string;
  copyActionTitle: (name: string) => string;
  copyActionAria: (name: string, value: string) => string;
  openActionTitle: (name: string) => string;
  openActionAria: (name: string) => string;
  scrollHintHorizontal: string;
  scrollHintVertical: string;
  toolbar: {
    navLabel: string;
    verticalView: string;
    horizontalView: string;
    githubLabel: string;
    githubShort: string;
    telegramLabel: string;
    telegramShort: string;
    shareLabel: string;
    shareShort: string;
    downloadLabel: string;
    downloadShort: string;
    pdfFile: string;
    pdfDownloadName: string;
    languageLabel: string;
    languageBadge: string;
  };
  slider: {
    label: string;
    resetLabel: string;
    resetAria: (percent: string) => string;
  };
  brand: {
    openAria: string;
    dialogLabel: string;
    email: string;
    phone: string;
    telegram: string;
    github: string;
  };
  rail: {
    navLabel: string;
    introLabel: string;
    introSummary: (skillCount: number) => string;
    aboutSection: string;
    skillsSection: string;
    experienceLabel: string;
    experienceSummary: (roleCount: number, certCount: number) => string;
    experiencesSection: string;
    certificationsSection: string;
    projectsLabel: string;
    moreProjectsLabel: string;
    projectsSummary: (count: number) => string;
    jumpHint: (index: number) => string;
    pageAria: (index: number, label: string, summary: string) => string;
    compactAria: (index: number, total: number, label: string, open: boolean) => string;
  };
  intro: {
    emailCopyName: string;
    aboutTitle: string;
    aboutCopyAria: string;
    aboutCopyName: string;
    skillsTitle: string;
  };
  experience: {
    phoneHeader: (phone: string) => string;
    phoneCopyName: string;
    telegramFooter: (handle: string) => string;
    telegramLinkName: string;
    experiencesTitle: string;
    educationsTitle: string;
    certificationsTitle: string;
  };
  projects: {
    githubLinkName: string;
    stackLabel: string;
  };
}

export interface LocaleContent {
  lang: Language;
  dir: "ltr" | "rtl";
  formatNumber: (value: string | number) => string;
  profile: Profile;
  about: string[];
  skillGroups: SkillGroup[];
  mainSkills: string[];
  experiences: Experience[];
  educations: Education[];
  certifications: Certification[];
  projectPages: ProjectPage[];
  strings: ResumeStrings;
}

const enContent: LocaleContent = {
  lang: "en",
  dir: "ltr",
  formatNumber: (value) => String(value),
  profile,
  about,
  skillGroups,
  mainSkills,
  experiences,
  educations,
  certifications,
  projectPages,
  strings: {
    pageTitle: "Amir Hossein Nasrollahi",
    awayTitle: "Hey, come back — Amir Hossein Nasrollahi",
    shareText: "Amir Hossein Nasrollahi",
    shareResumeLabel: "Resume",
    copiedToast: (name) => `${name} copied`,
    copyFailedToast: (name) => `Couldn't copy ${name.toLowerCase()}`,
    shareCopied: "Link copied to clipboard",
    shareFailed: "Couldn't copy the link",
    copyBadge: "Copy",
    copyActionTitle: (name) => `Copy ${name.toLowerCase()}`,
    copyActionAria: (name, value) => `Copy ${name.toLowerCase()}: ${value}`,
    openActionTitle: (name) => `Open ${name}`,
    openActionAria: (name) => `Open ${name}`,
    scrollHintHorizontal: "Drag, swipe or scroll",
    scrollHintVertical: "Scroll to explore",
    toolbar: {
      navLabel: "Resume controls",
      verticalView: "Vertical View",
      horizontalView: "Horizontal View",
      githubLabel: "GitHub profile",
      githubShort: "GitHub",
      telegramLabel: "Message on Telegram",
      telegramShort: "Telegram",
      shareLabel: "Share this resume",
      shareShort: "Share",
      downloadLabel: "Download PDF",
      downloadShort: "PDF",
      pdfFile: "Amir Hossein Nasrollahi Resume EN.pdf",
      pdfDownloadName: "Amir Hossein Nasrollahi Resume EN.pdf",
      languageLabel: "نسخه فارسی",
      languageBadge: "فا",
    },
    slider: {
      label: "Page zoom",
      resetLabel: "Reset page zoom",
      resetAria: (percent) => `Reset page zoom (currently ${percent}%)`,
    },
    brand: {
      openAria: "Open contact details",
      dialogLabel: "Contact details",
      email: "Email",
      phone: "Phone",
      telegram: "Telegram",
      github: "GitHub",
    },
    rail: {
      navLabel: "Resume pages",
      introLabel: "Intro",
      introSummary: (skillCount) => `About · ${skillCount} skills`,
      aboutSection: "About Me",
      skillsSection: "Main Skills",
      experienceLabel: "Experience",
      experienceSummary: (roleCount, certCount) =>
        `${roleCount} roles · ${certCount} certifications`,
      experiencesSection: "Experiences",
      certificationsSection: "Certifications",
      projectsLabel: "Projects",
      moreProjectsLabel: "More Projects",
      projectsSummary: (count) => `${count} projects`,
      jumpHint: (index) => `Press ${index} to jump`,
      pageAria: (index, label, summary) => `Page ${index}: ${label} — ${summary}`,
      compactAria: (index, total, label, open) =>
        `Pages: ${index} of ${total} — ${label}. ${open ? "Close" : "Open"} page list`,
    },
    intro: {
      emailCopyName: "Email",
      aboutTitle: "About Me",
      aboutCopyAria: "Copy About Me",
      aboutCopyName: "About Me",
      skillsTitle: "Main Skills",
    },
    experience: {
      phoneHeader: (phone) => `Phone Number: ${phone}`,
      phoneCopyName: "Phone number",
      telegramFooter: (handle) => `Telegram: ${handle}`,
      telegramLinkName: "Telegram",
      experiencesTitle: "Experiences",
      educationsTitle: "Educations",
      certificationsTitle: "Certifications",
    },
    projects: {
      githubLinkName: "GitHub profile",
      stackLabel: "Stack:",
    },
  },
};

const faProfile: Profile = {
  ...profile,
  nameLines: ["امیرحسین", "نصراللهی"],
  roles: ["توسعه‌دهنده فول‌استک وب", "طراح گرافیک، رابط و تجربه کاربری"],
};

const faAbout: string[] = [
  "آدم پرانرژی و علاقه‌مند به دنیای کامپیوتر و طراحی‌ام؛ از اینکه ایده‌ها را به چیزهای کاربردی و خوش‌ساخت تبدیل کنم لذت می‌برم.",
  "از کودکی هنر و طراحی برایم الهام‌بخش بوده و همین علاقه باعث شده خلاقیت را با نگاه مهندسی ترکیب کنم.",
  "در کنار تحصیل در دانشگاه تهران، با همین انگیزه و اشتیاق دنبال یادگیری عمیق و خلق کارهای ماندگارم.",
  "وقتی به کاری علاقه داشته باشم تا ته مسیرش را می‌روم و آن‌قدر صیقلش می‌دهم تا دقیقاً به سطح کیفیتی که در ذهن دارم برسد.",
  "معتقدم هر کاری را باید به اصولی‌ترین و تمیزترین شکل ممکن انجام داد، نه با راه‌های میان‌بُر و سطحی.",
  "نظم و توجه به جزئیات، هم در کار و هم در زندگی روزمره، اصولی هستند که هیچ‌گاه از آن‌ها کوتاه نمی‌آیم.",
  "برایم خیلی مهم است که در محیط کار و زندگی، حال خوب جریان داشته باشد، بهم خوش بگذرد و همه‌چیز در بهترین حالت خودش باشد.",
  "وقتی تیم و فضا خوب باشد، انرژی و خروجی من هم چند برابر می‌شود.",
];

const faSkillGroups: SkillGroup[] = [
  {
    label: "طراحی",
    items: ["Photoshop", "Illustrator", "InDesign", "Figma"],
  },
  {
    label: "فرانت‌اند",
    items: ["Next.js", "Tailwind CSS", "TypeScript", "React"],
  },
  {
    label: "بک‌اند",
    items: ["FastAPI", "NestJS", "Redis", "PostgreSQL", "MongoDB"],
  },
  {
    label: "دواپس و زیرساخت",
    items: ["Docker", "Linux", "CI/CD", "GitHub Actions", "Git", "Network+", "PaaS", "IaaS"],
  },
];

const faExperiences: Experience[] = [
  {
    title: "توسعه‌دهنده پنل ادمین",
    subtitle: "مجموعه چهارسوق",
    period: "۱۴۰۵",
  },
  {
    title: "مدیرعامل و بنیان‌گذار",
    subtitle: "توپ‌سِت",
    period: "۱۴۰۵",
  },
  {
    title: "سرتیم گرافیک",
    subtitle: "همایش‌های CYSP",
    period: "۱۴۰۲، ۱۴۰۳، ۱۴۰۴",
  },
  {
    title: "دستیار آموزشی",
    subtitle: "مبانی کامپیوتر و برنامه‌نویسی",
    period: "۱۴۰۳",
    note: "با نظارت دکتر راضیه غیاثی",
  },
  {
    title: "سرتیم رسانه",
    subtitle: "انجمن علمی، دانشگاه تهران",
    period: "۱۴۰۳",
  },
  {
    title: "دستیار آموزشی",
    subtitle: "برنامه‌نویسی پیشرفته (OOP)",
    period: "۱۴۰۲",
    note: "با نظارت دکتر راضیه غیاثی",
  },
  {
    title: "حسابدار",
    subtitle: "مجموعه مهدیس",
    period: "۱۴۰۴",
  },
  {
    title: "تایپیست",
    subtitle: "مجموعه چکاوک",
    period: "۱۴۰۴",
  },
  {
    title: "عضو فعال آزمایشگاه فضای سایبر",
    subtitle: "دانشگاه تهران",
    period: "۱۴۰۱ - ۱۴۰۴",
  },
  {
    title: "طراح گرافیک و ویراستار",
    subtitle: "نشریه دانشگاه تهران",
    period: "۱۴۰۵",
  },
];

const faEducations: Education[] = [
  {
    title: "کارشناسی ارشد",
    field: "فناوری اطلاعات (IT)",
    university: "دانشگاه تهران، پردیس فارابی",
    period: "۱۴۰۵ - اکنون",
  },
  {
    title: "کارشناسی",
    field: "مهندسی کامپیوتر",
    university: "دانشگاه تهران، پردیس فارابی",
    period: "۱۴۰۱ - ۱۴۰۵",
  },
];

const faCertifications: Certification[] = [
  { title: "Git و GitHub", instructor: "جادی میرمیرانی", provider: "مکتب‌خونه" },
  { title: "LPIC 1", instructor: "جادی میرمیرانی", provider: "مکتب‌خونه" },
  { title: "Docker", instructor: "محمد مهرابی", provider: "مکتب‌خونه" },
  { title: "Network+", instructor: "اردشیر کاویانی", provider: "" },
  { title: "Python و FastAPI", instructor: "جادی میرمیرانی", provider: "مکتب‌خونه" },
];

const faProjectPages: ProjectPage[] = [
  {
    header: "پروژه‌های شخصی",
    footer: `گیت‌هاب: \u2066${displayUrl(profile.githubUrl)}\u2069`,
    projects: [
      {
        name: "ToopSet",
        tagline: "پلتفرم فول‌استک رزرو سالن و زمین ورزشی",
        description:
          "پلتفرم فارسی‌محور جست‌وجو و رزرو زمین ورزشی که برای فرآیندهای واقعی رزرو طراحی شده است. شامل داشبوردهای نقش‌محور، نمایش لحظه‌ای ظرفیت‌ها، مدیریت رزرو، پرداخت آنلاین، احراز هویت و ابزارهای مدیریتی.",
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
        tagline: "مجموعه خرده‌فروشی پوشاک: فروشگاه، پنل مدیریت و صندوق",
        description:
          "پلتفرم جامع فارسی‌محور برای کسب‌وکار پوشاک که فروشگاه آنلاین، مدیریت داخلی، گردش‌کار کارگاه تولید و سیستم صندوق فروش (POS) را در یک مونوریپوی Turborepo یکپارچه می‌کند.",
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
        tagline: "پلتفرم طراحی طرح‌درس و برنامه‌ریزی معلمان",
        description:
          "ابزار موبایل‌محور و راست‌به‌چپ برای معلمان که کتاب‌های درسی، تقویم و برنامه‌ریز شمسی، طرح‌درس‌ها، کتابخانه فایل و بازی ریاضی شهر ریاضی را در یک فضای کاری یکپارچه گرد هم می‌آورد.",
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
        tagline: "پنل مدیریت کالا و حسابداری",
        description:
          "پلتفرم فارسی و راست‌به‌چپ برای مدیریت کالا و حسابداری شامل موجودی انبار، قیمت‌گذاری، فروش، فاکتورها و گزارش‌ها در یک پنل مدیریتی واحد با بک‌اند FastAPI و PostgreSQL.",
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
    header: "پروژه‌های شخصی",
    footer: `گیت‌هاب: \u2066${displayUrl(profile.githubUrl)}\u2069`,
    projects: [
      {
        name: "Renamiq",
        tagline: "اپلیکیشن دسکتاپ چندسکویی سازمان‌دهی فایل‌های رسانه‌ای",
        description:
          "اپلیکیشن دسکتاپ آفلاین‌محور برای مرتب‌سازی آرشیو فیلم و سریال؛ پوشه‌ها را اسکن می‌کند، نام‌های شلوغ نسخه‌ها را تحلیل می‌کند، زیرنویس‌ها را تطبیق می‌دهد، پیش‌نمایش تغییر نام و تشخیص تداخل ارائه می‌دهد و از بازگردانی عملیات گروهی پشتیبانی می‌کند.",
        stack: ["Tauri 2", "React", "TypeScript", "Vite", "Tailwind CSS", "Rust", "SQLite"],
        url: "https://github.com/Amir83Nasr/Renamiq",
      },
      {
        name: "Sep",
        tagline: "پلتفرم درگاه پرداخت آنلاین",
        description:
          "پلتفرم مدرن پرداخت با تمرکز بر پرداخت امن آنلاین، مدیریت پذیرندگان، پردازش تراکنش‌ها و پیگیری پرداخت‌ها؛ طراحی‌شده با رابط کاربری تمیز و دسترس‌پذیر و معماری مقیاس‌پذیر.",
        stack: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Figma", "GitHub Actions"],
        url: "https://github.com/Amir83Nasr/Sep",
      },
      {
        name: "FormBuilder",
        tagline: "صفحه معرفی فارسی، فرم ثبت‌نام و پنل مدیریت",
        description:
          "پلتفرم فول‌استک فارسی و راست‌به‌چپ شامل صفحه معرفی رویداد، فرم ثبت‌نام آنلاین و پنل مدیریت امن برای بررسی درخواست‌ها؛ ساخته‌شده با Next.js، کوئری‌های مستقیم SQL روی PostgreSQL و اعتبارسنجی Zod.",
        stack: ["Next.js", "React", "TypeScript", "Tailwind CSS", "PostgreSQL", "Zod", "Docker"],
        url: "https://github.com/Amir83Nasr/FormBuilder",
      },
    ],
  },
  {
    header: "پروژه‌های شخصی",
    footer: `گیت‌هاب: \u2066${displayUrl(profile.githubUrl)}\u2069`,
    projects: [
      {
        name: "@amir83nasr/map",
        tagline: "انتخاب‌گر موقعیت مکانی MapLibre GL برای React",
        description:
          "کامپوننت انتخاب موقعیت مکانی برای React مبتنی بر MapLibre با پشتیبانی فارسی و RTL، تایل برداری، جست‌وجو، GPS و ژئوکدینگ معکوس بدون نیاز به کلید API، منتشرشده به صورت پکیج npm با پیشنهاد محله‌های قم.",
        stack: ["TypeScript", "React", "MapLibre GL", "Vite", "OpenStreetMap", "npm"],
        url: "https://github.com/Amir83Nasr/Map",
      },
      {
        name: "BymaxBotVPN",
        tagline: "ربات تلگرام برای مدیریت PiVPN و WireGuard",
        description:
          "ربات تلگرامی فارسی برای مدیریت سرورهای PiVPN و WireGuard شامل مدیریت حساب‌ها، چندین پیکربندی، محاسبه مصرف ماهانه، صورت‌حساب تومانی بر اساس گیگابایت و پنل مدیریت برای تأیید و کنترل دسترسی‌ها.",
        stack: ["Python", "Telegram Bot API", "PiVPN", "WireGuard", "SQLite"],
        url: "https://github.com/Amir83Nasr/BymaxBotVPN",
      },
      {
        name: "Rastin (dsh-rastin)",
        tagline: "بسته فارسی‌سازی RTL برای رابط وب DeepSeek Harness",
        description:
          "بسته Cordis برای راست‌به‌چپ و فارسی‌سازی رابط وب DeepSeek Harness؛ همراه با تایپوگرافی توکار IranYekanX در بخش گفت‌وگو، صف و وظایف، تشخیص خودکار جهت هر پیام و استایل سفارشی ترمینال.",
        stack: ["JavaScript", "Cordis", "CSS", "IranYekanX", "pnpm"],
        url: "https://github.com/Amir83Nasr/dsh-rastin",
      },
    ],
  },
];

const faContent: LocaleContent = {
  lang: "fa",
  dir: "rtl",
  formatNumber: toPersianDigits,
  profile: faProfile,
  about: faAbout,
  skillGroups: faSkillGroups,
  mainSkills: faSkillGroups.flatMap((group) => group.items),
  experiences: faExperiences,
  educations: faEducations,
  certifications: faCertifications,
  projectPages: faProjectPages,
  strings: {
    pageTitle: "امیرحسین نصراللهی",
    awayTitle: "برگرد اینجا — امیرحسین نصراللهی",
    shareText: "امیرحسین نصراللهی",
    shareResumeLabel: "رزومه",
    copiedToast: (name) => `${name} کپی شد`,
    copyFailedToast: (name) => `کپی ${name} انجام نشد`,
    shareCopied: "لینک در کلیپ‌بورد کپی شد",
    shareFailed: "کپی لینک انجام نشد",
    copyBadge: "کپی",
    copyActionTitle: (name) => `کپی ${name}`,
    copyActionAria: (name, value) => `کپی ${name}: ${value}`,
    openActionTitle: (name) => `باز کردن ${name}`,
    openActionAria: (name) => `باز کردن ${name}`,
    scrollHintHorizontal: "برای جابه‌جایی بکشید یا اسکرول کنید",
    scrollHintVertical: "برای مشاهده اسکرول کنید",
    toolbar: {
      navLabel: "کنترل‌های رزومه",
      verticalView: "نمای عمودی",
      horizontalView: "نمای افقی",
      githubLabel: "پروفایل گیت‌هاب",
      githubShort: "گیت‌هاب",
      telegramLabel: "پیام در تلگرام",
      telegramShort: "تلگرام",
      shareLabel: "اشتراک‌گذاری رزومه",
      shareShort: "اشتراک",
      downloadLabel: "دانلود PDF",
      downloadShort: "PDF",
      pdfFile: "Amir Hossein Nasrollahi Resume FA.pdf",
      pdfDownloadName: "رزومه امیرحسین نصراللهی.pdf",
      languageLabel: "English version",
      languageBadge: "EN",
    },
    slider: {
      label: "بزرگ‌نمایی",
      resetLabel: "بازنشانی بزرگ‌نمایی صفحه",
      resetAria: (percent) => `بازنشانی بزرگ‌نمایی صفحه (الان ${percent}٪)`,
    },
    brand: {
      openAria: "باز کردن اطلاعات تماس",
      dialogLabel: "اطلاعات تماس",
      email: "ایمیل",
      phone: "شماره تماس",
      telegram: "تلگرام",
      github: "گیت‌هاب",
    },
    rail: {
      navLabel: "صفحه‌های رزومه",
      introLabel: "معرفی",
      introSummary: (skillCount) => `درباره من · ${toPersianDigits(skillCount)} مهارت`,
      aboutSection: "درباره من",
      skillsSection: "مهارت‌های اصلی",
      experienceLabel: "تجربیات",
      experienceSummary: (roleCount, certCount) =>
        `${toPersianDigits(roleCount)} نقش · ${toPersianDigits(certCount)} دوره`,
      experiencesSection: "تجربیات",
      certificationsSection: "دوره‌ها",
      projectsLabel: "پروژه‌ها",
      moreProjectsLabel: "پروژه‌های بیشتر",
      projectsSummary: (count) => `${toPersianDigits(count)} پروژه`,
      jumpHint: (index) => `برای رفتن کلید ${toPersianDigits(index)} را بزنید`,
      pageAria: (index, label, summary) => `صفحه ${toPersianDigits(index)}: ${label} — ${summary}`,
      compactAria: (index, total, label, open) =>
        `صفحه ${toPersianDigits(index)} از ${toPersianDigits(total)} — ${label}. ${
          open ? "بستن" : "باز کردن"
        } فهرست صفحه‌ها`,
    },
    intro: {
      emailCopyName: "ایمیل",
      aboutTitle: "درباره من",
      aboutCopyAria: "کپی درباره من",
      aboutCopyName: "درباره من",
      skillsTitle: "مهارت‌های اصلی",
    },
    experience: {
      phoneHeader: (phone) => `شماره تماس: ${toPersianDigits(phone)}`,
      phoneCopyName: "شماره تماس",
      telegramFooter: (handle) => `تلگرام: \u2066${handle}\u2069`,
      telegramLinkName: "تلگرام",
      experiencesTitle: "تجربیات",
      educationsTitle: "تحصیلات",
      certificationsTitle: "دوره‌ها و گواهی‌نامه‌ها",
    },
    projects: {
      githubLinkName: "پروفایل گیت‌هاب",
      stackLabel: "تکنولوژی‌ها:",
    },
  },
};

export const LOCALES: Record<Language, LocaleContent> = {
  en: enContent,
  fa: faContent,
};
