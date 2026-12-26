/* Small helpers for the homepage. The site still works if this file does not load. */
document.documentElement.classList.add('js');

// Hide time-limited pieces on their own: <section data-until="2027-02-01"> disappears on February 1
document.querySelectorAll('[data-until]').forEach((el) => {
  if (new Date() >= new Date(el.dataset.until + 'T00:00:00')) el.hidden = true;
});
// ...and the opposite: data-from="2027-01-11" appears on January 11
document.querySelectorAll('[data-from]').forEach((el) => {
  el.hidden = new Date() < new Date(el.dataset.from + 'T00:00:00');
});

// Photo slideshow: changes on its own, with arrows and a pause button
const SECONDS_PER_PHOTO = 4;
document.querySelectorAll('.slides').forEach((box) => {
  const slides = [...box.querySelectorAll('.slide')];
  const pause = box.querySelector('.slides-pause');
  let paused = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let current = 0;
  let timer;

  const restart = () => {
    clearTimeout(timer);
    pause.setAttribute('aria-pressed', paused);
    if (!paused) timer = setTimeout(() => show(current + 1), SECONDS_PER_PHOTO * 1000);
  };
  const show = (index) => {
    slides[current].classList.remove('is-on');
    current = (index + slides.length) % slides.length;
    slides[current].classList.add('is-on');
    restart();
  };

  box.querySelector('.slides-prev').addEventListener('click', () => show(current - 1));
  box.querySelector('.slides-next').addEventListener('click', () => show(current + 1));
  pause.addEventListener('click', () => { paused = !paused; restart(); });
  restart();
});

// Classes: pick an arch (or swipe on a phone) to show its details
{
  const rail = document.querySelector('.arches');
  const tabs = [...rail.querySelectorAll('.arch')];
  const middle = (tab) => tab.offsetLeft - rail.offsetLeft + tab.offsetWidth / 2 - rail.clientWidth / 2;
  const swipes = () => rail.scrollWidth > rail.clientWidth + 1;

  const select = (tab) => tabs.forEach((t) => {
    const on = t === tab;
    t.setAttribute('aria-selected', on);
    t.tabIndex = on ? 0 : -1;
    document.getElementById(t.getAttribute('aria-controls')).classList.toggle('is-on', on);
  });
  const pick = (tab) => {
    select(tab);
    if (swipes()) rail.scrollTo({ left: middle(tab), behavior: 'smooth' });
  };

  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => pick(tab));
    tab.addEventListener('keydown', (e) => {
      const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (!step) return;
      e.preventDefault();
      const next = tabs[(i + step + tabs.length) % tabs.length];
      next.focus({ preventScroll: true });
      pick(next);
    });
  });

  let wait;
  rail.addEventListener('scroll', () => {
    clearTimeout(wait);
    wait = setTimeout(() => {
      if (!swipes()) return;
      select(tabs.reduce((a, b) => Math.abs(middle(b) - rail.scrollLeft) < Math.abs(middle(a) - rail.scrollLeft) ? b : a));
    }, 90);
  }, { passive: true });

  const start = tabs[2]; // the middle arch
  select(start);
  if (swipes()) rail.scrollLeft = middle(start);
}

// Phone menu: close it after a tap
{
  const menu = document.querySelector('.menu');
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) menu.open = false; });
}

// Phone booking bar: show it except over the hero, the booking calendar and the last section
{
  const bar = document.querySelector('.bar');
  const inView = new Set();
  const watch = new IntersectionObserver((entries) => {
    entries.forEach((e) => (e.isIntersecting ? inView.add(e.target) : inView.delete(e.target)));
    bar.classList.toggle('is-on', inView.size === 0);
  });
  document.querySelectorAll('.hero, .widget, .contact').forEach((el) => watch.observe(el));
}
