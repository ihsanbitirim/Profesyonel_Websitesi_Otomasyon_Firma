/* ============================================================
   Northloop — main.js
   ============================================================ */
(function () {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ------------------------------------------------------------
     1) HERO VIDEO SLOT
     Kling 3.0 animasyonları hazır olduğunda buraya yolları ekleyin.
     Liste doluysa canvas gizlenir ve videolar sırayla döner.
     Örnek:
       const HERO_VIDEOS = [
         "assets/video/hero1.mp4",
         "assets/video/hero2.mp4",
         "assets/video/hero3.mp4",
       ];
  ------------------------------------------------------------ */
  const HERO_VIDEOS = [];

  const video = document.getElementById("heroVideo");
  const canvas = document.getElementById("neural");

  function initHeroVideos() {
    if (!video || HERO_VIDEOS.length === 0) return false;
    let i = 0;
    const play = () => {
      video.src = HERO_VIDEOS[i];
      video.load();
      video.play().catch(() => {});
    };
    // Tek video varsa loop; birden fazlaysa sırayla döndür.
    if (HERO_VIDEOS.length === 1) {
      video.loop = true;
    } else {
      video.loop = false;
      video.addEventListener("ended", () => {
        i = (i + 1) % HERO_VIDEOS.length;
        play();
      });
    }
    video.addEventListener("playing", () => {
      video.classList.add("active");
      if (canvas) canvas.classList.add("hidden");
    }, { once: true });
    play();
    return true;
  }

  /* ------------------------------------------------------------
     2) HERO NEURAL-NETWORK CANVAS (video gelene kadar sahne)
        Elektrik mavisi + beyaz düğümler, akan bağlantı çizgileri.
        Vanilla canvas — React state'e dokunmaz, layout tetiklemez.
  ------------------------------------------------------------ */
  function initNeuralCanvas() {
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let w, h, dpr, nodes = [], raf = null;

    function size() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function build() {
      const count = Math.round(Math.min(120, Math.max(46, (w * h) / 16000)));
      nodes = [];
      for (let i = 0; i < count; i++) {
        nodes.push({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * 0.22,
          vy: (Math.random() - 0.5) * 0.22,
          r: Math.random() * 1.6 + 0.6,
          pulse: Math.random() * Math.PI * 2,
        });
      }
    }

    const LINK = 132;
    function frame() {
      ctx.clearRect(0, 0, w, h);

      // connections
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx = a.x - b.x, dy = a.y - b.y;
          const d = Math.hypot(dx, dy);
          if (d < LINK) {
            const t = 1 - d / LINK;
            ctx.strokeStyle = `rgba(76, 139, 255, ${t * 0.32})`;
            ctx.lineWidth = t * 1.1;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }

      // nodes
      for (const n of nodes) {
        n.x += n.vx; n.y += n.vy;
        if (n.x < 0 || n.x > w) n.vx *= -1;
        if (n.y < 0 || n.y > h) n.vy *= -1;
        n.pulse += 0.02;
        const glow = 0.5 + Math.sin(n.pulse) * 0.35;
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(220, 234, 255, ${0.55 + glow * 0.35})`;
        ctx.shadowColor = "rgba(76, 139, 255, 0.9)";
        ctx.shadowBlur = 8;
        ctx.fill();
        ctx.shadowBlur = 0;
      }
      raf = requestAnimationFrame(frame);
    }

    function start() {
      size();
      build();
      if (reduceMotion) {
        frame();                 // tek kare çiz, döngü yok
        cancelAnimationFrame(raf);
        ctx.clearRect(0, 0, w, h);
        // statik kare için bir kez daha çiz
        for (let i = 0; i < nodes.length; i++) {
          const a = nodes[i];
          for (let j = i + 1; j < nodes.length; j++) {
            const b = nodes[j];
            const d = Math.hypot(a.x - b.x, a.y - b.y);
            if (d < LINK) {
              const t = 1 - d / LINK;
              ctx.strokeStyle = `rgba(76,139,255,${t * 0.3})`;
              ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
            }
          }
        }
        for (const n of nodes) {
          ctx.beginPath(); ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
          ctx.fillStyle = "rgba(220,234,255,0.7)"; ctx.fill();
        }
        return;
      }
      cancelAnimationFrame(raf);
      frame();
    }

    let resizeTimer;
    window.addEventListener("resize", () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(start, 200);
    });

    // Sekme gizliyken döngüyü durdur (pil/perf).
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) { cancelAnimationFrame(raf); }
      else if (!reduceMotion) { frame(); }
    });

    start();
  }

  /* ------------------------------------------------------------
     3) SCROLL REVEAL (IntersectionObserver — scroll listener yok)
  ------------------------------------------------------------ */
  function initReveal() {
    const els = document.querySelectorAll(".reveal");
    if (reduceMotion || !("IntersectionObserver" in window)) {
      els.forEach((el) => el.classList.add("in"));
      return;
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { threshold: 0.16, rootMargin: "0px 0px -8% 0px" });
    els.forEach((el) => io.observe(el));
  }

  /* ------------------------------------------------------------
     4) NAV — arka planı sentinel ile aç/kapat (scroll listener yok)
  ------------------------------------------------------------ */
  function initNav() {
    const nav = document.getElementById("nav");
    const sentinel = document.getElementById("top-sentinel");
    if (nav && sentinel && "IntersectionObserver" in window) {
      const io = new IntersectionObserver(
        ([e]) => nav.classList.toggle("scrolled", !e.isIntersecting),
        { rootMargin: "-72px 0px 0px 0px" }
      );
      io.observe(sentinel);
    }

    const toggle = document.getElementById("navToggle");
    const menu = document.getElementById("mobileMenu");
    if (toggle && menu) {
      toggle.addEventListener("click", () => {
        const open = menu.hasAttribute("hidden");
        if (open) { menu.removeAttribute("hidden"); }
        else { menu.setAttribute("hidden", ""); }
        toggle.setAttribute("aria-expanded", String(open));
        toggle.innerHTML = open ? '<i class="ph ph-x"></i>' : '<i class="ph ph-list"></i>';
      });
      menu.querySelectorAll("a").forEach((a) =>
        a.addEventListener("click", () => {
          menu.setAttribute("hidden", "");
          toggle.setAttribute("aria-expanded", "false");
          toggle.innerHTML = '<i class="ph ph-list"></i>';
        })
      );
    }
  }

  /* ------------------------------------------------------------
     5) STAT COUNTERS (görünür olunca say)
  ------------------------------------------------------------ */
  function initCounters() {
    const nums = document.querySelectorAll(".stat-num[data-count]");
    if (!nums.length) return;
    if (reduceMotion || !("IntersectionObserver" in window)) {
      nums.forEach((n) => (n.textContent = n.dataset.count + (n.dataset.suffix || "")));
      return;
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        const el = e.target;
        io.unobserve(el);
        const target = parseFloat(el.dataset.count);
        const suffix = el.dataset.suffix || "";
        const dur = 1400;
        const t0 = performance.now();
        const tick = (now) => {
          const p = Math.min((now - t0) / dur, 1);
          const eased = 1 - Math.pow(1 - p, 3);
          el.textContent = Math.round(target * eased) + suffix;
          if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      });
    }, { threshold: 0.5 });
    nums.forEach((n) => io.observe(n));
  }

  /* ------------------------------------------------------------
     6) CTA FORM (istemci-taraflı doğrulama + geri bildirim)
  ------------------------------------------------------------ */
  function initForm() {
    const form = document.getElementById("ctaForm");
    const status = document.getElementById("ctaStatus");
    if (!form) return;
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const email = form.email.value.trim();
      const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
      if (!ok) {
        status.style.color = "#ff8080";
        status.textContent = "Lütfen geçerli bir iş e-postası girin.";
        form.email.focus();
        return;
      }
      status.style.color = "";
      status.textContent = "Teşekkürler. En kısa sürede size dönüş yapacağız.";
      form.reset();
    });
  }

  /* ------------------------------------------------------------ */
  document.addEventListener("DOMContentLoaded", () => {
    const usingVideo = initHeroVideos();
    if (!usingVideo) initNeuralCanvas();
    initReveal();
    initNav();
    initCounters();
    initForm();
  });
})();
