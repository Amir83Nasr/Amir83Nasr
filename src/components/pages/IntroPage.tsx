import { copyText } from "../../lib/clipboard";
import { SEO_BY_LANG } from "../../data/seo";
import { useLanguage } from "../LanguageContext";
import { Page } from "../ui/Page";
import { useToast } from "../ui/ToastContext";
import { Pill } from "../ui/Pill";
import { TabCard } from "../ui/TabCard";

interface IntroPageProps {
  id?: string;
  order?: number;
}

export function IntroPage({ id, order }: IntroPageProps) {
  const base = import.meta.env.BASE_URL;
  const { notify } = useToast();
  const { locale } = useLanguage();
  const { about, profile, skillGroups, strings } = locale;

  const handleCopyAbout = async () => {
    const ok = await copyText(about.join("\n\n"));
    notify(
      ok
        ? strings.copiedToast(strings.intro.aboutCopyName)
        : strings.copyFailedToast(strings.intro.aboutCopyName),
    );
  };

  return (
    <Page
      id={id}
      order={order}
      header={{
        text: profile.email,
        action: { kind: "copy", value: profile.email, name: strings.intro.emailCopyName },
      }}
    >
      <div className="grid grid-cols-[minmax(0,1fr)_68mm] items-start gap-x-[11mm]">
        <div>
          <h1
            data-cursor="light"
            className="fa-hero-title text-lift text-lift-title flex flex-col text-hero leading-[0.8] tracking-tighter uppercase [font-variation-settings:'opsz'_12]"
          >
            {profile.nameLines.map((line) => (
              <span key={line}>{line}</span>
            ))}
          </h1>

          <div className="mt-[6.5mm] flex flex-col items-start gap-[2.4mm]">
            {profile.roles.map((role) => (
              <Pill key={role} variant="role">
                {role}
              </Pill>
            ))}
          </div>

          <div
            role="button"
            tabIndex={0}
            data-cursor="copy"
            aria-label={strings.intro.aboutCopyAria}
            onClick={() => void handleCopyAbout()}
            onKeyDown={(event) => {
              if (event.key !== "Enter" && event.key !== " ") return;
              event.preventDefault();
              void handleCopyAbout();
            }}
            className="text-lift mt-[7.5mm] cursor-pointer rounded-[2mm] focus-visible:outline-2 focus-visible:outline-offset-[1.5mm] focus-visible:outline-ink"
          >
            <h2
              id="about"
              className="fa-heading mb-[5mm] scroll-mt-6 text-section-title leading-none tracking-[0.02em]"
            >
              {strings.intro.aboutTitle}
            </h2>
            <div className="flex flex-col gap-[3.4mm]">
              {about.map((paragraph) => (
                <p
                  key={paragraph}
                  className="fa-body font-body text-body leading-[1.42] tracking-[0.015em]"
                >
                  {paragraph}
                </p>
              ))}
            </div>
          </div>
        </div>

        <aside>
          <figure className="surface-lift h-[96mm] overflow-hidden rounded-[4mm] border-[1.8mm] border-ink bg-ink">
            <img
              src={`${base}${profile.photoWebp}`}
              alt={SEO_BY_LANG[locale.lang].imageAlt}
              width={900}
              height={900}
              fetchPriority="high"
              className="pointer-events-none block size-full object-cover select-none [-webkit-user-drag:none]"
              draggable={false}
            />
          </figure>

          <TabCard id="main-skills" title={strings.intro.skillsTitle} className="mt-[6.5mm]">
            <div className="flex flex-col gap-[3.2mm]">
              {skillGroups.map((group) => (
                <div key={group.label}>
                  <h3 className="fa-label mb-[1.9mm] text-card-meta leading-none tracking-wider uppercase opacity-70">
                    {group.label}
                  </h3>
                  <div className="flex flex-wrap gap-[1.8mm]">
                    {group.items.map((skill) => (
                      <Pill key={skill}>
                        <bdi dir="ltr">{skill}</bdi>
                      </Pill>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </TabCard>
        </aside>
      </div>
    </Page>
  );
}
