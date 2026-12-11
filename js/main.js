const typeTargets = document.querySelectorAll('[data-type]');
const prefersReducedMotion = false;
const TYPING_SPEED = 35;
const MAX_DURATION = 2000;
const lightbox = document.getElementById('lightbox');
const lightboxImg = lightbox.querySelector('img');
const contactForm = document.getElementById('contact-form');
const successModal = document.getElementById('success-modal');

let typingQueue = Promise.resolve();

function prepareTyping(el) {
  const text = el.textContent.trim().replace(/\s+/g, ' ');
  const wrap = document.createElement('span');
  const typed = document.createElement('span');
  const rest = document.createElement('span');

  typed.className = 'typed';
  rest.style.visibility = 'hidden';
  rest.textContent = text;

  wrap.append(typed, rest);
  el.textContent = '';
  el.append(wrap);

  return { el, typed, rest, text };
}

function typeText({ el, typed, rest, text }) {
  return new Promise((resolve) => {
    const speed = Number(el.dataset.speed) || TYPING_SPEED;
    const ticks = Math.max(1, Math.floor(MAX_DURATION / speed));
    const step = Math.max(1, Math.ceil(text.length / ticks));

    let i = 0;
    el.classList.add('is-typing');

    const tick = () => {
      i = Math.min(i + step, text.length);
      typed.textContent = text.slice(0, i);
      rest.textContent = text.slice(i);

      if (i < text.length) {
        setTimeout(tick, speed);
      } else {
        el.classList.remove('is-typing');
        resolve();
      }
    };

    tick();
  });
}

if (!prefersReducedMotion && typeTargets.length) {
  const items = new Map();

  const typingObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      typingObserver.unobserve(entry.target);
      typingQueue = typingQueue.then(() => typeText(items.get(entry.target)));
    });
  }, { threshold: 0.5 });

  typeTargets.forEach((el) => {
    items.set(el, prepareTyping(el));
    typingObserver.observe(el);
  });
}

document.querySelectorAll('.hobby-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.getElementById(btn.dataset.modal).showModal();
  });
});

document.querySelectorAll('.modal').forEach(modal => {
  modal.querySelector('.modal__close').addEventListener('click', () => modal.close());

  modal.addEventListener('click', e => {
    if (e.target === modal) modal.close();
  });
});

document.querySelectorAll('.modal__gallery img').forEach(img => {
  img.addEventListener('click', () => {
    lightboxImg.src = img.src;
    lightboxImg.alt = img.alt;
    lightbox.showModal();
  });
});

lightbox.addEventListener('click', () => lightbox.close());

const revealTargets = document.querySelectorAll(
  '.hero__inner, .section-title, .skill-card, .project-card, .contact-form, #about .accordion__item'
);

revealTargets.forEach(el => el.classList.add('reveal'));

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    const el = entry.target;

    if (entry.isIntersecting) {
      el.classList.add('is-visible');
    } else if (entry.boundingClientRect.top > 0) {
      el.classList.remove('is-visible');
    }
  });
}, { threshold: 0.15 });

revealTargets.forEach(el => revealObserver.observe(el));

contactForm.addEventListener('submit', (e) => {
  e.preventDefault();
  successModal.showModal();
  contactForm.reset();
  setTimeout(() => successModal.close(), 3000);
});

const themeToggle = document.getElementById('theme-toggle');
const themeIcon = document.getElementById('theme-icon');
const root = document.documentElement;

function applyTheme(theme) {
  root.dataset.theme = theme;

  const goingToLight = theme === 'dark';
  themeToggle.setAttribute(
    'aria-label',
    goingToLight ? 'Switch to light mode' : 'Switch to dark mode'
  );
  themeIcon.src = goingToLight
    ? 'assets/icons/toggle-light.png'
    : 'assets/icons/toggle-dark.png';

  try { localStorage.setItem('theme', theme); } catch {}
}

let savedTheme = 'dark';
try { savedTheme = localStorage.getItem('theme') || 'dark'; } catch {}
applyTheme(savedTheme);

themeToggle.addEventListener('click', () => {
  applyTheme(root.dataset.theme === 'dark' ? 'light' : 'dark');
});