import { useEffect, useMemo, useRef, type CSSProperties } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { NsLogo, ProductCard } from '../components/layout';
import { HeroPhoto, Icon, Img, Reveal, ZoneDivider } from '../components/ui';
import { brands, type BrandCode } from '../content/brands';
import { bandFor, isLightBand } from '../content/images';
import { bestsellerOrder, bestsellersPage, inSubcategory, shopAllPage, storeCategories, typeLabel, type StoreCategory, type Subcategory } from '../content/store';
import type { CatalogueItem } from '../lib/api';
import { trackViewItemList } from '../lib/analytics';
import { bestsellers, inStoreCategory, itemContent, newFlagMeaningful, oneCardPerProduct, paths } from '../lib/brand';
import { breadcrumbLd, snippet, useSeo } from '../lib/seo';
import { useCatalogue } from '../state/store';
import { HAS_CONTACT } from '../content/site';

const SORTS = { featured: 'Recommended', 'price-asc': 'Price: low to high', 'price-desc': 'Price: high to low', name: 'Name A–Z', new: 'Newest' } as const;
type Sort = keyof typeof SORTS;

// Filter buckets (§6). A product matches when any of its pack sizes does.
const PRICES = [
  { key: 'u150', label: 'Under ₹150', test: (p: number) => p < 150 },
  { key: '150-300', label: '₹150 – ₹300', test: (p: number) => p >= 150 && p < 300 },
  { key: '300-500', label: '₹300 – ₹500', test: (p: number) => p >= 300 && p < 500 },
  { key: 'o500', label: '₹500 and above', test: (p: number) => p >= 500 },
];
const SIZES = [
  { key: 's', label: 'Up to 100 g', test: (g: number) => g <= 100 },
  { key: 'm', label: '101 – 250 g', test: (g: number) => g > 100 && g <= 250 },
  { key: 'l', label: '251 – 500 g', test: (g: number) => g > 250 && g <= 500 },
  { key: 'xl', label: '1 kg and above', test: (g: number) => g >= 1000 },
];
const DIETS: Record<string, string> = { veg: 'Vegetarian', vegan: 'Vegan', egg: 'Contains egg', non_veg: 'Non-vegetarian' };

type Mode = 'all' | 'category' | 'bestsellers';

/** Shop All, a store category, or Bestsellers: filters, sorting, product grid with Quick Add, and related categories. */
export default function Listing({ mode, category }: { mode: Mode; category?: StoreCategory }) {
  const { items, status, statusOf } = useCatalogue();
  const [params, setParams] = useSearchParams();
  const get = (k: string) => params.get(k) ?? '';
  const set = (k: string, v: string) => {
    const next = new URLSearchParams(params);
    if (v) next.set(k, v); else next.delete(k);
    setParams(next, { replace: true });
  };
  const sortParam = get('sort') as Sort;
  const sort: Sort = sortParam in SORTS ? sortParam : 'featured';

  const head = mode === 'category' && category
    ? { title: category.heading ?? category.title, intro: category.intro, image: category.image, path: paths.category(category) }
    : mode === 'bestsellers'
      ? { title: bestsellersPage.title, intro: bestsellersPage.intro, image: bestsellersPage.image, path: paths.bestsellers() }
      : { title: shopAllPage.title, intro: shopAllPage.intro, image: undefined as string | undefined, path: paths.shop() };

  useSeo({
    title: `${head.title} · Torte Living`,
    description: snippet(head.intro),
    image: head.image,
    jsonLd: breadcrumbLd([{ name: 'Home', path: '/' }, { name: head.title, path: head.path }]),
  });

  // The products in this listing (every pack), before filters.
  const scope = useMemo(() => {
    if (mode === 'bestsellers') {
      const top = new Set(bestsellers(items, 50).map((i) => i.product));
      return items.filter((i) => top.has(i.product));
    }
    return mode === 'category' && category ? items.filter((i) => inStoreCategory(i, category)) : items;
  }, [items, mode, category]);

  const packsOf = useMemo(() => {
    const m = new Map<string, CatalogueItem[]>();
    for (const i of scope) m.set(i.product, [...(m.get(i.product) ?? []), i]);
    return m;
  }, [scope]);

  // Filter options with counts (only options that exist here).
  const productsWith = (pred: (packs: CatalogueItem[]) => boolean) => [...packsOf.values()].filter(pred).length;
  const types = [...new Set(scope.map((i) => typeLabel(i.category)))].sort();
  const brandCodes = [...new Set(scope.map((i) => i.brand_code))].filter((b) => b in brands).sort();
  const diets = [...new Set(scope.map((i) => i.details?.diet).filter(Boolean) as string[])];
  const priceOpts = PRICES.filter((p) => productsWith((ps) => ps.some((x) => p.test(x.price))));
  const sizeOpts = SIZES.filter((s) => productsWith((ps) => ps.some((x) => s.test(x.pack_grams))));

  const f = { type: get('type'), brand: get('brand'), price: get('price'), size: get('size'), diet: get('diet') };
  const activeCount = Object.values(f).filter(Boolean).length;
  const active = activeCount > 0;
  const hasFilters = [types.length > 1 || f.type, brandCodes.length > 1 || f.brand, priceOpts.length > 1 || f.price, sizeOpts.length > 1 || f.size, diets.length > 1 || f.diet].some(Boolean);
  const sheetRef = useRef<HTMLDialogElement>(null);
  const openSheet = () => sheetRef.current?.showModal();
  const closeSheet = () => sheetRef.current?.close();
  const clearFilters = () => setParams(params.get('sort') ? { sort: params.get('sort')! } : {}, { replace: true });

  const shown = useMemo(() => {
    const price = PRICES.find((p) => p.key === f.price);
    const size = SIZES.find((s) => s.key === f.size);
    const keep = [...packsOf.entries()].filter(([, ps]) => {
      const i = ps[0];
      if (f.type && typeLabel(i.category) !== f.type) return false;
      if (f.brand && i.brand_code !== f.brand) return false;
      if (f.diet && i.details?.diet !== f.diet) return false;
      if (price && !ps.some((x) => price.test(x.price))) return false;
      if (size && !ps.some((x) => size.test(x.pack_grams))) return false;
      return true;
    }).flatMap(([, ps]) => ps);
    const cards = oneCardPerProduct(keep);
    // Bestsellers keep Torte Living's curated order exactly (content/store.ts bestsellerOrder).
    const curated = (i: CatalogueItem) => (mode === 'bestsellers' ? bestsellerOrder.indexOf(i.product) : -1);
    const rankOf = (i: CatalogueItem) => (curated(i) >= 0 ? curated(i) : i.bestseller_rank ?? (itemContent(i).featured ? 1000 : 2000));
    const sold = (i: CatalogueItem) => (mode === 'bestsellers' && sort === 'featured' ? 0 : statusOf(i) === 'available' ? 0 : 1);
    return cards.sort((a, b) => sold(a) - sold(b) || (
      sort === 'price-asc' ? a.price - b.price
      : sort === 'price-desc' ? b.price - a.price
      : sort === 'name' ? a.product.localeCompare(b.product)
      : sort === 'new' && newFlagMeaningful(items) ? Number(Boolean(b.is_new)) - Number(Boolean(a.is_new)) || a.product.localeCompare(b.product)
      : rankOf(a) - rankOf(b) || (a.category ?? '').localeCompare(b.category ?? '') || a.product.localeCompare(b.product)));
  }, [packsOf, f.type, f.brand, f.price, f.size, f.diet, sort, statusOf]);

  useEffect(() => {
    if (status === 'ready' && shown.length) trackViewItemList(head.title, shown);
  }, [status, head.title, shown.length]); // eslint-disable-line react-hooks/exhaustive-deps

  // Sub-sections (e.g. NutriSampoorn's atta blends, flours, dosa mixes), in the listed order, when no filter or sort is on.
  const groups = useMemo(() => {
    if (!category?.sections || active || sort !== 'featured') return null;
    const used = new Set<string>();
    const out = category.sections.map((s) => {
      const list = subcategoryItems(shown, s);
      list.forEach((i) => used.add(i.product));
      return { ...s, list, page: true };
    });
    const rest = shown.filter((i) => !used.has(i.product));
    if (rest.length) out.push({ id: 'more', title: 'More from the range', text: '', image: '', description: '', list: rest, page: false });
    return out.filter((g) => g.list.length);
  }, [category, active, sort, shown]);

  // Bring a #section link from the home page into view once the products are in.
  useEffect(() => {
    if (!groups?.length || !window.location.hash) return;
    document.getElementById(window.location.hash.slice(1))?.scrollIntoView({ block: 'start' });
  }, [groups?.length]);

  // Keep dialog state tidy across viewport resize, reset returnValue on close, and polyfill light-dismiss where closedby="any" is unsupported.
  useEffect(() => {
    const d = sheetRef.current;
    if (!d) return;
    const onClose = () => { d.returnValue = ''; };
    d.addEventListener('close', onClose);
    const mq = window.matchMedia('(min-width: 760px)');
    const onMq = () => { if (mq.matches && d.open) d.close(); };
    mq.addEventListener('change', onMq);

    let onDown: ((e: PointerEvent) => void) | undefined;
    let onUp: ((e: PointerEvent) => void) | undefined;
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      let pressedOutside = false;
      const outside = (e: PointerEvent) => {
        if (e.target !== d) return false;
        const r = d.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      onDown = (e) => { pressedOutside = outside(e); };
      onUp = (e) => { if (pressedOutside && outside(e)) d.close(); };
      d.addEventListener('pointerdown', onDown);
      d.addEventListener('pointerup', onUp);
    }
    return () => {
      d.removeEventListener('close', onClose);
      mq.removeEventListener('change', onMq);
      if (onDown) d.removeEventListener('pointerdown', onDown);
      if (onUp) d.removeEventListener('pointerup', onUp);
    };
  }, []);

  const others = storeCategories.filter((c) => c.slug !== category?.slug);
  const select = (key: keyof typeof f, label: string, options: { value: string; label: string }[]) => options.length > 1 || f[key] ? (
    <label className="filter">
      <span className="filter__label">{label}</span>
      <select value={f[key]} onChange={(e) => set(key, e.target.value)}>
        <option value="">All</option>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </label>
  ) : null;
  const filterControls = (
    <>
      {select('type', 'Type', types.map((t) => ({ value: t, label: t })))}
      {select('brand', 'Brand', brandCodes.map((b) => ({ value: b, label: brands[b as BrandCode].name })))}
      {select('price', 'Price', priceOpts.map((p) => ({ value: p.key, label: p.label })))}
      {select('size', 'Pack size', sizeOpts.map((s) => ({ value: s.key, label: s.label })))}
      {diets.length > 0 && select('diet', 'Diet', diets.map((d) => ({ value: d, label: DIETS[d] ?? d })))}
    </>
  );
  const sortControl = (
    <label className="filter filter--sort">
      <span className="filter__label">Sort</span>
      <select value={sort} onChange={(e) => set('sort', e.target.value === 'featured' ? '' : e.target.value)}>
        {Object.entries(SORTS).filter(([k]) => k !== 'new' || newFlagMeaningful(items) || sort === 'new').map(([k, l]) => <option key={k} value={k}>{l}</option>)}
      </select>
    </label>
  );

  const nsLogoTitle = mode === 'category' && category?.slug === 'nutrisampoorn';
  return (
    <div className="shop">
      <header className={`coll-head wrap ${head.image ? 'coll-head--media' : ''} ${mode === 'category' && category ? `coll-head--${category.slug}` : ''} ${head.image && isLightBand((mode === 'category' && category?.band) || bandFor(head.image)) ? 'coll-head--light' : ''}`}
        style={head.image ? ({ '--band': (mode === 'category' && category?.band) || bandFor(head.image) } as CSSProperties) : undefined}>
        <div className="coll-head__text">
          <nav className="crumbs crumbs--inline" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            {mode !== 'all' && <><span aria-hidden="true">/</span><Link to={paths.shop()}>Shop all</Link></>}
          </nav>
          {mode === 'category' && category?.eyebrow && <p className="eyebrow">{category.eyebrow}</p>}
          {/* NutriSampoorn shows its logo as the heading (white-text version for the teal band); the logo carries its own
              tagline, so the separate tagline line is left out there (client, 2026-12-21). */}
          {nsLogoTitle
            ? <h1 className="coll-head__logo-title"><NsLogo onDark height={110} className="coll-head__logo" /></h1>
            : <h1 className="display display--lg">{head.title}</h1>}
          {mode === 'category' && category?.tagline && !nsLogoTitle && <p className="coll-head__tagline">{category.tagline}</p>}
          <p className="lede">{head.intro}</p>
          {groups && groups.some((g) => g.page) && (
            <nav className="coll-head__jump" aria-label="In this collection">
              {groups.map((g) => g.page && category ? <Link key={g.id} to={paths.subcategory(category, g)}>{g.title}</Link> : null)}
            </nav>
          )}
        </div>
        {head.image && <div className="coll-head__media"><Img id={head.image} eager sizes="(min-width: 900px) 40vw, 100vw" /></div>}
      </header>

      <div className="filters wrap" role="region" aria-label="Filter and sort">
        <div className="filters__mobile-bar">
          {hasFilters ? (
            <button type="button" className="filters__trigger" onClick={openSheet}>
              <Icon name="filter" size={16} />
              <span>Filters</span>
              {activeCount > 0 && <span className="filters__badge">{activeCount}</span>}
            </button>
          ) : <span />}
          {sortControl}
        </div>
        <div className="filters__row">
          {filterControls}
          {sortControl}
          {active && (
            <button type="button" className="linkbtn filters__clear" onClick={clearFilters}>
              Clear filters
            </button>
          )}
        </div>
      </div>

      <dialog ref={sheetRef} className="filter-sheet" aria-labelledby="filter-sheet-title" {...({ closedby: 'any' } as any)}>
        <div className="filter-sheet__head">
          <h1 id="filter-sheet-title" className="filter-sheet__title">Filters</h1>
          <button type="button" className="icon-btn" onClick={closeSheet} aria-label="Close filters">
            <Icon name="close" />
          </button>
        </div>
        <div className="filter-sheet__body">
          {filterControls}
        </div>
        <div className="filter-sheet__foot">
          {active && <button type="button" className="btn btn--line" onClick={clearFilters}>Clear all</button>}
          <button type="button" className="btn btn--terracotta" onClick={closeSheet} autoFocus>
            Show {shown.length} {shown.length === 1 ? 'product' : 'products'}
          </button>
        </div>
      </dialog>

      <section className="wrap shop__results" aria-live="polite" aria-label={head.title}>
        {status === 'loading' && <GridSkeleton n={4} />}
        {status === 'error' && <CatalogueStatus />}
        {status === 'ready' && (shown.length ? (
          <>
            <p className="shop__count">{shown.length} {shown.length === 1 ? 'product' : 'products'}</p>
            {groups ? groups.map((g, gi) => (
              <section key={g.id} id={g.id} className="shop__group" aria-labelledby={`${g.id}-h`}>
                <header className="shop__group-head">
                  <h2 id={`${g.id}-h`} className="display display--sm">{g.page && category ? <Link to={paths.subcategory(category, g)}>{g.title}</Link> : g.title}</h2>
                  {'tagline' in g && g.tagline && <p className="shop__group-tagline">{g.tagline}</p>}
                  {g.text && <p>{g.text}</p>}
                  {g.page && category && <Link to={paths.subcategory(category, g)} className="arrow-link shop__group-more">See all {g.title} <Icon name="arrow" size={16} /></Link>}
                </header>
                <div className="grid">
                  {g.list.map((i, n) => <Reveal key={i.code} delay={(n % 4) * 60}><ProductCard code={i.code} priority={gi === 0 && n < 2} /></Reveal>)}
                </div>
              </section>
            )) : (
              <div className="grid">
                {shown.map((i, n) => <Reveal key={i.code} delay={(n % 4) * 60}><ProductCard code={i.code} priority={n < 2} /></Reveal>)}
              </div>
            )}
          </>
        ) : !active && category?.gallery?.length ? (
          <div className="shop__gallery">
            <p className="shop__gallery-note">{category.empty}</p>
            <ul className="hamper-gallery">
              {category.gallery.map((id, n) => (
                <li key={id}><Reveal delay={(n % 3) * 60}><Img id={id} sizes="(min-width: 900px) 33vw, (min-width: 600px) 50vw, 100vw" /></Reveal></li>
              ))}
            </ul>
            <Link to={paths.shop()} className="btn btn--line">Shop all</Link>
          </div>
        ) : (
          <div className="soon">
            <p className="eyebrow">{active ? 'No matches' : 'Coming soon'}</p>
            <p className="soon__text">{active ? 'Nothing matches those filters. Try removing one.' : category?.empty ?? 'New products are on their way.'}</p>
            <div className="soon__cta">
              {active
                ? <button type="button" className="btn btn--line" onClick={() => setParams({}, { replace: true })}>Clear filters</button>
                : <Link to={paths.shop()} className="btn btn--line">Shop all</Link>}
              {HAS_CONTACT && <Link to="/contact" className="arrow-link">Write to us <Icon name="arrow" size={18} /></Link>}
            </div>
          </div>
        ))}
      </section>

      <ZoneDivider />

      <section className="wrap section section--tight related-cats" aria-labelledby="more-h">
        <h2 id="more-h" className="display display--sm">{mode === 'category' ? 'Explore more' : 'Shop by craving'}</h2>
        <ul className="related-cats__list">
          {(mode === 'category' ? others : storeCategories).map((c) => (
            <li key={c.slug}>
              <Link to={paths.category(c)} className="related-cat">
                <span className="related-cat__img"><Img id={c.image} sizes="120px" alt="" /></span>
                <span><strong>{c.title}</strong><small>{c.craving}</small></span>
                <Icon name="arrow" size={18} />
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

/** A subcategory's products, one card each: in its listed order when it names products, else by name. */
function subcategoryItems<T extends CatalogueItem>(cards: T[], sub: Subcategory): T[] {
  const list = cards.filter((i) => inSubcategory(i, sub));
  return sub.products ? [...list].sort((a, b) => sub.products!.indexOf(a.product) - sub.products!.indexOf(b.product)) : [...list].sort((a, b) => a.product.localeCompare(b.product));
}

/**
 * A subcategory's own page (e.g. /nutrisampoorn/single-grain-flours): a full-width hero photo with
 * the heading in a frosted box (as on the home page), a breadcrumb, then its products.
 */
export function SubcategoryPage({ category, sub }: { category: StoreCategory; sub: Subcategory }) {
  const { items, status } = useCatalogue();
  const cards = useMemo(() => subcategoryItems(oneCardPerProduct(items), sub), [items, sub]);
  const path = paths.subcategory(category, sub);
  useSeo({
    title: `${sub.title} · ${category.title} · Torte Living`,
    description: snippet(sub.description),
    image: sub.image,
    jsonLd: breadcrumbLd([{ name: 'Home', path: '/' }, { name: category.title, path: paths.category(category) }, { name: sub.title, path }]),
  });
  useEffect(() => {
    if (status === 'ready' && cards.length) trackViewItemList(sub.title, cards);
  }, [status, sub.title, cards.length]); // eslint-disable-line react-hooks/exhaustive-deps
  const siblings = (category.sections ?? []).filter((s) => s.id !== sub.id);
  return (
    <div className="shop">
      <section className={`home-hero home-hero--sub home-hero--${category.slug}`} aria-labelledby="sub-h" style={{ '--band': category.band && sub.image === category.image ? category.band : bandFor(sub.image) } as CSSProperties}>
        <HeroPhoto id={sub.image} className="home-hero__img" />
        <div className="wrap home-hero__inner">
          <div className="home-hero__box hero__in">
            <nav className="crumbs crumbs--inline" aria-label="Breadcrumb">
              <Link to="/">Home</Link><span aria-hidden="true">/</span>
              <Link to={paths.category(category)}>{category.title}</Link><span aria-hidden="true">/</span>
              <span aria-current="page">{sub.title}</span>
            </nav>
            <h1 id="sub-h" className="display home-hero__title">{sub.title}</h1>
            {sub.tagline && <p className="home-hero__tagline">{sub.tagline}</p>}
            <p className="home-hero__text">{sub.text}</p>
          </div>
        </div>
      </section>
      <section className="wrap shop__results" aria-label={sub.title}>
        {status === 'loading' && <GridSkeleton n={4} />}
        {status === 'error' && <CatalogueStatus />}
        {status === 'ready' && (cards.length ? (
          <>
            <p className="shop__count">{cards.length} {cards.length === 1 ? 'product' : 'products'}</p>
            <div className="grid">
              {cards.map((i, n) => <Reveal key={i.code} delay={(n % 4) * 60}><ProductCard code={i.code} priority={n < 2} /></Reveal>)}
            </div>
          </>
        ) : (
          <div className="soon"><p className="soon__text">{category.empty}</p><Link to={paths.category(category)} className="btn btn--line">See all {category.title}</Link></div>
        ))}
      </section>
      {sub.closing && (
        <section className="wrap sub-closing" aria-labelledby="sub-closing-h">
          <Reveal className="sub-closing__inner">
            <h2 id="sub-closing-h" className="display display--md">{sub.closing.title}</h2>
            <p>{sub.closing.text}</p>
          </Reveal>
        </section>
      )}
      <ZoneDivider />
      <section className="wrap section section--tight related-cats" aria-labelledby="sub-more-h">
        <h2 id="sub-more-h" className="display display--sm">More from {category.title}</h2>
        <ul className="related-cats__list">
          {[...siblings.map((s) => ({ key: s.id, to: paths.subcategory(category, s), image: s.image, title: s.title, small: category.title })),
            { key: 'all', to: paths.category(category), image: category.image, title: `All ${category.title}`, small: category.craving }].map((l) => (
            <li key={l.key}>
              <Link to={l.to} className="related-cat">
                <span className="related-cat__img"><Img id={l.image} sizes="120px" alt="" /></span>
                <span><strong>{l.title}</strong><small>{l.small}</small></span>
                <Icon name="arrow" size={18} />
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

export function GridSkeleton({ n }: { n: number }) {
  return (
    <div className="grid" aria-hidden="true">
      {Array.from({ length: n }, (_, i) => (
        <div key={i} className="card card--skeleton"><div className="sk sk--media" /><div className="sk sk--line" /><div className="sk sk--line sk--short" /></div>
      ))}
    </div>
  );
}

export function CatalogueStatus() {
  const { error, reload } = useCatalogue();
  return (
    <div className="empty" role="alert">
      <p className="display display--sm">The shop is taking a moment.</p>
      <p>{error ?? 'Please try again.'}</p>
      <button className="btn btn--line" onClick={reload}>Try again</button>
    </div>
  );
}
