/* ==========================================================
   Northbridge Digital — script.js
   Features: hamburger menu, dark/light toggle, sticky nav,
   scroll-to-top, contact form validation, hero terminal fx
   ========================================================== */

document.addEventListener('DOMContentLoaded', () => {

  /* ---------------- Footer year ---------------- */
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------------- Dark / Light mode toggle ---------------- */
  const root = document.documentElement;
  const themeToggle = document.getElementById('themeToggle');
  const THEME_KEY = 'nbd-theme';

  function getStoredTheme() {
    try {
      return window.localStorage.getItem(THEME_KEY);
    } catch (e) {
      return null;
    }
  }

  function storeTheme(value) {
    try {
      window.localStorage.setItem(THEME_KEY, value);
    } catch (e) {
      /* localStorage unavailable (e.g. sandboxed preview) — theme just won't persist */
    }
  }

  function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
    if (themeToggle) themeToggle.setAttribute('aria-pressed', theme === 'light');
  }

  const prefersLight = window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches;
  const initialTheme = getStoredTheme() || (prefersLight ? 'light' : 'dark');
  applyTheme(initialTheme);

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
      applyTheme(next);
      storeTheme(next);
    });
  }

  /* ---------------- Hamburger / mobile nav ---------------- */
  const hamburger = document.getElementById('hamburger');
  const primaryNav = document.getElementById('primaryNav');

  function closeMenu() {
    hamburger.classList.remove('open');
    primaryNav.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
    hamburger.setAttribute('aria-label', 'Open menu');
  }

  function toggleMenu() {
    const isOpen = primaryNav.classList.toggle('open');
    hamburger.classList.toggle('open', isOpen);
    hamburger.setAttribute('aria-expanded', String(isOpen));
    hamburger.setAttribute('aria-label', isOpen ? 'Close menu' : 'Open menu');
  }

  if (hamburger && primaryNav) {
    hamburger.addEventListener('click', toggleMenu);

    // Close the mobile menu whenever a nav link is tapped
    primaryNav.querySelectorAll('.nav-link').forEach((link) => {
      link.addEventListener('click', closeMenu);
    });

    // Close on outside click (mobile)
    document.addEventListener('click', (e) => {
      const clickedInsideNav = primaryNav.contains(e.target) || hamburger.contains(e.target);
      if (!clickedInsideNav && primaryNav.classList.contains('open')) closeMenu();
    });
  }

  /* ---------------- Sticky nav + scroll-to-top + active link ---------------- */
  const siteHeader = document.getElementById('siteHeader');
  const scrollTopBtn = document.getElementById('scrollTop');
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = Array.from(document.querySelectorAll('main .section[id]'));

  function onScroll() {
    const scrollY = window.scrollY;

    // Sticky nav shrink/shadow state
    if (siteHeader) siteHeader.classList.toggle('scrolled', scrollY > 12);

    // Scroll-to-top visibility
    if (scrollTopBtn) scrollTopBtn.classList.toggle('visible', scrollY > 480);

    // Active nav link based on section in view
    let currentId = sections.length ? sections[0].id : null;
    const offset = 120;
    sections.forEach((section) => {
      if (section.offsetTop - offset <= scrollY) currentId = section.id;
    });
    navLinks.forEach((link) => {
      link.classList.toggle('active', link.getAttribute('href') === `#${currentId}`);
    });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (scrollTopBtn) {
    scrollTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ---------------- Contact form validation ---------------- */
  const form = document.getElementById('contactForm');
  const successMsg = document.getElementById('formSuccess');

  const validators = {
    fullName: (value) => {
      if (!value.trim()) return 'Please enter your name.';
      if (value.trim().length < 2) return 'That name looks too short.';
      return '';
    },
    email: (value) => {
      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!value.trim()) return 'Please enter your email address.';
      if (!emailPattern.test(value.trim())) return 'Please enter a valid email address.';
      return '';
    },
    subject: (value) => {
      if (!value) return 'Please choose a subject.';
      return '';
    },
    message: (value) => {
      if (!value.trim()) return 'Please add a short message.';
      if (value.trim().length < 10) return 'Please add a bit more detail (10+ characters).';
      return '';
    },
  };

  function showFieldError(fieldName, message) {
    const input = document.getElementById(fieldName);
    const errorEl = document.getElementById(`err-${fieldName}`);
    const row = input.closest('.form-row');
    if (errorEl) errorEl.textContent = message;
    if (row) row.classList.toggle('invalid', Boolean(message));
  }

  function validateField(fieldName) {
    const input = document.getElementById(fieldName);
    const message = validators[fieldName](input.value);
    showFieldError(fieldName, message);
    return !message;
  }

  if (form) {
    // Live validation as the user leaves each field
    Object.keys(validators).forEach((fieldName) => {
      const input = document.getElementById(fieldName);
      if (input) {
        input.addEventListener('blur', () => validateField(fieldName));
        input.addEventListener('input', () => {
          const row = input.closest('.form-row');
          if (row && row.classList.contains('invalid')) validateField(fieldName);
        });
      }
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();

      const fieldNames = Object.keys(validators);
      const results = fieldNames.map((name) => validateField(name));
      const allValid = results.every(Boolean);

      if (!allValid) {
        successMsg.textContent = '';
        const firstInvalid = fieldNames.find((name, i) => !results[i]);
        if (firstInvalid) document.getElementById(firstInvalid).focus();
        return;
      }

      // No backend in this project — simulate a successful send.
      successMsg.textContent = "Thanks — your message is in. We'll reply within one business day.";
      form.reset();
      fieldNames.forEach((name) => showFieldError(name, ''));
    });
  }

  /* ---------------- Hero terminal typewriter ---------------- */
  const typedEl = document.getElementById('typedLine');
  const out1 = document.getElementById('termOut1');
  const out2 = document.getElementById('termOut2');

  const commands = [
    { cmd: 'deploy --client=you', out: ['✓ infrastructure provisioned', '✓ health checks passing'] },
    { cmd: 'audit --scope=perimeter', out: ['✓ 0 critical findings', '✓ report sent to team'] },
    { cmd: 'status --all-systems', out: ['✓ uptime 99.98%', '✓ on-call: nobody paged'] },
  ];

  let cmdIndex = 0;

  function typeCommand() {
    if (!typedEl) return;
    const { cmd, out } = commands[cmdIndex % commands.length];
    let charIndex = 0;
    typedEl.textContent = '';
    out1.textContent = '';
    out2.textContent = '';

    const typeInterval = setInterval(() => {
      charIndex += 1;
      typedEl.textContent = cmd.slice(0, charIndex);
      if (charIndex >= cmd.length) {
        clearInterval(typeInterval);
        setTimeout(() => { out1.textContent = out[0]; }, 300);
        setTimeout(() => { out2.textContent = out[1]; }, 650);
        setTimeout(() => {
          cmdIndex += 1;
          typeCommand();
        }, 2600);
      }
    }, 45);
  }

  typeCommand();

});
