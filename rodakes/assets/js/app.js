/* =====================================================================
   RODAKES — interaksi: air WebGL, suara & riak klik, reveal, musik
   Copyright © 2026 RODAKES · mitafbr. All Rights Reserved.
   ===================================================================== */
'use strict';
function startWater(cv, opt) {
  opt = opt || {};
  const gl = cv.getContext('webgl', { premultipliedAlpha: false, antialias: false, alpha: false });
  if (!gl) return null;
  const VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  const FS = `precision highp float;
uniform vec2 R; uniform float T; uniform vec4 RP[8]; uniform float S; uniform float OY; uniform float PH; uniform vec3 CD; uniform vec3 CM; uniform vec3 CS; uniform float CK; uniform float CZ;
#define TAU 6.28318530718
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*vn(p);p=p*2.03+17.1;a*=.5;}return v;}
vec2 hh2(vec2 p){p=vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3)));return fract(sin(p)*43758.5453);}
float net(vec2 p,float t){vec2 i=floor(p),f=fract(p);float d1=8.,d2=8.;
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(float(x),float(y));vec2 o=hh2(i+g);o=.5+.42*sin(t*.55+6.2831*o);vec2 r=g+o-f;float d=dot(r,r);
    if(d<d1){d2=d1;d1=d;}else if(d<d2){d2=d;}}
  float e=sqrt(d2)-sqrt(d1);return pow(1.-smoothstep(0.,.075,e),2.6)+.28*pow(1.-smoothstep(0.,.3,e),2.);}
float caus(vec2 uv,float t){
  vec2 p=mod(uv*TAU,TAU)-250.;vec2 i=p;float c=1.;float inten=.005;
  for(int n=0;n<5;n++){float tt=t*(1.-(3.5/float(n+1)));i=p+vec2(cos(tt-i.x)+sin(tt+i.y),sin(tt-i.y)+cos(tt+i.x));
    c+=1./length(vec2(p.x/(sin(i.x+tt)/inten),p.y/(cos(i.y+tt)/inten)));}
  c/=5.;c=1.17-pow(c,1.4);return pow(abs(c),8.);}
void main(){
  vec2 fc=gl_FragCoord.xy; fc.y=R.y-fc.y; // piksel, y ke bawah
  vec2 px=vec2(fc.x,fc.y+OY)/S;            // koordinat halaman (px CSS)
  float t=T;
  // riak klik: geser uv + cincin terang
  vec2 off=vec2(0.); float ring=0.;
  for(int k=0;k<8;k++){vec4 r=RP[k]; if(r.z<0.)continue; float age=t-r.z; if(age<0.||age>3.5)continue;
    vec2 d=px-r.xy; float L=length(d)+1e-3; float front=age*240.; float w=L-front;
    float env=exp(-w*w/(2.*700.))*exp(-age*1.2)*r.w;
    float s=sin(w*.1)*env; off+=d/L*s*8.; ring+=max(0.,s)*env;}
  vec2 q=(px+off)/260.;
  vec2 P=(px+off)/vec2(86.,60.)/CZ;
  vec2 W=vec2(fbm(P*.3+t*.05),fbm(P*.3-t*.045+9.))-.5;
  vec2 P2=P+W*1.5;
  float n1=net(P2,t*.8), n2=net(P2+vec2(.014,.008),t*.8), n3=net(P2-vec2(.012,.01),t*.8);
  float f1=net(P2*1.8+3.7+W*.7,t);
  float mod1=smoothstep(.35,.75,fbm(P*.22+vec2(t*.025,t*.01)));
  vec3 cs=(vec3(n1,n2,n3)*.8+vec3(f1)*.16)*(.22+.95*mod1)*CK;
  float shal=fbm(px/900.+3.)*.65+PH*.35;
  vec3 col=mix(CD,CM,smoothstep(.25,.75,fbm(px/650.+t*.008)));
  col=mix(col,CS,smoothstep(.45,.92,shal)*.6);
  col*=.9+.2*fbm(px/520.-3.);
  float blot=smoothstep(.5,.8,fbm(px/260.+vec2(t*.01,0.)));
  col*=1.-blot*.26;
  float grain=vn(px*.55)*.6+h21(floor(px*1.3))*.4;
  col+=(grain-.5)*.045;
  col+=cs*vec3(.9,1.,.97);
  col+=vec3(.92,1.,1.)*ring*.28;
  float sheen=smoothstep(.56,.82,fbm(q*1.4+vec2(t*.05,-t*.03)));
  col=mix(col,vec3(.96,1.,1.),sheen*.16);
  float spec=pow(max(0.,fbm(q*4.+t*.09)-.62),3.)*1.2;
  col+=spec*.14;
  gl_FragColor=vec4(clamp(col,0.,1.),1.);
}`;
  const sh = (ty, src) => { const s = gl.createShader(ty); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.error(gl.getShaderInfoLog(s)); return null; } return s; };
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
  gl.useProgram(pr);
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = (n) => gl.getUniformLocation(pr, n);
  const uR = U('R'), uT = U('T'), uRP = U('RP'), uS = U('S'), uOY = U('OY'), uPH = U('PH'), uCD = U('CD'), uCM = U('CM'), uCS = U('CS'), uCK = U('CK'), uCZ = U('CZ');
  const th = opt.theme || {}; const CDv = th.deep || [.26, .70, .73], CMv = th.mid || [.42, .80, .79], CSv = th.sand || [.80, .84, .76];
  const rp = new Float32Array(32).fill(-1); let ri = 0;
  const scale = opt.scale || 0.6; const t0 = performance.now(); let raf = 0, last = 0, alive = true;
  const fit = () => { const r = cv.getBoundingClientRect(); const w = Math.max(1, Math.round(r.width * scale)), h = Math.max(1, Math.round(r.height * scale)); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } return r; };
  const frame = (now) => {
    if (!alive) return; raf = requestAnimationFrame(frame);
    if (now - last < (opt.fpsMs || 33)) return; last = now;
    if (!cv.isConnected) { alive = false; return; }
    fit(); gl.viewport(0, 0, cv.width, cv.height);
    gl.uniform2f(uR, cv.width, cv.height); gl.uniform1f(uT, (now - t0) / 1000); gl.uniform1f(uS, scale); gl.uniform1f(uOY, opt.offset ? opt.offset() * scale : 0); gl.uniform1f(uPH, th.phase || 0); gl.uniform3fv(uCD, CDv); gl.uniform3fv(uCM, CMv); gl.uniform3fv(uCS, CSv); gl.uniform1f(uCK, th.caus || .9); gl.uniform1f(uCZ, th.zoom || 1);
    gl.uniform4fv(uRP, rp); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };
  raf = requestAnimationFrame(frame);
  return {
    ripple(x, y, amp) { const k = (ri++ % 8) * 4; rp[k] = x; rp[k + 1] = y; rp[k + 2] = (performance.now() - t0) / 1000; rp[k + 3] = amp == null ? 1 : amp; },
    stop() { alive = false; cancelAnimationFrame(raf); }
  };
}


/* ================== tema air per halaman ================== */
const THEMES = {
  turquoise: { deep: [.26, .70, .73], mid: [.42, .80, .79], sand: [.80, .84, .76], caus: .9, zoom: 1, phase: 0 },
  dawn: { deep: [.46, .60, .76], mid: [.66, .76, .86], sand: [.94, .83, .86], caus: .85, zoom: 1.1, phase: .2 },
  aqua: { deep: [.22, .66, .76], mid: [.46, .82, .86], sand: [.88, .88, .80], caus: .85, zoom: .95, phase: .1 },
  lagoon: { deep: [.18, .62, .64], mid: [.40, .78, .74], sand: [.82, .86, .74], caus: .9, zoom: 1.05, phase: .3 },
  emerald: { deep: [.15, .55, .50], mid: [.36, .72, .62], sand: [.78, .83, .66], caus: .85, zoom: 1.15, phase: .25 },
  ocean: { deep: [.13, .42, .62], mid: [.30, .60, .78], sand: [.70, .80, .88], caus: .75, zoom: 1.25, phase: 0 },
  jade: { deep: [.13, .50, .46], mid: [.33, .68, .60], sand: [.80, .85, .72], caus: .8, zoom: 1.2, phase: .1 },
  golden: { deep: [.24, .54, .62], mid: [.52, .72, .72], sand: [.96, .86, .64], caus: .85, zoom: 1.1, phase: .45 }
};

(function () {
  const app = document.getElementById('app');
  const cv = document.getElementById('rdkWater');
  let water = null;
  if (cv) {
    const h = app.getBoundingClientRect().height;
    try { water = startWater(cv, { scale: window.innerWidth > 1600 ? 0.6 : 0.75, fpsMs: 30, offset: () => -app.getBoundingClientRect().top, theme: THEMES[document.body.dataset.theme] || THEMES.turquoise }); } catch (e) { water = null; }
    let lt = 0;
    app.addEventListener('pointermove', (e) => {
      if (!water) return; const n = performance.now(); if (n - lt < 160) return; lt = n;
      const r = app.getBoundingClientRect(); water.ripple(e.clientX - r.left, e.clientY - r.top, .32);
    });
  }

  /* ================== suara klik ================== */
  let ctx = null, out = null;
  let sfxOn = true; try { sfxOn = localStorage.getItem('rdk-sfx') !== '0'; } catch (e) {}
  const sfxBtn = document.querySelector('[data-sfx]');
  const syncSfx = () => { if (sfxBtn) { sfxBtn.setAttribute('aria-pressed', sfxOn ? 'true' : 'false'); sfxBtn.querySelector('span').textContent = sfxOn ? 'Suara' : 'Suara mati'; } };
  syncSfx();
  if (sfxBtn) sfxBtn.addEventListener('click', () => { sfxOn = !sfxOn; try { localStorage.setItem('rdk-sfx', sfxOn ? '1' : '0'); } catch (e) {} syncSfx(); });
  const ac = () => {
    try {
      if (!ctx) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return null; ctx = new A(); out = ctx.createGain(); out.gain.value = .55; out.connect(ctx.destination); }
      if (ctx.state === 'suspended') ctx.resume(); return ctx;
    } catch (e) { return null; }
  };
  const drop = () => {
    const c = ac(); if (!c) return; const t = c.currentTime;
    [[0, 1], [.075, 1.6], [.16, 2.2]].forEach(([d, m], i) => { const o = c.createOscillator(), g = c.createGain(); o.type = 'sine'; const f = 620 * m * (.9 + Math.random() * .2);
      o.frequency.setValueAtTime(f, t + d); o.frequency.exponentialRampToValueAtTime(f * .32, t + d + .13);
      g.gain.setValueAtTime(.0001, t + d); g.gain.exponentialRampToValueAtTime([.16, .07, .035][i], t + d + .005); g.gain.exponentialRampToValueAtTime(.0001, t + d + .28);
      o.connect(g); g.connect(out); o.start(t + d); o.stop(t + d + .32); });
  };
  const chime = () => {
    const c = ac(); if (!c) return; const t = c.currentTime;
    const notes = [587.33, 659.25, 739.99, 880, 987.77, 1174.66]; const f = notes[Math.floor(Math.random() * notes.length)];
    [[1, .12, 'sine'], [2.01, .035, 'sine'], [3, .015, 'triangle']].forEach(([m, a, ty]) => { const o = c.createOscillator(), g = c.createGain(); o.type = ty; o.frequency.value = f * m;
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(a, t + .006); g.gain.exponentialRampToValueAtTime(.0001, t + .9);
      o.connect(g); g.connect(out); o.start(t); o.stop(t + .95); });
    drop();
  };

  /* ================== efek klik: riak, percikan, kelopak, gelembung ================== */
  const layer = document.querySelector('.fx-layer');
  app.addEventListener('pointerdown', (e) => {
    const tg = e.target.closest('button,a,input,select,textarea,label,[role=button]');
    if (sfxOn && !(tg && tg.matches('[data-sfx]'))) { tg ? chime() : drop(); }
    if (!layer) return;
    const r = app.getBoundingClientRect(); const x = e.clientX - r.left, y = e.clientY - r.top;
    const fx = document.createElement('span'); fx.className = 'fx'; fx.style.left = x + 'px'; fx.style.top = y + 'px';
    let h = '<i class="fr"></i><i class="fr r2"></i><i class="fr r3"></i>';
    for (let i = 0; i < 6; i++) h += '<i class="fd" style="--a:' + (i * 60) + 'deg"></i>';
    for (let i = 0; i < 4; i++) h += '<i class="fb" style="--bx:' + (Math.random() * 36 - 18) + 'px;animation-delay:' + (i * .12) + 's;width:' + (6 + Math.random() * 7) + 'px;height:' + (6 + Math.random() * 7) + 'px"></i>';
    if (tg) for (let i = 0; i < 5; i++) h += '<i class="fp" style="--a:' + (i * 72 + Math.random() * 30) + 'deg"></i>';
    fx.innerHTML = h; layer.appendChild(fx); setTimeout(() => fx.remove(), 1800);
    if (water) water.ripple(x, y, 1.2);
  });

  /* ================== muncul saat di-scroll ================== */
  const rv = Array.from(document.querySelectorAll('[data-rv]'));
  if (rv.length) {
    if (!('IntersectionObserver' in window)) rv.forEach((el) => el.classList.add('rv-on'));
    else {
      const io = new IntersectionObserver((ents) => ents.forEach((en) => {
        if (!en.isIntersecting) return; const el = en.target;
        const idx = el.parentElement ? Array.from(el.parentElement.children).indexOf(el) : 0;
        el.style.transitionDelay = Math.min(idx, 6) * .08 + 's'; el.classList.add('rv-on'); io.unobserve(el);
        setTimeout(() => { el.removeAttribute('data-rv'); el.classList.remove('rv-on'); el.style.transitionDelay = ''; }, 1600);
      }), { threshold: .12, rootMargin: '0px 0px -6% 0px' });
      rv.forEach((el) => io.observe(el));
    }
  }

  /* ================== bunga utama: klik = mekar lagi ================== */
  document.querySelectorAll('[data-bloom]').forEach((el) => el.addEventListener('click', () => {
    const b = el.querySelector('.rl-bl'); if (!b) return;
    const a = b.classList.contains('bloom-a'); b.classList.remove('bloom-a', 'bloom-b'); void b.offsetWidth; b.classList.add(a ? 'bloom-b' : 'bloom-a');
  }));

  /* ================== bintang penilaian ================== */
  document.querySelectorAll('.stars').forEach((s) => {
    const labels = Array.from(s.querySelectorAll('label'));
    const paint = () => { let v = 0; labels.forEach((l, i) => { if (l.querySelector('input').checked) v = i + 1; }); labels.forEach((l, i) => l.classList.toggle('on', i < v)); };
    labels.forEach((l) => l.addEventListener('change', paint)); paint();
  });

  /* ================== nama berkas pada kotak unggah ================== */
  document.querySelectorAll('.drop input[type=file]').forEach((inp) => inp.addEventListener('change', () => {
    const d = inp.closest('.drop'); const b = d.querySelector('b');
    if (inp.files && inp.files.length) { d.classList.add('ok'); if (b) b.textContent = inp.files.length > 1 ? inp.files.length + ' berkas dipilih ✓' : inp.files[0].name + ' ✓';
      const f = inp.files[0]; if (f.type && f.type.startsWith('image/')) { const r = new FileReader(); r.onload = () => { d.style.backgroundImage = 'url(' + r.result + ')'; d.classList.add('has-prev'); }; r.readAsDataURL(f); } }
  }));

  /* ================== modal ================== */
  document.addEventListener('click', (e) => {
    const op = e.target.closest('[data-open]'); if (op) { const m = document.getElementById(op.dataset.open); if (m) { m.classList.add('open'); e.preventDefault(); } }
    const cl = e.target.closest('[data-close]'); if (cl) { const m = cl.closest('.modal'); if (m) m.classList.remove('open'); }
    if (e.target.classList && e.target.classList.contains('modal')) e.target.classList.remove('open');
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') document.querySelectorAll('.modal.open').forEach((m) => m.classList.remove('open')); });

  /* ================== salin teks ================== */
  document.querySelectorAll('[data-copy]').forEach((b) => b.addEventListener('click', () => {
    try { navigator.clipboard.writeText(b.dataset.copy); } catch (e) {}
    const t = b.textContent; b.textContent = 'Tersalin ✓'; setTimeout(() => (b.textContent = t), 1600);
  }));

  /* ================== tampil/sembunyi kode ================== */
  document.querySelectorAll('[data-reveal-code]').forEach((b) => b.addEventListener('click', () => {
    const el = document.getElementById(b.dataset.revealCode); if (!el) return;
    const hidden = el.dataset.hidden !== '0';
    el.textContent = hidden ? el.dataset.code : '••• •••'; el.dataset.hidden = hidden ? '0' : '1';
    b.textContent = hidden ? 'Sembunyikan kode' : 'Tampilkan kode';
  }));

  /* ================== kalkulator biaya ajukan ================== */
  const form = document.getElementById('ajukanForm');
  if (form) {
    const d = JSON.parse(form.dataset.calc);
    const rp = (n) => 'Rp' + Math.round(n).toLocaleString('id-ID');
    const calc = () => {
      const hari = Math.max(1, Math.min(14, parseInt(form.hari.value || '1', 10)));
      const sewa = d.tarif * hari; const sub = sewa * (d.prio === 'A' ? 1 : d.prio === 'B' ? .5 : 0);
      const antar = form.cara.value === 'antar'; const z = antar ? parseInt(form.zona.value || '1', 10) : 0;
      const trips = antar ? (form.jemput.checked ? 2 : 1) : 0; const ong = antar ? d.ongkir[z - 1] * trips : 0;
      const kit = d.kit && form.kit && form.kit.value === 'mitra' ? d.hargaKit : 0;
      const total = sewa - sub + d.deposit + d.layanan + ong + kit;
      const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
      set('cSewa', rp(sewa)); set('cSub', '−' + rp(sub)); set('cOng', rp(ong)); set('cKit', rp(kit)); set('cTotal', rp(total) + ' + kode unik');
      set('cHari', hari + ' hari'); document.querySelectorAll('[data-antar]').forEach((el) => (el.style.display = antar ? '' : 'none'));
      document.querySelectorAll('[data-cod]').forEach((el) => (el.style.display = antar ? 'none' : ''));
      const sl = document.getElementById('subRow'); if (sl) sl.style.display = sub > 0 ? '' : 'none';
    };
    form.addEventListener('input', calc); form.addEventListener('change', calc); calc();
    form.querySelectorAll('[data-step]').forEach((b) => b.addEventListener('click', () => { form.hari.value = Math.max(1, Math.min(14, parseInt(form.hari.value, 10) + parseInt(b.dataset.step, 10))); calc(); }));
  }

  /* ================== lagu "Riak Teratai" (beranda) ================== */
  const mBtn = document.querySelector('[data-music]');
  if (mBtn) {
    let eng = null;
    const start = () => {
      const A = window.AudioContext || window.webkitAudioContext; if (!A || eng) return;
      const c = new A(); const master = c.createGain(); master.gain.value = 0; master.connect(c.destination); master.gain.linearRampToValueAtTime(.34, c.currentTime + 2.5);
      const len = Math.floor(c.sampleRate * 3.2); const ir = c.createBuffer(2, len, c.sampleRate);
      for (let ch = 0; ch < 2; ch++) { const dd = ir.getChannelData(ch); for (let i = 0; i < len; i++) dd[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.8); }
      const rev = c.createConvolver(); rev.buffer = ir; const wet = c.createGain(); wet.gain.value = .5; rev.connect(wet); wet.connect(master);
      const dry = c.createGain(); dry.gain.value = .75; dry.connect(master);
      const tone = c.createBiquadFilter(); tone.type = 'lowpass'; tone.frequency.value = 2400; tone.connect(dry); tone.connect(rev);
      const padBus = c.createBiquadFilter(); padBus.type = 'lowpass'; padBus.frequency.value = 900; padBus.connect(dry); padBus.connect(rev);
      const F = { G2: 98, A2: 110, B2: 123.47, D3: 146.83, E3: 164.81, 'F#3': 185, A3: 220, B3: 246.94, 'C#4': 277.18, D4: 293.66, 'F#4': 369.99, A4: 440, B4: 493.88, D5: 587.33, E5: 659.25, 'F#5': 739.99, A5: 880, B5: 987.77 };
      const mel = ['A4', null, 'D5', 'E5', 'F#5', null, 'E5', 'D5', 'B4', null, 'A4', 'B4', 'D5', null, null, null, 'F#5', null, 'A5', 'F#5', 'E5', null, 'D5', 'E5', 'F#5', null, 'E5', 'D5', 'B4', 'D5', null, null, 'A5', null, 'B5', 'A5', 'F#5', null, 'E5', 'F#5', 'D5', null, 'B4', 'D5', 'E5', null, null, null, 'D5', 'E5', 'F#5', null, 'E5', 'D5', 'B4', null, 'A4', null, 'B4', 'D5', 'D5', null, null, null];
      const chords = [['D3', 'A3', 'F#4'], ['B2', 'F#3', 'D4'], ['G2', 'D3', 'B3'], ['A2', 'E3', 'C#4']];
      const bell = (t, f, v) => { const g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + 3); g.connect(tone);
        [[1, 1, 'sine'], [2.005, .22, 'sine'], [3.01, .08, 'sine'], [.5, .12, 'triangle']].forEach(([m, a, ty]) => { const o = c.createOscillator(); o.type = ty; o.frequency.value = f * m; const og = c.createGain(); og.gain.value = a; o.connect(og); og.connect(g); o.start(t); o.stop(t + 3.1); }); };
      const pad = (t, notes, dur) => notes.forEach((n) => [0, 4].forEach((det) => { const o = c.createOscillator(); o.type = det ? 'triangle' : 'sine'; o.frequency.value = F[n]; o.detune.value = det; const g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(det ? .018 : .04, t + 1.4); g.gain.linearRampToValueAtTime(0, t + dur); o.connect(g); g.connect(padBus); o.start(t); o.stop(t + dur + .1); }));
      const bass = (t, n, dur) => { const o = c.createOscillator(); o.type = 'sine'; o.frequency.value = F[n] / 2; const g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.09, t + .05); g.gain.exponentialRampToValueAtTime(.001, t + dur); o.connect(g); g.connect(dry); o.start(t); o.stop(t + dur); };
      const dr = (t) => { const o = c.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(1500 + Math.random() * 500, t); o.frequency.exponentialRampToValueAtTime(380, t + .09); const g = c.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(.05, t + .005); g.gain.exponentialRampToValueAtTime(.0001, t + .22); o.connect(g); g.connect(rev); g.connect(dry); o.start(t); o.stop(t + .25); };
      const beat = 60 / 72 / 2; let step = 0, next = c.currentTime + .2;
      const sched = () => { while (next < c.currentTime + .35) { const n = mel[step]; if (n) bell(next, F[n], step % 16 === 0 ? .16 : .12);
        if (step % 8 === 0) { const ch = chords[(step / 8) % 4]; pad(next, ch, beat * 8 + 1.2); bass(next, ch[0], beat * 7); }
        if (step % 4 === 2 && Math.random() < .5) dr(next + beat * .5); next += beat; step = (step + 1) % mel.length; } };
      sched(); eng = { c, master, timer: setInterval(sched, 90) };
    };
    const stop = () => { if (!eng) return; const e = eng; eng = null; clearInterval(e.timer); try { e.master.gain.linearRampToValueAtTime(0, e.c.currentTime + .8); } catch (x) {} setTimeout(() => { try { e.c.close(); } catch (x) {} }, 900); };
    mBtn.addEventListener('click', () => { if (eng) { stop(); mBtn.classList.remove('on'); mBtn.setAttribute('aria-pressed', 'false'); } else { start(); mBtn.classList.add('on'); mBtn.setAttribute('aria-pressed', 'true'); } });
  }

  /* ================== menu ponsel ================== */
  const mb = document.querySelector('[data-menu]');
  if (mb) mb.addEventListener('click', () => { const n = document.getElementById(mb.dataset.menu); if (n) { n.classList.toggle('open'); mb.setAttribute('aria-expanded', n.classList.contains('open') ? 'true' : 'false'); } });

  /* ================== katalog: saring tanpa muat ulang ================== */
  const filt = document.querySelector('[data-filter]');
  if (filt) {
    const cards = Array.from(document.querySelectorAll('[data-cat]'));
    const q = document.querySelector('[data-search]');
    let cat = 'Semua';
    const apply = () => { const s = (q ? q.value : '').toLowerCase(); let n = 0;
      cards.forEach((c) => { const ok = (cat === 'Semua' || c.dataset.cat === cat) && (!s || c.dataset.name.includes(s)); c.style.display = ok ? '' : 'none'; if (ok) n++; });
      const em = document.getElementById('emptyCat'); if (em) em.style.display = n ? 'none' : ''; };
    filt.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => { cat = b.dataset.v; filt.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b)); apply(); }));
    if (q) q.addEventListener('input', apply);
  }
})();
