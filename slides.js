/* Hero photos: change on their own, and visitors can also use the arrows.
   To add or swap a photo, edit the images in index.html and fr.html. */
const SECONDS_PER_PHOTO = 3;

document.querySelectorAll('.hero-slides').forEach((box) => {
  const slides = [...box.querySelectorAll('.slide')];
  const pause = box.querySelector('.slides-pause');
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let current = 0;
  let timer;

  function show(index) {
    slides[current].classList.remove('is-on');
    current = (index + slides.length) % slides.length;
    slides[current].classList.add('is-on');
    restart();
  }

  // Every change restarts the countdown, so a photo picked by hand gets its full time
  function restart() {
    clearTimeout(timer);
    if (pause.checked || reduceMotion.matches) return;
    timer = setTimeout(() => show(current + 1), SECONDS_PER_PHOTO * 1000);
  }

  box.querySelector('.slides-prev').addEventListener('click', () => show(current - 1));
  box.querySelector('.slides-next').addEventListener('click', () => show(current + 1));
  pause.addEventListener('change', restart);
  reduceMotion.addEventListener('change', restart);
  restart();
});
