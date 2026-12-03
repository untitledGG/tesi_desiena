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
    const shown = 1 + steps.filter(step => step.classList.contains('visible')).length;
    document.querySelector('#scene-step-status').textContent = `Sequenza ${shown} / ${steps.length + 1}`;
  }
  document.querySelector('#bar').style.width = `${(current + 1) / slides.length * 100}%`;
  document.querySelector('#prev').disabled = current === 0 && !fragments().some(f => f.classList.contains('visible'));
  document.querySelector('#next').disabled = current === slides.length - 1 && fragments().every(f => f.classList.contains('visible'));
  history.replaceState(null, '', `#slide-${current + 1}`);
  if(window.parent!==window)window.parent.postMessage({deck:true,hash:location.hash},'*');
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
  if(window.parent!==window){window.parent.postMessage({deck:true,fullscreen:true},'*');return;}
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
const blankScreen=document.createElement('div');
blankScreen.style.cssText='display:none;position:fixed;inset:0;z-index:99999';
document.body.append(blankScreen);
blankScreen.addEventListener('click',()=>blankScreen.style.display='none');
let slideNumber='',numberTimer;
document.querySelector('#help-dialog p').textContent='Avanti: Spazio, Invio, →, ↓, Page Down, N oppure clic sulla slide. Indietro: ←, ↑, Page Up, Backspace, P. Numero + Invio: vai alla slide. Home / End: prima / ultima slide. B o punto: schermo nero; W o virgola: bianco. F: schermo intero. Esc: esci dallo schermo intero. I tasti del browser (F5, Ctrl+F5) restano invariati.';
document.querySelector('#deck').addEventListener('click',event=>{
  if(!event.target.closest('button,a,input,select,textarea') && !getSelection()?.toString())next();
});
document.addEventListener('keydown', event => {
  if (dialog.open || event.altKey || event.ctrlKey || event.metaKey || /INPUT|TEXTAREA|SELECT/.test(event.target?.tagName) || event.target?.isContentEditable) return;
  const key=event.key.toLowerCase();
  if(event.repeat){event.preventDefault();return;}
  if(['b','.','w',','].includes(key)){
    event.preventDefault();
    const color=['b','.'].includes(key)?'black':'white';
    const same=blankScreen.style.display==='block' && blankScreen.style.background===color;
    blankScreen.style.background=color;blankScreen.style.display=same?'none':'block';return;
  }
  if(event.key==='Escape'){
    blankScreen.style.display='none';
    if(window.parent!==window)window.parent.postMessage({deck:true,exitFullscreen:true},'*');
    else if(document.fullscreenElement)document.exitFullscreen();
    return;
  }
  if(/^\d$/.test(event.key)){slideNumber+=event.key;clearTimeout(numberTimer);numberTimer=setTimeout(()=>slideNumber='',3000);event.preventDefault();return;}
  if(event.key==='Enter' && slideNumber){
    event.preventDefault();current=Math.max(0,Math.min(slides.length-1,Number(slideNumber)-1));slideNumber='';render();return;
  }
  if (['arrowright', 'arrowdown', 'pagedown', ' ', 'enter', 'n'].includes(key)) { event.preventDefault(); blankScreen.style.display='none';next(); }
  else if (['arrowleft', 'arrowup', 'pageup', 'backspace', 'p'].includes(key)) { event.preventDefault(); blankScreen.style.display='none';previous(); }
  else if (event.key === 'Home') { event.preventDefault(); current = 0; render(); }
  else if (event.key === 'End') { event.preventDefault(); current = slides.length - 1; render(); }
  else if (event.key.toLowerCase() === 'f') fullscreen();
});
document.querySelectorAll('.fragment').forEach(f => f.setAttribute('aria-hidden', 'true'));
const initial = /^#slide-(\d+)$/.exec(location.hash);
if (initial) current = Math.max(0, Math.min(slides.length - 1, Number(initial[1]) - 1));
render();
window.addEventListener('message',event=>{
  if(event.source!==window.parent || !event.data?.deck)return;
  if(event.data.key)document.dispatchEvent(new KeyboardEvent('keydown',{key:event.data.key,bubbles:true}));
  const match=/^#slide-(\d+)$/.exec(event.data.hash||'');
  if(match){current=Math.max(0,Math.min(slides.length-1,Number(match[1])-1));render();}
});
