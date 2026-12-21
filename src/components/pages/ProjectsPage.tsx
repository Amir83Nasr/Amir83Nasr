import { projectAnchor, type ProjectPage } from "../../data/resume";
import { useSpotlight } from "../../lib/spotlight";
import { useLanguage } from "../LanguageContext";
import { OutlineCard } from "../ui/OutlineCard";
import { Page } from "../ui/Page";

interface ProjectsPageProps {
  page: ProjectPage;
  id?: string;
  order?: number;
}

const PANEL = "spotlight-group rounded-[3.8mm] bg-ink sel-ink p-[3.5mm] text-on-ink";
const LIST = "flex flex-col gap-[2.5mm]";
const TITLE = "fa-heading text-project-title leading-[1.05] tracking-[0.01em]";
const STACK = "mt-[2.6mm] text-card-meta leading-[1.35]";

export function ProjectsPage({ page, id, order }: ProjectsPageProps) {
  const { locale } = useLanguage();
  const { profile, strings } = locale;
  const spotlight = useSpotlight<HTMLDivElement>();

  return (
    <Page
      id={id}
      order={order}
      header={page.header}
      footer={
        page.footer && {
          text: page.footer,
          action: {
            kind: "link",
            href: page.link?.url ?? profile.githubUrl,
            name: strings.projects.githubLinkName,
            external: true,
          },
        }
      }
      wide
    >
      <div
        ref={spotlight.ref}
        onPointerMove={spotlight.onPointerMove}
        onPointerLeave={spotlight.onPointerLeave}
        className={PANEL}
      >
        <div className={LIST}>
          {page.projects.map((project) => (
            <OutlineCard
              key={project.name}
              id={projectAnchor(project.name)}
              variant="project"
              href={project.url}
            >
              <h3 className={TITLE}>
                <bdi dir="ltr">{project.name}</bdi>
              </h3>
              <p className="fa-label mt-[2.2mm] text-card-lead leading-tight">{project.tagline}</p>
              <p className="fa-card-body mt-[2.2mm] text-card-text leading-[1.42]">
                {project.description}
              </p>
              <p className={STACK}>
                <span className="fa-label underline underline-offset-[0.6mm]">
                  {strings.projects.stackLabel}
                </span>{" "}
                <bdi dir="ltr">{project.stack.join(" · ")}</bdi>
              </p>
            </OutlineCard>
          ))}
        </div>
      </div>
    </Page>
  );
}
