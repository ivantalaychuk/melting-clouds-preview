import * as THREE from 'three';
import { CATEGORIES, PROJECTS, thumb, full } from './data.js';

function main() {
  const $ = (s) => document.querySelector(s);
  const D2R = Math.PI / 180;
  const X = new THREE.Vector3(1, 0, 0);
  const Y = new THREE.Vector3(0, 1, 0);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp01 = (v) => Math.min(1, Math.max(0, v));
  const smooth = (a, b, v) => { const t = clamp01((v - a) / (b - a)); return t * t * (3 - 2 * t); };
  const ease = (t) => 1 - (1 - t) ** 3;
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // ───────────────────────── layout: categories are "continents", projects spiral around them
  const fromLatLon = (lat, lon) => new THREE.Vector3(
    Math.cos(lat * D2R) * Math.sin(lon * D2R), Math.sin(lat * D2R), Math.cos(lat * D2R) * Math.cos(lon * D2R));
  const GOLD = Math.PI * (3 - Math.sqrt(5));
  const cats = new Map(CATEGORIES.map((c) => [c.id, { ...c, dir: fromLatLon(c.lat, c.lon), items: [] }]));
  PROJECTS.forEach((p, i) => { p.i = i; cats.get(p.cat).items.push(p); });
  for (const c of cats.values()) {
    const e1 = new THREE.Vector3().crossVectors(Y, c.dir).normalize();
    const e2 = new THREE.Vector3().crossVectors(c.dir, e1).normalize();
    c.items.forEach((p, i) => {
      const k = i + 1;
      const r = 0.15 * Math.sqrt(k);
      const t = k * GOLD + 0.9;
      const off = e1.clone().multiplyScalar(Math.cos(t)).addScaledVector(e2, Math.sin(t));
      p.dir = c.dir.clone().multiplyScalar(Math.cos(r)).addScaledVector(off, Math.sin(r)).normalize();
      p.anchor = p.dir.clone().multiplyScalar(1.07);
      p.lat = Math.asin(p.dir.y) / D2R;
      p.lon = Math.atan2(p.dir.x, p.dir.z) / D2R;
      p.glow = 0;
    });
    const a = 0.15 * Math.sqrt(c.items.length) + 0.16;
    c.labelDir = c.dir.clone().multiplyScalar(Math.cos(a)).addScaledVector(e2, Math.sin(a)).normalize();
    c.anchor = c.labelDir.clone().multiplyScalar(1.03);
  }
  const catName = (id) => cats.get(id).name;
  const meta = (p) => [catName(p.cat), p.kind, p.when].filter(Boolean).join(' · ');
  const coords = (p) => `${Math.abs(p.lat).toFixed(1)}° ${p.lat >= 0 ? 'N' : 'S'} · ${Math.abs(p.lon).toFixed(1)}° ${p.lon >= 0 ? 'E' : 'W'}`;

  // ───────────────────────── state
  const state = { hover: null, hl: null, open: null, panel: null, filter: 'all', sound: false };
  let W = innerWidth, H = innerHeight, mobile = W <= 720;
  let lastPointer = 'mouse';
  let lastInteract = 0;
  addEventListener('pointerdown', (e) => { lastPointer = e.pointerType; }, true);

  // ───────────────────────── UI that does not need WebGL
  const panels = { index: $('#panel-index'), about: $('#panel-about'), contact: $('#panel-contact') };
  for (const el of Object.values(panels)) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'back'; b.textContent = '← Back to sphere';
    b.addEventListener('click', () => closePanel());
    el.prepend(b);
  }
  $('#list').innerHTML = CATEGORIES.map((c) => {
    const items = cats.get(c.id).items;
    return `<h3><span>${esc(c.name)}</span><span>${items.length}</span></h3>` + items.map((p) =>
      `<button class="row" type="button" data-id="${esc(p.id)}"><b>${esc(p.title)}</b><em>${esc(p.when || '')}</em><span>${esc(p.kind)}</span></button>`).join('');
  }).join('');
  const byId = (id) => PROJECTS.find((p) => p.id === id);

  const canvas = $('#gl');
  let renderer = null;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); } catch (e) { renderer = null; }
  if (!renderer) {
    document.body.classList.add('nogl');
    panels.index.classList.add('open'); panels.index.inert = false;
    $('#list').addEventListener('click', (e) => { const r = e.target.closest('.row'); if (r) location.hash = r.dataset.id; });
    return;
  }

  // ───────────────────────── scene
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setClearColor(0x030404, 1);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, W / H, 0.1, 200);
  const globe = new THREE.Group();
  scene.add(globe);

  const NOISE = /* glsl */`
    vec3 mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}
    vec4 mod289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}
    vec4 permute(vec4 x){return mod289(((x*34.0)+1.0)*x);}
    vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
    float snoise(vec3 v){
      const vec2 C=vec2(1.0/6.0,1.0/3.0); const vec4 D=vec4(0.0,0.5,1.0,2.0);
      vec3 i=floor(v+dot(v,C.yyy)); vec3 x0=v-i+dot(i,C.xxx);
      vec3 g=step(x0.yzx,x0.xyz); vec3 l=1.0-g; vec3 i1=min(g.xyz,l.zxy); vec3 i2=max(g.xyz,l.zxy);
      vec3 x1=x0-i1+C.xxx; vec3 x2=x0-i2+C.yyy; vec3 x3=x0-D.yyy;
      i=mod289(i);
      vec4 p=permute(permute(permute(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
      float n_=0.142857142857; vec3 ns=n_*D.wyz-D.xzx;
      vec4 j=p-49.0*floor(p*ns.z*ns.z); vec4 x_=floor(j*ns.z); vec4 y_=floor(j-7.0*x_);
      vec4 x=x_*ns.x+ns.yyyy; vec4 y=y_*ns.x+ns.yyyy; vec4 h=1.0-abs(x)-abs(y);
      vec4 b0=vec4(x.xy,y.xy); vec4 b1=vec4(x.zw,y.zw);
      vec4 s0=floor(b0)*2.0+1.0; vec4 s1=floor(b1)*2.0+1.0; vec4 sh=-step(h,vec4(0.0));
      vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy; vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
      vec3 p0=vec3(a0.xy,h.x); vec3 p1=vec3(a0.zw,h.y); vec3 p2=vec3(a1.xy,h.z); vec3 p3=vec3(a1.zw,h.w);
      vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
      p0*=norm.x; p1*=norm.y; p2*=norm.z; p3*=norm.w;
      vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0); m=m*m;
      return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
    }
    uniform float uTime;
    uniform float uMelt;
    // world position of the melted surface for unit direction n (object space)
    vec3 melt(vec3 n, out float h){
      float a = snoise(n*1.5 + vec3(0.0, uTime*0.07, 0.0));
      float b = snoise(n*3.6 - vec3(uTime*0.05));
      h = a*0.6 + b*0.4;
      vec3 p = n * (1.0 + (a*0.026 + b*0.0055) * uMelt);
      vec3 w = (modelMatrix * vec4(p, 1.0)).xyz;
      float low = 1.0 - smoothstep(-1.0, 0.15, w.y);
      float drip = 0.5 + 0.5*snoise(vec3(w.x*3.1, uTime*0.06, w.z*3.1));
      w.y -= low * low * (0.03 + drip*0.06) * uMelt;
      return w;
    }`;

  const shared = { uTime: { value: 0 }, uMelt: { value: 1 } };
  const glowDirs = Array.from({ length: 32 }, () => new THREE.Vector3());
  const glowVals = new Float32Array(32);
  PROJECTS.forEach((p) => glowDirs[p.i].copy(p.dir));

  // the dark sphere
  const coreMat = new THREE.ShaderMaterial({
    uniforms: {
      ...shared,
      uRim: { value: new THREE.Color(0.55, 0.7, 0.66) },
      uGlowCol: { value: new THREE.Color(0.72, 0.9, 0.84) },
      uReveal: { value: 0 },
      uDirs: { value: glowDirs },
      uGlow: { value: glowVals },
    },
    vertexShader: NOISE + /* glsl */`
      varying vec3 vN; varying vec3 vW; varying vec3 vO; varying float vH;
      void main(){
        vec3 n = normalize(position);
        vec3 t1 = normalize(cross(n, abs(n.y) < 0.99 ? vec3(0.0,1.0,0.0) : vec3(1.0,0.0,0.0)));
        vec3 t2 = cross(n, t1);
        float h; float hh;
        vec3 w0 = melt(n, h);
        vec3 w1 = melt(normalize(n + t1*0.012), hh);
        vec3 w2 = melt(normalize(n + t2*0.012), hh);
        vec3 nn = normalize(cross(w1 - w0, w2 - w0));
        vec3 c = (modelMatrix * vec4(0.0,0.0,0.0,1.0)).xyz;
        if (dot(nn, w0 - c) < 0.0) nn = -nn;
        vN = nn; vW = w0; vO = n; vH = h;
        gl_Position = projectionMatrix * viewMatrix * vec4(w0, 1.0);
      }`,
    fragmentShader: /* glsl */`
      uniform vec3 uRim; uniform vec3 uGlowCol; uniform float uReveal;
      uniform vec3 uDirs[32]; uniform float uGlow[32];
      varying vec3 vN; varying vec3 vW; varying vec3 vO; varying float vH;
      void main(){
        vec3 N = normalize(vN);
        vec3 V = normalize(cameraPosition - vW);
        float ndv = clamp(dot(N, V), 0.0, 1.0);
        float fres = pow(1.0 - ndv, 3.4);
        vec3 L = normalize(vec3(-0.55, 0.78, 0.5));
        float dif = max(dot(N, L), 0.0);
        vec3 Hv = normalize(L + V);
        float spec = pow(max(dot(N, Hv), 0.0), 70.0);
        vec3 col = vec3(0.010, 0.012, 0.013);
        col += vec3(0.045, 0.054, 0.056) * dif * dif;
        col += vec3(0.7, 0.82, 0.8) * spec * 0.16;
        col += uRim * fres * 0.8;
        col += vec3(0.014) * vH;
        vec3 o = normalize(vO);
        float g = 0.0;
        for (int i = 0; i < 32; i++) {
          float d = max(dot(o, uDirs[i]), 0.0);
          g += (pow(d, 1600.0) * 0.9 + pow(d, 140.0) * 0.06) * uGlow[i];
        }
        col += uGlowCol * g;
        gl_FragColor = vec4(col * uReveal, 1.0);
      }`,
  });
  const core = new THREE.Mesh(new THREE.SphereGeometry(1, 200, 140), coreMat);
  globe.add(core);

  // surface dust: condenses from a cloud into the sphere on load
  const DUST = 7000;
  const dPos = new Float32Array(DUST * 3), dFrom = new Float32Array(DUST * 3);
  const dDelay = new Float32Array(DUST), dSize = new Float32Array(DUST);
  const rv = new THREE.Vector3();
  for (let i = 0; i < DUST; i++) {
    rv.set(Math.random() * 2 - 1, Math.random() * 2 - 1, Math.random() * 2 - 1);
    while (rv.lengthSq() > 1 || rv.lengthSq() < 0.01) rv.set(Math.random() * 2 - 1, Math.random() * 2 - 1, Math.random() * 2 - 1);
    rv.normalize();
    dPos.set([rv.x, rv.y, rv.z], i * 3);
    const r = 2 + 3.4 * Math.sqrt(Math.random());
    const a = Math.random() * Math.PI * 2;
    dFrom.set([Math.cos(a) * r, (Math.random() - 0.5) * 1.6, Math.sin(a) * r * 0.6], i * 3);
    dDelay[i] = Math.random() * 0.45;
    dSize[i] = 0.8 + Math.random() * 1.6;
  }
  const dGeo = new THREE.BufferGeometry();
  dGeo.setAttribute('position', new THREE.BufferAttribute(dPos, 3));
  dGeo.setAttribute('aFrom', new THREE.BufferAttribute(dFrom, 3));
  dGeo.setAttribute('aDelay', new THREE.BufferAttribute(dDelay, 1));
  dGeo.setAttribute('aSize', new THREE.BufferAttribute(dSize, 1));
  const dustMat = new THREE.ShaderMaterial({
    uniforms: { ...shared, uProgress: { value: 0 }, uPR: { value: renderer.getPixelRatio() } },
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: NOISE + /* glsl */`
      attribute vec3 aFrom; attribute float aDelay; attribute float aSize;
      uniform float uProgress; uniform float uPR;
      varying float vA;
      void main(){
        vec3 n = normalize(position);
        float h; vec3 w = melt(n, h);
        vec3 wn = normalize(mat3(modelMatrix) * n);
        w += wn * 0.007;
        float t = clamp((uProgress - aDelay) / 0.55, 0.0, 1.0);
        t = 1.0 - pow(1.0 - t, 3.0);
        vec3 p = mix(aFrom, w, t);
        vec4 mv = viewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = aSize * uPR * (5.0 / -mv.z);
        float f = clamp(dot(wn, normalize(cameraPosition - w)), 0.0, 1.0);
        vA = mix(0.35, (0.05 + 0.42 * pow(1.0 - f, 2.4)) * (0.75 + 0.5 * h), t);
      }`,
    fragmentShader: /* glsl */`
      varying float vA;
      void main(){
        float d = length(gl_PointCoord - 0.5);
        if (d > 0.5) discard;
        gl_FragColor = vec4(vec3(0.84, 0.92, 0.89) * vA * smoothstep(0.5, 0.0, d), 1.0);
      }`,
  });
  globe.add(new THREE.Points(dGeo, dustMat));

  // atmosphere halo
  const halo = new THREE.Mesh(new THREE.SphereGeometry(1.34, 64, 48), new THREE.ShaderMaterial({
    uniforms: { uCol: { value: new THREE.Color(0.5, 0.66, 0.62) }, uK: { value: 0 } },
    side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */`
      varying vec3 vN; varying vec3 vV;
      void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vN = normalize(mat3(modelMatrix) * normal); vV = normalize(cameraPosition - w.xyz); gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: /* glsl */`
      uniform vec3 uCol; uniform float uK; varying vec3 vN; varying vec3 vV;
      void main(){ float i = pow(max(-dot(normalize(vN), normalize(vV)), 0.0), 3.0); gl_FragColor = vec4(uCol * i * uK, 1.0); }`,
  }));
  scene.add(halo);

  // far dust / stars
  const SN = 900, sPos = new Float32Array(SN * 3);
  for (let i = 0; i < SN; i++) {
    rv.set(Math.random() * 2 - 1, Math.random() * 2 - 1, Math.random() * 2 - 1).normalize().multiplyScalar(30 + Math.random() * 40);
    sPos.set([rv.x, rv.y, rv.z], i * 3);
  }
  const sGeo = new THREE.BufferGeometry();
  sGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3));
  const stars = new THREE.Points(sGeo, new THREE.PointsMaterial({ size: 1.2, sizeAttenuation: false, color: 0x8fa39d, transparent: true, opacity: 0.5, depthWrite: false }));
  scene.add(stars);

  // ───────────────────────── markers (DOM, so they stay crisp, focusable and styleable)
  const layer = $('#markers');
  for (const c of cats.values()) {
    const el = document.createElement('div');
    el.className = 'rg';
    el.textContent = c.name;
    const n = document.createElement('small'); n.textContent = c.items.length; el.append(n);
    layer.append(el); c.el = el;
  }
  for (const p of PROJECTS) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'm';
    b.setAttribute('aria-label', `${p.title} — ${p.kind}`);
    const l = document.createElement('span'); l.className = 'lbl'; l.textContent = p.title; b.append(l);
    b.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') hover(p); });
    b.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') unhoverSoon(); });
    b.addEventListener('focus', () => { if (b.matches(':focus-visible')) { hover(p); focusDir(p.dir); } });
    b.addEventListener('blur', (e) => { if (!card.contains(e.relatedTarget)) unhoverSoon(); });
    b.addEventListener('click', () => {
      if (lastPointer !== 'mouse' && state.hover !== p) { hover(p); return; }
      openProject(p, false);
    });
    layer.append(b); p.el = b;
  }

  // ───────────────────────── hover card
  const card = $('#card'), tether = $('#tether'), tLine = $('#tLine');
  let hideT = 0;
  function fillCard(p) {
    if (card.dataset.id === p.id) return;
    card.dataset.id = p.id;
    const img = $('#cImg'); img.src = thumb(p); img.alt = p.title;
    $('#cMeta').textContent = meta(p);
    $('#cTitle').textContent = p.title;
    $('#cText').textContent = p.short;
    $('#cOpen').textContent = !p.media ? 'Open' : p.media.type === 'youtube' ? 'Watch' : 'Listen';
    $('#cCoords').textContent = coords(p);
  }
  function hover(p) {
    clearTimeout(hideT);
    if (state.hover && state.hover !== p) state.hover.el.classList.remove('hot');
    const changed = state.hover !== p;
    state.hover = p;
    p.el.classList.add('hot');
    fillCard(p);
    card.classList.add('show');
    tether.classList.add('on');
    lastInteract = performance.now();
    if (changed) tone(p);
  }
  function unhoverSoon() { clearTimeout(hideT); hideT = setTimeout(unhover, 280); }
  function unhover() {
    clearTimeout(hideT);
    if (!state.hover) return;
    state.hover.el.classList.remove('hot');
    state.hover = null;
    card.classList.remove('show');
    tether.classList.remove('on');
  }
  card.addEventListener('pointerenter', () => clearTimeout(hideT));
  card.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') unhoverSoon(); });
  $('#cOpen').addEventListener('click', () => { if (state.hover) openProject(state.hover, true); });

  // ───────────────────────── rotation
  let target = null;
  const vel = { x: 0, y: 0 };
  const qa = new THREE.Quaternion(), qb = new THREE.Quaternion();
  function rotateBy(ax, ay) {
    qa.setFromAxisAngle(Y, ax); qb.setFromAxisAngle(X, ay);
    globe.quaternion.premultiply(qa).premultiply(qb).normalize();
  }
  function quatFor(dir) {
    const lat = Math.asin(THREE.MathUtils.clamp(dir.y, -1, 1));
    const lon = Math.atan2(dir.x, dir.z);
    return new THREE.Quaternion().setFromAxisAngle(X, lat).multiply(new THREE.Quaternion().setFromAxisAngle(Y, -lon));
  }
  function focusDir(dir) { target = quatFor(dir); vel.x = vel.y = 0; lastInteract = performance.now(); }
  globe.quaternion.copy(quatFor(fromLatLon(10, -28)));

  let drag = null;
  canvas.addEventListener('pointerdown', (e) => {
    drag = { x: e.clientX, y: e.clientY, moved: 0 };
    canvas.setPointerCapture(e.pointerId);
    target = null; vel.x = vel.y = 0;
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    drag.x = e.clientX; drag.y = e.clientY; drag.moved += Math.abs(dx) + Math.abs(dy);
    if (drag.moved < 3) return;
    canvas.classList.add('drag');
    const k = 3.1 / Math.min(W, H) / zoom;
    rotateBy(dx * k, dy * k);
    vel.x = dx * k; vel.y = dy * k;
    lastInteract = performance.now();
    if (state.hover) unhover();
    $('#hint').classList.add('gone');
  });
  const endDrag = () => {
    if (!drag) return;
    if (drag.moved < 3) { unhover(); if (state.panel && state.panel !== 'index') closePanel(); }
    drag = null; canvas.classList.remove('drag');
  };
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  let zoom = 1, zoomT = 1;
  canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    zoomT = THREE.MathUtils.clamp(zoomT * (1 + e.deltaY * 0.0012), 0.72, 1.3);
  }, { passive: false });

  // ───────────────────────── filters
  const fbox = $('#filters');
  const fl = [{ id: 'all', name: 'All', n: PROJECTS.length }, ...CATEGORIES.map((c) => ({ id: c.id, name: c.name, n: cats.get(c.id).items.length }))];
  fbox.innerHTML = fl.map((f) => `<button type="button" data-f="${f.id}" aria-pressed="${f.id === 'all'}">${esc(f.name)}<span>${f.n}</span></button>`).join('');
  fbox.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) setFilter(b.dataset.f); });
  function setFilter(id) {
    state.filter = id;
    for (const b of fbox.children) b.setAttribute('aria-pressed', String(b.dataset.f === id));
    for (const p of PROJECTS) p.el.classList.toggle('off', id !== 'all' && p.cat !== id);
    if (id !== 'all') { focusDir(cats.get(id).dir); zoomT = 0.86; } else zoomT = 1;
    unhover();
  }

  // ───────────────────────── project view
  const pv = $('#project');
  const embed = (m, auto) => {
    if (m.type === 'youtube') return `https://www.youtube-nocookie.com/embed/${encodeURIComponent(m.id)}?autoplay=${auto ? 1 : 0}&rel=0&modestbranding=1&playsinline=1`;
    if (m.type === 'soundcloud') return `https://w.soundcloud.com/player/?url=${encodeURIComponent(m.url)}&color=%23a9d3c5&auto_play=${auto}&hide_related=true&show_comments=false&show_user=true&show_reposts=false&show_teaser=false&visual=false`;
    return `https://bandcamp.com/EmbeddedPlayer/${m.kind}=${encodeURIComponent(m.id)}/size=large/bgcol=000000/linkcol=a9d3c5/tracklist=false/artwork=none/transparent=true/`;
  };
  const frame = (src, title) => {
    const f = document.createElement('iframe');
    f.src = src; f.title = title; f.loading = 'lazy';
    f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    f.allowFullscreen = true;
    return f;
  };
  function renderMedia(p, auto) {
    const box = $('#pMedia'), pl = $('#pPlayer'), m = p.media;
    box.replaceChildren(); pl.replaceChildren();
    const img = new Image(); img.src = full(p); img.alt = ''; box.append(img);
    if (!m) {
      const n = document.createElement('p'); n.className = 'note'; n.textContent = 'Listening link coming soon.'; pl.append(n);
      return;
    }
    if (m.type === 'youtube') {
      const play = () => box.replaceChildren(frame(embed(m, true), p.title));
      if (auto) { play(); return; }
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'play';
      b.innerHTML = '<span>Play</span>';
      b.setAttribute('aria-label', `Play ${p.title}`);
      b.addEventListener('click', play);
      box.append(b);
    } else {
      const f = frame(embed(m, auto), p.title);
      f.height = m.type === 'bandcamp' ? 120 : 166;
      pl.append(f);
    }
  }
  function openProject(p, auto) {
    unhover();
    if (state.panel) closePanel(true);
    state.open = p;
    focusDir(p.dir);
    $('#pMeta').textContent = meta(p);
    $('#pTitle').textContent = p.title;
    $('#pAbout').textContent = p.about;
    $('#pCredits').textContent = p.credits || '';
    const links = [];
    if (p.media?.type === 'youtube') links.push([`https://www.youtube.com/watch?v=${p.media.id}`, 'Watch on YouTube']);
    if (p.link) links.push([p.link, p.link.includes('soundcloud') ? 'More on SoundCloud' : 'Open page']);
    $('#pLinks').innerHTML = links.map(([h, t]) => `<a href="${esc(h)}" target="_blank" rel="noopener">${esc(t)} ↗</a>`).join('');
    const sib = cats.get(p.cat).items;
    $('#pPos').textContent = `${catName(p.cat)} · ${sib.indexOf(p) + 1} / ${sib.length}`;
    renderMedia(p, auto);
    pv.classList.add('open'); pv.inert = false; pv.scrollTop = 0;
    document.body.classList.add('busy', 'viewing');
    if (location.hash !== '#' + p.id) history.replaceState(null, '', '#' + p.id);
    $('#pClose').focus({ preventScroll: true });
  }
  function closeProject() {
    if (!state.open) return;
    state.open = null;
    pv.classList.remove('open'); pv.inert = true;
    document.body.classList.remove('viewing');
    setTimeout(() => { if (!state.open) { $('#pMedia').replaceChildren(); $('#pPlayer').replaceChildren(); } }, 450);
    if (!state.panel) document.body.classList.remove('busy');
    history.replaceState(null, '', location.pathname + location.search);
  }
  const step = (d) => { if (!state.open) return; const n = PROJECTS.length; openProject(PROJECTS[(state.open.i + d + n) % n], false); };
  $('#pClose').addEventListener('click', closeProject);
  $('#pPrev').addEventListener('click', () => step(-1));
  $('#pNext').addEventListener('click', () => step(1));

  // ───────────────────────── panels
  const navBtns = [...document.querySelectorAll('.nav [data-panel]')];
  navBtns.forEach((b) => b.addEventListener('click', () => (state.panel === b.dataset.panel ? closePanel() : openPanel(b.dataset.panel))));
  function openPanel(name) {
    closeProject();
    if (state.panel) { panels[state.panel].classList.remove('open'); panels[state.panel].inert = true; }
    unhover();
    if (name === 'index' && state.filter !== 'all') setFilter('all');
    state.panel = name;
    panels[name].classList.add('open'); panels[name].inert = false; panels[name].scrollTop = 0;
    navBtns.forEach((b) => b.setAttribute('aria-expanded', String(b.dataset.panel === name)));
    document.body.classList.add('busy');
    history.replaceState(null, '', '#' + name);
  }
  function closePanel(keepHash) {
    if (!state.panel) return;
    panels[state.panel].classList.remove('open'); panels[state.panel].inert = true;
    state.panel = null;
    if (state.hl) { state.hl.el.classList.remove('hot'); state.hl = null; }
    navBtns.forEach((b) => b.setAttribute('aria-expanded', 'false'));
    if (!state.open) document.body.classList.remove('busy');
    if (!keepHash) history.replaceState(null, '', location.pathname + location.search);
  }
  const list = $('#list');
  const highlight = (r) => {
    if (!r) return;
    const p = byId(r.dataset.id); if (!p || state.hl === p) return;
    if (state.hl) state.hl.el.classList.remove('hot');
    state.hl = p; p.el.classList.add('hot'); focusDir(p.dir); tone(p);
  };
  list.addEventListener('pointerover', (e) => highlight(e.target.closest('.row')));
  list.addEventListener('focusin', (e) => highlight(e.target.closest('.row')));
  list.addEventListener('click', (e) => { const r = e.target.closest('.row'); if (r) openProject(byId(r.dataset.id), false); });

  $('#home').addEventListener('click', (e) => {
    e.preventDefault();
    closeProject(); closePanel(); setFilter('all');
    focusDir(fromLatLon(10, -28)); zoomT = 1;
  });

  addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { if (state.open) closeProject(); else if (state.panel) closePanel(); else unhover(); }
    if (state.open && e.key === 'ArrowRight') step(1);
    if (state.open && e.key === 'ArrowLeft') step(-1);
  });

  function route() {
    const id = decodeURIComponent(location.hash.slice(1));
    if (!id) { closeProject(); closePanel(true); return; }
    const p = byId(id);
    if (p) openProject(p, false);
    else if (panels[id]) openPanel(id);
  }
  addEventListener('hashchange', route);

  // ───────────────────────── sound: every light has a note
  let ac = null, bus = null;
  const SCALE = [0, 3, 5, 7, 10];
  function audio() {
    if (ac) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ac = new AC();
    bus = ac.createGain(); bus.gain.value = 0.14;
    const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1900;
    const dl = ac.createDelay(1.0); dl.delayTime.value = 0.36;
    const fb = ac.createGain(); fb.gain.value = 0.42;
    const wet = ac.createGain(); wet.gain.value = 0.5;
    bus.connect(lp); lp.connect(ac.destination); lp.connect(dl); dl.connect(fb); fb.connect(dl); dl.connect(wet); wet.connect(ac.destination);
  }
  function tone(p) {
    if (!state.sound || !ac) return;
    const deg = Math.max(0, Math.min(11, Math.round((p.lat + 55) / 105 * 11)));
    const semis = SCALE[deg % 5] + 12 * Math.floor(deg / 5);
    const f = 146.83 * 2 ** (semis / 12);
    const t = ac.currentTime;
    const g = ac.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.5, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.001, t + 2.2);
    g.connect(bus);
    for (const [type, mul, det, amp] of [['sine', 1, 0, 1], ['triangle', 2, 5, 0.18], ['sine', 3, -4, 0.06]]) {
      const o = ac.createOscillator(); o.type = type; o.frequency.value = f * mul; o.detune.value = det;
      const a = ac.createGain(); a.gain.value = amp;
      o.connect(a); a.connect(g); o.start(t); o.stop(t + 2.3);
    }
  }
  const soundBtn = $('#soundBtn');
  soundBtn.addEventListener('click', () => {
    state.sound = !state.sound;
    soundBtn.setAttribute('aria-pressed', String(state.sound));
    soundBtn.querySelector('span').textContent = state.sound ? 'Sound on' : 'Sound off';
    if (state.sound) {
      try { audio(); ac?.resume(); tone(PROJECTS[0]); } catch (err) { state.sound = false; }
    }
  });

  // ───────────────────────── frame loop
  let baseDist = 5;
  let shift = 0;
  function resize() {
    W = innerWidth; H = innerHeight; mobile = W <= 720;
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    const fit = mobile ? 0.8 : 0.66;
    baseDist = 1.1 / (fit * Math.tan(17.5 * D2R) * Math.min(1, W / H));
    if (mobile) card.style.transform = '';
  }
  addEventListener('resize', resize);
  resize();

  const tA = new THREE.Vector3(), tN = new THREE.Vector3(), tC = new THREE.Vector3();
  const t0 = performance.now();
  let last = t0;
  function place(intro) {
    const cam = camera.position;
    for (const p of PROJECTS) {
      tA.copy(p.anchor).applyMatrix4(globe.matrixWorld);
      tN.copy(p.dir).applyQuaternion(globe.quaternion);
      const f = tN.dot(tC.copy(cam).sub(tA).normalize());
      tA.project(camera);
      const x = (tA.x * 0.5 + 0.5) * W, y = (-tA.y * 0.5 + 0.5) * H;
      const appear = clamp01((intro - 0.6 - p.i * 0.008) / 0.16);
      const vis = smooth(-0.04, 0.3, f) * appear;
      p.sx = x; p.sy = y; p.vis = vis;
      const s = 0.7 + 0.42 * Math.max(f, 0);
      p.el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) scale(${s.toFixed(3)})`;
      p.el.style.opacity = vis.toFixed(3);
      p.el.style.pointerEvents = vis > 0.45 ? '' : 'none';
      p.el.style.setProperty('--l', (smooth(0.93, 0.99, f) * appear * 0.9).toFixed(3));
    }
    for (const c of cats.values()) {
      tA.copy(c.anchor).applyMatrix4(globe.matrixWorld);
      tN.copy(c.labelDir).applyQuaternion(globe.quaternion);
      const f = tN.dot(tC.copy(cam).sub(tA).normalize());
      tA.project(camera);
      const x = (tA.x * 0.5 + 0.5) * W, y = (-tA.y * 0.5 + 0.5) * H;
      const dim = state.filter === 'all' || state.filter === c.id ? 1 : 0.25;
      const o = smooth(0.25, 0.75, f) * clamp01((intro - 0.75) / 0.2) * 0.85 * dim;
      c.el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) translate(-50%,-100%)`;
      c.el.style.opacity = o.toFixed(3);
    }
  }
  function placeCard() {
    const p = state.hover;
    if (!p) return;
    if (p.vis < 0.2 && !card.matches(':hover')) { unhover(); return; }
    if (mobile) return;
    const cw = card.offsetWidth, ch = card.offsetHeight, pad = 20;
    const right = p.sx + 30 + cw < W - pad;
    const left = right ? p.sx + 30 : p.sx - 30 - cw;
    const top = Math.min(H - ch - 96, Math.max(76, p.sy - ch * 0.3));
    card.style.transform = `translate3d(${left.toFixed(1)}px,${top.toFixed(1)}px,0)`;
    tLine.setAttribute('x1', p.sx.toFixed(1)); tLine.setAttribute('y1', p.sy.toFixed(1));
    tLine.setAttribute('x2', (right ? left : left + cw).toFixed(1));
    tLine.setAttribute('y2', Math.min(top + ch - 20, Math.max(top + 20, p.sy)).toFixed(1));
  }

  function frameLoop(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    const intro = reduce ? 1 : clamp01((now - t0) / 3400);
    shared.uTime.value = reduce ? 14 : now / 1000;
    dustMat.uniforms.uProgress.value = intro;
    const rev = ease(clamp01(intro * 1.5 - 0.15));
    coreMat.uniforms.uReveal.value = rev;
    core.scale.setScalar(0.88 + 0.12 * rev);
    halo.material.uniforms.uK.value = 0.55 * rev;

    // rotation: focus target > inertia > idle drift
    if (!drag) {
      if (target) {
        globe.quaternion.slerp(target, 1 - Math.exp(-dt * 3.4));
        if (globe.quaternion.angleTo(target) < 0.0008) target = null;
      } else if (!reduce) {
        if (Math.abs(vel.x) + Math.abs(vel.y) > 1e-5) {
          rotateBy(vel.x, vel.y);
          const k = Math.pow(0.93, dt * 60); vel.x *= k; vel.y *= k;
        }
        const idle = !state.hover && !state.hl && !state.open && state.filter === 'all' && now - lastInteract > 2200;
        if (idle) { qa.setFromAxisAngle(Y, dt * 0.065); globe.quaternion.premultiply(qa); }
      }
    }
    stars.rotation.y += dt * 0.004;

    // camera: zoom + sideways shift when a panel is open
    zoom += (zoomT - zoom) * (1 - Math.exp(-dt * 5));
    camera.position.set(0, 0, baseDist * zoom);
    const pw = Math.min(500, W);
    const shiftT = mobile ? 0 : state.panel === 'index' ? pw / 2 : state.panel ? -pw / 2 : 0;
    shift += (shiftT - shift) * (1 - Math.exp(-dt * 5));
    camera.setViewOffset(W, H, -shift, 0, W, H);
    camera.updateProjectionMatrix();
    globe.updateMatrixWorld();

    // light pools under the projects
    const gk = 1 - Math.exp(-dt * 6);
    for (const p of PROJECTS) {
      let g = 0.55;
      if (state.filter !== 'all' && p.cat !== state.filter) g = 0.06;
      if (state.hover === p || state.hl === p || state.open === p) g = 2.4;
      g *= clamp01((intro - 0.6 - p.i * 0.008) / 0.16);
      p.glow += (g - p.glow) * gk;
      glowVals[p.i] = p.glow;
    }

    place(intro);
    placeCard();
    renderer.render(scene, camera);
  }
  renderer.setAnimationLoop(frameLoop);

  if (location.hash) setTimeout(route, reduce ? 0 : 1200);
  window.__mc = { state, PROJECTS };
}

main();
