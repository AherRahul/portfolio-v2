import Image from 'next/image'
import {
  FaGithub, FaLinkedinIn, FaMedium, FaInstagram, FaYoutube, FaGraduationCap,
} from 'react-icons/fa'
import { FiArrowUpRight } from 'react-icons/fi'
import profile from '@/data/profile.json'
import content from '@/data/content.json'
import styles from '@/styles/sections/DigitalPresence.module.css'

// ── Digital presence ──────────────────────────────────────────
// Beside the publications: where Rahul teaches and shares. Shows
//   - "Teaching on AlgoInsight": a card for each AlgoInsight channel with
//     public counts (profile.json presence.algoinsight - YouTube), then the
//     platform's own numbers (courses and lessons from its section's data,
//     articles from profile.json articles). An AlgoInsight channel without
//     counts yet shows as a link under the cards, with its handle; give it
//     stats and it becomes a card. One with no href is left out.
//   - "Find me on": Rahul's own accounts as links, with a count beside
//     the ones that have one (profile.json presence.personal; the links
//     live once, in profile.socials)
//   - the mentoring and teaching card (content.json presence)
// The counts are typed in by hand and dated by presence.asOf.
//
// Every block carries data-pub-reveal: the publications entrance in
// PublicationsFooterSection.jsx animates them in after the articles.

const COPY     = content.presence
const PRESENCE = profile.presence
const ALGO     = content.algoinsight

// Rahul's own links live once, in profile.socials
const HREF = Object.fromEntries(profile.socials.map((s) => [s.label, s.href]))

const ICONS = {
  YouTube:   FaYoutube,
  GitHub:    FaGithub,
  LinkedIn:  FaLinkedinIn,
  Instagram: FaInstagram,
  Medium:    FaMedium,
}

// AlgoInsight's channels that have a link; those with counts become cards
const ALGO_CHANNELS = PRESENCE.algoinsight.filter((c) => c.href)
const ALGO_LINKS    = ALGO_CHANNELS.filter((c) => !c.stats.length)

// The platform's own numbers: courses and video lessons (the first two
// figures of the AlgoInsight section), then the articles
const PLATFORM_STATS = [
  ...ALGO.stats.slice(0, 2),
  { value: profile.articles.count, label: COPY.articlesStatLabel },
]

const CARDS = withWidths([
  ...ALGO_CHANNELS
    .filter((c) => c.stats.length)
    .map((c) => {
      const Icon = ICONS[c.platform]
      return { ...c, name: c.platform, icon: Icon ? <Icon /> : null }
    }),
  {
    platform: 'AlgoInsight',
    name:     COPY.algoinsightLabel,
    handle:   ALGO.urlLabel,
    href:     ALGO.url,
    about:    ALGO.headline,
    icon:     <Image src="/assets/algoinsight-icon.png" alt="" width={18} height={18} />,
    stats:    PLATFORM_STATS,
  },
])

// Cards sit in two columns. One with three or more numbers takes a whole
// row; smaller ones pair up, and a small one left without a partner fills
// its row too, so no row has a gap.
function withWidths(cards) {
  const out  = []
  let   open = -1   // a half-width card still waiting for a partner
  for (const card of cards) {
    if (card.stats.length >= 3) {
      if (open >= 0) { out[open].wide = true; open = -1 }
      out.push({ ...card, wide: true })
    } else if (open < 0) {
      open = out.push({ ...card, wide: false }) - 1
    } else {
      out.push({ ...card, wide: false })
      open = -1
    }
  }
  if (open >= 0) out[open].wide = true
  return out
}

// One platform: icon, name, handle, a line on what is there (about), then
// its numbers. The whole card links to the platform. A full-width card puts
// the about line and the numbers side by side when there is room (a
// container query in the CSS), so the panel is no taller than the list.
function ChannelCard({ platform, name, handle, href, icon, about, stats, wide }) {
  return (
    <a
      data-pub-reveal
      data-platform={platform}
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`${styles.card} ${wide ? styles.wide : ''}`}
    >
      <span className={styles.cardTop}>
        <span className={styles.cardIcon} aria-hidden>{icon}</span>
        <span className={styles.cardName}>{name}</span>
        <span className={styles.cardHandle}>{handle}</span>
        <FiArrowUpRight className={styles.cardArrow} aria-hidden />
      </span>
      {about && <span className={styles.cardAbout}>{about}</span>}
      <dl className={styles.stats}>
        {stats.map((s) => (
          <div key={s.label} className={styles.stat}>
            <dt>{s.label}</dt>
            <dd>{s.value}</dd>
          </div>
        ))}
      </dl>
    </a>
  )
}

// A row of small link chips. A chip shows its first count (or, failing
// that, its handle) beside the platform name.
function LinkRow({ label, links }) {
  return (
    <div data-pub-reveal className={styles.links}>
      {label && <span className={styles.linksLabel}>{label}</span>}
      <ul className={styles.linksList}>
        {links.map((c) => {
          const Icon  = ICONS[c.platform]
          const first = c.stats[0]
          const note  = first ? `${first.value} ${first.label}` : c.handle
          return (
            <li key={c.platform}>
              <a
                href={c.href}
                target="_blank"
                rel="noopener noreferrer"
                data-platform={c.platform}
                className={styles.link}
              >
                {Icon && <Icon aria-hidden />}
                {c.platform}
                {note && <span className={styles.linkNote}>{note}</span>}
              </a>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

export default function DigitalPresence() {
  const personal = PRESENCE.personal.map((c) => ({ ...c, href: HREF[c.platform] }))

  return (
    <aside className={styles.presence} aria-labelledby="presence-title">

      <div data-pub-reveal className={styles.head}>
        <p className={styles.kicker}>{COPY.kicker}</p>
        <h3 id="presence-title" className={styles.title}>{COPY.title}</h3>
      </div>

      {/* AlgoInsight: its channels and the platform itself */}
      <div className={styles.group}>
        <p data-pub-reveal className={styles.groupLabel}>{COPY.teachLabel}</p>
        <div className={styles.cards}>
          {CARDS.map((card) => <ChannelCard key={card.platform} {...card} />)}
        </div>
        {ALGO_LINKS.length > 0 && <LinkRow links={ALGO_LINKS} />}
      </div>

      {/* Rahul's own accounts */}
      <LinkRow label={COPY.findMeLabel} links={personal} />

      {/* Mentoring and teaching */}
      <div data-pub-reveal className={styles.mentor}>
        <span className={styles.mentorIcon} aria-hidden><FaGraduationCap /></span>
        <div className={styles.mentorBody}>
          <p className={styles.mentorKicker}>{COPY.mentorKicker}</p>
          <p className={styles.mentorTitle}>{COPY.mentorTitle}</p>
          <p className={styles.mentorText}>{COPY.mentorText}</p>
        </div>
      </div>

      <p data-pub-reveal className={styles.asOf}>{COPY.asOfLabel} {PRESENCE.asOf}</p>
    </aside>
  )
}
