/* LPME — Studios image "distortion burst".
   Desktop: three.js + gsap shader on hover.
   Touch:   lightweight CSS tap effect (image always shows + label). */
(function(){
  const DISP_URL = "/images/studios/displacement.png";
  const TIMINGS  = { burst:0.30, dissolve:0.95, back:0.50 };
  const isTouch = !!(window.matchMedia && window.matchMedia('(hover: none), (pointer: coarse)').matches);

  function loadJS(src){
    return new Promise((res, rej)=>{
      if (document.querySelector(`script[src="${src}"]`)) return res();
      const s=document.createElement("script"); s.src=src; s.async=true;
      s.onload=res; s.onerror=rej; document.head.appendChild(s);
    });
  }
  function isShown(el){ if(!el) return false; const cs=getComputedStyle(el);
    return cs.display!=="none"&&cs.visibility!=="hidden"&&cs.opacity!=="0"; }
  function waitForReadySize(el){
    return new Promise((resolve)=>{
      if(!el) return resolve(null);
      const ready=()=> el.offsetWidth>0 && el.offsetHeight>0 && isShown(el);
      if(ready()) return resolve(el);
      const ro=new ResizeObserver(()=>{ if(ready()){cleanup();resolve(el);} }); ro.observe(el);
      const io=new IntersectionObserver((e)=>{ if(e.some(x=>x.isIntersecting)&&ready()){cleanup();resolve(el);} },{threshold:0.01}); io.observe(el);
      const id=setInterval(()=>{ if(ready()){cleanup();resolve(el);} },120);
      function cleanup(){ try{ro.disconnect();io.disconnect();clearInterval(id);}catch(e){} }
    });
  }

  /* ---- Touch/mobile: no WebGL, just a tap effect on the base image ---- */
  function setupTouch(container, textLines){
    const textWrap=document.createElement("div");
    textWrap.className="distortion-text dt-touch";
    textWrap.innerHTML=textLines.map((t,i)=>`<div class="line${i+1}">${t}</div>`).join("");
    container.appendChild(textWrap);
    container.style.cursor="pointer";
    container.addEventListener("click",()=>{ container.classList.toggle("dt-active"); });
  }

  /* ---- Desktop: full shader distortion on hover ---- */
  async function makeDistortion(container, imageUrl, textLines){
    if(!container) return;
    await waitForReadySize(container);
    await loadJS("/assets/js/vendor/three.min.js");
    await loadJS("/assets/js/vendor/gsap.min.js");

    let textWrap=container.querySelector(".distortion-text");
    if(!textWrap){ textWrap=document.createElement("div"); textWrap.className="distortion-text"; container.appendChild(textWrap); }
    textWrap.innerHTML=textLines.map((t,i)=>`<div class="line${i+1}">${t}</div>`).join("");
    Object.assign(textWrap.style,{position:"absolute",inset:"0",display:"grid",placeItems:"center",alignContent:"center",gap:"4px",zIndex:"2",pointerEvents:"none",textTransform:"uppercase"});
    const baseTextCSS={color:"#fff",fontFamily:`"Helvetica Neue",Helvetica,Arial,sans-serif`,fontWeight:"600",letterSpacing:"0.06em",margin:"0",lineHeight:"1.15",filter:"drop-shadow(0 1px 2px rgba(0,0,0,.25))",transform:"translateY(8px)",opacity:"0",fontSize:"clamp(14px,1.6vw,20px)"};
    const lines=[...textWrap.children];
    lines.forEach((el,idx)=>Object.assign(el.style, idx===1?{...baseTextCSS,fontWeight:"700"}:baseTextCSS));

    const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});
    renderer.setPixelRatio(Math.min(devicePixelRatio,2));
    function fit(){ renderer.setSize(container.clientWidth||1, container.clientHeight||1); }
    fit(); let frames=0; const stab=setInterval(()=>{fit(); if(++frames>10)clearInterval(stab);},100);
    window.addEventListener("resize",fit); new ResizeObserver(fit).observe(container);
    Object.assign(renderer.domElement.style,{position:"absolute",inset:"0",width:"100%",height:"100%",zIndex:"1",pointerEvents:"none"});
    container.appendChild(renderer.domElement);

    const scene=new THREE.Scene(); const cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1); const geo=new THREE.PlaneGeometry(2,2);
    const loader=new THREE.TextureLoader();
    const [img,disp]=await Promise.all([loader.loadAsync(imageUrl),loader.loadAsync(DISP_URL)]);
    img.minFilter=img.magFilter=THREE.LinearFilter; disp.minFilter=disp.magFilter=THREE.LinearFilter;
    disp.wrapS=disp.wrapT=THREE.MirroredRepeatWrapping;
    const uniforms={u_texture:{value:img},u_disp:{value:disp},u_time:{value:0},u_burst:{value:0},u_grey:{value:0},u_flash:{value:0},u_strength:{value:0.15},u_greyColor:{value:new THREE.Vector3(15/255,15/255,15/255)}};
    const vert=`varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position,1.0); }`;
    const frag=`precision highp float;varying vec2 vUv;uniform sampler2D u_texture,u_disp;uniform float u_time,u_burst,u_grey,u_flash,u_strength;uniform vec3 u_greyColor;
      float edgeMask(vec2 uv){float l=smoothstep(0.0,0.06,uv.x);float r=smoothstep(0.0,0.06,1.0-uv.x);return l*r;}
      void main(){vec2 uv=clamp(vUv,0.001,0.999);vec2 d=texture2D(u_disp,uv+vec2(u_time*0.12,0.0)).rg;float x=(d.r*2.0-1.0);x=(abs(x)+0.35*u_burst)*0.8;float mask=edgeMask(uv);vec2 shift=vec2(x*u_strength*u_burst*mask,0.0);vec2 drift=vec2(-u_burst*0.05,0.0);vec2 fuv=uv+shift+drift;vec4 c=texture2D(u_texture,clamp(fuv,0.001,0.999));vec3 boosted=mix(c.rgb,c.rgb*1.35,u_flash);boosted=mix(boosted,pow(max(boosted,0.0),vec3(0.95)),u_flash);vec3 mixed=mix(boosted,u_greyColor,u_grey);gl_FragColor=vec4(mixed,1.0);}`;
    const mat=new THREE.ShaderMaterial({uniforms,vertexShader:vert,fragmentShader:frag,transparent:true});
    scene.add(new THREE.Mesh(geo,mat));
    let t0=performance.now();
    (function loop(){uniforms.u_time.value=(performance.now()-t0)/1000;renderer.render(scene,cam);requestAnimationFrame(loop);})();

    const tlIn=gsap.timeline({paused:true});
    tlIn.to(uniforms.u_burst,{value:1,duration:TIMINGS.burst,ease:"power3.out"},0)
        .to(uniforms.u_flash,{value:1,duration:0.10,ease:"power2.out"},0)
        .to(uniforms.u_flash,{value:0,duration:0.25,ease:"power2.out"},0.10)
        .to(uniforms.u_grey,{value:1,duration:TIMINGS.dissolve,ease:"power3.out"},0.05)
        .to(lines,{opacity:1,y:0,duration:0.40,ease:"power3.out",stagger:0},0.25);
    const tlOut=gsap.timeline({paused:true});
    tlOut.to(lines,{opacity:0,y:8,duration:0.25,ease:"power3.out",stagger:0},0)
         .to(uniforms.u_grey,{value:0,duration:TIMINGS.back,ease:"power3.out"},0.02)
         .to(uniforms.u_burst,{value:0,duration:TIMINGS.back,ease:"power3.out"},0);
    container.addEventListener("pointerenter",()=>{tlOut.pause(0);tlIn.play(0);},{passive:true});
    container.addEventListener("pointerleave",()=>{tlIn.pause();tlOut.play(0);},{passive:true});
  }

  window.addEventListener("load",()=>{
    const blocks=document.querySelectorAll(".lp-distort");
    let i=0;
    blocks.forEach(b=>{
      const img=b.dataset.img;
      const lines=(b.dataset.line||"").split("|").map(s=>s.trim()).filter(Boolean);
      /* base image as a background so the pair ALWAYS shows (even if WebGL fails) */
      if(img){ b.style.backgroundImage=`url("${img}")`; }
      if(isTouch){ setupTouch(b, lines); }
      else { setTimeout(()=>makeDistortion(b,img,lines), (i++)*250); }
    });
  });
})();
