/* ==========================================================================
   Kareem Mohammed Serria — Interactions & Animations
   Vanilla JS, no dependencies. All motion respects prefers-reduced-motion.
   ========================================================================== */

(() => {
  'use strict';

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  /* ----------------------------------------------------------------------
     1. Text splitting for animated typography
     ---------------------------------------------------------------------- */
  function splitChars() {
    $$('[data-split]').forEach((el) => {
      const text = el.textContent.trim();
      el.textContent = '';
      let i = 0;
      for (const ch of text) {
        const span = document.createElement('span');
        span.className = 'char';
        span.textContent = ch === ' ' ? '\u00A0' : ch;
        span.style.setProperty('--cd', `${0.08 + i * 0.045}s`);
        el.appendChild(span);
        i++;
      }
    });
  }

  function splitWords() {
    $$('[data-split-lines]').forEach((el) => {
      let wordIndex = 0;
      const wrapWords = (node) => {
        Array.from(node.childNodes).forEach((child) => {
          if (child.nodeType === Node.TEXT_NODE) {
            const parts = child.textContent.split(/(\s+)/);
            const frag = document.createDocumentFragment();
            parts.forEach((part) => {
              if (!part) return;
              if (/^\s+$/.test(part)) {
                frag.appendChild(document.createTextNode(' '));
              } else {
                const span = document.createElement('span');
                span.className = 'line-word';
                span.style.setProperty('--wd', `${Math.min(wordIndex * 0.055, 0.6)}s`);
                span.textContent = part;
                frag.appendChild(span);
                wordIndex++;
              }
            });
            child.replaceWith(frag);
          } else if (child.nodeType === Node.ELEMENT_NODE) {
            wrapWords(child);
          }
        });
      };
      wrapWords(el);
    });
  }

  splitChars();
  splitWords();

  /* ----------------------------------------------------------------------
     2. Preloader
     ---------------------------------------------------------------------- */
  const preloader = $('#preloader');
  const preloaderFill = $('#preloaderFill');
  let preloadDone = false;

  function finishPreload() {
    if (preloadDone) return;
    preloadDone = true;
    if (preloaderFill) preloaderFill.style.width = '100%';
    window.setTimeout(() => {
      document.body.classList.add('is-ready');
      preloader?.classList.add('is-done');
      if (preloader) preloader.setAttribute('aria-hidden', 'true');
      window.setTimeout(() => preloader?.remove(), 800);
    }, reducedMotion ? 0 : 320);
  }

  if (reducedMotion) {
    finishPreload();
  } else {
    let progress = 0;
    const tick = window.setInterval(() => {
      progress = Math.min(progress + 14 + Math.random() * 18, 92);
      if (preloaderFill) preloaderFill.style.width = `${progress}%`;
      if (progress >= 92) {
        window.clearInterval(tick);
        finishPreload();
      }
    }, 110);
    window.addEventListener('load', () => {
      window.setTimeout(finishPreload, 650);
    }, { once: true });
  }

  /* ----------------------------------------------------------------------
     3. Scroll reveals, animated counters & skill bars
     ---------------------------------------------------------------------- */
  function animateCount(el) {
    const target = Number(el.dataset.count || 0);
    const suffix = el.dataset.suffix || '';
    if (reducedMotion) { el.textContent = `${target}${suffix}`; return; }
    const duration = 1500;
    const start = performance.now();
    const step = (now) => {
      const t = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = `${Math.round(target * eased)}${suffix}`;
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  const revealEls = $$('.reveal, [data-split-lines]');
  function revealNow(el) {
    if (el.classList.contains('is-visible')) return;
    el.classList.add('is-visible');
    if (el.classList.contains('stats')) {
      $$('[data-count]', el).forEach(animateCount);
    }
    if (el.classList.contains('discipline')) {
      $('.skill-list', el)?.classList.add('is-visible');
    }
  }

  if ('IntersectionObserver' in window && !reducedMotion) {
    const revealObserver = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        revealNow(entry.target);
        obs.unobserve(entry.target);
      });
    }, { threshold: 0.05, rootMargin: '0px 0px -20px 0px' });

    revealEls.forEach((el) => revealObserver.observe(el));

    // Safety net for fast scrolls / anchor jumps: never leave passed content hidden
    const catchUpReveals = () => {
      revealEls.forEach((el) => {
        if (el.classList.contains('is-visible')) return;
        if (el.getBoundingClientRect().top < window.innerHeight * 0.9) revealNow(el);
      });
    };
    window.addEventListener('scroll', catchUpReveals, { passive: true });
    window.addEventListener('hashchange', () => window.setTimeout(catchUpReveals, 120));
    catchUpReveals();
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
    $$('[data-count]').forEach((el) => { el.textContent = `${el.dataset.count}${el.dataset.suffix || ''}`; });
    $$('.skill-list').forEach((el) => el.classList.add('is-visible'));
  }

  /* ----------------------------------------------------------------------
     4. Typing role rotation
     ---------------------------------------------------------------------- */
  const roles = [
    'Website Designer',
    'Front-End Developer',
    'Software & Hardware Engineer',
    'Student at the Faculty of Computers and Information',
  ];
  const typingEl = $('.typing__text');
  if (typingEl) {
    if (reducedMotion) {
      typingEl.textContent = roles[0];
    } else {
      let roleIdx = 0;
      let charIdx = 0;
      let deleting = false;

      const typeTick = () => {
        const word = roles[roleIdx];
        let delay = 70;

        if (!deleting) {
          charIdx++;
          typingEl.textContent = word.slice(0, charIdx);
          if (charIdx === word.length) {
            deleting = true;
            delay = 1800;
          } else {
            delay = 65 + Math.random() * 55;
          }
        } else {
          charIdx--;
          typingEl.textContent = word.slice(0, charIdx);
          if (charIdx === 0) {
            deleting = false;
            roleIdx = (roleIdx + 1) % roles.length;
            delay = 320;
          } else {
            delay = 34;
          }
        }
        window.setTimeout(typeTick, delay);
      };
      window.setTimeout(typeTick, reducedMotion ? 0 : 1100);
    }
  }

  /* ----------------------------------------------------------------------
     5. Header, scroll progress, active nav & process rail
     ---------------------------------------------------------------------- */
  const header = $('#header');
  const scrollProgress = $('#scrollProgress');
  const processRail = $('#processRail');
  const processSection = $('#process');
  const steps = $$('.process__step');
  const navLinks = $$('.nav__link');

  function onScroll() {
    const y = window.scrollY;
    header?.classList.toggle('is-scrolled', y > 30);

    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    if (scrollProgress) scrollProgress.style.width = `${docHeight > 0 ? (y / docHeight) * 100 : 0}%`;

    if (processRail && processSection) {
      const rect = processSection.getBoundingClientRect();
      const start = window.innerHeight * 0.65;
      const progress = Math.max(0, Math.min(1, (start - rect.top) / (rect.height * 0.75)));
      processRail.style.height = `${progress * 100}%`;
      steps.forEach((step) => {
        step.classList.toggle('is-passed', step.getBoundingClientRect().top < window.innerHeight * 0.65);
      });
    }
  }

  let ticking = false;
  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(() => { onScroll(); ticking = false; });
      ticking = true;
    }
  }, { passive: true });
  onScroll();

  if ('IntersectionObserver' in window) {
    const sections = $$('main section[id]');
    const navObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navLinks.forEach((link) => {
          link.classList.toggle('is-active', link.getAttribute('href') === `#${entry.target.id}`);
        });
      });
    }, { rootMargin: '-35% 0px -55% 0px' });
    sections.forEach((s) => navObserver.observe(s));
  }

  /* ----------------------------------------------------------------------
     6. Mobile navigation
     ---------------------------------------------------------------------- */
  const menuToggle = $('#menuToggle');
  const nav = $('#nav');
  const setMenu = (open) => {
    nav?.classList.toggle('is-open', open);
    menuToggle?.setAttribute('aria-expanded', String(open));
    menuToggle?.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    document.body.classList.toggle('no-scroll', open);
  };
  menuToggle?.addEventListener('click', () => setMenu(!nav.classList.contains('is-open')));
  $$('.nav__link').forEach((link) => link.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') setMenu(false);
  });

  /* ----------------------------------------------------------------------
     7. Custom cursor & magnetic buttons
     ---------------------------------------------------------------------- */
  const cursor = $('#cursor');
  const cursorDot = $('.cursor__dot', cursor);
  const cursorRing = $('.cursor__ring', cursor);
  const cursorText = $('#cursorText');

  if (cursor && !reducedMotion && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    let mx = -100, my = -100, rx = -100, ry = -100;
    document.addEventListener('mousemove', (e) => {
      mx = e.clientX; my = e.clientY;
      if (cursorDot) cursorDot.style.transform = `translate(${mx}px, ${my}px) translate(-50%, -50%)`;
    }, { passive: true });

    const cursorLoop = () => {
      rx += (mx - rx) * 0.16;
      ry += (my - ry) * 0.16;
      if (cursorRing) cursorRing.style.transform = `translate(${rx}px, ${ry}px) translate(-50%, -50%)`;
      requestAnimationFrame(cursorLoop);
    };
    cursorLoop();

    $$('[data-cursor], a, button, input, select, textarea').forEach((el) => {
      el.addEventListener('mouseenter', () => {
        cursor.classList.add('is-hover');
        if (cursorText) cursorText.textContent = el.dataset.cursor || '';
      });
      el.addEventListener('mouseleave', () => {
        cursor.classList.remove('is-hover');
        if (cursorText) cursorText.textContent = '';
      });
    });

    $$('.magnetic').forEach((el) => {
      el.addEventListener('mousemove', (e) => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width / 2) * 0.22;
        const y = (e.clientY - r.top - r.height / 2) * 0.28;
        el.style.transform = `translate(${x}px, ${y}px)`;
      });
      el.addEventListener('mouseleave', () => { el.style.transform = ''; });
    });
  }

  /* ----------------------------------------------------------------------
     8. 3D tilt cards & parallax glows
     ---------------------------------------------------------------------- */
  if (!reducedMotion && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    $$('[data-tilt]').forEach((el) => {
      el.addEventListener('mousemove', (e) => {
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform = `perspective(900px) rotateX(${-py * 6}deg) rotateY(${px * 6}deg)`;
      });
      el.addEventListener('mouseleave', () => { el.style.transform = ''; });
    });

    const parallaxEls = $$('[data-parallax]');
    window.addEventListener('scroll', () => {
      const y = window.scrollY;
      if (y > window.innerHeight * 1.2) return;
      parallaxEls.forEach((el) => {
        const speed = parseFloat(el.dataset.parallax || 0);
        el.style.translate = `0 ${y * speed}px`;
      });
    }, { passive: true });
  }

  /* ----------------------------------------------------------------------
     9. Hero particle constellation canvas
     ---------------------------------------------------------------------- */
  const canvas = $('#heroCanvas');
  if (canvas && !reducedMotion) {
    const ctx = canvas.getContext('2d');
    let w = 0, h = 0, particles = [];
    const count = () => Math.min(72, Math.floor((w * h) / 18000));

    function resizeCanvas() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      particles = Array.from({ length: count() }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.28,
        vy: (Math.random() - 0.5) * 0.28,
        r: Math.random() * 1.5 + 0.5,
      }));
    }

    function draw() {
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > w) p.vx *= -1;
        if (p.y < 0 || p.y > h) p.vy *= -1;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(217, 172, 108, 0.45)';
        ctx.fill();

        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];
          const dist = Math.hypot(p.x - q.x, p.y - q.y);
          if (dist < 130) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = `rgba(217, 172, 108, ${(1 - dist / 130) * 0.13})`;
            ctx.lineWidth = 0.7;
            ctx.stroke();
          }
        }
      }
      requestAnimationFrame(draw);
    }

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    draw();
  }

  /* ----------------------------------------------------------------------
     10. Contact: copy phone number & WhatsApp inquiry form
     ---------------------------------------------------------------------- */
  const phone = '01210544925';
  const whatsappNumber = '201210544925';
  const copiedNote = $('#copiedNote');
  let copiedTimer = null;

  async function copyPhone(e) {
    try {
      e.preventDefault();
      await navigator.clipboard.writeText(phone);
      copiedNote?.classList.add('is-visible');
      window.clearTimeout(copiedTimer);
      copiedTimer = window.setTimeout(() => copiedNote?.classList.remove('is-visible'), 2600);
    } catch {
      // Clipboard unavailable: let the tel: link work normally.
    }
  }
  $('#copyPhone')?.addEventListener('click', copyPhone);
  $('#copyPhoneBtn')?.addEventListener('click', copyPhone);

  const contactForm = $('#contactForm');
  const formStatus = $('#formStatus');
  contactForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = $('#name');
    const message = $('#message');
    let valid = true;

    [name, message].forEach((field) => {
      const ok = field.checkValidity() && field.value.trim().length > 0;
      field.classList.toggle('is-invalid', !ok);
      if (!ok) valid = false;
    });

    if (!valid) {
      formStatus.textContent = 'Please add your name and a short message.';
      formStatus.classList.add('is-error');
      return;
    }

    formStatus.classList.remove('is-error');
    formStatus.textContent = 'Opening WhatsApp…';
    const text = `Hello Kareem, I'm ${name.value.trim()}.\n\nInquiry: ${$('#subject').value}\n\n${message.value.trim()}`;
    window.open(`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
    window.setTimeout(() => {
      formStatus.textContent = 'If WhatsApp did not open, call or message 01210544925 directly.';
    }, 1400);
  });

  $$('#contactForm input, #contactForm textarea').forEach((field) => {
    field.addEventListener('input', () => field.classList.remove('is-invalid'));
  });

  /* ----------------------------------------------------------------------
     11. Footer year
     ---------------------------------------------------------------------- */
  const yearEl = $('#year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
/* ----------------------------------------------------------------------
     12. Extra motion layer: mouse parallax, button ripples, hover spotlight
     ---------------------------------------------------------------------- */
  if (!reducedMotion) {
    // Gentle parallax on hero shapes / sparkles / ambient orbs with pointer
    const pointerTargets = $$('.hero__shapes, .hero__sparkles, .ambient__orb');
    let px = 0, py = 0, cx = 0, cy = 0;
    document.addEventListener('mousemove', (e) => {
      px = (e.clientX / window.innerWidth - 0.5) * 2;
      py = (e.clientY / window.innerHeight - 0.5) * 2;
    }, { passive: true });

    const pointerLoop = () => {
      cx += (px - cx) * 0.05;
      cy += (py - cy) * 0.05;
      pointerTargets.forEach((el, i) => {
        const depth = (i % 3 + 1) * 8;
        el.style.translate = `${(cx * depth).toFixed(1)}px ${(cy * depth).toFixed(1)}px`;
      });
      requestAnimationFrame(pointerLoop);
    };
    if (pointerTargets.length) pointerLoop();

    // Button ripple on click
    $$('.btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const rect = btn.getBoundingClientRect();
        const ripple = document.createElement('span');
        ripple.className = 'btn__ripple';
        const size = Math.max(rect.width, rect.height) * 2;
        ripple.style.width = ripple.style.height = `${size}px`;
        ripple.style.left = `${e.clientX - rect.left - size / 2}px`;
        ripple.style.top = `${e.clientY - rect.top - size / 2}px`;
        btn.appendChild(ripple);
        ripple.addEventListener('animationend', () => ripple.remove());
      });
    });

    // Hover spotlight on discipline cards
    $$('.discipline').forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const r = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${e.clientX - r.left}px`);
        card.style.setProperty('--my', `${e.clientY - r.top}px`);
      });
    });

    // Parallax drift for atmosphere photo
    const atmo = $('.atmosphere .photo-backdrop__layer--one');
    const atmo2 = $('.atmosphere .photo-backdrop__layer--two');
    if (atmo || atmo2) {
      let atmoTick = false;
      window.addEventListener('scroll', () => {
        if (atmoTick) return;
        atmoTick = true;
        requestAnimationFrame(() => {
          const section = $('#atmosphere');
          if (section) {
            const rect = section.getBoundingClientRect();
            if (rect.top < window.innerHeight && rect.bottom > 0) {
              const offset = (window.innerHeight / 2 - (rect.top + rect.height / 2)) * 0.12;
              if (atmo) atmo.style.translate = `0 ${offset}px`;
              if (atmo2) atmo2.style.translate = `0 ${-offset * 0.6}px`;
            }
          }
          atmoTick = false;
        });
      }, { passive: true });
    }
  }
})();

