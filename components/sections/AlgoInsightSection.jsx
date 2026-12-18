'use client'

import { useEffect, useRef } from 'react'
import Image from 'next/image'
import { FaYoutube } from 'react-icons/fa'
import { FiArrowUpRight, FiMessageCircle, FiCalendar, FiMic, FiCheckCircle } from 'react-icons/fi'
import { gsap } from '@/lib/gsap'
import { useFitToBox } from '@/lib/useFitToBox'
import { STEPS } from '@/lib/sections'

import profile from '@/data/profile.json'
import content from '@/data/content.json'
import styles from '@/styles/sections/AlgoInsightSection.module.css'

// The section that follows the Hero: AlgoInsight, the product he founded.
// What it is, why he built it, how it uses AI, and what it is built with.
// All copy lives in data/content.json under "algoinsight".
const INFO = content.algoinsight

// content.json names an icon per AI feature, this maps the name to the glyph
const AI_ICONS = { mentor: FiMessageCircle, plan: FiCalendar, interview: FiMic, review: FiCheckCircle }

const YOUTUBE = profile.socials.find(s => s.label === 'YouTube')

function splitHeadline(text, highlight) {
  if (!highlight || !text.includes(highlight)) return text
  const [before, after] = text.split(highlight)
  return <>{before}<span className={styles.headlineAccent}>{highlight}</span>{after}</>
}

export default function AlgoInsightSection() {
  const sectionRef = useRef(null)
  const boxRef     = useRef(null)
  const fitRef     = useRef(null)
  const visualRef  = useRef(null)
  const textRef    = useRef(null)

  // Shrinks the whole layout when the screen is too short for it
  useFitToBox(boxRef, fitRef)

  // Entrance: the product shot slides in from the left, then the text rises
  useEffect(() => {
    const section = sectionRef.current
    if (!section) return

    const rows = [...(textRef.current?.children ?? [])]
    gsap.set(visualRef.current, { opacity: 0, x: -50 })
    gsap.set(rows, { opacity: 0, y: 28 })

    const tl = gsap.timeline({ paused: true })
    tl.to(visualRef.current, { opacity: 1, x: 0, duration: 0.8, ease: 'power3.out' })
      .to(rows, { opacity: 1, y: 0, duration: 0.55, ease: 'power2.out', stagger: 0.09 }, '-=0.55')

    // Plays once the section's top is 30% up the screen. (Not "30% of the
    // section visible": on phones a section can be taller than the screen.)
    const observer = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { tl.play(); observer.disconnect() } },
      { rootMargin: '0px 0px -30% 0px' },
    )
    observer.observe(section)
    return () => { observer.disconnect(); tl.kill() }
  }, [])

  return (
    <section ref={sectionRef} className={styles.section} data-step={STEPS.about}>
      <div ref={boxRef} className={styles.box}>
        <div ref={fitRef} className={styles.fit}>

          {/* ── Left: the product itself, in a browser frame, and its numbers ── */}
          <div ref={visualRef} className={styles.visual}>
            <a
              href={INFO.url}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.browser}
              aria-label={INFO.ctaLabel}
            >
              <span className={styles.browserBar}>
                <span className={styles.browserDots} aria-hidden="true"><i /><i /><i /></span>
                <span className={styles.browserUrl}>{INFO.urlLabel}</span>
              </span>
              <span className={styles.shot}>
                <Image
                  src="/assets/algoinsight-home.webp" alt={INFO.screenshotAlt}
                  fill quality={90}
                  sizes="(min-width: 768px) 44vw, 100vw"
                  className={styles.shotImg}
                />
              </span>
            </a>

            <dl className={styles.stats}>
              {INFO.stats.map(stat => (
                <div key={stat.label} className={styles.stat}>
                  <dt className={styles.statLabel}>{stat.label}</dt>
                  <dd className={styles.statValue}>{stat.value}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* ── Right: what it is, why, how AI helps, what it is built with ── */}
          <div ref={textRef} className={styles.text}>

            <p className={styles.eyebrow}>{INFO.eyebrow}</p>

            <div className={styles.brand}>
              <Image
                src="/assets/algoinsight-icon.png" alt=""
                width={56} height={56}
                className={styles.brandIcon}
              />
              <h2 className={styles.brandName}>{INFO.name}</h2>
            </div>

            <p className={styles.headline}>{splitHeadline(INFO.headline, INFO.headlineHighlight)}</p>

            <div className={styles.purpose}>
              <p className={styles.label}>{INFO.purposeLabel}</p>
              <p className={styles.purposeText}>{INFO.purpose}</p>
            </div>

            <div className={styles.ai}>
              <p className={styles.label}>{INFO.aiLabel}</p>
              <ul className={styles.aiList}>
                {INFO.ai.map(item => {
                  const Icon = AI_ICONS[item.icon]
                  return (
                    <li key={item.title} className={styles.aiItem}>
                      <span className={styles.aiIcon} aria-hidden="true">{Icon && <Icon />}</span>
                      <span className={styles.aiBody}>
                        <span className={styles.aiTitle}>{item.title}</span>
                        <span className={styles.aiText}>{item.text}</span>
                      </span>
                    </li>
                  )
                })}
              </ul>
            </div>

            <div className={styles.stack}>
              <p className={styles.label}>{INFO.stackLabel}</p>
              <ul className={styles.stackRows}>
                {INFO.stack.map(row => (
                  <li key={row.group} className={styles.stackRow}>
                    <span className={styles.stackGroup}>{row.group}</span>
                    <span className={styles.stackItems}>
                      {row.items.map(tech => (
                        <span key={tech} className={styles.stackItem}>{tech}</span>
                      ))}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className={styles.actions}>
              <a href={INFO.url} target="_blank" rel="noopener noreferrer" className={styles.primaryBtn}>
                {INFO.ctaLabel} <FiArrowUpRight />
              </a>
              {YOUTUBE && (
                <a href={YOUTUBE.href} target="_blank" rel="noopener noreferrer" className={styles.ghostBtn}>
                  <FaYoutube /> {INFO.videoLabel}
                </a>
              )}
            </div>

          </div>

        </div>
      </div>
    </section>
  )
}
