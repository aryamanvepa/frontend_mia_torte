import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ProductCard } from '../components/layout';
import { Icon, Img, Reveal, ZoneDivider } from '../components/ui';
import { bandFor } from '../content/images';
import { storeCategories, storeHome } from '../content/store';
import { publishedTestimonials, sampleTestimonials } from '../content/testimonials';
import { social } from '../content/site';

// Real testimonials win; the design playground alone falls back to clearly marked samples.
const shownTestimonials = publishedTestimonials.length ? publishedTestimonials : sampleTestimonials;
import { bestsellers, paths } from '../lib/brand';
import { organisationLd, snippet, useSeo } from '../lib/seo';
import { useCatalogue } from '../state/store';
import { CatalogueStatus, GridSkeleton } from './Shop';

const lines = (t: string) => t.split('\n').map((l, i) => <span key={i} className="hero__line">{l}</span>);

/**
 * The store's home page (2026-11-28): a bright full-width hero, the four collections (each with
 * "Shop now"), the curated bestsellers in a scrolling row, then customer testimonials (only once
 * real, permitted ones exist: content/testimonials.ts). Nothing else, then the footer.
 */
export function StoreHome() {
  const { items, status } = useCatalogue();
  useSeo({
    title: 'Torte Living · Cookies, better snacks and everyday staples',
    description: snippet(`${storeHome.heroTitle.replace('\n', ' ')} ${storeHome.heroText}`),
    // No image: shares use the brand card (La Mia Torte logo + Torte Living), see SHARE_CARD in lib/seo.
    jsonLd: organisationLd,
  });
  const best = useMemo(() => bestsellers(items, 10), [items]);

  return (
    <>
      {/* 1 · Hero: a collage of the whole range at a glance (client call, 2026-12-17), with floating ivory type */}
      <section className="home-hero home-hero--main" aria-labelledby="home-hero-h" style={{ '--band': bandFor('home-hero-cookies') } as CSSProperties}>
        <div className="hero-photo home-hero__img home-collage">
          {storeHome.heroCollage.map((id, n) => (
            <Img key={id} id={id} eager={n < 2} sizes="(min-width: 900px) 25vw, 50vw" className="home-collage__img" />
          ))}
        </div>
        <div className="wrap home-hero__inner">
          <div className="home-hero__box hero__in">
            <h1 id="home-hero-h" className="display home-hero__title">{lines(storeHome.heroTitle)}</h1>
            <p className="home-hero__text">{storeHome.heroText}</p>
            <div className="hero__cta">
              <Link to={paths.shop()} className="btn btn--terracotta">Shop now</Link>
              <Link to={paths.bestsellers()} className="btn btn--line">Bestsellers</Link>
            </div>
          </div>
        </div>
      </section>

      {/* 2 · Collections ("Shop by craving"), straight after the hero on light background */}
      <section className="section section--tight wrap home-cravings" aria-labelledby="collections-h">
        <Reveal className="section__head"><h2 id="collections-h" className="display display--md">{storeHome.cravingTitle}</h2></Reveal>
        <ul className="cats cats--4 cats--cta">
          {storeCategories.map((c, n) => (
            <Reveal as="li" key={c.slug} delay={n * 70} className="cat">
              <Link to={paths.category(c)} className="cat__link">
                <Img id={c.image} sizes="(min-width: 900px) 24vw, 50vw" className="cat__img" />
                <span className="cat__body">
                  <span className="cat__brand">{c.title}</span>
                  <span className="cat__name">{c.craving}</span>
                  <span className="btn btn--terracotta btn--sm cat__cta" aria-hidden="true">Shop now</span>
                </span>
              </Link>
            </Reveal>
          ))}
        </ul>
      </section>

      <ZoneDivider className="zone-divider--above-band" />

      {/* 3 · Bestsellers, on the dark footer-toned band */}
      <section className="section section--tight home-bestsellers" aria-labelledby="best-h">
        <div className="wrap">
          <Reveal className="section__head">
            <h2 id="best-h" className="display display--md">{storeHome.bestsellersTitle}</h2>
            <Link to={paths.bestsellers()} className="arrow-link">See all bestsellers <Icon name="arrow" size={18} /></Link>
          </Reveal>
          {status === 'loading' ? (
            <GridSkeleton n={4} />
          ) : status === 'error' ? (
            <CatalogueStatus />
          ) : (
            <AutoCarousel
              items={best}
              label="Bestsellers"
              intervalMs={2000}
              glideMs={750}
              pauseOnHover={true}
              maxWrapClones={4}
              keyOf={(i) => i.code}
              renderItem={(i, n, isClone) => <ProductCard code={i.code} priority={!isClone && n < 4} />}
            />
          )}
        </div>
      </section>

      <ZoneDivider className="zone-divider--below-band" />

      {/* 4 · Testimonials ("Love at First Bite"): continuously drifting vertical cards + compact invitation below */}
      <section className="section section--tight wrap testimonials home-testimonials" aria-labelledby="testimonials-h">
        <Reveal className="section__head"><h2 id="testimonials-h" className="display display--md">Love at First Bite</h2></Reveal>
        {shownTestimonials.length > 0 && (
          <div className="testimonials__viewport" role="region" aria-roledescription="carousel" aria-label="Love at First Bite">
            <div className="testimonials__track">
              {[false, true].map((isClone) => (
                <ul key={isClone ? 'loop' : 'main'} className="testimonials__set" aria-hidden={isClone || undefined}>
                  {shownTestimonials.map((t) => (
                    <li key={`${isClone ? 'dup-' : ''}${t.firstName}-${t.date}-${t.product}`}>
                      <article className={`testimonial ${t.sample ? 'testimonial--sample' : ''}`}>
                        {t.sample && <span className="testimonial__sample">Sample</span>}
                        <blockquote><p>“{t.quote}”</p></blockquote>
                        <p className="testimonial__by">{t.firstName}, {t.city}</p>
                        <p className="testimonial__meta">{t.product} · {t.source}</p>
                      </article>
                    </li>
                  ))}
                </ul>
              ))}
            </div>
          </div>
        )}
        <div className="testimonials__invite">
          <p className="testimonials__invite-h">Every Bite Has a Story. What's Yours?</p>
          <div className="testimonials__invite-btns">
            <a href={social.whatsapp} target="_blank" rel="noopener noreferrer" className="btn btn--terracotta" aria-label="Share your story on WhatsApp (opens in a new tab)"><Icon name="whatsapp" size={18} /> WhatsApp</a>
            <a href={social.instagramMT} target="_blank" rel="noopener noreferrer" className="btn btn--line" aria-label="La Mia Torte on Instagram (opens in a new tab)"><Icon name="instagram" size={18} /> La Mia Torte</a>
            <a href={social.instagramNS} target="_blank" rel="noopener noreferrer" className="btn btn--line" aria-label="NutriSampoorn on Instagram (opens in a new tab)"><Icon name="instagram" size={18} /> NutriSampoorn</a>
          </div>
        </div>
      </section>
    </>
  );
}

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/** A horizontal row of cards that auto-glides smoothly in a loop on auto-scroll and stays finite when scrolled manually. */
function AutoCarousel<T>({
  items,
  label,
  intervalMs,
  glideMs,
  pauseOnHover,
  maxWrapClones,
  railClassName = '',
  keyOf,
  renderItem,
}: {
  items: T[];
  label: string;
  intervalMs: number;
  glideMs: number;
  pauseOnHover: boolean;
  maxWrapClones: number;
  railClassName?: string;
  keyOf: (item: T) => string;
  renderItem: (item: T, index: number, isClone: boolean) => ReactNode;
}) {
  const ref = useRef<HTMLUListElement>(null);
  const rafRef = useRef<number | null>(null);
  const touchTimerRef = useRef<number | null>(null);

  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [touching, setTouching] = useState(false);
  const [loopTail, setLoopTail] = useState(false);
  const [edge, setEdge] = useState({ start: true, end: false });
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
  const [pageHidden, setPageHidden] = useState(() =>
    typeof document !== 'undefined' ? document.hidden : false
  );

  const wrapCount = items.length >= 2 ? Math.min(maxWrapClones, items.length) : 0;
  const interacting = (pauseOnHover && (hovered || focused)) || touching;
  const autoActive = !interacting && !reducedMotion && !pageHidden && items.length >= 2;

  const measure = () => {
    const el = ref.current;
    if (!el || el.children.length < 2 || items.length < 2) return null;
    const first = el.children[0] as HTMLElement;
    const second = el.children[1] as HTMLElement;
    const step = second.getBoundingClientRect().left - first.getBoundingClientRect().left;
    if (step <= 0) return null;

    const firstLeft = first.getBoundingClientRect().left;
    const lastReal = el.children[items.length - 1] as HTMLElement;
    const cs = getComputedStyle(el);
    const padX = (parseFloat(cs.paddingLeft) || 0) + (parseFloat(cs.paddingRight) || 0);
    const finiteWidth = (lastReal.getBoundingClientRect().right - firstLeft) + padX;
    const finiteMax = Math.max(0, finiteWidth - el.clientWidth);

    const wrapClone = el.children[items.length] as HTMLElement | undefined;
    const wrapOffset = wrapClone ? wrapClone.getBoundingClientRect().left - firstLeft : 0;

    return { el, step, finiteMax, wrapOffset };
  };

  const stopGlide = () => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    ref.current?.classList.remove('rail--gliding');
  };

  const syncEdges = () => {
    const m = measure();
    if (!m) {
      const el = ref.current;
      if (!el) return;
      setEdge({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth > el.scrollWidth - 8 });
      return;
    }
    const { el, finiteMax } = m;
    setEdge({ start: el.scrollLeft < 8, end: el.scrollLeft >= finiteMax - 8 });
    // If customer is browsing manually inside the finite range, keep loop tail hidden so last item stays last
    if (interacting && loopTail && el.scrollLeft <= finiteMax + 4) {
      setLoopTail(false);
    }
  };

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onMq = () => setReducedMotion(mq.matches);
    const onVis = () => setPageHidden(document.hidden);
    mq.addEventListener('change', onMq);
    document.addEventListener('visibilitychange', onVis);
    return () => {
      mq.removeEventListener('change', onMq);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, []);

  useEffect(() => {
    syncEdges();
    window.addEventListener('resize', syncEdges);
    return () => window.removeEventListener('resize', syncEdges);
  }, [items.length, loopTail, interacting]);

  // Turn loop tail clones on only while auto-scroll is active (or while parked mid-wrap under cursor)
  useEffect(() => {
    if (autoActive) {
      setLoopTail(true);
    } else {
      stopGlide();
      const m = measure();
      if (!m || m.el.scrollLeft <= m.finiteMax + 4) {
        setLoopTail(false);
      }
    }
  }, [autoActive, items.length]);

  useEffect(() => {
    if (!autoActive || !loopTail) return;

    const timer = window.setInterval(() => {
      const m = measure();
      if (!m || m.finiteMax <= 4 || m.wrapOffset <= 0) return;
      const { el, step, wrapOffset } = m;

      stopGlide();
      el.classList.add('rail--gliding');

      // If already at/past wrap point, normalize cleanly to real start before gliding forward
      if (el.scrollLeft >= wrapOffset - 2) {
        el.scrollLeft -= wrapOffset;
      }

      const startLeft = el.scrollLeft;
      const firstLeft = (el.children[0] as HTMLElement).getBoundingClientRect().left;
      const nextIdx = Math.min(el.children.length - 1, Math.floor((startLeft + 4) / step) + 1);
      const nextChild = el.children[nextIdx] as HTMLElement;
      const targetLeft = Math.round(nextChild.getBoundingClientRect().left - firstLeft);
      const startTime = performance.now();

      const tick = (now: number) => {
        const progress = Math.min(1, (now - startTime) / glideMs);
        el.scrollLeft = startLeft + (targetLeft - startLeft) * easeInOut(progress);

        if (progress < 1) {
          rafRef.current = requestAnimationFrame(tick);
          return;
        }

        // Silent wrap reset once cloned head matches real head pixel-for-pixel
        if (el.scrollLeft >= wrapOffset - 2) {
          el.scrollLeft -= wrapOffset;
        }
        el.classList.remove('rail--gliding');
        rafRef.current = null;
        syncEdges();
      };

      rafRef.current = requestAnimationFrame(tick);
    }, intervalMs);

    return () => {
      window.clearInterval(timer);
      stopGlide();
    };
  }, [autoActive, loopTail, items.length, intervalMs, glideMs]);

  useEffect(() => () => {
    stopGlide();
    if (touchTimerRef.current !== null) window.clearTimeout(touchTimerRef.current);
  }, []);

  // Manual arrow navigation stays strictly bounded to 1..N without looping
  const pageManual = (dir: 1 | -1) => {
    stopGlide();
    const m = measure();
    const el = ref.current;
    if (!el) return;
    const distance = m ? m.step : el.clientWidth * 0.85;
    const maxTarget = m ? m.finiteMax : el.scrollWidth - el.clientWidth;
    const targetLeft = Math.max(0, Math.min(maxTarget, el.scrollLeft + dir * distance));
    el.scrollTo({ left: targetLeft, behavior: reducedMotion ? 'auto' : 'smooth' });
  };

  return (
    <div
      className="scrollrow"
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
      onMouseEnter={pauseOnHover ? () => { stopGlide(); setHovered(true); } : undefined}
      onMouseLeave={pauseOnHover ? () => setHovered(false) : undefined}
      onFocusCapture={pauseOnHover ? () => { stopGlide(); setFocused(true); } : undefined}
      onBlurCapture={pauseOnHover ? (e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocused(false);
      } : undefined}
      onTouchStart={() => {
        if (touchTimerRef.current !== null) window.clearTimeout(touchTimerRef.current);
        stopGlide();
        setTouching(true);
      }}
      onTouchEnd={() => {
        if (touchTimerRef.current !== null) window.clearTimeout(touchTimerRef.current);
        touchTimerRef.current = window.setTimeout(() => setTouching(false), 1200);
      }}
      onTouchCancel={() => setTouching(false)}
      onWheel={() => stopGlide()}
    >
      <button
        type="button"
        className="scrollrow__btn scrollrow__btn--prev"
        onClick={() => pageManual(-1)}
        disabled={edge.start}
        aria-label={`Previous ${label.toLowerCase()}`}
      >
        <Icon name="back" size={20} />
      </button>
      {/* Focusable so arrow keys scroll it; each card's links are reachable with Tab as usual. */}
      <ul ref={ref} className={`rail rail--scroll ${railClassName}`.trim()} aria-label={label} tabIndex={0} onScroll={syncEdges}>
        {items.map((i, n) => (
          <li key={keyOf(i)} role="group" aria-roledescription="slide" aria-label={`${n + 1} of ${items.length}`}>
            {renderItem(i, n, false)}
          </li>
        ))}
        {loopTail && items.slice(0, wrapCount).map((i, n) => (
          <li key={`wrap-${keyOf(i)}`} aria-hidden="true">
            {renderItem(i, n, true)}
          </li>
        ))}
      </ul>
      <button
        type="button"
        className="scrollrow__btn scrollrow__btn--next"
        onClick={() => pageManual(1)}
        disabled={edge.end}
        aria-label={`Next ${label.toLowerCase()}`}
      >
        <Icon name="arrow" size={20} />
      </button>
    </div>
  );
}
