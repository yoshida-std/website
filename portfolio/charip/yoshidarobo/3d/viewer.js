// ヨシダロボの3Dビューア（外部ライブラリなしの WebGL2）。「3Dで見る」を押したときに robo.bin を読む。
// robo.bin は .github/scripts/make_robo3d_pack.py で .glb から作る（形式はそちらの冒頭）。
// 黒い輪郭線と床の流れる線は、ここで描いている（モデルには入っていない）。
(()=>{
const $=i=>document.getElementById(i),stage=$('stage'),btn=$('start'),msg=$('msg');
let cv=null,busy=false;
const NG='この端末（ブラウザ）では3D表示が使えません。新しいバージョンのブラウザで開いてください。';
btn.onclick=async()=>{
 if(busy)return;busy=true;btn.disabled=true;btn.textContent='読みこみ中…';
 cv=document.createElement('canvas');cv.id='c';cv.tabIndex=0;cv.setAttribute('role','img');cv.setAttribute('aria-label','ヨシダロボの3Dモデル。ドラッグや矢印キーで回転、ピンチやホイールで拡大');
 const gl=cv.getContext('webgl2',{antialias:true,alpha:true,premultipliedAlpha:true});
 if(!gl||!window.DecompressionStream){btn.hidden=true;msg.textContent=NG;return}
 let raw;
 try{const r=await fetch('robo.bin?v=1');if(!r.ok)throw Error(r.status);raw=await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()}
 catch(e){console.error(e);busy=false;btn.disabled=false;btn.textContent='3Dで見る';msg.textContent='読みこめませんでした。通信を確かめて、もう一度おしてください。';return}
 stage.append(cv);
 try{await run(gl,new Uint8Array(raw));stage.classList.add('on');btn.hidden=true;$('ui').hidden=false;cv.focus({preventScroll:true})}
 catch(e){console.error(e);cv.remove();btn.hidden=true;msg.textContent='3Dモデルを表示できませんでした。'}
};
async function run(gl,RAW){
// ---- モデルの読み込み（詰めた数値をもどす） ----
const jl=new DataView(RAW.buffer).getUint32(0,true),G=JSON.parse(new TextDecoder().decode(RAW.subarray(4,4+jl))),B0=4+jl;
const acc=i=>{const{o,n,k,e,lo,st}=G.accessors[i],b=B0+o;
 if(e==='i'){const r=new Uint32Array(n);for(let j=0,p=0;j<n;j++){const z=RAW[b+j]|RAW[b+n+j]<<8|RAW[b+2*n+j]<<16|RAW[b+3*n+j]<<24;r[j]=p+=z>>>1^-(z&1)}return r}
 const r=new Float32Array(n*k);for(let c=0;c<k;c++)for(let j=0,p=0,s=b+c*2*n;j<n;j++){p=p+(RAW[s+j]|RAW[s+n+j]<<8)&65535;r[j*k+c]=lo[c]+st[c]*p}return r};
// ---- 行列 (列優先) ----
const mul=(a,b)=>{const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+r]*b[c*4+k];o[c*4+r]=s}return o};
const trs=(t,q,k)=>{const[x,y,z,w]=q,m=new Float32Array([1-2*(y*y+z*z),2*(x*y+z*w),2*(x*z-y*w),0,2*(x*y-z*w),1-2*(x*x+z*z),2*(y*z+x*w),0,2*(x*z+y*w),2*(y*z-x*w),1-2*(x*x+y*y),0,...t,1]);if(k)for(let i=0;i<12;i++)m[i]*=k[i>>2];return m};
const sub=(a,b)=>a.map((v,i)=>v-b[i]),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],nrm=a=>{const l=Math.hypot(...a);return a.map(v=>v/l)};
const look=(e,t)=>{const z=nrm(sub(e,t)),x=nrm(cross([0,1,0],z)),y=cross(z,x);return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,e),-dot(y,e),-dot(z,e),1])};
const persp=(f,a,n,r)=>{const t=1/Math.tan(f/2);return new Float32Array([t/a,0,0,0,0,t,0,0,0,0,(r+n)/(n-r),-1,0,0,2*r*n/(n-r),0])};
const ortho=(s,n,f)=>new Float32Array([1/s,0,0,0,0,1/s,0,0,0,0,-2/(f-n),0,0,0,-(f+n)/(f-n),1]);
// ---- シェーダー ----
const prog=(v,f)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const h=gl.createShader(t);gl.shaderSource(h,'#version 300 es\nprecision highp float;precision highp sampler2DShadow;\n'+s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(h));gl.attachShader(p,h)}
 ['P','N','T','S'].forEach((n,i)=>gl.bindAttribLocation(p,i,n));gl.linkProgram(p);return new Proxy({p},{get:(o,k)=>k in o?o[k]:o[k]=gl.getUniformLocation(p,k)})};
const main=prog(`in vec3 P,N;in vec2 T;uniform mat4 M,VP,LP;out vec3 w,n;out vec2 t;out vec4 l;void main(){vec4 q=M*vec4(P,1);w=q.xyz;n=mat3(M)*(N/vec3(dot(M[0],M[0]),dot(M[1],M[1]),dot(M[2],M[2])));t=T;l=LP*vec4(w+normalize(n)*.05,1);gl_Position=VP*q;}`,
`in vec3 w,n;in vec2 t;in vec4 l;uniform vec3 E,L;uniform vec4 C;uniform float R,Me;uniform sampler2D tx;uniform sampler2DShadow sh;out vec4 o;
void main(){vec3 a=C.rgb*pow(texture(tx,t).rgb,vec3(2.2)),N=normalize(n),V=normalize(E-w),H=normalize(L+V);vec3 s=l.xyz/l.w*.5+.5;float k=0.;for(int i=-2;i<3;i++)for(int j=-2;j<3;j++)k+=texture(sh,vec3(s.xy+vec2(i,j)*.0009,s.z-.0012));k/=25.;
float d=smoothstep(-.08,.75,dot(N,L))*k,g=2./(R*R*R*R+.02);float sp=pow(max(dot(N,H),0.),g)*(.12+.30*(1.-R))*k;
vec3 r=reflect(-V,N);float sky=smoothstep(.15,.65,r.y)*(.05+.35*Me),rim=pow(1.-max(dot(N,V),0.),3.)*.20;
vec3 amb=mix(vec3(.22,.23,.29),vec3(.50,.54,.60),N.y*.5+.5);vec3 c=a*(amb+vec3(1.02,.98,.90)*d)+sp+sky*mix(vec3(.6),a,.4)+rim*a;
c=c/(1.+max(c-.75,0.)*.6);o=vec4(pow(c,vec3(1./2.2)),1);}`);
const line=prog(`in vec3 P,S;uniform mat4 M,VP;uniform float K;void main(){vec4 q=VP*M*vec4(P,1),e=VP*M*vec4(S,0);vec4 z=VP*vec4(mat3(M)*S,0);gl_Position=VP*vec4((M*vec4(P,1)).xyz+normalize(mat3(M)*S)*K,1);}`,`out vec4 o;void main(){o=vec4(.035,.04,.045,1);}`);
const dep=prog(`in vec3 P;uniform mat4 M,VP;void main(){gl_Position=VP*M*vec4(P,1);}`,`void main(){}`);
const flo=prog(`in vec3 P;uniform mat4 VP,LP;out vec4 l;out vec3 w;void main(){w=P;l=LP*vec4(P,1);gl_Position=VP*vec4(P,1);}`,`in vec4 l;in vec3 w;uniform sampler2DShadow sh;uniform float Z,Q;out vec4 o;float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}
void main(){vec3 s=l.xyz*.5+.5;float k=0.;for(int i=-3;i<4;i++)for(int j=-3;j<4;j++)k+=texture(sh,vec3(s.xy+vec2(i,j)*.0016,s.z-.002));float ln=0.;if(Q>0.){float c=floor(w.x/1.3),z=(w.z+Z)/6.+h(vec2(c,3.)),i=mod(floor(z),12.),f=fract(z),x=fract(w.x/1.3)-.5;float a=h(vec2(c,i)),e=.10+.35*a;ln=step(.35,h(vec2(i,c)))*step(abs(x+(a-.5)*.5),.042)*step(.1,f)*step(f,.1+e)*(1.-smoothstep(5.,10.,length(w.xz)));}
 o=vec4(0,0,0,max((1.-k/49.)*.42,ln*.55));}`);
// ---- メッシュ ----
const buf=(i,d,n)=>{gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,d,gl.STATIC_DRAW);gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,0,0)};
const ME=G.meshes.map(m=>m.primitives.map(p=>{const v=gl.createVertexArray();gl.bindVertexArray(v);const P=acc(p.attributes.POSITION),N=acc(p.attributes.NORMAL),I=acc(p.indices),S=new Float32Array(P.length),mp=new Map();
 for(let i=0;i<P.length;i+=3){const k=P[i].toFixed(4)+P[i+1].toFixed(4)+P[i+2].toFixed(4),a=mp.get(k)||[0,0,0,[]];a[0]+=N[i];a[1]+=N[i+1];a[2]+=N[i+2];a[3].push(i);mp.set(k,a)}
 for(const a of mp.values()){const l=Math.hypot(a[0],a[1],a[2])||1;for(const i of a[3]){S[i]=a[0]/l;S[i+1]=a[1]/l;S[i+2]=a[2]/l}}
 buf(0,P,3);buf(1,N,3);buf(2,acc(p.attributes.TEXCOORD_0),2);buf(3,S,3);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,I,gl.STATIC_DRAW);
 return{v,n:I.length,t:gl.UNSIGNED_INT,m:G.materials[p.material]}}));
const fv=gl.createVertexArray();gl.bindVertexArray(fv);buf(0,new Float32Array([-15,0,-15,-15,0,15,15,0,-15,15,0,15]),3);gl.bindVertexArray(null);
const mkT=s=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);s?gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,s):gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([255,255,255,255]));gl.generateMipmap(gl.TEXTURE_2D);return t};
const white=mkT(),TX=[];for(const i of G.images){TX.push(mkT(await createImageBitmap(new Blob([new Uint8Array(RAW.buffer,B0+i.o,i.n)],{type:i.type}))))}
const SM=2048,st=gl.createTexture(),fb=gl.createFramebuffer();gl.bindTexture(gl.TEXTURE_2D,st);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,SM,SM);
for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);
gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,st,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
// ---- アニメーション ----
const AN=Object.fromEntries((G.animations||[]).map(a=>[a.name,a.channels.map(c=>{const s=a.samplers[c.sampler];return{n:c.target.node,p:c.target.path,t:acc(s.input),v:acc(s.output)}})]));
const W=[];
const sample=(name,time)=>{const loc=G.nodes.map(n=>({t:n.translation||[0,0,0],r:n.rotation||[0,0,0,1],s:n.scale}));
 if(AN[name])for(const c of AN[name]){const T=c.t,d=T[T.length-1],x=(time%d)/d*(T.length-1),i=Math.min(x|0,T.length-2),f=x-i,k=c.p==='rotation'?4:3,o=[];for(let j=0;j<k;j++)o.push(c.v[i*k+j]*(1-f)+c.v[(i+1)*k+j]*f);loc[c.n][{rotation:'r',translation:'t',scale:'s'}[c.p]]=k===4?(l=>o.map(v=>v/l))(Math.hypot(...o)):o}
 const go=(i,p)=>{W[i]=mul(p,trs(loc[i].t,loc[i].r,loc[i].s));(G.nodes[i].children||[]).forEach(c=>go(c,W[i]))};go(0,trs([0,0,0],[0,0,0,1]))};
// ---- 描画 ----
const still=matchMedia('(prefers-reduced-motion:reduce)').matches,s={yaw:.55,pitch:.10,dist:1,ty:.55,tp:.10,anim:still?'':'Idle',t:0};window.robot=s;
// 動きごとの画角 [中心x, 中心y, 高さ, 幅]
const GS={Run:5.23,Walk:1.27};// 床が流れる速さ
const FR={Run:[0,4.5,10.8,8.4],Splay:[0,4.5,10.8,9],Neck:[0,4.8,11.2,7.4],Jump:[0,5.1,11.6,8.3],Stretch:[0,5.7,13.2,7.6],Relax:[.25,2.9,7.6,8.8]};
const each=f=>G.nodes.forEach((n,i)=>{if(n.mesh!=null)for(const p of ME[n.mesh])f(p,W[i])});
const draw=s.draw=()=>{const r=Math.min(devicePixelRatio||1,2),w=Math.round(cv.clientWidth*r),h=Math.round(cv.clientHeight*r);if(!w||!h)return;if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
 sample(s.anim,s.t);const f=.42,a=w/h,[X,Y,HH,WW]=FR[s.anim]||[0,4.45,10.4,7.4],D2=Math.max(HH,WW/a)/2/Math.tan(f/2)*s.dist+1.5,tg=s.tg||[X,Y,0];
 const cp=Math.cos(s.pitch),E=[tg[0]+D2*Math.sin(s.yaw)*cp,tg[1]+D2*Math.sin(s.pitch),tg[2]+D2*Math.cos(s.yaw)*cp],VP=mul(persp(f,a,1,90),look(E,tg));
 const ly=s.yaw-.65,L=nrm([Math.sin(ly)*.75,1.05,Math.cos(ly)*.75]),LP=mul(ortho(8.5,1,42),look(L.map((v,i)=>v*20+[0,4,0][i]),[0,4,0]));
 gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE);gl.cullFace(gl.BACK);gl.disable(gl.BLEND);
 gl.bindTexture(gl.TEXTURE_2D,null);gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,SM,SM);gl.clear(gl.DEPTH_BUFFER_BIT);gl.useProgram(dep.p);gl.uniformMatrix4fv(dep.VP,false,LP);
 each((p,M)=>{gl.uniformMatrix4fv(dep.M,false,M);gl.bindVertexArray(p.v);gl.drawElements(gl.TRIANGLES,p.n,p.t,0)});
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,st);gl.activeTexture(gl.TEXTURE0);
 gl.useProgram(main.p);gl.uniformMatrix4fv(main.VP,false,VP);gl.uniformMatrix4fv(main.LP,false,LP);gl.uniform3fv(main.E,E);gl.uniform3fv(main.L,L);gl.uniform1i(main.tx,0);gl.uniform1i(main.sh,1);
 each((p,M)=>{const q=p.m.pbrMetallicRoughness;gl.bindTexture(gl.TEXTURE_2D,q.baseColorTexture?TX[q.baseColorTexture.index]:white);gl.uniform4fv(main.C,q.baseColorFactor);gl.uniform1f(main.R,q.roughnessFactor);gl.uniform1f(main.Me,q.metallicFactor);gl.uniformMatrix4fv(main.M,false,M);gl.bindVertexArray(p.v);gl.drawElements(gl.TRIANGLES,p.n,p.t,0)});
 gl.cullFace(gl.FRONT);gl.useProgram(line.p);gl.uniformMatrix4fv(line.VP,false,VP);gl.uniform1f(line.K,.035);
 each((p,M)=>{if(p.m.name==='ink')return;gl.uniformMatrix4fv(line.M,false,M);gl.bindVertexArray(p.v);gl.drawElements(gl.TRIANGLES,p.n,p.t,0)});
 gl.disable(gl.CULL_FACE);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.useProgram(flo.p);gl.uniformMatrix4fv(flo.VP,false,VP);gl.uniformMatrix4fv(flo.LP,false,LP);gl.uniform1i(flo.sh,1);const gv=GS[s.anim]||0;gl.uniform1f(flo.Q,gv);gl.uniform1f(flo.Z,s.t*gv%72);gl.bindVertexArray(fv);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)};
// ---- 操作 ----
let dirty=true,last=0,vis=true;
const group=(id,items,on,start)=>{const e=$(id);for(const[v,l]of items){const b=document.createElement('button');b.type='button';b.className='m3-btn';b.textContent=l;b.setAttribute('aria-pressed',v===start);b.onclick=()=>{for(const o of e.children)o.setAttribute('aria-pressed',o===b);on(v);dirty=true};e.append(b)}};
group('anim',[['','静止'],['Idle','待機'],['Walk','歩く'],['Run','走る'],['Jump','ジャンプ'],['Grip','グーパー'],['Blink','シャッター'],['Stretch','脚伸縮'],['Relax','くつろぐ'],['Neck','首伸縮'],['Splay','八の字']],v=>{s.anim=v;s.t=0;if(v==='Relax'||v==='Neck'||v==='Splay')$('view').children[1].click();if(v==='Run')$('view').children[0].click()},s.anim);
group('view',[[.55,'ななめ'],[0,'正面'],[Math.PI/2,'横'],[Math.PI,'背面']],v=>{s.ty=v+Math.round((s.yaw-v)/(2*Math.PI))*2*Math.PI;s.tp=v===.55?.10:0;s.dist=1},.55);
const free=()=>{for(const b of $('view').children)b.setAttribute('aria-pressed',false)},pt=new Map();
cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);pt.set(e.pointerId,[e.clientX,e.clientY])};
cv.onpointerup=cv.onpointercancel=e=>pt.delete(e.pointerId);
const zoom=k=>{s.dist=Math.min(1.8,Math.max(.35,s.dist*k));dirty=true};
cv.onpointermove=e=>{const p=pt.get(e.pointerId);if(!p)return;const gap=()=>{const[a,b]=[...pt.values()];return Math.hypot(a[0]-b[0],a[1]-b[1])};
 if(pt.size===1){s.ty=s.yaw-=(e.clientX-p[0])*.009;s.tp=s.pitch=Math.min(1.35,Math.max(-.12,s.pitch+(e.clientY-p[1])*.007));free();pt.set(e.pointerId,[e.clientX,e.clientY])}
 else if(pt.size===2){const g=gap();pt.set(e.pointerId,[e.clientX,e.clientY]);zoom(g/(gap()||1))}dirty=true};
cv.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(e.deltaY*.0012))},{passive:false});
cv.onkeydown=e=>{const k={ArrowLeft:[-.2,0],ArrowRight:[.2,0],ArrowUp:[0,.1],ArrowDown:[0,-.1]}[e.key];if(k){e.preventDefault();s.ty+=k[0];s.tp=Math.min(1.35,Math.max(-.12,s.tp+k[1]));free();dirty=true}else if(e.key==='+')zoom(.9);else if(e.key==='-')zoom(1.1)};
new ResizeObserver(()=>dirty=true).observe(cv);
new IntersectionObserver(e=>{vis=e[e.length-1].isIntersecting}).observe(cv);
const tick=n=>{if(s.stop)return;requestAnimationFrame(tick);const dt=Math.min(.05,(n-last)/1000);last=n;const dy=s.ty-s.yaw,dp=s.tp-s.pitch;if(Math.abs(dy)+Math.abs(dp)>.001){const k=1-Math.exp(-dt*9);s.yaw+=dy*k;s.pitch+=dp*k;dirty=true}
 if(s.anim&&vis){s.t+=dt;dirty=true}if(dirty&&vis){dirty=false;draw()}};
requestAnimationFrame(tick);s.ready=true;
}
})();
