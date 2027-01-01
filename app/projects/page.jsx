import Image from "next/image";
import Link from "next/link";
import { FaArrowLeft, FaArrowRight, FaGithub, FaPlay, FaYoutube } from "react-icons/fa";
import { FiCheck, FiExternalLink, FiMail } from "react-icons/fi";

import ProjectCover from "@/components/ui/ProjectCover";
import { hasOwnPage } from "@/lib/projects";
import profile from "@/data/profile.json";
import content from "@/data/content.json";
import styles from "@/styles/projects/projects.module.css";

// The projects page, in three groups, top to bottom:
//   flagship  - AlgoInsight, the product he founded (copy in content.json)
//   ai        - the AI products
//   creative  - scroll-driven creative web experiences, each with its own page
// Projects carry a "category" in data/profile.json. All headings and labels
// are in content.json under "projects".
const COPY = content.projects;
const FLAGSHIP = content.algoinsight;
const GROUPS = ["flagship", "ai", "creative"];

function GroupHeading({ id, index }) {
  const group = COPY.groups[id];
  return (
    <header className={styles.groupHead}>
      <span className={styles.groupIndex}>{String(index + 1).padStart(2, "0")}</span>
      <div>
        <h2 className={styles.groupTitle}>{group.title}</h2>
        <p className={styles.groupNote}>{group.note}</p>
      </div>
    </header>
  );
}

// The icon for each kind of link in a project's "links" (profile.json)
const LINK_ICONS = { video: FaYoutube, repo: FaGithub };

// The buttons at the foot of a card, the first that applies:
//   a page of its own  "Open project" (the creative pieces)
//   "links"            the first link is the main button, the rest sit beside
//                      it as smaller ones (videos on YouTube, code on GitHub)
//   neither            "Request a demo" by email (the AI products not yet public)
function ProjectActions({ project }) {
  if (hasOwnPage(project)) {
    return (
      <Link href={project.link} className={styles.action}>
        <span>{COPY.openLabel}</span>
        <FaArrowRight aria-hidden />
      </Link>
    );
  }

  if (project.links?.length) {
    const [main, ...more] = project.links;
    const MainIcon = LINK_ICONS[main.type];
    return (
      <div className={styles.actions}>
        <a href={main.href} target="_blank" rel="noopener noreferrer" className={styles.action}>
          {MainIcon && <MainIcon aria-hidden />}
          <span>{main.label}</span>
        </a>
        {more.map((link) => {
          const Icon = LINK_ICONS[link.type];
          return (
            <a key={link.href} href={link.href} target="_blank" rel="noopener noreferrer" className={styles.linkPill}>
              {Icon && <Icon aria-hidden />}
              <span>{link.label}</span>
            </a>
          );
        })}
      </div>
    );
  }

  const subject = encodeURIComponent(COPY.demoSubject + project.title);
  return (
    <a href={`mailto:${profile.email}?subject=${subject}`} className={styles.action}>
      <FiMail aria-hidden />
      <span>{COPY.demoLabel}</span>
    </a>
  );
}

// The picture at the top of a card opens what its main button opens: the
// project's own page, or its first video (with a play mark on it).
function ProjectCard({ project }) {
  const hasPage = hasOwnPage(project);
  const video = !hasPage && project.links?.find((link) => link.type === "video");
  const cover = <ProjectCover project={project} sizes="(max-width: 760px) 100vw, 50vw" />;
  return (
    <article id={project.slug} className={styles.card}>
      {hasPage ? (
        <Link href={project.link} className={styles.cardMedia} aria-label={project.title}>
          {cover}
          <span className={styles.cardType}>{project.type}</span>
        </Link>
      ) : video ? (
        <a
          href={video.href}
          target="_blank"
          rel="noopener noreferrer"
          className={styles.cardMedia}
          aria-label={`${project.title}: ${video.label}`}
        >
          {cover}
          <span className={styles.cardType}>{project.type}</span>
          <span className={styles.play} aria-hidden><FaPlay /></span>
        </a>
      ) : (
        <div className={styles.cardMedia}>
          {cover}
          <span className={styles.cardType}>{project.type}</span>
        </div>
      )}

      <div className={styles.cardBody}>
        <h3 className={styles.cardTitle}>{project.title}</h3>
        <p className={styles.cardSub}>{project.subtitle}</p>
        <p className={styles.cardDesc}>{project.desc}</p>

        {project.highlights && (
          <>
            <p className={styles.chipsLabel}>{COPY.featuresLabel}</p>
            <ul className={styles.points}>
              {project.highlights.map((point) => (
                <li key={point}><FiCheck aria-hidden /><span>{point}</span></li>
              ))}
            </ul>
          </>
        )}

        <p className={styles.chipsLabel}>{COPY.stackLabel}</p>
        <ul className={styles.chips}>
          {project.tech.map((tech) => <li key={tech}>{tech}</li>)}
        </ul>

        <ProjectActions project={project} />
      </div>
    </article>
  );
}

export default function ProjectsPage() {
  const projects = profile.projects;
  const byCategory = (category) => projects.filter((project) => project.category === category);

  const techCount = new Set([
    ...projects.flatMap((project) => project.tech),
    ...FLAGSHIP.stack.flatMap((row) => row.items),
  ]).size;

  const metrics = [
    // Every project here plus AlgoInsight
    { value: String(projects.length + 1).padStart(2, "0"), label: COPY.metrics.live },
    { value: String(byCategory("ai").length).padStart(2, "0"), label: COPY.metrics.ai },
    { value: `${techCount}+`, label: COPY.metrics.tech },
  ];

  return (
    <main className={styles.page}>
      <div className={styles.backdrop} aria-hidden />

      <header className={styles.header}>
        <Link href="/" className={styles.backLink}>
          <FaArrowLeft aria-hidden />
          <span>{profile.name.full}</span>
        </Link>

        <a href={`mailto:${profile.email}`} className={styles.emailLink}>
          Email me
        </a>
      </header>

      {/* Intro + numbers */}
      <section className={styles.hero}>
        <div className={styles.heroCopy}>
          <p className={styles.kicker}>{COPY.kicker}</p>
          <h1>{COPY.title}</h1>
          <p className={styles.lede}>{COPY.lede}</p>
        </div>

        <dl className={styles.metrics}>
          {metrics.map((metric) => (
            <div key={metric.label} className={styles.metric}>
              <dt>{metric.label}</dt>
              <dd>{metric.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Jump links, one per group */}
      <nav className={styles.groupNav} aria-label="Project groups">
        {GROUPS.map((id) => (
          <a key={id} href={`#${id}`} className={styles.groupLink}>{COPY.groups[id].label}</a>
        ))}
      </nav>

      {/* 01 Flagship: AlgoInsight */}
      <section id="flagship" className={styles.group}>
        <GroupHeading id="flagship" index={0} />

        <article className={styles.flagship}>
          <a
            href={FLAGSHIP.url}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.flagshipMedia}
            aria-label={FLAGSHIP.ctaLabel}
          >
            <Image
              src="/assets/algoinsight-home.webp"
              alt={FLAGSHIP.screenshotAlt}
              fill
              priority
              sizes="(max-width: 960px) 100vw, 55vw"
              className={styles.flagshipImage}
            />
          </a>

          <div className={styles.flagshipBody}>
            <div className={styles.flagshipBrand}>
              <Image src="/assets/algoinsight-icon.png" alt="" width={48} height={48} className={styles.flagshipIcon} />
              <h3>{FLAGSHIP.name}</h3>
            </div>
            <p className={styles.cardSub}>{FLAGSHIP.headline}</p>
            <p className={styles.cardDesc}>{FLAGSHIP.purpose}</p>

            <dl className={styles.flagshipStats}>
              {FLAGSHIP.stats.map((stat) => (
                <div key={stat.label}>
                  <dt>{stat.label}</dt>
                  <dd>{stat.value}</dd>
                </div>
              ))}
            </dl>

            <ul className={styles.chips} aria-label={COPY.stackLabel}>
              {FLAGSHIP.stack.flatMap((row) => row.items).map((tech) => <li key={tech}>{tech}</li>)}
            </ul>

            <a href={FLAGSHIP.url} target="_blank" rel="noopener noreferrer" className={styles.action}>
              <span>{FLAGSHIP.ctaLabel}</span>
              <FiExternalLink aria-hidden />
            </a>
          </div>
        </article>
      </section>

      {/* 02 AI products, 03 Creative */}
      {["ai", "creative"].map((category, i) => (
        <section key={category} id={category} className={styles.group}>
          <GroupHeading id={category} index={i + 1} />
          <div className={styles.grid}>
            {byCategory(category).map((project) => (
              <ProjectCard key={project.slug} project={project} />
            ))}
          </div>
        </section>
      ))}
    </main>
  );
}
