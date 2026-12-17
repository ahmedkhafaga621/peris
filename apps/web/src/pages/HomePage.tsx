import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Link, useOutletContext } from "react-router-dom";
import { formatAed } from "@peris/shared";
import { MediaImg } from "@/components/MediaImg";
import { useCategories } from "@/hooks/useCategories";
import { useFabrics, type HouseFabric } from "@/hooks/useFabrics";
import { useProducts } from "@/hooks/useProducts";
import { useReviews } from "@/hooks/useReviews";
import { useHeroAlt } from "@/hooks/useHeroAlt";
import { useStoryAlt } from "@/hooks/useStoryAlt";
import { useSellers } from "@/hooks/useSellers";
import { usePieces } from "@/hooks/usePieces";
import { useCollect } from "@/hooks/useCollect";
import { useWays } from "@/hooks/useWays";
import { useAbode } from "@/hooks/useAbode";
import { useWhy } from "@/hooks/useWhy";
import { useFitting } from "@/hooks/useFitting";
import { usePrecision } from "@/hooks/usePrecision";
import { useCraftsmanship } from "@/hooks/useCraftsmanship";
import { useDetail } from "@/hooks/useDetail";
import { useHandpick } from "@/hooks/useHandpick";
import { usePremium } from "@/hooks/usePremium";
import { useTailoring } from "@/hooks/useTailoring";
import { useDebut } from "@/hooks/useDebut";
import { useHeading } from "@/hooks/useHeading";
import { useHero } from "@/hooks/useHero";
import { useIntro } from "@/hooks/useIntro";
import { useStory } from "@/hooks/useStory";
import { useExploreCta } from "@/hooks/useExploreCta";
import { useBeginCta } from "@/hooks/useBeginCta";
import { useViewEdit } from "@/hooks/useViewEdit";
import { useViewPiece } from "@/hooks/useViewPiece";
import { useReadStory } from "@/hooks/useReadStory";
import { useNotes } from "@/hooks/useNotes";
import { useList } from "@/hooks/useList";
import { useCorrespondence } from "@/hooks/useCorrespondence";
import { useEmailLabel } from "@/hooks/useEmailLabel";
import { useSubscribeButton } from "@/hooks/useSubscribeButton";
import { useListMessage } from "@/hooks/useListMessage";
import { useEmailError } from "@/hooks/useEmailError";
import { useSample } from "@/hooks/useSample";
import { useHem } from "@/hooks/useHem";
import { useSketch } from "@/hooks/useSketch";
import { useDay } from "@/hooks/useDay";
import { useTestimonials } from "@/hooks/useTestimonials";
import { useFittingRoom } from "@/hooks/useFittingRoom";
import { useReviewNote } from "@/hooks/useReviewNote";
import { useAddress } from "@/hooks/useAddress";
import { useHours } from "@/hooks/useHours";
import { useMaps } from "@/hooks/useMaps";
import { useWhatsApp } from "@/hooks/useWhatsApp";
import { usePhone } from "@/hooks/usePhone";
import { mapsEmbedSrc, whatsappHref } from "@/data/site";
import { subscribeToNotes } from "@/lib/newsletter";
import { useSeo } from "@/lib/seo";
import { pickLocalizedField, useLocale, useT } from "@/lib/locale";
import { ProductCard } from "@/components/ProductCard";
import { IconBag } from "@/components/Icons";
import type { Product } from "@/data/catalog";
import type { StoreOutletContext } from "@/layouts/StoreLayout";

const reasons = [
  { key: "tailoring" as const },
  { key: "fabrics" as const },
  { key: "craft" as const },
];

export function HomePage() {
  const t = useT();
  const { openQuickView, homeHero, homeStory, locationsImage } =
    useOutletContext<StoreOutletContext>();
  const catalog = useProducts();
  const published = useCategories();
  const fabrics = useFabrics();
  const reviews = useReviews();
  const bestSellers = catalog.filter((product) => product.isBestseller);
  const newArrivals = catalog.filter((product) => product.isNew);
  const featuredNew = newArrivals[0];
  const panelItems = (bestSellers.length > 0 ? bestSellers : catalog).slice(0, 10);
  const gridItems = (bestSellers.length > 0 ? bestSellers : catalog).slice(0, 8);
  const arrivalItems = (newArrivals.length > 0 ? newArrivals : catalog).slice(0, 4);
  const circleCollections = published.filter((collection) => collection.image);

  const sellers = useSellers();
  const pieces = usePieces();
  const collect = useCollect();
  const ways = useWays();
  const abode = useAbode();
  const why = useWhy();
  const fitting = useFitting();
  const precision = usePrecision();
  const craftsmanship = useCraftsmanship();
  const detail = useDetail();
  const handpick = useHandpick();
  const premium = usePremium();
  const tailoring = useTailoring();
  const debut = useDebut();
  const heading = useHeading();
  const hero = useHero();
  const intro = useIntro();
  const story = useStory();
  const exploreCta = useExploreCta();
  const beginCta = useBeginCta();
  const viewEdit = useViewEdit();
  const viewPiece = useViewPiece();
  const readStory = useReadStory();
  const heroAlt = useHeroAlt();
  const storyAlt = useStoryAlt();
  const testimonials = useTestimonials();
  const fittingRoom = useFittingRoom();
  const sample = useSample();
  const hem = useHem();
  const sketch = useSketch();
  const day = useDay();
  const reviewNote = useReviewNote();
  const address = useAddress();
  const hours = useHours();
  const maps = useMaps();
  const whatsapp = useWhatsApp();
  const phone = usePhone();

  const reasonCopy = {
    tailoring: { title: tailoring, body: precision },
    fabrics: { title: premium, body: handpick },
    craft: { title: craftsmanship, body: detail },
  };

  useSeo(`PERIS — ${hero.replace(/\.$/, "")}`, t("home.seoDescription"));

  const heroLines = (() => {
    const [lead, ...rest] = hero.replace(/\.$/, "").split(/,\s*/);
    const lines = lead ? [lead] : [];
    for (const part of rest) {
      const words = part.trim().split(/\s+/).filter(Boolean);
      if (words.length === 0) continue;
      lines.push(...words);
    }
    return lines;
  })();
  const [heroReady, setHeroReady] = useState(false);
  const pageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const id = window.requestAnimationFrame(() => setHeroReady(true));
    return () => window.cancelAnimationFrame(id);
  }, []);

  useEffect(() => {
    const root = pageRef.current;
    if (!root) return;
    const nodes = Array.from(root.querySelectorAll<HTMLElement>("[data-reveal]"));
    if (nodes.length === 0) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      nodes.forEach((node) => node.classList.add("is-in"));
      return;
    }

    const revealIfVisible = (node: HTMLElement) => {
      if (node.classList.contains("is-in")) return false;
      const rect = node.getBoundingClientRect();
      const view = window.innerHeight;
      if (rect.top < view * 0.94 && rect.bottom > view * 0.06) {
        node.classList.add("is-in");
        return true;
      }
      return false;
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add("is-in");
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -4% 0px" },
    );

    const scan = () => {
      for (const node of nodes) {
        if (revealIfVisible(node)) observer.unobserve(node);
      }
    };

    nodes.forEach((node) => observer.observe(node));
    scan();
    window.addEventListener("scroll", scan, { passive: true });
    window.addEventListener("resize", scan);
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", scan);
      window.removeEventListener("resize", scan);
    };
  }, [catalog.length, published.length, fabrics.length]);

  return (
    <div ref={pageRef}>
      <section className={`home-hero${heroReady ? " is-ready" : ""}`}>
        <div className="home-hero__bg" aria-hidden="true">
          <MediaImg src={homeHero} fallback="/media/hero-1.jpg" alt="" />
        </div>
        <div className="home-hero__veil" aria-hidden="true" />
        <div className="home-hero__inner">
          <div className="home-hero__copy">
            <p className="home-hero__brand">PERIS</p>
            <h1 className="home-hero__title">
              {heroLines.map((line, index) => {
                const isLast = index === heroLines.length - 1;
                const needsComma = index === 0 && heroLines.length > 1;
                return (
                  <span
                    key={`${line}-${index}`}
                    className={`home-hero__line${index > 0 ? " home-hero__line--accent" : ""}`}
                    style={
                      index > 1
                        ? { ["--home-line-delay" as string]: `${0.12 + (index - 1) * 0.08}s` }
                        : undefined
                    }
                  >
                    <span>
                      {line}
                      {needsComma ? "," : isLast ? "." : ""}
                    </span>
                  </span>
                );
              })}
            </h1>
            <p className="home-hero__text">{intro}</p>
            <div className="home-hero__cta">
              <Link to="/shop" className="home-hero__btn">
                <span>{exploreCta}</span>
                <span className="home-hero__btn-arrow" aria-hidden="true">
                  →
                </span>
              </Link>
            </div>
          </div>

          {panelItems.length > 0 ? (
            <BestSellersPanel
              title={sellers}
              products={panelItems}
              onQuickView={openQuickView}
              ready={heroReady}
            />
          ) : null}
        </div>
        <span className="sr-only">{heroAlt}</span>
      </section>

      <section className="section home-featured" data-reveal>
        <div className="wrap">
          <div className="home-section-head">
            <div>
              <h2>{pieces}</h2>
              <hr className="home-heading-line" />
            </div>
            <Link to="/shop" className="home-browse">
              {viewEdit}
            </Link>
          </div>
          <div className="product-grid product-grid--three">
            {gridItems.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onQuickView={openQuickView}
              />
            ))}
          </div>
        </div>
      </section>

      {circleCollections.length > 0 ? (
        <section className="section home-circles" style={{ paddingTop: 0 }} data-reveal>
          <div className="wrap">
            <div className="home-section-head home-section-head--center">
              <div>
                <p className="eyebrow">{collect}</p>
                <h2>{ways}</h2>
                <hr className="home-heading-line home-heading-line--center" />
              </div>
            </div>
            <div className="circle-grid">
              {circleCollections.map((collection, index) => (
                <Link
                  key={collection.slug}
                  to={`/collections/${collection.slug}`}
                  className="circle-tile"
                  style={{ "--i": index } as CSSProperties}
                >
                  <span className="circle-tile__media">
                    <MediaImg
                      src={collection.image}
                      fallback="/brand/peris-burgundy.png"
                      alt=""
                      style={{ objectPosition: collection.position }}
                    />
                  </span>
                  <span className="circle-tile__label">{collection.name}</span>
                </Link>
              ))}
              <Link
                to="/bespoke"
                className="circle-tile circle-tile--solid"
                style={{ "--i": circleCollections.length } as CSSProperties}
              >
                <span className="circle-tile__media" aria-hidden="true" />
                <span className="circle-tile__label">{beginCta}</span>
              </Link>
            </div>
          </div>
        </section>
      ) : null}

      {fabrics.length > 0 ? (
        <section className="section home-circles" style={{ paddingTop: 0 }} data-reveal>
          <div className="wrap">
            <div className="home-section-head home-section-head--center">
              <div>
                <p className="eyebrow">{premium}</p>
                <h2>{t("home.exploreFabric")}</h2>
                <hr className="home-heading-line home-heading-line--center" />
              </div>
            </div>
            <FabricSlider fabrics={fabrics} />
          </div>
        </section>
      ) : null}

      {arrivalItems.length > 0 ? (
        <section className="section" style={{ paddingTop: 0 }} data-reveal>
          <div className="wrap">
            <div className="home-section-head">
              <div>
                <h2>{debut}</h2>
                <hr className="home-heading-line" />
              </div>
              <Link to="/new-arrivals" className="home-browse">
                {t("home.browse")}
              </Link>
            </div>
            <div className="product-grid">
              {arrivalItems.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onQuickView={openQuickView}
                />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <section className="section home-story" data-reveal>
        <div className="wrap home-story__grid">
          <div className="home-story__media">
            <MediaImg
              src={homeStory}
              fallback="/media/hero-2.jpg"
              alt={storyAlt}
              className="home-story__img home-story__img--main"
            />
            {featuredNew?.images[0] ? (
              <MediaImg
                src={featuredNew.images[0].src}
                fallback="/brand/peris-burgundy.png"
                alt={featuredNew.images[0].alt}
                className="home-story__img home-story__img--offset"
                style={{ objectPosition: featuredNew.images[0].position }}
              />
            ) : null}
          </div>
          <div className="home-story__copy">
            <p className="eyebrow">{abode}</p>
            <h2 className="page-title">{heading}</h2>
            <p className="lede">{story}</p>
            <div className="home-story__actions">
              <Link to="/about" className="link-quiet">
                {readStory}
              </Link>
              {featuredNew ? (
                <Link to={`/product/${featuredNew.slug}`} className="link-quiet">
                  {viewPiece}
                </Link>
              ) : null}
            </div>
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }} data-reveal>
        <div className="wrap">
          <div className="home-section-head home-section-head--center">
            <div>
              <p className="eyebrow">{why}</p>
              <h2>{fitting}</h2>
              <hr className="home-heading-line home-heading-line--center" />
            </div>
          </div>
          <div className="home-reasons">
            {reasons.map((reason, index) => {
              const copy = reasonCopy[reason.key];
              return (
                <article
                  key={reason.key}
                  className="home-reason"
                  style={{ "--i": index } as CSSProperties}
                >
                  <p className="eyebrow">0{index + 1}</p>
                  <strong>{copy.title}</strong>
                  <p>{copy.body}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section home-trust" style={{ paddingTop: 0 }} data-reveal>
        <div className="wrap home-trust__row">
          <article>
            <strong>{t("home.trustDelivery")}</strong>
            <p>{t("home.trustDeliveryBody")}</p>
          </article>
          <article>
            <strong>{t("home.trustCloth")}</strong>
            <p>{t("home.trustClothBody")}</p>
          </article>
          <article>
            <strong>{t("home.trustHand")}</strong>
            <p>{t("home.trustHandBody")}</p>
          </article>
        </div>
      </section>

      <section className="section home-locations" style={{ paddingTop: 0 }} data-reveal>
        <div className="wrap home-locations__grid">
          <div className="home-locations__info">
            <p className="eyebrow">{t("home.stores")}</p>
            <h2>{t("home.locations")}</h2>
            <hr className="home-heading-line" />
            <div className="home-locations__store">
              <h3>{address}</h3>
              <p>{hours}</p>
              <a
                className="home-locations__maps"
                href={maps}
                target="_blank"
                rel="noreferrer"
              >
                {t("home.maps")}
              </a>
              <div className="home-locations__map">
                <iframe
                  title={t("home.mapsTitle")}
                  src={mapsEmbedSrc()}
                  loading="lazy"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allowFullScreen
                />
              </div>
            </div>
          </div>
          <div className="home-locations__media">
            <MediaImg
              src={locationsImage}
              fallback="/media/shop-interior.png"
              alt={t("home.locationsAlt")}
            />
          </div>
        </div>
        <div className="wrap home-locations__assist">
          <h3>{t("home.assistTitle")}</h3>
          <p>{t("home.assistBody")}</p>
          <a
            className="home-locations__wa"
            href={whatsappHref(
              `Hello PERIS, I need help with an order. (${phone})`,
              whatsapp,
            )}
            target="_blank"
            rel="noreferrer"
          >
            {t("home.assistWhatsApp", { phone })}
          </a>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }} data-reveal>
        <div className="wrap">
          <div className="home-section-head">
            <div>
              <p className="eyebrow">{testimonials}</p>
              <h2>{reviews.length > 0 ? fittingRoom : sample}</h2>
              <hr className="home-heading-line" />
            </div>
          </div>
          <div className="quotes">
            {reviews.length > 0
              ? reviews.map((review) => (
                  <article key={review.id}>
                    <p>{review.body}</p>
                    <span className="eyebrow">
                      {review.name}, {review.productName}
                    </span>
                  </article>
                ))
              : [hem, sketch, day].map((note) => (
                  <article key={note}>
                    <p>{note}</p>
                    <span className="eyebrow">{reviewNote}</span>
                  </article>
                ))}
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }} data-reveal>
        <NewsletterBand />
      </section>
    </div>
  );
}

function FabricSlider({ fabrics }: { fabrics: HouseFabric[] }) {
  const t = useT();
  const trackRef = useRef<HTMLDivElement>(null);
  const pausedRef = useRef(false);
  const hoverRef = useRef(false);
  const jumpingRef = useRef(false);
  const settleRef = useRef(0);
  const infinite = fabrics.length > 1;
  const slides = infinite ? [0, 1, 2].flatMap((copy) =>
    fabrics.map((fabric, index) => ({ fabric, index, copy })),
  ) : fabrics.map((fabric, index) => ({ fabric, index, copy: 1 }));
  const [scrollable, setScrollable] = useState(false);

  function loopWidth(node: HTMLDivElement) {
    return infinite ? node.scrollWidth / 3 : 0;
  }

  function jumpTo(node: HTMLDivElement, left: number) {
    jumpingRef.current = true;
    const snap = node.style.scrollSnapType;
    const behavior = node.style.scrollBehavior;
    node.style.scrollSnapType = "none";
    node.style.scrollBehavior = "auto";
    node.scrollLeft = left;
    requestAnimationFrame(() => {
      node.style.scrollSnapType = snap;
      node.style.scrollBehavior = behavior;
      jumpingRef.current = false;
    });
  }

  function placeAtMiddle() {
    const node = trackRef.current;
    if (!node || !infinite) return;
    const loop = loopWidth(node);
    if (loop <= 0) return;
    const rtl = document.documentElement.dir === "rtl";
    jumpTo(node, rtl ? -loop : loop);
  }

  function normalizeLoop() {
    const node = trackRef.current;
    if (!node || !infinite || jumpingRef.current) return;
    const loop = loopWidth(node);
    if (loop <= 0) return;
    const rtl = document.documentElement.dir === "rtl";
    const left = node.scrollLeft;
    if (!rtl) {
      if (left < loop - 2) jumpTo(node, left + loop);
      else if (left > loop * 2 + 2) jumpTo(node, left - loop);
      return;
    }
    if (left > -loop + 2) jumpTo(node, left - loop);
    else if (left < -loop * 2 - 2) jumpTo(node, left + loop);
  }

  function syncScrollState() {
    const node = trackRef.current;
    if (!node) return;
    setScrollable(infinite || node.scrollWidth - node.clientWidth > 8);
  }

  function scrollByTile(direction: 1 | -1) {
    const node = trackRef.current;
    if (!node) return;
    const tile = node.querySelector<HTMLElement>(".circle-tile");
    const gap = Number.parseFloat(getComputedStyle(node).gap || "0") || 0;
    const amount = (tile?.getBoundingClientRect().width ?? 220) + gap;
    const rtl = document.documentElement.dir === "rtl";
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    node.scrollBy({
      left: (rtl ? -direction : direction) * amount,
      behavior: reduceMotion ? "auto" : "smooth",
    });
  }

  useEffect(() => {
    syncScrollState();
    placeAtMiddle();
    const node = trackRef.current;
    if (!node) return;
    const onScroll = () => {
      syncScrollState();
      window.clearTimeout(settleRef.current);
      settleRef.current = window.setTimeout(normalizeLoop, 160);
    };
    const onScrollEnd = () => normalizeLoop();
    const onResize = () => {
      syncScrollState();
      placeAtMiddle();
    };
    node.addEventListener("scroll", onScroll, { passive: true });
    node.addEventListener("scrollend", onScrollEnd);
    window.addEventListener("resize", onResize);
    return () => {
      window.clearTimeout(settleRef.current);
      node.removeEventListener("scroll", onScroll);
      node.removeEventListener("scrollend", onScrollEnd);
      window.removeEventListener("resize", onResize);
    };
  }, [fabrics.length, infinite]);

  useEffect(() => {
    if (!scrollable) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => {
      if (pausedRef.current || document.hidden) return;
      scrollByTile(1);
    }, 3600);
    return () => window.clearInterval(id);
  }, [scrollable, fabrics.length]);

  function pause() {
    pausedRef.current = true;
  }

  function resume() {
    if (!hoverRef.current) pausedRef.current = false;
  }

  return (
    <div
      className={`fabric-slider${scrollable ? " is-scrollable" : ""}`}
      onMouseEnter={() => {
        hoverRef.current = true;
        pause();
      }}
      onMouseLeave={() => {
        hoverRef.current = false;
        resume();
      }}
      onFocusCapture={pause}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          resume();
        }
      }}
      onPointerDown={pause}
      onPointerUp={resume}
    >
      <button
        type="button"
        className="fabric-slider__btn"
        aria-label={t("home.fabricPrev")}
        onClick={() => scrollByTile(-1)}
      >
        ‹
      </button>
      <div className="fabric-slider__track" ref={trackRef}>
        {slides.map(({ fabric, index, copy }) => {
          const clone = copy !== 1;
          return (
            <Link
              key={`${copy}-${fabric.name}-${index}`}
              to="/bespoke"
              className="circle-tile"
              style={{ "--i": index } as CSSProperties}
              aria-hidden={clone || undefined}
              tabIndex={clone ? -1 : undefined}
            >
              <span className="circle-tile__media">
                {fabric.imageUrl ? (
                  <MediaImg
                    src={fabric.imageUrl}
                    fallback="/media/fabric-nida.jpg"
                    alt=""
                  />
                ) : (
                  <span className="circle-tile__plain" />
                )}
              </span>
              <span className="circle-tile__label">{fabric.name}</span>
            </Link>
          );
        })}
      </div>
      <button
        type="button"
        className="fabric-slider__btn"
        aria-label={t("home.fabricNext")}
        onClick={() => scrollByTile(1)}
      >
        ›
      </button>
    </div>
  );
}

function BestSellersPanel({
  title,
  products,
  onQuickView,
  ready,
}: {
  title: string;
  products: Product[];
  onQuickView: (product: Product) => void;
  ready: boolean;
}) {
  const t = useT();
  const { locale } = useLocale();
  const listRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLSpanElement>(null);
  const [open, setOpen] = useState(true);
  const [scrolled, setScrolled] = useState(false);
  const [atEnd, setAtEnd] = useState(false);
  const [overflowing, setOverflowing] = useState(false);

  function syncScrollState() {
    const node = listRef.current;
    if (!node) return;
    const max = node.scrollHeight - node.clientHeight;
    const top = node.scrollTop;
    setOverflowing(max > 8);
    setScrolled(top > 8);
    setAtEnd(max - top < 8);
    if (railRef.current && max > 0) {
      const thumb = Math.max(0.22, node.clientHeight / node.scrollHeight);
      const progress = top / max;
      railRef.current.style.height = `${thumb * 100}%`;
      railRef.current.style.top = `${progress * (1 - thumb) * 100}%`;
      railRef.current.style.transform = "none";
    }
  }

  useEffect(() => {
    syncScrollState();
    const node = listRef.current;
    if (!node) return;
    const onScroll = () => syncScrollState();
    node.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      node.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [products.length, open]);

  function scrollBy(direction: 1 | -1) {
    const node = listRef.current;
    if (!node) return;
    node.scrollBy({ top: direction * 148, behavior: "smooth" });
  }

  return (
    <aside
      className={`home-panel${ready ? " is-ready" : ""}${open ? "" : " is-collapsed"}${overflowing ? " is-overflowing" : ""}${scrolled ? " is-scrolled" : ""}${atEnd ? " is-at-end" : ""}`}
    >
      <div className="home-panel__head">
        <div>
          <p className="home-panel__kicker">{title}</p>
        </div>
        <button
          type="button"
          className="home-panel__toggle"
          aria-expanded={open}
          aria-label={
            open ? t("home.collapseSellers") : t("home.expandSellers")
          }
          onClick={() => setOpen((value) => !value)}
        >
          <span className="home-panel__chevron" aria-hidden="true" />
        </button>
      </div>

      <div className="home-panel__stage">
        <div>
          <div className="home-panel__scroller">
            <div className="home-panel__list" ref={listRef}>
              {products.map((product, index) => {
                const image = product.images[0];
                const name = pickLocalizedField(
                  locale,
                  product.name,
                  product.nameAr,
                  product.nameRu,
                );
                return (
                  <div
                    key={product.id}
                    className="home-panel__item"
                    style={{ "--i": index } as CSSProperties}
                  >
                    <Link to={`/product/${product.slug}`} className="home-panel__thumb">
                      {image ? (
                        <img
                          src={image.src}
                          alt=""
                          style={{ objectPosition: image.position }}
                        />
                      ) : null}
                    </Link>
                    <div className="home-panel__meta">
                      <Link to={`/product/${product.slug}`} className="home-panel__title">
                        <span>{name}</span>
                      </Link>
                      <p>
                        {product.priceFils == null
                          ? null
                          : formatAed(product.priceFils)}
                      </p>
                    </div>
                    <button
                      type="button"
                      className="home-panel__add"
                      aria-label={`${t("product.quickView")} ${name}`}
                      onClick={() => onQuickView(product)}
                    >
                      <IconBag size={14} />
                    </button>
                  </div>
                );
              })}
            </div>
            <div className="home-panel__rail" aria-hidden="true">
              <span ref={railRef} />
            </div>
          </div>
          <div className="home-panel__foot">
            <Link to="/shop" className="home-panel__all">
              {t("home.viewAll")}
              <span aria-hidden="true">→</span>
            </Link>
            <div className="home-panel__arrows">
              <button
                type="button"
                className="home-panel__arrow"
                aria-label={t("home.scrollSellersUp")}
                onClick={() => scrollBy(-1)}
              >
                ˄
              </button>
              <button
                type="button"
                className="home-panel__arrow"
                aria-label={t("home.scrollSellersDown")}
                onClick={() => scrollBy(1)}
              >
                ˅
              </button>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}

function NewsletterBand() {
  const notes = useNotes();
  const list = useList();
  const correspondence = useCorrespondence();
  return (
    <div className="wrap newsletter">
      <div>
        <p className="eyebrow">{correspondence}</p>
        <h2 className="page-title">{notes}</h2>
        <p className="lede" style={{ marginTop: 12 }}>
          {list}
        </p>
      </div>
      <HomeSubscribe />
    </div>
  );
}

function HomeSubscribe() {
  const t = useT();
  const emailLabel = useEmailLabel();
  const subscribeButton = useSubscribeButton();
  const listMessage = useListMessage();
  const emailError = useEmailError();
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  return (
    <form
      className="stack-form"
      onSubmit={(event) => {
        event.preventDefault();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          setError(emailError);
          setDone(false);
          return;
        }
        void subscribeToNotes(email.trim())
          .then(() => {
            setError("");
            setDone(true);
            setEmail("");
          })
          .catch((reason: unknown) => {
            setDone(false);
            setError(
              reason instanceof Error
                ? reason.message
                : t("footer.saveFailed"),
            );
          });
      }}
    >
      <label className="field">
        <span>{emailLabel}</span>
        <input
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
      </label>
      {error ? <p className="field-error">{error}</p> : null}
      {done ? <p>{listMessage}</p> : null}
      <button
        type="submit"
        className="btn btn-fill"
        style={{ justifySelf: "start" }}
      >
        {subscribeButton}
      </button>
    </form>
  );
}
