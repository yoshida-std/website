// あいつの3Dプレビュー。「3Dで見る」を押したときに、Three.js と GLTFLoader などを読みこむ（ページを軽くするため）
(function(){
  const box=document.getElementById('viewer'),BASE=(document.getElementById('viewer').dataset.base||''),MODEL=(document.getElementById('viewer').dataset.model||'aitsu.glb'),btn=document.getElementById('v3dStart'),stage=document.getElementById('v3dStage');
  const ui=document.getElementById('v3dUi'),msg=document.getElementById('v3dMsg');
  let started=false;
  function glOk(){try{const c=document.createElement('canvas');return !!(c.getContext('webgl')||c.getContext('experimental-webgl'));}catch(_){return false;}}
  function load(src){return new Promise((res,rej)=>{const s=document.createElement('script');s.src=src;s.onload=res;s.onerror=()=>rej(new Error(src));document.head.appendChild(s);});}
  async function start(){
    if(started)return;started=true;btn.disabled=true;btn.textContent='読みこみ中…';
    if(!glOk()){msg.textContent='この端末では3D表示を使えません。ダウンロードしたモデルは、ほかのアプリで見られます。';btn.hidden=true;return;}
    try{
      await load(BASE+'lib/three.min.js');await load(BASE+'lib/GLTFLoader.js');await load(BASE+'lib/OrbitControls.js');await load(BASE+'aitsu-face.js');
      init();
    }catch(e){started=false;btn.disabled=false;btn.textContent='3Dで見る';msg.textContent='読みこめませんでした。通信を確かめて、もう一度おしてください。';}
  }
  function init(){
    const W=()=>stage.clientWidth,H=()=>stage.clientHeight;
    const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});
    renderer.setPixelRatio(Math.min(2,devicePixelRatio||1));renderer.setSize(W(),H());
    stage.appendChild(renderer.domElement);
    const scene=new THREE.Scene();
    scene.add(new THREE.AmbientLight(0xffffff,.75));const dl=new THREE.DirectionalLight(0xffffff,.7);dl.position.set(-40,90,70);scene.add(dl);
    const camera=new THREE.PerspectiveCamera(30,W()/H(),1,1000);camera.position.set(0,70,140);
    const controls=new THREE.OrbitControls(camera,renderer.domElement);
    controls.target.set(0,28,0);controls.enableDamping=true;controls.enablePan=false;controls.minDistance=70;controls.maxDistance=260;controls.autoRotate=true;controls.autoRotateSpeed=2;
    controls.update();
    let mixer=null,actions={},cur=null,model=null,eyes=null,hurt=null,face='n';
    const clock=new THREE.Clock();
    new THREE.GLTFLoader().load(MODEL+'?v=3',(g)=>{
      model=g.scene;scene.add(model);
      mixer=new THREE.AnimationMixer(model);
      for(const c of g.animations)actions[c.name]=mixer.clipAction(c);
      eyes=[model.getObjectByName('eyeL'),model.getObjectByName('eyeR')];
      play('idle');
      btn.hidden=true;ui.hidden=false;stage.classList.add('on');
    },undefined,()=>{msg.textContent='モデルを読みこめませんでした。';btn.disabled=false;btn.textContent='もういちど';started=false;});
    function play(n){if(cur===n||!actions[n])return;const a=actions[n];if(cur&&actions[cur])actions[cur].fadeOut(.2);a.reset().fadeIn(.2).play();cur=n;
      for(const b of ui.querySelectorAll('[data-pose]'))b.setAttribute('aria-pressed',b.dataset.pose===n);}
    function setFace(f){
      if(!eyes||face===f)return;face=f;
      if(f==='n'){eyes.forEach((e,i)=>{e.material.map=eyes._n[i];e.material.needsUpdate=true;});}
      else{
        if(!eyes._n)eyes._n=eyes.map(e=>e.material.map);
        if(!hurt){const L=new THREE.TextureLoader();hurt=['eye-hurt-left.png','eye-hurt-right.png'].map(u=>{const t=L.load(u);t.flipY=false;t.encoding=eyes._n[0].encoding;return t;});}
        eyes.forEach((e,i)=>{e.material.map=hurt[i];e.material.needsUpdate=true;});
      }
      for(const b of ui.querySelectorAll('[data-face]'))b.setAttribute('aria-pressed',b.dataset.face===f);
    }
    let autoHurt=false;
    for(const b of ui.querySelectorAll('[data-pose]'))b.onclick=()=>{const n=b.dataset.pose;play(n);
      if(!eyes||!eyes[0]||!ui.querySelector('[data-face]'))return; // やられのときは、あいつの目もやられ顔にする（自分で目を選んだあとは、もどさない）
      if(n==='hurt'){if(face!=='h'){autoHurt=true;if(!eyes._n)eyes._n=eyes.map(e=>e.material.map);setFace('h');}}
      else if(autoHurt){autoHurt=false;setFace('n');}};
    for(const b of ui.querySelectorAll('[data-face]'))b.onclick=()=>{autoHurt=false;if(!eyes._n)eyes._n=eyes.map(e=>e.material.map);setFace(b.dataset.face);};
    const spin=ui.querySelector('[data-spin]');spin.onclick=()=>{controls.autoRotate=!controls.autoRotate;spin.setAttribute('aria-pressed',controls.autoRotate);};
    let vis=true;new IntersectionObserver(es=>{vis=es[0].isIntersecting;}).observe(stage);
    new ResizeObserver(()=>{renderer.setSize(W(),H());camera.aspect=W()/H();camera.updateProjectionMatrix();}).observe(stage);
    const turn=ui.querySelector('[data-turn]'),turnVal=ui.querySelector('[data-turnval]');
    if(turn)turn.oninput=()=>{if(model)model.rotation.y=turn.value*Math.PI/180;turnVal.textContent=turn.value+'°';};
    renderer.setAnimationLoop(()=>{const dt=Math.min(.05,clock.getDelta());if(!vis)return;if(mixer)mixer.update(dt);controls.update();if(model)AitsuFace.update(model,camera);renderer.render(scene,camera);});
    window.__v3d={scene,camera,controls,play,setFace,get model(){return model;}};
  }
  btn.onclick=start;
  // コピーボタン（AI指示文）
  const cb=document.getElementById('copyPrompt'),ta=document.getElementById('promptText');
  if(cb&&ta)cb.onclick=async()=>{
    try{await navigator.clipboard.writeText(ta.value);cb.textContent='コピーしました';}
    catch(_){ta.focus();ta.select();try{document.execCommand('copy');cb.textContent='コピーしました';}catch(__){cb.textContent='選んだ文をコピーしてください';}}
    setTimeout(()=>{cb.textContent='指示文をコピー';},2200);
  };
})();
