import Image from 'next/image'
import { FiBarChart2, FiVideo, FiGift, FiBriefcase } from 'react-icons/fi'

import content from '@/data/content.json'
import styles from '@/styles/ui/ProjectCover.module.css'

// ── Project cover ─────────────────────────────────────────────
// The picture at the top of a project card, on the home page and on /projects.
// A project with an "image" in profile.json shows that image (a screenshot).
// A project with no screenshot yet names a "cover" instead (chart, video,
// card, agent) and gets a small drawn mock of the product. The mock's text lives in
// content.json under projects.covers. It is decoration, so screen readers skip it.
//
// The cover fills its parent (position: absolute; inset: 0), so the parent
// decides the size. The mocks are sized in container units and scale with it.
//
// play: the drawn mocks loop small animations (the question types, the bars
// grow, the playhead runs, the invitation re-colours, the feed fills). The
// home page turns it on once the section is on screen; elsewhere it is on.
const MOCK_TEXT = content.projects.covers

function ChartMock({ text }) {
  return (
    <div className={styles.frame}>
      <div className={styles.ask}>
        <span className={styles.askDot} />
        <span className={styles.askText}>{text.question}</span>
        <span className={styles.caret} />
      </div>
      <div className={styles.chartRow}>
        <div className={styles.bars}>
          {Array.from({ length: 7 }, (_, i) => <i key={i} />)}
        </div>
        <div className={styles.insight}>
          <b>{text.insightValue}</b>
          <span>{text.insight}</span>
        </div>
      </div>
    </div>
  )
}

function VideoMock({ text }) {
  return (
    <div className={`${styles.frame} ${styles.videoFrame}`}>
      <div className={styles.player}>
        <span className={styles.badge}>{text.badge}</span>
        <span className={styles.presenter}><i /><i /></span>
        <span className={styles.caption}>{text.caption}</span>
      </div>
      <div className={styles.videoSide}>
        <span className={styles.thumb}><b>{text.thumb}</b></span>
        <span className={styles.line} />
        <span className={`${styles.line} ${styles.lineShort}`} />
      </div>
      <div className={styles.timeline}><i /><i /><i /><i /></div>
    </div>
  )
}

function CardMock({ text }) {
  return (
    <div className={`${styles.frame} ${styles.cardFrame}`}>
      <div className={styles.invite}>
        <span className={styles.inviteKicker}>{text.kicker}</span>
        <b className={styles.inviteNames}>{text.names}</b>
        <span className={styles.inviteDate}>{text.date}</span>
      </div>
      <div className={styles.tools}><i /><i /><i /><i /></div>
    </div>
  )
}

function AgentMock({ text }) {
  return (
    <div className={`${styles.frame} ${styles.agentFrame}`}>
      <div className={styles.feed}>
        <span className={styles.live}><i />{text.live}</span>
        {text.feed.map(item => <span key={item} className={styles.feedItem}>{item}</span>)}
      </div>
      <div className={styles.doc}>
        <b>{text.doc}</b>
        <span className={styles.line} />
        <span className={styles.line} />
        <span className={`${styles.line} ${styles.lineShort}`} />
      </div>
    </div>
  )
}

const MOCKS = { chart: ChartMock, video: VideoMock, card: CardMock, agent: AgentMock }

// On a small cover (phone rows) a mock is too busy to read, so it shows one icon instead
const ICONS = { chart: FiBarChart2, video: FiVideo, card: FiGift, agent: FiBriefcase }

export default function ProjectCover({ project, sizes, priority = false, play = true }) {
  if (project.image) {
    return (
      <div className={styles.cover}>
        <Image
          src={project.image} alt=""
          fill sizes={sizes} priority={priority}
          className={styles.photo}
        />
      </div>
    )
  }

  const Mock = MOCKS[project.cover]
  const Icon = ICONS[project.cover]
  return (
    <div
      className={`${styles.cover} ${styles.drawn} ${styles[project.cover] ?? ''} ${play ? styles.play : ''}`}
      aria-hidden="true"
    >
      {Mock && <Mock text={MOCK_TEXT[project.cover]} />}
      {Icon && <span className={styles.mini}><Icon /></span>}
    </div>
  )
}
