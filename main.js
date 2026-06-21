/* =========================================================
   Aryan Bhutada — Portfolio interactions
   Vanilla JS · no dependencies
   ========================================================= */
(function () {
  "use strict";

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isTouch = window.matchMedia("(hover: none), (pointer: coarse)").matches;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));

  /* ---------- Split headings into letters (run immediately) ---------- */
  function splitHeadings() {
    $$(".split-text").forEach((el) => {
      if (el.dataset.split) return;
      const text = el.textContent;
      el.textContent = "";
      [...text].forEach((c, i) => {
        const s = document.createElement("span");
        s.className = "ch";
        s.textContent = c === " " ? " " : c;
        s.style.transitionDelay = i * 30 + "ms";
        el.appendChild(s);
      });
      el.dataset.split = "1";
    });
  }
  splitHeadings();

  /* ---------------------------------------------------------
     Preloader
  --------------------------------------------------------- */
  const preloader = $("#preloader");
  const fill = $("#preloaderFill");
  const count = $("#preloaderCount");
  document.body.classList.add("is-loading");

  function runPreloader() {
    let p = 0;
    const tick = () => {
      p += Math.max(1, (100 - p) * 0.08) + Math.random() * 3;
      if (p >= 100) p = 100;
      if (fill) fill.style.width = p + "%";
      if (count) count.textContent = Math.floor(p);
      if (p < 100) setTimeout(tick, 55 + Math.random() * 55);
      else setTimeout(finishLoad, 350);
    };
    tick();
  }
  function finishLoad() {
    if (preloader) preloader.classList.add("is-done");
    document.body.classList.remove("is-loading");
    startReveals();
  }
  if (prefersReduced) {
    if (preloader) preloader.classList.add("is-done");
    document.body.classList.remove("is-loading");
    window.addEventListener("DOMContentLoaded", startReveals);
  } else {
    window.addEventListener("load", runPreloader);
    setTimeout(() => { if (document.body.classList.contains("is-loading")) runPreloader(); }, 1800);
  }

  /* ---------------------------------------------------------
     Custom cursor
  --------------------------------------------------------- */
  if (!isTouch) {
    const dot = $("#cursorDot"), ring = $("#cursorRing");
    let mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my;
    addEventListener("mousemove", (e) => {
      mx = e.clientX; my = e.clientY;
      if (dot) { dot.style.left = mx + "px"; dot.style.top = my + "px"; }
    });
    (function loop() {
      rx += (mx - rx) * 0.18; ry += (my - ry) * 0.18;
      if (ring) { ring.style.left = rx + "px"; ring.style.top = ry + "px"; }
      requestAnimationFrame(loop);
    })();
    document.addEventListener("mouseover", (e) => { if (e.target.closest("[data-cursor='hover'], a, button")) ring && ring.classList.add("is-hover"); });
    document.addEventListener("mouseout", (e) => { if (e.target.closest("[data-cursor='hover'], a, button")) ring && ring.classList.remove("is-hover"); });
  }

  /* ---------------------------------------------------------
     Scroll progress + nav state + active link
  --------------------------------------------------------- */
  const nav = $("#nav"), progress = $("#scrollProgress");
  const navLinks = $$(".nav__link"), sections = $$("section[id]");
  function onScroll() {
    const st = scrollY, h = document.documentElement.scrollHeight - innerHeight;
    if (progress) progress.style.width = (h > 0 ? (st / h) * 100 : 0) + "%";
    if (nav) nav.classList.toggle("is-scrolled", st > 40);
    let current = "home";
    sections.forEach((sec) => { if (st >= sec.offsetTop - innerHeight * 0.35) current = sec.id; });
    navLinks.forEach((l) => l.classList.toggle("is-active", l.getAttribute("href") === "#" + current));
  }
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------------------------------------------------------
     Mobile menu
  --------------------------------------------------------- */
  const burger = $("#navBurger");
  if (burger) {
    burger.addEventListener("click", () => nav.classList.toggle("is-open"));
    $$(".nav__link").forEach((l) => l.addEventListener("click", () => nav.classList.remove("is-open")));
  }

  /* ---------------------------------------------------------
     Reveal on scroll (+ split headings + strength bars)
  --------------------------------------------------------- */
  let revealObserver;
  function startReveals() {
    const items = $$("[data-reveal], .split-text");
    if (prefersReduced || !("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("is-in"));
      fillStrengths();
      return;
    }
    revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const el = entry.target;
          const delay = parseInt(el.dataset.delay || "0", 10) || 0;
          setTimeout(() => el.classList.add("is-in"), delay);
          revealObserver.unobserve(el);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });

    $$(".skills__grid, .work__grid, .hero__stats, .beyond__grid, .about__tags").forEach((grid) => {
      $$("[data-reveal]", grid).forEach((el, i) => (el.dataset.delay = i * 80));
    });
    items.forEach((el) => revealObserver.observe(el));

    setupStrengths();
  }

  /* ---------------------------------------------------------
     Strength bars
  --------------------------------------------------------- */
  function fillStrengths() {
    $$(".strength").forEach((s) => {
      const span = $(".strength__bar span", s);
      if (span) span.style.width = (s.dataset.level || 90) + "%";
    });
  }
  function setupStrengths() {
    const wrap = $(".strengths");
    if (!wrap) return;
    const obs = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) {
        $$(".strength", wrap).forEach((s, i) => {
          const span = $(".strength__bar span", s);
          setTimeout(() => { if (span) span.style.width = (s.dataset.level || 90) + "%"; }, i * 140);
        });
        obs.disconnect();
      }
    }, { threshold: 0.4 });
    obs.observe(wrap);
  }

  /* ---------------------------------------------------------
     Stat counters
  --------------------------------------------------------- */
  const counters = $$(".stat__num[data-count]");
  if (counters.length) {
    const cObs = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target, target = parseInt(el.dataset.count, 10), suffix = el.dataset.suffix || "";
        let cur = 0; const step = Math.max(1, Math.ceil(target / 38));
        (function run() { cur += step; if (cur >= target) cur = target; el.textContent = cur + suffix; if (cur < target) requestAnimationFrame(run); })();
        cObs.unobserve(el);
      });
    }, { threshold: 0.6 });
    counters.forEach((c) => cObs.observe(c));
  }

  /* ---------------------------------------------------------
     Role rotator (elegant slide/fade)
  --------------------------------------------------------- */
  const rotator = $("#rotator");
  if (rotator && !prefersReduced) {
    const words = ["AI agents", "automation pipelines", "full-stack apps", "cloud-native tools", "developer tooling"];
    let ri = 1;
    const rotate = () => {
      const out = rotator.querySelector(".rotator__word.is-active");
      const next = document.createElement("span");
      next.className = "rotator__word";
      next.textContent = words[ri];
      rotator.appendChild(next);
      void next.offsetWidth;
      next.classList.add("is-active");
      if (out) { out.classList.remove("is-active"); out.classList.add("is-out"); setTimeout(() => out.remove(), 600); }
      ri = (ri + 1) % words.length;
    };
    setInterval(rotate, 2400);
  }

  /* ---------------------------------------------------------
     Terminal typing
  --------------------------------------------------------- */
  const term = $("#terminal");
  if (term) {
    const lines = [
      { t: "prompt", text: "$ ", cmd: "infra deploy --stage prod --service api" },
      { t: "ok", text: "  ✓ rolled out · health checks green" },
      { t: "prompt", text: "$ ", cmd: "cfcli zone sync --profile prod" },
      { t: "ok", text: "  ✓ 50+ Cloudflare operations · zones in sync" },
      { t: "prompt", text: "$ ", cmd: "claude agent run report-bot" },
      { t: "ok", text: "  ✓ daily reports dispatched to Slack" },
      { t: "dim", text: "  # if it's repetitive, automate it." },
    ];
    const cursor = '<span class="terminal__cursor"></span>';
    let html = "";
    function typeCmd(line, cb) {
      const cmd = line.cmd; let i = 0;
      const prefix = `<span class="t-prompt">${line.text}</span>`;
      (function type() {
        term.innerHTML = html + prefix + `<span class="t-cmd">${cmd.slice(0, i)}</span>` + cursor;
        i++;
        if (i <= cmd.length) setTimeout(type, 30 + Math.random() * 40);
        else { html += prefix + `<span class="t-cmd">${cmd}</span>\n`; cb(); }
      })();
    }
    function printLine(line, cb) {
      const cls = line.t === "ok" ? "t-ok" : line.t === "dim" ? "t-dim" : "t-cmd";
      html += `<span class="${cls}">${line.text}</span>\n`;
      term.innerHTML = html + cursor;
      setTimeout(cb, 320);
    }
    let li = 0;
    function next() {
      if (li >= lines.length) { term.innerHTML = html + cursor; return; }
      const line = lines[li++];
      if (line.cmd) typeCmd(line, () => setTimeout(next, 250));
      else printLine(line, next);
    }
    const tObs = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) {
        if (prefersReduced) {
          html = lines.map((l) => l.cmd
            ? `<span class="t-prompt">${l.text}</span><span class="t-cmd">${l.cmd}</span>`
            : `<span class="${l.t === "ok" ? "t-ok" : l.t === "dim" ? "t-dim" : "t-cmd"}">${l.text}</span>`
          ).join("\n");
          term.innerHTML = html;
        } else next();
        tObs.disconnect();
      }
    }, { threshold: 0.4 });
    tObs.observe(term);
  }

  /* ---------------------------------------------------------
     Magnetic buttons
  --------------------------------------------------------- */
  if (!isTouch && !prefersReduced) {
    $$(".magnetic").forEach((btn) => {
      btn.addEventListener("mousemove", (e) => {
        const r = btn.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width / 2) / r.width;
        const y = (e.clientY - r.top - r.height / 2) / r.height;
        btn.style.transform = `translate(${x * 22}px, ${y * 22}px)`;
      });
      btn.addEventListener("mouseleave", () => (btn.style.transform = ""));
    });
  }

  /* ---------------------------------------------------------
     Portrait tilt + card tilt + glow tracking
  --------------------------------------------------------- */
  if (!isTouch && !prefersReduced) {
    const portrait = $("#portrait");
    if (portrait) {
      const wrap = portrait.parentElement;
      wrap.addEventListener("mousemove", (e) => {
        const r = wrap.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        portrait.style.transform = `perspective(900px) rotateY(${x * 12}deg) rotateX(${-y * 12}deg)`;
      });
      wrap.addEventListener("mouseleave", () => (portrait.style.transform = "perspective(900px) rotateY(0) rotateX(0)"));
    }

    $$(".skill-card, .proj").forEach((card) => {
      card.addEventListener("mousemove", (e) => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        card.style.setProperty("--mx", px * 100 + "%");
        card.style.setProperty("--my", py * 100 + "%");
        card.style.transform = `perspective(800px) rotateY(${(px - 0.5) * 6}deg) rotateX(${(0.5 - py) * 6}deg) translateY(-6px)`;
      });
      card.addEventListener("mouseleave", () => (card.style.transform = ""));
    });
  }

  /* ---------------------------------------------------------
     Timeline spine fill
  --------------------------------------------------------- */
  const tlFill = $("#timelineFill"), timeline = $(".timeline");
  if (tlFill && timeline) {
    const updateTl = () => {
      const r = timeline.getBoundingClientRect(), total = r.height;
      const scrolled = Math.min(Math.max(innerHeight * 0.5 - r.top, 0), total);
      tlFill.style.height = (total ? (scrolled / total) * 100 : 0) + "%";
    };
    addEventListener("scroll", updateTl, { passive: true });
    updateTl();
  }

  /* ---------------------------------------------------------
     Project filtering
  --------------------------------------------------------- */
  const filters = $$(".filter"), projects = $$(".proj");
  filters.forEach((f) => {
    f.addEventListener("click", () => {
      filters.forEach((x) => x.classList.remove("is-active"));
      f.classList.add("is-active");
      const cat = f.dataset.filter;
      projects.forEach((p) => {
        const match = cat === "all" || p.dataset.category === cat;
        p.classList.add("is-filtering");
        setTimeout(() => {
          p.classList.toggle("is-hidden", !match);
          if (match) requestAnimationFrame(() => p.classList.remove("is-filtering"));
        }, 220);
      });
    });
  });

  /* ---------------------------------------------------------
     Copy email
  --------------------------------------------------------- */
  const copyBtn = $("#copyEmail");
  if (copyBtn) {
    const label = $("#copyEmailText"), original = label.textContent;
    copyBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText("aryanbhutda13@gmail.com");
        label.textContent = "Copied to clipboard ✓";
        setTimeout(() => (label.textContent = original), 1800);
      } catch (e) { location.href = "mailto:aryanbhutda13@gmail.com"; }
    });
  }

  /* ---------------------------------------------------------
     Back to top + smooth anchors
  --------------------------------------------------------- */
  const toTop = $("#toTop");
  if (toTop) toTop.addEventListener("click", () => scrollTo({ top: 0, behavior: "smooth" }));
  $$('a[href^="#"]').forEach((a) => {
    a.addEventListener("click", (e) => {
      const id = a.getAttribute("href");
      if (id.length < 2) return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      scrollTo({ top: target.getBoundingClientRect().top + scrollY - 70, behavior: "smooth" });
    });
  });

  /* ---------------------------------------------------------
     Particle constellation
  --------------------------------------------------------- */
  const canvas = $("#particles");
  if (canvas && !prefersReduced) {
    const ctx = canvas.getContext("2d");
    let w, h, dpr, particles = [], mouse = { x: -9999, y: -9999 };
    function resize() {
      dpr = Math.min(devicePixelRatio || 1, 2);
      w = canvas.width = innerWidth * dpr; h = canvas.height = innerHeight * dpr;
      canvas.style.width = innerWidth + "px"; canvas.style.height = innerHeight + "px";
      build();
    }
    function build() {
      const num = Math.min(84, Math.floor((innerWidth * innerHeight) / 17000));
      particles = [];
      for (let i = 0; i < num; i++) particles.push({
        x: Math.random() * w, y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.22 * dpr, vy: (Math.random() - 0.5) * 0.22 * dpr,
        r: (Math.random() * 1.5 + 0.6) * dpr,
      });
    }
    const palette = ["201,168,106", "126,139,166", "183,155,192"];
    function draw() {
      ctx.clearRect(0, 0, w, h);
      const linkDist = 128 * dpr;
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > w) p.vx *= -1;
        if (p.y < 0 || p.y > h) p.vy *= -1;
        const dxm = p.x - mouse.x, dym = p.y - mouse.y, dm = Math.hypot(dxm, dym);
        if (dm < 120 * dpr && dm > 0) { const f = (120 * dpr - dm) / (120 * dpr); p.x += (dxm / dm) * f * 1.4; p.y += (dym / dm) * f * 1.4; }
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(200,192,170,0.5)"; ctx.fill();
        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j], dx = p.x - q.x, dy = p.y - q.y, d = Math.hypot(dx, dy);
          if (d < linkDist) {
            const a = (1 - d / linkDist) * 0.42, c = palette[(i + j) % palette.length];
            ctx.strokeStyle = `rgba(${c},${a})`; ctx.lineWidth = 0.6 * dpr;
            ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
          }
        }
      }
      requestAnimationFrame(draw);
    }
    addEventListener("mousemove", (e) => { mouse.x = e.clientX * dpr; mouse.y = e.clientY * dpr; });
    addEventListener("mouseout", () => { mouse.x = -9999; mouse.y = -9999; });
    addEventListener("resize", resize);
    resize(); draw();
  }

})();
