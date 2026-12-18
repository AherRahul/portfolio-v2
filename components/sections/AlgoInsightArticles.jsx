import Image from 'next/image'
import { FiArrowUpRight } from 'react-icons/fi'
import profile from '@/data/profile.json'
import content from '@/data/content.json'
import styles from '@/styles/sections/AlgoInsightArticles.module.css'

// ── All the AlgoInsight articles ──────────────────────────────
// Closes the publications list (a few AlgoInsight articles, profile.json
// publications) with a link to all of them and how many there are
// (profile.json articles). The AlgoInsight logo sits in the number column,
// under the numbers above it.
//
// The row carries data-pub-reveal: the publications entrance in
// PublicationsFooterSection.jsx animates it in after the articles.

const ARTICLES = profile.articles
const COPY     = content.presence

export default function AlgoInsightArticles() {
  return (
    <a
      data-pub-reveal
      href={ARTICLES.href}
      target="_blank"
      rel="noopener noreferrer"
      className={styles.row}
    >
      <Image
        src="/assets/algoinsight-icon.png"
        alt=""
        width={18}
        height={18}
        className={styles.logo}
      />
      <span className={styles.label}>
        {COPY.articlesLabel}
        <span className={styles.count}>{ARTICLES.count} {COPY.articlesCountLabel}</span>
      </span>
      <span className={styles.all}>
        {COPY.articlesAllLabel} <FiArrowUpRight aria-hidden />
      </span>
    </a>
  )
}
