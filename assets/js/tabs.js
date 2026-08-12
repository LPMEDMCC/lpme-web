/* LPME – Tabs / glowline controller (from original site) */
(function(){
  function initWhenReady(){
    const root = document.getElementById('lpmeTabs');
    if (!root || root.dataset.inited === '1') { return !root ? false : true; }

    const LOAD_DURATION = parseInt(root.dataset.loadDuration || '4500', 10);
    const SLIDE_MOVE_MS = parseInt(root.dataset.slideMoveMs || '450', 10);

    const tabs   = Array.from(root.querySelectorAll('.lpme-tab'));
    const panels = Array.from(root.querySelectorAll('.lpme-panel'));
    const videos = Array.from(root.querySelectorAll('.lpme-bg-video'));
    const glow   = root.querySelector('.lpme-glowline');
    const nav    = root.querySelector('.lpme-tabs');

    let moveTimer = null, widthTimer = null;

    const tabRect = (idx) => {
      const t = tabs[idx];
      const nRect = nav.getBoundingClientRect();
      const tRect = t.getBoundingClientRect();
      return { left: (tRect.left - nRect.left), width: tRect.width };
    };

    const clearTimers = () => {
      if (moveTimer)  clearTimeout(moveTimer);
      if (widthTimer) clearTimeout(widthTimer);
      moveTimer = widthTimer = null;
    };

    const setActiveTab = (idx, userInitiated = false) => {
      clearTimers();

      tabs.forEach((b,i) => {
        const on = i === idx;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      panels.forEach((p,i) => p.classList.toggle('is-active', i === idx));
      videos.forEach((v,i) => {
        if (i === idx) { v.classList.add('is-active'); try { v.play().catch(()=>{}); } catch(e){} }
        else { v.classList.remove('is-active'); }
      });

      const { left, width } = tabRect(idx);

      if (!userInitiated) {
        glow.style.transition = `left ${SLIDE_MOVE_MS}ms ease-out, width 0ms`;
        glow.style.left = `${left}px`;
        glow.style.width = `${width}px`;

        setTimeout(() => {
          glow.style.transition = `width 500ms ease-out`;
          glow.style.width = '10px';

          setTimeout(() => {
            glow.style.transition = `width ${LOAD_DURATION}ms ease-out`;
            glow.style.width = `${width}px`;

            setTimeout(() => {
              const next = (idx + 1) % tabs.length;
              setActiveTab(next, false);
            }, LOAD_DURATION);
          }, 500);
        }, SLIDE_MOVE_MS);

      } else {
        glow.style.transition = `left ${SLIDE_MOVE_MS}ms ease-out, width 0ms`;
        glow.style.left = `${left}px`;
        glow.style.width = '10px';

        setTimeout(() => {
          glow.style.transition = `left 0ms, width ${LOAD_DURATION}ms ease-out`;
          glow.style.width = `${width}px`;
        }, SLIDE_MOVE_MS);
      }
    };

    tabs.forEach((btn,i)=>{
      btn.addEventListener('click', ()=> setActiveTab(i, true));
      btn.addEventListener('keydown', (e)=>{
        if(e.key==='ArrowRight'){ e.preventDefault(); setActiveTab((i+1)%tabs.length, true); }
        if(e.key==='ArrowLeft'){ e.preventDefault(); setActiveTab((i-1+tabs.length)%tabs.length, true); }
        if(e.key==='Home'){ e.preventDefault(); setActiveTab(0, true); }
        if(e.key==='End'){ e.preventDefault(); setActiveTab(tabs.length-1, true); }
      });
    });

    window.addEventListener('resize', ()=>{
      const g = root.querySelector('.lpme-glowline');
      const t2 = Array.from(root.querySelectorAll('.lpme-tab'));
      const active = t2.findIndex(t => t.classList.contains('is-active'));
      if (active < 0) return;
      const { left, width } = (()=>{
        const t = t2[active];
        const nRect = root.querySelector('.lpme-tabs').getBoundingClientRect();
        const tRect = t.getBoundingClientRect();
        return { left: (tRect.left - nRect.left), width: tRect.width };
      })();
      g.style.transitionDuration = '0ms,0ms';
      g.style.left = left + 'px';
      const currentWidth = parseFloat(getComputedStyle(g).width);
      g.style.width = Math.max(10, Math.min(currentWidth, width)) + 'px';
    }, { passive:true });

    const first = (()=>{
      const t = root.querySelector('.lpme-tab');
      const nRect = root.querySelector('.lpme-tabs').getBoundingClientRect();
      const tRect = t.getBoundingClientRect();
      return { left: (tRect.left - nRect.left), width: tRect.width };
    })();
    glow.style.transitionDuration = '0ms,0ms';
    glow.style.left = first.left + 'px';
    glow.style.width = '10px';
    setActiveTab(0, false);

    root.dataset.inited = '1';
    return true;
  }

  if (!initWhenReady()){
    const mo = new MutationObserver(()=>{ if(initWhenReady()){ mo.disconnect(); } });
    mo.observe(document.documentElement, {childList:true, subtree:true});
    let tries = 0;
    const iv = setInterval(()=>{ if(initWhenReady() || ++tries > 100){ clearInterval(iv); } }, 100);
  }
})();
