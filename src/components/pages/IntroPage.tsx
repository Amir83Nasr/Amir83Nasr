import { about, focusAreas, mainSkills, profile } from "../../data/resume";
import { Page } from "../ui/Page";
import { Pill } from "../ui/Pill";
import { TabCard } from "../ui/TabCard";

interface IntroPageProps {
  id?: string;
  order?: number;
}

export function IntroPage({ id, order }: IntroPageProps) {
  const base = import.meta.env.BASE_URL;

  return (
    <Page
      id={id}
      order={order}
      header={{
        text: profile.email,
        action: { kind: "copy", value: profile.email, name: "Email" },
      }}
    >
      <div className="grid grid-cols-[minmax(0,1fr)_68mm] items-start gap-x-[11mm]">
        <div>
          <h1 className="flex flex-col text-[20mm] leading-[0.8] tracking-tighter uppercase [font-variation-settings:'opsz'_12]">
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

          <h2
            id="about"
            className="mt-[7.5mm] mb-[5mm] scroll-mt-6 text-section-title leading-none tracking-[0.02em]"
          >
            About Me
          </h2>
          <div className="flex flex-col gap-[3.4mm]">
            {about.map((paragraph) => (
              <p
                key={paragraph}
                className="font-body text-body leading-[1.42] tracking-[0.015em]"
              >
                {paragraph}
              </p>
            ))}
          </div>
        </div>

        <aside>
          <figure className="h-[96mm] overflow-hidden rounded-[4mm] border-[1.8mm] border-ink bg-ink">
            <picture>
              <source srcSet={`${base}${profile.photoWebp}`} type="image/webp" />
              <img
                src={`${base}${profile.photo}`}
                alt={profile.nameLines.join(" ")}
                width={900}
                height={900}
                fetchPriority="high"
                className="pointer-events-none block size-full object-cover select-none [-webkit-user-drag:none]"
                draggable={false}
              />
            </picture>
          </figure>

          <TabCard title="Main Skills" className="mt-[6.5mm]">
            <div className="flex flex-wrap gap-[1.9mm]">
              {mainSkills.map((skill) => (
                <Pill key={skill}>{skill}</Pill>
              ))}
            </div>
          </TabCard>
        </aside>
      </div>

      <TabCard id="what-i-do" title="What I Do" className="mt-[6mm]">
        <div className="grid grid-cols-3 gap-x-[5mm]">
          {focusAreas.map((area) => (
            <div key={area.title}>
              <h3 className="text-card-lead leading-[1.1]">{area.title}</h3>
              <p className="mt-[1.4mm] text-card-meta leading-[1.35]">{area.description}</p>
            </div>
          ))}
        </div>
      </TabCard>
    </Page>
  );
}
