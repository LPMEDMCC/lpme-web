/* LPME — Studios brands rotating logo grid (user's original code) */
(function(){
  const grid = document.querySelector('#logo-grid');
  if (!grid) return;
  const allLogos = Array.from({length:30}, (_,i)=>`/images/studios/brands/Brand_${i+1}.svg`);
  const cells = Array.from(grid.querySelectorAll('.logo-cell img'));
  const key = (src) => { try { const u = new URL(src, location.origin); return u.pathname; } catch { return src || ''; } };
  const onScreen = new Set(cells.map(img => key(img.getAttribute('src'))));
  const cache = new Map();
  allLogos.forEach(src => { const im = new Image(); im.src = src; cache.set(src, im); });
  function pickNewLogo(excludeKey) {
    const candidates = allLogos.filter(src => { const k = key(src); return k !== excludeKey && !onScreen.has(k); });
    const pool = candidates.length ? candidates : allLogos.filter(s => key(s) !== excludeKey);
    return pool.length ? pool[Math.floor(Math.random() * pool.length)] : null;
  }
  const FADE = 800, PER_CELL_INTERVAL = 7000;
  const TICK = Math.max(600, Math.round(PER_CELL_INTERVAL / Math.max(1, cells.length)));
  const order = cells.map((_, i) => i).sort(() => Math.random() - 0.5);
  let ptr = 0, busy = false;
  cells.forEach(img => { img.style.transition = `opacity ${FADE}ms ease`; img.style.opacity = '1'; });
  function cycleOne(){
    if (busy) return; busy = true;
    const i = order[ptr]; ptr = (ptr + 1) % order.length;
    const img = cells[i]; const oldKey = key(img.getAttribute('src'));
    const newSrc = pickNewLogo(oldKey);
    if (!newSrc) { busy = false; return; }
    const preload = cache.get(newSrc); const newKey = key(newSrc);
    const doSwap = () => { img.addEventListener('transitionend', onFadedOut, { once: true }); img.style.opacity = '0'; };
    function onFadedOut(){
      img.addEventListener('transitionend', onFadedIn, { once: true });
      onScreen.delete(oldKey); img.setAttribute('src', newSrc);
      requestAnimationFrame(() => requestAnimationFrame(() => { onScreen.add(newKey); img.style.opacity = '1'; }));
    }
    function onFadedIn(){ busy = false; }
    if (preload && preload.complete) doSwap();
    else if (preload) { preload.addEventListener('load', doSwap, { once: true }); preload.addEventListener('error', () => { busy = false; }, { once: true }); }
    else doSwap();
  }
  setInterval(cycleOne, TICK);
})();
