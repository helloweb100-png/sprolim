/* ==========================================================================
   SPROLIM · script.js
   Todo el contenido es visible por defecto; estas animaciones solo lo mejoran.
   ========================================================================== */

/* Número de WhatsApp (único lugar donde vive). Formato: 52 + 10 dígitos.
   Si se deja vacío, los botones y el formulario de WhatsApp se ocultan solos. */
const WHATSAPP_NUMBER = "525568957838";

(function () {
  "use strict";
  window.__sprolimReady = true;

  /* ---------- utilidades ---------- */
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const html = document.documentElement;
  const RM = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const FINE = window.matchMedia("(pointer: fine)").matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = (t) => 1 - Math.pow(1 - t, 3);
  const HAS_WA = /^\d{10,15}$/.test(String(WHATSAPP_NUMBER || ""));
  const waUrl = (msg) => "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(msg);
  const safe = (fn, name) => { try { fn(); } catch (e) { if (window.console) console.warn("[Sprolim] " + (name || fn.name), e); } };
  const A = () => window.anime;
  const updaters = [];

  /* ---------- WhatsApp: enlaces y respaldo si falta el número ---------- */
  function initWA() {
    if (!HAS_WA) {
      html.classList.add("no-wa");
      $$(".wa-only").forEach((el) => { el.hidden = true; });
      $$(".nowa-only").forEach((el) => { el.hidden = false; });
      return;
    }
    $$("[data-wa-msg]").forEach((a) => {
      a.href = waUrl(a.dataset.waMsg.trim());
      a.target = "_blank";
      a.rel = "noopener";
    });
  }

  /* ---------- Cargador (≤ 2.3 s) ---------- */
  function initLoader() {
    const L = $("#loader");
    if (!L) { html.classList.remove("loading"); return; }
    const lb = $("#lb"), pct = $("#pct");
    const t0 = performance.now(), DUR = 1400;
    let finished = false;
    function tick(now) {
      const t = clamp((now - t0) / DUR);
      const e = 1 - Math.pow(1 - t, 2);
      if (lb) lb.style.setProperty("--p", (e * 100).toFixed(1) + "%");
      if (pct) pct.textContent = String(Math.round(e * 100)).padStart(3, "0");
      if (t < 1 && !finished) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
    setTimeout(() => { if (lb) lb.classList.add("is-pop"); if (pct) pct.textContent = "100"; }, 1450);
    function finish() {
      if (finished) return;
      finished = true;
      html.classList.remove("loading");
      L.classList.add("is-done");
      setTimeout(() => L.classList.add("is-gone"), 700);
      safe(heroIntro, "heroIntro");
    }
    setTimeout(finish, 1650);
    setTimeout(() => { L.classList.add("is-gone"); html.classList.remove("loading"); }, 2300);
  }

  function heroIntro() {
    const a = A();
    if (a && !RM) {
      a({ targets: ".stage__intro", scale: [0.92, 1], duration: 1500, easing: "easeOutElastic(1, .8)" });
      a({ targets: ".hero__spark", opacity: [0, 1], delay: a.stagger(200, { start: 700 }), duration: 800, easing: "easeOutQuad" });
    }
  }

  /* ---------- Encabezado, progreso y menú ---------- */
  function initHeader() {
    const hdr = $("#hdr"), burger = $("#burger"), menu = $("#menu"), bar = $(".progress");
    let lastY = window.scrollY;
    function onScroll() {
      const y = window.scrollY, max = document.documentElement.scrollHeight - window.innerHeight;
      if (bar) bar.style.setProperty("--sp", max > 0 ? (y / max).toFixed(4) : 0);
      if (hdr && !html.classList.contains("menu-open")) {
        if (y > lastY + 6 && y > 140) hdr.classList.add("is-hidden");
        else if (y < lastY - 6 || y < 140) hdr.classList.remove("is-hidden");
      }
      lastY = y;
    }
    updaters.push(onScroll);
    function setMenu(open) {
      if (!burger || !menu) return;
      burger.setAttribute("aria-expanded", String(open));
      burger.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
      menu.classList.toggle("is-open", open);
      menu.setAttribute("aria-hidden", String(!open));
      html.classList.toggle("menu-open", open);
      if (open && hdr) hdr.classList.remove("is-hidden");
    }
    if (burger) burger.addEventListener("click", () => setMenu(burger.getAttribute("aria-expanded") !== "true"));
    if (menu) menu.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });
    window.addEventListener("resize", () => { if (window.innerWidth >= 1024) setMenu(false); });
  }

  /* ---------- Cursor de burbuja + botones magnéticos + tilt ---------- */
  function initPointerFx() {
    if (!FINE || RM) return;
    const cur = $(".cursor");
    if (cur) {
      let tx = -100, ty = -100, cx = -100, cy = -100, active = false;
      window.addEventListener("pointermove", (e) => {
        tx = e.clientX; ty = e.clientY;
        if (!active) { active = true; html.classList.add("has-cursor"); cx = tx; cy = ty; requestAnimationFrame(loop); }
        const hov = e.target.closest && e.target.closest("a,button,[role=slider],label.chipx,input,textarea,.card");
        cur.classList.toggle("is-hover", !!hov);
      }, { passive: true });
      document.addEventListener("pointerleave", () => { cur.style.opacity = 0; });
      document.addEventListener("pointerenter", () => { cur.style.opacity = ""; });
      const loop = () => {
        cx = lerp(cx, tx, 0.2); cy = lerp(cy, ty, 0.2);
        cur.style.transform = "translate3d(" + cx.toFixed(1) + "px," + cy.toFixed(1) + "px,0)";
        requestAnimationFrame(loop);
      };
    }
    $$("[data-magnet]").forEach((b) => {
      b.addEventListener("pointermove", (e) => {
        const r = b.getBoundingClientRect();
        const dx = clamp((e.clientX - (r.left + r.width / 2)) * 0.2, -8, 8);
        const dy = clamp((e.clientY - (r.top + r.height / 2)) * 0.25, -6, 6);
        b.style.transform = "translate(" + dx.toFixed(1) + "px," + dy.toFixed(1) + "px)";
      });
      b.addEventListener("pointerleave", () => { b.style.transform = ""; });
    });
    $$("[data-tilt]").forEach((t) => {
      t.addEventListener("pointermove", (e) => {
        const r = t.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        t.style.transform = "perspective(800px) rotateX(" + (-y * 7).toFixed(2) + "deg) rotateY(" + (x * 9).toFixed(2) + "deg) translateZ(0)";
      });
      t.addEventListener("pointerleave", () => { t.style.transform = ""; });
    });
  }

  /* ---------- Revelado con respaldo por geometría ---------- */
  function initReveal() {
    const els = $$("[data-reveal],.mask,.mf");
    const show = (el) => el.classList.add("is-in");
    let io = null;
    if ("IntersectionObserver" in window) {
      io = new IntersectionObserver((entries) => {
        entries.forEach((e) => { if (e.isIntersecting) { show(e.target); io.unobserve(e.target); } });
      }, { threshold: 0.12 });
      els.forEach((el) => io.observe(el));
    } else {
      els.forEach(show);
    }
    function geo() {
      const vh = window.innerHeight;
      els.forEach((el) => {
        if (el.classList.contains("is-in")) return;
        const r = el.getBoundingClientRect();
        if (r.top < vh * 0.94 && r.bottom > 0) show(el);
      });
    }
    let ticking = false;
    const queue = () => { if (ticking) return; ticking = true; requestAnimationFrame(() => { ticking = false; geo(); }); };
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    setTimeout(geo, 600);
    setTimeout(geo, 2000);
    setTimeout(() => { if (!io) els.forEach(show); }, 4000);
    geo();
  }

  /* ---------- Burbujas (canvas) ---------- */
  function createBubbles(canvas, o) {
    if (!canvas || !canvas.getContext) return null;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    const opt = Object.assign({ count: 20, min: 8, max: 60, host: canvas.parentElement, watch: canvas, interactive: false, speed: 1, alpha: 1 }, o);
    let W = 0, H = 0, list = [], pops = [], running = false, last = 0, t = 0;
    const ptr = { x: -9999, y: -9999, on: false };

    function size() {
      const r = canvas.getBoundingClientRect();
      if (!r.width || !r.height) return false;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = r.width; H = r.height;
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      return true;
    }
    function make(init) {
      const r = opt.min + Math.pow(Math.random(), 2.4) * (opt.max - opt.min);
      return { bx: Math.random() * W, y: init ? Math.random() * H : H + r + Math.random() * 120, r, v: (14 + r * 0.45) * (0.6 + Math.random() * 0.7) * opt.speed, ph: Math.random() * 6.283, amp: 5 + Math.random() * 20, f: 0.4 + Math.random() * 0.6, px: 0 };
    }
    function build() { list = []; for (let i = 0; i < opt.count; i++) list.push(make(true)); }
    function bx(b) { return b.bx + Math.sin(t * b.f + b.ph) * b.amp + b.px; }

    function drawBubble(b, x, y) {
      const a = opt.alpha * (b.r > 60 ? 0.75 : 1);
      const g = ctx.createRadialGradient(x - b.r * 0.35, y - b.r * 0.35, b.r * 0.05, x, y, b.r);
      g.addColorStop(0, "rgba(255,255,255," + (0.55 * a) + ")");
      g.addColorStop(0.4, "rgba(255,255,255," + (0.1 * a) + ")");
      g.addColorStop(1, "rgba(76,195,255," + (0.16 * a) + ")");
      const blur = b.r > 60 && "filter" in ctx;
      if (blur) ctx.filter = "blur(1.5px)";
      ctx.beginPath(); ctx.arc(x, y, b.r, 0, 6.2832); ctx.fillStyle = g; ctx.fill();
      const hue = 190 + 150 * Math.sin(t * 0.5 + b.ph);
      ctx.lineWidth = Math.max(1, b.r * 0.04);
      ctx.strokeStyle = "hsla(" + hue.toFixed(0) + ",90%,70%," + (0.6 * a) + ")";
      ctx.stroke();
      ctx.beginPath(); ctx.ellipse(x - b.r * 0.35, y - b.r * 0.38, b.r * 0.22, b.r * 0.12, -0.7, 0, 6.2832);
      ctx.fillStyle = "rgba(255,255,255," + (0.7 * a) + ")"; ctx.fill();
      if (blur) ctx.filter = "none";
    }
    function render() {
      ctx.clearRect(0, 0, W, H);
      list.forEach((b) => drawBubble(b, bx(b), b.y));
      pops.forEach((p) => {
        const e = p.life;
        ctx.globalAlpha = clamp(1 - e);
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (1 + e * 1.1), 0, 6.2832);
        ctx.lineWidth = 2; ctx.strokeStyle = "rgba(255,255,255,.9)"; ctx.stroke();
        for (let i = 0; i < 6; i++) {
          const ang = (i / 6) * 6.2832 + 0.4, d = p.r * (0.6 + e * 1.4);
          ctx.beginPath(); ctx.arc(p.x + Math.cos(ang) * d, p.y + Math.sin(ang) * d + e * 14, Math.max(1.5, 4 - e * 3), 0, 6.2832);
          ctx.fillStyle = "rgba(76,195,255,.9)"; ctx.fill();
        }
        ctx.globalAlpha = 1;
      });
    }
    function step(dt) {
      t += dt;
      const decay = Math.pow(0.2, dt);
      list.forEach((b, i) => {
        b.y -= b.v * dt;
        if (opt.interactive && ptr.on) {
          const x = bx(b), dx = x - ptr.x, dy = b.y - ptr.y, d = Math.hypot(dx, dy), lim = b.r + 110;
          if (d < lim && d > 0.1) { const f = (1 - d / lim) * 260 * dt; b.px += (dx / d) * f; b.y += (dy / d) * f * 0.6; }
        }
        b.px *= decay;
        if (b.y < -b.r - 20) { const n = make(false); list[i] = n; }
      });
      pops = pops.filter((p) => { p.life += dt * 1.8; return p.life < 1; });
    }
    function frame(now) {
      if (!running) return;
      const dt = Math.min((now - last) / 1000, 0.05); last = now;
      step(dt); render();
      requestAnimationFrame(frame);
    }
    function start() { if (running || RM) return; running = true; last = performance.now(); requestAnimationFrame(frame); }
    function stop() { running = false; }

    function init() {
      if (!size()) return false;
      build(); render();
      return true;
    }
    let ready = init();
    if (opt.interactive && opt.host && !RM) {
      opt.host.addEventListener("pointermove", (e) => {
        const r = canvas.getBoundingClientRect();
        ptr.x = e.clientX - r.left; ptr.y = e.clientY - r.top; ptr.on = true;
      }, { passive: true });
      opt.host.addEventListener("pointerleave", () => { ptr.on = false; });
      opt.host.addEventListener("pointerdown", (e) => {
        if (e.target.closest && e.target.closest("a,button,input,label,textarea,select,[role=slider]")) return;
        const r = canvas.getBoundingClientRect();
        const x = e.clientX - r.left, y = e.clientY - r.top;
        let best = -1, bd = 1e9;
        list.forEach((b, i) => { const d = Math.hypot(bx(b) - x, b.y - y); if (d < b.r && d < bd) { bd = d; best = i; } });
        if (best >= 0) {
          const b = list[best];
          pops.push({ x: bx(b), y: b.y, r: b.r, life: 0 });
          list[best] = make(false);
        }
      });
    }
    if ("ResizeObserver" in window) {
      let rt;
      new ResizeObserver(() => {
        clearTimeout(rt);
        rt = setTimeout(() => {
          if (!ready) { ready = init(); return; }
          size(); list.forEach((b) => { if (b.bx > W) b.bx = Math.random() * W; }); if (RM) render();
        }, 120);
      }).observe(canvas);
    }
    if ("IntersectionObserver" in window) {
      new IntersectionObserver((es) => { es.forEach((e) => { e.isIntersecting ? start() : stop(); }); }, { threshold: 0 }).observe(opt.watch || canvas);
    } else { start(); }
    return { start, stop };
  }

  function initBubbles() {
    const small = window.innerWidth < 768;
    const hero = $(".hero");
    createBubbles($("#bubbles-hero"), { count: small ? 18 : 40, min: 8, max: 90, host: hero, watch: hero, interactive: true });
    const portal = $("#portal");
    createBubbles($("#bubbles-portal"), { count: small ? 12 : 22, min: 6, max: 46, host: portal, watch: portal, alpha: 0.9, speed: 0.8 });
    createBubbles($("#bubbles-method"), { count: small ? 10 : 20, min: 5, max: 34, host: $("#metodo"), watch: $("#metodo"), alpha: 0.7, speed: 0.7 });
    createBubbles($("#bubbles-contact"), { count: small ? 12 : 24, min: 5, max: 40, host: $("#contacto"), watch: $("#contacto"), alpha: 0.7, speed: 0.8 });
  }

  /* ---------- Hero: ruleta y escenario 3D ---------- */
  function initHero() {
    const list = $("#roulette");
    if (list && !RM) {
      const n = list.children.length; let i = 0;
      setInterval(() => { i = (i + 1) % n; list.style.setProperty("--ri", i); }, 2200);
    }
    const stage = $("#stage"), tilt = $("#stageTilt"), hero = $(".hero");
    if (stage && tilt && FINE && !RM && hero) {
      let tx = 0, ty = 0, cx = 0, cy = 0, run = false, visible = true;
      new IntersectionObserver((es) => { visible = es[0].isIntersecting; if (visible) kick(); }).observe(hero);
      hero.addEventListener("pointermove", (e) => {
        tx = (e.clientX / window.innerWidth - 0.5) * 2; ty = (e.clientY / window.innerHeight - 0.5) * 2; kick();
      }, { passive: true });
      hero.addEventListener("pointerleave", () => { tx = 0; ty = 0; kick(); });
      function kick() { if (!run && visible) { run = true; requestAnimationFrame(loop); } }
      function loop() {
        cx = lerp(cx, tx, 0.08); cy = lerp(cy, ty, 0.08);
        tilt.style.setProperty("--ry", (cx * 10).toFixed(2) + "deg");
        tilt.style.setProperty("--rx", (-cy * 10).toFixed(2) + "deg");
        if (visible && (Math.abs(cx - tx) > 0.002 || Math.abs(cy - ty) > 0.002)) requestAnimationFrame(loop); else run = false;
      }
    }
  }

  /* ---------- Marquee reactivo al scroll ---------- */
  function initMarquee() {
    const sec = $(".mq");
    if (!sec || RM) return;
    const rows = $$(".mq__row", sec).map((row) => ({ row, tr: $(".mq__track", row), dir: row.dataset.dir === "r" ? 1 : -1, pos: 0, gw: 0 }));
    function measure() { rows.forEach((o) => { o.gw = o.tr.firstElementChild.getBoundingClientRect().width; }); }
    measure();
    window.addEventListener("resize", measure);
    sec.classList.add("mq--js");
    let vel = 0, lastY = window.scrollY, last = performance.now(), running = false, visible = true;
    function frame(now) {
      if (!visible) { running = false; return; }
      const dt = Math.min((now - last) / 1000, 0.05); last = now;
      const y = window.scrollY, inst = dt > 0 ? (y - lastY) / dt : 0; lastY = y;
      vel = lerp(vel, inst, 0.12);
      const speed = 70 + Math.min(Math.abs(vel) * 0.35, 520);
      const skew = clamp(-vel / 140, -9, 9);
      rows.forEach((o) => {
        if (!o.gw) return;
        o.pos += o.dir * speed * dt;
        const x = ((o.pos % o.gw) + o.gw) % o.gw - o.gw;
        o.tr.style.transform = "translate3d(" + x.toFixed(1) + "px,0,0) skewX(" + skew.toFixed(2) + "deg)";
      });
      requestAnimationFrame(frame);
    }
    new IntersectionObserver((es) => {
      visible = es[0].isIntersecting;
      if (visible && !running) { running = true; last = performance.now(); lastY = window.scrollY; requestAnimationFrame(frame); }
    }).observe(sec);
  }

  /* ---------- Promesas: tarjetas apiladas + cuenta ---------- */
  function initPromesas() {
    const cards = $$(".pcard");
    if (cards.length && !RM) {
      updaters.push(() => {
        cards.forEach((c, i) => {
          const next = cards[i + 1];
          if (!next) return;
          const cr = c.getBoundingClientRect(), nr = next.getBoundingClientRect();
          const p = clamp((cr.height + 20 - (nr.top - cr.top)) / cr.height);
          c.style.transform = p > 0 ? "scale(" + (1 - 0.06 * p).toFixed(4) + ")" : "";
          c.style.filter = p > 0 ? "brightness(" + (1 - 0.04 * p).toFixed(3) + ")" : "";
        });
      });
    }
    const cnt = $(".count");
    if (cnt && "IntersectionObserver" in window) {
      const io = new IntersectionObserver((es) => {
        if (!es[0].isIntersecting) return;
        io.disconnect();
        const target = +cnt.dataset.count || 4;
        const a = A();
        if (a && !RM) {
          const o = { v: 0 };
          a({ targets: o, v: target, round: 1, duration: 1400, easing: "easeOutExpo", update: () => { cnt.textContent = o.v; } });
        } else if (!RM) {
          const s = performance.now();
          const f = (n) => { const t = clamp((n - s) / 1400); cnt.textContent = Math.round(target * ease(t)); if (t < 1) requestAnimationFrame(f); };
          requestAnimationFrame(f);
        }
      }, { threshold: 0.6 });
      io.observe(cnt);
    }
  }

  /* ---------- Servicios: carrusel horizontal anclado ---------- */
  function initServices() {
    const sec = $("#servicios"), pin = $("#svcPin"), track = $("#svcTrack"), view = $("#svcView");
    if (!sec || !pin || !track || RM) return;
    const cards = $$(".card", track), counter = $("#svcCount"), bar = $("#svcBar");
    const mq = window.matchMedia("(min-width: 1024px)");
    let pinned = false, dist = 0;
    function measure() {
      const want = mq.matches;
      if (want !== pinned) {
        pinned = want;
        sec.classList.toggle("svc--pinned", pinned);
        if (pinned) { view.scrollLeft = 0; view.removeAttribute("tabindex"); } else {
          track.style.transform = ""; cards.forEach((c) => { c.style.transform = ""; });
          pin.style.removeProperty("--pin-h"); view.setAttribute("tabindex", "0");
        }
      }
      if (pinned) {
        dist = Math.max(0, track.scrollWidth - window.innerWidth);
        pin.style.setProperty("--pin-h", (dist + window.innerHeight) + "px");
      }
    }
    function update() {
      if (!pinned) return;
      const r = pin.getBoundingClientRect(), total = Math.max(1, pin.offsetHeight - window.innerHeight);
      const p = clamp(-r.top / total);
      track.style.transform = "translate3d(" + (-p * dist).toFixed(1) + "px,0,0)";
      const vw = window.innerWidth; let best = 0, bd = 1e9;
      cards.forEach((c, i) => {
        const cr = c.getBoundingClientRect(), d = (cr.left + cr.width / 2 - vw / 2) / (vw / 2);
        const near = 1 - clamp(Math.abs(d) * 1.4);
        c.style.transform = "perspective(1000px) rotateY(" + clamp(-d * 8, -6, 6).toFixed(2) + "deg) scale(" + (1 + 0.04 * near).toFixed(3) + ")";
        if (Math.abs(d) < bd) { bd = Math.abs(d); best = i; }
      });
      if (counter) counter.textContent = "0" + (best + 1) + " / 0" + cards.length;
      if (bar) bar.style.setProperty("--sp2", (p * 100).toFixed(1) + "%");
      if (bar && bar.parentElement) bar.parentElement.style.setProperty("--sp2", (p * 100).toFixed(1) + "%");
    }
    measure(); update();
    updaters.push(update);
    const re = () => { measure(); update(); };
    window.addEventListener("resize", re);
    window.addEventListener("load", re);
    if ("ResizeObserver" in window) new ResizeObserver(re).observe(track);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(re);
  }

  /* ---------- Slider de limpieza ---------- */
  function initCompare() {
    const cmp = $("#cmp"), handle = $("#cmpHandle"), wrap = $("#cmpWrap");
    if (!cmp || !handle) return;
    let pos = 50, dragging = false, interacted = false, visible = false, phase = "wait", t0 = 0;
    function set(v) {
      pos = clamp(v, 0, 100);
      cmp.style.setProperty("--pos", pos.toFixed(2) + "%");
      handle.setAttribute("aria-valuenow", String(Math.round(pos)));
    }
    function fromEvent(e) { const r = cmp.getBoundingClientRect(); set(((e.clientX - r.left) / r.width) * 100); }
    cmp.addEventListener("pointerdown", (e) => {
      dragging = true; interacted = true;
      try { cmp.setPointerCapture(e.pointerId); } catch (err) { /* noop */ }
      fromEvent(e);
    });
    cmp.addEventListener("pointermove", (e) => { if (dragging) fromEvent(e); });
    const end = () => { dragging = false; };
    cmp.addEventListener("pointerup", end);
    cmp.addEventListener("pointercancel", end);
    handle.addEventListener("keydown", (e) => {
      const k = e.key; let handled = true;
      if (k === "ArrowLeft" || k === "ArrowDown") set(pos - 5);
      else if (k === "ArrowRight" || k === "ArrowUp") set(pos + 5);
      else if (k === "Home") set(0);
      else if (k === "End") set(100);
      else handled = false;
      if (handled) { e.preventDefault(); interacted = true; }
    });
    if (wrap && FINE && !RM) {
      wrap.addEventListener("pointermove", (e) => {
        const r = wrap.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        cmp.style.setProperty("--cry", (x * 6).toFixed(2) + "deg"); cmp.style.setProperty("--crx", (-y * 5).toFixed(2) + "deg");
      });
      wrap.addEventListener("pointerleave", () => { cmp.style.setProperty("--cry", "0deg"); cmp.style.setProperty("--crx", "0deg"); });
    }
    if (RM) return;
    function frame(now) {
      if (!visible) return;
      if (interacted) return;
      if (phase === "sweep") {
        const t = clamp((now - t0) / 2600);
        // 0 → 100 → 50
        const v = t < 0.6 ? lerp(0, 100, ease(t / 0.6)) : lerp(100, 50, ease((t - 0.6) / 0.4));
        set(v);
        if (t >= 1) { phase = "idle"; t0 = now; }
      } else if (phase === "idle") {
        set(50 + 4 * Math.sin(((now - t0) / 5000) * 6.2832));
      }
      requestAnimationFrame(frame);
    }
    new IntersectionObserver((es) => {
      visible = es[0].isIntersecting;
      if (visible) { if (phase === "wait") { phase = "sweep"; } t0 = performance.now(); requestAnimationFrame(frame); }
    }, { threshold: 0.35 }).observe(cmp);
  }

  /* ---------- Portal de zoom ---------- */
  function initPortal() {
    const wrap = $("#portal"), clip = $("#portalClip"), card = $("#portalCard");
    if (!wrap || !clip || RM) return;
    const words = $$(".pw", wrap);
    updaters.push(() => {
      const r = wrap.getBoundingClientRect(), total = Math.max(1, wrap.offsetHeight - window.innerHeight);
      const p = clamp(-r.top / total);
      const e = ease(clamp(p / 0.5));
      const mobile = window.innerWidth < 768;
      clip.style.setProperty("--iy", lerp(mobile ? 14 : 18, 0, e).toFixed(2) + "%");
      clip.style.setProperty("--ix", lerp(mobile ? 8 : 22, 0, e).toFixed(2) + "%");
      clip.style.setProperty("--r", lerp(40, 0, e).toFixed(1) + "px");
      if (card) card.style.setProperty("--cs", lerp(0.8, 1, e).toFixed(3));
      const n = words.length, wp = clamp((p - 0.18) / 0.55);
      words.forEach((w, i) => { w.style.opacity = (0.15 + 0.85 * clamp(wp * (n + 1) - i)).toFixed(3); });
      clip.style.setProperty("--co", clamp((p - 0.8) / 0.15).toFixed(3));
      const cta = $("#portalCta");
      if (cta) cta.style.pointerEvents = p > 0.78 ? "" : "none";
    });
  }

  /* ---------- Manifiesto con palabras que se encienden ---------- */
  function splitWords(el) {
    Array.from(el.childNodes).forEach((n) => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach((tok) => {
          if (!tok) return;
          if (/^\s+$/.test(tok)) frag.appendChild(document.createTextNode(tok));
          else { const s = document.createElement("span"); s.className = "word"; s.textContent = tok; frag.appendChild(s); }
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1) splitWords(n);
    });
  }
  function initManifesto() {
    const txt = $("#mfText"), sec = $("#manifiesto");
    if (!txt || !sec) return;
    splitWords(txt);
    const words = $$(".word", txt), sparks = $$(".mf__spark", sec);
    if (!RM) {
      updaters.push(() => {
        const r = sec.getBoundingClientRect(), vh = window.innerHeight;
        const p = clamp((vh * 0.8 - r.top) / (r.height * 0.85));
        const n = words.length;
        words.forEach((w, i) => {
          const x = clamp(p * (n + 5) - i);
          w.style.color = "rgb(" + Math.round(lerp(183, 11, x)) + "," + Math.round(lerp(200, 43, x)) + "," + Math.round(lerp(227, 107, x)) + ")";
        });
        const mid = r.top + r.height / 2 - vh / 2;
        sparks.forEach((s) => { s.style.transform = "translateY(" + (mid * parseFloat(s.dataset.speed || 0.1)).toFixed(1) + "px)"; });
      });
    }
  }

  /* ---------- Método: línea que se dibuja ---------- */
  function initTimeline() {
    const tl = $("#tl"), fill = $("#tlFill"), steps = $$(".step");
    if (!tl || RM) return;
    updaters.push(() => {
      const r = tl.getBoundingClientRect(), vh = window.innerHeight;
      const p = clamp((vh * 0.62 - r.top) / r.height);
      if (fill) fill.style.strokeDashoffset = (1 - p).toFixed(4);
      steps.forEach((s) => {
        const n = $(".step__node", s).getBoundingClientRect();
        const reach = n.top + n.height / 2 < vh * 0.62;
        if (reach !== s.classList.contains("reached")) {
          s.classList.toggle("reached", reach);
          const a = A();
          if (reach && a) a({ targets: $(".step__sp", s), scale: [1, 1.9, 1], rotate: "+=90", duration: 700, easing: "easeOutQuad" });
        }
      });
    });
  }

  /* ---------- Preguntas ---------- */
  function initFaq() {
    $$(".faq__q").forEach((btn) => {
      btn.addEventListener("click", () => {
        const open = btn.getAttribute("aria-expanded") === "true";
        btn.setAttribute("aria-expanded", String(!open));
      });
    });
  }

  /* ---------- Formulario → WhatsApp ---------- */
  function initForm() {
    const form = $("#quote");
    if (!form) return;
    const name = $("#f-name"), err = $("#f-name-err"), det = $("#f-det"), btn = $("button[type=submit]", form);
    name.addEventListener("input", () => { name.removeAttribute("aria-invalid"); err.hidden = true; });
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!HAS_WA) return;
      const n = name.value.trim();
      if (!n) {
        name.setAttribute("aria-invalid", "true"); err.hidden = false; name.focus(); return;
      }
      const servicios = $$("input[name=servicio]:checked", form).map((i) => i.value);
      const detalle = det.value.trim();
      const msg = "Hola Sprolim, soy " + n + ". Quiero cotizar: " + (servicios.length ? servicios.join(", ") : "información de sus servicios") + "." + (detalle ? " " + detalle : "");
      const url = waUrl(msg);
      const w = window.open(url, "_blank");
      if (w) { try { w.opener = null; } catch (x) { /* noop */ } } else { window.location.href = url; }
      if (btn && !RM) {
        for (let i = 0; i < 8; i++) {
          const s = document.createElement("i");
          s.className = "bparticle"; s.style.setProperty("--a", (i * 45) + "deg"); btn.appendChild(s);
          setTimeout(() => s.remove(), 800);
        }
      }
    });
  }

  /* ---------- Pie ---------- */
  function initFooter() {
    const word = $("#ftWord"), top = $("#toTop");
    if (top) top.addEventListener("click", () => window.scrollTo({ top: 0, behavior: RM ? "auto" : "smooth" }));
    if (word && !RM) {
      updaters.push(() => {
        const r = word.getBoundingClientRect(), vh = window.innerHeight;
        const p = clamp((vh - r.top) / (r.height * 1.1));
        word.style.setProperty("--fill", (p * 100).toFixed(1) + "%");
      });
    }
  }

  /* ---------- Botón flotante: burbuja de ayuda ---------- */
  function initWaTip() {
    const wa = $("#waFloat");
    if (!wa || !HAS_WA) return;
    setTimeout(() => wa.classList.add("show-tip"), 4000);
    setTimeout(() => wa.classList.remove("show-tip"), 9000);
  }

  /* ---------- bucle de scroll ---------- */
  function initScrollLoop() {
    let ticking = false;
    const run = () => { ticking = false; updaters.forEach((fn) => safe(fn, "scroll")); };
    const queue = () => { if (ticking) return; ticking = true; requestAnimationFrame(run); };
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    window.addEventListener("load", queue);
    run();
  }

  /* ---------- arranque ---------- */
  function boot() {
    safe(initWA, "wa");
    safe(initLoader, "loader");
    safe(initHeader, "header");
    safe(initReveal, "reveal");
    safe(initPointerFx, "pointer");
    safe(initHero, "hero");
    safe(initBubbles, "bubbles");
    safe(initMarquee, "marquee");
    safe(initPromesas, "promesas");
    safe(initServices, "servicios");
    safe(initCompare, "compare");
    safe(initPortal, "portal");
    safe(initManifesto, "manifiesto");
    safe(initTimeline, "timeline");
    safe(initFaq, "faq");
    safe(initForm, "form");
    safe(initFooter, "footer");
    safe(initWaTip, "watip");
    if (!RM) html.classList.add("js-scrub");
    safe(initScrollLoop, "scroll");
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
