(function(){
"use strict";
var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
var finePointer = window.matchMedia("(pointer: fine)").matches;
document.getElementById("year").textContent = new Date().getFullYear();

/* mobile nav */
var toggle = document.querySelector(".nav-toggle"), links = document.getElementById("nav-links");
toggle.addEventListener("click", function(){
  var open = links.classList.toggle("open");
  toggle.setAttribute("aria-expanded", open);
});
links.addEventListener("click", function(e){
  if(e.target.tagName === "A"){ links.classList.remove("open"); toggle.setAttribute("aria-expanded","false"); }
});

/* staggered hero reveal */
document.querySelectorAll(".hero .reveal").forEach(function(el,i){ el.style.setProperty("--i", i); });

/* slow rising scroll reveal */
var io = new IntersectionObserver(function(entries){
  entries.forEach(function(en){ if(en.isIntersecting){ en.target.classList.add("in"); io.unobserve(en.target); } });
},{threshold:.1,rootMargin:"0px 0px -6% 0px"});
document.querySelectorAll(".reveal").forEach(function(el){ io.observe(el); });

/* counters */
var cio = new IntersectionObserver(function(entries){
  entries.forEach(function(en){
    if(!en.isIntersecting) return; cio.unobserve(en.target);
    var target = +en.target.dataset.count, t0 = performance.now();
    if(reduced){ en.target.textContent = target; return; }
    (function tick(t){
      var p = Math.min((t-t0)/1600, 1);
      en.target.textContent = Math.round(target * (1-Math.pow(1-p,3)));
      if(p<1) requestAnimationFrame(tick);
    })(t0);
  });
},{threshold:.6});
document.querySelectorAll(".count").forEach(function(el){ cio.observe(el); });

/* silver cursor glow */
var glow = document.querySelector(".cursor-glow");
if(finePointer && !reduced){
  window.addEventListener("pointermove", function(e){
    glow.style.left = e.clientX+"px"; glow.style.top = e.clientY+"px";
  }, {passive:true});
}

/* slow camera-like parallax depth layers */
var layers = Array.prototype.slice.call(document.querySelectorAll("[data-depth]"));
var mx=0,my=0,tx=0,ty=0;
if(finePointer && !reduced){
  window.addEventListener("pointermove", function(e){
    tx = (e.clientX/window.innerWidth - .5)*2;
    ty = (e.clientY/window.innerHeight - .5)*2;
  }, {passive:true});
  (function par(){
    mx += (tx-mx)*.024; my += (ty-my)*.024;
    layers.forEach(function(el){
      var d = parseFloat(el.dataset.depth)||.5;
      el.style.transform = "translate3d("+(-mx*d*17)+"px,"+(-my*d*13)+"px,0)";
    });
    requestAnimationFrame(par);
  })();
}

/* subtle, slow 3D tilt cards */
if(finePointer && !reduced){
  document.querySelectorAll("[data-tilt]").forEach(function(card){
    var raf = null;
    card.addEventListener("pointermove", function(e){
      var r = card.getBoundingClientRect();
      var px = (e.clientX-r.left)/r.width, py = (e.clientY-r.top)/r.height;
      if(raf) cancelAnimationFrame(raf);
      raf = requestAnimationFrame(function(){
        card.style.transition = "transform .55s cubic-bezier(.16,.72,.22,1),border-color .5s,box-shadow .5s";
        card.style.transform = "rotateY("+((px-.5)*6)+"deg) rotateX("+((.5-py)*6)+"deg) translateZ(0)";
        card.style.setProperty("--gx", (px*100)+"%");
        card.style.setProperty("--gy", (py*100)+"%");
      });
    });
    card.addEventListener("pointerleave", function(){
      card.style.transition = "transform 1.05s cubic-bezier(.16,.72,.22,1),border-color .5s,box-shadow .5s";
      card.style.transform = "";
      setTimeout(function(){ card.style.transition=""; }, 1080);
    });
  });

  /* restrained magnetic buttons */
  document.querySelectorAll(".magnetic").forEach(function(btn){
    btn.addEventListener("pointermove", function(e){
      var r = btn.getBoundingClientRect();
      btn.style.transform = "translate("+((e.clientX-r.left-r.width/2)*.14)+"px,"+((e.clientY-r.top-r.height/2)*.2)+"px)";
    });
    btn.addEventListener("pointerleave", function(){ btn.style.transform=""; });
  });
}

/* skill fragments drift away from cursor */
var field = document.getElementById("skill-field");
if(field && finePointer && !reduced){
  var orbs = Array.prototype.slice.call(field.querySelectorAll(".skill-orb"));
  field.addEventListener("pointermove", function(e){
    var fr = field.getBoundingClientRect();
    orbs.forEach(function(orb){
      var r = orb.getBoundingClientRect();
      var dx = (r.left+r.width/2)-e.clientX, dy = (r.top+r.height/2)-e.clientY;
      var dist = Math.hypot(dx,dy), range = 165;
      if(dist < range && dist > 0){
        var f = (range-dist)/range * 23;
        orb.style.marginLeft = (dx/dist*f)+"px";
        orb.style.marginTop = (dy/dist*f)+"px";
      } else { orb.style.marginLeft=""; orb.style.marginTop=""; }
    });
  });
  field.addEventListener("pointerleave", function(){
    orbs.forEach(function(o){ o.style.marginLeft=""; o.style.marginTop=""; });
  });
}

/* ============ monochrome levitating-rock hero ============ */
var canvas = document.getElementById("antigravity-canvas");
var hero = document.getElementById("hero");
var heroVisible = true;
new IntersectionObserver(function(en){ heroVisible = en[0].isIntersecting; }).observe(hero);

function seededNoise(x,y,z){
  return Math.sin(x*3.17+y*1.71)*.42 +
         Math.sin(y*4.13+z*2.29)*.31 +
         Math.sin(z*5.03+x*2.71)*.27;
}

function makeRockGeometry(radius, detail, seed){
  var geo = new THREE.IcosahedronGeometry(radius, detail);
  var pos = geo.attributes.position;
  var v = new THREE.Vector3();
  for(var i=0;i<pos.count;i++){
    v.fromBufferAttribute(pos,i);
    var n = v.clone().normalize();
    var displacement = 1 + seededNoise(n.x+seed,n.y-seed,n.z+seed*.7)*.34 +
      Math.sin((n.x+n.y*1.4+n.z)*9+seed)*.06;
    v.multiplyScalar(displacement);
    v.y *= .88;
    pos.setXYZ(i,v.x,v.y,v.z);
  }
  geo.computeVertexNormals();
  return geo;
}

function initThree(){
  var renderer = new THREE.WebGLRenderer({canvas:canvas, alpha:true, antialias:true, powerPreference:"high-performance"});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;

  var scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x000000, .028);
  var camera = new THREE.PerspectiveCamera(42, 1, .1, 100);
  camera.position.set(0,.15,15.5);

  function layout(){
    var w = hero.clientWidth, h = hero.clientHeight;
    renderer.setSize(w,h,false);
    camera.aspect = w/h;
    camera.updateProjectionMatrix();
    var narrow = w < 760;
    heroRock.position.x = narrow ? 2.15 : 3.35;
    heroRock.position.y = narrow ? .72 : .28;
    var s = narrow ? .78 : 1;
    heroRock.scale.set(s,s,s);
    fragments.forEach(function(f){
      f.mesh.position.x = f.x * (narrow ? .72 : 1);
      f.mesh.position.y = f.y;
    });
  }

  var rockMaterial = new THREE.MeshStandardMaterial({
    color:0x3b3b3b, roughness:.94, metalness:.04, flatShading:true
  });
  var heroRock = new THREE.Mesh(makeRockGeometry(2.65,4,1.7), rockMaterial);
  heroRock.rotation.set(.18,-.42,.08);
  scene.add(heroRock);

  var fragmentSpecs = [
    {r:.62,x:-6.6,y:2.5,z:-3.5,seed:4.1,opacity:.62},
    {r:.42,x:6.9,y:3.1,z:-2.8,seed:7.4,opacity:.78},
    {r:1.05,x:7.8,y:-2.7,z:-5.5,seed:2.6,opacity:.42},
    {r:.34,x:-2.4,y:-3.15,z:-2.2,seed:9.2,opacity:.82},
    {r:.52,x:-8.2,y:-2.2,z:-4.8,seed:5.8,opacity:.48}
  ];
  var fragments = fragmentSpecs.map(function(spec,i){
    var mat = rockMaterial.clone();
    mat.transparent = true;
    mat.opacity = spec.opacity;
    mat.color = new THREE.Color(i % 2 ? 0x242424 : 0x383838);
    var mesh = new THREE.Mesh(makeRockGeometry(spec.r,3,spec.seed), mat);
    mesh.position.set(spec.x,spec.y,spec.z);
    mesh.rotation.set(i*.7,i*1.13,i*.31);
    mesh.userData = {baseY:spec.y, phase:i*1.37, speed:.08+i*.018};
    scene.add(mesh);
    return {mesh:mesh,x:spec.x,y:spec.y};
  });

  /* fine grit trickling downward */
  var dustCount = window.innerWidth < 700 ? 520 : 1050;
  var dustPos = new Float32Array(dustCount*3);
  var dustVel = [];
  for(var i=0;i<dustCount;i++){
    var nearRock = i < dustCount*.58;
    dustPos[i*3]   = nearRock ? 3.25+(Math.random()-.5)*5.6 : (Math.random()-.5)*22;
    dustPos[i*3+1] = (Math.random()-.5)*11;
    dustPos[i*3+2] = -3.5+Math.random()*5.5;
    dustVel.push({x:(Math.random()-.5)*.0018,y:.0025+Math.random()*.0075,phase:Math.random()*6.28});
  }
  var dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPos,3));
  var dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({
    color:0xe9e9e9,size:.035,transparent:true,opacity:.72,
    blending:THREE.AdditiveBlending,depthWrite:false,sizeAttenuation:true
  }));
  scene.add(dust);

  /* larger soft bokeh points */
  var bokehCount = 46;
  var bokehPos = new Float32Array(bokehCount*3);
  for(var b=0;b<bokehCount;b++){
    bokehPos[b*3]=(Math.random()-.5)*23;
    bokehPos[b*3+1]=(Math.random()-.5)*11;
    bokehPos[b*3+2]=-6+Math.random()*4;
  }
  var bokehGeo = new THREE.BufferGeometry();
  bokehGeo.setAttribute("position", new THREE.BufferAttribute(bokehPos,3));
  var bokeh = new THREE.Points(bokehGeo, new THREE.PointsMaterial({
    color:0xffffff,size:.34,transparent:true,opacity:.11,
    blending:THREE.AdditiveBlending,depthWrite:false,sizeAttenuation:true
  }));
  scene.add(bokeh);

  scene.add(new THREE.AmbientLight(0xffffff,.3));
  var key = new THREE.DirectionalLight(0xffffff,3.1);
  key.position.set(7,8,7);
  scene.add(key);
  var rim = new THREE.DirectionalLight(0xffffff,4.4);
  rim.position.set(9,2,-8);
  scene.add(rim);
  var fill = new THREE.PointLight(0xffffff,.55,28);
  fill.position.set(-8,-3,7);
  scene.add(fill);

  layout();
  window.addEventListener("resize", layout);
  hero.classList.add("three-ready");

  var mouseX=0,mouseY=0,smx=0,smy=0,start=performance.now();
  window.addEventListener("pointermove", function(e){
    mouseX=(e.clientX/window.innerWidth-.5)*2;
    mouseY=(e.clientY/window.innerHeight-.5)*2;
  }, {passive:true});

  (function animate(now){
    requestAnimationFrame(animate);
    if(!heroVisible || document.hidden) return;
    var t=(now-start)/1000;
    smx += (mouseX-smx)*.022;
    smy += (mouseY-smy)*.022;

    heroRock.position.y = (hero.clientWidth < 760 ? .72 : .28) + Math.sin(t*.72)*.22;
    heroRock.rotation.y = -.42 + Math.sin(t*.16)*.13 + smx*.08;
    heroRock.rotation.x = .18 + Math.sin(t*.21)*.045 - smy*.035;
    heroRock.rotation.z = .08 + Math.sin(t*.13)*.025;

    fragments.forEach(function(f){
      f.mesh.position.y = f.mesh.userData.baseY + Math.sin(t*.55+f.mesh.userData.phase)*.2;
      f.mesh.rotation.y += .0007+f.mesh.userData.speed*.0012;
      f.mesh.rotation.x += .00045;
    });

    var arr=dustGeo.attributes.position.array;
    for(var i=0;i<dustCount;i++){
      var ix=i*3;
      arr[ix] += dustVel[i].x + Math.sin(t*.7+dustVel[i].phase)*.0008;
      arr[ix+1] -= dustVel[i].y;
      if(arr[ix+1] < -5.8){
        arr[ix+1]=5.8;
        arr[ix]= i<dustCount*.58 ? 3.25+(Math.random()-.5)*5.6 : (Math.random()-.5)*22;
      }
    }
    dustGeo.attributes.position.needsUpdate=true;
    bokeh.position.y=Math.sin(t*.18)*.18;
    bokeh.position.x=Math.cos(t*.13)*.16;

    camera.position.x=smx*.72;
    camera.position.y=.15-smy*.46;
    camera.lookAt(.7,0,0);
    renderer.render(scene,camera);
  })(start);
}

function initCanvasFallback(){
  var ctx=canvas.getContext("2d"),W,H,dust=[],bokeh=[];
  function resize(){
    var dpr=Math.min(window.devicePixelRatio||1,1.75);
    W=hero.clientWidth;H=hero.clientHeight;
    canvas.width=W*dpr;canvas.height=H*dpr;
    ctx.setTransform(dpr,0,0,dpr,0,0);
  }
  resize();window.addEventListener("resize",resize);
  for(var i=0;i<240;i++) dust.push({
    x:Math.random(),y:Math.random(),r:Math.random()*1.7+.35,
    s:Math.random()*.24+.07,ph:Math.random()*6.28,near:i<145
  });
  for(var b=0;b<26;b++) bokeh.push({
    x:Math.random(),y:Math.random(),r:Math.random()*54+18,
    a:Math.random()*.075+.025,ph:Math.random()*6.28
  });
  var start=performance.now();
  (function draw(now){
    requestAnimationFrame(draw);
    if(!heroVisible || document.hidden) return;
    var t=(now-start)/1000;
    ctx.clearRect(0,0,W,H);

    bokeh.forEach(function(p){
      var x=p.x*W+Math.sin(t*.16+p.ph)*18;
      var y=p.y*H+Math.cos(t*.13+p.ph)*14;
      var g=ctx.createRadialGradient(x,y,0,x,y,p.r);
      g.addColorStop(0,"rgba(255,255,255,"+p.a+")");
      g.addColorStop(.62,"rgba(255,255,255,"+(p.a*.35)+")");
      g.addColorStop(1,"rgba(255,255,255,0)");
      ctx.fillStyle=g;
      ctx.beginPath();ctx.arc(x,y,p.r,0,6.29);ctx.fill();
    });

    dust.forEach(function(p){
      p.y += p.s/H*1.65;
      if(p.y>1.02){p.y=-.02;p.x=p.near?.48+Math.random()*.5:Math.random();}
      var x=p.x*W+Math.sin(t*.55+p.ph)*7;
      var twinkle=.48+Math.sin(t*1.7+p.ph)*.28;
      ctx.beginPath();ctx.arc(x,p.y*H,p.r,0,6.29);
      ctx.fillStyle="rgba(245,245,245,"+twinkle+")";ctx.fill();
    });
  })(start);
}

if(!reduced){
  if(window.THREE) {
    try { initThree(); }
    catch(e) { hero.classList.remove("three-ready"); initCanvasFallback(); }
  } else {
    initCanvasFallback();
  }
}
})();
