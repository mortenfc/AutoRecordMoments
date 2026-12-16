/* Auto Record Moments — Shared Site Interactivity */
(function () {
  "use strict";

  var root = document.documentElement;
  var prefersReduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var darkMql = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)");

  /* ------------------------------------------------------------------
     1. Theme System (System default on every page + manual override)
     ------------------------------------------------------------------ */
  var STORAGE_KEY = "arm_site_theme";
  var MODES = ["system", "dark", "light"];
  var ICONS = {
    system: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>',
    dark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>',
    light: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>'
  };
  var LABELS = { system: "Auto", dark: "Dark", light: "Light" };

  function getSavedMode() {
    try {
      var val = localStorage.getItem(STORAGE_KEY);
      return MODES.indexOf(val) >= 0 ? val : "system";
    } catch (e) {
      return "system";
    }
  }

  function isDarkEffective(mode) {
    if (mode === "dark") return true;
    if (mode === "light") return false;
    return !!(darkMql && darkMql.matches);
  }

  function updateThemeColorMeta(mode) {
    var dark = isDarkEffective(mode);
    var color = dark ? "#0f1216" : "#eef1f4";
    var metas = document.querySelectorAll('meta[name="theme-color"]');
    if (metas.length) {
      metas.forEach(function (m) {
        if (!m.media) m.setAttribute("content", color);
      });
    }
  }

  function applyTheme(mode, persist) {
    if (mode === "system") {
      root.removeAttribute("data-theme");
    } else {
      root.setAttribute("data-theme", mode);
    }
    if (persist) {
      try {
        if (mode === "system") localStorage.removeItem(STORAGE_KEY);
        else localStorage.setItem(STORAGE_KEY, mode);
      } catch (e) {}
    }
    updateThemeColorMeta(mode);
    var buttons = document.querySelectorAll("[data-theme-toggle]");
    buttons.forEach(function (btn) {
      var nextIdx = (MODES.indexOf(mode) + 1) % MODES.length;
      var nextMode = MODES[nextIdx];
      btn.innerHTML = ICONS[mode] + '<span class="theme-toggle-label">' + LABELS[mode] + "</span>";
      btn.setAttribute("aria-label", "Theme: " + LABELS[mode] + ". Switch to " + LABELS[nextMode]);
      btn.setAttribute("title", "Theme: " + LABELS[mode] + ", click for " + LABELS[nextMode]);
    });
  }

  var currentMode = getSavedMode();
  applyTheme(currentMode, false);

  document.querySelectorAll("[data-theme-toggle]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var next = MODES[(MODES.indexOf(currentMode) + 1) % MODES.length];
      currentMode = next;
      applyTheme(currentMode, true);
    });
  });

  if (darkMql) {
    var onSystemChange = function () {
      if (currentMode === "system") updateThemeColorMeta("system");
    };
    if (darkMql.addEventListener) darkMql.addEventListener("change", onSystemChange);
    else if (darkMql.addListener) darkMql.addListener(onSystemChange);
  }

  /* ------------------------------------------------------------------
     2. Responsive Navbar Drawer (Never loses items!)
     ------------------------------------------------------------------ */
  var header = document.querySelector(".site-header");
  var menuBtn = document.querySelector("[data-menu-toggle]");
  var drawer = document.getElementById("mobile-drawer");

  function setMenuOpen(open) {
    if (!header || !menuBtn || !drawer) return;
    header.classList.toggle("is-open", open);
    menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    menuBtn.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");
    var icon = menuBtn.querySelector("svg");
    if (icon) {
      icon.innerHTML = open
        ? '<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>'
        : '<line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/>';
    }
  }

  if (menuBtn && drawer) {
    menuBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      setMenuOpen(!header.classList.contains("is-open"));
    });
    drawer.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () {
        setMenuOpen(false);
      });
    });
    document.addEventListener("click", function (e) {
      if (header.classList.contains("is-open") && !header.contains(e.target)) {
        setMenuOpen(false);
      }
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && header.classList.contains("is-open")) {
        setMenuOpen(false);
        menuBtn.focus();
      }
    });
    window.addEventListener("resize", function () {
      if (window.innerWidth > 1080 && header.classList.contains("is-open")) {
        setMenuOpen(false);
      }
    });
  }

  /* ------------------------------------------------------------------
     3. Header Scroll Elevation, Progress Bar & Jump-Bar Spy
     ------------------------------------------------------------------ */
  var progressBar = document.querySelector(".scroll-progress");
  var jumpLinks = Array.from(document.querySelectorAll(".jump-bar a[href^='#']"));
  var jumpTargets = jumpLinks
    .map(function (a) {
      return { link: a, el: document.querySelector(a.getAttribute("href")) };
    })
    .filter(function (x) {
      return !!x.el;
    });

  function onScroll() {
    var y = window.scrollY || window.pageYOffset || 0;
    if (header) header.classList.toggle("is-scrolled", y > 8);
    if (progressBar) {
      var maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      var pct = maxScroll > 0 ? Math.min(100, Math.max(0, (y / maxScroll) * 100)) : 0;
      progressBar.style.width = pct.toFixed(1) + "%";
    }
    if (jumpTargets.length) {
      var active = jumpTargets[0];
      for (var i = 0; i < jumpTargets.length; i++) {
        var rect = jumpTargets[i].el.getBoundingClientRect();
        if (rect.top <= 140) active = jumpTargets[i];
      }
      jumpTargets.forEach(function (t) {
        t.link.classList.toggle("is-active", t === active);
      });
    }
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ------------------------------------------------------------------
     4. Scroll Reveal Animations (Only hide elements strictly below fold)
     ------------------------------------------------------------------ */
  var reveals = document.querySelectorAll("[data-reveal]");
  if (reveals.length && !prefersReduced && "IntersectionObserver" in window) {
    var vh = window.innerHeight || 900;
    reveals.forEach(function (el) {
      if (el.getBoundingClientRect().top <= vh * 0.96) {
        el.classList.add("is-visible");
      }
    });
    root.classList.add("js-reveal");
    var obs = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.04, rootMargin: "0px 0px -10px 0px" }
    );
    reveals.forEach(function (el) {
      if (!el.classList.contains("is-visible")) obs.observe(el);
    });
  }

  /* ------------------------------------------------------------------
     5. Hero Ambient Acoustic Canvas (Homepage)
     ------------------------------------------------------------------ */
  var heroCanvas = document.getElementById("hero-canvas");
  if (heroCanvas && heroCanvas.getContext) {
    var hCtx = heroCanvas.getContext("2d");
    var hTime = 0;

    function resizeHero() {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      var rect = heroCanvas.getBoundingClientRect();
      heroCanvas.width = Math.max(1, Math.floor(rect.width * dpr));
      heroCanvas.height = Math.max(1, Math.floor(rect.height * dpr));
      hCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function drawHeroWave() {
      var w = heroCanvas.clientWidth;
      var h = heroCanvas.clientHeight;
      hCtx.clearRect(0, 0, w, h);
      var dark = isDarkEffective(currentMode);

      var waves = [
        { amp: 24, freq: 0.0045, speed: 0.014, y: h * 0.68, color: dark ? "rgba(130, 75, 0, 0.42)" : "rgba(130, 75, 0, 0.22)", width: 2 },
        { amp: 16, freq: 0.0072, speed: -0.011, y: h * 0.72, color: dark ? "rgba(227, 213, 184, 0.22)" : "rgba(74, 86, 98, 0.16)", width: 1.4 },
        { amp: 11, freq: 0.0105, speed: 0.018, y: h * 0.64, color: dark ? "rgba(154, 214, 181, 0.22)" : "rgba(27, 94, 32, 0.14)", width: 1.2 }
      ];

      waves.forEach(function (wv) {
        hCtx.beginPath();
        for (var x = 0; x <= w; x += 6) {
          var env = Math.sin((x / w) * Math.PI);
          var y = wv.y + Math.sin(x * wv.freq + hTime * wv.speed * 60) * wv.amp * env + Math.cos(x * wv.freq * 1.7 - hTime * 0.9) * (wv.amp * 0.35) * env;
          if (x === 0) hCtx.moveTo(x, y);
          else hCtx.lineTo(x, y);
        }
        hCtx.strokeStyle = wv.color;
        hCtx.lineWidth = wv.width;
        hCtx.stroke();
      });

      if (!prefersReduced) {
        hTime += 0.016;
        requestAnimationFrame(drawHeroWave);
      }
    }

    resizeHero();
    window.addEventListener("resize", resizeHero);
    drawHeroWave();
  }

  /* ------------------------------------------------------------------
     6. Interactive Rolling Audio Buffer Simulator (Homepage)
     ------------------------------------------------------------------ */
  var deckCanvas = document.getElementById("buffer-canvas");
  if (deckCanvas && deckCanvas.getContext) {
    var dCtx = deckCanvas.getContext("2d");
    var BAR_COUNT = 96;
    var bars = [];
    var markers = [];
    var autoSpeaker = false;
    var savedCount = 0;
    var tick = 0;
    var bufferSec = 600; // 10:00 full rolling buffer

    var SAMPLE_CLIPS = [
      {
        title: "Weekend cabin plans, Alex and Sam",
        tag: "Manual Save",
        model: "Cohere 2.0 Nordic, NPU",
        summary: "Leaving Friday at 4:00 PM. Sam brings groceries and firewood, Alex packs extra blankets and games.",
        duration: "02:14"
      },
      {
        title: "Coffee shop guitar riff idea",
        tag: "Moment Captured",
        model: "Full Atmosphere WAV",
        summary: "Acoustic chord progression saved cleanly with original room ambience preserved from 90 seconds earlier.",
        duration: "00:48"
      },
      {
        title: "Product design feedback, Maya and Leo",
        tag: "Speaker Auto-Save",
        model: "ReDimNet2+, Gemma 4",
        summary: "Voice match triggered automatically for Maya. Agreed to move the onboarding audio preset selector above the fold.",
        duration: "03:05"
      },
      {
        title: "Book club reading list notes",
        tag: "Manual Save",
        model: "Cohere 2.0 Nordic, NPU",
        summary: "Shortlisted three Nordic crime novels for January and confirmed next meetup at 7:30 PM.",
        duration: "04:12"
      }
    ];

    for (var b = 0; b < BAR_COUNT; b++) {
      var speech = Math.sin(b * 0.24) > 0.25 ? 0.42 + Math.random() * 0.35 : 0.1 + Math.random() * 0.14;
      bars.push({ amp: speech, voice: b > 58 && b < 74 ? "speaker" : "ambient" });
    }

    var elBufTime = document.getElementById("deck-buffer-time");
    var elSavedCount = document.getElementById("deck-saved-count");
    var elRecPill = document.getElementById("deck-rec-pill");
    var elOutput = document.getElementById("deck-output");
    var elClipTag = document.getElementById("deck-clip-tag");
    var elClipModel = document.getElementById("deck-clip-model");
    var elClipTitle = document.getElementById("deck-clip-title");
    var elClipSummary = document.getElementById("deck-clip-summary");
    var elClipStat = document.getElementById("deck-clip-stat");

    var btnMoment = document.getElementById("deck-btn-moment");
    var btnSave = document.getElementById("deck-btn-save");
    var btnSpeaker = document.getElementById("deck-btn-speaker");
    var btnClear = document.getElementById("deck-btn-clear");

    function formatClock(sec) {
      var m = Math.floor(sec / 60);
      var s = sec % 60;
      return (m < 10 ? "0" : "") + m + ":" + (s < 10 ? "0" : "") + s;
    }

    function flashSave(clipIndex, customTag) {
      savedCount += 1;
      if (elSavedCount) elSavedCount.textContent = String(savedCount);
      var clip = SAMPLE_CLIPS[clipIndex % SAMPLE_CLIPS.length];
      if (elClipTag) elClipTag.textContent = customTag || clip.tag;
      if (elClipModel) elClipModel.textContent = clip.model;
      if (elClipTitle) elClipTitle.textContent = clip.title;
      if (elClipSummary) elClipSummary.textContent = clip.summary;
      if (elClipStat) elClipStat.textContent = "Saved " + clip.duration + ", On-device";
      if (elOutput) {
        elOutput.classList.add("is-flash");
        setTimeout(function () {
          elOutput.classList.remove("is-flash");
        }, 700);
      }
      if (elRecPill) {
        elRecPill.classList.add("is-saving");
        elRecPill.textContent = "SAVED TO FOLDER";
        setTimeout(function () {
          elRecPill.classList.remove("is-saving");
          elRecPill.textContent = autoSpeaker ? "AUTO-SAVE ARMED" : "ROLLING IN RAM";
        }, 1200);
      }
    }

    var injectBurst = 0;
    var injectVoiceType = "moment";

    if (btnMoment) {
      btnMoment.addEventListener("click", function () {
        injectBurst = 14;
        injectVoiceType = "moment";
        markers.push({ pos: BAR_COUNT - 2, label: "Great point!", kind: "moment" });
      });
    }

    if (btnSave) {
      btnSave.addEventListener("click", function () {
        flashSave(savedCount);
      });
    }

    if (btnSpeaker) {
      btnSpeaker.addEventListener("click", function () {
        autoSpeaker = !autoSpeaker;
        btnSpeaker.classList.toggle("is-active", autoSpeaker);
        btnSpeaker.setAttribute("aria-pressed", autoSpeaker ? "true" : "false");
        if (elRecPill) {
          elRecPill.textContent = autoSpeaker ? "AUTO-SAVE ARMED" : "ROLLING IN RAM";
        }
        if (autoSpeaker) {
          injectBurst = 16;
          injectVoiceType = "speaker";
          markers.push({ pos: BAR_COUNT - 2, label: "Maya matched", kind: "speaker" });
          setTimeout(function () {
            if (autoSpeaker) flashSave(2, "Speaker Auto-Save");
          }, 950);
        }
      });
    }

    if (btnClear) {
      btnClear.addEventListener("click", function () {
        for (var i = 0; i < bars.length; i++) {
          bars[i] = { amp: 0.04, voice: "ambient" };
        }
        markers = [];
        bufferSec = 0;
        if (elBufTime) elBufTime.textContent = "00:00";
      });
    }

    function resizeDeck() {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      var rect = deckCanvas.getBoundingClientRect();
      deckCanvas.width = Math.max(1, Math.floor(rect.width * dpr));
      deckCanvas.height = Math.max(1, Math.floor(rect.height * dpr));
      dCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function drawDeck() {
      var w = deckCanvas.clientWidth;
      var h = deckCanvas.clientHeight;
      dCtx.clearRect(0, 0, w, h);

      // Subtle center rail & grid
      dCtx.strokeStyle = "rgba(255,255,255,0.06)";
      dCtx.lineWidth = 1;
      dCtx.beginPath();
      dCtx.moveTo(0, h / 2);
      dCtx.lineTo(w, h / 2);
      dCtx.stroke();

      // Highlighted save window on rightmost 35%
      var winStart = w * 0.65;
      var winGrad = dCtx.createLinearGradient(winStart, 0, w, 0);
      winGrad.addColorStop(0, "rgba(130, 75, 0, 0.08)");
      winGrad.addColorStop(1, "rgba(130, 75, 0, 0.24)");
      dCtx.fillStyle = winGrad;
      dCtx.fillRect(winStart, 0, w - winStart, h);

      // Left overwrite fade zone
      var fadeGrad = dCtx.createLinearGradient(0, 0, w * 0.16, 0);
      fadeGrad.addColorStop(0, "rgba(16, 20, 25, 0.92)");
      fadeGrad.addColorStop(1, "rgba(16, 20, 25, 0)");

      // Draw bars
      var step = w / BAR_COUNT;
      var barW = Math.max(2, step * 0.56);
      for (var i = 0; i < BAR_COUNT; i++) {
        var item = bars[i];
        var x = i * step + (step - barW) / 2;
        var bh = Math.max(4, item.amp * (h * 0.78));
        var y = (h - bh) / 2;
        var inWindow = x >= winStart;

        if (item.voice === "speaker") {
          dCtx.fillStyle = "#9ad6b5";
        } else if (item.voice === "moment") {
          dCtx.fillStyle = "#e3d5b8";
        } else if (inWindow) {
          dCtx.fillStyle = "#b8741c";
        } else {
          dCtx.fillStyle = "rgba(139, 150, 163, 0.45)";
        }

        var r = Math.min(3, barW / 2);
        dCtx.beginPath();
        dCtx.roundRect ? dCtx.roundRect(x, y, barW, bh, r) : dCtx.rect(x, y, barW, bh);
        dCtx.fill();
      }

      // Apply left overwrite fade
      dCtx.fillStyle = fadeGrad;
      dCtx.fillRect(0, 0, w * 0.16, h);

      // Save window boundary line
      dCtx.strokeStyle = "rgba(227, 213, 184, 0.65)";
      dCtx.setLineDash([4, 4]);
      dCtx.beginPath();
      dCtx.moveTo(winStart, 0);
      dCtx.lineTo(winStart, h);
      dCtx.stroke();
      dCtx.setLineDash([]);

      // Draw markers
      dCtx.font = '600 11px "JetBrains Mono", monospace';
      markers.forEach(function (m) {
        var mx = m.pos * step;
        var col = m.kind === "speaker" ? "#9ad6b5" : "#e3d5b8";
        dCtx.fillStyle = col;
        dCtx.fillRect(mx - 1, 10, 2, h - 20);
        var tw = dCtx.measureText(m.label).width + 12;
        var bx = Math.min(w - tw - 6, Math.max(6, mx - tw / 2));
        dCtx.fillStyle = "rgba(16, 20, 25, 0.9)";
        dCtx.fillRect(bx, 8, tw, 20);
        dCtx.strokeStyle = col;
        dCtx.strokeRect(bx, 8, tw, 20);
        dCtx.fillStyle = col;
        dCtx.fillText(m.label, bx + 6, 22);
      });

      // Live write-head on far right
      dCtx.fillStyle = "#e3d5b8";
      dCtx.fillRect(w - 3, 0, 3, h);
    }

    function stepDeck() {
      tick += 1;
      if (tick % 6 === 0) {
        var amp;
        var voice = "ambient";
        if (injectBurst > 0) {
          amp = 0.52 + Math.random() * 0.42;
          voice = injectVoiceType;
          injectBurst -= 1;
        } else {
          var wave = Math.sin(tick * 0.04) * 0.5 + 0.5;
          amp = wave > 0.62 ? 0.25 + Math.random() * 0.34 : 0.08 + Math.random() * 0.14;
        }
        bars.shift();
        bars.push({ amp: amp, voice: voice });
        markers.forEach(function (m) {
          m.pos -= 1;
        });
        markers = markers.filter(function (m) {
          return m.pos > 1;
        });
      }
      if (tick % 60 === 0 && bufferSec < 600) {
        bufferSec = Math.min(600, bufferSec + 1);
        if (elBufTime) elBufTime.textContent = formatClock(bufferSec);
      }
      drawDeck();
      if (!prefersReduced) requestAnimationFrame(stepDeck);
    }

    resizeDeck();
    window.addEventListener("resize", resizeDeck);
    drawDeck();
    if (!prefersReduced) requestAnimationFrame(stepDeck);
  }

  /* ------------------------------------------------------------------
     7. Interactive 15-Theme Studio Preview (Homepage)
     ------------------------------------------------------------------ */
  var THEME_PRESETS = {
    studio: {
      name: "Audio Studio",
      badge: "NPU READY",
      bg: "#16191d",
      surface: "#20252a",
      fg: "#e6e9ec",
      border: "#636e7a",
      accent: "#824b00",
      onAccent: "#ffffff",
      accentFg: "#e3d5b8",
      radius: "10px",
      recRadius: "24px",
      font: '"Plus Jakarta Sans", sans-serif'
    },
    teal: {
      name: "Classic Teal",
      badge: "NPU READY",
      bg: "#0e1d20",
      surface: "#152b30",
      fg: "#e6f4f5",
      border: "#2d646b",
      accent: "#0d9488",
      onAccent: "#ffffff",
      accentFg: "#5eead4",
      radius: "16px",
      recRadius: "999px",
      font: '"Plus Jakarta Sans", sans-serif'
    },
    neon: {
      name: "Neon Pulse",
      badge: "NPU READY",
      bg: "#09071a",
      surface: "#141033",
      fg: "#f0f4ff",
      border: "#00f0ff",
      accent: "#7c3aed",
      onAccent: "#ffffff",
      accentFg: "#00f0ff",
      radius: "4px",
      recRadius: "14px",
      font: '"Space Grotesk", sans-serif'
    },
    paper: {
      name: "Warm Paper",
      badge: "NPU READY",
      bg: "#261c14",
      surface: "#34271c",
      fg: "#f5ebdc",
      border: "#7a5e44",
      accent: "#6b7f3e",
      onAccent: "#ffffff",
      accentFg: "#e6ccab",
      radius: "14px",
      recRadius: "26px",
      font: 'Georgia, "Times New Roman", serif'
    },
    phosphor: {
      name: "Retro Phosphor",
      badge: "NPU READY",
      bg: "#071409",
      surface: "#0d2411",
      fg: "#6bff8b",
      border: "#28b849",
      accent: "#1d8f37",
      onAccent: "#041006",
      accentFg: "#6bff8b",
      radius: "2px",
      recRadius: "6px",
      font: '"JetBrains Mono", monospace'
    },
    botanical: {
      name: "Botanical",
      badge: "NPU READY",
      bg: "#111f16",
      surface: "#1a2f21",
      fg: "#e8f2ea",
      border: "#4e7a5c",
      accent: "#3f7d52",
      onAccent: "#ffffff",
      accentFg: "#a7dfb8",
      radius: "18px",
      recRadius: "999px",
      font: 'Georgia, "Times New Roman", serif'
    }
  };

  var previewDevice = document.getElementById("mini-app-device");
  var swatchBtns = document.querySelectorAll("[data-theme-preset]");
  if (previewDevice && swatchBtns.length) {
    var previewTitle = document.getElementById("preview-theme-name");
    var previewBadge = document.getElementById("preview-theme-badge");

    function selectPreset(key) {
      var p = THEME_PRESETS[key];
      if (!p) return;
      previewDevice.style.setProperty("--preview-bg", p.bg);
      previewDevice.style.setProperty("--preview-surface", p.surface);
      previewDevice.style.setProperty("--preview-fg", p.fg);
      previewDevice.style.setProperty("--preview-border", p.border);
      previewDevice.style.setProperty("--preview-accent", p.accent);
      previewDevice.style.setProperty("--preview-on-accent", p.onAccent);
      previewDevice.style.setProperty("--preview-accent-fg", p.accentFg);
      previewDevice.style.setProperty("--preview-radius", p.radius);
      previewDevice.style.setProperty("--preview-rec-radius", p.recRadius);
      previewDevice.style.setProperty("--preview-font", p.font);
      if (previewTitle) previewTitle.textContent = p.name;
      if (previewBadge) previewBadge.textContent = p.badge;
      swatchBtns.forEach(function (b) {
        var active = b.dataset.themePreset === key;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-pressed", active ? "true" : "false");
      });
    }

    swatchBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        selectPreset(btn.dataset.themePreset);
      });
    });
    selectPreset("studio");
  }

  /* ------------------------------------------------------------------
     8. Device Gallery Switcher + Full-Screen Lightbox (Homepage)
     ------------------------------------------------------------------ */
  var gallerySwitchers = document.querySelectorAll("[data-gallery-target]");
  var galleryPanels = document.querySelectorAll("[data-gallery-panel]");
  gallerySwitchers.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var target = btn.dataset.galleryTarget;
      gallerySwitchers.forEach(function (b) {
        b.setAttribute("aria-selected", b === btn ? "true" : "false");
      });
      galleryPanels.forEach(function (panel) {
        panel.hidden = panel.dataset.galleryPanel !== target;
      });
    });
  });

  var lightbox = document.getElementById("lightbox");
  var lbImg = document.getElementById("lightbox-img");
  var lbCap = document.getElementById("lightbox-caption");
  var lbCount = document.getElementById("lightbox-count");
  var lbClose = document.getElementById("lightbox-close");
  var lbPrev = document.getElementById("lightbox-prev");
  var lbNext = document.getElementById("lightbox-next");

  if (lightbox && lbImg) {
    var activeShots = [];
    var currentIdx = 0;
    var lastFocused = null;

    function renderLightbox() {
      var item = activeShots[currentIdx];
      if (!item) return;
      lbImg.src = item.src;
      lbImg.alt = item.alt;
      if (lbCap) lbCap.textContent = item.caption;
      if (lbCount) lbCount.textContent = (currentIdx + 1) + " / " + activeShots.length;
    }

    function openLightbox(trigger) {
      var panel = trigger.closest("[data-gallery-panel]") || document;
      var triggers = Array.from(panel.querySelectorAll("[data-lightbox-src]"));
      activeShots = triggers.map(function (t) {
        return {
          src: t.dataset.lightboxSrc,
          caption: t.dataset.lightboxCaption || "",
          alt: t.dataset.lightboxAlt || t.dataset.lightboxCaption || ""
        };
      });
      currentIdx = Math.max(0, triggers.indexOf(trigger));
      lastFocused = trigger;
      renderLightbox();
      lightbox.classList.add("is-open");
      lightbox.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
      if (lbClose) lbClose.focus();
    }

    function closeLightbox() {
      lightbox.classList.remove("is-open");
      lightbox.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
      if (lastFocused && lastFocused.focus) lastFocused.focus();
    }

    document.querySelectorAll("[data-lightbox-src]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        openLightbox(btn);
      });
    });

    if (lbClose) lbClose.addEventListener("click", closeLightbox);
    if (lbPrev) {
      lbPrev.addEventListener("click", function () {
        currentIdx = (currentIdx - 1 + activeShots.length) % activeShots.length;
        renderLightbox();
      });
    }
    if (lbNext) {
      lbNext.addEventListener("click", function () {
        currentIdx = (currentIdx + 1) % activeShots.length;
        renderLightbox();
      });
    }
    lightbox.addEventListener("click", function (e) {
      if (e.target === lightbox) closeLightbox();
    });
    document.addEventListener("keydown", function (e) {
      if (!lightbox.classList.contains("is-open")) return;
      if (e.key === "Escape") closeLightbox();
      else if (e.key === "ArrowLeft") {
        currentIdx = (currentIdx - 1 + activeShots.length) % activeShots.length;
        renderLightbox();
      } else if (e.key === "ArrowRight") {
        currentIdx = (currentIdx + 1) % activeShots.length;
        renderLightbox();
      }
    });
  }
})();
