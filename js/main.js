/* =========================================================
   HackMark — interacciones
   ========================================================= */
(() => {
  "use strict";

  const WA_NUMBER = "525579985995";
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const waLink = (text) => `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(text)}`;

  /* ---------- Año del footer ---------- */
  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  /* ---------- Enlaces de WhatsApp con mensaje prellenado ---------- */
  document.querySelectorAll("[data-wa]").forEach((a) => {
    a.href = waLink(a.dataset.wa);
  });

  /* ---------- Header al hacer scroll ---------- */
  const header = document.getElementById("header");
  const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 20);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ---------- Menú móvil ---------- */
  const toggle = document.getElementById("menu-toggle");
  const nav = document.getElementById("nav");
  const setMenu = (open) => {
    nav.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
  };
  toggle.addEventListener("click", () => setMenu(!nav.classList.contains("is-open")));
  nav.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });

  /* ---------- Enlace activo del menú ---------- */
  const navLinks = [...nav.querySelectorAll('a[href^="#"]:not(.btn)')];
  const sectionsById = navLinks
    .map((a) => document.querySelector(a.getAttribute("href")))
    .filter(Boolean);
  const spy = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      navLinks.forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === `#${entry.target.id}`));
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  sectionsById.forEach((s) => spy.observe(s));

  /* ---------- Aparición al hacer scroll ---------- */
  const revealEls = document.querySelectorAll(".reveal");
  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  } else {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealEls.forEach((el) => io.observe(el));
  }

  /* ---------- Pestañas (proceso y planes) ---------- */
  const tabGroups = {};
  document.querySelectorAll("[data-tabs]").forEach((list) => {
    const tabs = [...list.querySelectorAll('[role="tab"]')];
    const select = (name, focus = false) => {
      tabs.forEach((t) => {
        const on = t.dataset.tab === name;
        t.setAttribute("aria-selected", String(on));
        t.tabIndex = on ? 0 : -1;
        if (on && focus) t.focus();
        document.getElementById(t.getAttribute("aria-controls")).hidden = !on;
      });
    };
    tabs.forEach((t, i) => {
      t.addEventListener("click", () => select(t.dataset.tab));
      t.addEventListener("keydown", (e) => {
        if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
        const next = tabs[(i + (e.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length];
        select(next.dataset.tab, true);
      });
    });
    tabGroups[list.dataset.tabs] = select;
  });

  // Los botones del hero abren la pestaña de planes correspondiente
  document.querySelectorAll("[data-tab-target]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const name = btn.dataset.tabTarget;
      tabGroups.planes && tabGroups.planes(name);
      tabGroups.proceso && tabGroups.proceso(name);
    });
  });

  /* ---------- Terminal animada del hero ---------- */
  const term = document.getElementById("terminal");
  const script = [
    { t: "cmd", s: "hackmark scan --target tuempresa.com --owasp" },
    { t: "dim", s: "[*] Reconocimiento de superficie de ataque..." },
    { t: "ok", s: "[+] Puertos y servicios ........... OK" },
    { t: "crit", s: "[!] SQL Injection en /login ....... CRÍTICO" },
    { t: "warn", s: "[!] XSS reflejado en /buscar ...... ALTO" },
    { t: "warn", s: "[!] Cabeceras de seguridad ........ MEDIO" },
    { t: "info", s: "[✓] Reporte generado: reporte_final.pdf" },
    { t: "gap", s: "" },
    { t: "cmd", s: "hackmark build --landing-page --seo" },
    { t: "ok", s: "[✓] Responsive · SEO · HTTPS ...... listo" },
    { t: "ok", s: "[✓] Sitio publicado 🚀" },
  ];

  const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const lineHTML = (l, text) =>
    l.t === "cmd"
      ? `<span class="t-prompt">$</span> <span class="t-cmd">${esc(text)}</span>`
      : `<span class="t-${l.t}">${esc(text)}</span>`;

  if (term) {
    if (reduceMotion) {
      term.innerHTML = script.map((l) => lineHTML(l, l.s)).join("\n") + '\n<span class="t-prompt">$</span> <span class="cursor"></span>';
    } else {
      const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
      const run = async () => {
        while (true) {
          let done = "";
          for (const l of script) {
            if (l.t === "cmd") {
              for (let i = 1; i <= l.s.length; i++) {
                term.innerHTML = done + lineHTML(l, l.s.slice(0, i)) + '<span class="cursor"></span>';
                await sleep(38 + Math.random() * 40);
              }
              await sleep(350);
            } else {
              await sleep(l.t === "gap" ? 300 : 420);
            }
            done += lineHTML(l, l.s) + "\n";
            term.innerHTML = done + '<span class="cursor"></span>';
          }
          term.innerHTML = done + '<span class="t-prompt">$</span> <span class="cursor"></span>';
          await sleep(6000);
        }
      };
      run();
    }
  }

  /* ---------- Formulario → WhatsApp ---------- */
  const form = document.getElementById("contact-form");
  const errorEl = document.getElementById("form-error");
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const f = form.elements;
    const name = f.name.value.trim();
    const service = f.service.value;
    const message = f.message.value.trim();
    f.name.setAttribute("aria-invalid", String(!name));
    f.message.setAttribute("aria-invalid", String(!message));
    if (!name || !message) {
      errorEl.hidden = false;
      (name ? f.message : f.name).focus();
      return;
    }
    errorEl.hidden = true;
    const text = `Hola, soy ${name}. Me interesa: ${service}.\n\n${message}`;
    window.open(waLink(text), "_blank", "noopener");
  });

  /* ---------- Fondo: red de nodos ---------- */
  const canvas = document.getElementById("bg-net");
  if (canvas && !reduceMotion) {
    const ctx = canvas.getContext("2d");
    let w, h, nodes, raf;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const init = () => {
      w = canvas.width = innerWidth * dpr;
      h = canvas.height = innerHeight * dpr;
      const count = Math.min(70, Math.floor((innerWidth * innerHeight) / 22000));
      nodes = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.25 * dpr,
        vy: (Math.random() - 0.5) * 0.25 * dpr,
        c: Math.random() > 0.5 ? "0,255,156" : "0,212,255",
      }));
    };

    const maxDist = 140 * dpr;
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        a.x += a.vx; a.y += a.vy;
        if (a.x < 0 || a.x > w) a.vx *= -1;
        if (a.y < 0 || a.y > h) a.vy *= -1;
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < maxDist) {
            ctx.strokeStyle = `rgba(${a.c},${0.18 * (1 - d / maxDist)})`;
            ctx.lineWidth = dpr;
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          }
        }
        ctx.fillStyle = `rgba(${a.c},0.7)`;
        ctx.beginPath(); ctx.arc(a.x, a.y, 1.6 * dpr, 0, Math.PI * 2); ctx.fill();
      }
      raf = requestAnimationFrame(draw);
    };

    init(); draw();
    let resizeT;
    addEventListener("resize", () => { clearTimeout(resizeT); resizeT = setTimeout(init, 200); });
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) cancelAnimationFrame(raf); else draw();
    });
  }
})();
