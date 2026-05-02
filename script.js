/* ===================================================
   Creative Designs — Main Script
   =================================================== */

(function () {
  'use strict';

  // ─── CANVAS FRAME PLAYER ─────────────────────────────────────────────────

  const TOTAL_FRAMES = 804;
  const TARGET_FPS   = 30;
  const FRAME_INTERVAL = 1000 / TARGET_FPS;
  const START_THRESHOLD = 0.30; // start playback once 30% loaded

  const canvas    = document.getElementById('hero-canvas');
  const ctx       = canvas.getContext('2d');
  const heroVideo = document.getElementById('hero-video');
  const loader    = document.getElementById('loader');
  const loaderBar = document.getElementById('loader-bar');
  const loaderPct = document.getElementById('loader-pct');

  const frames = new Array(TOTAL_FRAMES).fill(null);
  let loadedCount = 0;
  let errorCount  = 0;
  let currentFrame = 0;
  let playing = false;
  let lastTs  = 0;
  let animRaf = null;

  function padded(n) {
    return String(n).padStart(4, '0');
  }

  function resizeCanvas() {
    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  function drawFrame(idx) {
    const img = frames[idx];
    if (!img || !img.complete || img.naturalWidth === 0) return;

    const cw = canvas.width;
    const ch = canvas.height;
    const iw = img.naturalWidth;
    const ih = img.naturalHeight;

    // Cover mode: scale so the image fills the canvas
    const scale = Math.max(cw / iw, ch / ih);
    const dw = iw * scale;
    const dh = ih * scale;
    const dx = (cw - dw) / 2;
    const dy = (ch - dh) / 2;

    ctx.drawImage(img, dx, dy, dw, dh);
  }

  function animateFrames(ts) {
    animRaf = requestAnimationFrame(animateFrames);
    if (ts - lastTs < FRAME_INTERVAL) return;
    lastTs = ts;

    drawFrame(currentFrame);
    currentFrame = (currentFrame + 1) % TOTAL_FRAMES;
  }

  function startPlayback() {
    if (playing) return;
    playing = true;
    resizeCanvas();

    const hasFrames = frames.some(f => f && f.complete && f.naturalWidth > 0);

    if (hasFrames) {
      // Use frame-sequence canvas player (local mode)
      canvas.style.display = 'block';
      heroVideo.style.display = 'none';
      for (let i = 0; i < TOTAL_FRAMES; i++) {
        if (frames[i] && frames[i].complete && frames[i].naturalWidth > 0) {
          currentFrame = i; break;
        }
      }
      requestAnimationFrame(animateFrames);
    } else {
      // Fall back to HTML5 video (GitHub Pages / online mode)
      canvas.style.display = 'none';
      heroVideo.style.display = 'block';
      heroVideo.play().catch(() => {});
    }

    loader.classList.add('loader-hide');
    startTypewriter();
  }

  // ─── TYPEWRITER EFFECT ──────────────────────────────────────────────────
  // Runs only on the hero eyebrow — a short decorative text, no conflict with
  // CSS entrance animations which have already completed by the time frames load.

  function startTypewriter() {
    const el = document.querySelector('.hero-eyebrow');
    if (!el || el.dataset.typed) return;
    el.dataset.typed = 'true';
    const full = el.textContent;
    el.textContent = '';
    let i = 0;
    function tick() {
      if (i < full.length) {
        el.textContent += full[i++];
        setTimeout(tick, i < 4 ? 0 : 55);
      }
    }
    setTimeout(tick, 300);
  }


  function updateProgress() {
    const total = loadedCount + errorCount;
    const pct = Math.round((total / TOTAL_FRAMES) * 100);
    loaderBar.style.width = pct + '%';
    loaderPct.textContent = pct + '%';

    if (!playing && loadedCount >= Math.floor(TOTAL_FRAMES * START_THRESHOLD)) {
      startPlayback();
    }
    if (total >= TOTAL_FRAMES && !playing) {
      startPlayback();
    }
  }

  function loadFrames() {
    // If too many frames fail (e.g. frames/ folder missing), fall back quickly
    let firstErrorTime = null;

    for (let i = 0; i < TOTAL_FRAMES; i++) {
      const img = new Image();
      img.onload = () => {
        loadedCount++;
        updateProgress();
      };
      img.onerror = () => {
        errorCount++;
        if (!firstErrorTime) firstErrorTime = Date.now();
        // If 10% fail within the first second, the folder probably doesn't exist
        if (errorCount > TOTAL_FRAMES * 0.1 && Date.now() - firstErrorTime < 2000) {
          if (!playing) startPlayback();
        }
        updateProgress();
      };
      img.src = 'frames/frame_' + padded(i + 1) + '.jpg';
      frames[i] = img;
    }
  }

  // Fallback: if nothing loaded after 6s, hide loader anyway
  setTimeout(() => { if (!playing) startPlayback(); }, 6000);

  window.addEventListener('resize', () => {
    resizeCanvas();
    drawFrame(currentFrame);
  });

  resizeCanvas();
  loadFrames();


  // ─── NAVIGATION SCROLL EFFECT ────────────────────────────────────────────

  const nav = document.getElementById('nav');

  window.addEventListener('scroll', function () {
    nav.classList.toggle('scrolled', window.scrollY > 60);
  }, { passive: true });


  // ─── MOBILE MENU ─────────────────────────────────────────────────────────

  const hamburger   = document.getElementById('hamburger');
  const mobileMenu  = document.getElementById('mobileMenu');
  const mobLinks    = mobileMenu.querySelectorAll('.mob-link');

  hamburger.addEventListener('click', function () {
    const open = mobileMenu.classList.toggle('open');
    hamburger.classList.toggle('open', open);
    hamburger.setAttribute('aria-expanded', open);
    document.body.style.overflow = open ? 'hidden' : '';
  });

  mobLinks.forEach(link => {
    link.addEventListener('click', () => {
      mobileMenu.classList.remove('open');
      hamburger.classList.remove('open');
      hamburger.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    });
  });


  // ─── SCROLL REVEAL ───────────────────────────────────────────────────────

  const revealEls = document.querySelectorAll('.reveal');

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        // Stagger siblings within same parent
        const siblings = Array.from(entry.target.parentElement.querySelectorAll('.reveal'));
        const idx = siblings.indexOf(entry.target);
        const delay = idx * 80;
        setTimeout(() => {
          entry.target.classList.add('visible');
        }, delay);
        revealObserver.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.12,
    rootMargin: '0px 0px -40px 0px'
  });

  revealEls.forEach(el => revealObserver.observe(el));


  // ─── COUNTER ANIMATION ───────────────────────────────────────────────────

  function animateCounter(el, target, duration) {
    const start = performance.now();
    function tick(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.round(eased * target);
      if (progress < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  const counterEls = document.querySelectorAll('.stat-number');

  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const target = parseInt(entry.target.dataset.target, 10);
        animateCounter(entry.target, target, 1800);
        counterObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  counterEls.forEach(el => counterObserver.observe(el));


  // ─── TIMELINE PROGRESS LINE ──────────────────────────────────────────────

  const timelineLine = document.getElementById('timelineLine');

  if (timelineLine) {
    const tlObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          timelineLine.classList.add('animated');
          tlObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.3 });
    tlObserver.observe(timelineLine.parentElement);
  }


  // ─── SELECT LABEL FLOAT ──────────────────────────────────────────────────

  const serviceSelect = document.getElementById('service');
  const selectWrap = serviceSelect ? serviceSelect.closest('.form-field--select') : null;

  if (serviceSelect && selectWrap) {
    serviceSelect.addEventListener('change', function () {
      selectWrap.classList.toggle('filled', this.value !== '');
    });
  }


  // ─── CONTACT FORM ────────────────────────────────────────────────────────

  const form = document.getElementById('contactForm');
  const formSuccess = document.getElementById('formSuccess');

  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();

      const btn = form.querySelector('.btn-submit');
      const btnText = btn.querySelector('.btn-text');
      const originalText = btnText.textContent;

      btnText.textContent = 'Sending…';
      btn.disabled = true;

      // Simulate async submission (replace with real endpoint)
      setTimeout(() => {
        form.reset();
        if (selectWrap) selectWrap.classList.remove('filled');
        btnText.textContent = originalText;
        btn.disabled = false;
        formSuccess.classList.add('visible');
        setTimeout(() => formSuccess.classList.remove('visible'), 5000);
      }, 1200);
    });
  }


  // ─── SMOOTH ANCHOR SCROLL with nav offset ────────────────────────────────

  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const target = document.querySelector(this.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - 80;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });

})();
