/* Shared behaviour for Pristine inner pages. Content is fully visible without JS or GSAP. */
(function(){
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const FINE=matchMedia('(pointer:fine)').matches;
const HAS=typeof window.gsap!=='undefined'&&typeof window.ScrollTrigger!=='undefined';
if(HAS){gsap.registerPlugin(ScrollTrigger);ScrollTrigger.config({ignoreMobileResize:true});
  /* CSS transitions on transform/opacity fight GSAP and leave elements stuck mid-way. Switch them off while a reveal runs. */
  const guard=(fn,vi)=>function(){const a=[...arguments],v=a[vi]||{};const els=gsap.utils.toArray(a[0]).filter(e=>e&&e.style);
    els.forEach(e=>e.style.transition='none');const oc=v.onComplete;v.onComplete=function(){if(!v.scrollTrigger||!v.scrollTrigger.scrub)els.forEach(e=>e.style.transition='');if(oc)oc.apply(this,arguments);};a[vi]=v;return fn.apply(gsap,a);};
  gsap.from=guard(gsap.from,1);gsap.fromTo=guard(gsap.fromTo,2);
  /* Recalculate trigger positions whenever late images or fonts change the page height. */
  let rt;const rf=()=>{clearTimeout(rt);rt=setTimeout(()=>ScrollTrigger.refresh(),180);};
  document.querySelectorAll('img').forEach(i=>{if(!i.complete)i.addEventListener('load',rf,{once:true});});
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(rf);
  if('ResizeObserver' in window){let lh=document.body.scrollHeight;new ResizeObserver(()=>{const h=document.body.scrollHeight;if(Math.abs(h-lh)>40){lh=h;rf();}}).observe(document.body);}
}
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
window.PP={RM,FINE,HAS,$,$$};

/* Live open status (IST) */
const now=new Date(new Date().toLocaleString('en-US',{timeZone:'Asia/Kolkata'}));
const mins=now.getHours()*60+now.getMinutes(), open=mins>=660&&mins<1020;
$$('[data-live]').forEach(el=>{el.classList.toggle('closed',!open);const s=el.querySelector('span');if(s)s.textContent=open?'Open now, until 5 pm':(mins<660?'Opens today at 11 am':'Closed now, opens 11 am');});
const day=now.getDay();$$('.hours [data-d]').forEach(r=>r.classList.toggle('today',+r.dataset.d===day));

/* Header + progress */
const top=$('#top');let lastY=0;
function onScroll(){const y=scrollY;top.classList.toggle('light',y>40);top.classList.toggle('hide',y>lastY&&y>500&&$('#sheet').hidden);lastY=y;
  const p=$('#progress');if(p)p.style.transform=`scaleX(${y/Math.max(1,document.documentElement.scrollHeight-innerHeight)})`;}
addEventListener('scroll',onScroll,{passive:true});onScroll();

/* Nav pill */
const nav=$('#nav'),pill=$('#pillbg');
if(nav&&pill){nav.querySelectorAll('a').forEach(a=>a.addEventListener('mouseenter',()=>{pill.style.opacity=1;pill.style.width=a.offsetWidth+'px';pill.style.transform=`translateX(${a.offsetLeft-6}px)`;}));nav.addEventListener('mouseleave',()=>pill.style.opacity=0);}

/* Mobile sheet */
const sheet=$('#sheet'),mb=$('#menuBtn');
mb.onclick=()=>{sheet.hidden=false;mb.setAttribute('aria-expanded','true');$('#sheetClose').focus();};
$('#sheetClose').onclick=()=>{sheet.hidden=true;mb.setAttribute('aria-expanded','false');mb.focus();};
addEventListener('keydown',e=>{if(e.key==='Escape'&&!sheet.hidden){sheet.hidden=true;mb.focus();}});

/* Cursor, magnet, tilt */
if(FINE&&!RM){
  const c=$('#cursor'),d=$('#cursorDot');let x=innerWidth/2,y=innerHeight/2,cx=x,cy=y;
  addEventListener('pointermove',e=>{x=e.clientX;y=e.clientY;d.style.transform=`translate(${x}px,${y}px) translate(-50%,-50%)`;});
  (function loop(){cx+=(x-cx)*.18;cy+=(y-cy)*.18;c.style.transform=`translate(${cx}px,${cy}px) translate(-50%,-50%)`;requestAnimationFrame(loop);})();
  $$('a,button,label').forEach(el=>{el.addEventListener('pointerenter',()=>c.classList.add('big'));el.addEventListener('pointerleave',()=>c.classList.remove('big'));});
  $$('[data-magnet]').forEach(el=>{const k=parseFloat(el.dataset.magnet)||.25;
    el.addEventListener('pointermove',e=>{const r=el.getBoundingClientRect();el.style.transform=`translate(${(e.clientX-r.left-r.width/2)*k}px,${(e.clientY-r.top-r.height/2)*k}px)`;});
    el.addEventListener('pointerleave',()=>el.style.transform='');});
  $$('[data-tilt]').forEach(el=>{
    el.addEventListener('pointermove',e=>{const r=el.getBoundingClientRect(),px=(e.clientX-r.left)/r.width,py=(e.clientY-r.top)/r.height;
      el.style.transform=`perspective(900px) rotateX(${(.5-py)*5}deg) rotateY(${(px-.5)*5}deg) translateY(-6px)`;});
    el.addEventListener('pointerleave',()=>el.style.transform='');});
}

/* FAQ accordions */
$$('.qa button').forEach(b=>b.onclick=()=>{const q=b.parentElement,o=!q.classList.contains('open');q.classList.toggle('open',o);b.setAttribute('aria-expanded',o);});

/* Hero entrance */
requestAnimationFrame(()=>$$('.arch').forEach(a=>a.classList.add('in')));
if(HAS&&!RM){
  gsap.from('.ih1 .ln>span',{yPercent:110,rotate:3,duration:1.2,ease:'expo.out',stagger:.1,delay:.1});
  gsap.from('[data-hero]',{y:28,opacity:0,duration:1,ease:'expo.out',stagger:.08,delay:.35});

  /* Generic reveals */
  $$('[data-rv]').forEach(el=>gsap.from(el,{y:60,opacity:0,duration:1.1,ease:'expo.out',scrollTrigger:{trigger:el,start:'top 90%'}}));
  $$('[data-stagger]').forEach(g=>gsap.from(g.children,{y:70,opacity:0,duration:1,ease:'expo.out',stagger:.07,scrollTrigger:{trigger:g,start:'top 88%'}}));

  /* Big quote word light */
  $$('.bq blockquote').forEach(q=>{
    (function split(node){[...node.childNodes].forEach(n=>{if(n.nodeType===3){const f=document.createDocumentFragment();n.textContent.split(/(\s+)/).forEach(p=>{if(!p)return;if(/^\s+$/.test(p))f.appendChild(document.createTextNode(p));else{const s=document.createElement('span');s.className='w';s.textContent=p;f.appendChild(s);}});n.replaceWith(f);}else split(n);});})(q);
    const ws=[...q.querySelectorAll('.w')];
    ScrollTrigger.create({trigger:q,start:'top 80%',end:'bottom 45%',scrub:true,onUpdate:s=>{const k=Math.round(s.progress*ws.length);ws.forEach((w,i)=>w.classList.toggle('on',i<k));}});
  });

  /* Stacking cards: earlier cards shrink as the next arrives */
  const sc=$$('.scard');sc.forEach((c,i)=>{if(i===sc.length-1)return;
    gsap.to(c,{scale:.92-.02*(sc.length-i),opacity:.55,ease:'none',scrollTrigger:{trigger:sc[i+1],start:'top bottom',end:'top 160px',scrub:true}});});
  $$('.scard svg').forEach(s=>{const ps=s.querySelectorAll('path,circle,ellipse,rect');ps.forEach(p=>{if(p.classList.contains('f'))return;p.setAttribute('pathLength','1');p.style.strokeDasharray=1;p.style.strokeDashoffset=1;});
    gsap.to([...ps].filter(p=>!p.classList.contains('f')),{strokeDashoffset:0,duration:1.6,ease:'power2.inOut',stagger:.08,scrollTrigger:{trigger:s,start:'top 80%'}});});

  /* Timeline line */
  $$('.tl').forEach(t=>{gsap.to(t.querySelector('.ln'),{scaleX:1,ease:'none',scrollTrigger:{trigger:t,start:'top 80%',end:'bottom 55%',scrub:true}});
    gsap.from(t.querySelectorAll(':scope>div'),{y:40,opacity:0,duration:1,ease:'expo.out',stagger:.12,scrollTrigger:{trigger:t,start:'top 80%'}});});

  /* Mosaic parallax */
  $$('.mosaic figure').forEach((f,i)=>gsap.fromTo(f.querySelector('img'),{yPercent:-8},{yPercent:i%2?2:-14,ease:'none',scrollTrigger:{trigger:f,start:'top bottom',end:'bottom top',scrub:true}}));
  $$('.mosaic').forEach(m=>gsap.from(m.children,{clipPath:'inset(100% 0 0 0)',duration:1.3,ease:'expo.inOut',stagger:.1,scrollTrigger:{trigger:m,start:'top 80%'}}));

  /* Full-bleed photo zoom */
  $$('.bleed').forEach(b=>{gsap.fromTo(b,{clipPath:'inset(12% 10% 12% 10% round 44px)'},{clipPath:'inset(0% 0% 0% 0% round 44px)',ease:'none',scrollTrigger:{trigger:b,start:'top bottom',end:'top 20%',scrub:true}});
    gsap.fromTo(b.querySelector('img'),{scale:1.3},{scale:1,ease:'none',scrollTrigger:{trigger:b,start:'top bottom',end:'bottom top',scrub:true}});});
  $$('.art-cover img').forEach(im=>gsap.fromTo(im,{yPercent:-10},{yPercent:4,ease:'none',scrollTrigger:{trigger:im.parentElement,start:'top bottom',end:'bottom top',scrub:true}}));

  /* Footer wordmark */
  gsap.from('#huge span',{yPercent:100,duration:1.2,ease:'expo.out',stagger:.05,scrollTrigger:{trigger:'#huge',start:'top 95%'}});
}else{ $$('.bq .w').forEach(w=>w.classList.add('on')); }

/* CTA canvas (outside any hero) */
const cv=$('#ctaCanvas');
if(cv){const cx=cv.getContext('2d');
  function sz(){const r=cv.getBoundingClientRect();cv.width=r.width*devicePixelRatio;cv.height=r.height*devicePixelRatio;}sz();addEventListener('resize',sz);
  const blobs=[[.2,.3,.45,'185,166,232'],[.8,.7,.5,'231,184,200'],[.6,.2,.35,'118,80,160']];
  function paint(t){const W=cv.width,H=cv.height;cx.clearRect(0,0,W,H);blobs.forEach(([bx,by,r,c],i)=>{const x=W*(bx+Math.sin(t/3000+i*2)*.12),y=H*(by+Math.cos(t/3600+i)*.14),R=Math.max(W,H)*r;const g=cx.createRadialGradient(x,y,0,x,y,R);g.addColorStop(0,`rgba(${c},.55)`);g.addColorStop(1,`rgba(${c},0)`);cx.fillStyle=g;cx.fillRect(0,0,W,H);});}
  if(RM)paint(0);else{let vis=false;new IntersectionObserver(e=>vis=e[0].isIntersecting).observe(cv);(function f(t){if(vis)paint(t);requestAnimationFrame(f);})(0);}
}

/* Table of contents scroll spy + bar */
const toc=$('.toc');
if(toc){const links=[...toc.querySelectorAll('a[href^="#"]')],secs=links.map(a=>document.querySelector(a.getAttribute('href'))).filter(Boolean),bar=toc.querySelector('.bar');
  function spy(){let k=0;secs.forEach((s,i)=>{if(s.getBoundingClientRect().top<innerHeight*.35)k=i;});links.forEach((a,i)=>a.classList.toggle('on',i===k));
    if(bar){const a=links[k];bar.style.height=(a.offsetTop+a.offsetHeight)+'px';}
    const rp=$('#rprog');if(rp){const b=$('.art .body');if(b){const r=b.getBoundingClientRect();rp.style.transform=`scaleX(${Math.min(1,Math.max(0,(innerHeight*.5-r.top)/r.height))})`;}}}
  addEventListener('scroll',spy,{passive:true});spy();}

if(HAS)addEventListener('load',()=>ScrollTrigger.refresh());
})();
