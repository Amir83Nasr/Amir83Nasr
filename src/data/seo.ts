import type { LocaleContent } from "./locales";
import type { Language } from "../lib/i18n";

export const SITE_URL = "https://amir83nasr.ir";
export const SITE_NAME = "Amir83Nasr";

export const ALTERNATE_NAMES = [
  "امیرحسین نصراللهی",
  "امیر حسین نصراللهی",
  "Amir Hossein Nasrollahi",
  "Amirhossein Nasrollahi",
  "Amir Nasrollahi",
  "Nasrollahi Amir Hossein",
  "Amir83Nasr",
] as const;

export interface SeoMeta {
  lang: Language;
  dir: "ltr" | "rtl";
  path: string;
  canonicalUrl: string;
  title: string;
  description: string;
  keywords: string;
  ogTitle: string;
  ogLocale: string;
  ogLocaleAlternate: string;
  ogImage: string;
  ogImageType: string;
  ogImageWidth: number;
  ogImageHeight: number;
  ogImageAlt: string;
  personName: string;
  givenName: string;
  familyName: string;
  imageAlt: string;
  pdfUrl: string;
  switchLabel: string;
  switchPath: string;
}

export const SEO_BY_LANG: Record<Language, SeoMeta> = {
  en: {
    lang: "en",
    dir: "ltr",
    path: "/",
    canonicalUrl: `${SITE_URL}/`,
    title: "Amir Hossein Nasrollahi",
    description:
      "Interactive resume of Amir Hossein Nasrollahi (امیرحسین نصراللهی) — Full Stack Web Developer, UI/UX and Graphic Designer at University of Tehran. Explore experience, skills, projects, and download PDF.",
    keywords:
      "Amir Hossein Nasrollahi, Amirhossein Nasrollahi, Amir Nasrollahi, Amir83Nasr, امیرحسین نصراللهی, امیر حسین نصراللهی, Full Stack Web Developer, UI/UX Designer, Graphic Designer, University of Tehran",
    ogTitle: "Amir Hossein Nasrollahi — Full Stack Web Developer & UI/UX, Graphic Designer",
    ogLocale: "en_US",
    ogLocaleAlternate: "fa_IR",
    ogImage: `${SITE_URL}/profile.webp`,
    ogImageType: "image/webp",
    ogImageWidth: 900,
    ogImageHeight: 900,
    ogImageAlt:
      "Amir Hossein Nasrollahi (امیرحسین نصراللهی) — Full Stack Web Developer & UI/UX, Graphic Designer",
    personName: "Amir Hossein Nasrollahi",
    givenName: "Amir Hossein",
    familyName: "Nasrollahi",
    imageAlt: "Amir Hossein Nasrollahi — Full Stack Web Developer & UI/UX, Graphic Designer",
    pdfUrl: `${SITE_URL}/Amir%20Hossein%20Nasrollahi%20Resume%20EN.pdf`,
    switchLabel: "نسخه فارسی رزومه امیرحسین نصراللهی",
    switchPath: "/fa/",
  },
  fa: {
    lang: "fa",
    dir: "rtl",
    path: "/fa/",
    canonicalUrl: `${SITE_URL}/fa/`,
    title: "امیرحسین نصراللهی",
    description:
      "رزومه تعاملی امیرحسین نصراللهی (Amir Hossein Nasrollahi) — توسعه‌دهنده فول‌استک وب و طراح گرافیک، رابط و تجربه کاربری (UI/UX)، دانشجوی دانشگاه تهران. مشاهده سوابق، مهارت‌ها، پروژه‌ها و دانلود نسخه PDF.",
    keywords:
      "امیرحسین نصراللهی, امیر حسین نصراللهی, رزومه امیرحسین نصراللهی, Amir Hossein Nasrollahi, Amirhossein Nasrollahi, Amir83Nasr, توسعه‌دهنده فول‌استک وب, طراح UI/UX, طراح گرافیک, دانشگاه تهران",
    ogTitle: "امیرحسین نصراللهی — توسعه‌دهنده فول‌استک وب و طراح گرافیک، UI/UX",
    ogLocale: "fa_IR",
    ogLocaleAlternate: "en_US",
    ogImage: `${SITE_URL}/profile.webp`,
    ogImageType: "image/webp",
    ogImageWidth: 900,
    ogImageHeight: 900,
    ogImageAlt:
      "امیرحسین نصراللهی (Amir Hossein Nasrollahi) — توسعه‌دهنده فول‌استک وب و طراح UI/UX و گرافیک",
    personName: "امیرحسین نصراللهی",
    givenName: "امیرحسین",
    familyName: "نصراللهی",
    imageAlt: "امیرحسین نصراللهی — توسعه‌دهنده فول‌استک وب و طراح گرافیک، UI/UX",
    pdfUrl: `${SITE_URL}/Amir%20Hossein%20Nasrollahi%20Resume%20FA.pdf`,
    switchLabel: "English resume of Amir Hossein Nasrollahi",
    switchPath: "/",
  },
};

export function buildJsonLd(lang: Language, locale: LocaleContent) {
  const meta = SEO_BY_LANG[lang];
  const personId = `${SITE_URL}/#person`;
  const websiteId = `${SITE_URL}/#website`;
  const pageId = `${meta.canonicalUrl}#profilepage`;

  const sameAs = Array.from(
    new Set([
      locale.profile.githubUrl,
      locale.profile.telegramUrl,
      "https://www.npmjs.com/package/@amir83nasr/map",
      "https://toopset.ir",
    ]),
  );

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": websiteId,
        url: `${SITE_URL}/`,
        name: SITE_NAME,
        alternateName: ["Amir Hossein Nasrollahi", "امیرحسین نصراللهی", "amir83nasr.ir"],
        inLanguage: ["en", "fa"],
        publisher: { "@id": personId },
      },
      {
        "@type": "Person",
        "@id": personId,
        name: meta.personName,
        givenName: meta.givenName,
        familyName: meta.familyName,
        alternateName: [...ALTERNATE_NAMES],
        url: `${SITE_URL}/`,
        image: {
          "@type": "ImageObject",
          url: `${SITE_URL}/${locale.profile.photoWebp}`,
          width: 900,
          height: 900,
          caption: meta.imageAlt,
        },
        email: `mailto:${locale.profile.email}`,
        telephone: `+98${locale.profile.phone.replace(/^0/, "")}`,
        jobTitle: locale.profile.roles,
        description: meta.description,
        alumniOf: {
          "@type": "CollegeOrUniversity",
          name:
            lang === "fa" ? "دانشگاه تهران، پردیس فارابی" : "University of Tehran, Farabi Campus",
          alternateName:
            lang === "fa"
              ? ["University of Tehran", "دانشگاه تهران"]
              : ["دانشگاه تهران", "دانشگاه تهران، پردیس فارابی"],
        },
        knowsLanguage: [
          { "@type": "Language", name: "Persian", alternateName: "fa" },
          { "@type": "Language", name: "English", alternateName: "en" },
        ],
        knowsAbout: locale.mainSkills,
        sameAs,
      },
      {
        "@type": "ProfilePage",
        "@id": pageId,
        url: meta.canonicalUrl,
        name: meta.title,
        description: meta.description,
        inLanguage: lang,
        isPartOf: { "@id": websiteId },
        mainEntity: { "@id": personId },
        hasPart: [
          {
            "@type": "DigitalDocument",
            name:
              lang === "fa" ? "رزومه PDF امیرحسین نصراللهی" : "Amir Hossein Nasrollahi Resume PDF",
            url: meta.pdfUrl,
            encodingFormat: "application/pdf",
            inLanguage: lang,
          },
        ],
      },
    ],
  };
}
