/* LPME — News: hover a headline → image preview fades/scales in and follows the cursor */
(function(){
  const list = document.querySelector('.lp-news');
  if(!list) return;
  const preview = document.createElement('div');
  preview.className = 'lp-news-preview';
  preview.innerHTML = '<img alt="">';
  document.body.appendChild(preview);
  const pimg = preview.querySelector('img');
  let raf=0, tx=0, ty=0, cx=0, cy=0, active=false;

  function loop(){
    cx += (tx-cx)*0.14; cy += (ty-cy)*0.14;
    preview.style.left = cx+'px';
    preview.style.top  = cy+'px';
    if(active || Math.abs(tx-cx)>0.5 || Math.abs(ty-cy)>0.5) raf=requestAnimationFrame(loop); else raf=0;
  }
  function retrigger(){
    // restart the scale/fade animation on every enter (even title-to-title)
    preview.classList.remove('show');
    pimg.style.transition='none';
    pimg.style.transform='scale(1.14)';
    // force reflow
    void preview.offsetWidth;
    pimg.style.transition='';
    requestAnimationFrame(()=>{ preview.classList.add('show'); pimg.style.transform='scale(1)'; });
  }
  if(window.innerWidth>=820){
    list.querySelectorAll('.lp-news-item').forEach(item=>{
      const src=item.getAttribute('data-img');
      item.addEventListener('mouseenter',(e)=>{
        if(src && pimg.getAttribute('src')!==src) pimg.setAttribute('src',src);
        tx=e.clientX+24; ty=e.clientY-110;
        cx=tx; cy=ty;                 // snap so it doesn't slide across the page
        preview.style.left=cx+'px'; preview.style.top=cy+'px';
        active=true; retrigger();
        if(!raf) loop();
      });
      item.addEventListener('mousemove',(e)=>{
        tx=e.clientX+24; ty=e.clientY-110;
        if(!raf) loop();
      });
      item.addEventListener('mouseleave',()=>{
        active=false; preview.classList.remove('show');
      });
    });
  }
})();
