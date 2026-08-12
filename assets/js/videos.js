/* LPME — Videos gallery: hover-follow captions + clip-path lightbox + scroll reveal
   (user's original code) */
// =================== HOVER TEXT FOLLOWS CURSOR (Y-axis only) + SCROLL-DRIVEN ===================
(function attachHoverFollower(){
  const OFFSET_Y = 16;
  const EASING   = 0.22;
  const items    = document.querySelectorAll('.ssv-item');
  if (!items.length) { setTimeout(attachHoverFollower, 250); return; }
  let lastMouse = { x: window.innerWidth/2, y: window.innerHeight/2 };
  document.addEventListener('mousemove', e => { lastMouse.x = e.clientX; lastMouse.y = e.clientY; }, { passive:true });
  const state = new WeakMap();
  function ensureState(item, hoverEl){
    if (!state.has(item)){ state.set(item, { hover: hoverEl, currentTop: 0, targetTop: 0, animId: 0, hovering: false }); }
    return state.get(item);
  }
  function clampTop(item, hoverEl, y){
    const r = item.getBoundingClientRect();
    const half = hoverEl.offsetHeight / 2;
    const min = half + 4, max = r.height - half - 4;
    return Math.max(min, Math.min(max, y));
  }
  function animate(item){
    const st = state.get(item);
    if (!st) return;
    st.currentTop += (st.targetTop - st.currentTop) * EASING;
    st.hover.style.top = st.currentTop + 'px';
    if (Math.abs(st.targetTop - st.currentTop) > 0.5 && st.hovering){ st.animId = requestAnimationFrame(()=>animate(item)); }
    else { st.animId = 0; }
  }
  items.forEach(item => {
    const hover = item.querySelector('.ssv-hover');
    if (!hover) return;
    const st = ensureState(item, hover);
    item.addEventListener('mouseenter', (e) => {
      st.hovering = true;
      const r = item.getBoundingClientRect();
      const startY = clampTop(item, hover, e.clientY - r.top + OFFSET_Y);
      st.targetTop = st.currentTop = startY;
      hover.style.top = st.currentTop + 'px';
    });
    item.addEventListener('mousemove', (e) => {
      if (!st.hovering) return;
      const r = item.getBoundingClientRect();
      st.targetTop = clampTop(item, hover, e.clientY - r.top + OFFSET_Y);
      if (!st.animId) animate(item);
    });
    item.addEventListener('mouseleave', () => {
      st.hovering = false;
      const r = item.getBoundingClientRect();
      st.targetTop = r.height / 2;
      if (!st.animId) animate(item);
    });
  });
  let lastScrollY = window.scrollY;
  window.addEventListener('scroll', () => {
    const dy = window.scrollY - lastScrollY;
    lastScrollY = window.scrollY;
    if (!dy) return;
    const el = document.elementFromPoint(lastMouse.x, lastMouse.y);
    const item = el && el.closest ? el.closest('.ssv-item') : null;
    if (!item) return;
    const hover = item.querySelector('.ssv-hover');
    if (!hover) return;
    const st = ensureState(item, hover);
    st.hovering = true;
    const r = item.getBoundingClientRect();
    st.targetTop = clampTop(item, hover, (st.targetTop || r.height/2) + dy);
    if (!st.animId) animate(item);
  }, { passive:true });
})();
// =================== LIGHTBOX — bottom→top reveal/hide using clip-path ===================
(function () {
  let lb   = document.getElementById('ssv-lightbox');
  let back = document.getElementById('ssv-backFollow');
  if (!lb) {
    lb = document.createElement('div');
    lb.id = 'ssv-lightbox';
    lb.innerHTML = `
      <div class="ssv-player"></div>
      <div class="ssv-controlbar">
        <div class="ssv-toggle" data-act="toggle">PAUSE</div>
        <div class="ssv-progress"><div class="fill"></div></div>
      </div>`;
    document.body.appendChild(lb);
    back = document.createElement('div');
    back.id = 'ssv-backFollow';
    back.textContent = 'GO BACK';
    document.body.appendChild(back);
  }
  const playerBox = lb.querySelector('.ssv-player');
  const toggleBtn = lb.querySelector('.ssv-toggle');
  const bar       = lb.querySelector('.ssv-progress');
  const fill      = lb.querySelector('.ssv-progress .fill');
  function lockScroll(on){ document.documentElement.style.overflow = on ? 'hidden' : ''; document.body.style.overflow = on ? 'hidden' : ''; }
  function openVideo(url){
    if (url && !/^https?:\/\//i.test(url) && url[0] !== '/') url = '/' + url.replace(/^\/+/, '');
    playerBox.innerHTML = '';
    const vid = document.createElement('video');
    vid.setAttribute('playsinline',''); vid.setAttribute('preload','auto');
    vid.controls = false; vid.muted = false;
    const src = document.createElement('source'); src.src = url; src.type = 'video/mp4';
    vid.appendChild(src); playerBox.appendChild(vid);
    lb.classList.remove('is-closing');
    requestAnimationFrame(() => lb.classList.add('is-open'));
    lockScroll(true);
    lb.addEventListener('click', closeVideo, { once:true });
    const updateProgress = () => {
      const p = vid.currentTime || 0; const d = vid.duration || 0.0001;
      fill.style.width = (p/d*100) + '%'; toggleBtn.textContent = vid.paused ? 'PLAY' : 'PAUSE';
    };
    vid.addEventListener('timeupdate', updateProgress);
    vid.addEventListener('play', updateProgress);
    vid.addEventListener('pause', updateProgress);
    vid.addEventListener('loadedmetadata', updateProgress);
    vid.addEventListener('ended', ()=>{ toggleBtn.textContent = 'PLAY'; });
    bar.addEventListener('click', (e)=>{
      e.stopPropagation();
      const r = bar.getBoundingClientRect();
      const ratio = Math.min(1, Math.max(0, (e.clientX - r.left)/r.width));
      if (isFinite(vid.duration)) vid.currentTime = ratio * vid.duration;
    });
    toggleBtn.addEventListener('click', (e)=>{
      e.stopPropagation();
      if (vid.paused) vid.play().catch(()=>{}); else { try{ vid.pause(); }catch(_){ } }
      updateProgress();
    });
    const start = () => { const p = vid.play(); if (p && typeof p.catch === 'function'){ p.catch(()=>{ vid.muted = true; vid.play().catch(()=>{}); }); } };
    if (vid.readyState >= 2) start(); else vid.addEventListener('canplay', start, { once:true });
    vid.addEventListener('error', ()=>console.warn('Video failed to load:', url));
  }
  function closeVideo(){
    const vid = playerBox.querySelector('video');
    if (vid){ try { vid.pause(); } catch(_){} }
    lb.classList.remove('is-open'); lb.classList.add('is-closing');
    lb.addEventListener('transitionend', function onEnd(){
      lb.removeEventListener('transitionend', onEnd);
      playerBox.innerHTML = ''; lb.classList.remove('is-closing'); lockScroll(false);
    }, { once:true });
  }
  document.addEventListener('click', (e)=>{
    const t = e.target.closest('.ssv-item[data-video]');
    if (!t) return; e.preventDefault();
    openVideo(t.getAttribute('data-video'));
  });
  document.addEventListener('keydown', (e)=>{ if (e.key === 'Escape') closeVideo(); });
  document.addEventListener('mousemove', (e)=>{
    if (!lb.classList.contains('is-open')) return;
    const f = document.getElementById('ssv-backFollow');
    f.style.left = e.clientX + 'px'; f.style.top  = e.clientY + 'px';
  });
})();
// =================== SCROLL REVEAL ===================
(function setupScrollReveal(){
  const rows = document.querySelectorAll('.ssv-row');
  const items = [];
  rows.forEach(row => {
    Array.from(row.querySelectorAll('.ssv-item')).forEach((el, idx) => {
      el.classList.add('ssv-reveal');
      el.style.setProperty('--reveal-delay', (idx * 120) + 'ms');
      items.push(el);
    });
  });
  if (!items.length) return;
  const io = new IntersectionObserver((entries)=>{
    entries.forEach(ent=>{
      if (ent.isIntersecting){ ent.target.getBoundingClientRect(); ent.target.classList.add('in'); io.unobserve(ent.target); }
    });
  }, { root: null, threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
  items.forEach(el => io.observe(el));
})();
