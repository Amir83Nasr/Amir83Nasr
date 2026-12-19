import { displayUrl, profile, projectAnchor, type ProjectPage } from "../../data/resume";
import { OutlineCard } from "../ui/OutlineCard";
import { Page } from "../ui/Page";

interface ProjectsPageProps {
  page: ProjectPage;
  id?: string;
  order?: number;
}

const PANEL = "rounded-[3.8mm] bg-ink sel-ink p-[3.5mm] text-on-ink";
const LIST = "flex flex-col gap-[2.5mm]";
const TITLE = "text-project-title leading-[1.05] tracking-[0.01em]";
const STACK = "mt-[2.6mm] text-card-meta leading-[1.35]";

export function ProjectsPage({ page, id, order }: ProjectsPageProps) {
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
            name: "GitHub profile",
            external: true,
          },
        }
      }
      wide
    >
      <div className={PANEL}>
        <div className={LIST}>
          {page.projects.map((project) => (
            <OutlineCard
              key={project.name}
              id={projectAnchor(project.name)}
              variant="project"
            >
              <h3 className={TITLE}>{project.name}</h3>
              <p className="mt-[2.2mm] text-card-lead leading-tight">{project.tagline}</p>
              <p className="mt-[2.2mm] text-card-text leading-[1.42]">{project.description}</p>
              <p className={STACK}>
                <span className="underline underline-offset-[0.6mm]">Stack:</span>{" "}
                {project.stack.join(" · ")}
              </p>
            </OutlineCard>
          ))}

          {page.additional && (
            <OutlineCard id="additional-projects" variant="project">
              <h3 className={TITLE}>Additional Projects</h3>
              {page.additional.map((item) => (
                <p key={item.name} className="mt-[2mm] text-card-meta leading-[1.38]">
                  <strong>{item.name}</strong> — {item.description}
                </p>
              ))}
              {page.link && (
                <p className="mt-[2.6mm] text-card-meta leading-[1.3] underline underline-offset-[0.6mm]">
                  <strong>{page.link.label}</strong> {displayUrl(page.link.url)}
                </p>
              )}
            </OutlineCard>
          )}
        </div>
      </div>
    </Page>
  );
}
