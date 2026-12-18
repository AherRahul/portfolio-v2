# Cinematic Portfolio

A high-performance personal portfolio built with Next.js 16, GSAP, Three.js, and CSS Modules. Designed to be forked and used as your own.

**Live:** [rahulaher.vercel.app](https://rahulaher.vercel.app) &nbsp;|&nbsp; **GitHub:** [AherRahul/portfolio-V2](https://github.com/AherRahul/cinematic-portfolio)

If this helped you, consider leaving a ⭐ on GitHub.

## Stack

| Layer      | Technology                                       |
| ---------- | ------------------------------------------------ |
| Framework  | Next.js 16.2 (App Router, React Compiler)        |
| Animations | GSAP 3 + Three.js                                |
| Styling    | CSS Modules + Tailwind v4 (tokens only)          |
| Icons      | react-icons                                      |
| Fonts      | Geist, Baloo 2, Dancing Script (via next/font)   |

## Getting Started

```bash
git clone https://github.com/AherRahul/portfolio-v2.git
cd portfolio-v2
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

To build for production:

```bash
npm run build
npm start
```

## Making It Yours

All personal information lives in `data/profile.json`. Open that file and update the following:

| Field            | What it controls                                    |
| ---------------- | --------------------------------------------------- |
| `name`           | Your full name, shown across all sections           |
| `email`          | Contact email used in footer and CTA buttons        |
| `tagline`        | One-line professional tagline shown in the hero     |
| `description`    | Short description shown in the footer               |
| `roles`          | Your role title (page title, share image) and the three roles shown in the intro |
| `location`       | Country and availability (e.g. India, Worldwide)    |
| `bio`            | Long-form bio shown in the About section            |
| `stats`          | Key numbers: years of experience, projects, etc.    |
| `skills`         | Skills shown in the scrolling marquee               |
| `experience`     | Work history with company, role, bullets, and stack |
| `projects`       | Project cards with title, description, and links    |
| `publications`   | Blog posts or articles you have written             |
| `socials`        | Social profile links (GitHub, LinkedIn, etc.)       |
| `presence`       | Channel follower/view counts shown beside the publications, and the date they were read (`asOf`) |
| `articles`       | How many AlgoInsight articles there are, and the link to all of them |
| `workWithMe`     | The "Work with me" screen: what you are open to, how you work, your time zone, and `callUrl` (a booking link for "Set up a call"; empty opens a prefilled email) |

Website copy that is not personal data (section kickers, CTA text, footer phrases) lives in `data/content.json`. The home sections are numbered as one story (01 What I'm building, 02 What else I've built, and so on), so keep the numbers in order if you add or move a section. The search description is `site.metaDescription`; the page title and the share image are built from `profile.json`.

To update colors, open `app/globals.css` and edit the tokens under `:root`. The main ones are `--accent`, `--hero-start`, `--hero-mid`, `--hero-end`, and `--text-primary`.

Update your site URL in `lib/siteConfig.js` before deploying.

## Assets

Replace the files in `public/assets/` with your own:

| File                   | Used in                   | Description                            |
| ---------------------- | ------------------------- | -------------------------------------- |
| `about-me.mp4`         | Video Intro               | Full-screen intro video (main)         |
| `about-me-ambient.mp4` | Video Intro (desktop)     | Tiny silent copy for the blurred background |
| `about-me-poster.webp` | Video Intro               | First frame, shown until the video plays |
| `hero.png`             | Hero Section              | Your portrait photo                    |
| `about.webp`           | About Section, OG Image   | Secondary photo used in about and SEO  |
| `footer.jpeg`           | Footer Section            | Image that transitions into the footer |
| `footer-mobile.webp`   | Footer Section (mobile)   | Static background image for mobile     |
| `footer-video.mp4`     | Footer Section (desktop)  | Looping background video for footer    |
| `project-*.png`        | Projects Section          | One image per project in profile.json  |

When you replace the intro video, regenerate its two companions and keep the
`faststart` flag (it puts the video's index at the front so playback can begin
before the whole file has downloaded):

```bash
# main intro video: H.264, index at the front
ffmpeg -i my-intro.mp4 -c:v libx264 -preset slow -crf 24 -pix_fmt yuv420p -c:a aac -b:a 96k -movflags +faststart about-me.mp4
# tiny silent copy for the blurred background
ffmpeg -i about-me.mp4 -vf scale=192:108 -c:v libx264 -crf 30 -an -movflags +faststart about-me-ambient.mp4
# poster: the first frame
ffmpeg -i about-me.mp4 -frames:v 1 -c:v libwebp -quality 80 about-me-poster.webp
```

The same `-movflags +faststart` applies to `footer-video.mp4`.

## Deployment

Connect the repository to [Vercel](https://vercel.com) and it deploys automatically with zero configuration.

Alternatively:

```bash
npm i -g vercel
vercel
```

## License

MIT. Free to fork, adapt, and use as your own portfolio.

## Author

**Rahul Aher** — Full Stack Engineer & AI Builder
