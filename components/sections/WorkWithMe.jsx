import { FiCalendar, FiMail } from 'react-icons/fi'
import profile from '@/data/profile.json'
import content from '@/data/content.json'
import styles from '@/styles/sections/WorkWithMe.module.css'

// ── Work with me ──────────────────────────────────────────────
// The screen between the publications and the footer. From 768 px up it is
// over the photo, and PublicationsFooterSection.jsx fades it in and out with
// the scroll; on phones it is an ordinary section, always shown:
//   left  - what Rahul is open to, where he works from, and two ways to
//           get in touch: set up a call, or email
//   right - how he works, three short points
// Text lives in content.json interstitial, the offer in profile.json
// workWithMe.
//
// "Set up a call" opens workWithMe.callUrl (a Calendly or Cal.com page)
// when one is set. Until then it starts an email asking for a call, with
// the subject and a short template filled in.

const COPY = content.interstitial
const WORK = profile.workWithMe

const MAILTO    = `mailto:${profile.email}`
const CALL_MAIL = `${MAILTO}?subject=${encodeURIComponent(COPY.callSubject)}&body=${encodeURIComponent(COPY.callBody)}`

// A booking page opens in a new tab; an email link stays as it is
const CALL_LINK = WORK.callUrl
  ? { href: WORK.callUrl, target: '_blank', rel: 'noopener noreferrer' }
  : { href: CALL_MAIL }

// "Remote, worldwide · Based in India · IST, UTC+5:30"
const WHERE = [
  `${COPY.remoteLabel}, ${profile.location.availability.toLowerCase()}`,
  `${COPY.basedInLabel} ${profile.location.based}`,
  WORK.timezone,
]

export default function WorkWithMe() {
  return (
    <div className={styles.work}>

      {/* What Rahul is open to, and how to reach him */}
      <div className={styles.offer}>
        <p className={styles.kicker}>{COPY.kicker}</p>
        <ul className={styles.openTo}>
          {WORK.openTo.map((item) => <li key={item}>{item}</li>)}
        </ul>
        <p className={styles.where}>
          {WHERE.map((part, i) => (
            <span key={part}>{i > 0 && <span className={styles.dot} aria-hidden>·</span>}{part}</span>
          ))}
        </p>
        <div className={styles.ctas}>
          <a {...CALL_LINK} className={styles.callBtn}>
            <FiCalendar aria-hidden /> {COPY.callLabel}
          </a>
          <a href={MAILTO} className={styles.mailBtn}>
            <FiMail aria-hidden /> {COPY.emailLabel}
          </a>
        </div>
      </div>

      {/* How he works: numbered points, mirrored to the right edge */}
      <div className={styles.how}>
        <p className={styles.howLabel}>{COPY.howLabel}</p>
        <ol className={styles.howList}>
          {WORK.howIWork.map((point, i) => (
            <li key={point.title} className={styles.howItem}>
              <span className={styles.howNum} aria-hidden>{String(i + 1).padStart(2, '0')}</span>
              <span className={styles.howBody}>
                <span className={styles.howTitle}>{point.title}</span>
                <span className={styles.howText}>{point.text}</span>
              </span>
            </li>
          ))}
        </ol>
      </div>

    </div>
  )
}
