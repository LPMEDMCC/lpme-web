/* LPME — subtle visual sound-wave field behind the home tagline (no audio) */
(function(){
  const c = document.getElementById('tagFx');
  if(!c) return;
  const ctx = c.getContext('2d');
  let W=0,H=0,dpr=Math.min(window.devicePixelRatio||1,2), t=0, raf=0;
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function size(){
    const r=c.getBoundingClientRect();
    W=c.width=Math.max(1,r.width*dpr);
    H=c.height=Math.max(1,r.height*dpr);
  }
  // layered travelling sine waves
  const waves=[
    {amp:0.10, len:0.9, sp:0.6,  w:1.2, col:'rgba(230,197,73,0.35)'},
    {amp:0.16, len:1.4, sp:0.9,  w:1.0, col:'rgba(230,197,73,0.22)'},
    {amp:0.07, len:0.6, sp:1.3,  w:1.0, col:'rgba(255,255,255,0.18)'},
    {amp:0.22, len:2.1, sp:0.45, w:1.4, col:'rgba(215,191,122,0.16)'}
  ];
  function draw(){
    ctx.clearRect(0,0,W,H);
    const midY=H*0.5;
    waves.forEach((wv,i)=>{
      ctx.beginPath();
      ctx.lineWidth=wv.w*dpr;
      ctx.strokeStyle=wv.col;
      for(let x=0;x<=W;x+=6*dpr){
        const nx=x/W;
        const y=midY
          + Math.sin(nx*Math.PI*2*wv.len + t*wv.sp + i)*H*wv.amp
          + Math.sin(nx*Math.PI*2*(wv.len*2.3) - t*wv.sp*0.7)*H*wv.amp*0.3;
        x===0?ctx.moveTo(x,y):ctx.lineTo(x,y);
      }
      ctx.stroke();
    });
    // faint floating "note" dots
    for(let i=0;i<9;i++){
      const px=(i/9 + (t*0.02)%1)%1;
      const py=0.5 + Math.sin(t*0.6 + i*1.7)*0.28;
      ctx.beginPath();
      ctx.fillStyle='rgba(230,197,73,'+(0.10+0.06*Math.sin(t+i))+')';
      ctx.arc(px*W, py*H, 1.6*dpr, 0, Math.PI*2);
      ctx.fill();
    }
    t+=0.012;
    raf=requestAnimationFrame(draw);
  }
  function start(){ size(); if(!reduce){ cancelAnimationFrame(raf); draw(); } else { size(); draw(); cancelAnimationFrame(raf);} }
  window.addEventListener('resize', size, {passive:true});
  start();
})();
