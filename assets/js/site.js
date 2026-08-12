/* LPME – shared site scripts (burger, top logo, burger color, touch) */

/* ---- Top-center LPME logo: show/hide when not at top ---- */
(function(){
  const logo = document.getElementById('lpmeTopLogo');
  if (!logo) return;

  const sentinel = document.createElement('div');
  sentinel.setAttribute('aria-hidden','true');
  sentinel.style.cssText = 'position:absolute;top:0;left:0;width:1px;height:1px;pointer-events:none;';
  document.body.prepend(sentinel);

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      const atTop = entries[0].isIntersecting;
      logo.classList.toggle('is-hidden', !atTop);
    }, { root: null, threshold: 0 });
    io.observe(sentinel);
  } else {
    const onScroll = () => {
      const atTop = (window.pageYOffset || document.documentElement.scrollTop) < 10;
      logo.classList.toggle('is-hidden', !atTop);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }
})();

/* ---- Burger open/close toggle ---- */
document.addEventListener("DOMContentLoaded", () => {
  const btn = document.getElementById("lpBurgerBtn");
  const nav = document.getElementById("off-menu_110");
  if (!btn) return;
  const toggle = ()=>{
    document.body.classList.toggle("lp-burger");
    if (nav) nav.classList.toggle("lp-burger");
  };
  const close = ()=>{ document.body.classList.remove('lp-burger'); if(nav) nav.classList.remove('lp-burger'); };
  btn.addEventListener("click", (e)=>{ e.stopPropagation(); toggle(); });
  btn.addEventListener("keydown", (e)=>{ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); toggle(); }});
  // close when a menu link is clicked
  if (nav) nav.querySelectorAll('a').forEach(a=>{ a.addEventListener('click', close); });
  // backdrop click closes
  const backdrop=document.getElementById('lp-backdrop');
  if(backdrop) backdrop.addEventListener('click', close);
  // any click outside the panel + burger closes it
  document.addEventListener('click', (e)=>{
    if(!document.body.classList.contains('lp-burger')) return;
    if(nav && nav.contains(e.target)) return;
    if(btn.contains(e.target)) return;
    close();
  });
  document.addEventListener('keydown', (e)=>{ if(e.key==='Escape') close(); });
});

/* ---- Page loader: hide once everything is loaded ---- */
window.addEventListener('load', ()=>{
  const l=document.getElementById('lp-loader');
  if(!l) return;
  const MIN=1000;
  const wait=Math.max(150, MIN-performance.now());
  setTimeout(()=>l.classList.add('done'), wait);
});
setTimeout(()=>{ const l=document.getElementById('lp-loader'); if(l) l.classList.add('done'); }, 5000);

/* ---- Burger icon colour vs dark sections underneath ---- */
(function () {
  function updateBurgerColor() {
    document.body.classList.remove('burger-white');
    const burger = document.querySelector('.sm-btn-110');
    if (!burger) return;
    const b = burger.getBoundingClientRect();
    const x = b.left + b.width / 2;
    const y = b.top + b.height / 2;
    const elements = document.elementsFromPoint(x, y);
    if (elements.some(function(el){
      return el.classList && el.classList.contains('burger-dark');
    })) {
      document.body.classList.add('burger-white');
    }
  }
  updateBurgerColor();
  window.addEventListener('scroll', updateBurgerColor, {passive:true});
  window.addEventListener('resize', updateBurgerColor, {passive:true});
  setInterval(updateBurgerColor, 300);
})();

/* ---- Touch highlight for service cards ---- */
document.addEventListener('touchstart', e => {
  const card = e.target.closest('.svc-card');
  if (!card) return;
  card.classList.add('is-tapping');
}, {passive:true});
['touchend','touchcancel'].forEach(evt=>{
  document.addEventListener(evt, () => {
    document.querySelectorAll('.svc-card.is-tapping')
            .forEach(c=>c.classList.remove('is-tapping'));
  }, {passive:true});
});

/* ---- Generic scroll reveal ---- */
(function(){
  const els=document.querySelectorAll('.reveal');
  if(!els.length) return;
  const io=new IntersectionObserver((ents)=>{
    ents.forEach(e=>{ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } });
  },{threshold:0.15, rootMargin:'0px 0px -8% 0px'});
  els.forEach(el=>io.observe(el));
})();

/* ---- Parallax: two overlapping images slip on each other on scroll ---- */
(function(){
  const groups=[];
  document.querySelectorAll('.about-mv .mv-images').forEach(w=>{
    groups.push({w, a:w.querySelector('img.a'), b:w.querySelector('img.b'), amp:46});
  });
  document.querySelectorAll('.av-media').forEach(w=>{
    groups.push({w, a:w.querySelector('.shape'), b:w.querySelector('.photo'), amp:42});
  });
  if(!groups.length) return;
  let ticking=false;
  function update(){
    const vh=window.innerHeight;
    groups.forEach(g=>{
      const r=g.w.getBoundingClientRect();
      const prog=((r.top + r.height/2) - vh/2)/vh; // ~ -1..1
      if(g.a) g.a.style.transform=`translateY(${prog*-g.amp}px)`;
      if(g.b) g.b.style.transform=`translateY(${prog*g.amp}px)`;
    });
    ticking=false;
  }
  window.addEventListener('scroll',()=>{ if(!ticking){ ticking=true; requestAnimationFrame(update); } },{passive:true});
  window.addEventListener('resize',update,{passive:true});
  update();
})();

/* ---- Mic hover: play the small clip on hover, reset on leave (desktop) ---- */
(function(){
  document.querySelectorAll('.gear-cell.has-gif').forEach(cell=>{
    const v=cell.querySelector('video.gif'); if(!v) return;
    cell.addEventListener('mouseenter',()=>{ try{ v.currentTime=0; v.play().catch(()=>{}); }catch(e){} });
    cell.addEventListener('mouseleave',()=>{ try{ v.pause(); }catch(e){} });
  });
})();
