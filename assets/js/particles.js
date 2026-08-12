/* LPME — particle constellation background (Studios / Videos heroes) */
(function(){
  document.querySelectorAll('canvas.lp-particles').forEach(setup);
  function setup(c){
    const ctx=c.getContext('2d');
    let W,H,dpr=Math.min(window.devicePixelRatio||1,2),pts=[],raf;
    const COUNT=Math.min(120, Math.floor((window.innerWidth*window.innerHeight)/16000));
    function size(){ const r=c.getBoundingClientRect(); W=c.width=r.width*dpr; H=c.height=r.height*dpr; }
    function init(){ size(); pts=[]; for(let i=0;i<COUNT;i++){ pts.push({x:Math.random()*W,y:Math.random()*H,vx:(Math.random()-.5)*0.18*dpr,vy:(Math.random()-.5)*0.18*dpr}); } }
    const LINK=130*dpr;
    function draw(){
      ctx.clearRect(0,0,W,H);
      for(const p of pts){ p.x+=p.vx; p.y+=p.vy; if(p.x<0||p.x>W)p.vx*=-1; if(p.y<0||p.y>H)p.vy*=-1; }
      for(let i=0;i<pts.length;i++){
        for(let j=i+1;j<pts.length;j++){
          const a=pts[i],b=pts[j],dx=a.x-b.x,dy=a.y-b.y,d=Math.hypot(dx,dy);
          if(d<LINK){ ctx.strokeStyle='rgba(200,200,200,'+(0.10*(1-d/LINK))+')'; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(a.x,a.y); ctx.lineTo(b.x,b.y); ctx.stroke(); }
        }
      }
      for(const p of pts){ ctx.fillStyle='rgba(220,220,220,0.55)'; ctx.beginPath(); ctx.arc(p.x,p.y,1.3*dpr,0,Math.PI*2); ctx.fill(); }
      raf=requestAnimationFrame(draw);
    }
    window.addEventListener('resize',()=>{ cancelAnimationFrame(raf); init(); draw(); },{passive:true});
    init(); draw();
  }
})();
