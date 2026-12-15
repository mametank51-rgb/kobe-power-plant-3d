import * as T from 'three'
import {OrbitControls} from './OrbitControls.js'
import {GLTFLoader} from './GLTFLoader.js'
import {RGBELoader} from './RGBELoader.js'
const $=id=>document.getElementById(id),test=location.search.includes('test'),V=(...v)=>new T.Vector3(...v)
const scene=new T.Scene(),cam=new T.PerspectiveCamera(39,innerWidth/innerHeight,.7,7500)
let renderer
try{renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'})}catch(e){$('loading').textContent='WebGL 2 が必要です / WebGL 2 required';throw e}
const r=renderer,canvas=r.domElement
document.body.prepend(canvas)
r.toneMapping=T.ACESFilmicToneMapping;r.outputColorSpace=T.SRGBColorSpace
r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;r.shadowMap.autoUpdate=false
const ctl=new OrbitControls(cam,canvas)
Object.assign(ctl,{minDistance:10,maxDistance:1920,maxPolarAngle:Math.PI*.496,enableDamping:true,dampingFactor:.12,zoomToCursor:true})
const sun=new T.DirectionalLight(),ambient=new T.HemisphereLight(0xdcecff,0xb7a899,.64)
scene.add(sun,ambient,sun.target)
sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-485,right:485,top:345,bottom:-345,near:5,far:2100})
sun.shadow.bias=-.00018;sun.shadow.normalBias=.38
scene.fog=new T.FogExp2(0xb8d3e5,.00064)
const views=[
 [315,278,713,0,22,0],[75,78,816,0,42,0],[-316,236,-719,-10,29,-15],
 [115,77,116,245,46,-33],[282,117,355,153,59,0],[-193,54,351,12,24,153],[-365,16,157,-161,44,18]]
let quality=innerWidth<760?1:2,env=-1,language=0,spin=false,film=false,tags=false,fps=false,density=1
function view(i){
 const [x,y,z,...a]=views[i];ctl.target.set(...a)
 cam.position.copy(V(x,y,z).sub(ctl.target).multiplyScalar(Math.max(1,1.57/cam.aspect)**.42).add(ctl.target))
 ctl.maxDistance=Math.max(1920,cam.position.length()+100);ctl.update();$('view').selectedIndex=i
}
function size(){
 cam.aspect=innerWidth/innerHeight;cam.fov=360/Math.PI*Math.atan(Math.tan(39*Math.PI/360)*Math.max(1,1.57/cam.aspect)**.58);cam.updateProjectionMatrix()
 r.setPixelRatio(Math.min(devicePixelRatio,[.72,1,1.45,2][quality])*density);r.setSize(innerWidth,innerHeight)
}
function qualitySet(q){
 quality=q;density=1;size();$('quality').selectedIndex=q
 let res=[512,1024,2048,4096][q];sun.shadow.mapSize.set(res,res)
 sun.shadow.map?.dispose();sun.shadow.map=null;r.shadowMap.needsUpdate=true
}
onresize=size;qualitySet(quality)
let seed=229
const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
function batch(geo,items,material=new T.MeshStandardMaterial({roughness:.9})){
 let mesh=new T.InstancedMesh(geo,material,items.length),o=new T.Object3D()
 items.forEach(([x,y,z,w,h,d,color],i)=>{o.position.set(x,y,z);o.scale.set(w,h,d);o.updateMatrix();mesh.setMatrixAt(i,o.matrix);mesh.setColorAt(i,new T.Color(color))})
 mesh.receiveShadow=true;scene.add(mesh);return mesh
}
const city=[],leaves=[],trunks=[],lights=[],blocks=new T.BoxGeometry()
for(let i=0;i<810;i++){
 let x=rnd()*3400-1700,z=-320-rnd()*780,h=8+Math.pow(rnd(),4)*77
 city.push([x,h*.5-3,z,14+rnd()*42,h,16+rnd()*26,[0xc4c4bd,0xa6adba,0xa89f96,0xd6d5ce][i%4]])
}
city.push([0,-5,-1100,4500,10,1800,0x757e78]);batch(blocks,city.splice(810))
const skylineMat=new T.MeshStandardMaterial({roughness:.81})
const night={value:0}
skylineMat.onBeforeCompile=shader=>{
 shader.uniforms.night=night
 shader.fragmentShader='uniform float night;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 vec2 coord=vViewPosition.xy;
 vec3 world=(vec4(-vViewPosition,0.)*viewMatrix).xyz+cameraPosition;
 vec2 cell=vec2(world.x+world.z,world.y)/vec2(3.2,3.8);
 vec2 fw=fwidth(cell);
 float win=smoothstep(.18,.18+fw.x,fract(cell.x))*(1.-smoothstep(.73,.73+fw.y,fract(cell.y)))*smoothstep(.19,.19+fw.y,fract(cell.y));
 float n=fract(sin(dot(floor(cell),vec2(21.23,41.4)))*2431.);
 diffuseColor.rgb*=.54-win*.37;
 totalEmissiveRadiance+=vec3(1.,.66,.31)*night*win*step(.71,n);`)
}
batch(blocks,city,skylineMat)
const shoreBlocks=[]
for(let x=-1070;x<1070;x+=86){
 shoreBlocks.push([x,.26,-586,10,.4,765,0x49525b])
 for(let z=-254;z>-640;z-=82){
  shoreBlocks.push([x+42,.36,z-41,86,.38,9,0x55595d])
  if(z===-254){
   shoreBlocks.push([x+40,5,z,63,10,36,0x909597],[x+40,10.4,z,65,1,38,0x707f87])
   for(let j=-2;j<=2;j++)shoreBlocks.push([x+40+j*11,11.4,z,3,1.5,33,0xa1a5a2],[x+40+j*11,3,z+18,7,6,1,0x4f585f])
  }
 }
}
batch(blocks,shoreBlocks).castShadow=true
for(let k=0;k<3;k++){
 let geo=new T.PlaneGeometry(5400,1350,200,44);geo.rotateX(-Math.PI/2)
 let p=geo.attributes.position
 for(let i=0;i<p.count;i++){
  let x=p.getX(i),z=p.getZ(i),v=(675-z)/1350
  p.setY(i,-13+Math.sin(v*Math.PI)*(133+65*k+56*Math.sin(x*.006+k)+34*Math.cos(x*.017+v*7)+13*rnd()+16*Math.cos(x*.03+v*4)))
 }
 geo.computeVertexNormals()
 let ridge=new T.Mesh(geo,new T.MeshStandardMaterial({color:[0x304442,0x3d4c57,0x465667][k],flatShading:false}))
 ridge.position.z=-1490-620*k;scene.add(ridge)
}
for(const [x,z,n] of [[179,117,43],[179,135,42],[-377,-147,17],[-377,-135,17],[-378,-188,162]]){
 for(let i=0;i<n;i++){
  let a=x+i*4.45,b=z+rnd()*4,h=4+rnd()*5
  trunks.push([a,h*.31,b,.46,h*.62,.45,0x564537])
  for(let k=0;k<3;k++)leaves.push([a+rnd()*2-1,h*.75+rnd(),b+rnd(),1.6+rnd(),h*.34,2.1,[0x345535,0x586d37,0x365b48,0x67793f][i%4]])
 }
}
batch(blocks,trunks).castShadow=true;batch(new T.IcosahedronGeometry(1,1),leaves).castShadow=true
for(let x=-380;x<376;x+=29)for(let z of [-171,81]){
 lights.push([x,8,z,1.7,.55,.7,0xffdfa6])
 city.push([x,4,z,.19,8,.19,0x596573])
}
batch(blocks,city.slice(810))
const lamps=batch(blocks,lights,new T.MeshBasicMaterial({color:0xffe2b2})),pools=[]
for(let [x,y,z] of lights)pools.push([x,.24,z,26,1,22,0xffab55])
function gradient(){
 let data=new Uint8Array(128*128*4)
 for(let i=0;i<16384;i++){let d=Math.hypot(i%128-64,(i>>7)-64)/64;data.set([255,255,255,Math.floor(255*Math.max(0,1-d)**2)],i*4)}
 let t=new T.DataTexture(data,128,128);t.needsUpdate=true;t.magFilter=T.LinearFilter;return t
}
const glow=gradient(),flat=new T.PlaneGeometry().rotateX(-Math.PI/2)
const halos=batch(flat,pools,new T.MeshBasicMaterial({map:glow,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
let shadows=[]
for(let x of [22,65,108])for(let z=-78;z<=94;z+=43)shadows.push([x,.26,z,77,1,77,0x080c15])
for(let [x,z,w,d] of [[-139,-60,150,133],[-139,31,150,130],[-82,-17,100,300],[215,-41,130,125],[306,-38,132,135],[-286,-23,58,46],[298,49,54,45],[-253,-68,108,108],[-340,-65,117,110],[257,-80,280,87],[335,41,107,92],[215,18,111,92]])shadows.push([x,.25,z,w,1,d,0x060d16])
batch(flat,shadows,new T.MeshBasicMaterial({map:glow,transparent:true,opacity:.84,depthWrite:false}))
// Animated two-scale wave normals, HDR reflection and sun glint.
let data=new Uint8Array(256*256*4)
for(let i=0;i<65536;i++){
 let x=(i%256)*Math.PI/128,y=(i>>8)*Math.PI/128
 let h=(x,y)=>Math.sin(7*x+2*y)+.5*Math.cos(13*y+3*x)+.23*Math.sin(29*x-17*y)+.18*Math.cos(49*y+12*x)+.07*Math.sin(67*x+54*y)
 data.set([128+72*(h(x+.025,y)-h(x,y)),128+72*(h(x,y+.025)-h(x,y)),255,255],4*i)
}
const normal=new T.DataTexture(data,256,256);normal.wrapS=normal.wrapT=T.RepeatWrapping;normal.generateMipmaps=true;normal.minFilter=T.LinearMipmapLinearFilter;normal.magFilter=T.LinearFilter;normal.needsUpdate=true
let uniforms={clock:{value:0},wave:{value:normal},skyMap:{value:null},dir:{value:V()},light:{value:1},tint:{value:new T.Color()},fogColor:{value:scene.fog.color}}
let sea=new T.Mesh(new T.PlaneGeometry(10000,10000).rotateX(-Math.PI/2),new T.ShaderMaterial({uniforms,vertexShader:`
varying vec3 wp;uniform float clock;
void main(){wp=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}`,
fragmentShader:`
varying vec3 wp;uniform sampler2D wave,skyMap;uniform vec3 dir,tint,fogColor;uniform float clock,light;
void main(){
 vec2 uv=wp.xz;uv+=texture2D(wave,uv/197.).rg*4.;vec2 w=texture2D(wave,uv/37.+clock*vec2(.014,.021)).rg+texture2D(wave,mat2(.81,.58,-.58,.81)*uv.yx/13.-clock*.023).gr-1.;
 vec3 n=normalize(vec3(w.x*.29,1.,w.y*.31)),v=normalize(cameraPosition-wp),re=reflect(-v,n);
 float f=.04+.76*pow(1.-clamp(dot(n,v),0.,1.),4.);
 vec3 sky=texture2D(skyMap,vec2(atan(re.z,re.x)*.15915494+.5,.5+asin(abs(re.y))*.31831)).rgb;
 float edge=uv.x< -186.?112.:uv.x< -94.?155.:uv.x<138.?200.:151.; float shore=exp(-abs(uv.y-edge)*.09)*(1.-smoothstep(380.,420.,abs(uv.x)));
 vec3 col=mix(vec3(.018,.097,.134)*(1.+w.y+shore*.55)*light,min(sky,vec3(3.))*light,f)+tint*pow(max(dot(re,dir),0.),220.)*3.;
 gl_FragColor=vec4(mix(col,fogColor,smoothstep(500.,3600.,length(cameraPosition-wp))),1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`}))
sea.position.y=-3;scene.add(sea)
const modes=[
 ['kloofendal_48d_partly_cloudy_puresky',[-.82,.69,.33],0xfff1df,3.35,.54,.89,0xabc1d8,.00048],
 ['kloofendal_overcast_puresky',[.35,.9,.35],0xe5eeff,.47,.94,.95,0xb7c4cc,.00063],
 ['kloofendal_48d_partly_cloudy_puresky',[1,.31,.22],0xffd09a,2.3,.48,.94,0xe4c7af,.00074],
 ['industrial_sunset',[-1,.17,-.31],0xff9a53,2.8,.62,1.06,0xc19080,.00056],
 ['dikhololo_night',[.35,.66,-.6],0xafcbff,.63,.23,1.05,0x203553,.00072]]
const dome=new T.Mesh(new T.SphereGeometry(4800,48,28),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{hdr:uniforms.skyMap,haze:uniforms.fogColor,gain:{value:1}},vertexShader:`
varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`
varying vec3 ray;uniform sampler2D hdr;uniform vec3 haze;uniform float gain;
void main(){
 vec3 d=normalize(ray);float h=max(d.y,0.);
 vec3 c=texture2D(hdr,vec2(atan(d.z,d.x)*.15915494+.5,.5+asin(.18+.81*h)*.31831)).rgb;
 gl_FragColor=vec4(mix(haze,c*gain,smoothstep(-.03,.4,d.y)),1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`}))
dome.renderOrder=-10;scene.add(dome)
let pmrem=new T.PMREMGenerator(r),current,skyTarget,request=0,model
async function environment(i){
 let seq=++request
 const [id,d,c,s,e,ex,fog,density]=modes[i]
 let hdr=await new RGBELoader().loadAsync('./'+id+'.hdr')
 if(seq!==request){hdr.dispose();return}
 hdr.mapping=T.EquirectangularReflectionMapping;current?.dispose();skyTarget?.dispose();current=hdr
 skyTarget=pmrem.fromEquirectangular(hdr);scene.environment=skyTarget.texture
 dome.visible=i>=3;dome.material.uniforms.gain.value=i===4?.68:.9;scene.background=hdr;scene.backgroundIntensity=[.83,.89,.74,.8,.42][i];scene.environmentIntensity=e
 env=i;$('sky').selectedIndex=i
 sun.position.set(...d).normalize().multiplyScalar(925);sun.color.set(c);sun.intensity=s
 ambient.intensity=[.32,.58,.38,.28,.23][i];ambient.color.set(i===4?0x92b1ed:0xe1edff)
 scene.fog.color.set(fog);scene.fog.density=density;r.toneMappingExposure=ex
 uniforms.skyMap.value=hdr;uniforms.dir.value.copy(sun.position).normalize();uniforms.light.value=[1,.78,.74,.49,.18][i];uniforms.tint.value.copy(sun.color).multiplyScalar(s)
 night.value=i===4?2:i===3?.5:0;lamps.material.color.setScalar(i>2?6:.42);halos.visible=i>2;halos.material.opacity=i===3?.38:.91
 model.traverse(o=>{if(!o.isMesh)return
  let m=o.material
  if(m.name==='window'||m.name==='beacon')m.emissive.set(m.name==='window'?0xffcf8d:0xff1701).multiplyScalar(m.name==='beacon'?3:[0,0,.05,.47,1.35][i])
 })
 r.shadowMap.needsUpdate=true
}
const equipment=[
 [[-142,84,22],'ボイラー建屋','Boiler house','燃料の熱で高温の蒸気を作ります。','Uses heat to produce steam.'],
 [[-76,39,-54],'タービン建屋','Turbine hall','蒸気でタービンを回し、発電機を駆動します。','Steam turns turbines that drive generators.'],
 [[298,151,49],'煙突','Stacks','処理された排ガスを高所から大気中へ放出します。','Releases treated flue gas at height.'],
 [[65,58,51],'石炭サイロ','Coal silos','燃料を屋内で貯蔵し、粉じんの飛散を抑えます。','Enclosed fuel storage limits dust.'],
 [[34,56,188],'荷揚げ設備','Unloader','船から燃料を取り出して搬送設備に渡します。','Transfers fuel from ships to conveyors.'],
 [[144,45,112],'密閉式コンベア','Conveyor','カバー内で原料を連続搬送します。','Moves material inside a covered gallery.']]
let buttons=equipment.map(a=>{let b=document.createElement('button');$('tags').append(b);b.onclick=()=>{$('info').textContent=a[1+language]+'　'+a[3+language]+'　×';$('info').hidden=false};return b})
$('info').onclick=()=>$('info').hidden=true
function translate(){
 const words={subtitle:['3D   /   V4.0　教育用外観モデル','3D   /   V4.0   CONCEPT MODEL'],hint:['ドラッグで回転　ピンチで拡大　右ドラッグ・2本指で移動','Drag to orbit   ·   Pinch to zoom   ·   Right drag or two fingers to pan'],menu:['設定','Options'],spin:['周回','Orbit'],labels:['設備名','Labels'],film:['シネマカメラ','Cinema'],texture:['テクスチャ省略','Hide textures'],wire:['ワイヤーフレーム','Wireframe'],speed:['FPS 表示','FPS'],full:['全画面','Fullscreen'],shot:['画像を保存','Save PNG'],lang:['EN','日本語']}
 for(let k in words)$(k).textContent=words[k][language]
 for(let [k,names] of [['view',['全景俯瞰 海側遠景 陸側遠景 ボイラー 煙突・サイロ 港湾 低高度','Overview Seaward Inland Boilers Silos Harbour Low']],['sky',['晴天 曇天 朝 夕暮れ 夜景','Sunny Cloudy Morning Sunset Night']]]){
  let i=$(k).selectedIndex;$(k).replaceChildren(...names[language].split(' ').map(n=>new Option(n)));$(k).selectedIndex=Math.max(0,i)
 }
 $('quality').setAttribute('aria-label',language?'Quality':'画質')
 buttons.forEach((b,i)=>b.textContent=equipment[i][1+language]);$('info').hidden=true
}
translate();$('lang').onclick=()=>{language=1-language;translate()}
$('menu').onclick=()=>document.querySelector('aside').toggleAttribute('hidden')
function stop(){spin=film=false;for(let k of ['spin','film'])$(k).classList.remove('on')}
ctl.addEventListener('start',stop)
$('view').onchange=e=>{stop();view(e.target.selectedIndex)}
$('sky').onchange=e=>environment(e.target.selectedIndex)
$('quality').onchange=e=>qualitySet(e.target.selectedIndex)
function toggle(k,f){$(k).onclick=()=>f($(k).classList.toggle('on'))}
toggle('spin',v=>{stop();spin=v;$('spin').classList.toggle('on',v)})
toggle('film',v=>{stop();film=v;$('film').classList.toggle('on',v);document.querySelector('aside').hidden=true})
toggle('labels',v=>{tags=v;$('tags').hidden=!v;$('info').hidden=true});$('tags').hidden=true
toggle('speed',v=>{fps=v;$('fps').textContent=''})
toggle('wire',v=>model.traverse(o=>{if(o.isMesh)o.material.wireframe=v}))
toggle('texture',v=>model.traverse(o=>{if(o.isMesh){const m=o.material;for(let k in m.userData.original)m[k]=v?null:m.userData.original[k];m.needsUpdate=true}}))
$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.()
$('shot').onclick=()=>{draw();let a=document.createElement('a');a.download='Kobe-V4.png';a.href=canvas.toDataURL();a.click()}
let last=0,elapsed=0,frames=0,stamp=0
function draw(now=performance.now()){
 let dt=Math.max(0,Math.min(.12,(now-last)/1000));last=now;elapsed+=dt;uniforms.clock.value=elapsed
 if(film){let a=elapsed*.091;ctl.target.set(0,31,0);cam.position.set(690*Math.sin(a),185+104*Math.sin(2*a+.1),690*Math.cos(a))}
 ctl.autoRotate=spin;ctl.autoRotateSpeed=.76;ctl.update(dt)
 ctl.target.y=T.MathUtils.clamp(ctl.target.y,0,170);cam.position.y=Math.max(2,cam.position.y)
 let near=quality>0&&cam.position.length()<[0,510,1020,2200][quality]
 model.children.forEach(o=>{if(o.name.startsWith('Fine_'))o.visible=near})
 if(tags)buttons.forEach((b,i)=>{let p=V(...equipment[i][0]).project(cam);b.hidden=p.z>1||Math.abs(p.x)>.94||Math.abs(p.y)>.82;b.style.left=(1+p.x)*50+'%';b.style.top=(1-p.y)*50+'%'})
 dome.position.copy(cam.position);r.render(scene,cam);frames++
 if(now-stamp>1800){
  let f=frames*1000/(now-stamp);if(fps)$('fps').textContent=f.toFixed(1)+' FPS'
  if(!test&&stamp&&quality<3){let n=T.MathUtils.clamp(density+(f<22?-.08:f>52?.04:0),.68,1);if(n!==density){density=n;size()}}
  stamp=now;frames=0
 }
}
async function init(){
 const res=await fetch('./KobeV4.glb.gz');
 if(!res.ok) throw new Error('Model download: '+res.status);
 const glb=await new Response(res.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
 model=(await new GLTFLoader().parseAsync(glb,'./')).scene
 scene.add(model);model.traverse(o=>{if(!o.isMesh)return
  o.castShadow=o.receiveShadow=true;let m=o.material;
  if(['pearl','ivory','clay','sand','zinc','stack','cover'].includes(m.name)){
   m.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 siteP;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nsiteP=position;')
    shader.fragmentShader='varying vec3 siteP;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    float axis=siteP.x+siteP.z;
    float drip=sin(axis*3.1)+cos(axis*1.26)+sin(axis*5.12+siteP.y*.15);
    diffuseColor.rgb*=.89+.023*drip+.035*sin(axis*.62+siteP.y*.08)-.24*exp(-abs(siteP.y)*.18);`)
   }
  }
 m.userData.original={}
  for(let k of ['map','normalMap','roughnessMap','metalnessMap','aoMap'])if(m[k]){m[k].anisotropy=4;m.userData.original[k]=m[k]}
 })
 view(0);await environment(0);draw();$('loading').remove();window.ready=true
 if(!test)r.setAnimationLoop(draw)
 else{
  window.capture=async i=>{let e=[0,0,0,0,0,0,0,1,3,4,2][i];view(i<7?i:0);if(e!==env)await environment(e);draw();return canvas.toDataURL()}
  window.measure=async()=>{await environment(0);view(0);draw();let gl=r.getContext(),px=new Uint8Array(4),sync=()=>gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);sync();let t=performance.now();for(let i=0;i<10;i++){draw();sync()}return [10000/(performance.now()-t),r.info.render.calls,r.info.render.triangles]}
 }
}
init().catch(e=>{console.error(e);$('loading').textContent='読み込み失敗 / Please serve this folder over HTTP. '+e.message})
