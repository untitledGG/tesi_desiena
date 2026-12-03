'use strict';
// Separate dense figures into successive full-size views without changing slide numbers.
(() => {
 function page(slide, figure, first=false) {
  const panel=document.createElement('div');
  panel.className='reading-panel'+(first?' reading-first':' fragment');
  panel.append(figure);slide.append(panel);return panel;
 }
 const validation=document.querySelector('.validation-slide');
 validation.querySelector('.validation-math>p:last-child').remove();
 const figures=[...validation.querySelectorAll('.validation-results-figures>figure')];
 figures[0].querySelector('img').src='assets/validation-0-readable.svg';
 figures[1].querySelector('img').src='assets/validation-45-readable.svg';
 figures[3].querySelector('img').src='assets/tst-s9-readable.svg';
 figures[3].querySelector('figcaption')?.remove();
 validation.classList.add('validation-combined');
 const meshTable=validation.querySelector('.validation-net-table');
 meshTable.querySelector('thead tr').lastElementChild.textContent='Lato minimo cella CFD [mm]';
 [...meshTable.querySelectorAll('tbody tr')].forEach((row,i)=>row.lastElementChild.textContent=['15,00','22,55','37,57'][i]);
 const comparison=document.querySelector('.setup-comparison-slide');
 comparison.querySelector('.setup-comparison-plots figure:nth-child(2) img').src='assets/setup-comparison-readable.svg';
 const uncertainty=document.querySelector('.uncertainty-method-slide');
 const layout=uncertainty.querySelector('.uncertainty-visual-layout');
 const steps=layout.querySelector('ol');
 layout.remove();
 const caveat=uncertainty.querySelector('.results-caveat');
 uncertainty.querySelector('h2').textContent='Sensibilità al raffinamento e margine adottato';
 function diagnostic(image,title,body,first=false) {
  const content=document.createElement('div');
  content.className='refinement-diagnostic';
  content.innerHTML=`<figure><div class="diagnostic-plot"><img src="assets/${image}" alt="${title}"><div class="diagnostic-title">${title}</div></div></figure><div class="diagnostic-notes">${body}</div>`;
  return content;
 }
 const richardson=diagnostic('richardson-study.png','Richardson · fit illustrativo',`
  <h3>Risposta al raffinamento</h3>
  <p>Tre griglie: <strong>2,7 · 6,4 · 12,5 milioni</strong> di celle.</p>
  <p>Forza media: <strong>0,408 → 0,391 → 0,366 kN</strong>.</p>
  <h3>Modello della curva</h3>
  <p class="diagnostic-equation">F(h) = F₀ + C(h − h₀)<sup>p</sup></p>
  <p>Il valore 0,352 kN è il parametro F₀ del modello traslato, raggiunto in h₀ &gt; 0: <strong>non è una soluzione esatta dimostrata per h → 0</strong>.</p>
  <p>La curva descrive i dati, ma da sola non certifica la convergenza.</p>`,true);
 const reasoning=document.createElement('div');
 reasoning.className='refinement-reasoning';
 reasoning.innerHTML=`<ol class="load-path">
  <li><strong>Lanterna Clean · terna di refinement</strong>
  <table class="refinement-table"><caption>Caso indicato in tesi come Clean Real Domain</caption><thead><tr><th>Griglia</th><th>N celle [M]</th><th>F̄<sub>D</sub> [kN]</th></tr></thead><tbody><tr><th>Grossolana</th><td>2,7</td><td>0,408</td></tr><tr><th>Intermedia</th><td>6,4</td><td>0,391</td></tr><tr><th>Fine</th><td>12,5</td><td>0,366</td></tr></tbody></table>
  <p>Terna distinta dal setup finale da 16,54 M celle. Le differenze crescono: 17 → 25 N.</p></li>
  <li><strong>Sensibilità tra le due griglie più fini</strong><p class="fouling-equation">δ = |391 − 366| / 366 = 6,83%</p><p>È una variazione misurata, non l’errore rispetto alla soluzione limite.</p></li>
  <li><strong>Scelta del margine operativo</strong><p class="fouling-equation">2 × 6,83% = 13,66% ≈ 14%</p><p>Il fattore 2 è convenzionale: non è ricavato da una legge di convergenza verificata.</p></li>
 </ol>`;
 richardson.querySelector('.diagnostic-notes').innerHTML='<h3>Fit illustrativo, non validazione</h3><p>F(h) = F₀ + C(h − h₀)<sup>p</sup>. La curva è una costruzione parametrica: <strong>F₀ = 0,352 kN non è un valore esatto verificato</strong>, né il limite dimostrato per h → 0.</p>';
 const combined=document.createElement('div');
 combined.className='refinement-combined';
 combined.append(richardson,reasoning);
 const conclusion=document.createElement('div');
 conclusion.className='refinement-takeaway';
 conclusion.innerHTML='<strong>La terna non dimostra la convergenza.</strong> Il raffinamento produce variazioni crescenti della forza media; il fit non identifica una soluzione limite verificata.';
 reasoning.append(conclusion);
 page(uncertainty,combined,true);
 const explanation=page(uncertainty,steps);
 steps.innerHTML=`
  <li><strong>TST · incertezza temporale della media</strong>
   <p>Selezione della coda a regime e valutazione della media tenendo conto della correlazione temporale.</p>
   <div class="fouling-equation">t<sub>TST</sub> = arg min<sub>t<sub>c</sub></sub> u<sub>95</sub>(t<sub>c</sub>) &nbsp; · &nbsp; U<sub>TST</sub> = 2 u<sub>1</sub></div>
   <p>u<sub>1</sub> = u<sub>95</sub>/1,96</p>
  </li>
  <li><strong>Costruzione delle bande nei grafici</strong>
   <div class="fouling-equation">U<sub>ref</sub> = 0,14 |F̄<sub>D</sub>| &nbsp; · &nbsp; U<sub>CFD</sub> = √(U<sub>TST</sub>² + U<sub>ref</sub>²)</div>
   <p>Combinazione convenzionale, senza copertura probabilistica assegnata. Il margine Clean è esteso ai casi fouled senza uno studio di mesh dedicato.</p>
  </li>`;
 const refinementSteps=[...reasoning.querySelectorAll('li')].slice(1);
 steps.prepend(...refinementSteps);
 steps.classList.add('uncertainty-calculation-grid');
 caveat.remove();
 uncertainty.classList.add('reading-sequences','reading-uncertainty');
 const results=document.querySelector('.lantern-results-slide');
 const charts=[...results.querySelectorAll('.lantern-chart-grid>figure')];
 charts.forEach((figure,i)=>figure.querySelector('img').src='assets/results-'+['clean','medium','heavily'][i]+'-readable.svg');
 results.classList.add('results-combined');
})();

