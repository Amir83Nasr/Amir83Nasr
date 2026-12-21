import { sortByPeriodDesc } from "../../data/resume";
import { useLanguage } from "../LanguageContext";
import { OutlineCard } from "../ui/OutlineCard";
import { Page } from "../ui/Page";
import { TabCard } from "../ui/TabCard";

interface ExperiencePageProps {
  id?: string;
  order?: number;
}

const LIST = "flex flex-col gap-[2.5mm]";
const TITLE = "fa-label text-card-title leading-[1.05]";
const SUBTITLE = "mt-[1.6mm] text-card-subtitle leading-[1.3]";
const LINE = "mt-[1.3mm] text-card-meta leading-[1.35] opacity-80";

export function ExperiencePage({ id, order }: ExperiencePageProps) {
  const { locale } = useLanguage();
  const { certifications, educations, experiences, profile, strings } = locale;
  const sortedExperiences = sortByPeriodDesc(experiences);

  return (
    <Page
      id={id}
      order={order}
      header={{
        text: strings.experience.phoneHeader(profile.phone),
        action: {
          kind: "copy",
          value: profile.phone,
          name: strings.experience.phoneCopyName,
        },
      }}
      footer={{
        text: strings.experience.telegramFooter(profile.handle),
        action: {
          kind: "link",
          href: profile.telegramUrl,
          name: strings.experience.telegramLinkName,
          external: true,
        },
      }}
    >
      <div className="grid grid-cols-[minmax(0,1fr)_70mm] items-start gap-x-[5mm]">
        <TabCard id="experiences" title={strings.experience.experiencesTitle}>
          <div className={LIST}>
            {sortedExperiences.map((item) => (
              <OutlineCard key={`${item.title}-${item.subtitle}-${item.period}`}>
                <div className="flex items-baseline justify-between gap-[2mm]">
                  <h3 className={TITLE}>{item.title}</h3>
                  {item.period && (
                    <span className="shrink-0 text-card-meta tracking-[0.03em] whitespace-nowrap opacity-[0.72]">
                      {item.period}
                    </span>
                  )}
                </div>
                <p className={SUBTITLE}>{item.subtitle}</p>
                {item.note && <p className={LINE}>{item.note}</p>}
              </OutlineCard>
            ))}
          </div>
        </TabCard>

        <div>
          <TabCard title={strings.experience.educationsTitle}>
            <div className={LIST}>
              {educations.map((item) => (
                <OutlineCard key={`${item.title}-${item.period}`}>
                  <div className="flex items-baseline justify-between gap-[2mm]">
                    <h3 className={TITLE}>{item.title}</h3>
                    <span className="shrink-0 text-card-meta tracking-[0.03em] whitespace-nowrap opacity-[0.72]">
                      {item.period}
                    </span>
                  </div>
                  <p className={SUBTITLE}>{item.field}</p>
                  <p className={LINE}>{item.university}</p>
                </OutlineCard>
              ))}
            </div>
          </TabCard>

          <TabCard
            id="certifications"
            title={strings.experience.certificationsTitle}
            className="mt-[6mm]"
          >
            <div className={LIST}>
              {certifications.map((item) => (
                <OutlineCard key={item.title}>
                  <h3 className={TITLE}>
                    <bdi>{item.title}</bdi>
                  </h3>
                  <p className={LINE}>{item.instructor}</p>
                  {item.provider && <p className={LINE}>{item.provider}</p>}
                </OutlineCard>
              ))}
            </div>
          </TabCard>
        </div>
      </div>
    </Page>
  );
}
