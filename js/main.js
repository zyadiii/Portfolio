const typeTargets = document.querySelectorAll('[data-type]');
const prefersReducedMotion = false;
const TYPING_SPEED = 35;
const MAX_DURATION = 2000;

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

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      observer.unobserve(entry.target);
      typingQueue = typingQueue.then(() => typeText(items.get(entry.target)));
    });
  }, { threshold: 0.5 });

  typeTargets.forEach((el) => {
    items.set(el, prepareTyping(el));
    observer.observe(el);
  });
}