/* M2D — site scripts (vanilla + GSAP for pinned story scroll) */
(function(){
  const $=(s,c=document)=>c.querySelector(s), $$=(s,c=document)=>[...c.querySelectorAll(s)];
  const isStatic=/[?&]static/.test(location.search); if(isStatic) document.documentElement.classList.add('static');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches||isStatic;

  /* ---------- Header ---------- */
  const header=$('.header');
  let lastY=0;
  function onScroll(){
    const y=scrollY;
    if(header){
      header.classList.toggle('is-solid',y>60);
      header.classList.remove('is-hidden');   // the header stays visible on every page, however far you scroll
    }
    lastY=y;
  }
  addEventListener('scroll',onScroll,{passive:true}); onScroll();

  /* mobile menu */
  const menu=$('.menu'), burger=$('.burger');
  function toggleMenu(open){
    const o=open??!menu.classList.contains('is-open');
    menu.classList.toggle('is-open',o); document.body.classList.toggle('menu-open',o); document.body.classList.toggle('no-scroll',o);
  }
  burger&&burger.addEventListener('click',()=>toggleMenu());
  $('.menu__close')&&$('.menu__close').addEventListener('click',()=>toggleMenu(false));
  $$('.menu__links a').forEach(a=>a.addEventListener('click',()=>toggleMenu(false)));

  /* ---------- Give every heading / paragraph an entrance (except inside animated stages) ---------- */
  /* team photo section: text waits until the photo has risen ~75% of the screen */
  const th=$('.team-hero');
  if(th && window.gsap && window.ScrollTrigger && !reduce && !isStatic){
    gsap.registerPlugin(ScrollTrigger);
    const parts=$$('.team-hero .container > .eyebrow, .team-hero .container > h2, .team-hero .mv__item',th);
    parts.forEach(e=>e.removeAttribute('data-reveal'));
    gsap.set(parts,{opacity:0,y:34});
    const tl=gsap.timeline({paused:true}).to(parts,{opacity:1,y:0,duration:.9,ease:'power3.out',stagger:.14});
    ScrollTrigger.create({trigger:th,start:'top 25%',onEnter:()=>tl.play(),onLeaveBack:()=>tl.reverse()});
  }
  /* blog cards: each row drops in left → right (1, 2, 3) */
  const postCards=$$('.posts .post');
  if(postCards.length){
    postCards.forEach(c=>c.setAttribute('data-reveal','drop'));
    const rowDelays=()=>{ const seen={}; postCards.forEach(c=>{ if(c.offsetParent===null) return; const k=c.offsetTop; seen[k]=(seen[k]||0); c.style.transitionDelay=(seen[k]*.16)+'s'; seen[k]++; }); };
    rowDelays(); addEventListener('resize',rowDelays); addEventListener('load',rowDelays);
    document.addEventListener('click',e=>{ if(e.target.closest('.filters button')) setTimeout(rowDelays,0); });
  }
  const SKIP='.favs,.pfm__empty,.form,.hero,.preloader,.pa,.hs,.pf,.spread,.about-open,.menu,.header,.footer,.svc,.marquee,.ig,.team-hero';
  $$('h1,h2,h3,h4,.eyebrow,.lede,.body,.statement,.credits,p,li,.stat,.link,.btn,figcaption,blockquote,dt,dd').forEach(el=>{
    if(el.closest(SKIP)||el.closest('[data-reveal]')||el.hasAttribute('data-reveal')||el.closest('[data-clip]')) return;
    if(el.matches('li,dt,dd,p')&&el.closest('.body,.article__body,.faq,.step,.credits,.spread__page,.form')) return;
    el.setAttribute('data-reveal','words');
    const sibs=[...el.parentElement.children].filter(c=>c.hasAttribute('data-reveal')); el.style.transitionDelay=(sibs.indexOf(el)*.09)+'s';
  });

  /* process steps: stagger 1,2,3,4 */
  $$('.steps').forEach(g=>[...g.querySelectorAll('.step')].forEach((st,i)=>{ st.setAttribute('data-reveal',''); st.style.transitionDelay=(i*.18)+'s'; }));

  /* instagram tiles: stagger left → right */
  $$('.ig__track .ig__item').forEach((it,i)=>{ it.style.transitionDelay=(Math.min(i,12)*.11)+'s'; });

  /* ---------- Reveal on scroll ---------- */
  // threshold 0: clip-path'd elements report a 0 intersection ratio, so a higher threshold never fires
  const io=new IntersectionObserver(es=>es.forEach(e=>{ if(e.isIntersecting || e.boundingClientRect.bottom<0){ e.target.classList.add('in'); io.unobserve(e.target);} }),{threshold:0,rootMargin:'0px 0px -8% 0px'});
  $$('[data-reveal],[data-clip]').forEach(el=>io.observe(el));

  /* counters */
  const cio=new IntersectionObserver(es=>es.forEach(e=>{
    if(!e.isIntersecting) return; cio.unobserve(e.target);
    const el=e.target, end=parseFloat(el.dataset.count), dur=2200, idx=[...document.querySelectorAll('[data-count]')].indexOf(el), t0=performance.now()+idx*180;
    const step=t=>{const k=Math.max(0,Math.min(1,(t-t0)/dur)), dp=(el.dataset.count.split('.')[1]||'').length, v=end*(1-Math.pow(1-k,3)); el.textContent=v.toFixed(dp); if(k<1) requestAnimationFrame(step);};
    requestAnimationFrame(step);
  }),{threshold:.5});
  $$('[data-count]').forEach(el=>{ if(isStatic) el.textContent=el.dataset.count; else cio.observe(el); });

  /* ---------- Testimonial / generic sliders ---------- */
  $$('.slider').forEach(sl=>{
    const slides=$$('.slide',sl), dots=$('.slider__dots',sl); let i=0, timer;
    if(dots) slides.forEach((s,k)=>{const b=document.createElement('button'); b.setAttribute('aria-label','Slide '+(k+1)); b.addEventListener('click',()=>show(k,true)); dots.appendChild(b);});
    const ds=dots?$$('button',dots):[];
    function show(k,user){ i=(k+slides.length)%slides.length; slides.forEach((s,n)=>s.classList.toggle('is-active',n===i)); ds.forEach((d,n)=>d.classList.toggle('is-active',n===i)); if(user) restart(); }
    function restart(){ clearInterval(timer); timer=setInterval(()=>show(i+1),6500); }
    $('.slider__prev',sl)&&$('.slider__prev',sl).addEventListener('click',()=>show(i-1,true));
    $('.slider__next',sl)&&$('.slider__next',sl).addEventListener('click',()=>show(i+1,true));
    show(0); restart();
  });

  /* ---------- Center carousel (generic) ---------- */
  $$('.carousel').forEach(c=>{
    const track=$('.carousel__track',c), cards=$$('.tcard',c); if(!cards.length) return;
    let i=Math.min(1,cards.length-1), timer;
    const cnt=$('.carousel__count',c);
    function layout(){
      const w=cards[0].offsetWidth, gap=parseFloat(getComputedStyle(track).gap)||0;
      const center=c.offsetWidth/2 - w/2;
      track.style.transform=`translateX(${center - i*(w+gap)}px)`;
      cards.forEach((k,n)=>k.classList.toggle('is-active',n===i));
      cnt&&(cnt.textContent=String(i+1).padStart(2,'0')+' / '+String(cards.length).padStart(2,'0'));
    }
    function go(n,user){ i=(n+cards.length)%cards.length; layout(); if(user) restart(); }
    function restart(){ clearInterval(timer); if(c.dataset.auto!=='false') timer=setInterval(()=>go(i+1),4500); }
    cards.forEach((k,n)=>k.addEventListener('click',()=>{ if(n!==i) go(n,true); }));
    $('.carousel__prev',c)&&$('.carousel__prev',c).addEventListener('click',()=>go(i-1,true));
    $('.carousel__next',c)&&$('.carousel__next',c).addEventListener('click',()=>go(i+1,true));
    addEventListener('resize',layout); layout(); restart();
    c.addEventListener('mouseenter',()=>clearInterval(timer)); c.addEventListener('mouseleave',restart);
  });

  /* ---------- Team editorial: index + magazine spread ---------- */
  const teamEd=$('.team-ed');
  if(teamEd){
    const people=$$('.tp',teamEd), idx=$$('.team-ed__index span',teamEd), spread=$('.spread');
    const which=$('.team-ed__which',teamEd); let curGroup='';
    function setGroup(g){ if(g===curGroup||!which) return; curGroup=g; which.classList.add('is-swap'); setTimeout(()=>{ which.textContent=g==='core'?'core team':'creative team'; which.classList.remove('is-swap'); },260); }
    const pio=new IntersectionObserver(es=>es.forEach(e=>{ if(e.isIntersecting){ const n=people.indexOf(e.target); idx.forEach((s,k)=>s.classList.toggle('is-on',k===n)); setGroup(e.target.dataset.group==='core'?'core':'creative'); } }),{rootMargin:'-40% 0px -40% 0px'});
    people.forEach(p=>pio.observe(p));
    idx.forEach((s,k)=>s.addEventListener('click',()=>people[k].scrollIntoView({behavior:'smooth',block:'center'})));
    if(spread){
      const img=$('.spread__photo img',spread), t1=$('.spread__title span',spread), t2=$('.spread__title b',spread), role=$('.spread__role',spread), lede=$('.spread__lede',spread), body=$('.spread__body',spread), pg=$('.spread__foot b',spread), sig=$('.spread__photo .sig',spread);
      let cur=0, flyer=null, origin=null, busy=false;
      const easeIO='cubic-bezier(.76,0,.24,1)';
      function fill(n){
        cur=(n+people.length)%people.length; const p=people[cur], d=p.dataset;
        img.src=$('img',p).src; img.alt=d.name;
        const parts=d.name.split(' '); t1.textContent=parts[0]; t2.textContent=parts.slice(1).join(' ');
        role.innerHTML=d.role.replace(' / ','<br>'); lede.textContent=d.lede; body.innerHTML=d.bio.split('|').map(x=>'<p>'+x+'</p>').join('');
        sig.textContent=d.name+' — '+d.role;
        if(pg){ pg.textContent=String(cur+1).padStart(2,'0'); const tot=$('.spread__foot small',spread); if(tot) tot.textContent='/ '+String(people.length).padStart(2,'0'); }
        $('.spread__page',spread).scrollTop=0;
      }
      function photoBox(){ return $('.spread__photo',spread).getBoundingClientRect(); }
      // click: the portrait flies out and grows to the left half, then the page text comes in
      function open(n){
        if(busy) return; busy=true;
        fill(n);
        const src=$('img',people[cur]); origin=src.getBoundingClientRect();
        flyer=src.cloneNode(); flyer.className='spread__flyer';
        Object.assign(flyer.style,{left:origin.left+'px',top:origin.top+'px',width:origin.width+'px',height:origin.height+'px'});
        document.body.appendChild(flyer); document.body.classList.add('no-scroll');
        spread.classList.add('is-open','is-flying');
        requestAnimationFrame(()=>requestAnimationFrame(()=>{
          const t=photoBox();
          flyer.style.transition=`left 1s ${easeIO}, top 1s ${easeIO}, width 1s ${easeIO}, height 1s ${easeIO}, filter 1s`;
          Object.assign(flyer.style,{left:t.left+'px',top:t.top+'px',width:t.width+'px',height:t.height+'px',filter:'grayscale(0)'});
          setTimeout(()=>{ spread.classList.remove('is-flying'); spread.classList.add('is-in'); flyer&&flyer.remove(); flyer=null; busy=false; },1000);
        }));
      }
      // switch person inside the spread (no fly)
      function jump(n){ if(busy) return; spread.classList.remove('is-in'); setTimeout(()=>{ fill(n); spread.classList.add('is-in'); },250); }
      // close: text fades, the photo flies back to its portrait
      function close(){
        if(busy||!spread.classList.contains('is-open')) return; busy=true;
        const src=$('img',people[cur]); const o=src.getBoundingClientRect(); const t=photoBox();
        flyer=img.cloneNode(); flyer.className='spread__flyer';
        Object.assign(flyer.style,{left:t.left+'px',top:t.top+'px',width:t.width+'px',height:t.height+'px',filter:'grayscale(0)'});
        document.body.appendChild(flyer);
        spread.classList.remove('is-in'); spread.classList.add('is-flying');
        requestAnimationFrame(()=>requestAnimationFrame(()=>{
          flyer.style.transition=`left .85s ${easeIO}, top .85s ${easeIO}, width .85s ${easeIO}, height .85s ${easeIO}, filter .85s`;
          Object.assign(flyer.style,{left:o.left+'px',top:o.top+'px',width:o.width+'px',height:o.height+'px',filter:'grayscale(1)'});
          setTimeout(()=>{ spread.classList.remove('is-open','is-flying'); document.body.classList.remove('no-scroll'); flyer&&flyer.remove(); flyer=null; busy=false; },850);
        }));
      }
      people.forEach((p,n)=>{ p.addEventListener('click',()=>open(n)); p.addEventListener('keydown',e=>{ if(e.key==='Enter') open(n); }); });
      $('.spread__close',spread).addEventListener('click',close);
      $('.spread__prev',spread).addEventListener('click',()=>jump(cur-1));
      $('.spread__next',spread).addEventListener('click',()=>jump(cur+1));
      addEventListener('keydown',e=>{ if(!spread.classList.contains('is-open')) return; if(e.key==='Escape') close(); if(e.key==='ArrowRight') jump(cur+1); if(e.key==='ArrowLeft') jump(cur-1); });
    }
  }


  /* ---------- About "How we work": endless photo strip — drifts slowly, drag or swipe to move it ---------- */
  $$('[data-wk]').forEach(wk=>{
    const track=$('.wk__track',wk), orig=[...track.children]; if(!orig.length) return;
    // repeat the photos until one set is wider than the screen, then add one more full set so the loop has no seam
    for(let g=0; track.scrollWidth<innerWidth*1.3 && g<20; g++) orig.forEach(n=>{ const c=n.cloneNode(true); c.setAttribute('aria-hidden','true'); track.appendChild(c); });
    [...track.children].forEach(n=>{ const c=n.cloneNode(true); c.setAttribute('aria-hidden','true'); track.appendChild(c); });
    const gapPx=()=>parseFloat(getComputedStyle(track).columnGap)||0;
    let period=0; const measure=()=>{ const kids=track.children, half=kids.length/2; period=kids[half].offsetLeft-kids[0].offsetLeft; };
    measure(); addEventListener('resize',measure);
    let x=0, vel=0, drag=null, hover=false, inView=true, last=performance.now();
    const speed=reduce?0:.045;   // px per ms
    new IntersectionObserver(es=>{ inView=es[0].isIntersecting; },{rootMargin:'100px'}).observe(wk);
    wk.addEventListener('mouseenter',()=>hover=true); wk.addEventListener('mouseleave',()=>hover=false);
    wk.addEventListener('pointerdown',e=>{ drag={x:e.clientX,y:e.clientY,start:x,lx:e.clientX,lt:performance.now(),axis:null}; vel=0; });
    addEventListener('pointermove',e=>{
      if(!drag) return; const dx=e.clientX-drag.x, dy=e.clientY-drag.y;
      if(!drag.axis){ if(Math.abs(dx)<6&&Math.abs(dy)<6) return; drag.axis=Math.abs(dx)>Math.abs(dy)?'x':'y'; if(drag.axis==='x'){ wk.classList.add('is-drag'); try{wk.setPointerCapture(e.pointerId);}catch(_){} } }
      if(drag.axis!=='x') return;
      const now=performance.now(); vel=(e.clientX-drag.lx)/Math.max(1,now-drag.lt); drag.lx=e.clientX; drag.lt=now; x=drag.start+dx;
    });
    let dragged=false;
    const end=()=>{ if(!drag) return; dragged=drag.axis==='x'; drag=null; wk.classList.remove('is-drag'); setTimeout(()=>dragged=false,0); };
    // a drag is not a click (so swiping the videos never starts one)
    wk.addEventListener('click',e=>{ if(dragged){ e.preventDefault(); e.stopPropagation(); } },true);
    addEventListener('pointerup',end); addEventListener('pointercancel',end);
    (function loop(now){
      const dt=Math.min(50,now-last); last=now;
      if(inView&&period){
        if(!drag){ x+=vel*dt; vel*=Math.pow(.94,dt/16); if(Math.abs(vel)<.01) vel=0; if(!hover&&!wk.classList.contains('is-playing')) x-=speed*dt; }
        if(x<=-period) { x+=period; if(drag) drag.start+=period; }
        if(x>0) { x-=period; if(drag) drag.start-=period; }
        track.style.transform=`translate3d(${x}px,0,0)`;
      }
      requestAnimationFrame(loop);
    })(last);
  });

  /* ---------- Collage project pages: each mosaic's photos fly in from the corners when it scrolls into view ---------- */
  const mosaics=$$('[data-mz]');
  if(mosaics.length && window.gsap && window.ScrollTrigger && !reduce && !isStatic){
    gsap.registerPlugin(ScrollTrigger);
    mosaics.forEach(mz=>{
      const tiles=$$('.mz__t',mz), box=mz.getBoundingClientRect(), cx=box.left+box.width/2, cy=box.top+box.height/2;
      const far=Math.max(innerWidth,innerHeight)*.55;
      tiles.forEach(t=>{
        const r=t.getBoundingClientRect(), dx=(r.left+r.width/2)-cx, dy=(r.top+r.height/2)-cy, len=Math.hypot(dx,dy)||1;
        gsap.set(t,{x:dx/len*far,y:dy/len*far,opacity:0,scale:.85});   // start out past its own corner
      });
      gsap.to(tiles,{x:0,y:0,opacity:1,scale:1,duration:1.25,ease:'expo.out',stagger:{each:.07,from:'random'},scrollTrigger:{trigger:mz,start:'top 82%',once:true}});
    });
  }

  /* ---------- About: the big "Our team" title fades away before the team section ends, so it never hangs into the next section ---------- */
  const teamSec=$('.team-ed'), ghost=teamSec&&$('.team-ed__ghost',teamSec);
  if(teamSec && ghost && window.gsap && window.ScrollTrigger && !reduce && !isStatic && innerWidth>900){
    gsap.registerPlugin(ScrollTrigger);
    gsap.to(ghost,{opacity:0,y:-40,ease:'none',scrollTrigger:{trigger:teamSec,start:()=>'bottom bottom+='+Math.round(innerHeight*.55),end:()=>'bottom bottom+='+Math.round(innerHeight*.2),scrub:true}});
  }

  /* ---------- About: scroll-open sequence ---------- */
  const ao=$('.about-open');
  // About opener video runs with the scroll: first frame while small, last frame the moment it has fully expanded; scrolling back rewinds it
  const aoVid=ao&&$('.ao__video',ao);
  if(aoVid){ aoVid.pause(); const prime=()=>{ const p=aoVid.play(); if(p) p.then(()=>{ aoVid.pause(); aoVid.currentTime=0; }).catch(()=>{}); }; aoVid.readyState>0?prime():aoVid.addEventListener('loadedmetadata',prime,{once:true}); }
  let aoWant=0, aoRaf=0;
  const aoSeek=()=>{ aoRaf=0; const d=aoVid.duration; if(!d||!isFinite(d)) return; const t=Math.min(d-0.04,Math.max(0,aoWant*d)); if(Math.abs(aoVid.currentTime-t)>1/60) aoVid.currentTime=t; };
  // tl: the opener timeline; expand: how long its expanding step lasts (the first step)
  // the video follows the same easing as the photo's growth, so its last frame lands exactly as the photo fills the screen
  const aoScrub=(tl,expand)=>{ if(!aoVid) return; const ease=gsap.parseEase('power2.inOut'); tl.eventCallback('onUpdate',()=>{ aoWant=ease(Math.min(1,Math.max(0,tl.time()/expand))); if(!aoRaf) aoRaf=requestAnimationFrame(aoSeek); }); };
  function desktopOpener(){
    ao.classList.add('ao--desktop');
    const img=$('.ao__img',ao), panel=$('.ao__panel',ao), hints=$$('.ao__corner',ao), items=$$('.ao__panel > *',ao).filter(e=>!e.classList.contains('dots')&&!e.classList.contains('ao__hint')&&!e.classList.contains('ao__inset')), inset=$('.ao__inset',ao), label=$('.ao__label',ao);
    gsap.set(panel,{x:0,xPercent:0,y:0,yPercent:100});
    // corner words rise in on load, then fade the moment you start scrolling
    // "About us" sits on the video's bottom-right corner from the start and grows out with it; the small words fade as you scroll
    const about=$('.ao__corner--about',ao);
    gsap.to($$('.ao__corner--tag',ao),{opacity:0,y:-30,ease:'power1.out',scrollTrigger:{trigger:ao,start:'top top',end:'+=320',scrub:true}});
    const tl=gsap.timeline({scrollTrigger:{trigger:ao,start:'top top',end:()=>'bottom-='+innerHeight+' bottom',scrub:.9}});
    aoScrub(tl,1.2);
    // when the text panel comes in from the right, "About us" slides across to the left edge (mirror of its 4% right margin)
    // the small photos around the video drift out to the corners and fade as it expands
    const phs=$$('.ao__ph',ao), out=[[-1,-1],[1,-1],[-1,1],[1,1]];
    const dirOf=el=>out[((+(el.className.match(/ao__ph--(\d)/)||[0,1])[1])-1)%4];   // each photo leaves towards its own corner
    tl.to(img,{left:'0vw',top:'0vh',width:'100vw',height:'100vh',ease:'power2.inOut',duration:1.2})
      .to(phs,{x:i=>dirOf(phs[i])[0]*innerWidth*.12,y:i=>dirOf(phs[i])[1]*innerHeight*.12,scale:.92,opacity:0,ease:'power2.in',duration:.9},0)
      .to({},{duration:.5})
      .to(panel,{yPercent:0,ease:'power2.inOut',duration:1.1},'half')
      .to(about,{x:()=>about.offsetWidth-innerWidth*.92,ease:'power2.inOut',duration:1.1},'half')
      .from(items,{y:28,opacity:0,stagger:.08,duration:.6},'half+=.6')
      .from(inset,{y:40,duration:.6},'half+=.7')
      .to({},{duration:.4});
    return ()=>ao.classList.remove('ao--desktop');
  }
  // phone: the same idea, zoomed in. The photo starts small in the centre, grows to fill the screen, then the text slides up over it
  function mobileOpener(){
    ao.classList.add('ao--m');
    const stage=$('.ao__stage',ao), img=$('.ao__img',ao), panel=$('.ao__panel',ao), mlabel=$('.ao__label',ao), corners=$$('.ao__corner',ao), items=$$('.ao__panel > *',ao).filter(e=>!e.classList.contains('dots')&&!e.classList.contains('ao__hint'));
    gsap.set(panel,{yPercent:100});
    gsap.to($$('.ao__corner--tag',ao),{opacity:0,y:-24,ease:'power1.out',scrollTrigger:{trigger:ao,start:'top top',end:'+=220',scrub:true}});
    const tl=gsap.timeline({scrollTrigger:{trigger:ao,start:'top top',end:'bottom bottom',scrub:.8,invalidateOnRefresh:true}});
    aoScrub(tl,1.2);
    // explicit start and end values, so a resize (phone address bar) never records a half-way state as the start
    const W=()=>stage.clientWidth, H=()=>stage.clientHeight, hh=()=>parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-h'))||70;
    tl.fromTo(img,{left:()=>W()*.14,top:()=>H()*.25+hh()/2,width:()=>W()*.72,height:()=>H()*.5},{left:0,top:0,width:W,height:H,ease:'power2.inOut',duration:1.2})
      .to({},{duration:.35})
      .fromTo(panel,{yPercent:100},{yPercent:0,ease:'power2.inOut',duration:1},'txt')
      .fromTo(items,{y:24,opacity:0},{y:0,opacity:1,stagger:.07,duration:.5},'txt+=.45')
      .to({},{duration:.4});
    return ()=>ao.classList.remove('ao--m');
  }
  // Keep the copy in normal flow on short screens. Revert pinned styles on rotation.
  if(ao && window.gsap && window.ScrollTrigger && !reduce){
    gsap.registerPlugin(ScrollTrigger);
    const mm=gsap.matchMedia();
    mm.add('(min-width:901px) and (min-height:700px)',desktopOpener);
    mm.add('(max-width:900px) and (min-height:600px)',mobileOpener);
  }

  /* ---------- Home: Real homes scene — centre photo grows on scroll, CTA appears, press to zoom into the portfolio ---------- */
  const rh=$('.rh');
  if(rh && window.gsap && window.ScrollTrigger && !reduce && !isStatic){
    gsap.registerPlugin(ScrollTrigger);
    const main=$('.rh__main',rh), cta=$('.rh__cta',rh), head=$('.rh__head',rh), sats=$$('.rh__sat',rh);
    // "Our Portfolio" rises up into place and the button follows, once the photo is nearly full screen; scrolling back hides them again
    const ctaLine=$('.rh__cta-line',rh), ctaBtn=$('.rh__cta .btn',rh);
    const rhReveal=(tl,at)=>{
      tl.to(cta,{opacity:1,duration:.25},at-.04);   // the dark tint over the photo still fades in with the scroll
      gsap.set(ctaLine,{yPercent:110}); gsap.set(ctaBtn,{opacity:0,y:18});
      const intro=gsap.timeline({paused:true})
        .to(ctaLine,{yPercent:0,duration:1.1,ease:'power3.out'},0)
        .to(ctaBtn,{opacity:1,y:0,duration:.8,ease:'power2.out'},.35);
      let shown=false;
      ScrollTrigger.create({trigger:rh,start:'top top',end:'bottom bottom',onUpdate:st=>{
        if(!shown && st.progress>=at){ shown=true; intro.timeScale(1).play(); }
        else if(shown && st.progress<at-.06){ shown=false; intro.timeScale(1.8).reverse(); }
      }});
    };
    const mm=gsap.matchMedia();
    // desktop: centre photo grows while the small photos fly out
    mm.add('(min-width:901px)',()=>{
      gsap.from(sats,{opacity:0,y:40,duration:1.1,ease:'power3.out',stagger:.08,scrollTrigger:{trigger:rh,start:'top 70%'}});
      const tl=gsap.timeline({scrollTrigger:{trigger:rh,start:'top top',end:'bottom bottom',scrub:.8}});
      tl.to(main,{width:'100vw',height:'100vh',ease:'power2.inOut',duration:1},0)
        .to(sats,{x:i=>(i%2?1:-1)*innerWidth*.45,y:i=>(i<3?-1:1)*innerHeight*.5,opacity:0,ease:'power2.in',duration:.7,stagger:.03},0)
        .to(head,{opacity:0,y:-30,duration:.4},0);
      rhReveal(tl,.78);
    });
    // phone: one portrait photo in the middle grows to fill the screen, then the button appears
    mm.add('(max-width:900px)',()=>{
      rh.classList.add('rh--phone');
      const tl=gsap.timeline({scrollTrigger:{trigger:rh,start:'top top',end:'bottom bottom',scrub:.6,invalidateOnRefresh:true}});
      tl.to(main,{width:()=>innerWidth,height:()=>innerHeight,top:'50%',ease:'power2.inOut',duration:1},0)
        .to(head,{opacity:0,y:-24,duration:.35},0);
      rhReveal(tl,.74);
      return ()=>rh.classList.remove('rh--phone');
    });
    main.addEventListener('click',e=>{
      e.preventDefault();
      const img=$('img',main); const veil=document.createElement('div'); veil.style.cssText='position:fixed;inset:0;z-index:2000;background:#fff;opacity:0;pointer-events:none'; document.body.appendChild(veil);
      gsap.timeline({onComplete:()=>{ location.href=main.href; }})
        .to(cta,{opacity:0,duration:.3},0)
        .to(img,{scale:1.35,duration:1.1,ease:'power3.in'},0)
        .to(veil,{opacity:1,duration:.5},.65);
    });
  }

  /* ---------- Project layout A: photos spread out from behind the title card ---------- */
  // handed over from the portfolio? the chosen photo is already on screen: keep it there and slide the page in around it
  let handoff=null; try{ const v=sessionStorage.getItem('m2d-opened'); if(v){ handoff=JSON.parse(v); sessionStorage.removeItem('m2d-opened'); } }catch(e){}
  const pa=$('.pa');
  function continueFrom(target, extra){
    if(!handoff||!target||!window.gsap) return false;
    const img=target.querySelector('img')||target; if(handoff.src) img.src=handoff.src;
    const clone=document.createElement('img'); clone.src=img.src; clone.style.cssText=`position:fixed;left:${handoff.left}px;top:${handoff.top}px;width:${handoff.width}px;height:${handoff.height}px;object-fit:cover;z-index:1500;pointer-events:none`;
    document.body.appendChild(clone); gsap.set(target,{opacity:0});
    gsap.set(extra,{opacity:0});
    requestAnimationFrame(()=>requestAnimationFrame(()=>{
      const t=img.getBoundingClientRect();
      gsap.timeline({onComplete:()=>{ gsap.set(target,{opacity:1}); clone.remove(); }})
        .to(clone,{left:t.left,top:t.top,width:t.width,height:t.height,duration:1,ease:'power3.inOut'},0)
        .to(extra,{opacity:1,duration:.8,ease:'power2.out',stagger:.06},.35);
    }));
    return true;
  }
  if(pa && window.gsap){
    const main=$('.pa__main',pa), side=$('.pa__side',pa), phs=$$('.pa__ph',pa);
    if(continueFrom(main,[...side.children,$('.pa__main figcaption',pa)].filter(Boolean))){
      pa.classList.add('is-in'); gsap.from(phs,{opacity:0,y:24,duration:.9,ease:'power3.out',stagger:.08,delay:.5});
    }
    else if(reduce||isStatic){ pa.classList.add('is-in'); }
    else {
      // direct open: main photo grows in the middle, the four corner photos spread out from behind it, title slides in beside
      gsap.set(side.children,{x:-30,opacity:0});
      const m=main.getBoundingClientRect(), cx=m.left+m.width/2, cy=m.top+m.height/2;
      const tl=gsap.timeline({delay:.2,onComplete:()=>pa.classList.add('is-in')});
      tl.from(main,{scale:.3,opacity:0,duration:1.3,ease:'expo.out'});
      phs.forEach((ph,i)=>{ const r=ph.getBoundingClientRect(); tl.fromTo(ph,{x:cx-(r.left+r.width/2),y:cy-(r.top+r.height/2),scale:.4,opacity:0},{x:0,y:0,scale:1,opacity:1,duration:1.4,ease:'expo.out'},.5+i*.08); });
      tl.to(side.children,{x:0,opacity:1,duration:.8,ease:'power3.out',stagger:.09},.7);
    }
  }
  if(!pa && handoff){
    const t=$('.hs__panel--img img')||$('.proj-cover img');
    if(t) continueFrom(t.closest('figure')||t,[...$$('.hs__panel--title > *, .proj-hero .container > *')]);
  }

  /* ---------- Project layout B: horizontal story (pinned) ---------- */
  const hs=$('.hs');
  if(hs && window.gsap && window.ScrollTrigger && !reduce && !isStatic && innerWidth>900){
    gsap.registerPlugin(ScrollTrigger);
    const track=$('.hs__track',hs), wrap=$('.hs__wrap',hs), bar=$('.hs__bar i',hs);
    const dist=()=>track.scrollWidth-wrap.offsetWidth;
    gsap.to(track,{x:()=>-dist(),ease:'none',scrollTrigger:{trigger:hs,start:'top top',end:()=>'+='+dist(),pin:true,scrub:.7,invalidateOnRefresh:true,anticipatePin:1,onUpdate:s=>{bar&&(bar.style.width=(s.progress*100)+'%');}}});
  }

  /* ---------- YouTube lazy ---------- */
  $$('.vid[data-yt]').forEach(v=>v.addEventListener('click',e=>{
    e.preventDefault(); const f=$('.vid__frame',v); if($('iframe',f)) return;
    const strip=v.closest('[data-wk]'); if(strip) strip.classList.add('is-playing');   // the strip holds still while a video plays
    f.innerHTML=`<iframe src="https://www.youtube-nocookie.com/embed/${v.dataset.yt}?autoplay=1&rel=0" title="${v.dataset.title||'Video'}" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`;
  }));

  /* ---------- Lightbox (project galleries) ---------- */
  const photoTriggers=$$('.proj-cover img, #story .mz__t img, #story .pa__row figure img, .pa__main img, .pa__ph img, .hs__panel--img figure img, .proj-gallery figure img, .room-card img');
  if(photoTriggers.length){
    const collection=new Map();
    let photos=[];
    let index=0, opener, touchStart;
    const lightbox=document.createElement('dialog');
    lightbox.className='lightbox';
    lightbox.setAttribute('aria-label','Project photos');
    lightbox.innerHTML=`
      <div class="lightbox__toolbar">
        <output class="lightbox__count" aria-live="off"></output>
        <button type="button" class="lightbox__close" autofocus>Close <span aria-hidden="true">×</span></button>
      </div>
      <figure class="lightbox__photo">
        <div class="lightbox__stage"><img alt="" draggable="false"></div>
        <figcaption class="lightbox__caption" aria-live="polite"></figcaption>
      </figure>
      <div class="lightbox__controls" aria-label="Gallery navigation">
        <button type="button" class="lightbox__btn lightbox__prev" aria-label="Previous photo">‹</button>
        <button type="button" class="lightbox__btn lightbox__next" aria-label="Next photo">›</button>
      </div>`;
    document.body.appendChild(lightbox);
    const image=$('.lightbox__stage img',lightbox), caption=$('.lightbox__caption',lightbox);
    const counter=$('.lightbox__count',lightbox), stage=$('.lightbox__stage',lightbox);
    const controls=$('.lightbox__controls',lightbox), close=$('.lightbox__close',lightbox);
    for(const trigger of photoTriggers){
      const card=trigger.closest('.room-card');
      const note=card ? trigger.alt : trigger.closest('figure')?.querySelector('.project-photo-caption')?.textContent.trim()
        || (trigger.closest('.proj-cover') && $('.project-cover-caption')?.textContent.trim()) || '';
      const url=trigger.dataset.full || trigger.src;
      const id=trigger.dataset.photoId;
      const key=id || url;
      if(!collection.has(key)){
        collection.set(key,{url,alt:trigger.alt,caption:note,id,card});
      }else if(note && !collection.get(key).caption){
        collection.get(key).caption=note;
      }
      trigger.tabIndex=0;
      trigger.setAttribute('role','button');
      trigger.setAttribute('aria-haspopup','dialog');
      trigger.setAttribute('aria-label',note ? 'Enlarge photo: '+note : 'Enlarge project photo');
      const open=()=>{
        opener=trigger;
        // Include the entire filtered collection, even photos beyond Show more.
        photos=[...collection.values()].filter(photo=>!photo.card?.hidden);
        const position=photos.indexOf(collection.get(key));
        if(position<0) return;
        controls.hidden=photos.length<2;
        show(position);
        lightbox.showModal();
        document.body.classList.add('project-lightbox-open');
      };
      trigger.addEventListener('click',open);
      trigger.addEventListener('keydown',e=>{
        if(e.key==='Enter'||e.key===' '){ e.preventDefault(); open(); }
      });
    }
    function show(next){
      index=(next+photos.length)%photos.length;
      const photo=photos[index];
      image.src=photo.url;
      image.alt=photo.alt;
      image.dataset.photoId=photo.id || '';
      lightbox.dispatchEvent(new Event('photochange'));
      caption.textContent=photo.caption;
      if(photo.card) caption.append($('.room-card__project',photo.card).cloneNode(true));
      caption.hidden=!photo.caption&&!photo.card;
      counter.textContent=`${index+1} / ${photos.length}`;
    }
    close.addEventListener('click',()=>lightbox.close());
    $('.lightbox__prev',lightbox).addEventListener('click',()=>show(index-1));
    $('.lightbox__next',lightbox).addEventListener('click',()=>show(index+1));
    lightbox.addEventListener('close',()=>{
      document.body.classList.remove('project-lightbox-open');
      touchStart=null;
      opener?.focus({preventScroll:true});
    });
    lightbox.addEventListener('keydown',e=>{
      if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
        e.preventDefault();
        show(index+(e.key==='ArrowRight'?1:-1));
      }
    });
    stage.addEventListener('touchstart',e=>{
      const t=e.touches[0];
      touchStart=e.touches.length===1?{x:t.clientX,y:t.clientY}:null;
    },{passive:true});
    stage.addEventListener('touchend',e=>{
      if(!touchStart||e.touches.length) return;
      const t=e.changedTouches[0];
      const dx=t.clientX-touchStart.x, dy=t.clientY-touchStart.y;
      touchStart=null;
      if(Math.abs(dx)>45 && Math.abs(dx)>1.3*Math.abs(dy)) show(index+(dx<0?1:-1));
    },{passive:true});
    stage.addEventListener('touchcancel',()=>{ touchStart=null; },{passive:true});
  }

  /* ---------- Portfolio filters ---------- */
  const bar=$('.pfm__bar');
  if(bar){
    const grid=$('#portfolio-grid'), empty=$('.pfm__empty'), reset=$('button',bar), back=$('.pfm__back');
    const fields=$$('select',bar), cards=[...grid.children];
    const room=$('[name="room"]',bar), style=$('[name="style"]',bar);
    const otherView=$('.portfolio-views a:not([aria-current])');
    const more=$('.room-more');
    const batch=12;
    if(room) $$('.room-card__kind',grid).forEach(label=>label.dataset.default=label.textContent);
    const matches=(card,field)=>!field.value||card.dataset[field.name].split(' ').includes(field.value);
    let results=[];

    function reveal(limit){
      results.forEach((card,i)=>card.toggleAttribute('data-pending',i>=limit));
      more.hidden=limit>=results.length;
    }
    more?.addEventListener('click',()=>{
      const start=results.findIndex(card=>card.hasAttribute('data-pending'));
      const limit=start+batch;
      reveal(limit);
      history.replaceState({...history.state,roomLimit:limit},'');
      const first=$('img',results[start]);
      first.focus({preventScroll:true});
      first.scrollIntoView({block:'start',behavior:reduce?'instant':'smooth'});
    });

    function update(){
      results=cards.filter(card=>fields.every(field=>matches(card,field)));
      const count=results.length, active=fields.some(field=>field.value);
      const visible=new Set(results);
      grid.classList.toggle('is-filtered',active);
      empty.hidden=count!==0;
      back.hidden=count<2;
      cards.forEach((card,i)=>{
        card.hidden=!visible.has(card);
        if(room){
          const label=$('.room-card__kind',card);
          label.textContent=room.value ? room.selectedOptions[0].textContent : label.dataset.default;
        }else{
          card.classList.toggle('pfc--cover',active ? count===1&&!card.hidden : i===0);
        }
      });
      if(room) reveal(history.state?.roomLimit || batch);
      // Apply room and style filters before lazy images become visible.
      grid.hidden=count===0;
      fields.forEach(field=>{
        field.closest('label').classList.toggle('is-selected',!!field.value);
        // Choices must work with the other filters. "All" always clears this field.
        const candidates=cards.filter(card=>fields.every(other=>other===field||matches(card,other)));
        for(const option of field.options){
          option.disabled=!!option.value&&!option.selected&&!candidates.some(card=>card.dataset[field.name].split(' ').includes(option.value));
        }
      });
      const unit=room?'photo':'home';
      $('output',bar).textContent=count+' '+unit+(count===1?'':'s');
      reset.disabled=!active;
      const target=new URL(otherView.href);
      if(style.value) target.searchParams.set('style',style.value);
      else target.searchParams.delete('style');
      otherView.href=target.href;
    }

    function restore(){
      const params=new URLSearchParams(location.search);
      for(const field of fields){
        field.value=params.get(field.name)||'';
        if(field.selectedIndex<0)field.selectedIndex=0;
      }
      update();
    }

    function apply(){
      // Keep the filtered collection shareable without adding a history entry per choice.
      const url=new URL(location.href);
      for(const field of fields){
        if(field.value)url.searchParams.set(field.name,field.value);
        else url.searchParams.delete(field.name);
      }
      history.replaceState(room ? {...history.state,roomLimit:batch} : history.state,'',url);
      update();
    }
    function clear(){
      fields.forEach(field=>field.value='');
      apply();
      fields[0].focus({preventScroll:true});
      if(bar.getBoundingClientRect().top<header.getBoundingClientRect().bottom){
        bar.scrollIntoView({behavior:reduce?'instant':'smooth'});
      }
    }
    back.addEventListener('click',()=>{
      fields[0].focus({preventScroll:true});
      bar.scrollIntoView({behavior:reduce?'instant':'smooth'});
    });
    bar.addEventListener('change',apply);
    reset.addEventListener('click',clear);
    $('button',empty).addEventListener('click',clear);
    addEventListener('popstate',restore);
    addEventListener('pageshow',event=>{ if(event.persisted)restore(); });
    restore();
    bar.hidden=false;
  }


  /* ---------- Blog filters ---------- */
  const filters=$('.filters');
  if(filters){
    const posts=$$('.posts .post[data-cat]');
    $$('button',filters).forEach(b=>b.addEventListener('click',()=>{
      $$('button',filters).forEach(x=>x.classList.remove('is-active')); b.classList.add('is-active');
      const f=b.dataset.filter;
      posts.forEach(p=>{ p.style.display=(f==='all'||p.dataset.cat.split(',').includes(f))?'':'none'; });
    }));
  }

  /* ---------- Contact form → emailed straight to the enquiry inbox ---------- */
  const form=$('#enquiry');
  if(form){
    const status=$('.form__status',form), btn=$('button[type=submit]',form);
    // Use only the public project list, never a name or URL from the query string.
    const reference=$('.form__project',form);
    const slug=new URLSearchParams(location.search).get('project');
    let project=JSON.parse(reference.dataset.projects).find(p=>p.slug===slug);
    if(project){
      const links=$$('a[href^="https://wa.me/"]');
      const general=links[0].href;
      links.forEach(a=>a.href=project.whatsapp);
      $('img',reference).src=project.photo;
      $('strong',reference).textContent=project.name;
      reference.hidden=false;
      $('button',reference).addEventListener('click',()=>{
        project=null;
        reference.hidden=true;
        links.forEach(a=>a.href=general);
        const url=new URL(location.href);
        url.searchParams.delete('project');
        history.replaceState(history.state,'',url);
        $('#f-name',form).focus();
      });
    }
    btn.disabled=false;
    form.addEventListener('submit',async e=>{
      e.preventDefault();
      const d=new FormData(form);
      if(btn.disabled||(d.get('_honey')||'').trim()) return;
      const name=(d.get('name')||'').trim();
      btn.disabled=true; form.classList.add('is-sending');
      const label=$('.btn__t span',btn), was=label?label.textContent:'';
      if(label) label.textContent=form.dataset.sending||'Sending…';
      status.textContent=form.dataset.wait||''; status.className='form__status'; status.hidden=!status.textContent;
      const stop=new AbortController(), timer=setTimeout(()=>stop.abort(),30000);   // never leave the visitor waiting more than 30 seconds
      try{
        const r=await fetch('https://script.google.com/macros/s/AKfycbyMagAbCQOmK_LWELgAkPPdlyezDBg0LSmsa9AChkuUcqI3sPFf_Om2n9D0_6MkkBFFdA/exec?site=design',{method:'POST',signal:stop.signal,headers:{'Content-Type':'text/plain;charset=UTF-8',Accept:'application/json'},body:JSON.stringify({
          _subject:'Website enquiry — '+name+(d.get('property')?' ('+d.get('property')+')':''), _template:'table', _captcha:'false', _replyto:d.get('email'),
          Name:name, Email:d.get('email'), Phone:d.get('phone').trim(), 'Preferred contact':d.get('preferred')||'No preference',
          Property:d.get('property')||'—', 'Budget (SGD)':d.get('budget')||'—', 'Key collection':d.get('keys')||'—',
          'How they know us':d.get('source')||'—', Message:d.get('message')||'—',
          ...(project ? {'Project inspiration':project.name, 'Project link':project.url} : {}),
          ...(d.get('favourites') ? {'My favourites':d.get('favourites')} : {}),
          ...(d.get('favourites') && d.get('favourite_notes') ? {'Photo notes':d.get('favourite_notes')} : {}),
          Page:$('link[rel="canonical"]').href
        })});
        const j=await r.json().catch(()=>({}));
        if(!r.ok||String(j.success)!=='true') throw new Error(j.message||'send failed');
        window.btPartnerEvent?.('lead');
        form.reset(); form.classList.add('is-sent');
        status.textContent=form.dataset.thanks; status.className='form__status is-ok';
      }catch(err){
        status.textContent=form.dataset.error; status.className='form__status is-err';
      }
      clearTimeout(timer); if(label) label.textContent=was;
      status.hidden=false; btn.disabled=false; form.classList.remove('is-sending');
      if(btn.getBoundingClientRect().top<innerHeight && btn.getBoundingClientRect().bottom>0){
        status.scrollIntoView({block:'nearest',behavior:reduce?'instant':'smooth'});
      }
    });
  }

  /* wrap button labels so the word can flip on hover */
  $$('.btn,.header__cta,.pa__ring').forEach(b=>{
    [...b.childNodes].forEach(n=>{ if(n.nodeType===3&&n.textContent.trim()){ const t=n.textContent.trim(); const w=document.createElement('span'); w.className='btn__t'; w.innerHTML='<span>'+t+'</span><span aria-hidden="true">'+t+'</span>'; n.replaceWith(w); } });
  });

  /* WhatsApp floats at the bottom right. Pages with their own bottom controls keep it in the header. */
  const whatsapp=$('body > .wa');
  if(whatsapp && burger){
    function placeWhatsApp(inHeader){
      const parent=inHeader ? burger.parentElement : document.body;
      if(whatsapp.parentElement===parent) return;
      const focused=document.activeElement===whatsapp;
      parent.insertBefore(whatsapp,inHeader ? burger : null);
      if(focused) whatsapp.focus({preventScroll:true});
    }

    // Stays as the floating button while scrolling (moving it into the header as text passed under it made it jump).
    if(document.body.matches('.is-favourites,.is-rooms')) placeWhatsApp(true);
  }

  /* active nav */
  const path=location.pathname.replace(/index\.html$/,'');
  $$('.header__nav a').forEach(a=>{ const h=a.getAttribute('href').replace(/index\.html$/,''); if(h && (path.endsWith(h) || (h.includes('blog')&&path.includes('/blog/')) || (h.includes('portfolio')&&(path.includes('/projects/')||document.body.classList.contains('is-rooms'))))) a.classList.add('is-active'); });
})();

// BenjaminToh.com referrals only. No personal fields, identifiers or link text in events.
;(() => {
  'use strict';
  const domain = 'm2decor.com', brand = 'm2decor', id = 'G-JZS246QLBF';
  if (location.origin !== 'https://www.' + domain || window.btPartnerEvent) return;
  const excluded = () => /^\/(admin|manage|id|my|portal|api|index-monitor|m2d-progress-tracker)([./]|$)/i.test(location.pathname) ||
    (location.pathname === '/book.html' && !!location.hash) ||
    /(?:token|code|password|email|error_description)=/i.test(location.search + location.hash);
  if (excluded()) return;
  const key = 'bt.partner.v1', duration = 1800000;
  const incoming = new URL(location.origin + location.pathname + location.search).searchParams;
  const tagged = incoming.get('utm_source') === 'benjamintoh.com' &&
    incoming.get('utm_medium') === 'referral' && incoming.get('utm_campaign') === 'benjamin_outbound';
  let from = '';
  try { from = new URL(document.referrer).hostname; } catch {}
  const arrival = tagged || from === 'www.benjamintoh.com' || from === 'benjamintoh.com';
  const save = v => { try { if (v) sessionStorage.setItem(key, JSON.stringify(v)); else sessionStorage.removeItem(key); } catch {} };
  let state;
  try { state = JSON.parse(sessionStorage.getItem(key)); } catch {}
  const valid = () => state && state.until > Date.now() && state.until <= Date.now()+duration;
  if (!valid() || (!arrival && ((from && from !== location.hostname) || incoming.has('utm_source')))) {
    state = null;
    save(null);
  }
  if (!state && !arrival) return;
  let active = false, loaded = false;
  const event = kind => {
    try {
      if (!active || !valid() || excluded() || !['visit','lead','whatsapp','booking_start','booking','fallback'].includes(kind)) return;
      const name = 'bt_' + brand + '_' + kind;
      emit('event',name,{send_to:id, transport_type:'beacon'});
    } catch {} // Analytics failures cannot block the form.
  };
  window.btPartnerEvent = event;
  function emit(){window.dataLayer.push(arguments)}
  function setChoice(yes) {
    if (excluded()) return;
    active = yes;
    window['ga-disable-'+id] = !yes;
    if (!yes) {
      state = null;
      save(null);
      for (const n of ['_ga','_ga_'+id.slice(2)]) document.cookie=n+'=; Max-Age=0; Path=/; Secure; SameSite=Lax';
      return;
    }
    if (!loaded) {
      loaded = true;
      window.dataLayer = window.dataLayer || [];
      emit('consent','default',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
      emit('js',new Date());
      emit('config',id,{send_page_view:false, cookie_domain:'none',cookie_flags:'SameSite=Lax;Secure',
        cookie_expires:1800, cookie_update:false, allow_google_signals:false, allow_ad_personalization_signals:false,
        page_location:location.origin+'/', page_title:brand, page_referrer:'https://www.benjamintoh.com/',
        campaign_source:'benjamintoh.com',campaign_medium:'referral',campaign_name:'benjamin_outbound'});
      const script=document.createElement('script');
      script.async=true;script.referrerPolicy='no-referrer';script.src='https://www.googletagmanager.com/gtag/js?id='+id;
      document.head.append(script);
    }
    if (!valid()) {
      state={until:Date.now()+duration};save(state);event('visit');
    }
  }
  {
    const box=document.createElement('aside'), settings=document.createElement('button');
    box.setAttribute('aria-label','Optional referral analytics');
    box.style.cssText='position:fixed;bottom:14px;left:14px;max-width:380px;width:calc(100% - 28px);box-sizing:border-box;padding:18px;z-index:99999;background:#fff;color:#252b29;border:1px solid #ddd;border-radius:12px;box-shadow:0 3px 22px #0002;font:14px/1.5 system-ui;max-height:60vh;overflow:auto';
    settings.style.cssText='display:block;margin:14px auto;padding:9px;background:white;color:#263631;text-decoration:underline;font:14px system-ui;cursor:pointer';
    settings.type='button';settings.textContent='Referral analytics preferences';
    box.textContent='May we use Google Analytics cookies to measure this visit from BenjaminToh.com and any enquiries for the next 30 minutes in this tab? We exclude your form details. Change your choice at the foot of the page.';
    const actions=document.createElement('div');box.append(actions);
    for (const label of ['Allow','Decline']) {
      const button=document.createElement('button');button.type='button';button.textContent=label;
      button.style.cssText='margin:12px 10px 0 0;padding:10px 16px;border:1px solid #263631;border-radius:6px;background:white;color:#263631;cursor:pointer;font:600 14px system-ui';
      button.onclick=()=>{box.hidden=true;setChoice(label==='Allow')};actions.append(button);
    }
    settings.onclick=()=>{box.hidden=false;actions.firstChild.focus()};
    box.hidden=!!state;
    document.body.append(settings,box);
    if (state) setChoice(true);
  }
  document.addEventListener('click', e=>{
    if (!e.isTrusted || e.defaultPrevented) return;
    const a=e.target.closest('a[href]');
    if (!a) return;
    if (a.hostname==='wa.me' && a.pathname==='/6598221113') event('whatsapp');
    if (brand==='beforekey' && a.origin===location.origin && a.pathname==='/book.html') event('booking_start');
  });
})();
