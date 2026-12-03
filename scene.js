'use strict';
// Vector-only axonometric schematic. No external libraries or simulated data.
(() => {
  const svg = document.querySelector('#coupling-scene');
  const ns = 'http://www.w3.org/2000/svg';
  const el = (name, attrs, parent = svg) => {
    const n = document.createElementNS(ns, name);
    Object.entries(attrs).forEach(([k,v]) => n.setAttribute(k, v));
    parent.appendChild(n); return n;
  };
  const txt = (parent,x,y,value,cls='') => {
    const t=el('text',{x,y,class:cls},parent);
    // Explicit SVG runs: no dependence on the font's Unicode subscript coverage.
    const subs={'₀':'0','₁':'1','₂':'2','₃':'3','₄':'4','ᵢ':'i','ₖ':'k','ₙ':'n','₌':'='};
    const sup={'²':'2','³':'3','⁴':'4'};
    const tokens=String(value).split(/(_[A-Za-z]+(?:,[A-Za-zᵢ]+)?|[₀₁₂₃₄ᵢₖₙ₌]+|[²³⁴]+)/g);
    tokens.filter(Boolean).forEach(token=>{
      const sub=token.startsWith('_') || /^[₀₁₂₃₄ᵢₖₙ₌]+$/.test(token);
      const upper=/^[²³⁴]+$/.test(token);
      const span=el('tspan',sub||upper?{'font-size':'70%',dy:sub?'0.28em':'-0.45em'}:{},t);
      span.textContent=token.replace(/^_/,'').split('').map(c=>subs[c]||sup[c]||c).join('');
      if(sub||upper)el('tspan',{dy:sub?'-0.28em':'0.45em','font-size':'70%'},t).textContent='\u200b';
    });
    return t;
  };
  const p = (x,y,z) => [65+x+0.65*y,435-0.38*y-z];
  // Explicit arrow geometry: shaft stops at the base of the tip.
  // No SVG markers, whose fixed size was excessive on the short vectors.
  const line = (g,a,b,color='#bdcbd5',width=1,arrow='') => {
    const length=Math.hypot(b[0]-a[0],b[1]-a[1]);
    if(!length)return;
    const ux=(b[0]-a[0])/length,uy=(b[1]-a[1])/length;
    const head=arrow?Math.min(length*.25,Math.max(6,width*3)):0;
    const half=head*.38;
    const base=[b[0]-ux*head,b[1]-uy*head];
    const shaft=el('line',{x1:a[0],y1:a[1],x2:base[0],y2:base[1],stroke:color,'stroke-width':width,'stroke-linecap':'butt'},g);
    if(arrow)el('polygon',{points:[b,[base[0]-uy*half,base[1]+ux*half],[base[0]+uy*half,base[1]-ux*half]].map(v=>v.join(',')).join(' '),fill:color,stroke:'none'},g);
    return shaft;
  };
  const group=()=>el('g',{class:'fragment'});
  function label(g,y,title,formula,detail){
    const card=el('g',{class:'formula-card'},g);
    el('rect',{x:817,y:y-23,width:362,height:80,rx:9,fill:'#f3f7fa'},card);
    txt(card,834,y,title.replace(/^\d+\s+/, '• '),'step-title');txt(card,834,y+26,formula,'formula');
  }
  // 1: fluid volume, floor and rear grid.
  const fluid=group();
  fluid.setAttribute('id','scene-fluid');
  // The domain is the initial state: no empty sequence 0.
  fluid.classList.remove('fragment');
  fluid.classList.add('visible');
  el('polygon',{points:[p(0,0,0),p(560,0,0),p(560,210,0),p(0,210,0)].map(v=>v.join(',')).join(' '),fill:'#edf5f8'},fluid);
  for(let x=0;x<=560;x+=40){line(fluid,p(x,0,0),p(x,210,0));line(fluid,p(x,210,0),p(x,210,230));}
  for(let y=0;y<=210;y+=30)line(fluid,p(0,y,0),p(560,y,0));
  for(let z=0;z<=230;z+=46)line(fluid,p(0,210,z),p(560,210,z));
  for(const x of [0,560])for(const y of [0,210])line(fluid,p(x,y,0),p(x,y,230),'#9bafbd',1.4);
  for(const y of [0,210])line(fluid,p(0,y,230),p(560,y,230),'#9bafbd',1.4);
  for(const x of [0,560])line(fluid,p(x,0,230),p(x,210,230),'#9bafbd',1.4);
  const staticFlow=el('g',{class:'static-flow-arrows'},fluid);
  for(const y of [35,105,175])for(const z of [60,130,200])line(staticFlow,p(10,y,z),p(105,y,z),'#007d9b',2.5,'sc-blue');
  txt(fluid,80,485,'Dominio euleriano · u, p');
  const fieldCard=el('g',{class:'formula-card field-rans-card'},fluid);
  el('rect',{x:817,y:19,width:362,height:205,rx:9,fill:'#f3f7fa'},fieldCard);
  txt(fieldCard,834,42,'• Campo di moto · RANS','step-title');
  txt(fieldCard,834,70,'Conservazione della massa','small');
  txt(fieldCard,834,98,'∇ · ū = 0','formula');
  txt(fieldCard,834,128,'Conservazione della quantità di moto','small');
  txt(fieldCard,834,157,'Dū/Dt = −∇p̄/ρ + ν∇²ū − ∇·R + g','rans-momentum');
  txt(fieldCard,834,191,'R = media di u′ ⊗ u′ · tensioni di Reynolds','small');
  txt(fieldCard,834,212,'ū, p̄: campi medi · forma non stazionaria','small');
  label(fluid,42,'01  Campo di moto · RANS','∇ · ū = 0','');
  fluid.lastElementChild.classList.add('field-rans-summary');
  // 2: numerical screen within the fluid; physical mesh inset.
  const net=group();
  net.setAttribute('id','scene-net');
  el('polygon',{points:[p(280,0,0),p(280,210,0),p(280,210,230),p(280,0,230)].map(v=>v.join(',')).join(' '),fill:'#f4c496','fill-opacity':.27},net);
  for(let y=0;y<=210;y+=42)line(net,p(280,y,0),p(280,y,230),'#c76b2b',1.7);
  for(let z=0;z<=230;z+=46)line(net,p(280,0,z),p(280,210,z),'#c76b2b',1.7);
  for(let y=0;y<=210;y+=42)for(let z=0;z<=230;z+=46){const a=p(280,y,z);el('circle',{cx:a[0],cy:a[1],r:3,fill:'#c76b2b'},net);}
  label(net,42,'02  Rete: nodi ed elementi','Sₙ = A_solida,proj / A_pannello','Geometria, solidità e diametro dei fili');

  // Internal node and its four adjacent screen contributions, regular planar case.
  const area=group();
  area.setAttribute('id','scene-area');
  label(area,128,'• Effetto della solidità','Re = f(Sₙ, …)   C_D = g(Sₙ, Re, θ)','Sₙ influisce su Reynolds e drag del pannello');
  label(area,214,'03  Velocità nel nodo della rete','Uᵢ = ℐ[u](Xᵢ)','Interpolazione del campo CFD nella posizione i');
  const areaDetail=el('g',{class:'zoom-area'},area);
  el('rect',{x:25,y:12,width:770,height:535,rx:14,fill:'white',stroke:'#dce6ed','stroke-width':2},areaDetail);
  txt(areaDetail,50,44,'ZOOM SULLA RETE · a quale superficie si applica il carico?','step-title');
  const zp=(y,z)=>[270+y*.85+z*.22,270-y*.18-z*.85];
  const polygon=(points,attrs,parent)=>el('polygon',{points:points.map(v=>v.join(',')).join(' '),...attrs},parent);
  polygon([zp(-160,-120),zp(160,-120),zp(160,120),zp(-160,120)],{fill:'#fafbfc',stroke:'#aebfc9','stroke-width':1.5},areaDetail);
  const shades=['#f7bd7a','#e99b50','#f9cf9e','#edb17b'];
  [[-1,1],[1,1],[-1,-1],[1,-1]].forEach(([sy,sz],k)=>{
    polygon([zp(0,0),zp(sy*80,0),zp(sy*80,sz*60),zp(0,sz*60)],{fill:shades[k],stroke:'#c76b2b','stroke-width':1.5},areaDetail);
  });
  line(areaDetail,zp(0,-120),zp(0,120),'#aebfc9',1.5);
  line(areaDetail,zp(-160,0),zp(160,0),'#aebfc9',1.5);
  const qi=zp(0,0);
  for(const y of [-160,0,160])for(const z of [-120,0,120]){const q=zp(y,z);el('circle',{cx:q[0],cy:q[1],r:4,fill:'#92a5b2'},areaDetail);}
  el('circle',{cx:qi[0],cy:qi[1],r:9,fill:'#c76b2b',stroke:'white','stroke-width':2},areaDetail);
  txt(areaDetail,qi[0]+12,qi[1]-8,'i','step-title');
  txt(areaDetail,460,145,'Quattro aree intorno al nodo','step-title');
  txt(areaDetail,460,223,'Fᵢ = Σₖ₌₁⁴ ΔFᵢ,ₖ','formula');
  txt(areaDetail,460,262,'Stessa velocità interpolata Uᵢ.');
  line(areaDetail,[65,270],[qi[0]-12,qi[1]],'#007d9b',3,'sc-blue');
  txt(areaDetail,70,251,'Uᵢ');
  // 4: local loads and resultant separately drawn below volume.
  const force=group();
  const zoomForces=el('g',{class:'zoom-forces'},force);
  line(zoomForces,[qi[0]+12,qi[1]],[qi[0]+150,qi[1]],'#c76b2b',4,'sc-orange');
  txt(zoomForces,305,qi[1]+35,'F_i','formula');
  el('rect',{x:45,y:431,width:720,height:77,rx:8,fill:'#fff8ee'},zoomForces);
  txt(zoomForces,62,458,'ΔF_D,s = ½ ρ A_s U_c,ᵢ² C_D,s','formula');
  txt(zoomForces,62,489,'Contributi screen → forze nodali → risultante sulla rete','step-title');
  label(force,300,'04  Calcolo, non interpolazione','ΔF_D,s = ½ ρ A_s U_c,ᵢ² C_D,s','U_c,ᵢ: velocità dopo la correzione del modello');
  // A distinct path: surface quadrature for the force acting on the CFD.
  // Each frame replaces the previous zoom, avoiding overlapping explanations.
  // Same projection, extent and nodes as the preceding network zoom.
  const corners=[zp(-160,-120),zp(160,-120),zp(160,120),zp(-160,120)];
  const panels=[[-160,-120],[0,-120],[-160,0],[0,0]].map(([y,z])=>
    [zp(y,z),zp(y+160,z),zp(y+160,z+120),zp(y,z+120)]);
  function grayNetwork(g){
    panels.forEach(points=>polygon(points,{fill:'#fafbfc',stroke:'#aebfc9','stroke-width':1.5},g));
    for(const y of [-160,0,160])for(const z of [-120,0,120]){
      const c=zp(y,z);el('circle',{cx:c[0],cy:c[1],r:4,fill:'#92a5b2'},g);
    }
  }
  const midpoint=(a,b)=>a.map((v,i)=>(v+b[i])/2);
  const coarse=panels.flatMap(c=>[[c[0],c[1],c[2]],[c[0],c[2],c[3]]]);
  const fine=coarse.flatMap(([a,b,c])=>{
    const ab=midpoint(a,b),bc=midpoint(b,c),ca=midpoint(c,a);
    return [[a,ab,ca],[ab,b,bc],[ca,bc,c],[ab,bc,ca]];
  });
  const centroid=t=>[0,1].map(k=>t.reduce((sum,v)=>sum+v[k],0)/3);
  const fluidCards=[];
  const fluidTitles=['Velocità nel baricentro','Contributo del triangolo','Velocità aggiornata dalla CFD'];
  function triFrame(title,subtitle,formula,explanation){
    const step=group();
    const g=el('g',{class:'triangle-detail'},step);
    el('rect',{x:25,y:12,width:1160,height:535,rx:14,fill:'white',stroke:'#dce6ed'},g);
    txt(g,50,48,'INFLUENZA DELLA RETE SUL FLUIDO','step-title');
    txt(g,50,80,title.replace(/^\d+ · /, '• '),'step-title');
    triangles(g,fine,true);
    fluidCards.push({title:fluidTitles[fluidCards.length],formula});
    fluidCards.forEach((card,i)=>{
      const y=42+i*96;
      label(g,y,`• ${card.title}`,card.formula,'');
    });
    return g;
  }
  function triangles(g,items,centers=false){
    items.forEach((t,i)=>{
      polygon(t,{fill:i===0?'#e4d7f1':'#f8f4fc',stroke:'#7755a3','stroke-width':2},g);
      if(centers){const c=centroid(t);el('circle',{cx:c[0],cy:c[1],r:5,fill:'#7755a3'},g);}
    });
  }
  const q=centroid(fine[0]);

  const sample=triFrame('4 · INTERPOLARE LA VELOCITÀ NEL BARICENTRO','Si interroga nuovamente il campo CFD nella posizione X_q.','U_q = ℐ[u](X_q)',[
    'Valori CFD circostanti',
    '→ velocità nel baricentro.',
    'Non si copia la velocità',
    'di un nodo della rete.'
  ]);
  [[q[0]-100,q[1]-35],[q[0]-120,q[1]+15],[q[0]-70,q[1]+65]].forEach(c=>{
    el('circle',{cx:c[0],cy:c[1],r:5,fill:'#007d9b'},sample);
    const d=Math.hypot(q[0]-c[0],q[1]-c[1]);
    line(sample,c,[q[0]-8*(q[0]-c[0])/d,q[1]-8*(q[1]-c[1])/d],'#007d9b',1.8,'sc-blue');
  });

  const local=triFrame('5 · CALCOLARE IL CONTRIBUTO DEL TRIANGOLO','','G_D,q = ½ A_q U_c,q² C_D',[
    'A_q: area del triangolo.',
    'U_c,q: velocità corretta.',
    'Si valuta anche il lift.',
    'Si ripete per tutti i triangoli.'
  ]);
  // A few representative vectors keep the triangulation readable.
  fine.filter((t,i)=>i%8===0).forEach(t=>{const c=centroid(t);line(local,[c[0]+6,c[1]],[c[0]+50,c[1]],'#7755a3',2,'sc-purple');});
  txt(local,65,448,'G: contributo senza densità. A densità uniforme: F = ρ G.');
  txt(local,65,479,'Formula del drag; il codice aggiunge anche il lift.');

  // Keep the same zoom to explain the resulting flow, not a direct U-in/U-out law.
  const flow=triFrame('• LA CFD AGGIORNA LA VELOCITÀ DEL FLUIDO','','u(t + Δt) = u(t) + Δu_CFD',[
    'A monte: velocità del fluido.',
    'La rete introduce una sorgente.',
    'La CFD risolve anche pressione',
    'e continuità: il campo cambia.',
    'A valle: velocità risultante.'
  ]);
  for(const [y,z] of [[-65,65],[-65,0],[-65,-65]]){
    const c=zp(y,z);
    line(flow,[c[0]-150,c[1]], [c[0]-12,c[1]],'#007d9b',2.5,'sc-blue');
    line(flow,[c[0]+12,c[1]],[c[0]+115,c[1]],'#7755a3',2.5,'sc-purple');
    el('circle',{cx:c[0],cy:c[1],r:3,fill:'#7755a3'},flow);
  }
  txt(flow,55,115,'U a monte','step-title');
  txt(flow,320,115,'U a valle','step-title');
  txt(flow,65,448,'L’azione della rete è distribuita sulla CFD, che aggiorna la velocità.');
  txt(flow,65,479,'La velocità a valle emerge dalla soluzione del campo di moto.');
  // Return to the complete domain after the five coupling steps.
  const feedback=group();
  feedback.setAttribute('id','scene-feedback');
  // Summary loop, visible only in the final sequence beside the complete domain.
  const loop=el('g',{transform:'translate(785 160)'},feedback);
  el('rect',{x:10,y:65,width:100,height:94,rx:10,fill:'#e2f1f6'},loop);
  el('rect',{x:260,y:65,width:100,height:94,rx:10,fill:'#fbeada'},loop);
  txt(loop,60,119,'CFD').setAttribute('text-anchor','middle');
  txt(loop,310,119,'RETE').setAttribute('text-anchor','middle');
  txt(loop,185,76,'velocità').setAttribute('text-anchor','middle');
  txt(loop,185,166,'azione sul fluido').setAttribute('text-anchor','middle');
  el('path',{d:'M73 60 C125 11 240 11 299 58',fill:'none',stroke:'#007d9b','stroke-width':3.4},loop);
  el('polygon',{points:'306,63 282,58 299,41',fill:'#007d9b'},loop);
  el('path',{d:'M306 164 C251 222 130 222 80 174',fill:'none',stroke:'#c76b2b','stroke-width':3.4},loop);
  el('polygon',{points:'73,164 96,177 77,188',fill:'#c76b2b'},loop);
  // Reuse the same exchange diagram in sequence 2, below the RANS equations.
  const introLoop=loop.cloneNode(true);
  introLoop.setAttribute('class','intro-exchange-loop');
  introLoop.setAttribute('transform','translate(785 270)');
  net.appendChild(introLoop);
  for(const y of [55,140])for(const z of [65,150]){
    const point=p(280,y,z);
    el('circle',{cx:point[0],cy:point[1],r:4,fill:'#7755a3'},feedback);
    for(const [dx,dy,dz] of [[-32,-12,-16],[-32,12,16],[32,-12,16],[32,12,-16]]){
      const cell=p(280+dx,y+dy,z+dz);
      el('rect',{x:cell[0]-5,y:cell[1]-5,width:10,height:10,fill:'#e8def2',stroke:'#7755a3'},feedback);
      line(feedback,point,cell,'#7755a3',1.2,'sc-purple');
    }
  }
  // Sequence 9: moving velocity arrows; qualitative wake, not CFD samples.
  const upstreamMotion=el('g',{'aria-hidden':'true',class:'upstream-motion'});
  svg.insertBefore(upstreamMotion,net);
  const motion=el('g',{'aria-hidden':'true'},feedback);
  const tracers=[];
  for(const y of [35,105,175])for(const z of [60,130,200]){
    for(let k=0;k<3;k++){
      const dot=el('g',{opacity:0},motion);
      const shaft=el('path',{fill:'none',stroke:'#007d9b','stroke-width':2.5,'stroke-linecap':'round'},dot);
      const head=el('polygon',{points:'0,0 -9,-4 -9,4',fill:'#007d9b'},dot);
      tracers.push({dot,shaft,head,y,z,phase:k/3+(y+z)/1700});
    }
  }
  // Dots on the two feedback arrows make their direction explicit.
  const loopPaths=[...loop.querySelectorAll('path')];
  const loopDots=loopPaths.map((path,i)=>({path,length:path.getTotalLength(),dot:el('circle',{r:5,fill:i?'#c76b2b':'#007d9b',opacity:0},loop)}));
  const introLoopDots=[...introLoop.querySelectorAll('path')].map((path,i)=>({path,length:path.getTotalLength(),dot:el('circle',{r:5,fill:i?'#c76b2b':'#007d9b',opacity:0},introLoop)}));
  txt(feedback,80,516,'Scia e fluttuazioni turbolente: schema qualitativo, non risultati CFD','small');
  const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
  let animationId=0,lastTime=0,elapsed=0;
  function isIntro(){
    return fluid.classList.contains('visible') && !area.classList.contains('visible');
  }
  function isAnimating(){
    return (isIntro() || feedback.classList.contains('visible')) && svg.closest('.slide').classList.contains('active') && !document.hidden && !reducedMotion.matches;
  }
  function animate(now){
    animationId=0;
    if(!isAnimating()){lastTime=0;return;}
    if(lastTime)elapsed+=Math.min(now-lastTime,80)/1000;
    lastTime=now;
    tracers.forEach(({dot,shaft,head,y,z,phase})=>{
      const t=(elapsed/6+phase)%1;
      // Longer transit downstream illustrates a possible velocity deficit only.
      const intro=isIntro();
      const introEnd=net.classList.contains('visible')?280:540;
      const x=intro?20+(introEnd-20)*t:(t<.4?20+260*t/.4:280+260*(t-.4)/.6);
      const layer=intro || x<280?upstreamMotion:motion;
      if(dot.parentNode!==layer)layer.appendChild(dot);
      const wake=intro?0:Math.max(0,(x-280)/260);
      const strength=Math.sin(Math.min(1,wake*2)*Math.PI/2);
      const oscillation=elapsed*4.2+phase*17;
      const fluctuation=strength*(9*Math.sin(oscillation)+4*Math.sin(oscillation*1.73));
      const pos=p(x,y,z+wake*(z-130)*.12+fluctuation);
      const angle=strength*(18*Math.cos(oscillation)+8*Math.sin(oscillation*1.31));
      const length=intro || x<280?43:29+6*Math.sin(oscillation);
      const bend=strength*9*Math.sin(oscillation+.8);
      dot.setAttribute('transform',`translate(${pos[0]} ${pos[1]}) rotate(${angle})`);
      shaft.setAttribute('d',`M ${-length} 0 Q ${-length*.6} ${bend} -8 0`);
      const color=intro || x<280?'#007d9b':'#7755a3';
      shaft.setAttribute('stroke',color);head.setAttribute('fill',color);
      dot.setAttribute('opacity',Math.min(1,t*15,(1-t)*15)*.85);
    });
    [...loopDots,...introLoopDots].forEach(({path,length,dot},i)=>{
      const pt=path.getPointAtLength(((elapsed/3+i*.5)%1)*length);
      dot.setAttribute('cx',pt.x);dot.setAttribute('cy',pt.y);dot.setAttribute('opacity',1);
    });
    animationId=requestAnimationFrame(animate);
  }
  function syncAnimation(){
    if(isAnimating()){
      if(!animationId)animationId=requestAnimationFrame(animate);
    }else{
      cancelAnimationFrame(animationId);animationId=0;lastTime=0;
      tracers.forEach(({dot})=>dot.setAttribute('opacity',0));
      [...loopDots,...introLoopDots].forEach(({dot})=>dot.setAttribute('opacity',0));
    }
  }
  const animationObserver=new MutationObserver(syncAnimation);
  animationObserver.observe(feedback,{attributes:true,attributeFilter:['class']});
  animationObserver.observe(fluid,{attributes:true,attributeFilter:['class']});
  animationObserver.observe(net,{attributes:true,attributeFilter:['class']});
  animationObserver.observe(area,{attributes:true,attributeFilter:['class']});
  animationObserver.observe(svg.closest('.slide'),{attributes:true,attributeFilter:['class']});
  document.addEventListener('visibilitychange',syncAnimation);
  reducedMotion.addEventListener('change',syncAnimation);
  syncAnimation();
})();
