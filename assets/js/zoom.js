/* LPME — About floor-plan "hover to zoom" (custom replacement for MagicZoom) */
(function(){
  document.querySelectorAll('.lp-zoom').forEach(box=>{
    const img = box.querySelector('img');
    if(!img) return;
    const win = document.createElement('div');
    win.className='lp-zoom-window';
    Object.assign(win.style,{
      position:'absolute', width:'500px', height:'350px', border:'1px solid rgba(0,0,0,.08)',
      background:'#F6F2E6 no-repeat', backgroundSize:'0 0', pointerEvents:'none',
      opacity:'0', transition:'opacity .18s ease', zIndex:'40', top:'0', boxShadow:'0 20px 60px rgba(0,0,0,.18)'
    });
    box.appendChild(win);
    const ZOOM = 2.2;
    function place(){
      const r = box.getBoundingClientRect();
      const spaceRight = window.innerWidth - r.right;
      if(spaceRight > 520){ win.style.left = (box.clientWidth + 20) + 'px'; }
      else { win.style.left = (-520) + 'px'; }
    }
    function onMove(e){
      const r = img.getBoundingClientRect();
      const x = Math.max(0, Math.min(e.clientX - r.left, r.width));
      const y = Math.max(0, Math.min(e.clientY - r.top, r.height));
      const bw = r.width*ZOOM, bh = r.height*ZOOM;
      win.style.backgroundImage = `url("${img.currentSrc||img.src}")`;
      win.style.backgroundSize = bw+'px '+bh+'px';
      const px = (x/r.width)*(bw-500);
      const py = (y/r.height)*(bh-350);
      win.style.backgroundPosition = `-${px}px -${py}px`;
    }
    box.addEventListener('pointerenter',()=>{ if(window.innerWidth<820) return; place(); win.style.opacity='1'; },{passive:true});
    box.addEventListener('pointermove', (e)=>{ if(window.innerWidth<820) return; onMove(e); },{passive:true});
    box.addEventListener('pointerleave',()=>{ win.style.opacity='0'; },{passive:true});

    /* ---- Mobile: tap to open a zoomable/pannable overlay ---- */
    box.addEventListener('click',()=>{
      if(window.innerWidth>=820) return;
      const ov=document.createElement('div');
      ov.className='lp-zoom-overlay';
      const big=document.createElement('img');
      big.src=img.currentSrc||img.src; big.alt='';
      ov.appendChild(big);
      const hint=document.createElement('div');
      hint.className='lp-zoom-hint';
      hint.textContent='Drag to explore · tap to close';
      ov.appendChild(hint);
      document.body.appendChild(ov);
      document.body.style.overflow='hidden';
      ov.addEventListener('click',()=>{ ov.remove(); document.body.style.overflow=''; });
    });
  });

  /* On touch/small screens, relabel the caption */
  if(window.innerWidth<820){
    document.querySelectorAll('.lp-zoom-caption span, .lpme-mz-title-below span').forEach(s=>{ s.textContent='Tap to Zoom'; });
  }
})();
