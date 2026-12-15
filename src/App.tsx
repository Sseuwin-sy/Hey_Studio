import { FormEvent, useCallback, useEffect, useRef, useState } from 'react'
import { motion, MotionConfig, useSpring } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { members, type Member } from './data/members'
import { MemberModal } from './components/MemberModal'
import { VideoPanel } from './components/VideoPanel'

const navItems = ['home', 'about', 'explore', 'memora', 'promotion', 'reservation'] as const
const languages = [
  { value: 'ko', label: '한국어' },
  { value: 'en', label: 'English' },
  { value: 'zh', label: '中文' },
]

const reveal = {
  initial: { opacity: 0, y: 22, filter: 'blur(3px)' },
  whileInView: { opacity: 1, y: 0, filter: 'blur(0px)' },
  viewport: { once: true, amount: 0.18 },
  transition: { duration: 0.75, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] },
}

const headingGroup = { hidden: {}, visible: { transition: { staggerChildren: 0.14 } } }
const headingLine = { hidden: { opacity: 0, y: 10, filter: 'blur(3px)' }, visible: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: .7 } } }
const headingReveal = { variants: headingGroup, initial: 'hidden', whileInView: 'visible', viewport: { once: true, amount: .18 } } as const

const asset = (path: string) => `${import.meta.env.BASE_URL}${path}`

function DreamAtmosphere() {
  const glow = useRef<HTMLDivElement>(null)
  const cursor = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const preference = window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)')
    const move = (event: PointerEvent) => {
      if (!preference.matches || event.pointerType !== 'mouse') return
      glow.current?.style.setProperty('--light-x', `${event.clientX}px`)
      glow.current?.style.setProperty('--light-y', `${event.clientY}px`)
      glow.current?.style.setProperty('--star-x', `${(event.clientX / window.innerWidth - .5) * 12}px`)
      glow.current?.style.setProperty('--star-y', `${(event.clientY / window.innerHeight - .5) * 12}px`)
      if (cursor.current) {
        cursor.current.style.transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0)`
        cursor.current.classList.add('is-visible')
        cursor.current.classList.toggle('is-active', event.target instanceof Element && Boolean(event.target.closest('a, button, select, input, video')))
      }
    }
    const hide = () => cursor.current?.classList.remove('is-visible')
    window.addEventListener('pointermove', move, { passive: true })
    document.documentElement.addEventListener('pointerleave', hide)
    window.addEventListener('blur', hide)
    return () => {
      window.removeEventListener('pointermove', move)
      document.documentElement.removeEventListener('pointerleave', hide)
      window.removeEventListener('blur', hide)
    }
  }, [])

  return <>
    <div className="dream-atmosphere" ref={glow} aria-hidden="true"><div className="dream-parallax"><div className="dream-stars" /><div className="dream-sparks" /></div><div className="dream-mist" /><div className="dream-meteor" /></div>
    <div className="dream-cursor" ref={cursor} aria-hidden="true"><span /></div>
    <div className="dream-opening" aria-hidden="true"><div className="opening-orbit"><span>✦</span></div><div className="opening-word">MEMORA</div></div>
  </>
}

function imageParallax(event: React.PointerEvent<HTMLDivElement>) {
  if (event.pointerType !== 'mouse' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const bounds = event.currentTarget.getBoundingClientRect()
  event.currentTarget.style.setProperty('--image-x', `${(event.clientX / bounds.width - bounds.left / bounds.width - .5) * 5}px`)
  event.currentTarget.style.setProperty('--image-y', `${(event.clientY / bounds.height - bounds.top / bounds.height - .5) * 5}px`)
}

function resetImageParallax(event: React.PointerEvent<HTMLDivElement>) {
  event.currentTarget.style.removeProperty('--image-x')
  event.currentTarget.style.removeProperty('--image-y')
}

function FloorStory({ floor }: { floor: number }) {
  const { t } = useTranslation()
  const [missing, setMissing] = useState(false)
  const name = t(`floors.${floor}.name`)

  return (
    <motion.article className={`floor-story ${floor % 2 === 0 ? 'floor-story--reverse' : ''}`} {...reveal}>
      <div className="floor-visual" onPointerMove={imageParallax} onPointerLeave={resetImageParallax}>
        <span className="image-registration" aria-hidden="true" />
        {!missing ? (
          <img
            src={asset(`images/floor-${floor}.png`)}
            alt={t('explore.imageAlt', { floor: `${floor}F`, name })}
            onError={() => setMissing(true)}
          />
        ) : (
          <div className="floor-missing">
            <span>{String(floor).padStart(2, '0')} / FLOOR ASSET</span>
            <p>{t('explore.missing')}</p>
          </div>
        )}
      </div>
      <div className="floor-copy">
        <span className="floor-number">0{floor}</span>
        <p className="eyebrow">{floor}F / MEMORY ROUTE</p>
        <h3>{name}</h3>
        <p>{t(`floors.${floor}.copy`)}</p>
        <span className="floor-line" />
      </div>
    </motion.article>
  )
}

interface ReservationData {
  date: string
  time: string
  people: string
  name: string
  email: string
  phone: string
}

const emptyReservation: ReservationData = { date: '', time: '', people: '1', name: '', email: '', phone: '' }

function Reservation() {
  const { t } = useTranslation()
  const [data, setData] = useState<ReservationData>(emptyReservation)
  const [error, setError] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const update = (field: keyof ReservationData, value: string) => setData((current) => ({ ...current, [field]: value }))

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!data.date || !data.time || !data.people || !data.name || !data.email || !data.phone) {
      setError(t('reservation.required'))
      return
    }
    if (!/^\S+@\S+\.\S+$/.test(data.email)) {
      setError(t('reservation.invalidEmail'))
      return
    }
    setError('')
    setSubmitted(true)
  }

  const restart = () => {
    setData(emptyReservation)
    setError('')
    setSubmitted(false)
  }

  return (
    <section id="reservation" className="reservation section-pad">
      <div className="section-shell">
        <motion.div className="reservation-heading" {...headingReveal}>
          <motion.p className="eyebrow" variants={headingLine}>{t('reservation.eyebrow')}</motion.p>
          <motion.h2 className="section-title" variants={headingLine}>{t('reservation.title')}</motion.h2>
          <motion.p className="demo-note" variants={headingLine}>{t('reservation.demo')}</motion.p>
        </motion.div>
        <motion.div className="reservation-card" {...reveal}>
          {!submitted ? (
            <form className="booking-layout" onSubmit={submit} noValidate>
              <section className="booking-options" aria-labelledby="booking-options-title">
                <div className="booking-panel-head">
                  <span>RE:CALL / 01</span>
                  <h3 id="booking-options-title">{t('reservation.selection')}</h3>
                </div>
                <label className="booking-choice">
                  <span className="choice-number">01</span>
                  <span className="choice-copy"><b>{t('reservation.date')}</b><small>{t('reservation.dateHint')}</small></span>
                  <input type="date" value={data.date} onChange={(e) => update('date', e.target.value)} required />
                </label>
                <label className="booking-choice">
                  <span className="choice-number">02</span>
                  <span className="choice-copy"><b>{t('reservation.time')}</b><small>{t('reservation.timeHint')}</small></span>
                  <input type="time" value={data.time} onChange={(e) => update('time', e.target.value)} required />
                </label>
                <div className="booking-choice booking-choice--guests">
                  <span className="choice-number">03</span>
                  <span className="choice-copy"><b>{t('reservation.people')}</b><small>{t('reservation.peopleHint')}</small></span>
                  <div className="guest-options" role="group" aria-label={t('reservation.people')}>
                    {[1, 2, 3, 4, 5, 6].map((count) => (
                      <button key={count} className={data.people === String(count) ? 'active' : ''} type="button" onClick={() => update('people', String(count))} aria-pressed={data.people === String(count)}>{count}</button>
                    ))}
                  </div>
                </div>
              </section>

              <aside className="booking-details" aria-labelledby="booking-details-title">
                <div className="booking-panel-head">
                  <span>RE:CALL / 02</span>
                  <h3 id="booking-details-title">{t('reservation.details')}</h3>
                </div>
                <div className="form-grid">
                  <label>{t('reservation.name')}<input autoComplete="name" value={data.name} onChange={(e) => update('name', e.target.value)} required /></label>
                  <label>{t('reservation.email')}<input type="email" autoComplete="email" value={data.email} onChange={(e) => update('email', e.target.value)} required /></label>
                  <label className="form-wide">{t('reservation.phone')}<input type="tel" autoComplete="tel" value={data.phone} onChange={(e) => update('phone', e.target.value)} required /></label>
                </div>
                <dl className="booking-summary">
                  <div><dt>{t('reservation.summaryDate')}</dt><dd>{data.date || t('reservation.notSelected')}</dd></div>
                  <div><dt>{t('reservation.summaryTime')}</dt><dd>{data.time || t('reservation.notSelected')}</dd></div>
                  <div><dt>{t('reservation.summaryPeople')}</dt><dd>{data.people} {t('reservation.peopleUnit')}</dd></div>
                </dl>
                {error && <p className="form-error" role="alert">{error}</p>}
                <button className="button booking-submit" type="submit">{t('reservation.confirm')}</button>
                <p className="booking-disclaimer">{t('reservation.demo')}</p>
              </aside>
            </form>
          ) : (
            <div className="reservation-success" role="status">
              <span>✓</span>
              <h3>{t('reservation.successTitle')}</h3>
              <p>{t('reservation.successBody')}</p>
              <button className="button" type="button" onClick={restart}>{t('reservation.restart')}</button>
            </div>
          )}
        </motion.div>
      </div>
    </section>
  )
}

function App() {
  const { t, i18n } = useTranslation()
  const [menuOpen, setMenuOpen] = useState(false)
  const [selectedMember, setSelectedMember] = useState<Member | null>(null)
  const [scrollProgress, setScrollProgress] = useState(0)
  const posterX = useSpring(0, { stiffness: 110, damping: 18 })
  const posterY = useSpring(0, { stiffness: 110, damping: 18 })
  const closeMember = useCallback(() => setSelectedMember(null), [])

  useEffect(() => {
    document.documentElement.lang = i18n.language === 'zh' ? 'zh-CN' : i18n.language
  }, [i18n.language])

  useEffect(() => {
    const updateProgress = () => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight
      setScrollProgress(scrollable > 0 ? window.scrollY / scrollable : 0)
    }
    updateProgress()
    window.addEventListener('scroll', updateProgress, { passive: true })
    return () => window.removeEventListener('scroll', updateProgress)
  }, [])

  const changeLanguage = (language: string) => {
    i18n.changeLanguage(language)
    localStorage.setItem('recall-language', language)
  }

  const movePoster = (event: React.PointerEvent<HTMLElement>) => {
    if (event.pointerType !== 'mouse' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const bounds = event.currentTarget.getBoundingClientRect()
    posterX.set(((event.clientX - bounds.left) / bounds.width - 0.5) * 20)
    posterY.set(((event.clientY - bounds.top) / bounds.height - 0.5) * 16)
  }

  const resetPoster = () => {
    posterX.set(0)
    posterY.set(0)
  }

  return (
    <MotionConfig reducedMotion="user"><div className="site">
      <DreamAtmosphere />
      <div className="noise" aria-hidden="true" />
      <div className="scroll-progress" style={{ transform: `scaleX(${scrollProgress})` }} aria-hidden="true" />
      <header className="site-header">
        <a className="brand" href="#home" aria-label="Re:Call home">
          <img src={asset('images/logo-transparent.png')} alt="MEMORA" />
        </a>
        <nav className={menuOpen ? 'nav-open' : ''} aria-label="Main navigation">
          {navItems.map((item) => <a key={item} href={`#${item}`} onClick={() => setMenuOpen(false)}>{t(`nav.${item}`)}</a>)}
        </nav>
        <div className="header-actions">
          <label className="language-select">
            <span className="sr-only">Language</span>
            <select value={i18n.language} onChange={(e) => changeLanguage(e.target.value)}>
              {languages.map((language) => <option key={language.value} value={language.value}>{language.label}</option>)}
            </select>
          </label>
          <button className="menu-toggle" type="button" onClick={() => setMenuOpen(!menuOpen)} aria-expanded={menuOpen} aria-label={t(menuOpen ? 'nav.close' : 'nav.open')}>
            <span /><span />
          </button>
        </div>
      </header>

      <main>
        <section id="home" className="hero" onPointerMove={movePoster} onPointerLeave={resetPoster}>
          <div className="hero-orbit" aria-hidden="true" />
          <div className="hero-copy">
            <motion.p className="eyebrow" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>{t('hero.eyebrow')}</motion.p>
            <motion.h1 initial={{ opacity: 0, y: 22, filter: 'blur(3px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} transition={{ delay: 0.25, duration: 0.8 }}>{t('hero.title')}<motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6, duration: 0.8 }}>MEMORA</motion.span></motion.h1>
            <motion.p className="hero-tagline" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.55 }}>{t('hero.tagline')}</motion.p>
            <motion.div className="hero-actions" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }}>
              <a className="button" href="#explore">{t('hero.explore')}</a>
              <a className="button button--ghost" href="#reservation">{t('hero.reserve')}</a>
            </motion.div>
          </div>
          <motion.div className="hero-poster" style={{ x: posterX, y: posterY }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} whileHover={{ scale: 1.015 }} transition={{ duration: 1, delay: 0.2 }}>
            <span className="poster-code">RE:CALL // 09 SIGNALS</span>
            <img src={asset('images/group-poster.png')} alt="MEMORA nine-member group poster" />
          </motion.div>
          <a className="scroll-cue" href="#about">{t('hero.scroll')}<span /></a>
        </section>

        <section className="memory-portal section-shell" aria-label={t('nav.explore')}>
          <div className="portal-heading"><span>MEMORA / MEMORY ROUTE</span><span aria-hidden="true">✦ &nbsp; ✧ &nbsp; ✦</span></div>
          <div className="portal-cards">
            {(['about', 'explore', 'memora', 'promotion', 'reservation'] as const).map((item, index) => (
              <a className="portal-card" href={`#${item}`} key={item}>
                <span className="portal-index">0{index + 1} / MEMORA</span>
                <span className="portal-star" aria-hidden="true">✧</span>
                <strong>{t(`nav.${item}`)}</strong>
                <span className="portal-bottom" aria-hidden="true">✦</span>
              </a>
            ))}
          </div>
        </section>

        <section id="about" className="about section-pad">
          <div className="section-shell about-grid">
            <motion.div {...headingReveal}>
              <motion.p className="eyebrow" variants={headingLine}>{t('about.eyebrow')}</motion.p>
              <motion.h2 className="section-title" variants={headingLine}>{t('about.title')}</motion.h2>
              <motion.p className="lead-copy" variants={headingLine}>{t('about.body')}</motion.p>
              <motion.p className="editable-note" variants={headingLine}>{t('about.note')}</motion.p>
            </motion.div>
            <motion.div className="about-visual" {...reveal} onPointerMove={imageParallax} onPointerLeave={resetImageParallax}>
              <img src={asset('images/about-visual.png')} alt="The Egg" />
              <span className="image-registration" aria-hidden="true" />
              <span>THE EGG / MEMORY SITE</span>
            </motion.div>
            <div className="about-cards">
              {[1,2,3].map((item) => (
                <motion.article key={item} {...reveal}>
                  <span>0{item}</span><h3>{t(`about.item${item}`)}</h3><p>{t(`about.item${item}copy`)}</p>
                </motion.article>
              ))}
            </div>
          </div>
        </section>

        <section id="explore" className="explore section-pad">
          <div className="section-shell">
            <motion.div className="section-heading" {...headingReveal}>
              <motion.p className="eyebrow" variants={headingLine}>{t('explore.eyebrow')}</motion.p>
              <motion.h2 className="section-title" variants={headingLine}>{t('explore.title')}</motion.h2>
              <motion.p className="lead-copy" variants={headingLine}>{t('explore.intro')}</motion.p>
            </motion.div>
            <div className="floor-list">
              {[1,2,3,4,5].map((floor) => (
                <div key={floor}>
                  <FloorStory floor={floor} />
                  {floor === 1 && (
                    <motion.div className="tour-video" {...reveal}>
                      <div><p className="eyebrow">16:9 / GUIDED ROUTE</p><h3>{t('explore.tourTitle')}</h3><p>{t('explore.tourBody')}</p></div>
                      <VideoPanel src={asset('videos/floor-1-tour.mp4')} poster={asset('images/group-poster.png')} title={t('explore.tourTitle')} ratio="landscape" missingMessage={t('explore.tourMissing')} />
                    </motion.div>
                  )}
                  {floor === 5 && (
                    <motion.div className="tour-video" {...reveal}>
                      <div><p className="eyebrow">16:9 / GUIDED ROUTE</p><h3>{t('explore.floor5TourTitle')}</h3><p>{t('explore.floor5TourBody')}</p></div>
                      <VideoPanel src={asset('videos/floor-5-tour.mp4')} poster={asset('images/floor-5.png')} title={t('explore.floor5TourTitle')} ratio="landscape" missingMessage={t('explore.floor5TourMissing')} />
                    </motion.div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="memora" className="memora section-pad">
          <div className="section-shell">
            <motion.div className="section-heading" {...headingReveal}>
              <motion.p className="eyebrow" variants={headingLine}>{t('members.eyebrow')}</motion.p>
              <motion.h2 className="section-title" variants={headingLine}>{t('members.title')}</motion.h2>
              <motion.p className="lead-copy" variants={headingLine}>{t('members.intro')}</motion.p>
            </motion.div>
            <div className="member-stage">
              {members.map((member, index) => (
                <motion.button
                  key={member.id}
                  className="member-card"
                  type="button"
                  onClick={() => setSelectedMember(member)}
                  aria-label={t('members.open', { name: member.name })}
                  style={{ '--member-accent': member.accent } as React.CSSProperties}
                  initial={{ opacity: 0, y: 35 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.055, duration: 0.5 }}
                >
                  <motion.span className="member-star" aria-hidden="true" initial={{ opacity: .12 }} whileInView={{ opacity: .7 }} viewport={{ once: true, amount: .2 }} transition={{ delay: index * .13, duration: .8 }} />
                  <img src={asset(member.image)} alt="" />
                  <strong>{member.name}</strong>
                </motion.button>
              ))}
            </div>
          </div>
        </section>

        <section id="promotion" className="promotion section-pad">
          <div className="section-shell">
            <motion.div className="promotion-heading" {...headingReveal}>
              <motion.p className="eyebrow" variants={headingLine}>{t('promotion.eyebrow')}</motion.p>
              <motion.h2 className="section-title" variants={headingLine}>{t('promotion.title')}</motion.h2>
              <motion.p className="lead-copy" variants={headingLine}>{t('promotion.intro')}</motion.p>
            </motion.div>
            <div className="promo-grid">
              <motion.div {...reveal}><VideoPanel src={asset('videos/idol-promo-01.mp4')} poster={asset('images/group-poster.png')} title={t('promotion.film1')} ratio="portrait" missingMessage={t('promotion.missing')} /></motion.div>
              <motion.div {...reveal}><VideoPanel src={asset('videos/idol-promo-02.mp4')} poster={asset('images/group-poster.png')} title={t('promotion.film2')} ratio="portrait" missingMessage={t('promotion.missing')} /></motion.div>
            </div>
          </div>
        </section>

        <Reservation />
      </main>

      <footer><div className="section-shell"><strong>{t('footer.copy')}</strong><span>{t('footer.notice')}</span></div></footer>
      <MemberModal member={selectedMember} onClose={closeMember} asset={asset} />
    </div></MotionConfig>
  )
}

export default App
