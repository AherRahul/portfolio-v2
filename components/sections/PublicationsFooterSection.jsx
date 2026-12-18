
'use client'

import { useEffect, useRef, Fragment } from 'react'
import Image from 'next/image'
import * as THREE from 'three'
import { gsap } from '@/lib/gsap'
import { STEPS, watchSection } from '@/lib/sections'
import { useFitToBox } from '@/lib/useFitToBox'
import { useIsPhone } from '@/lib/useIsPhone'
import DigitalPresence from '@/components/sections/DigitalPresence'
import AlgoInsightArticles from '@/components/sections/AlgoInsightArticles'
import WorkWithMe from '@/components/sections/WorkWithMe'
import {
  FaGithub, FaLinkedinIn, FaMedium, FaInstagram, FaYoutube, FaEnvelope,
} from 'react-icons/fa'
import { FiArrowUpRight } from 'react-icons/fi'
import profile from '@/data/profile.json'
import content from '@/data/content.json'
import styles from '@/styles/sections/PublicationsFooterSection.module.css'

const PUBS = profile.publications

const SOCIAL_ICONS = {
  GitHub:    <FaGithub    size={13} />,
  LinkedIn:  <FaLinkedinIn  size={13} />,
  Medium:    <FaMedium    size={13} />,
  Instagram: <FaInstagram size={13} />,
  YouTube:   <FaYoutube   size={13} />,
}

const MOBILE_SOCIAL_ICONS = {
  GitHub:    <FaGithub    size={20} />,
  LinkedIn:  <FaLinkedinIn  size={20} />,
  Instagram: <FaInstagram size={20} />,
}
const HERO_SOCIAL_LABELS = ['GitHub', 'LinkedIn', 'Instagram']

const VID_VERT = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const VID_FRAG = `
  uniform sampler2D uVideo;
  uniform float uOpacity;
  uniform float uVideoAspect;
  uniform float uCanvasAspect;
  varying vec2 vUv;
  void main() {
    vec2 uv = vUv;
    // Cover-fit the video. On screens wider than the video, the extra height
    // is cropped from the BOTTOM (not both ends), so the head stays in frame.
    if (uCanvasAspect > uVideoAspect) {
      float s = uVideoAspect / uCanvasAspect;
      uv.y = 1.0 - (1.0 - vUv.y) * s;
    } else {
      float s = uCanvasAspect / uVideoAspect;
      uv.x = (vUv.x - 0.5) * s + 0.5;
    }
    vec4 tex = texture2D(uVideo, uv);
    float fadeY =
      smoothstep(0.0, 0.05, uv.y) *
      smoothstep(1.0, 0.95, uv.y);
    float alpha = fadeY * uOpacity;
    float lum = dot(tex.rgb, vec3(0.299, 0.587, 0.114));
    vec3 col = mix(vec3(lum), tex.rgb, 0.72);
    float vx = smoothstep(0.0, 0.38, abs(uv.x - 0.5) * 2.0);
    vec3 dark = vec3(0.008, 0.008, 0.008);
    col = mix(col, dark, vx * 0.82);
    col *= 0.68;
    gl_FragColor = vec4(col, alpha);
  }
`

function getGreeting() {
  const h = new Date().getHours()
  if (h < 12) return 'Good morning'
  if (h < 17) return 'Good afternoon'
  return 'Good evening'
}

function easeInOut(t) {
  return t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t
}

function handleViewProjects() {
  const scroller = document.querySelector('main')
  if (scroller) gsap.to(scroller, { scrollTop: 3 * window.innerHeight, duration: 1.0, ease: 'power3.inOut' })
}

export default function PublicationsFooterSection() {
  const wrapperRef = useRef(null)
  const stickyRef  = useRef(null)

  // image
  const imageWrapRef    = useRef(null)
  const imageOverlayRef = useRef(null)

  // publication content
  const pubContentRef = useRef(null)
  const labelRef      = useRef(null)
  const headingRef    = useRef(null)
  const dividerRef    = useRef(null)
  const itemRefs      = useRef([])
  const pubBodyRef    = useRef(null)
  const pubFitRef     = useRef(null)

  // Articles + digital presence: shrunk as a whole if a short screen cannot
  // hold them (from 768 px up; on phones the block grows instead)
  useFitToBox(pubBodyRef, pubFitRef)

  // "Work with me": from 768 px up the interstitial inside the pinned part,
  // faded in and out by the scroll; on phones its own section in the flow,
  // always fully shown
  const isPhone         = useIsPhone()
  const interstitialRef = useRef(null)

  // footer
  const canvasRef         = useRef(null)
  const videoSrcRef       = useRef(null)
  const footerContentRef  = useRef(null)
  const leftRef         = useRef(null)
  const rightRef        = useRef(null)
  const bigNameRef      = useRef(null)
  const bottomBarRef    = useRef(null)

  useEffect(() => {
    const wrapper       = wrapperRef.current
    const sticky        = stickyRef.current
    const canvas        = canvasRef.current
    const videoEl       = videoSrcRef.current
    const scroller      = document.querySelector('main')
    if (!wrapper || !sticky || !scroller) return

    const isMobile = window.innerWidth < 768

    let renderer, vidUni, rafId = 0, videoPlaying = false, resizeObserver = null
    let unwatch = () => {}
    let onMouseMove = () => {}, loadFooterVideo = () => {}
    let disposed = false
    // Goes 0 → 1 once the footer video has a frame to show. onScroll
    // multiplies the crossfade by it, so the photo stays until then.
    const videoReveal = { value: 0 }

    if (!isMobile && canvas && videoEl) {
      // ── Three.js video setup ────────────────────────────────
      // Sizes are not set here - fitToSticky() below sets them, now and on
      // every resize.
      renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false })
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
      renderer.setClearColor(0x000000, 0)

      const scene  = new THREE.Scene()
      const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 100)
      camera.position.z = 10

      videoEl.muted     = true
      videoEl.playsInline = true
      videoEl.loop      = true

      // ── Lazy video source ──────────────────────────────────
      // The src is NOT set here. With its src set at mount, preload='auto'
      // pulled the whole 2.4 MB footer video on first page load, competing
      // with the intro video. onScroll calls this as soon as the visitor
      // leaves the intro: the intro video is loaded by then, and the footer
      // is still several screens away.
      let videoRequested = false
      loadFooterVideo = function() {
        if (videoRequested) return
        videoRequested = true
        videoEl.preload = 'auto'
        videoEl.src     = '/assets/footer-video.mp4'
      }

      const vidTex = new THREE.VideoTexture(videoEl)
      vidTex.minFilter = THREE.LinearFilter
      vidTex.magFilter = THREE.LinearFilter

      vidUni = {
        uVideo:       { value: vidTex },
        uOpacity:     { value: 0 },
        uVideoAspect: { value: 16 / 9 },
        uCanvasAspect: { value: 16 / 9 },
      }
      videoEl.addEventListener('loadedmetadata', () => {
        if (videoEl.videoWidth && videoEl.videoHeight)
          vidUni.uVideoAspect.value = videoEl.videoWidth / videoEl.videoHeight
      }, { once: true })

      // Fade the video in once it has a frame. A fast jump to the footer
      // (navbar "Contact") can arrive before that; without this the photo
      // would fade out into an empty canvas.
      videoEl.addEventListener('loadeddata', () => {
        if (disposed) return
        gsap.to(videoReveal, { value: 1, duration: 0.8, ease: 'sine.inOut', onUpdate: onScroll })
      }, { once: true })

      const vidMat = new THREE.ShaderMaterial({
        uniforms: vidUni,
        vertexShader: VID_VERT,
        fragmentShader: VID_FRAG,
        transparent: true,
      })
      // A 1×1 plane, scaled to the screen by fitToSticky()
      const vidMesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), vidMat)
      vidMesh.position.z = 1
      scene.add(vidMesh)

      const mx = { tx: 0, ty: 0, x: 0, y: 0 }
      onMouseMove = function(e) {
        const r = sticky.getBoundingClientRect()
        mx.tx = (e.clientX - r.left) / r.width  - 0.5
        mx.ty = (e.clientY - r.top)  / r.height - 0.5
      }
      sticky.addEventListener('mousemove', onMouseMove)

      // ── Fit to the sticky box ───────────────────────────────
      // The renderer, camera, plane and the shader's canvas aspect must all
      // describe the SAME size. The plane used to keep its first-load size
      // while the aspect updated, so any later size change (devtools, window
      // resize, browser zoom, a tablet toolbar) stretched the video. The
      // ResizeObserver also catches size changes that fire no window 'resize'.
      function fitToSticky() {
        const w = sticky.offsetWidth
        const h = sticky.offsetHeight
        if (!w || !h) return
        renderer.setSize(w, h)
        camera.left   = -w / 2; camera.right  = w / 2
        camera.top    =  h / 2; camera.bottom = -h / 2
        camera.updateProjectionMatrix()
        // 8% bigger than the screen, so the mouse parallax never shows an edge
        vidMesh.scale.set(w * 1.08, h * 1.08, 1)
        vidUni.uCanvasAspect.value = w / h
      }
      fitToSticky()
      resizeObserver = new ResizeObserver(fitToSticky)
      resizeObserver.observe(sticky)

      function tick() {
        rafId = requestAnimationFrame(tick)
        mx.x += (mx.tx - mx.x) * 0.04
        mx.y += (mx.ty - mx.y) * 0.04
        vidMesh.position.x = mx.x * 14
        vidMesh.position.y = mx.y * -8
        // Upload a frame only while the video plays and has one (it has no
        // src until the visitor leaves the intro - see loadFooterVideo).
        // A paused video was re-uploaded to the GPU on every frame before.
        if (videoPlaying && videoEl.readyState >= videoEl.HAVE_CURRENT_DATA) vidTex.needsUpdate = true
        renderer.render(scene, camera)
      }

      // Draw only once the publications section starts rising into view:
      // before that the canvas sits off screen, and drawing it kept the GPU
      // busy while the sections above were scrolling
      unwatch = watchSection(STEPS.publications, null, (on) => {
        if (on && !rafId) tick()
        else if (!on) { cancelAnimationFrame(rafId); rafId = 0 }
      })
    }

    // ── Publication entry animation ───────────────────────────
    // The "all articles" row and the digital presence blocks
    // (data-pub-reveal) rise in after the articles
    const presenceEls = pubContentRef.current.querySelectorAll('[data-pub-reveal]')
    let pubAnimDone = false

    function resetPubAnim() {
      pubAnimDone = false
      gsap.set(labelRef.current,   { opacity: 0, y: -16, rotateX: 40, transformPerspective: 500, transformOrigin: '50% 0%' })
      gsap.set(headingRef.current, { opacity: 0, y: -30, rotateX: 35, transformPerspective: 700, transformOrigin: '50% 0%' })
      gsap.set(dividerRef.current, { scaleX: 0, transformOrigin: 'left center' })
      itemRefs.current.forEach(el => {
        if (el) gsap.set(el, { opacity: 0, y: 28, rotateX: 18, transformPerspective: 900, transformOrigin: '50% 0%' })
      })
      gsap.set(presenceEls, { opacity: 0, y: 24 })
    }

    function playPubAnim() {
      if (pubAnimDone) return
      pubAnimDone = true
      gsap.to(labelRef.current,   { opacity: 1, y: 0, rotateX: 0, duration: 0.55, ease: 'power3.out' })
      gsap.to(headingRef.current, { opacity: 1, y: 0, rotateX: 0, duration: 0.75, ease: 'expo.out', delay: 0.08 })
      gsap.to(dividerRef.current, { scaleX: 1, duration: 0.7, ease: 'power2.inOut', delay: 0.25 })
      itemRefs.current.forEach((el, i) => {
        if (el) gsap.to(el, { opacity: 1, y: 0, rotateX: 0, duration: 0.6, ease: 'power3.out', delay: 0.32 + i * 0.1 })
      })
      gsap.to(presenceEls, { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out', stagger: 0.07, delay: 0.45 })
    }

    // ── Initial image position (full-width background) ───────
    function setImageLeft() {
      const vw = window.innerWidth
      gsap.set(imageWrapRef.current, { width: vw, x: 0, opacity: 1 })
      if (imageOverlayRef.current) gsap.set(imageOverlayRef.current, { opacity: 1 })
    }

    // ── Scroll-driven animation ───────────────────────────────
    function onScroll() {
      const vh   = window.innerHeight
      // getBoundingClientRect is reliable regardless of offsetParent chain or navbar
      const dist = -wrapper.getBoundingClientRect().top
      // Phones: the publications block is an ordinary block, as tall as its
      // content. From 768 px up it is pinned over the part below (0 here).
      const pubH = isMobile ? pubContentRef.current.offsetHeight : 0

      // Entry: play pub animation when section first enters view (on phones,
      // also when scrolling back up into the block from below)
      if (dist > -vh * 0.5 && dist < (isMobile ? pubH : vh * 0.35)) {
        playPubAnim()
      } else if (dist < -vh * 0.4) {
        resetPubAnim()
        setImageLeft()
      }

      // Phones: nothing else follows the scroll. Work with me and the footer
      // are ordinary screens below the publications, always fully shown.
      // (They used to fade in and out over the pinned photo, which left
      // Work with me readable for barely a fifth of a screen of scrolling.)
      if (isMobile) return

      // 2 screens of travel, from the top of the 300vh wrapper
      const p = Math.max(0, Math.min(1, dist / (2 * vh)))

      // ── Phase 1: pub text fades out (p 0 → 0.28) ──────────
      const pubFade = 1 - Math.max(0, Math.min(1, p / 0.28))
      gsap.set(pubContentRef.current, { opacity: pubFade, pointerEvents: pubFade > 0.05 ? 'auto' : 'none' })

      const vw = window.innerWidth

      // Start fetching the footer video once the visitor leaves the intro.
      // Runs before the crossfade below can call play().
      if (scroller.scrollTop > 0) loadFooterVideo()

      // ── Phase 2: image shrinks full-width → centered (p 0.12 → 0.65) ──
      const imgRaw = Math.max(0, Math.min(1, (p - 0.12) / 0.53))
      const imgP   = easeInOut(imgRaw)

      // Image stays full-width (full-bleed background) through this phase
      const startW  = vw
      const endW    = vw
      const w       = startW + imgP * (endW - startW)
      const centerX = imgP * (vw - w) / 2

      // Dark overlay fades as image shrinks
      if (imageOverlayRef.current) {
        gsap.set(imageOverlayRef.current, { opacity: 1 - imgP })
      }

      // ── Interstitial: fade in after pub, fade out before crossfade ──
      const interIn  = Math.max(0, Math.min(1, (p - 0.25) / 0.15))
      // autoAlpha: also hidden (visibility) at 0, so its buttons can't be
      // reached by Tab or clicked while it is invisible
      const interOut = Math.max(0, Math.min(1, (p - 0.54) / 0.14))
      gsap.set(interstitialRef.current, { autoAlpha: interIn * (1 - interOut) })

      // ── Phase 3: sine-eased crossfade image → video (p 0.65 → 0.92) ──
      // Sine ease: both curves share same t so they are perceptually matched
      const xfadeRaw = Math.max(0, Math.min(1, (p - 0.65) / 0.27))
      const xfade    = 0.5 - 0.5 * Math.cos(Math.PI * xfadeRaw)

      // Hold the photo until the video has a frame (videoReveal 0 → 1)
      const shown = xfade * videoReveal.value

      gsap.set(imageWrapRef.current, { width: w, x: centerX, opacity: 1 - shown })
      vidUni.uOpacity.value = shown

      // play() follows the scroll, not the reveal: iOS Safari loads no
      // video data until play() is called, so it must not wait for a frame
      if (xfade > 0.04 && !videoPlaying) {
        videoPlaying = true
        videoEl.play().catch(() => {})
      } else if (xfade <= 0.04 && videoPlaying) {
        videoPlaying = false
        videoEl.pause()
        videoEl.currentTime = 0
      }

      // ── Footer text fades in (p 0.75 → 1.0) ───────────────
      // On phones it is always shown (the phone CSS)
      const footerFade = Math.max(0, Math.min(1, (p - 0.75) / 0.25))
      gsap.set(footerContentRef.current, { opacity: footerFade, pointerEvents: footerFade > 0.05 ? 'auto' : 'none' })
    }

    resetPubAnim()
    setImageLeft()
    scroller.addEventListener('scroll', onScroll, { passive: true })
    onScroll()

    return () => {
      unwatch()
      if (rafId) cancelAnimationFrame(rafId)
      scroller.removeEventListener('scroll', onScroll)
      sticky.removeEventListener('mousemove', onMouseMove)
      if (resizeObserver) resizeObserver.disconnect()
      disposed = true
      gsap.killTweensOf(videoReveal)
      if (renderer) renderer.dispose()
    }
  }, [])

  const year = new Date().getFullYear()

  return (
    // data-step: publications. The interstitial starts at the pinned part
    // (its own data-step) and the footer one screen after it (lib/sections.js)
    <div ref={wrapperRef} className={styles.wrapper} data-step={STEPS.publications}>
      {/* ── Publications + digital presence ──
             From 768 px up it is pinned over the screen below (sticky, with a
             -100vh bottom margin) and fades out as the image phase starts.
             On phones it is an ordinary block, as tall as its content, and
             the pinned part follows it. */}
      <div ref={pubContentRef} className={styles.pubContent}>
        <span className={styles.watermark} aria-hidden>{content.publications.watermark}</span>

        <div className={styles.pubHero}>
          <p  ref={labelRef}   className={styles.label}>{content.publications.kicker}</p>
          <h2 ref={headingRef} className={styles.heading}>{content.publications.title}</h2>
        </div>

        <div ref={dividerRef} className={styles.divider} />

        {/* Articles on the left, digital presence on the right (stacked
            below 1024 px) */}
        <div ref={pubBodyRef} className={styles.pubBody}>
          <div ref={pubFitRef} className={styles.pubColumns}>
            <div className={styles.list}>
              {PUBS.map((pub, i) => (
                <a
                  key={pub.id}
                  href={pub.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  ref={el => { itemRefs.current[i] = el }}
                  className={styles.item}
                >
                  <div className={styles.num}>0{i + 1}.</div>
                  <div className={styles.itemBody}>
                    <div className={styles.itemTop}>
                      <h3 className={styles.title}>{pub.title}</h3>
                      {/* The article's topic, or where it was published */}
                      <span className={styles.platform}>{pub.topic ?? pub.platform}</span>
                    </div>
                    <p className={styles.desc}>{pub.desc}</p>
                  </div>
                  <div className={styles.itemRight}>
                    <span className={styles.year}>{pub.year}</span>
                    <span className={styles.readBtn}>
                      Read <FiArrowUpRight size={11} />
                    </span>
                  </div>
                </a>
              ))}

              {/* The list is a few AlgoInsight articles: link to them all */}
              <AlgoInsightArticles />
            </div>

            <DigitalPresence />
          </div>
        </div>
      </div>

      {/* ── Phones: Work with me (step 6) as its own section ──
             As tall as it needs and always fully shown: nothing here
             follows the scroll. Dark like the publications, so the photo
             shows once, behind the footer below. data-step marks where it
             starts (lib/sections.js). */}
      {isPhone && (
        <section className={styles.phoneWork} data-step={STEPS.interstitial}>
          <WorkWithMe />
        </section>
      )}

      {/* The pinned part: image, interstitial, footer. On phones it is the
          footer screen alone, and data-step marks where it starts there
          (lib/sections.js), since the blocks above it have no fixed height.
          From 768 px up the steps are whole screens and need no marker. */}
      <div ref={stickyRef} className={styles.sticky} data-step={isPhone ? STEPS.footer : STEPS.interstitial}>

        {/* ── Video canvas (footer background - desktop) ── */}
        <canvas ref={canvasRef} className={styles.glCanvas} />
        <video ref={videoSrcRef} className={styles.hiddenVideo} />

        {/* ── Mobile background image (footer phase - mobile only) ── */}
        <div className={styles.mobileFooterBg}>
          <Image
            src="/assets/footer-mobile.webp"
            alt=""
            fill
            quality={100}
            className={styles.mobileFooterBgImg}
            sizes="100vw"
            priority={false}
          />
        </div>

        {/* ── Mobile permanent dark overlay - keeps image visually identical across all 3 sections ── */}
        <div className={styles.mobileDarkOverlay} aria-hidden />

        {/* ── Floating image: starts left, moves to center ── */}
        <div ref={imageWrapRef} className={styles.imageWrap}>
          <Image
            src="/assets/footer.jpeg"
            alt=""
            fill
            quality={100}
            className={styles.imageEl}
            sizes="(max-width: 767px) 100vw, 50vw"
            priority={false}
          />
          <div ref={imageOverlayRef} className={styles.imageOverlay} />
        </div>

        {/* ── Interstitial: "Work with me" over the photo (step 6) ──
               From 768 px up (phones have their own section above).
               Faded in and out with autoAlpha (onScroll), so while it is
               hidden it can't be tabbed to or clicked. */}
        {!isPhone && (
          <div ref={interstitialRef} className={styles.interstitial}>
            <WorkWithMe />

            <div className={styles.interstitialBottom} aria-hidden>
              <span className={styles.interScrollText}>{content.interstitial.continueLabel}</span>
              <span className={styles.interScrollLine} />
            </div>
          </div>
        )}

        {/* ── Radial vignette (footer phase) ── */}
        <div className={styles.vignetteOverlay} aria-hidden />

        {/* ── Footer content ── */}
        <div ref={footerContentRef} className={styles.footerContent}>

          {/* ── Mobile: hero-like layout ── */}
          <div className={styles.mobileLayout}>
            <div className={styles.mobileBrand}>
              <span className={styles.mobileRoleDot} />
              <span className={styles.mobileRoleText}>{profile.roles.short.toUpperCase()}</span>
            </div>
            <h2 className={styles.mobileName}>
              {profile.name.first.toUpperCase()}
              <br />
              <span className={styles.mobileNameGhost}>{profile.name.last.toUpperCase()}</span>
            </h2>
            <p className={styles.mobileDesc}>{profile.description}</p>
            <div className={styles.mobileCtas}>
              <a href={`mailto:${profile.email}`} className={styles.mobileTalkBtn}>
                {content.footer.talkLabel} <FiArrowUpRight />
              </a>
            </div>
            <div className={styles.mobileSocialRow}>
              {HERO_SOCIAL_LABELS.map((label, i) => {
                const s = profile.socials.find(s => s.label === label)
                if (!s) return null
                return (
                  <Fragment key={label}>
                    {i > 0 && <div className={styles.mobileSocialDivider} aria-hidden />}
                    <a href={s.href} target="_blank" rel="noopener noreferrer" className={styles.mobileSocialLink} aria-label={label}>
                      <span className={styles.mobileSocialIconEl}>{MOBILE_SOCIAL_ICONS[label]}</span>
                      <span className={styles.mobileSocialLabelEl}>{label.toUpperCase()}</span>
                    </a>
                  </Fragment>
                )
              })}
            </div>
          </div>

          <div className={styles.mainGrid}>

            <div ref={leftRef} className={styles.leftCol}>
              <div className={styles.identityBlock}>
                <p className={styles.greetLine}>
                  <span className={styles.greetDot} />
                  {getGreeting()}
                </p>
                <p className={styles.roleLabel}>{profile.roles.short}</p>
                <h2 className={styles.nameHeading}>
                  {profile.name.first}
                  <br />
                  <span className={styles.nameGhost}>{profile.name.last}</span>
                </h2>
              </div>

              <div className={styles.footerInfo}>
                <p className={styles.footerDescription}>{profile.description}</p>
                <div className={styles.footerLinks}>
                  {profile.socials.slice(0, 4).map((s) => (
                    <span key={s.label} className={styles.footerLinkWrap}>
                      <a
                        href={s.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={styles.footerLink}
                      >
                        {SOCIAL_ICONS[s.label] && (
                          <span className={styles.socialIcon}>{SOCIAL_ICONS[s.label]}</span>
                        )}
                        {s.label}
                      </a>
                    </span>
                  ))}
                </div>
                <a href={`mailto:${profile.email}`} className={styles.footerMail}>
                  <FaEnvelope size={12} />
                  {profile.email}
                </a>
              </div>
            </div>

            <div className={styles.centerSpace} />

            <div ref={rightRef} className={styles.rightCol}>
              <div className={styles.ctaBlock}>
                <p className={styles.ctaEyebrow}>{content.footer.eyebrow}</p>
                <p className={styles.ctaHeading}>
                  {content.footer.ctaLines.map((line, i) => (
                    <span key={i}>{line}<br /></span>
                  ))}
                  <span className={styles.ctaAccent}>{content.footer.ctaAccent}</span>
                </p>
                <a href={`mailto:${profile.email}`} className={styles.talkBtn}>
                  {content.footer.talkLabel} →
                </a>
              </div>
            </div>

          </div>

          <div ref={bigNameRef} className={styles.signatureWrap}>
            <h2 className={styles.signatureText}>{profile.name.full.toUpperCase()}</h2>
          </div>

          <div ref={bottomBarRef} className={styles.bottomBar}>
            <div className={styles.bottomLeft}>
              <div className={styles.monogram}>
                <span className={styles.monoLetters}>RA</span>
                <span className={styles.monoDot} />
              </div>
              <span className={styles.leftDivider} />
              <div className={styles.copyBlock}>
                <p className={styles.copy}>© {year} {profile.name.full.toUpperCase()}</p>
                <p className={styles.copyAll}>ALL RIGHTS RESERVED</p>
              </div>
            </div>
            <div className={styles.bottomRight}>
              <span className={styles.builtWith}>
                {/* Two lines; CSS sets the case */}
                {content.footer.signoff[0]}
                <br />
                {content.footer.signoff[1]}
              </span>
              <span className={styles.barDivider} />
              <span className={styles.sunIcon}>✺</span>
            </div>
          </div>
        </div>

      </div>
    </div>
  )
}
