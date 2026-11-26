'use strict';
const slides = [...document.querySelectorAll('.slide')];
let current = 0;
const fragments = () => [...slides[current].querySelectorAll('.fragment')];
function render() {
  slides.forEach((slide, i) => {
    slide.classList.toggle('active', i === current);
    slide.setAttribute('aria-hidden', String(i !== current));
  });
  document.querySelector('#counter').textContent = `${current + 1} / ${slides.length}`;
  const scene = document.querySelector('#coupling-scene');
  if (scene) {
    const steps = [...scene.querySelectorAll('.fragment')];
    const shown = steps.filter(step => step.classList.contains('visible')).length;
    document.querySelector('#scene-step-status').textContent = `Sequenza ${shown} / ${steps.length}`;
  }
  document.querySelector('#bar').style.width = `${(current + 1) / slides.length * 100}%`;
  document.querySelector('#prev').disabled = current === 0 && !fragments().some(f => f.classList.contains('visible'));
  document.querySelector('#next').disabled = current === slides.length - 1 && fragments().every(f => f.classList.contains('visible'));
  history.replaceState(null, '', `#slide-${current + 1}`);
}
function next() {
  const pending = fragments().find(f => !f.classList.contains('visible'));
  if (pending) { pending.classList.add('visible'); pending.removeAttribute('aria-hidden'); }
  else if (current < slides.length - 1) { current++; window.scrollTo(0, 0); }
  render();
}
function previous() {
  const shown = fragments().filter(f => f.classList.contains('visible'));
  if (shown.length) { shown.at(-1).classList.remove('visible'); shown.at(-1).setAttribute('aria-hidden', 'true'); }
  else if (current > 0) { current--; window.scrollTo(0, 0); }
  render();
}
async function fullscreen() {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else if (document.documentElement.requestFullscreen) await document.documentElement.requestFullscreen();
  } catch { alert('Schermo intero non disponibile: usa il comando del browser (F11 su Windows).'); }
}
const dialog = document.querySelector('#help-dialog');
document.querySelector('#next').addEventListener('click', next);
document.querySelector('#prev').addEventListener('click', previous);
document.querySelector('#fullscreen').addEventListener('click', fullscreen);
document.querySelector('#help').addEventListener('click', () => dialog.showModal());
document.querySelector('#close-help').addEventListener('click', () => dialog.close());
document.addEventListener('keydown', event => {
  if (dialog.open || event.altKey || event.ctrlKey || event.metaKey || /INPUT|TEXTAREA|SELECT|BUTTON/.test(event.target.tagName)) return;
  if (['ArrowRight', 'PageDown', ' '].includes(event.key)) { event.preventDefault(); next(); }
  else if (['ArrowLeft', 'PageUp'].includes(event.key)) { event.preventDefault(); previous(); }
  else if (event.key === 'Home') { event.preventDefault(); current = 0; render(); }
  else if (event.key === 'End') { event.preventDefault(); current = slides.length - 1; render(); }
  else if (event.key.toLowerCase() === 'f') fullscreen();
});
document.querySelectorAll('.fragment').forEach(f => f.setAttribute('aria-hidden', 'true'));
const initial = /^#slide-(\d+)$/.exec(location.hash);
if (initial) current = Math.max(0, Math.min(slides.length - 1, Number(initial[1]) - 1));
render();
