import Image from "next/image";
import Link from "next/link";
import { FaArrowLeft, FaArrowRight } from "react-icons/fa";
import { FiCheck, FiExternalLink, FiMail } from "react-icons/fi";

import ProjectCover from "@/components/ui/ProjectCover";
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

// A project with its own page opens it. The AI products have no public page,
// so their button asks for a demo by email instead.
function ProjectAction({ project }) {
  if (project.image) {
    return (
      <Link href={project.link} className={styles.action}>
        <span>{COPY.openLabel}</span>
        <FaArrowRight aria-hidden />
      </Link>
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

function ProjectCard({ project }) {
  const hasPage = Boolean(project.image);
  const cover = <ProjectCover project={project} sizes="(max-width: 760px) 100vw, 50vw" />;
  return (
    <article id={project.slug} className={styles.card}>
      {hasPage ? (
        <Link href={project.link} className={styles.cardMedia} aria-label={project.title}>
          {cover}
          <span className={styles.cardType}>{project.type}</span>
        </Link>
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

        <ProjectAction project={project} />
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
