(() => {
  const D = window.PORTFOLIO;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const ext = (href) => (href.startsWith("http") ? ' target="_blank" rel="noopener"' : "");
  const ghUrl = (repo) => `https://github.com/${D.github}/${repo}`;

  const ICONS = {
    brain: '<svg viewBox="0 0 24 24"><path d="M9 3a3 3 0 0 0-3 3v.5A3 3 0 0 0 4 9.3a3 3 0 0 0 .6 5A3 3 0 0 0 9 18.6V21M15 3a3 3 0 0 1 3 3v.5a3 3 0 0 1 2 2.8 3 3 0 0 1-.6 5A3 3 0 0 1 15 18.6V21M9 3h6M12 3v18"/></svg>',
    heal: '<svg viewBox="0 0 24 24"><path d="M21 12a9 9 0 1 1-3-6.7"/><path d="M21 4v5h-5"/><path d="M12 8v8M8 12h8"/></svg>',
    nodes: '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="6" height="6" rx="1.5"/><rect x="15" y="3" width="6" height="6" rx="1.5"/><rect x="9" y="15" width="6" height="6" rx="1.5"/><path d="M6 9v3h12V9M12 12v3"/></svg>',
    cloud: '<svg viewBox="0 0 24 24"><path d="M7 18a4 4 0 0 1-.6-7.96A6 6 0 0 1 18 9a4.5 4.5 0 0 1-.5 9z"/></svg>',
    health: '<svg viewBox="0 0 24 24"><path d="M3 12h4l2-5 4 10 2-5h6"/></svg>',
    shield: '<svg viewBox="0 0 24 24"><path d="M12 3l8 3v6c0 4.5-3.4 8.2-8 9-4.6-.8-8-4.5-8-9V6z"/></svg>',
    cap: '<svg viewBox="0 0 24 24"><path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c3 2 9 2 12 0v-5"/></svg>'
  };
  const CAT_ICON = { ai: "brain", cloud: "cloud", health: "health", defence: "shield", edu: "cap" };

  /* ---------- Render ---------- */

  $("#figures").innerHTML = D.figures.map((f) => `
    <div class="figure reveal">
      <div class="figure__n"><span class="count" data-count="${f.n}">0</span>${f.suffix ? `<sup>${esc(f.suffix)}</sup>` : ""}</div>
      <p class="figure__l">${esc(f.label)}</p>
    </div>`).join("");

  // Ventures — tabs + detail panel, auto-advancing like a deck
  const tabs = $("#ventureTabs"), panel = $("#venturePanel"), venturesEl = $(".ventures");
  const VENTURE_MS = 7000;
  tabs.innerHTML = D.ventures.map((v, i) => `
    <button class="vtab" role="tab" id="tab-${v.id}" aria-controls="venturePanel" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}" data-i="${i}" style="--c:${v.color}">
      <span class="vtab__mark">${esc(v.mark)}</span>
      <span><b>${esc(v.name)}</b><small>${esc(v.role)}</small></span>
      <span class="vtab__arrow" aria-hidden="true">→</span>
      <span class="vtab__progress" aria-hidden="true"><i></i></span>
    </button>`).join("");
  $("#ventureTotal").textContent = String(D.ventures.length).padStart(2, "0");

  // Animate the leading number of a metric ("8,800+" → 0…8,800+)
  const countMetric = (el) => {
    const raw = el.textContent, m = raw.match(/^([\d,]+)(.*)$/);
    if (!m || reduced) return;
    const target = +m[1].replace(/,/g, ""), t0 = performance.now(), dur = 900;
    const step = (now) => {
      const t = Math.min(1, Math.max(0, (now - t0) / dur));
      el.textContent = Math.round(target * (1 - Math.pow(1 - t, 3))).toLocaleString("en-IN") + m[2];
      if (t < 1) requestAnimationFrame(step); else el.textContent = raw;
    };
    requestAnimationFrame(step);
  };

  let current = 0;
  const showVenture = (i, dir) => {
    // Slide in from the side we are moving towards
    dir = dir || Math.sign(i - current) || 1;
    current = i;
    const v = D.ventures[i];
    $$(".vtab", tabs).forEach((t, j) => {
      t.setAttribute("aria-selected", j === i); t.tabIndex = j === i ? 0 : -1;
      // Restart the progress bar on the active tab
      const bar = $(".vtab__progress i", t);
      bar.style.animation = "none"; void bar.offsetWidth; bar.style.animation = "";
    });
    const active = $$(".vtab", tabs)[i];
    if (tabs.scrollWidth > tabs.clientWidth) tabs.scrollTo({ left: active.offsetLeft - 16, behavior: reduced ? "auto" : "smooth" });
    $("#ventureNo").textContent = String(i + 1).padStart(2, "0");
    panel.setAttribute("aria-labelledby", `tab-${v.id}`);
    panel.style.setProperty("--dx", `${dir * 28}px`);
    panel.innerHTML = `
      <article class="card vpanel spot" style="--c:${v.color}">
        <span class="vpanel__watermark" aria-hidden="true">${esc(v.mark)}</span>
        <span class="vpanel__timer" aria-hidden="true"></span>
        <div class="vpanel__top">
          <div>
            <p class="vpanel__sector">${esc(v.sector)}</p>
            <h3>${esc(v.name)}</h3>
            <p class="vpanel__legal">${esc(v.legal)}${v.since ? ` · ${esc(v.since)}` : ""}</p>
          </div>
          <div class="vpanel__badges">
            <span class="badge">${esc(v.role)}</span>
            <span class="badge badge--live"><span class="status-dot"></span>${esc(v.stage)}</span>
          </div>
        </div>
        <p class="vpanel__summary">${esc(v.summary)}</p>
        <div class="vpanel__grid">
          <ul class="vpanel__list">${v.highlights.map((h, j) => `<li style="--i:${j}">${esc(h)}</li>`).join("")}</ul>
          <div class="vpanel__metrics">${v.metrics.map(([n, l], j) => `<div style="--i:${j}"><b>${esc(n)}</b><small>${esc(l)}</small></div>`).join("")}</div>
        </div>
        ${v.milestones ? `<ol class="milestones" aria-label="Milestones" style="--done:${(Math.max(0, v.milestones.findIndex((m) => m[2] === "now")) / v.milestones.length) * 100}%">${v.milestones.map(([when, what, state], j) => `
          <li class="milestone is-${state}" style="--i:${j}"><span class="milestone__dot"></span><b>${esc(when)}</b><small>${esc(what)}</small></li>`).join("")}</ol>` : ""}
        ${v.link ? `<a class="vpanel__link" href="${v.link}"${ext(v.link)}>${esc(v.linkLabel)} <span aria-hidden="true">↗</span></a>` : ""}
      </article>`;
    $$(".vpanel__metrics b", panel).forEach(countMetric);
  };
  const step = (dir) => showVenture((current + dir + D.ventures.length) % D.ventures.length, dir);
  showVenture(0);

  // Autoplay: the active tab's progress bar is the timer; it pauses on hover,
  // keyboard focus, when off-screen, or when the visitor turns it off.
  const autoBtn = $("#ventureAuto");
  let userPaused = reduced, hovering = false, focused = false;
  const onScreen = () => { const r = venturesEl.getBoundingClientRect(); return r.bottom > innerHeight * 0.3 && r.top < innerHeight * 0.7; };
  const syncAuto = () => {
    const running = !userPaused && !hovering && !focused && onScreen();
    venturesEl.classList.toggle("is-auto", !userPaused);
    venturesEl.classList.toggle("is-paused", !running);
    autoBtn.setAttribute("aria-pressed", String(userPaused));
    autoBtn.setAttribute("aria-label", userPaused ? "Play autoplay" : "Pause autoplay");
  };
  tabs.addEventListener("animationend", (e) => {
    if (e.animationName === "ventureTimer" && !userPaused) step(1);
  });
  // Phones fire a synthetic mouseenter on tap but never the matching mouseleave, and a tapped
  // button keeps focus — so only a real mouse pauses on hover, only keyboard focus pauses on
  // focus, and a finger pauses just while it is on the screen.
  venturesEl.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") { hovering = true; syncAuto(); } });
  venturesEl.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") { hovering = false; syncAuto(); } });
  venturesEl.addEventListener("touchstart", () => { hovering = true; syncAuto(); }, { passive: true });
  venturesEl.addEventListener("touchend", () => { hovering = false; syncAuto(); }, { passive: true });
  venturesEl.addEventListener("touchcancel", () => { hovering = false; syncAuto(); }, { passive: true });
  venturesEl.addEventListener("focusin", (e) => { if (e.target.matches(":focus-visible")) { focused = true; syncAuto(); } });
  venturesEl.addEventListener("focusout", (e) => { if (!venturesEl.contains(e.relatedTarget)) { focused = false; syncAuto(); } });
  autoBtn.addEventListener("click", () => { userPaused = !userPaused; if (!userPaused) showVenture(current); syncAuto(); });
  $("#venturePrev").addEventListener("click", () => step(-1));
  $("#ventureNext").addEventListener("click", () => step(1));

  // Swipe between ventures on touch screens
  let touchX = null, touchY = null;
  panel.addEventListener("touchstart", (e) => { touchX = e.touches[0].clientX; touchY = e.touches[0].clientY; }, { passive: true });
  panel.addEventListener("touchend", (e) => {
    if (touchX === null) return;
    const dx = e.changedTouches[0].clientX - touchX, dy = e.changedTouches[0].clientY - touchY;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) step(dx < 0 ? 1 : -1);
    touchX = touchY = null;
  }, { passive: true });
  syncAuto();

  tabs.addEventListener("click", (e) => { const t = e.target.closest(".vtab"); if (t) showVenture(+t.dataset.i); });
  tabs.addEventListener("keydown", (e) => {
    if (!["ArrowDown", "ArrowUp", "ArrowLeft", "ArrowRight"].includes(e.key)) return;
    e.preventDefault();
    step(e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : -1);
    $$(".vtab", tabs)[current].focus();
  });

  // Technology
  $("#flow").innerHTML = D.flow.map((f, i) => `
    <div class="flow__step${i === 2 ? " is-twin" : ""}${i === D.flow.length - 1 ? " is-live" : ""}">
      <span class="flow__n">${String(i + 1).padStart(2, "0")}</span>
      <b>${esc(f.t)}</b>
      <small>${esc(f.d)}</small>
      <span class="flow__bar" aria-hidden="true"><i style="--i:${i}"></i></span>
    </div>`).join("");

  const capIcons = [ICONS.brain, ICONS.heal, ICONS.nodes];
  $("#capabilities").innerHTML = D.capabilities.map((c, i) => `
    <article class="card cap spot reveal">
      <span class="cap__icon" aria-hidden="true">${capIcons[i % capIcons.length]}</span>
      <div><h3>${esc(c.t)}</h3><p>${esc(c.d)}</p></div>
    </article>`).join("");

  // Work
  $("#filters").innerHTML = D.filters.map((f, i) => `<button class="${i === 0 ? "active" : ""}" data-filter="${f.id}" aria-pressed="${i === 0}">${esc(f.label)}</button>`).join("");
  $("#projects").innerHTML = D.projects.map((p) => `
    <article class="card project spot reveal" data-cat="${p.cat.join(" ")}">
      <div class="project__head">
        <span class="project__icon" aria-hidden="true">${ICONS[CAT_ICON[p.cat[0]]] || ICONS.nodes}</span>
        <span class="project__org">${esc(p.org)}</span>
      </div>
      <h3>${p.live ? `<a class="project__stretch" href="${p.live}"${ext(p.live)}>${esc(p.title)}</a>` : esc(p.title)}</h3>
      <p>${esc(p.desc)}</p>
      <div class="project__foot">
        <div class="tags">${p.tags.map((t) => `<span>${esc(t)}</span>`).join("")}</div>
        <div class="project__links">
          ${p.live ? `<a href="${p.live}"${ext(p.live)}>${esc(p.liveLabel || "Live")} ↗</a>` : ""}
          ${p.repo ? `<a href="${ghUrl(p.repo)}"${ext(ghUrl(p.repo))}>Source ↗</a>` : ""}
          ${p.case ? `<button type="button" class="case-btn" data-case="${D.projects.indexOf(p)}">Case study <span aria-hidden="true">→</span></button>` : ""}
          ${!p.live && !p.repo && !p.case ? `<span class="nda">Proprietary</span>` : ""}
        </div>
      </div>
    </article>`).join("");
  $("#filters").addEventListener("click", (e) => {
    const btn = e.target.closest("button");
    if (!btn) return;
    $$("#filters button").forEach((b) => { b.classList.toggle("active", b === btn); b.setAttribute("aria-pressed", b === btn); });
    const f = btn.dataset.filter;
    $$(".project").forEach((p) => {
      const show = f === "all" || p.dataset.cat.split(" ").includes(f);
      p.classList.toggle("hide", !show);
      if (show) p.classList.add("in");
    });
  });

  // Track record
  $("#awards").innerHTML = D.awards.map((a, i) => `
    <li class="award reveal${i === 0 ? " award--top" : ""}">
      <span class="award__no">${String(i + 1).padStart(2, "0")}</span>
      <div><h3>${esc(a.title)}</h3><p>${esc(a.desc)}</p></div>
      <span class="award__result">${esc(a.result)}</span>
    </li>`).join("");
  $("#backers").innerHTML = D.backers.map((b) => `<li>${esc(b)}</li>`).join("");

  // Trust band — the list is doubled so the marquee loops seamlessly
  const trustItems = D.backers.map((b) => `<li>${esc(b)}</li>`).join("");
  $("#trustRow").innerHTML = trustItems + trustItems.replace(/<li>/g, '<li aria-hidden="true">');

  // Featured press
  $("#press").href = D.press.link;
  $("#press").innerHTML = `
    <span class="press__source"><span class="press__badge">Press</span>${esc(D.press.source)}</span>
    <strong class="press__headline">${esc(D.press.headline)}</strong>
    <span class="press__detail">${esc(D.press.detail)}</span>
    <span class="press__cta">Read the announcement <span aria-hidden="true">↗</span></span>`;

  // Now
  $("#nowUpdated").textContent = D.nowUpdated;
  $("#nowGrid").innerHTML = D.now.map((n, i) => `
    <article class="card now__card spot reveal" style="--c:${n.color}">
      <span class="now__tag">${esc(n.tag)}</span>
      <h3>${esc(n.title)}</h3>
      <p>${esc(n.desc)}</p>
      <span class="now__index" aria-hidden="true">0${i + 1}</span>
    </article>`).join("");

  // About
  $("#principles").innerHTML = D.principles.map((p, i) => `
    <div class="principle"><span>0${i + 1}</span><div><b>${esc(p.t)}</b><p>${esc(p.d)}</p></div></div>`).join("");
  $("#timeline").innerHTML = D.experience.map((x, i) => `
    <li class="${/present/i.test(x.period) ? "now" : ""}" style="--i:${i}">
      <b>${esc(x.role)}</b>
      <span class="org">${esc(x.org)}</span>${x.period ? `<span class="period">${esc(x.period)}</span>` : ""}
      <p>${esc(x.desc)}</p>
    </li>`).join("");
  $("#education").innerHTML = `<b>${esc(D.education.degree)}</b><span>${esc(D.education.school)} · ${esc(D.education.note)}</span>`;
  $("#expBusiness").innerHTML = D.expertise.business.map((t) => `<li>${esc(t)}</li>`).join("");
  $("#expTech").innerHTML = D.expertise.technology.map((t) => `<li>${esc(t)}</li>`).join("");
  $("#stack").innerHTML = D.stack.map((t) => `<span>${esc(t)}</span>`).join("");

  // Contact
  $("#contactLinks").innerHTML = D.contact.map((c) => `
    <li><a href="${c.href}"${ext(c.href)}>
      <span><small>${esc(c.label)}</small><strong>${esc(c.value)}</strong></span>
      <span class="arr" aria-hidden="true">↗</span>
    </a></li>`).join("");
  $("#year").textContent = new Date().getFullYear();

  /* ---------- Intro ---------- */
  const root = document.documentElement;
  const heroReveal = () => $$(".hero .reveal").forEach((el, i) => {
    el.style.transitionDelay = (el.classList.contains("profile") ? 150 : 250 + i * 110) + "ms";
    el.classList.add("in");
  });
  const intro = () => {
    if (!root.classList.contains("is-loading")) return heroReveal();

    // Split the name so each letter can blur in
    const nameEl = $("#introName");
    nameEl.innerHTML = [...nameEl.textContent].map((ch, i) =>
      ch === " " ? '<span class="sp"></span>' : `<span class="ch" style="--i:${i}">${esc(ch)}</span>`).join("");

    const quick = root.classList.contains("intro-quick");
    const minTime = quick ? 500 : 3000;
    const ring = $("#introRing"), pct = $("#introPct"), status = $("#introStatus"), comet = $("#introComet");
    const R = 86, RING = 2 * Math.PI * R, TICKS = 60;

    // Watch-dial ticks just outside the ring; every fifth one is longer
    const SVGNS = "http://www.w3.org/2000/svg";
    const ticks = [...Array(TICKS)].map((_, i) => {
      const a = (i / TICKS) * Math.PI * 2, major = i % 5 === 0;
      const r1 = 93, r2 = major ? 103 : 98;
      const l = document.createElementNS(SVGNS, "line");
      l.setAttribute("x1", 100 + r1 * Math.cos(a)); l.setAttribute("y1", 100 + r1 * Math.sin(a));
      l.setAttribute("x2", 100 + r2 * Math.cos(a)); l.setAttribute("y2", 100 + r2 * Math.sin(a));
      if (major) l.classList.add("major");
      $("#introTicks").appendChild(l);
      return l;
    });
    let litTicks = 0;
    const paintDial = (p) => {
      ring.style.strokeDashoffset = RING * (1 - p);
      const a = p * Math.PI * 2;
      comet.setAttribute("cx", 100 + R * Math.cos(a));
      comet.setAttribute("cy", 100 + R * Math.sin(a));
      const lit = Math.floor(p * TICKS + 0.0001);
      for (; litTicks < Math.min(lit + (p >= 1 ? 1 : 0), TICKS); litTicks++) ticks[litTicks].classList.add("on");
    };
    const steps = [[0, "Initialising"], [25, "Loading ventures"], [55, "Preparing systems"], [85, "Almost there"], [100, "Welcome"]];
    const t0 = performance.now();
    let real = 0, shown = 0, done = false;

    // Real progress: fonts, portrait and full page load each count for a third
    const track = (p) => p.catch(() => {}).then(() => { real += 1 / 3; });
    track(document.fonts ? document.fonts.ready : Promise.resolve());
    const img = $(".profile__photo img");
    track(img.decode ? img.decode() : Promise.resolve());
    track(document.readyState === "complete" ? Promise.resolve() : new Promise((r) => addEventListener("load", r, { once: true })));

    let cleaned = false;
    const cleanup = () => {
      if (cleaned) return;
      cleaned = true;
      root.classList.remove("is-morphing");
      requestAnimationFrame(() => root.classList.remove("is-leaving", "intro-quick"));
    };
    const finish = () => {
      if (done) return;
      done = true;
      try { sessionStorage.setItem("introSeen", "1"); } catch (e) {}
      paintDial(1);
      pct.textContent = "100";
      comet.classList.remove("live");
      scrollTo(0, 0);
      root.classList.add("is-leaving");
      root.classList.remove("is-loading");
      heroReveal();
      setTimeout(cleanup, 2200); // in case animation events never fire (e.g. a backgrounded tab)

      // Fly the portrait into the hero photo when that photo is on screen
      const photo = $("#introPhoto"), target = $(".hero .profile__photo");
      const src = photo.getBoundingClientRect(), dst = target.getBoundingClientRect();
      const visible = dst.width > 0 && dst.top < innerHeight - 80 && dst.bottom > 0;
      photo.style.animation = "none";
      photo.style.clipPath = "none";
      if (visible && photo.animate) {
        root.classList.add("is-morphing");
        const sx = dst.width / src.width, sy = dst.height / src.height;
        const dx = dst.left - src.left, dy = dst.top - src.top;
        const radius = parseFloat(getComputedStyle(target).borderTopLeftRadius) || 16;
        photo.style.transformOrigin = "0 0";
        photo.animate([
          { transform: "translate(0, 0) scale(1)", borderRadius: "50%" },
          { transform: `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})`, borderRadius: `${radius / sx}px / ${radius / sy}px` }
        ], { duration: quick ? 600 : 1150, easing: "cubic-bezier(0.76, 0, 0.24, 1)", fill: "forwards" }).onfinish = cleanup;
      } else {
        photo.animate
          ? photo.animate([{ opacity: 1, transform: "scale(1)" }, { opacity: 0, transform: "scale(0.7)" }],
              { duration: 600, easing: "cubic-bezier(0.65, 0, 0.35, 1)", fill: "forwards" }).onfinish = cleanup
          : cleanup();
      }
    };
    const tick = (now) => {
      if (done) return;
      // rAF timestamps can predate t0 by a frame, so clamp at zero
      const timeP = Math.min(1, Math.max(0, (now - t0) / minTime));
      const target = Math.min(timeP, real >= 0.99 ? 1 : real * 0.92 + 0.05);
      shown += (target - shown) * 0.1;
      if (target === 1 && shown > 0.995) shown = 1;
      const p = Math.round(shown * 100);
      paintDial(shown);
      if (shown > 0.01) comet.classList.add("live");
      pct.textContent = String(p).padStart(2, "0");
      status.textContent = (steps.filter(([at]) => p >= at).pop() || steps[0])[1];
      if (shown >= 1) return setTimeout(finish, quick ? 120 : 450);
      requestAnimationFrame(tick);
    };
    ring.style.strokeDasharray = RING;
    requestAnimationFrame(tick);
    setTimeout(finish, 7000); // never block the page on a slow network
  };

  /* ---------- Motion ---------- */
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;

  // Split headings into words so they can rise one by one
  const splitWords = (el) => {
    el.setAttribute("aria-label", el.dataset.label || el.textContent.replace(/\s+/g, " ").trim());
    let n = 0;
    const walk = (node) => [...node.childNodes].forEach((c) => {
      if (c.nodeType === 1 && c.classList.contains("rotator")) {
        const w = document.createElement("span"), wi = document.createElement("span");
        w.className = "w"; w.setAttribute("aria-hidden", "true");
        wi.className = "wi"; wi.style.setProperty("--w", n++);
        c.replaceWith(w); wi.append(c); w.append(wi);
        return;
      }
      if (c.nodeType === 1) return walk(c);
      if (c.nodeType !== 3) return;
      const frag = document.createDocumentFragment();
      c.textContent.split(/(\s+)/).forEach((part) => {
        if (!part) return;
        if (/^\s+$/.test(part)) return frag.append(" ");
        const w = document.createElement("span"), wi = document.createElement("span");
        w.className = "w"; w.setAttribute("aria-hidden", "true");
        wi.className = "wi"; wi.style.setProperty("--w", n++); wi.textContent = part;
        w.append(wi); frag.append(w);
      });
      c.replaceWith(frag);
    });
    walk(el);
    el.classList.add("wsplit");
  };
  $$(".hero__title, .section__head h2, .contact__title").forEach(splitWords);

  // Spotlight on static cards too
  $$(".backers, .about__side .panel, .expertise__col").forEach((el) => el.classList.add("spot"));
  document.addEventListener("pointermove", (e) => {
    const el = e.target.closest(".spot, .profile");
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", e.clientX - r.left + "px");
    el.style.setProperty("--my", e.clientY - r.top + "px");
  }, { passive: true });

  if (fine && !reduced) {
    // Profile card tilt
    const profile = $(".profile");
    profile.addEventListener("mousemove", (e) => {
      if (root.classList.contains("is-loading") || root.classList.contains("is-leaving")) return;
      const r = profile.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
      profile.classList.add("tilting");
      profile.style.transform = `perspective(1000px) rotateX(${(-py * 6).toFixed(2)}deg) rotateY(${(px * 7).toFixed(2)}deg)`;
    });
    profile.addEventListener("mouseleave", () => {
      profile.classList.remove("tilting");
      profile.style.transform = "";
    });

    // Hero glow follows the cursor
    const hero = $(".hero");
    hero.addEventListener("mousemove", (e) => {
      const r = hero.getBoundingClientRect();
      hero.style.setProperty("--gx", ((e.clientX - r.left) / r.width - 0.5) * 140 + "px");
      hero.style.setProperty("--gy", ((e.clientY - r.top) / r.height - 0.5) * 100 + "px");
    });

    // Primary buttons lean towards the cursor
    $$(".btn--primary").forEach((b) => {
      b.addEventListener("mousemove", (e) => {
        const r = b.getBoundingClientRect();
        b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.16}px, ${(e.clientY - r.top - r.height / 2) * 0.28}px)`;
      });
      b.addEventListener("mouseleave", () => { b.style.transform = ""; });
    });
  }

  // Nav pill that glides to the active link
  const pill = document.createElement("span");
  pill.className = "nav__pill";
  pill.setAttribute("aria-hidden", "true");
  $("#navLinks").prepend(pill);
  const movePill = () => {
    const a = $(".nav__links a.active");
    if (!a) { pill.style.opacity = "0"; return; }
    pill.style.opacity = "1";
    pill.style.width = a.offsetWidth + "px";
    pill.style.transform = `translateX(${a.offsetLeft}px)`;
  };
  addEventListener("resize", movePill);

  // Statement: split into words that light up with scroll progress
  const statement = $("#statement");
  const stWords = [];
  (function wrap(node) {
    [...node.childNodes].forEach((c) => {
      if (c.nodeType === 1) return wrap(c);
      if (c.nodeType !== 3) return;
      const frag = document.createDocumentFragment();
      c.textContent.split(/(\s+)/).forEach((part) => {
        if (!part) return;
        if (/^\s+$/.test(part)) return frag.append(" ");
        const s = document.createElement("span");
        s.className = "sw"; s.textContent = part;
        stWords.push(s); frag.append(s);
      });
      c.replaceWith(frag);
    });
  })(statement);
  const paintStatement = () => {
    if (reduced) { stWords.forEach((w) => w.classList.add("lit")); statement.closest(".statement").classList.add("signed"); return; }
    const r = statement.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, (innerHeight * 0.82 - r.top) / (innerHeight * 0.55)));
    const lit = Math.round(p * stWords.length);
    stWords.forEach((w, i) => w.classList.toggle("lit", i < lit));
    if (lit >= stWords.length) statement.closest(".statement").classList.add("signed");
  };

  // Ghost numerals behind section headings
  const heads = $$(".section__head").map((h) => {
    const num = ($(".kicker", h)?.textContent.match(/^\d+/) || [""])[0];
    if (!num) return null;
    const g = document.createElement("span");
    g.className = "ghost-num"; g.setAttribute("aria-hidden", "true"); g.textContent = num;
    h.prepend(g);
    return g;
  }).filter(Boolean);
  const paintGhosts = () => {
    if (reduced) return;
    heads.forEach((g) => {
      const r = g.parentElement.getBoundingClientRect();
      if (r.bottom < -200 || r.top > innerHeight + 200) return;
      g.style.setProperty("--gy", ((r.top - innerHeight * 0.5) * 0.14).toFixed(1) + "px");
    });
  };

  // Kicker labels decode from random glyphs when they appear
  const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#/%&*";
  const decode = (el) => {
    if (reduced || el.dataset.decoded) return;
    el.dataset.decoded = "1";
    const final = el.textContent, t0 = performance.now(), dur = 700;
    const step = (now) => {
      const p = Math.min(1, Math.max(0, (now - t0) / dur));
      const upto = Math.floor(p * final.length);
      el.textContent = [...final].map((ch, i) => (i < upto || /[\s—·&]/.test(ch) ? ch : GLYPHS[(Math.random() * GLYPHS.length) | 0])).join("");
      if (p < 1) requestAnimationFrame(step); else el.textContent = final;
    };
    requestAnimationFrame(step);
  };

  // Footer wordmark: fit to the container width, rise in when visible
  const wordmark = $("#wordmark");
  const fitWordmark = () => {
    // Scale the two words up or down so together they span the container exactly
    wordmark.style.fontSize = "";
    const first = wordmark.firstElementChild, last = wordmark.lastElementChild;
    const need = last.getBoundingClientRect().right - first.getBoundingClientRect().left;
    const avail = wordmark.clientWidth;
    if (need > 0) wordmark.style.fontSize = parseFloat(getComputedStyle(wordmark).fontSize) * (avail / need) * 0.99 + "px";
  };
  fitWordmark();
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(fitWordmark);
  addEventListener("resize", fitWordmark);
  new IntersectionObserver(([e]) => { if (e.isIntersecting) wordmark.classList.add("in"); }, { threshold: 0.3 }).observe(wordmark);

  /* ---------- Hero: the gold word cycles through what the three ventures serve ---------- */
  const rotator = $("#rotator");
  if (rotator) {
    const words = $$(".rot", rotator);
    // All words share one grid cell, so the box is always as wide as the longest word
    // and the headline never reflows while they change.
    let ri = 0;
    if (!reduced) setInterval(() => {
      if (document.hidden || root.classList.contains("is-loading")) return;
      words[ri].classList.remove("is-on"); words[ri].classList.add("is-off");
      const prev = words[ri];
      setTimeout(() => prev.classList.remove("is-off"), 700);
      ri = (ri + 1) % words.length;
      words[ri].classList.add("is-on");
    }, 2800);
  }

  // Profile card: jump straight to a venture
  $("#profileVentures").innerHTML = '<span class="profile__ventures-label">Ventures</span>' + D.ventures.map((v, i) =>
    `<button type="button" class="pv" data-i="${i}" style="--c:${v.color}" title="Open ${esc(v.name)}"><i aria-hidden="true">${esc(v.mark)}</i><span>${esc(v.name)}</span></button>`).join("");
  $("#profileVentures").addEventListener("click", (e) => {
    const b = e.target.closest(".pv");
    if (!b) return;
    showVenture(+b.dataset.i);
    $("#ventures").scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
  });

  /* ---------- Reveal on scroll ---------- */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      const el = e.target;
      if (el.closest(".hero")) return io.unobserve(el); // the intro plays the hero entrance
      const sibs = $$(":scope > .reveal", el.parentElement);
      el.style.transitionDelay = Math.min(Math.max(sibs.indexOf(el), 0), 5) * 70 + "ms";
      el.classList.add("in");
      const k = $(".kicker", el) || (el.classList.contains("kicker") ? el : null);
      if (k) decode(k);
      io.unobserve(el);
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
  $$(".reveal").forEach((el) => io.observe(el));
  intro();

  /* ---------- Counters ---------- */
  const countUp = (el) => {
    const target = +el.dataset.count;
    if (reduced) { el.textContent = target.toLocaleString("en-IN"); return; }
    const t0 = performance.now(), dur = 1400;
    const step = (now) => {
      const t = Math.min(1, Math.max(0, (now - t0) / dur));
      el.textContent = Math.round(target * (1 - Math.pow(1 - t, 3))).toLocaleString("en-IN");
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  const afterIntro = (fn) => (root.classList.contains("is-loading") ? setTimeout(() => afterIntro(fn), 150) : setTimeout(fn, 500));
  const cio = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (!e.isIntersecting) return;
    cio.unobserve(e.target);
    afterIntro(() => countUp(e.target));
  }), { threshold: 0.6 });
  $$(".count").forEach((el) => cio.observe(el));

  /* ---------- Engine log ---------- */
  const logEl = $("#engineLog");
  let logStarted = false;
  const runLog = () => {
    logEl.innerHTML = "";
    let li = 0;
    const next = () => {
      if (li >= D.engineLog.length) return setTimeout(runLog, 4500);
      const [cls, text] = D.engineLog[li++];
      logEl.insertAdjacentHTML("beforeend", `<span class="${cls}">${esc(text)}</span>\n`);
      setTimeout(next, reduced ? 0 : 380 + Math.random() * 320);
    };
    next();
  };
  if (reduced) { logEl.innerHTML = D.engineLog.map(([c, t]) => `<span class="${c}">${esc(t)}</span>`).join("\n"); }
  else new IntersectionObserver(([e]) => { if (e.isIntersecting && !logStarted) { logStarted = true; runLog(); } }, { threshold: 0.3 }).observe(logEl);

  /* ---------- Navigation ---------- */
  const nav = $("#nav"), burger = $("#burger");
  const sections = $$("main section[id]");
  const onScroll = () => {
    const y = scrollY;
    nav.classList.toggle("scrolled", y > 8);
    const max = document.documentElement.scrollHeight - innerHeight;
    $("#progress").style.transform = `scaleX(${max > 0 ? y / max : 0})`;
    if (y < innerHeight * 1.2) $(".hero").style.setProperty("--py", y * 0.25 + "px");
    paintStatement();
    paintGhosts();
    syncAuto();
    let current = "";
    sections.forEach((s) => { if (s.getBoundingClientRect().top < innerHeight * 0.35) current = s.id; });
    $$(".nav__links a").forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + current));
    movePill();
  };
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  const setMenu = (open) => { nav.classList.toggle("open", open); burger.setAttribute("aria-expanded", open); burger.setAttribute("aria-label", open ? "Close menu" : "Open menu"); };
  burger.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
  $$(".nav__links a").forEach((a) => a.addEventListener("click", () => setMenu(false)));

  /* ---------- Theme ---------- */
  const currentTheme = () => root.dataset.theme || (matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark");
  $("#themeToggle").addEventListener("click", () => {
    const next = currentTheme() === "light" ? "dark" : "light";
    root.dataset.theme = next;
    try { localStorage.setItem("theme", next); } catch (e) {}
  });

  /* ---------- Clock ---------- */
  const clock = () => { $("#clock").textContent = new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "Asia/Kolkata" }); };
  clock(); setInterval(clock, 15000);

  /* ---------- Back to top ---------- */
  const toTop = $("#toTop"), toTopRing = $("#toTopProgress"), RING_LEN = 2 * Math.PI * 20;
  toTopRing.style.strokeDasharray = RING_LEN;
  const paintToTop = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    toTop.classList.toggle("show", scrollY > innerHeight * 1.2);
    toTopRing.style.strokeDashoffset = RING_LEN * (1 - (max > 0 ? scrollY / max : 0));
  };
  addEventListener("scroll", paintToTop, { passive: true });
  paintToTop();

  /* ---------- Phone: "Now" becomes a self-advancing carousel ---------- */
  const phone = matchMedia("(max-width: 560px)");
  const nowGrid = $("#nowGrid"), nowDots = $("#nowDots"), nowCards = $$(".now__card", nowGrid);
  nowDots.innerHTML = nowCards.map((_, i) => `<button role="tab" aria-label="Item ${i + 1}" data-i="${i}"></button>`).join("");
  let nowIdx = 0, nowHold = 0, nowTouch = false;
  const nowLeft = (c) => c.offsetLeft - nowGrid.offsetLeft - 16;
  const nowGo = (i) => {
    nowIdx = (i + nowCards.length) % nowCards.length;
    nowGrid.scrollTo({ left: nowLeft(nowCards[nowIdx]), behavior: reduced ? "auto" : "smooth" });
  };
  const nowSync = () => {
    // The dot follows whichever card is nearest the left edge, however it got there
    const x = nowGrid.scrollLeft;
    let best = 0;
    nowCards.forEach((c, i) => { if (Math.abs(nowLeft(c) - x) < Math.abs(nowLeft(nowCards[best]) - x)) best = i; });
    nowIdx = best;
    $$("button", nowDots).forEach((b, i) => b.setAttribute("aria-selected", i === best));
  };
  nowGrid.addEventListener("scroll", () => requestAnimationFrame(nowSync), { passive: true });
  nowGrid.addEventListener("touchstart", () => { nowTouch = true; }, { passive: true });
  nowGrid.addEventListener("touchend", () => { nowTouch = false; nowHold = Date.now() + 6000; }, { passive: true });
  nowDots.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) { nowHold = Date.now() + 6000; nowGo(+b.dataset.i); } });
  nowSync();
  setInterval(() => {
    if (!phone.matches || reduced || nowTouch || Date.now() < nowHold || document.hidden) return;
    const r = nowGrid.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) return;
    nowGo(nowIdx + 1);
  }, 4500);

  /* ---------- Touch: the card in the middle of the screen lights up ---------- */
  if (!fine) {
    const centerIO = new IntersectionObserver((entries) => {
      entries.forEach((e) => e.target.classList.toggle("is-centered", e.isIntersecting));
    }, { rootMargin: "-42% 0px -42% 0px" });
    $$(".project, .cap, .now__card, .award, .expertise__col, .about__side .panel").forEach((c) => centerIO.observe(c));
  }

  /* ---------- Case study drawer ---------- */
  const drawer = $("#drawer"), drawerPanel = $(".drawer__panel", drawer), drawerBody = $("#drawerBody");
  let drawerReturn = null;
  const openCase = (i) => {
    const p = D.projects[i], c = p.case;
    drawerBody.innerHTML = `
      <p class="drawer__org">${esc(p.org)}</p>
      <h2 id="drawerTitle">${esc(p.title)}</h2>
      <p class="drawer__lead">${esc(p.desc)}</p>
      <div class="tags">${p.tags.map((t) => `<span>${esc(t)}</span>`).join("")}</div>
      <section><h3><span>01</span>The problem</h3><p>${esc(c.problem)}</p></section>
      <section><h3><span>02</span>What I built</h3><ul class="drawer__list">${c.built.map((b) => `<li>${esc(b)}</li>`).join("")}</ul></section>
      <section><h3><span>03</span>Outcome</h3><ul class="drawer__outcome">${c.outcome.map((o) => `<li>${esc(o)}</li>`).join("")}</ul></section>
      ${p.live ? `<a class="btn btn--primary" href="${p.live}"${ext(p.live)}>${esc(p.liveLabel || "Visit live site")} <span aria-hidden="true">↗</span></a>` : `<p class="drawer__note">Proprietary — source code is not public.</p>`}`;
    drawerReturn = document.activeElement;
    drawer.classList.add("open");
    drawer.setAttribute("aria-hidden", "false");
    drawer.inert = false;
    document.documentElement.classList.add("drawer-open");
    drawerPanel.scrollTop = 0;
    setTimeout(() => drawerPanel.focus(), 60);
  };
  const closeCase = () => {
    if (!drawer.classList.contains("open")) return;
    drawer.classList.remove("open");
    drawer.setAttribute("aria-hidden", "true");
    drawer.inert = true;
    document.documentElement.classList.remove("drawer-open");
    if (drawerReturn) drawerReturn.focus();
  };
  $("#projects").addEventListener("click", (e) => {
    const b = e.target.closest(".case-btn");
    if (b) { e.preventDefault(); openCase(+b.dataset.case); }
  });
  drawer.addEventListener("click", (e) => { if (e.target.closest("[data-close]")) closeCase(); });
  addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeCase();
    // Keep keyboard focus inside the open drawer
    if (e.key === "Tab" && drawer.classList.contains("open")) {
      const f = $$("button, a[href]", drawerPanel);
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });

  /* ---------- Contact actions ---------- */
  const toast = (msg) => {
    let t = $("#toast");
    if (!t) { t = document.createElement("div"); t.id = "toast"; t.className = "toast"; t.setAttribute("role", "status"); document.body.append(t); }
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(t._h);
    t._h = setTimeout(() => t.classList.remove("show"), 2200);
  };
  $("#copyEmail").addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(D.email); toast("Email copied to clipboard"); }
    catch (e) { location.href = `mailto:${D.email}`; }
  });
  // A vCard so visitors can save the contact straight to their phone
  $("#saveContact").addEventListener("click", () => {
    const card = [
      "BEGIN:VCARD", "VERSION:3.0",
      "N:Mishra;Ashutosh;;;", "FN:Ashutosh Mishra",
      "ORG:ReasonateAI Private Limited", "TITLE:Founder & CEO",
      `EMAIL;TYPE=WORK:${D.email}`,
      "URL:https://ashutosh26-uu.github.io/Ashu-portfolio/",
      `X-SOCIALPROFILE;TYPE=linkedin:${D.linkedin}`,
      "ADR;TYPE=WORK:;;;Prayagraj;Uttar Pradesh;;India",
      "NOTE:Founder & CEO — ReasonateAI · Sehatra · RankLao",
      "END:VCARD"
    ].join("\r\n");
    const url = URL.createObjectURL(new Blob([card], { type: "text/vcard" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: "Ashutosh-Mishra.vcf" });
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast("Contact card downloaded");
  });

  /* ---------- Console (press /) ---------- */
  const term = $("#term"), body = $("#termBody"), input = $("#termInput");
  const print = (html) => { body.insertAdjacentHTML("beforeend", html + "\n"); body.scrollTop = body.scrollHeight; };
  const cmds = {
    help: () => ["about", "ventures", "experience", "awards", "stack", "contact", "clear", "exit"]
      .map((c) => `<span class="v">${c}</span>`).join("  "),
    about: () => `Ashutosh Mishra — entrepreneur and systems engineer.
Founder & CEO of ReasonateAI (also CTO), Sehatra and RankLao.
Incubated at TBIF – IIT Ropar · enterprise pilots with Samsung R&D and Tata Elxsi.`,
    ventures: () => D.ventures.map((v) => `<span class="c">▸</span> ${esc(v.name).padEnd(13)}<span class="d">${esc(v.role)} — ${esc(v.sector)}</span>`).join("\n"),
    experience: () => D.experience.map((x) => `<span class="c">▸</span> ${esc(x.role)} <span class="d">· ${esc(x.org)}</span>`).join("\n"),
    awards: () => D.awards.map((a) => `<span class="c">▸</span> ${esc(a.title)} <span class="d">— ${esc(a.result)}</span>`).join("\n"),
    stack: () => D.stack.map(esc).join(", "),
    contact: () => D.contact.map((c) => `<span class="v">${esc(c.label).padEnd(10)}</span><a href="${c.href}"${ext(c.href)}>${esc(c.value)}</a>`).join("\n"),
    clear: () => { body.innerHTML = ""; return null; },
    exit: () => { toggleTerm(false); return null; }
  };
  const toggleTerm = (show) => {
    term.classList.toggle("open", show);
    term.setAttribute("aria-hidden", String(!show));
    term.inert = !show;
    if (show) {
      if (!body.childNodes.length) print(`<span class="c">ashutosh@reasonate</span> <span class="d">— type</span> <span class="v">help</span>`);
      setTimeout(() => input.focus(), 50);
    }
  };
  $("#termForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const v = input.value.trim(); input.value = "";
    if (!v) return;
    print(`<span class="c">❯</span> ${esc(v)}`);
    const fn = cmds[v.toLowerCase()];
    const out = fn ? fn() : `command not found: ${esc(v)} — try <span class="v">help</span>`;
    if (out !== null) print(out);
  });
  $("#termClose").addEventListener("click", () => toggleTerm(false));
  term.addEventListener("click", (e) => { if (e.target === term) toggleTerm(false); });
  addEventListener("keydown", (e) => {
    const typing = /input|textarea/i.test(document.activeElement.tagName);
    if (e.key === "/" && !typing) { e.preventDefault(); toggleTerm(true); }
    if (e.key === "Escape") { toggleTerm(false); setMenu(false); }
  });
})();
