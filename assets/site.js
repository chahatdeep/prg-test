// Perception & Robotics Group — small site behaviours. No libraries.

// Light / dark mode switch in the header. The page already has the right mode (set by the script
// in <head>); this flips it and remembers the choice in the browser.
(() => {
  const btn = document.querySelector(".theme-btn");
  if (!btn) return;
  const root = document.documentElement;
  const show = () => {
    const dark = root.dataset.theme === "dark";
    btn.setAttribute("aria-pressed", String(dark));
    btn.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
    btn.title = btn.getAttribute("aria-label");
  };
  show();
  btn.addEventListener("click", () => {
    root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
    try { localStorage.setItem("prg-theme", root.dataset.theme); } catch (e) {}
    show();
  });
})();

// Mobile menu
(() => {
  const btn = document.querySelector(".menu-btn");
  const nav = document.getElementById("site-nav");
  if (!btn || !nav) return;
  const set = (open) => {
    btn.setAttribute("aria-expanded", String(open));
    nav.classList.toggle("open", open);
    document.body.classList.toggle("nav-open", open);
  };
  btn.addEventListener("click", () => set(btn.getAttribute("aria-expanded") !== "true"));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") set(false); });
  nav.addEventListener("click", (e) => { if (e.target.closest("a")) set(false); });
  matchMedia("(min-width: 1101px)").addEventListener("change", () => set(false));
})();

// Publications: filter + 20 papers per page. Without JavaScript every paper is listed.
(() => {
  const input = document.getElementById("pub-filter");
  const list = document.querySelector(".entries");
  if (!input || !list) return;
  const PER_PAGE = 20;
  const entries = [...list.querySelectorAll(".entry")];
  const groups = [...list.querySelectorAll(".year-group")];
  const count = document.getElementById("pub-count");
  const text = entries.map((e) => e.textContent.toLowerCase());
  const pager = document.createElement("nav");
  pager.className = "pager";
  pager.setAttribute("aria-label", "Publication pages");
  list.after(pager);
  let page = 1, matches = entries;

  // Scroll so `el` lands just below the sticky header and the sticky filter bar, not under them.
  const tools = document.querySelector(".pub-tools");
  const scrollToEl = (el) => {
    list.classList.add("is-ready");  // lay out the papers on this page, so the jump lands exactly (see site.css)
    const header = document.querySelector(".top");
    const offset = (header ? header.offsetHeight : 0) + (tools ? tools.offsetHeight : 0) + 12;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    scrollTo({ top: el.getBoundingClientRect().top + scrollY - offset, behavior: reduce ? "auto" : "smooth" });
  };

  const render = (scroll) => {
    const pages = Math.max(1, Math.ceil(matches.length / PER_PAGE));
    page = Math.min(Math.max(1, page), pages);
    const shown = new Set(matches.slice((page - 1) * PER_PAGE, page * PER_PAGE));
    entries.forEach((e) => { e.hidden = !shown.has(e); });
    groups.forEach((g) => { g.hidden = !g.querySelector(".entry:not([hidden])"); });
    const from = matches.length ? (page - 1) * PER_PAGE + 1 : 0;
    const to = Math.min(page * PER_PAGE, matches.length);
    count.textContent = matches.length
      ? `Showing ${from}–${to} of ${matches.length} paper${matches.length === 1 ? "" : "s"}`
      : "No papers match that filter.";
    pager.innerHTML = "";
    if (pages > 1) {
      const btn = (label, target, opts = {}) => {
        const b = document.createElement("button");
        b.type = "button"; b.className = "pager-btn" + (opts.current ? " is-current" : "");
        b.textContent = label; b.disabled = !!opts.disabled;
        if (opts.current) b.setAttribute("aria-current", "page");
        if (opts.aria) b.setAttribute("aria-label", opts.aria);
        b.addEventListener("click", () => { page = target; render(true); });
        pager.append(b);
      };
      btn("‹ Previous", page - 1, { disabled: page === 1, aria: "Previous page" });
      for (let i = 1; i <= pages; i++) btn(String(i), i, { current: i === page, aria: `Page ${i}` });
      btn("Next ›", page + 1, { disabled: page === pages, aria: "Next page" });
    }
    if (scroll) scrollToEl(list.querySelector(".year-group:not([hidden])") || list);
  };

  input.addEventListener("input", () => {
    const words = input.value.toLowerCase().split(/\s+/).filter(Boolean);
    matches = entries.filter((e, i) => words.every((w) => text[i].includes(w)));
    page = 1; render(false);
  });
  // year buttons jump to the page holding that year
  document.querySelectorAll(".years a").forEach((a) => a.addEventListener("click", (ev) => {
    const group = document.getElementById(a.getAttribute("href").slice(1))?.closest(".year-group");
    const first = group && group.querySelector(".entry");
    if (!first) return;
    if (!matches.includes(first)) { input.value = ""; matches = entries; }
    page = Math.floor(matches.indexOf(first) / PER_PAGE) + 1;
    render(false);
    ev.preventDefault();
    scrollToEl(group);
  }));
  render(false);
})();

// Email links: the page holds only the parts of each address (see "hide-emails" in
// eleventy.config.js); put the mailto link together when someone points at, focuses or taps it.
document.querySelectorAll("a[data-mail-u]").forEach((a) => {
  const build = () => {
    const q = a.dataset.mailQ ? `?${a.dataset.mailQ}` : "";
    a.href = `mailto:${a.dataset.mailU}@${a.dataset.mailD}${q}`;
  };
  ["pointerenter", "focus", "touchstart"].forEach((ev) => a.addEventListener(ev, build, { once: true, passive: true }));
  a.addEventListener("click", build);
});

// "Copy address" buttons (Location page): copy the text in data-copy and say so for a moment.
document.querySelectorAll("button[data-copy]").forEach((b) => {
  const label = b.querySelector("span");
  const original = label ? label.textContent : "";
  b.addEventListener("click", async () => {
    let ok = false;
    try {
      await navigator.clipboard.writeText(b.dataset.copy);
      ok = true;
    } catch {
      // older browsers, or no clipboard permission: copy through a hidden text box instead
      const t = document.createElement("textarea");
      t.value = b.dataset.copy;
      t.setAttribute("readonly", "");
      t.style.cssText = "position:fixed;left:-9999px;top:0";
      document.body.append(t);
      t.select();
      try { ok = document.execCommand("copy"); } catch { ok = false; }
      t.remove();
    }
    if (label) label.textContent = ok ? "Copied" : "Copy failed";
    setTimeout(() => { if (label) label.textContent = original; }, 1800);
  });
});

// Back-to-top button: shows once the visitor has scrolled down a screen.
(() => {
  const btn = document.querySelector(".to-top");
  if (!btn) return;
  const update = () => btn.classList.toggle("is-shown", scrollY > innerHeight * 0.8);
  addEventListener("scroll", update, { passive: true });
  update();
  btn.addEventListener("click", (ev) => {
    ev.preventDefault();
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
    document.getElementById("main")?.focus({ preventScroll: true });
  });
})();

// Home: research highlights banner. Swipe, arrows, dots; advances every 7 s unless
// paused, hovered, focused, or the visitor prefers reduced motion.
(() => {
  const banner = document.querySelector(".banner");
  if (!banner) return;
  const track = banner.querySelector(".banner-track");
  const slides = [...track.children];
  const dots = [...banner.querySelectorAll(".banner-dots button")];
  const pauseBtn = banner.querySelector(".banner-pause");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let i = 0, timer = 0, paused = reduce, hover = false;
  const go = (n, smooth = true) => {
    i = (n + slides.length) % slides.length;
    track.scrollTo({ left: track.clientWidth * i, behavior: smooth && !reduce ? "smooth" : "auto" });
  };
  const mark = () => {
    const n = Math.round(track.scrollLeft / track.clientWidth);
    if (n !== i) i = n;
    dots.forEach((d, k) => d.setAttribute("aria-selected", String(k === i)));
    slides.forEach((s, k) => s.toggleAttribute("inert", k !== i));
    // animated slides load and play only while they are the one on screen
    slides.forEach((s, k) => s.querySelectorAll("video").forEach((v) => {
      if (k === i && !reduce) v.play().catch(() => {});
      else v.pause();
    }));
  };
  const tick = () => { clearTimeout(timer); if (!paused && !hover) timer = setTimeout(() => { go(i + 1); tick(); }, 7000); };
  let raf = 0;
  track.addEventListener("scroll", () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(mark); }, { passive: true });
  banner.querySelectorAll(".banner-btn").forEach((b) => b.addEventListener("click", () => { go(i + Number(b.dataset.dir)); tick(); }));
  dots.forEach((d, k) => d.addEventListener("click", () => { go(k); tick(); }));
  track.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") { e.preventDefault(); go(i + 1); tick(); }
    if (e.key === "ArrowLeft") { e.preventDefault(); go(i - 1); tick(); }
  });
  const setPaused = (p) => {
    paused = p;
    pauseBtn.setAttribute("aria-pressed", String(p));
    pauseBtn.setAttribute("aria-label", p ? "Play slideshow" : "Pause slideshow");
    tick();
  };
  pauseBtn.addEventListener("click", () => setPaused(!paused));
  banner.addEventListener("pointerenter", () => { hover = true; tick(); });
  banner.addEventListener("pointerleave", () => { hover = false; tick(); });
  banner.addEventListener("focusin", () => { hover = true; tick(); });
  banner.addEventListener("focusout", () => { hover = false; tick(); });
  document.addEventListener("visibilitychange", () => { hover = document.hidden; tick(); });
  addEventListener("resize", () => go(i, false));
  setPaused(paused);
  mark();
})();

// Long pages (courses): a contents list built from the page's section headings.
(() => {
  const doc = document.querySelector(".doc");
  if (!doc) return;
  const hs = [...doc.querySelectorAll(".prose h2")].filter((h) => h.textContent.trim());
  if (hs.length < 4) return;
  const slug = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);
  const used = new Set();
  const items = hs.map((h) => {
    let id = h.id || slug(h.textContent) || "section";
    while (used.has(id)) id += "-2";
    used.add(id); h.id = id;
    return `<li><a href="#${id}">${h.textContent.trim()}</a></li>`;
  }).join("");
  const toc = document.createElement("details");
  toc.className = "toc";
  toc.innerHTML = `<summary>On this page</summary><ol>${items}</ol>`;
  doc.prepend(toc);
  doc.classList.add("has-toc");
  const wide = matchMedia("(min-width: 1100px)");
  const sync = () => { toc.open = wide.matches; };
  sync(); wide.addEventListener("change", sync);
  const links = [...toc.querySelectorAll("a")];
  toc.addEventListener("click", (e) => { if (e.target.closest("a") && !wide.matches) toc.open = false; });
  const io = new IntersectionObserver((es) => {
    es.forEach((e) => {
      if (e.isIntersecting) links.forEach((a) => a.classList.toggle("on", a.getAttribute("href") === "#" + e.target.id));
    });
  }, { rootMargin: "-20% 0px -70% 0px" });
  hs.forEach((h) => io.observe(h));
})();

// List filters (Alumni, Media, Seminar): an input with data-filter="<items selector>" shows only the
// items containing every typed word; data-count names the element that reports how many match.
// Optional data-facets names a group of buttons (data-facet="value"; "" = all) that also narrows the
// list to items with that data-facet; each button's .n shows how many items it holds.
document.querySelectorAll("input[data-filter]").forEach((input) => {
  const items = [...document.querySelectorAll(input.dataset.filter)];
  const text = items.map((e) => e.textContent.toLowerCase());
  const count = document.getElementById(input.dataset.count);
  const noun = input.dataset.noun || "items";
  let facet = "";
  const apply = () => {
    const words = input.value.toLowerCase().split(/\s+/).filter(Boolean);
    let n = 0;
    items.forEach((e, i) => {
      const ok = words.every((w) => text[i].includes(w)) && (!facet || e.dataset.facet === facet);
      e.hidden = !ok;
      if (ok) n++;
    });
    // data-groups: hide a group (e.g. a year) once none of its items match
    if (input.dataset.groups) document.querySelectorAll(input.dataset.groups).forEach((g) => {
      g.hidden = !items.some((e) => !e.hidden && g.contains(e));
    });
    if (count) count.textContent = words.length || facet ? `${n} of ${items.length} ${noun}` : "";
  };
  input.addEventListener("input", apply);
  const box = input.dataset.facets && document.getElementById(input.dataset.facets);
  if (box) {
    const buttons = [...box.querySelectorAll("button[data-facet]")];
    buttons.forEach((b) => {
      const value = b.dataset.facet;
      const n = b.querySelector(".n");
      if (n) n.textContent = value ? items.filter((e) => e.dataset.facet === value).length : items.length;
      b.addEventListener("click", () => {
        facet = value;
        buttons.forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
        apply();
      });
    });
  }
});

// ---------- fluid motion (draft: drafts/motion). Nothing here runs for visitors who ask for reduced motion. ----------
(() => {
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const root = document.documentElement;
  // Run a page change inside a view transition (a smooth cross-fade) when the browser has them.
  const morph = (cls, update) => {
    if (still.matches || !document.startViewTransition) return update(), null;
    root.classList.add(cls);
    const vt = document.startViewTransition(update);
    vt.finished.finally(() => root.classList.remove(cls));
    return vt;
  };

  // Light/dark: the new colors spread in a circle from the button. The site's own handler still does
  // the switching; this only wraps it.
  const tbtn = document.querySelector(".theme-btn");
  if (tbtn) {
    let passing = false;
    tbtn.addEventListener("click", (ev) => {
      if (passing || still.matches) return;
      ev.stopImmediatePropagation();
      tbtn.classList.toggle("spun");
      const run = () => { passing = true; tbtn.click(); passing = false; };
      if (!document.startViewTransition) {
        root.classList.add("theme-glide");
        run();
        setTimeout(() => root.classList.remove("theme-glide"), 450);
        return;
      }
      const b = tbtn.getBoundingClientRect();
      const x = b.left + b.width / 2, y = b.top + b.height / 2;
      root.style.setProperty("--vt-x", x + "px");
      root.style.setProperty("--vt-y", y + "px");
      root.style.setProperty("--vt-r", Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + "px");
      morph("vt-theme", run);
    }, true);
  }

  // Lists that filter or page (Publications, Software, talks): wrap their updates in a short cross-fade.
  // Typing in a filter box is left alone, so the list never lags behind the keyboard.
  document.addEventListener("click", (ev) => {
    const b = ev.target.closest(".pager-btn:not([disabled]), button[data-facet]");
    if (!b || b.dataset.vtPassing || still.matches || !document.startViewTransition) return;
    ev.stopImmediatePropagation();
    ev.preventDefault();
    morph("vt-list", () => { b.dataset.vtPassing = "1"; b.click(); delete b.dataset.vtPassing; });
  }, true);

  // Pictures that load after the page is shown fade in instead of popping.
  if (!still.matches) {
    const settle = (img) => {
      if (img.complete && img.naturalWidth) return;
      img.classList.add("img-wait");
      const done = () => { img.classList.add("img-in"); requestAnimationFrame(() => img.classList.remove("img-wait")); };
      img.addEventListener("load", done, { once: true });
      img.addEventListener("error", done, { once: true });
    };
    document.querySelectorAll("main img").forEach(settle);
  }
})();

// YouTube previews: load the real player only when someone presses play, and use the sharper
// thumbnail when the video has one (YouTube answers a missing one with a 120 px placeholder).
document.querySelectorAll("a.yt[data-yt]").forEach((a) => {
  const img = a.querySelector("img");
  if (img) {
    const hi = new Image();
    hi.onload = () => { if (hi.naturalWidth > 120) img.src = hi.src; };
    const sharpen = () => { hi.src = img.src.replace("hqdefault", "maxresdefault"); };
    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); sharpen(); } }, { rootMargin: "300px" });
      io.observe(a);
    } else sharpen();
  }
  a.addEventListener("click", (ev) => {
    if (ev.ctrlKey || ev.metaKey || ev.shiftKey || ev.button) return;
    ev.preventDefault();
    const f = document.createElement("iframe");
    f.src = a.dataset.yt;
    f.title = a.dataset.title || "YouTube video";
    f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
    f.allowFullscreen = true;
    a.replaceWith(f);
    f.focus();
  });
});

// Videos set to autoplay (data-autoplay, see eleventy.config.js) download nothing until they come near
// the screen, then play; they pause again when scrolled away. Visitors who ask for reduced motion see
// the still frame (and the controls, where the video has them).
(() => {
  const vids = [...document.querySelectorAll("video[data-autoplay]")].filter((v) => !v.closest(".banner"));
  if (!vids.length) return;
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const play = (v) => { if (!still.matches) v.play().catch(() => {}); };
  if (!("IntersectionObserver" in window)) return vids.forEach(play);
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) play(e.target);
    else if (!e.target.paused) e.target.pause();
  }), { rootMargin: "300px 0px" });
  vids.forEach((v) => io.observe(v));
})();
