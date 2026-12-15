/* =====================================================================
   Ayesha Bashir — site behaviour
   Mobile menu · scroll reveal · timeline draw-in · network animation ·
   counters · typed tagline · settings from config.js · footer year
   ===================================================================== */
(function () {
  "use strict";

  var doc = document.documentElement;
  doc.classList.remove("no-js");
  doc.classList.add("js");

  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var cfg = window.SITE_CONFIG || {};

  /* ---------- footer year ---------- */
  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });

  /* ---------- mobile navigation ---------- */
  var toggle = document.querySelector(".nav-toggle");
  var header = document.querySelector(".site-header");
  if (toggle && header) {
    var setOpen = function (open) {
      header.classList.toggle("nav-open", open);
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    };
    toggle.addEventListener("click", function () {
      setOpen(!header.classList.contains("nav-open"));
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && header.classList.contains("nav-open")) { setOpen(false); toggle.focus(); }
    });
    header.querySelectorAll(".nav-list a").forEach(function (a) {
      a.addEventListener("click", function () { setOpen(false); });
    });
    window.addEventListener("resize", function () { if (window.innerWidth > 980) setOpen(false); });
  }

  /* ---------- header shadow, progress bar, back-to-top, timelines ---------- */
  var bar = document.querySelector(".progress-bar");
  var toTop = document.querySelector(".to-top");
  var timelines = Array.prototype.slice.call(document.querySelectorAll(".timeline"));
  var ticking = false;

  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    if (header) header.classList.toggle("scrolled", y > 8);
    if (bar) bar.style.transform = "scaleX(" + (max > 0 ? Math.min(1, y / max) : 0) + ")";
    if (toTop) toTop.classList.toggle("show", y > 600);

    var vh = window.innerHeight;
    timelines.forEach(function (tl) {
      var r = tl.getBoundingClientRect();
      var p = reduceMotion ? 1 : (vh * 0.78 - r.top) / r.height;
      tl.style.setProperty("--tl", Math.max(0, Math.min(1, p)).toFixed(3));
    });
    ticking = false;
  }
  window.addEventListener("scroll", function () {
    if (!ticking) { window.requestAnimationFrame(onScroll); ticking = true; }
  }, { passive: true });
  window.addEventListener("resize", onScroll);
  onScroll();

  if (toTop) {
    toTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
    });
  }

  /* ---------- scroll reveal ---------- */
  var revealTargets = document.querySelectorAll(".reveal, .section-head, .flow, .tl-item, [data-count]");
  // stagger cards inside the same grid
  document.querySelectorAll("[data-stagger]").forEach(function (group) {
    Array.prototype.forEach.call(group.children, function (child, i) {
      if (child.classList.contains("reveal")) child.style.setProperty("--d", (i * 0.1).toFixed(2) + "s");
    });
  });

  function reveal(el) {
    el.classList.add("in");
    if (el.hasAttribute("data-count")) countUp(el);
  }

  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealTargets.forEach(reveal);
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { reveal(entry.target); io.unobserve(entry.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    revealTargets.forEach(function (el) { io.observe(el); });
  }

  /* ---------- counters ---------- */
  function countUp(el) {
    var target = parseInt(el.getAttribute("data-count"), 10);
    if (isNaN(target)) return;
    if (reduceMotion) { el.textContent = target; return; }
    var start = null, dur = 1100;
    function step(ts) {
      if (!start) start = ts;
      var t = Math.min(1, (ts - start) / dur);
      el.textContent = Math.round(target * (1 - Math.pow(1 - t, 3)));
      if (t < 1) window.requestAnimationFrame(step);
    }
    window.requestAnimationFrame(step);
  }

  /* ---------- typed tagline (home) ---------- */
  var typed = document.querySelector("[data-typed]");
  if (typed) {
    var phrases = typed.getAttribute("data-typed").split("|");
    var out = typed.querySelector(".txt");
    if (reduceMotion) {
      out.textContent = phrases.join(" · ");
    } else {
      var pi = 0, ci = 0, deleting = false;
      (function tick() {
        var word = phrases[pi];
        ci += deleting ? -1 : 1;
        out.textContent = word.slice(0, ci);
        var delay = deleting ? 32 : 62;
        if (!deleting && ci === word.length) { deleting = true; delay = 1900; }
        else if (deleting && ci === 0) { deleting = false; pi = (pi + 1) % phrases.length; delay = 380; }
        window.setTimeout(tick, delay);
      })();
    }
  }

  /* ---------- drifting network (hero canvases) ---------- */
  document.querySelectorAll("canvas.net").forEach(function (canvas) {
    var ctx = canvas.getContext("2d");
    if (!ctx) return;
    var count = parseInt(canvas.getAttribute("data-nodes") || "16", 10);
    var nodes = [], w = 0, h = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);
    var running = false, visible = true, raf = null;

    function size() {
      var r = canvas.getBoundingClientRect();
      w = r.width; h = r.height;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function seed() {
      nodes = [];
      for (var i = 0; i < count; i++) {
        nodes.push({
          x: Math.random() * w, y: Math.random() * h,
          vx: (Math.random() - 0.5) * 0.22, vy: (Math.random() - 0.5) * 0.22,
          r: 1.6 + Math.random() * 2.2, gold: Math.random() < 0.3
        });
      }
    }
    function draw() {
      ctx.clearRect(0, 0, w, h);
      var link = Math.min(260, Math.max(170, w / 5));
      for (var i = 0; i < nodes.length; i++) {
        for (var j = i + 1; j < nodes.length; j++) {
          var a = nodes[i], b = nodes[j];
          var dx = a.x - b.x, dy = a.y - b.y, d = Math.sqrt(dx * dx + dy * dy);
          if (d < link) {
            ctx.strokeStyle = "rgba(201,162,39," + (0.22 * (1 - d / link)).toFixed(3) + ")";
            ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          }
        }
      }
      nodes.forEach(function (n) {
        ctx.fillStyle = n.gold ? "rgba(201,162,39,.65)" : "rgba(220,230,242,.45)";
        ctx.beginPath(); ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2); ctx.fill();
      });
    }
    function move() {
      nodes.forEach(function (n) {
        n.x += n.vx; n.y += n.vy;
        if (n.x < -10 || n.x > w + 10) n.vx *= -1;
        if (n.y < -10 || n.y > h + 10) n.vy *= -1;
      });
    }
    function loop() {
      if (!running) return;
      move(); draw();
      raf = window.requestAnimationFrame(loop);
    }
    function start() { if (!running && !reduceMotion && visible && !document.hidden) { running = true; loop(); } }
    function stop() { running = false; if (raf) window.cancelAnimationFrame(raf); }

    size(); seed(); draw();
    start();
    window.addEventListener("resize", function () { size(); seed(); draw(); });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (en) {
        visible = en[0].isIntersecting; visible ? start() : stop();
      }).observe(canvas);
    }
    document.addEventListener("visibilitychange", function () { document.hidden ? stop() : start(); });
  });

  /* ---------- apply settings from config.js ---------- */
  function setText(sel, val) { document.querySelectorAll(sel).forEach(function (el) { el.textContent = val; }); }

  // CV button(s)
  document.querySelectorAll("[data-cv]").forEach(function (el) {
    if (cfg.cvFile) {
      el.setAttribute("href", cfg.cvFile);
      el.setAttribute("download", "");
      el.removeAttribute("aria-disabled");
      el.removeAttribute("tabindex");
      var label = el.querySelector(".lbl"); if (label) label.textContent = "Download CV (PDF)";
    } else {
      el.removeAttribute("href");
      el.setAttribute("aria-disabled", "true");
      var l2 = el.querySelector(".lbl"); if (l2) l2.textContent = "CV available on request";
    }
  });

  // Photo instead of monogram
  if (cfg.photoFile) {
    document.querySelectorAll("[data-photo]").forEach(function (el) {
      el.innerHTML = "";
      var img = document.createElement("img");
      img.src = cfg.photoFile;
      img.alt = "Portrait of Ayesha Bashir";
      el.appendChild(img);
    });
  }


  // Academic profiles
  document.querySelectorAll("[data-profile]").forEach(function (row) {
    var url = cfg[row.getAttribute("data-profile")];
    var slot = row.querySelector(".slot");
    if (url) {
      var a = document.createElement("a");
      a.href = url; a.target = "_blank"; a.rel = "noopener";
      a.className = "btn btn-outline btn-sm";
      a.textContent = "Open profile";
      slot.innerHTML = ""; slot.appendChild(a);
    }
  });

  // Manuscript fields
  if (cfg.manuscriptStatus) setText("[data-ms-status]", cfg.manuscriptStatus);
  document.querySelectorAll("[data-ms-field]").forEach(function (el) {
    var v = cfg[el.getAttribute("data-ms-field")];
    if (!v) return;
    if (el.getAttribute("data-ms-field") === "manuscriptLink") {
      el.innerHTML = "";
      var a = document.createElement("a");
      a.href = v; a.target = "_blank"; a.rel = "noopener"; a.textContent = v;
      el.appendChild(a);
    } else {
      el.textContent = v;
    }
    el.classList.remove("placeholder-text");
  });

  // Visitor statistics (GoatCounter) — only runs when a site code is set in config.js
  if (cfg.goatcounterCode && /^[a-z0-9-]+$/i.test(cfg.goatcounterCode)) {
    var gc = document.createElement("script");
    gc.async = true;
    gc.src = "https://gc.zgo.at/count.js";
    gc.setAttribute("data-goatcounter", "https://" + cfg.goatcounterCode + ".goatcounter.com/count");
    document.body.appendChild(gc);
  }
})();
