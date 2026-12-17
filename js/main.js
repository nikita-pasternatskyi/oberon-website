(() => {
  const cfg = window.OBERON_CONFIG || {};
  const boons = window.OBERON_BOONS || [];
  const art = window.OBERON_ART || [];
  const media = window.OBERON_MEDIA || { lore: {}, gameplay: {}, locations: [], characters: [] };
  const $ = (sel) => document.querySelector(sel);

  // ---------------------------------------------------------------- config
  document.querySelectorAll("[data-config]").forEach((el) => {
    const value = cfg[el.dataset.config];
    if (value) el.textContent = value;
  });
  const dl = $("#download-btn");
  if (cfg.downloadUrl) dl.href = cfg.downloadUrl;
  // Cross-origin links (e.g. GitHub Releases) ignore the download attribute anyway.
  if (/^https?:/.test(dl.href) && new URL(dl.href).origin !== location.origin) dl.removeAttribute("download");
  const reqs = $("#download-reqs");
  (cfg.requirements || []).forEach((r) => {
    const li = document.createElement("li");
    li.textContent = r;
    reqs.append(li);
  });
  $("#year").textContent = new Date().getFullYear();

  // ---------------------------------------------------------------- twin-flame flipbook (48 frames, 8x6, 24 fps)
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reduceMotion) {
    const root = document.documentElement.style;
    let frame = 0;
    setInterval(() => {
      frame = (frame + 1) % 48;
      root.setProperty("--flame-x", ((frame % 8) / 7) * 100 + "%");
      root.setProperty("--flame-y", (Math.floor(frame / 8) / 5) * 100 + "%");
    }, 1000 / 24);
  }

  // ---------------------------------------------------------------- lightbox (shared)
  const lightbox = $("#lightbox");
  function openLightbox(src, title) {
    $("#lightbox-img").src = src;
    $("#lightbox-img").alt = title;
    $("#lightbox-title").textContent = title;
    lightbox.showModal();
  }
  $("#lightbox-close").addEventListener("click", () => lightbox.close());
  lightbox.addEventListener("click", (e) => { if (e.target === lightbox) lightbox.close(); });

  // ---------------------------------------------------------------- hero: level slideshow
  const slides = media.locations.filter((m) => m.banner);
  const slideHost = $("#hero-slides");
  const locationLabel = $("#hero-location");
  if (slides.length) {
    const els = slides.map((m, i) => {
      const el = document.createElement("div");
      el.className = "hero__slide";
      // Only the first slide loads up front; the rest load as they come up.
      if (i === 0) el.style.backgroundImage = `url("${m.src}")`;
      slideHost.append(el);
      return el;
    });
    let idx = 0;
    const show = (i) => {
      els.forEach((el, j) => el.classList.toggle("is-active", j === i));
      locationLabel.textContent = slides[i].title;
      const next = els[(i + 1) % els.length];
      if (!next.style.backgroundImage) next.style.backgroundImage = `url("${slides[(i + 1) % els.length].src}")`;
    };
    show(0);
    if (!reduceMotion && els.length > 1) {
      setInterval(() => { if (!document.hidden) show((idx = (idx + 1) % els.length)); }, 7000);
    }
  }

  // ---------------------------------------------------------------- media slots (data-media="group.key")
  document.querySelectorAll("[data-media]").forEach((slot) => {
    const [group, key] = slot.dataset.media.split(".");
    const m = (media[group] || {})[key];
    if (!m) return;
    const img = document.createElement("img");
    img.src = m.thumb;
    img.alt = m.title || "";
    img.loading = "lazy";
    const target = slot.querySelector(".chapter__media") || slot;
    target.prepend(img);
    target.classList.add("is-zoomable");
    target.addEventListener("click", () => openLightbox(m.src, m.title || slot.querySelector("h3, figcaption")?.textContent || ""));
  });

  // ---------------------------------------------------------------- galleries
  function card(m, cls, i) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = `${cls} reveal`;
    b.style.transitionDelay = `${(i % 4) * 70}ms`;
    b.setAttribute("aria-label", `View ${m.title}`);
    b.innerHTML = `<img src="${m.thumb || m.image}" alt="${m.title}" loading="lazy"><span><b>${m.title}</b>${m.note ? `<small>${m.note}</small>` : ""}</span>`;
    b.addEventListener("click", () => openLightbox(m.src || m.image, m.title));
    return b;
  }
  (media.locations || []).forEach((m, i) => $("#world-grid").append(card(m, "world-card", i)));

  // ---------------------------------------------------------------- top bar
  const topbar = $("#topbar");
  const onScroll = () => topbar.classList.toggle("is-scrolled", scrollY > 40);
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // ---------------------------------------------------------------- reveal on scroll
  const io = new IntersectionObserver(
    (entries) => entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("is-visible"); io.unobserve(e.target); }
    }),
    { threshold: 0.12 }
  );
  const observeReveal = (el) => io.observe(el);

  // ---------------------------------------------------------------- boons
  const grid = $("#boon-grid");
  const detail = $("#boon-detail");
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const shown = boons.filter((b) => b.image);
  let current = -1;

  function select(i, focus) {
    if (i === current) return;
    current = i;
    const b = shown[i];
    grid.querySelectorAll(".boon-cell").forEach((c, j) => {
      c.setAttribute("aria-selected", j === i ? "true" : "false");
      c.tabIndex = j === i ? 0 : -1;
      if (j === i && focus) c.focus();
    });
    detail.classList.add("is-swapping");
    setTimeout(() => {
      $("#boon-detail-img").src = b.image;
      $("#boon-detail-img").alt = b.name;
      $("#boon-detail-frame").src = `assets/img/frame-${b.rarity}.png`;
      const name = $("#boon-detail-name");
      name.textContent = b.name;
      name.className = `boon-detail__name rarity--${b.rarity}`;
      $("#boon-detail-meta").textContent = `${cap(b.rarity)} boon`;
      $("#boon-detail-desc").textContent = b.description;
      $("#boon-detail-lore").textContent = b.lore;
      detail.classList.remove("is-swapping");
    }, grid.dataset.ready ? 160 : 0);
    grid.dataset.ready = "1";
  }

  shown.forEach((b, i) => {
    const cell = document.createElement("button");
    cell.className = "boon-cell";
    cell.type = "button";
    cell.setAttribute("role", "option");
    cell.setAttribute("aria-label", `${b.name}, ${b.rarity}`);
    cell.innerHTML = `<img src="${b.image}" alt="" loading="lazy"><img class="boon-cell__frame" src="assets/img/frame-${b.rarity}.png" alt="">`;
    cell.addEventListener("click", () => select(i));
    cell.addEventListener("mouseenter", () => matchMedia("(hover: hover)").matches && select(i));
    grid.append(cell);
  });
  grid.addEventListener("keydown", (e) => {
    const cols = getComputedStyle(grid).gridTemplateColumns.split(" ").length;
    const step = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: cols, ArrowUp: -cols }[e.key];
    if (step === undefined) return;
    e.preventDefault();
    select(Math.max(0, Math.min(shown.length - 1, current + step)), true);
  });
  if (shown.length) select(0);

  // ---------------------------------------------------------------- art gallery
  art.forEach((a, i) => $("#art-grid").append(card(a, "art-card", i)));

  document.querySelectorAll(".reveal").forEach(observeReveal);
})();
