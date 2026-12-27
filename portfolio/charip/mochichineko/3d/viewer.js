// もちちねこの3Dプレビュー。「3Dで見る」を押したときに、モデルの .bin（gzip）と Three.js を読みこむ。
// .bin の形式は .github/scripts/make_mochichi_pack.py の冒頭を見る。ここで元の .glb の形に戻して GLTFLoader に渡す。
(function () {
  const LIB = '../../aitsu/3d/lib/';
  const stage = document.getElementById('stage'), start = document.getElementById('start');
  const ui = document.getElementById('ui'), msg = document.getElementById('msg');
  const animBox = document.getElementById('anim'), catBox = document.getElementById('cats');
  const CATS = { mochichineko: 'シロ', mikeneko: 'ミケ', kuroneko: 'クロ' };
  const LABEL = {
    Idle: 'すわる', Walk: 'あるく', Stand: 'たつ', Flop: 'ごろん', Meow: 'ニャー', Curious: 'きょろきょろ', Wait: 'まつ',
    Sorry: 'ごめん', No: 'いやいや', ToMochi: 'もちになる', MochiIdle: 'もち', MochiSquish: 'ぷにっ', ToCat: 'ねこにもどる',
    StandUp: 'たちあがる', BipedIdle: '2本足', Cheer: 'ばんざい', SitDown: 'すわりこむ', LeapOut: 'とびだす', LeapHold: 'ジャンプ',
    LeapHoldL: 'ジャンプ左', LeapHoldR: 'ジャンプ右', LeapLand: 'ちゃくち', BipedWalk: '2本足であるく', BipedRun: '2本足ではしる',
    Okay: 'オッケー', KasaHold: 'かさ', KasaSpin: 'かさくるくる', NasuDance: 'なすダンス', BonCheer: 'ぼんぼり', HipSway: 'おしりふりふり',
    HipDance: 'おしりダンス', LookBack: 'ふりむく', Run: 'はしる', ManekiR: 'まねき右', ManekiL: 'まねき左', ManekiW: 'まねき両手'
  };
  let cat = 'mochichineko', started = false, three = null;
  function glOk() { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl') || c.getContext('experimental-webgl')); } catch (_) { return false; } }
  function load(src) { return new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => rej(new Error(src)); document.head.appendChild(s); }); }

  // .bin を元の .glb（ArrayBuffer）に戻す
  async function unpack(url) {
    const r = await fetch(url);
    if (!r.ok) throw new Error('fetch');
    const raw = new Uint8Array(await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
    const jl = new DataView(raw.buffer).getUint32(0, true);
    const g = JSON.parse(new TextDecoder().decode(raw.subarray(4, 4 + jl)));
    const D = raw.subarray(4 + jl), pk = g.pk;
    delete g.pk;
    const parts = [];
    let off = 0;
    g.bufferViews.forEach((bv, i) => {
      const p = pk[i], out = new Uint8Array(p.n);
      if (p.e === 'r') out.set(D.subarray(p.o, p.o + p.n));
      else if (p.e === 'f') { const n = p.c; for (let b = 0; b < 4; b++) { const s = p.o + b * n; for (let j = 0; j < n; j++) out[j * 4 + b] = D[s + j]; } }
      else if (p.e === 'i') {
        const n = p.c, o32 = new Uint32Array(out.buffer); let prev = 0;
        for (let j = 0; j < n; j++) {
          const z = (D[p.o + j] | D[p.o + n + j] << 8 | D[p.o + 2 * n + j] << 16 | D[p.o + 3 * n + j] << 24) >>> 0;
          prev += (z & 1) ? -((z + 1) / 2) : z / 2; o32[j] = prev;
        }
      } else if (p.e === 'q') {
        const n = p.c, k = p.k, f = new Float32Array(out.buffer);
        for (let c = 0; c < k; c++) {
          let q = 0; const lo = p.lo[c], st = p.st[c], s = p.o + c * 2 * n;
          for (let j = 0; j < n; j++) { q = (q + (D[s + j] | D[s + n + j] << 8)) & 0xFFFF; f[j * k + c] = lo + st * q; }
        }
      }
      bv.byteOffset = off; delete bv.byteStride;
      parts.push(out); off += (p.n + 3) & ~3;
    });
    g.buffers = [{ byteLength: off }];
    const js = new TextEncoder().encode(JSON.stringify(g)), jp = (js.length + 3) & ~3;
    const glb = new Uint8Array(28 + jp + off), dv = new DataView(glb.buffer);
    dv.setUint32(0, 0x46546C67, true); dv.setUint32(4, 2, true); dv.setUint32(8, glb.length, true);
    dv.setUint32(12, jp, true); dv.setUint32(16, 0x4E4F534A, true);
    glb.set(js, 20); glb.fill(0x20, 20 + js.length, 20 + jp);
    dv.setUint32(20 + jp, off, true); dv.setUint32(24 + jp, 0x004E4942, true);
    let o = 28 + jp; for (const x of parts) { glb.set(x, o); o += (x.length + 3) & ~3; }
    return glb.buffer;
  }

  async function begin() {
    if (started) return; started = true; start.disabled = true; start.textContent = '読みこみ中…';
    if (!glOk() || typeof DecompressionStream === 'undefined') {
      msg.textContent = 'この端末では3D表示を使えません（WebGL と、iOS 16.4 以降が必要です）。'; start.hidden = true; return;
    }
    try {
      await load(LIB + 'three.min.js'); await load(LIB + 'GLTFLoader.js'); await load(LIB + 'OrbitControls.js');
      init(); await show(cat);
      start.hidden = true; ui.hidden = false; stage.classList.add('on');
    } catch (e) {
      started = false; start.disabled = false; start.textContent = '3Dで見る';
      msg.textContent = '読みこめませんでした。通信を確かめて、もう一度おしてください。';
    }
  }

  function init() {
    const W = () => stage.clientWidth, H = () => stage.clientHeight;
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1)); renderer.setSize(W(), H());
    renderer.outputEncoding = THREE.sRGBEncoding;
    stage.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    scene.add(new THREE.HemisphereLight(0xffffff, 0xe8d8c0, 1.0));
    const dl = new THREE.DirectionalLight(0xffffff, 1.1); dl.position.set(-.5, 1, .8); scene.add(dl);
    const camera = new THREE.PerspectiveCamera(30, W() / H(), 0.01, 100);
    const controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true; controls.enablePan = false; controls.autoRotate = true; controls.autoRotateSpeed = 2;
    three = { renderer, scene, camera, controls, clock: new THREE.Clock(), model: null, mixer: null, actions: {}, cur: null };
    const spin = ui.querySelector('[data-spin]');
    spin.onclick = () => { controls.autoRotate = !controls.autoRotate; spin.setAttribute('aria-pressed', controls.autoRotate); };
    let vis = true; new IntersectionObserver(es => { vis = es[0].isIntersecting; }).observe(stage);
    new ResizeObserver(() => { renderer.setSize(W(), H()); camera.aspect = W() / H(); camera.updateProjectionMatrix(); }).observe(stage);
    renderer.setAnimationLoop(() => {
      const dt = Math.min(.05, three.clock.getDelta()); if (!vis) return;
      if (three.mixer) three.mixer.update(dt); controls.update(); renderer.render(scene, camera);
    });
    window.__m3d = three; three.play = play;
  }

  async function show(name) {
    const buf = await unpack(name + '.bin?v=1');
    const gltf = await new Promise((res, rej) => new THREE.GLTFLoader().parse(buf, '', res, rej));
    if (three.model) three.scene.remove(three.model);
    three.model = gltf.scene; three.scene.add(gltf.scene);
    three.mixer = new THREE.AnimationMixer(gltf.scene); three.actions = {}; three.cur = null;
    for (const c of gltf.animations) three.actions[c.name] = three.mixer.clipAction(c);
    if (!animBox.children.length) {
      for (const n of Object.keys(three.actions)) {
        const b = document.createElement('button'); b.type = 'button'; b.className = 'm3-btn'; b.dataset.anim = n; b.textContent = LABEL[n] || n;
        b.onclick = () => play(n); animBox.appendChild(b);
      }
    }
    const box = new THREE.Box3().setFromObject(gltf.scene), s = box.getSize(new THREE.Vector3()), c = box.getCenter(new THREE.Vector3());
    const r = Math.max(s.x, s.y, s.z) || 1;
    three.controls.target.copy(c);
    if (!three.fitted) {
      three.camera.position.set(c.x, c.y + r * .4, c.z + r * 2.0); three.camera.near = r / 100; three.camera.far = r * 50; three.camera.updateProjectionMatrix();
      three.controls.minDistance = r * 1.2; three.controls.maxDistance = r * 6; three.fitted = true;
    }
    three.controls.update();
    play(Object.keys(three.actions).includes('Idle') ? 'Idle' : Object.keys(three.actions)[0]);
  }

  function play(n) {
    const a = three.actions[n]; if (!a) return;
    const p = three.cur && three.actions[three.cur]; if (p && p !== a) p.fadeOut(.25);
    a.reset().fadeIn(.25).play(); three.cur = n;
    for (const b of animBox.children) b.setAttribute('aria-pressed', b.dataset.anim === n);
  }

  for (const k of Object.keys(CATS)) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'm3-btn'; b.dataset.cat = k; b.textContent = CATS[k];
    b.setAttribute('aria-pressed', k === cat);
    b.onclick = async () => {
      cat = k; for (const x of catBox.children) x.setAttribute('aria-pressed', x.dataset.cat === k);
      if (!three) return; msg.textContent = '読みこみ中…';
      try { await show(k); msg.textContent = ''; } catch (_) { msg.textContent = '読みこめませんでした。'; }
    };
    catBox.appendChild(b);
  }
  start.onclick = begin;
})();
