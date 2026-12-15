import * as T from 'three'
import {OrbitControls} from './OrbitControls.js'
import {GLTFLoader} from './GLTFLoader.js'
import {RGBELoader} from './RGBELoader.js'
const $=id=>document.getElementById(id),test=location.search.includes('test'),V=(...v)=>new T.Vector3(...v)
const scene=new T.Scene(),cam=new T.PerspectiveCamera(39,innerWidth/innerHeight,.7,7500)
let renderer
try{renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'})}catch(e){$('loading').textContent='3D表示には WebGL 2 が必要です / WebGL 2 required';throw e}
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
 [66,466,731,0,20,43],[65,95,887,0,42,0],[-316,236,-719,-10,29,-15],
 [151,104,101,285,43,-65],[335,144,400,192,52,37],[-179,92,428,0,19,203],[-308,21,145,-120,45,-12],[0,830,399,0,19,58]]
let quality=innerWidth<760?1:2,env=-1,language=0,spin=false,film=false,tags=false,fps=false,density=1
function view(i){
 const [x,y,z,...a]=views[i];ctl.target.set(...a)
 cam.position.copy(V(x,y,z).sub(ctl.target).multiplyScalar(Math.max(1,1.57/cam.aspect)**.42).add(ctl.target))
 ctl.maxDistance=Math.max(1920,cam.position.length()+100);ctl.update();$('view').selectedIndex=i
}
function size(){
 cam.aspect=innerWidth/innerHeight;cam.fov=360/Math.PI*Math.atan(Math.tan(39*Math.PI/360)*Math.max(1,1.57/cam.aspect)**.58);cam.updateProjectionMatrix()
 r.setPixelRatio(Math.min(devicePixelRatio,[.58,1,1.45,2][quality])*density);r.setSize(innerWidth,innerHeight)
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
for(const [x,z,n] of [[224,170,35],[224,260,35],[227,248,31],[-377,-157,12],[-378,-193,162]]){
 for(let i=0;i<n;i++){
  let a=x+i*4.45,b=z+rnd()*4,h=4+rnd()*5
  trunks.push([a,h*.31,b,.46,h*.62,.45,0x564537])
  for(let k=0;k<3;k++)leaves.push([a+rnd()*2-1,h*.75+rnd(),b+rnd(),1.6+rnd(),h*.34,2.1,[0x345535,0x586d37,0x365b48,0x67793f][i%4]])
 }
}
batch(blocks,trunks).castShadow=true;batch(new T.IcosahedronGeometry(1,1),leaves).castShadow=true
for(let x=-380;x<376;x+=29)for(let z of [-177,76]){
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
for(let x of [58,101,144])for(let z=-36;z<=136;z+=43)shadows.push([x,.26,z,77,1,77,0x080c15])
for(let [x,z,w,d] of [[-90,-113,138,128],[-90,-5,138,126],[-37,-53,81,284],[251,-69,127,128],[340,-69,120,128],[-221,-57,53,50],[345,110,52,46],[292,-117,275,84],[251,34,70,100],[340,34,70,100]])shadows.push([x,.25,z,w,1,d,0x060d16])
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
 float edge=110.+.55*clamp(uv.x+170.,0.,340.); float shore=exp(-abs(uv.y-edge)*.09)*(1.-smoothstep(380.,420.,abs(uv.x)));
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
 [[251,35,0],'電気式集じん装置','Electrostatic precipitator','電気の力で排ガス中の灰を捕集します。','Electric fields collect fly ash.'],
 [[340,34,39],'排煙脱硫装置','Scrubber','石灰石を水に混ぜた液などで硫黄酸化物を取り除きます。','Limestone slurry removes sulfur oxides.'],
 [[-90,84,-5],'ボイラー建屋','Boiler house','燃料の熱で高温の蒸気を作ります。','Uses heat to produce steam.'],
 [[-37,35,-104],'タービン建屋','Turbine hall','蒸気でタービンを回し、発電機を駆動します。','Steam turns turbines that drive generators.'],
 [[345,151,110],'煙突','Stacks','処理された排ガスを高所から大気中へ放出します。','Releases treated flue gas at height.'],
 [[101,58,50],'石炭サイロ','Coal silos','燃料を屋内で貯蔵し、粉じんの飛散を抑えます。','Enclosed fuel storage limits dust.'],
 [[-50,46,165],'荷揚げ設備','Unloader','船から燃料を取り出して搬送設備に渡します。','Transfers fuel from ships to conveyors.'],
 [[182,37,148],'密閉式コンベア','Conveyor','カバー内で原料を連続搬送します。','Moves material inside a covered gallery.']]
let buttons=equipment.map(a=>{let b=document.createElement('button');$('tags').append(b);b.onclick=()=>{$('info').textContent=a[1+language]+'　'+a[3+language]+'　×';$('info').hidden=false};return b})
$('info').onclick=()=>$('info').hidden=true
function translate(){
 const words={subtitle:['3D   /   V9.1　設備学習モデル','3D   /   V9.1   CONCEPT MODEL'],hint:['ドラッグで回転　ピンチで拡大　右ドラッグ・2本指で移動','Drag to orbit   ·   Pinch to zoom   ·   Right drag or two fingers to pan'],menu:['設定','Options'],spin:['周回','Orbit'],labels:['設備名','Labels'],film:['シネマカメラ','Cinema'],texture:['テクスチャ省略','Hide textures'],wire:['ワイヤーフレーム','Wireframe'],speed:['FPS 表示','FPS'],full:['全画面','Fullscreen'],shot:['画像を保存','Save PNG'],lang:['EN','日本語']}
 for(let k in words)$(k).textContent=words[k][language]
 for(let [k,names] of [['view',['全景俯瞰 海側遠景 陸側遠景 ボイラー 煙突・サイロ 港湾 低高度 模型比較','Overview Seaward Inland Boilers Silos Harbour Low Exhibit']],['sky',['晴天 曇天 朝 夕暮れ 夜景','Sunny Cloudy Morning Sunset Night']]]){
  let i=$(k).selectedIndex;$(k).replaceChildren(...names[language].split(' ').map(n=>new Option(n)));$(k).selectedIndex=Math.max(0,i)
 }
 $('quality').setAttribute('aria-label',language?'Quality':'画質')
 buttons.forEach((b,i)=>b.textContent=equipment[i][1+language]);$('info').hidden=true
}
translate();$('lang').onclick=()=>{language=1-language;translate();flowUI();frameStage()}
$('menu').onclick=()=>document.querySelector('aside').toggleAttribute('hidden')
function stop(){spin=film=false;for(let k of ['spin','film'])$(k).classList.remove('on')}
ctl.addEventListener('start',stop)
$('view').onchange=e=>{stop();view(e.target.selectedIndex)}
$('sky').onchange=e=>environment(e.target.selectedIndex)
$('quality').onchange=e=>set5(e.target.selectedIndex)
function toggle(k,f){$(k).onclick=()=>f($(k).classList.toggle('on'))}
toggle('spin',v=>{stop();spin=v;$('spin').classList.toggle('on',v)})
toggle('film',v=>{stop();film=v;$('film').classList.toggle('on',v);document.querySelector('aside').hidden=true})
toggle('labels',v=>{tags=v;$('tags').hidden=!v;$('info').hidden=true});$('tags').hidden=true
toggle('speed',v=>{fps=v;$('fps').textContent=''})
toggle('wire',v=>model.traverse(o=>{if(o.isMesh)o.material.wireframe=v}))
toggle('texture',v=>model.traverse(o=>{if(o.isMesh){const m=o.material;for(let k in m.userData.original)m[k]=v?null:m.userData.original[k];m.needsUpdate=true}}))
$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.()
$('shot').onclick=()=>{draw();let a=document.createElement('a');a.download='Kobe-V7.png';a.href=canvas.toDataURL();a.click()}
// Markers are illustrative positions on roofs. Lines describe energy/mass flow only.
const ship=[15,7,244],lift=[34,44,206],belt=[182,14,262],silo=[101,57,50],mill=[251,56,-31],boil=[251,86,-69],turbine=[242,33,-117],gen=[303,33,-117],grid=[308,14,-156],cool=[279,29,-103],esp=[251,31,0],scrub=[251,31,39],stack=[345,151,110]
const fuel='#ffc180',steam='#72e2ff',power='#a5f7a8',gas='#e3b2ff'
const routes=[
 [
 ['入港','Ship','石炭船が接岸','Coal delivery','船が運んできた石炭は発電の燃料です。船倉に積まれた石炭を、岸壁の揚炭機で受け取ります。','A bulk carrier delivers coal to the berth. The fuel is unloaded from the cargo holds.',fuel,[ship]],
 ['荷揚げ','Unload','揚炭機が石炭を取り出す','Unloading the coal','揚炭機で船倉から石炭を取り出し、岸壁のコンベアへ渡します。密閉構造が粉じんの飛散を抑えます。','The unloader transfers coal from the hold to a covered conveyor to limit airborne dust.',fuel,[ship,[15,25,244],lift]],
 ['搬送','Belt','密閉式コンベアで運ぶ','Covered conveyor','岸壁に沿って石炭を運び、乗り継ぎ部分でサイロへ向かうコンベアに移します。','A covered belt carries coal along the berth to a transfer point feeding the silos.',fuel,[lift,[40,15,199],[173,14,273],belt]],
 ['貯蔵','Store','サイロに石炭を蓄える','Coal storage','傾斜コンベアで上部へ運び、サイロに分配します。船の到着とボイラーの燃料消費に時間差があっても供給を続けられます。','Inclined belts feed the silos. Stored coal bridges the gap between ship arrivals and continuous fuel demand.',fuel,[belt,[182,57,-36],[101,57,-36],silo]],
 ['粉砕','Mill','微粉炭機で粉末にする','Pulverising coal','サイロから払い出した石炭をボイラー側に送り、微粉炭機で細かく砕きます。表面積が増え、燃えやすくなります。','Coal is reclaimed from storage and milled into powder. A larger surface area helps it burn.',fuel,[silo,[144,60,-36],[182,60,-36],mill]],
 ['燃焼','Boiler','燃焼熱で蒸気をつくる','Raising steam','微粉炭を空気とともに燃やし、管の中の水を高温・高圧の蒸気にします。燃焼ガスは別の経路で処理します。','Heat from combustion turns water in tubes into high-pressure steam. Flue gas follows a separate path.',fuel,[mill,boil]],
 ['回転','Turbine','蒸気でタービンを回す','Steam drives the turbine','高温・高圧の蒸気が膨張しながらタービンの羽根を押し、軸を回します。使った蒸気は復水器に送ります。','Expanding steam turns turbine blades and the shaft. Exhaust steam flows to the condenser.',steam,[boil,[251,65,-98],turbine]],
 ['発電','Power','発電機が電気を生む','Generating electricity','タービンとつながった発電機の回転子が回り、電磁誘導によって固定子の巻線に電圧が生じます。','The turbine spins the generator rotor. Electromagnetic induction produces a voltage in the stator windings.',power,[turbine,gen]],
 ['送電','Grid','変圧器で電圧を上げて送る','Transmission','同じ電力なら、電圧を上げると電流が小さくなり、送電線で熱として失われるエネルギーを減らせます。','For the same power, a higher voltage allows less current and reduces resistive losses in transmission lines.',power,[gen,grid]]
 ],[
 ['蒸気','Steam','ボイラーからタービンへ','Boiler to turbine','燃焼熱を受け取った蒸気がタービンを回します。石炭や燃焼ガスはタービンには入りません。','Steam transfers energy from the boiler to the turbine. Coal and flue gas stay out of the turbine.',steam,[boil,turbine]],
 ['復水','Condense','復水器で蒸気を水に戻す','Condensation','タービンを出た蒸気を海水で冷やして水に戻します。冷却用の海水と、蒸気から戻った水は混ざりません。','Seawater cools exhaust steam through heat exchanger tubes. The two water streams remain separate.',steam,[turbine,cool]],
 ['給水','Return','水を再びボイラーへ','Feedwater return','復水をポンプで送り、加熱してボイラーに戻します。水は蒸気と液体の間を循環します。','Pumps return the condensate through heaters to the boiler, closing the water and steam cycle.',steam,[cool,[279,49,-83],boil]]
 ],[
 ['燃焼','Burn','ボイラーで生じる排ガス','Flue gas','燃焼で生じたガスには、窒素酸化物、細かな灰、硫黄酸化物などが含まれます。ここでは主な処理設備を示します。','Flue gas contains nitrogen oxides, fly ash and sulfur oxides. This tour shows the main treatment stages.',gas,[boil]],
 ['脱硝','NOx','窒素酸化物を減らす','Reducing nitrogen oxides','排煙脱硝装置では、アンモニアと触媒の働きで窒素酸化物を窒素と水に変えます。','Selective catalytic reduction uses ammonia and a catalyst to turn nitrogen oxides into nitrogen and water.',gas,[boil,[251,39,-27]]],
 ['集じん','Ash','電気の力で灰を集める','Collecting fly ash','電気式集じん装置で排ガス中の細かな灰に電荷を与え、集じん板に引き寄せます。下のホッパーは灰を集める部分です。','An electrostatic precipitator charges fine ash and attracts it to plates. Hoppers below collect the ash.',gas,[[251,39,-27],esp]],
 ['脱硫','SOx','硫黄酸化物を取り除く','Removing sulfur oxides','排煙脱硫装置で、石灰石を水に混ぜた液と排ガスを接触させ、硫黄酸化物を取り除きます。副産物として石こうが生じます。','A limestone slurry reacts with sulfur oxides in a wet scrubber. Gypsum is produced as a by-product.',gas,[esp,scrub]],
 ['煙突','Stack','処理したガスを煙突へ','Stack discharge','処理後の排ガスを煙突から放出します。ここで紹介した装置で二酸化炭素まで取り除けるわけではありません。','Treated gas leaves through the stack. These controls do not capture carbon dioxide.',gas,[scrub,[251,19,79],[345,19,79],[345,21,110],stack]]
 ]]
let guiding=false,branch=0,stage=0,playing=false,timer=0
const tr=(a,b)=>language?b:a
function flowUI(){
 $('learn').textContent=guiding?tr('閉じる ×','Close ×'):tr('発電フロー','Power tour')
 if(!guiding)return
 const seq=routes[branch],item=seq[stage],accent=item[6]
 $('flow').style.setProperty('--accent',accent)
 $('label').style.setProperty('--accent',accent)
 $('stepTitle').textContent=item[2+language]
 $('detail').textContent=item[4+language]
 $('guideNote').textContent=tr('代表例・表示位置と経路は模式図','Illustrative locations and paths')
 $('label').textContent=(stage+1)+'  ·  '+item[language]
 $('kind').textContent=(stage+1)+' / '+seq.length
 $('play').textContent=playing?tr('停止','Pause'):tr('自動','Play')
 $('back').disabled=stage===0
 $('advance').textContent=stage===seq.length-1?'↺':'›'
 for(let k=0;k<3;k++){
  let tab=$('tab'+k);tab.textContent=[['石炭 → 発電','蒸気・水','排ガス'],['Power','Steam','Flue gas']][language][k]
  tab.classList.toggle('active',branch===k);tab.onclick=()=>{pauseTour();choose(k,0)}
 }
 $('steps').replaceChildren(...seq.map((step,i)=>{let b=document.createElement('button')
 b.textContent=innerWidth<705?i+1:step[language];b.title=step[2+language];b.classList.toggle('active',i===stage)
 b.onclick=()=>{pauseTour();choose(branch,i)};return b}))
 for(let k of ['ring','routePath'])$(k).setAttribute('stroke',accent)
}
function frameStage(){
 if(!guiding)return
 let points=routes[branch][stage][7].map(p=>V(...p)),bounds=new T.Box3().setFromPoints(points)
 const center=bounds.getCenter(V()),extent=bounds.getSize(V())
 const h=Math.max(110,innerHeight-$('flow').offsetHeight-120),aspect=innerWidth/innerHeight
 const scale=Math.max(1.23,innerHeight/h)
 let dist=Math.max(194,extent.length()*1.31+58)*scale/(2*Math.tan(cam.fov*Math.PI/360))*Math.max(1,1/aspect/scale)
 const angle=branch===0&&stage<4?[-.48,.86,1]:branch===2&&stage>1?[-.59,.71,1]:[.45,1.09,-.86]
 ctl.target.copy(center);cam.position.copy(center).addScaledVector(V(...angle).normalize(),dist)
 ctl.maxDistance=Math.max(1920,dist*1.2);ctl.update()
 cam.setViewOffset(innerWidth,innerHeight,0,Math.max(0,($('flow').offsetHeight-45)*.5),innerWidth,innerHeight)
}
function choose(b,i){
 branch=b;stage=i;flowUI();frameStage();updateTrace()
}
function updateTrace(){
 if(!guiding)return
 cam.updateMatrixWorld()
 const points=routes[branch][stage][7].map(a=>V(...a).project(cam))
 const inside=points.every(p=>p.z<1&&p.z>-1)
 $('route').style.display=inside?'block':'none';$('label').hidden=!inside
 if(!inside)return
 const coords=points.map(p=>[(p.x+1)*innerWidth/2,(1-p.y)*innerHeight/2])
 const path='M'+coords.map(a=>a.join(',')).join(' L')
 for(let k of ['borderPath','routePath','trace'])$(k).setAttribute('d',path)
 let [x,y]=coords.at(-1)
 for(let k of ['ring','core']){$(k).setAttribute('cx',x);$(k).setAttribute('cy',y)}
 $('label').style.left=x+'px';$('label').style.top=(y-20)+'px'
}
function pauseTour(){playing=false;clearTimeout(timer);flowUI()}
function queueTour(){
 clearTimeout(timer)
 timer=setTimeout(()=>{if(!playing)return
 if(stage+1>=routes[branch].length){pauseTour();return}
 choose(branch,stage+1);queueTour()},7000)
}
$('learn').onclick=()=>{
 stop();pauseTour();guiding=!guiding;$('overlay').hidden=!guiding;document.body.classList.toggle('guided',guiding)
 document.querySelector('aside').hidden=true;$('info').hidden=true
 if(guiding)choose(0,0)
 else{cam.clearViewOffset();view(Math.max(0,$('view').selectedIndex));flowUI()}
}
$('advance').onclick=()=>{pauseTour();choose(branch,(stage+1)%routes[branch].length)}
$('back').onclick=()=>{pauseTour();choose(branch,Math.max(0,stage-1))}
$('play').onclick=()=>{if(playing){pauseTour();return}
 playing=true;if(stage===routes[branch].length-1)choose(branch,0);flowUI();queueTour()}
ctl.addEventListener('start',()=>{if(guiding)pauseTour()})
window.addEventListener('resize',()=>{if(guiding){flowUI();frameStage()}})
flowUI()

let last=0,elapsed=0,frames=0,stamp=0
function draw(now=performance.now()){if(lab)return labDraw(now);
 let dt=Math.max(0,Math.min(.12,(now-last)/1000));last=now;elapsed+=dt;uniforms.clock.value=elapsed
 if(film){let a=elapsed*.091;ctl.target.set(0,31,0);cam.position.set(690*Math.sin(a),185+104*Math.sin(2*a+.1),690*Math.cos(a))}
 ctl.autoRotate=spin;ctl.autoRotateSpeed=.76;ctl.update(dt)
 ctl.target.y=T.MathUtils.clamp(ctl.target.y,0,170);cam.position.y=Math.max(2,cam.position.y)
 let near=quality>0&&cam.position.length()<[0,510,1020,2200][quality]
 model.children.forEach(o=>{if(o.name.startsWith('Fine_'))o.visible=near})
 if(tags)buttons.forEach((b,i)=>{let p=V(...equipment[i][0]).project(cam);b.hidden=p.z>1||Math.abs(p.x)>.94||Math.abs(p.y)>.82;b.style.left=(1+p.x)*50+'%';b.style.top=(1-p.y)*50+'%'})
 updateTrace();dome.position.copy(cam.position);r.render(scene,cam);frames++
 if(now-stamp>1800){
  let f=frames*1000/(now-stamp);if(fps)$('fps').textContent=f.toFixed(1)+' FPS'
  if(!test&&auto&&stamp&&quality<3){let n=T.MathUtils.clamp(density+(f<22?-.08:f>52?.04:0),.68,1);if(n!==density){density=n;size()}}
  stamp=now;frames=0
 }
}
async function init(){
 const packed=await fetch('./KobeV4.glb.gz');
 if(!packed.ok)throw Error('Exterior model HTTP '+packed.status);
 const decoded=await new Response(packed.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
 model=(await new GLTFLoader().parseAsync(decoded,'./')).scene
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
 view(0);await environment(0);setup5();draw();$('loading').remove();window.ready=true
 if(!test)r.setAnimationLoop(draw)
 else{
  window.stepFrame=()=>draw();window.capture=async i=>{let e=[0,0,0,0,0,0,0,1,3,4,2,0][i];view(i===11?7:i<7?i:0);if(e!==env)await environment(e);draw();return canvas.toDataURL()}
  window.measure=async()=>{await environment(0);view(0);draw();let gl=r.getContext(),px=new Uint8Array(4),sync=()=>gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);sync();let t=performance.now();for(let i=0;i<10;i++){draw();sync()}return [10000/(performance.now()-t),r.info.render.calls,r.info.render.triangles]}
 }
}

// Separate scene, shared renderer. All distances are illustrative.
const modes5=['発電所全景|Plant overview','地上探索|Ground view','屋上展望|Rooftop','蒸気タービン|Turbine','排ガス工程|Flue gas','吸収塔断面|JBR cutaway','吸収塔内部|Interior','パイプ単体|Sparger','運転を見る|Operation','ガス追跡|Gas journey','液循環|Slurry','撹拌機|Mixer','液封と噴射|Liquid seal','化学反応|Chemistry','点検比較|Inspection','新旧比較|Compare','運転条件|Simulation','仕組みを学ぶ|Learning']
const L=s=>s.split('|')[language]||s.split('|')[0]
let lab=false,mode=0,sub=0,auto=true,rev=0,run=false,walking=false,explode=0,section=0,lightOn=true,part=0,cover=0,cut=0,turn=false,topOpen=true,person=false,scaffold=false,detail5=false,tick=0,look=null,hit=null,highlight=null,until=0,st=0,nf=0,frame5=0
const room=new T.Scene(),eye=new T.PerspectiveCamera(44,1,.008,190),orbit=new OrbitControls(eye,canvas)
orbit.enabled=false;orbit.minDistance=.07;orbit.maxDistance=90;orbit.enableDamping=true;orbit.dampingFactor=.15
const lib={}
const clip=new T.Plane(),fill=new T.HemisphereLight(0xdcf4ff,0x978a75),key=new T.DirectionalLight(0xffe7c6,3),edge=new T.DirectionalLight(0xafe3ff,2),torch=new T.SpotLight(0xfff3d9,11,14,.83,.85,1.65),lamp=new T.PointLight(0xb1ddff,18,12),warm=new T.PointLight(0xffdf9f,16,10)
key.position.set(4,10,6);edge.position.set(-4,2,-5)
key.castShadow=true;Object.assign(key.shadow.camera,{left:-10,right:10,top:10,bottom:-10,near:.1,far:36});key.shadow.mapSize.set(2048,2048);key.shadow.normalBias=.008;key.shadow.bias=-.00015
room.add(fill,key,edge,torch,torch.target,lamp,warm)
const rig=new T.Group(),fx=new T.Group(),stand=new T.Group(),maintenance=new T.Group()
room.add(rig,fx,stand,maintenance)
const pos=(o,...p)=>{o.position.set(...p);return o}
function item(parent,g,c,...p){let o=new T.Mesh(g,new T.MeshStandardMaterial({color:c,roughness:.56}));parent.add(o);return pos(o,...p)}
for(let i of [-1,1]){
 item(stand,new T.CapsuleGeometry(.083,.62),0x5679a1,i*.094,.49,0)
 item(stand,new T.BoxGeometry(.16,.18,.29),0x162327,i*.096,.09,.045)
 item(stand,new T.CapsuleGeometry(.061,.43),0x202b35,i*.246,1.145,.03).rotation.x=-.21
}
item(stand,new T.CapsuleGeometry(.215,.29),0x23313c,0,1.15,0).scale.z=.69
item(stand,new T.SphereGeometry(.128),0xae7850,0,1.56,0)
item(stand,new T.SphereGeometry(.15,24,12,0,Math.PI*2,0,1.55),0xf7fbff,0,1.6,0)
item(stand,new T.CylinderGeometry(.16,.16,.018),0xffffff,0,1.6,.02)
pos(stand,2.85,.05,1.2)
for(let x of [-2.4,-1.5])for(let z of [-3,-1,1,3]){
 item(maintenance,new T.CylinderGeometry(.026,.026,2.86),0xaab8be,x,1.43,z)
 for(let h of [.54,1.73,2.44])item(maintenance,new T.CylinderGeometry(.024,.024,2),0xb4bec4,x,h,z-1).rotation.x=Math.PI/2
}
item(maintenance,new T.BoxGeometry(1,.06,6.5),0x99a7ad,-1.95,.55,0)
const scratch5=new T.Object3D()
async function load5(name){
 if(lib[name])return lib[name];
 const g=new T.Group();
 function part(k,geo,color,x=0,y=0,z=0){
   const o=item(g,geo,color,x,y,z);o.name=k;o.userData.home=o.position.clone();return o;
 }
 function lathe(ir,orr,h,segments=48){return new T.LatheGeometry([[ir,0],[ir,-h],[orr,-h],[orr,0],[ir,0]].map(p=>new T.Vector2(...p)),segments);}
 function instances(k,geo,color,n,position){
   const o=new T.InstancedMesh(geo,new T.MeshStandardMaterial({color,roughness:.6,side:T.DoubleSide}),n);
   for(let j=0;j<n;j++){const [x,y,z]=position(j);o.setMatrixAt(j,new T.Matrix4().makeTranslation(x,y,z));}
   o.name=k;o.userData.home=V();o.instanceMatrix.needsUpdate=true;g.add(o);return o;
 }
 if(name==='CT121-JBR'){
   part('Base',new T.BoxGeometry(24.5,.44,23.2),0x677983,0,-6.8,0);
   part('Deck',new T.BoxGeometry(24.5,.24,23.2),0x94a5b1,0,-.16,0);
   part('UpperDeck',new T.BoxGeometry(24.5,.23,23.2),0x879ba4,0,2.9,0);
   part('Shell',new T.BoxGeometry(.26,10,23.4),0x5a7380,-12.3,-1.8,0);
   part('Shell',new T.BoxGeometry(24.6,10,.26),0x5a7380,0,-1.8,-11.7);
   instances('Sparger',lathe(.06,.068,4,18),0x789fa9,2400,j=>[(j%60-29.5)*.36,0,(Math.floor(j/60)-19.5)*.50]);
   instances('Riser',new T.CylinderGeometry(.45,.45,8,22,true),0x2d958a,4,j=>[(j%2-.5)*18,-1.2,(Math.floor(j/2)-.5)*15]);
   instances('Mixer',new T.BoxGeometry(1.18,.16,.38),0xb9cbd0,4,j=>[(j%2-.5)*16,-6.38,(Math.floor(j/2)-.5)*15]);
 }else if(name==='Steam-Turbine'){
   const shaft=part('Rotor',new T.CylinderGeometry(.44,.44,8,36).rotateZ(Math.PI/2),0xa1adb5);
   for(let j=0;j<8;j++){
     const wheel=part('Rotor',new T.CylinderGeometry(1+.09*j,1+.09*j,.12,32).rotateZ(Math.PI/2),0xa88a55,-3.55+j);
     for(let i=0;i<15;i++){let a=i*2*Math.PI/15,blade=new T.Mesh(new T.BoxGeometry(.15,.43,.23),wheel.material);blade.position.set(0,Math.cos(a)*(1.14+.09*j),Math.sin(a)*(1.14+.09*j));blade.rotation.x=a;wheel.add(blade);}
   }
   part('Casing',new T.CylinderGeometry(2,2,8.5,48,1,true,0,Math.PI).rotateZ(Math.PI/2),0x657c8b).material.side=T.DoubleSide;
 }else{
   const used=name!=='Sparger-Pipe-New',pipe=part('Tube',lathe(used?.049:.06,.068,4),used?0xc8c3ad:0xaec4d0);
   pipe.material.side=T.DoubleSide;
 }
 return lib[name]=g;
}
const pipes=['Sparger-Pipe-New','Sparger-Pipe-Used','Sparger-Pipe-Used','Damage','Sparger-Pipe-New','Sparger-Pipe-Used','Sparger-Pipe-Used']
const look5=[
 [[-274,3,21,-228,12,5],[286,27,80,251,14,39],[199,3,88,274,19,65],[294,31,24,251,18,0]],
 [[-103,88,20,-206,16,-51],[247,91,-40,155,27,104],[316,98,-26,294,16,81]]]
function lens(){
 eye.aspect=innerWidth/innerHeight;eye.fov=[6,10,11,14].includes(mode)?79:44+Math.max(0,1-eye.aspect)*18;eye.updateProjectionMatrix()
}
function reset5(){
 lens();walking=false;document.body.classList.remove('walk');orbit.enabled=lab;orbit.autoRotate=false;orbit.enableDamping=false;orbit.update();orbit.enableDamping=true
 let v=pose6()|| (mode===3?[5.1,4.3,14,0,-.45,0]:mode===6?[[1.09,1.56,4.81,.42,.83,-.68],[.95,-3.47,4.65,0,-1.35,-1.2],[5.42,1.51,4.65,4.8,.99,-2],[.12,.53,1.29,.65,.05,.61]][sub]:mode===7?(part===4?[1.03,.24,2.42,0,-.75,0]:sub===1?[.29,.32,.31,0,0,0]:sub===2?[.17,-1.29,.33,0,-1.37,0]:[1.23,.38,2.15,0,-.81,0]):[9,5,19,0,0,0])
 eye.position.fromArray(v);orbit.target.fromArray(v,3)
 if(![6,10,11,14].includes(mode))eye.position.sub(orbit.target).multiplyScalar(Math.max(1,1.62/eye.aspect)**(mode===12?.06:pipe6()?.23:.65)).add(orbit.target)
 orbit.update()
}
function exterior(){
 if(mode===0)view(0)
 if(mode===1||mode===2){let v=look5[mode-1][sub];cam.position.fromArray(v);ctl.target.fromArray(v,3);ctl.update()}
}
function show5(){
 let inside=mode===6,assembly=assembly6()
 room.fog=inside?new T.FogExp2(0x151e20,.118):null
 room.background=new T.Color(inside?0x101719:0x152635)
 room.environment=scene.environment;room.environmentIntensity=inside?.36:.68
 fill.intensity=inside?.8:.72;key.intensity=inside?.58:1.82;edge.intensity=inside?.32:1.65
 pos(lamp,-2,inside&&sub===1?-2.8:1.84,-2);pos(warm,3,inside&&sub===1?-3:1.3,1)
 warm.visible=lamp.visible=inside;torch.visible=inside&&lightOn;key.castShadow=!inside&&quality>0&&!assembly
 fx.visible=active6();stand.visible=inside&&person&&sub!==1;maintenance.visible=inside&&scaffold&&sub!==1
 clip.normal.set(section===1?-1:0,section===2?-1:0,section===0?-1:0);if(mode===12){clip.normal.set(0,0,-1);cut=0;section=3}
 clip.constant=cut;update6()
 fx.traverse(o=>{if(!o.material)return;o.material.clippingPlanes=cover===0?[clip]:[];o.material.needsUpdate=true})
 rig.children.forEach((g,i)=>{
  g.position.set(0,0,0);g.rotation.set(0,0,0)
  if(pipe6()){g.position.set(part===4?(i? .19:-.19):0,0,0);if(sub===0&&mode!==12)g.rotation.z=innerWidth<680?-.08:-.48}
  g.children.forEach(o=>{
   let k=o.name,m=o.material,wall=['Shell','Frame','Mist'].includes(k)
   o.visible=true;o.position.copy(o.userData.home)
   if(assembly){
    
    if(wall&&cover===2)o.visible=false
    o.position.y+=explode*({UpperDeck:3,Riser:1,Deck:-.3,Sparger:-.3,Base:-3,Manifold:-1,Mixer:-3}[k]||0)
   }
   if(mode===3&&k!=='Casing'&&!run)o.rotation.x=0
   if(mode===3&&k==='Casing'){o.visible=topOpen;o.position.y-=explode*2}
   if(pipe6()&&part===2)m.color.setHex(0xe0d6ad)
   else if(pipe6())m.color.setHex(0xffffff)
   m.transparent=assembly&&wall&&cover===1;m.opacity=m.transparent?.13:1;m.depthWrite=!m.transparent
   m.clippingPlanes=(assembly&&cover===0||(pipe6()&&section===3))?[clip]:[]
   if(pipe6()){
    if(!o.userData.clean)o.userData.clean=m.normalScale.x
    m.normalScale.setScalar(part===2?1.85:o.userData.clean)
    if(part===2&&!o.userData.crust){
     let cp=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshStandardMaterial({color:0xe1dfcc,roughness:1}),850)
     for(let j=0;j<850;j++){
      let v=j*.47,h=-3.09+.31*Math.sin(v*3)+.31*Math.cos(79*v)
      scratch5.position.set(.065*Math.cos(v),h,.065*Math.sin(v))
      scratch5.scale.set(.003+.007*rnd(),.008+.019*rnd(),.006)
      scratch5.updateMatrix();cp.setMatrixAt(j,scratch5.matrix)
     }
     o.add(cp);o.userData.crust=cp
    }
    if(part===5&&!o.userData.scar){
     let ring=item(o,new T.CylinderGeometry(.0648,.0648,.14,48,1,true,-.8,1.9),0xc1b190,0,port+.115,0)
     o.userData.scar=ring
    }
    if(part===6&&!o.userData.block)o.userData.block=item(o,new T.CylinderGeometry(.041,.044,.037,36),0xd7bd90,.014,-.034,0)
    if(o.userData.scar)o.userData.scar.visible=part===5
    if(o.userData.block)o.userData.block.visible=part===6
    if(o.userData.crust){o.userData.crust.visible=part===2;o.userData.crust.material.clippingPlanes=m.clippingPlanes}
   }
   m.clipShadows=true;m.needsUpdate=true
  })
 })
 r.shadowMap.needsUpdate=true
}
let loading6=false
async function go5(i,legacy=false){
 if(E.active)E.close()
 if(!legacy&&(i===5||i===18||i>=30)){if(guiding)$('learn').click();rev++;loading6=false;mode=i;lab=true;stop();walking=false;ctl.enabled=orbit.enabled=false;document.body.classList.remove('walk','seven');document.body.classList.add('lab','eight');document.querySelector('aside').hidden=true;menu7();E.open(i);return}
 
 loading6=true
 let id=++rev
 if(guiding)$('learn').click()
 if(mode!==i){sub=0;part=0;section=0;explode=0;cut=.91;cover=0;turn=false;run=i>=8&&i!==15;init6(i)}
 mode=i;lab=![0,1,2,4].includes(i)
 $('mode').selectedIndex=i;document.body.classList.toggle('lab',lab);document.body.classList.remove('walk')
 $('pick').textContent='';clear5();$('story').hidden=true;document.querySelector('aside').hidden=true
 stop();walking=false;ctl.enabled=!lab;orbit.enabled=lab;r.localClippingEnabled=lab;r.shadowMap.needsUpdate=true
 document.body.classList.toggle('seven',i>=18)
 if(i>=18){loading6=false;ui7.classList.toggle('fold',innerWidth<=970||innerHeight<=510);playing7=false;menu7();$('tray').replaceChildren();enter7();return}
 if(!lab){loading6=false;r.toneMappingExposure=modes[env][5];$('tray').innerHTML='';if(mode===4){$('learn').click();choose(2,0)}else exterior();ui5();return}
 $('pick').textContent=L('3Dモデルを準備中…|Loading model…')
 try{
 let names=i===3?['Steam-Turbine']:pipe6()?(part===4?[pipes[0],pipes[1]]:[pipes[part]]):['CT121-JBR']
 let groups=await Promise.all(names.map(load5));if(id!==rev)return
  loading6=false;rig.clear();rig.add(...groups);if(i===17)$('story').hidden=false;$('pick').textContent=''
 r.toneMappingExposure=i===6?1.38:.91;prepare6();show5();reset5();ui5()
 }catch(e){$('pick').textContent='Load error '+e.message;console.error(e)}
}
function set5(i){auto=i===4;mobile6=i===5;qualitySet(auto?(innerWidth<760?1:2):mobile6?1:i===6?3:i);if(i===6){density=1.15;size()}if(mobile6){density=.8;size()}if(!E.active&&lab&&mode<18)show5();$('quality').selectedIndex=i;r.shadowMap.needsUpdate=true}
function labDraw(now){if(E.active)return E.draw(now);if(loading6)return; if(mode>=18)return frame7(now)
 let dt=Math.max(0,Math.min(.4,(now-last)*.001));last=now
 if(!walking)orbit.update(dt)
 if(run)tick+=dt*state6.speed
 if(mode===3&&run)for(let o of rig.children[0]?.children||[])if(o.name!=='Casing')o.rotation.x=tick*1.9
 if(render6(now))return
 if(mode===6){torch.position.copy(eye.position);eye.getWorldDirection(torch.target.position).add(eye.position)}
 room.environment=scene.environment
 lod6()
 r.render(room,eye);frame5++;nf++
 if(now-st>1600){let f=nf*1000/(now-st);if(fps)$('fps').textContent=f.toFixed(1)+' FPS'
 if(auto&&!test&&st){density=T.MathUtils.clamp(density+(f<21?-.07:f>52?.04:0),.67,1);size()}nf=0;st=now}
}
const chapters=[
'神戸発電所の外観を参考にした展示模型です。上のメニューで吸収塔やタービンに移動できます。|Explore the harbour, then choose the reactor or turbine above.',
'構内の高さから配管ラックや鉄骨を観察できます。|View structural steel and utility bridges at ground level.',
'屋上の高さから建屋・サイロ・煙突の位置関係を観察できます。|Observe the silos, stacks and halls from roof level.',
'蒸気のエネルギーを回転に変える動翼を観察します。端に向かって翼が長くなる様子に注目してください。|Observe how the moving blades grow longer toward the exhaust ends.',
'排ガスの処理工程をたどります。|Explore flue gas treatment.',
'CT-121では排ガスを吸収液に吹き込みます。断面を動かすと、上下の空間をつなぐ管が見えます。|In CT-121, gas is injected into slurry. Move the section to inspect both decks.',
'上段の開口部と下段の管の並びを見比べてください。緑の太い筒はガスライザーと仮定しています。|Compare upper openings with hanging tubes below. Green columns are interpreted as gas risers.',
'新品にも側面の規則的な穴があります。損傷例の不規則な穴は洗浄時の損傷を説明するための仮想例です。|Even new tubes have regular side holes. The irregular damaged area is illustrative.',
'橙は未処理ガス、水色は処理後のガス、白はスラリーの流れを示します。軌跡と気泡は原理説明用です。|Orange shows incoming gas, cyan treated gas and ivory slurry. Paths and bubbles are illustrative.',
'二酸化硫黄を吸収し、酸化・中和を経て石膏が析出します。|SO₂ is absorbed and oxidised. Neutralisation and crystallisation yield gypsum.']
const lessons=['排ガスが細い管を下り、液中に気泡をつくります。|Flue gas descends through spargers and forms bubbles.','気泡と吸収液が接触し、SO₂が液に溶け込みます。|SO₂ dissolves where gas bubbles contact the liquid.','空気中の酸素が酸化を促し、石灰石が酸を中和します。|Oxygen promotes oxidation and limestone neutralises the acid.','石膏の結晶が生じます。処理後のガスは太い管を上昇します。|Gypsum crystallises. Treated gas rises through larger pipes.']
const states=['新品|New','使用済み|Used','付着物|Deposit','損傷例|Damage','新旧比較|Compare','摩耗例|Wear','部分閉塞|Partial plug']
function ui5(){if(E.active)return;
 menu7()
 if(mode>=18){$('tray').replaceChildren();forms7();dirty7=true;return}
  let box=$('tray');box.replaceChildren();panel6()
 const btn=(s,f,on=false)=>{let b=document.createElement('button');b.textContent=L(s);b.onclick=f;b.classList.toggle('on',on);box.append(b);return b}
 const range=(s,a,b,v,f)=>{let l=document.createElement('label');l.textContent=L(s);let e=document.createElement('input');Object.assign(e,{type:'range',min:a,max:b,step:.01,value:v});e.oninput=()=>f(+e.value);l.append(e);box.append(l)}
 const select=(list,k,f)=>{let e=document.createElement('select');e.replaceChildren(...list.map(v=>new Option(L(v))));e.selectedIndex=k;e.onchange=()=>f(e.selectedIndex);box.append(e)}
 const refresh=()=>{show5();ui5()}
 $('help').textContent=($('story').hidden?'＋ ':'− ')+L('解説|Guide')+'   /   '+['SITE','GROUND','ROOF','ROTOR','FLOW','CT-121','JBR','PIPE','LIVE','TOUR','FLOW','MIX','SEAL','SO₂','SERVICE','COMPARE','LAB','GUIDE'][mode]
 $('story').innerHTML='<div id="badge">KOBE   /   '+('0'+(mode+1)).slice(-2)+'</div><h2>'+L(modes5[mode])+'</h2><p>'+L(chapters[mode])+'</p>'+(false?'<p>'+L(lessons[sub])+'</p><p>CaCO₃ + SO₂ + ½O₂ + 2H₂O<br>→ CaSO₄·2H₂O + CO₂</p>':'')+'<small>'+L('A 写真参考　B 公開資料　C 推定|A Photo   B Literature   C Inferred')+'<br>'+L('外観 A＋C ・ 原理 B ・ 寸法と配置 C|Appearance A+C · Principle B · Layout C')+'</small>'
 if(mode===1||mode===2){
 let opts=mode===1?['架台|Frame','脱硫|JBR','配管|Pipes','集じん|ESP']:['煙突|Stacks','サイロ|Silos','海側|Shore']
 opts.forEach((v,i)=>btn(v,()=>{sub=i;exterior();ui5()},sub===i));box.style.bottom='108px'}else box.style.bottom=''
 if(!lab){
  if(mode===0){
   box.style.bottom='108px'
   btn('CT-121　吸収塔へ →|Explore CT-121 →',()=>go5(5),true)
  }
  return
 }
 if(mode===6){
 select(['上段|Upper','下段|Lower','通路|Aisle','床面|Deck'],sub,i=>{sub=i;reset5();refresh()})
 btn('ライト|Light',()=>{lightOn=!lightOn;refresh()},lightOn)
 btn('自由移動|Walk',()=>{walking=!walking;orbit.enabled=!walking;document.body.classList.toggle('walk',walking);ui5()},walking)
 if(walking)for(let [k,v] of [['↑',.42],['↓',-.42]])btn(k,()=>move5(v)).className='step'
 if(sub!==1){btn('人物|Scale',()=>{person=!person;refresh()},person);btn('足場|Scaffold',()=>{scaffold=!scaffold;refresh()},scaffold)}
 btn('管の詳細 ↗|Tube ↗',()=>go5(7))
 }
 if(pipe6()&&mode!==12){
 select(states,part,i=>{part=i;sub=0;go5(mode)})
 select(['全体|Whole','管端|Rim','加工穴|Ports'],sub,i=>{sub=i;show5();reset5();if(part===4&&i!==0){part=0;go5(7)}})
 btn('断面|Section',()=>{section=section===3?0:3;cut=0;refresh()},section===3)
 if(part===4)btn('左 新品 ／ 右 使用済み|Left new / right used',()=>{})
 }
 if(mode===3){btn('ケーシング|Casing',()=>{topOpen=!topOpen;refresh()},topOpen);range('分解|Separate',0,1,explode,v=>{explode=v;show5()})}
 if(assembly6()&&mode!==9){
 select(['縦断面 Z|Section Z','縦断面 X|Section X','横断面 Y|Section Y','透明|Glass','外壁なし|Open','外観|Shell'],cover?cover+2:section,i=>{cover=i>2?i-2:0;section=i%3;cut=section===2?.25:1.49;refresh()})
 if(!cover)range('断面|Cut',-12,12,cut,v=>{cut=v;clip.constant=v;update6();r.shadowMap.needsUpdate=true})
 if(mode===5){range('分解|Explode',0,1,explode,v=>{explode=v;show5()});btn('内部へ ↗|Enter ↗',()=>go5(6));btn('運転へ ↗|Run ↗',()=>go5(8))}
 if(mode===8)btn('流れの色|Legend',()=>{$('story').hidden=!$('story').hidden;ui5()})
 if(false)select(['1　気泡|1 Bubbles','2　吸収|2 Absorption','3　酸化・中和|3 Oxidation','4　晶析|4 Crystallisation'],sub,i=>{sub=i;$('story').hidden=false;ui5()})
 }
 if(mode===3||active6())btn(run?'Ⅱ 一時停止|Ⅱ Pause':'▶ 再生|▶ Play',()=>{run=!run;ui5()},run)
 extra6(btn,select,refresh);if(!walking)btn('周回|Orbit',()=>{orbit.autoRotate=!orbit.autoRotate;ui5()},orbit.autoRotate)
 btn('視点リセット|Reset',()=>{reset5();ui5()})
}
const ray5=new T.Raycaster(),names5={Shell:'外壁|Shell',Aisle:'点検通路|Walkway',Frame:'外部架台・ダクト|Frame / duct',Riser:'緑の筒・ガスライザーと推定|Possible gas riser',Sparger:'スパージャーパイプ|Gas sparger',Deck:'下部デッキ|Lower deck',UpperDeck:'上部デッキ|Upper deck',Manifold:'分岐配管|Manifold',Base:'反応槽底面|Basin floor',Mixer:'撹拌機|Agitator',Rotor:'ローター|Rotor',Casing:'下部ケーシング|Lower casing',Vanes:'動翼|Moving blade',Tube:'スパージャーパイプ|Gas sparger',Damage:'損傷イメージ|Illustrative damage'}
function clear5(){if(highlight)highlight.emissive.setHex(0);highlight=null;clearTimeout(until)}
function move5(d){eye.translateZ(-d);eye.position.clamp(V(-12,sub===1?-7:.16,-11.4),V(12,sub===1?-.28:2.86,11.4));eye.getWorldDirection(orbit.target).add(eye.position)}
canvas.addEventListener('pointerdown',e=>{look=[e.clientX,e.clientY,0];if(walking)canvas.setPointerCapture(e.pointerId)})
canvas.addEventListener('pointermove',e=>{if(!look)return;let x=e.clientX-look[0],y=e.clientY-look[1];look=[e.clientX,e.clientY,look[2]+Math.abs(x)+Math.abs(y)]
 if(walking){eye.rotation.order='YXZ';eye.rotation.y-=x*.004;eye.rotation.x=T.MathUtils.clamp(eye.rotation.x-y*.004,-1.53,1.53);move5(0)}})
canvas.addEventListener('pointerup',e=>{
 let ok=look&&look[2]<6;look=null;if(E.active){if(ok)E.pick(e);return}if(!ok||!lab||mode>=18)return
 ray5.setFromCamera(new T.Vector2(2*e.clientX/innerWidth-1,1-2*e.clientY/innerHeight),eye)
 let h=ray5.intersectObjects(rig.children,true).find(h=>h.object.name&&h.object.visible&&(!h.object.material.clippingPlanes?.length||clip.distanceToPoint(h.point)>=0))
 if(!h)return;if(pick6(h)||!h.object.material.emissive)return;clear5();highlight=h.object.material;highlight.emissive.setHex(0x07574b)
 $('pick').textContent=L(names5[h.object.name.replace(/[0-9]+$/,'')]||h.object.name)
 until=setTimeout(()=>{clear5();$('pick').textContent=''},2300)
})
window.addEventListener('keydown',e=>{if(!walking)return;let k=e.key.toLowerCase();if(k==='a'||k==='d')eye.translateX(k==='a'?-.21:.21);move5(k==='w'?.23:k==='s'?-.23:0)})
function setup5(){
 let reset=()=>{if(lab)reset5();else exterior()}
 $('shot').onclick=()=>{draw();let a=document.createElement('a');a.download='Kobe-V9-'+(mode+1)+'.png';a.href=canvas.toDataURL();a.click()}
 $('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.()

 $('mode').onchange=e=>go5(e.target.selectedIndex);$('help').onclick=()=>{$('story').hidden=!$('story').hidden;ui5()}
 $('view').addEventListener('change',()=>{if(mode!==0){go5(0)}})
 let lang=$('lang').onclick;$('lang').onclick=()=>{lang();ui5()}
 let learn=$('learn').onclick;$('learn').onclick=()=>{learn();if(!guiding&&mode===4){mode=0;ui5()}}
 addEventListener('resize',()=>E.active?E.fit():mode>=18?enter7():lens());set5(4);ui5()
 if(test){window.go5=go5;window.env5=environment;window.ang5=(x,y,z,a,b,c)=>{cam.position.set(x,y,z);ctl.target.set(a,b,c);ctl.update()}}
 buttons.forEach((b,i)=>{if(i===1||i===3){let old=b.onclick;b.onclick=()=>{old();let k=document.createElement('button');k.textContent=L('内部へ ↗|Enter ↗');k.onclick=()=>go5(i===1?5:3);$('info').append(k)}}})
 if(test)window.inspect5=()=>({mode,calls:r.info.render.calls,tri:r.info.render.triangles,lab,ready:rig.children.length})
}

const lite6=false,pipe6=()=>[7,12,15].includes(mode),assembly6=()=>lab&&!pipe6()&&mode!==3,active6=()=>mode>=8&&mode!==15&&(mode!==14||!dry6)
let mobile6=false,dry6=true,stage6=-1,travel=0,duration=60,follow=true,sel6=0,id6=1,formOpen=false,display6=0,hot6=false
const defaults6={power:360,q:1000000,temp:50,pressure:101.325,level:-3.22,rpm:18,count:4,air:100,lime:100,ph:5,spray:100,opacity:52,dots:75,speed:1,ppm:800,eta:95}
let state6={...defaults6}
function calc6(){
 const s=state6,q=s.q/2400,v=q/3600/(Math.PI*.060**2)*(273.15+s.temp)/273.15*101.325/s.pressure,mol=s.q*s.ppm*1e-6/22.414*s.eta/100
 return {q,v,gypsum:mol*172.17,lime:mol*100.09,exit:s.ppm*(1-s.eta/100)}
}
const port=-1.646*4/1.858,origin6=[.14375,.16428571]
const hum=new T.Group(),micro=new T.Group(),chem6=new T.Group();fx.add(hum,micro,chem6)
const S6=(parent,g,color,opacity=1)=>{const m=item(parent,g,color,0,0,0);Object.assign(m.material,{transparent:opacity<1,opacity,depthWrite:opacity===1,side:T.DoubleSide});return m}
const pool=S6(hum,new T.BoxGeometry(24.34,1,22.97),0x336c67,.34)
const slice6=S6(hum,new T.PlaneGeometry(1,1),0x386b65,.27)
const liquid6=S6(micro,new T.CylinderGeometry(.0558,.0558,1,56),0x259783,.87)
const local6=S6(micro,new T.CylinderGeometry(.36,.36,1,72,1,true),0x448c85,.10)
const film6=S6(micro,new T.RingGeometry(.064,.36,96,10).rotateX(-Math.PI/2),0x6aa997,.23)
const surf=S6(hum,new T.PlaneGeometry(24.3,22.96,188,180).rotateX(-Math.PI/2),0x8bb9ab,.76)
surf.material.roughness=.23
const U6={uT:{value:0},uLift:{value:1},uMix:{value:1}}
surf.material.onBeforeCompile=s=>{
 Object.assign(s.uniforms,U6)
 s.vertexShader='uniform float uT,uLift,uMix; varying vec3 seaP;\n'+s.vertexShader.replace('#include <begin_vertex>',`vec3 transformed=position;
 float x=position.x,z=position.z;
 float a=5.*x+uT*2.7+sin(3.*z-uT);
 float b=7.*z-uT*3.4+sin(4.*x);
 transformed.y=.053*sin(a)*cos(b)*uLift+.03*sin(length(abs(position.xz)-6.)*3.-uT*4.)*uMix;
 seaP=transformed;`)
 s.fragmentShader=`varying vec3 seaP;uniform float uT,uLift;
 float hash6(vec2 p){return fract(sin(dot(mod(p,128.),vec2(45.31,83.79)))*3721.73);}
 float noise6(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash6(i),hash6(i+vec2(1,0)),f.x),mix(hash6(i+vec2(0,1)),hash6(i+1.),f.x),f.y);}
 `+s.fragmentShader.replace('#include <color_fragment>',`vec2 w=seaP.xz*3.;
 float f6=noise6(w+uT*.63)*.52+noise6(w*4.-uT*.95)*.3+noise6(w*15.+uT)*.18;
 diffuseColor.rgb=mix(vec3(.047,.17,.144),vec3(.91,.98,.86),smoothstep(.32,.74,f6+seaP.y)*uLift);`).replace('#include <normal_fragment_maps>',`normal=normalize(normal+vec3(.19*sin(w.x*3.+f6*6.),.14*cos(w.y*4.+f6*8.),.03));`)
}
let points6=[],mainPipe,closePipe,wheel6,mat6=new T.Matrix4(),spt6=V()
function prepare6(){
 if(!assembly6())return
 const g=rig.children[0]
 mainPipe=g.children.find(o=>o.name==='Sparger');wheel6=g.children.find(o=>o.name==='Mixer')
 if(!mainPipe.userData.old){
  const o=mainPipe;o.userData.old=o.geometry
  let geo=new T.LatheGeometry([[.060,0],[.060,-4],[.0638,-4],[.0638,-.04],[.086,-.037],[.086,0],[.060,0]].map(p=>new T.Vector2(...p)),10)
  let cols=[];for(let i=0;i<geo.attributes.position.count;i++){let c=i%7<2?.08:.9;cols.push(c,c,c)}
  geo.setAttribute('color',new T.Float32BufferAttribute(cols,3));o.geometry=geo
  for(let i=0;i<2400;i++){o.getMatrixAt(i,mat6);points6.push(V().setFromMatrixPosition(mat6))}
  closePipe=new T.InstancedMesh(o.userData.old,o.material,128);closePipe.name='Port';closePipe.userData.home=V();closePipe.frustumCulled=false;g.add(closePipe)
  o.castShadow=false
  o.material=new T.MeshBasicMaterial({vertexColors:true,side:T.FrontSide})
  const colors=geo.attributes.color
  for(let i=0;i<colors.count;i++){
   let k=i%7,attr=geo.attributes.position
   let f=k<2?.07:.32+.16*Math.cos(Math.atan2(attr.getX(i),attr.getZ(i))+.8)
   colors.setXYZ(i,f*.9,f*.97,f*.95)
  }
  o.renderOrder=1
  for(let j of g.children)if(j.name==='Deck'||j.name==='Riser'||j.name==='UpperDeck')j.castShadow=false
  createPoints6()
 }
}
let lastEye=V(200,200,200),indexes=[]
function lod6(){
 if(!assembly6()||!mainPipe||!closePipe||!rig.visible)return
 if(lastEye.distanceToSquared(eye.position)<.09&&!hot6)return
 hot6=false;lastEye.copy(eye.position)
 let far=0,n=0;indexes=[];closePipe.userData.ids=[]
 for(let i=0;i<2400;i++){
  const p=points6[i];mat6.makeTranslation(p.x,0,p.z)
  if(n<128&&Math.hypot(p.x-eye.position.x,p.z-eye.position.z,Math.max(0,eye.position.y,-4-eye.position.y))<1.68){
   closePipe.setMatrixAt(n++,mat6);closePipe.userData.ids.push(i)
  }else{mainPipe.setMatrixAt(far++,mat6);indexes.push(i)}
 }
 mainPipe.count=far;mainPipe.instanceMatrix.needsUpdate=true;closePipe.count=n;closePipe.instanceMatrix.needsUpdate=true;mainPipe.frustumCulled=false
}
function pick6(h){
 if(!['Port','Sparger'].includes(h.object.name))return false
 id6=1+(h.object===closePipe?closePipe.userData.ids:indexes)[h.instanceId]
 $('pick').textContent='#'+id6+'   Ø 120 mm  ·  4 m  ·  '+calc6().v.toFixed(2)+' m/s   ↗ '+L('単体表示|Inspect')
 $('pick').style.pointerEvents='auto';$('pick').onclick=()=>go5(7)
 clearTimeout(until);until=setTimeout(()=>{$('pick').textContent='';$('pick').style.pointerEvents='none'},4500);return true
}
const gpu6=[]
function spray6(group,amount,type){
 const geo=new T.BufferGeometry(),attr=new Float32Array(3*amount)
 for(let j=0;j<amount;j++){
 let p=points6[j%2400]||{x:0,z:0};attr.set([p.x,p.z,j+.5],3*j)}
 geo.setAttribute('position',new T.BufferAttribute(attr,3))
 const u={...U6,level:{value:-3.22},rate:{value:1},size:{value:300},trans:{value:.9},port:{value:port}}
 const m=new T.ShaderMaterial({uniforms:u,clipping:true,transparent:true,depthWrite:false,
 vertexShader:`#include <clipping_planes_pars_vertex>
 uniform float level,uT,uLift,rate,size,port,trans;
 varying float fade; varying vec3 tint;
 void main(){
 float j=position.z;
 float seed=fract(j*.618034),b=fract(j*.13951),k=fract(j*.33121);
 float f=fract(b+uT*(.66+.81*k)*rate);
 float a=6.2831853*floor(10.*seed)/10.;
 vec2 dir=vec2(sin(a),cos(a));
 vec3 p=vec3(position.x,port,position.y);
 float rad=.021;fade=.77;tint=vec3(.81,1.,.96);
 ${type===0?`p.xz+=dir*(.065+.051*(1.-exp(-12.*f)))+vec2(sin(f*10.+j),cos(f*11.+j))*.013*f;
 p.y+= (level-port+.11)*pow(f,1.8);rad=(.009+.024*k)*uLift;fade*=1.-smoothstep(.78,1.,f);`:
 type===1?`p.xz=dir*(.062+.115*(1.-exp(-7.*f)))+vec2(cos(j+f*10.),sin(j+f*11.))*(.003+f*.032);
 p.y+= (level-port+.04)*pow(f,2.)+.007*(k-.5);rad=(.0016+.004*k)*uLift;fade=1.-smoothstep(.84,1.,f);tint=mix(vec3(1.,.51,.13),tint,smoothstep(.02,.44,f));`:
 type===2?`p.y=mix(0.,port,f);rad=.005;tint=vec3(1.,.54,.13);p.xz=dir*.04*b;`:
 type===3?`p.xz=vec2(floor(seed*11.)*2.-10.,floor(k*11.)*2.-10.)+dir*f*.19;p.y=mix(-4.58,level,f);rad=.016;tint=vec3(.34,.79,1.);`:
 type===4?`p.xz=vec2(-11.85,floor(k*11.)*2.-10.)+dir*.16*f;p.y=2.32-2.22*f*f;rad=.012;fade=.65;`:
 `p.y=mix(1.6,port,f);rad=.023;tint=vec3(1.,.53,.1);`}
 vec4 mvPosition=modelViewMatrix*vec4(p,1.);
 gl_Position=projectionMatrix*mvPosition;
 gl_PointSize=clamp(rad*size/max(.01,-mvPosition.z),1.,42.);
 fade*=trans;
 #include <clipping_planes_vertex>
 }`,fragmentShader:`#include <clipping_planes_pars_fragment>
 varying float fade;varying vec3 tint;
 void main(){
 #include <clipping_planes_fragment>
 vec2 p=gl_PointCoord*2.-1.;float d=length(p);if(d>1.)discard;
 float shine=pow(max(0.,1.-length(p+vec2(.28,.35))),8.);
 gl_FragColor=vec4(tint*(.64+.36*d)+shine,fade*(.43+.53*smoothstep(.52,.85,d)+shine)*(1.-smoothstep(.86,1.,d)));
 }`})
 let obj=new T.Points(geo,m);obj.frustumCulled=false;group.add(obj);gpu6.push({obj,u,amount,type})
}
function createPoints6(){
 spray6(hum,50000,0);spray6(hum,4000,3);spray6(hum,2000,4);spray6(hum,10000,5)
}
spray6(micro,2600,1);spray6(micro,220,2)
const trail6=[]
function route6(g,c,list,n,rad,kind,loop=false){
 const track=new T.CurvePath()
 for(let i=1;i<list.length;i++)track.add(new T.LineCurve3(V(...list[i-1]),V(...list[i])))
 const line=new T.Mesh(new T.TubeGeometry(track,100,rad*.22,5,false),new T.MeshBasicMaterial({color:c,transparent:true,opacity:.52,depthWrite:false}))
 const dots=new T.InstancedMesh(new T.IcosahedronGeometry(rad,1),new T.MeshBasicMaterial({color:c}),n)
 dots.frustumCulled=false;g.add(line,dots);trail6.push({dots,line,track,n,kind})
}
for(let x of [-9.2,-4.6,0,4.6,9.2]){
 route6(hum,0xff9228,[[-15.6,1.1,0],[x+.14375,1.1,0],[x+.14375,1.1,origin6[1]],[x+.14375,port,origin6[1]]],36,.042,'gas')
 route6(hum,0x24e6ff,[[x+.14375,-3.03,.29],[x+.14375,-1.45,.29],[x+1.15,-.56,1.15],[x+1.15,4,1.15],[x+1.15,4,0],[15.7,4,0]],49,.06,'gas')
}
for(let x of [-6,6])for(let z of [-6,6]){
 let pts=[]
 for(let j=0;j<=64;j++){let a=2*Math.PI*j/64;pts.push([x+Math.cos(a)*2.32,-5.73+.84*Math.sin(2*a),z+Math.sin(a)*2.32])}
 route6(hum,0x69ead2,pts,21,.043,'mix')
}
route6(hum,0xfff1cd,[[-10,-6.1,10],[-10,-6.1,13],[-10,2.62,13],[-10,2.62,11.83],[-11.85,2.62,11.83],[-11.85,2.62,-11]],45,.048,'spray')
route6(micro,0xff9944,[[0,-2.87,0],[0,port,0],[.09986,port,-.03245],[.143,port+.018,-.046]],26,.0032,'gas')
const crystals=new T.InstancedMesh(new T.OctahedronGeometry(.044),new T.MeshStandardMaterial({color:0xfff1cf}),1300)
crystals.frustumCulled=false;hum.add(crystals)
const grain=new T.InstancedMesh(new T.OctahedronGeometry(.04),new T.MeshStandardMaterial({color:0xffefd2}),110)
grain.frustumCulled=false;chem6.add(grain)
for(let i=0;i<4;i++){
 const cluster=new T.Group();chem6.add(cluster)
 for(let j=0;j<[3,2,5,8][i];j++){
  let a=j*2.4
  item(cluster,new T.SphereGeometry(j?.079:.114,20,14),j?0xfd825c:[0xeab946,0x64bcee,0xffffff,0x76ead2][i],j?.151*Math.sin(a):0,j?.135*Math.cos(a):0,j?.035*j:0)
 }
}
chapters.splice(9,1,
'60秒または180秒でガスの経路を追います。入口側と出口側をつなぐのは吸収液中の気泡です。|Follow the gas through the slurry in 60 or 180 seconds.',
'循環配管と散水位置は仮説です。下部の青い粒は酸化空気、白い粒は固形物です。|Assumed wash circuit. Blue is oxidation air, white represents solids.',
'撹拌機を4台と仮定。回転数と台数で流れが変わります。|Four illustrative mixers. Adjust RPM and active count.',
'管内に吸収液が残ります。ガスは主に側面から噴出し、液中を上昇します。穴は仮に10個、約25 mm。|The liquid seals the open bottom. Gas leaves through the side ports. Assumed 10 × 25 mm.',
'反応を4段階に分けた模式図です。粒子数は実際の化学量論を表しません。|Four schematic stages. Particle counts are illustrative.',
'排液した点検状態と運転中を同じ視点で比較します。|Compare drained and operating conditions from the same angle.',
'設計上の孔、洗浄時の損傷例、付着物を比較します。|Compare regular ports, illustrative wash damage and deposits.',
'出力比例、均等分配を仮定。ppmは湿り未換算。出口濃度と生成量は仮定した除去率に基づきます。|Linear load and uniform flow. Wet ppm, no O₂ correction. Removal is assumed.',
'各工程を選ぶと対応する位置に移動します。番号は説明用の順序です。|Choose a stage for a guided view. Explanatory sequence only.')
const tour6=[
'発電所を海側から眺める|Harbour overview','ボイラーに接近|Boiler house','燃焼で排ガスが生じる|Combustion gas','脱硝装置で NOx を低減|NOx reduction','電気集じん装置で灰を捕集|Fly ash collection','大型煙道を通る|Main duct','増湿冷却・液滴と接触|Cooling spray','吸収塔の外観|Absorber shell','入口ダクト|Inlet duct','未処理ガスを分配|Inlet plenum','2,400 本の取付部|2,400 inlets','１本に接近|One sparger','管内を下降|Down the bore','管内液面と液封|Liquid seal','側面の孔から噴出|Side discharge','微細な気泡が生じる|Bubble formation','気泡層を通過|Froth layer','SO₂ が液中へ|SO₂ absorption','液面からガスが離脱|Disengagement','太いライザ管を上昇|Up the riser','出口プレナムに集合|Outlet plenum','同伴する液滴を捕集|Mist removal','出口煙道へ|Outlet duct','煙突を上昇|Up the stack','上空へ放出|Discharge']
const study6=['燃焼|Combustion','脱硝|DeNOx','集じん|ESP','煙道|Duct','冷却|Cooling','流入|Inlet','分流|Distribution','下降|Descent','液封|Seal','側面噴射|Ports','気泡|Bubbles','フロス層|Froth','吸収|Absorption','酸化|Oxidation','中和|Neutralisation','晶析|Crystals','撹拌|Mixing','上昇管|Risers','ミスト除去|Demisting','煙突|Stack','石膏回収|Gypsum']
const all6=[10,5,42,0,-1,0],side6=[2,-1.4,32,0,-1.5,0],seal6=[.22,-3.50,1.26,0,-3.57,0],mixer6=[-3.05,-5.23,-2.88,-6,-6.32,-6]
const poses6=[
[-510,350,740,0,12,0],[-216,175,266,-90,40,-5],[-153,115,92,-90,50,-5],[115,130,198,104,46,0],[236,82,107,251,28,0],[300,70,104,294,23,12],
[-10,1,1,-11.85,2.33,0],[-25,7,31,0,0,0],[-16,1.1,0,-10,1,0],[-11.72,1.3,0,1,1,0],[0,1.99,6,.1,.05,0],[.16,.4,.19,.14375,0,.16428571],[.14375,-.4,.16428571,.14375,-3.5,.16428571],seal6,[.14,-3.54,.11,0,-3.54,0],[.207,-3.49,.168,.09,-3.51,0],[.98,-2.38,.95,.86,-3.34,.9],[.57,-2.84,.68,.69,-3.24,.42],[.99,-1.66,1,1.15,-.5,1.15],[1.15,.1,1.15,1.15,4,1.15],[.77,4,1,10,4,0],[11.6,4.1,.32,14,3.98,0],[15.53,4.13,.54,13,4,0],[391,132,202,345,98,110],[611,259,410,345,149,110]]
const steps6=[2,3,4,5,6,9,10,12,13,14,15,16,17,16,16,16,16,19,21,23,16]
let lesson6=0
function pose6(){
 if(mode===6)return [[.23,1.48,10.96,1.67,.68,4],[.61,-6.12,10.45,-1,-3.02,1],[-11.82,1.36,-5.1,-11.85,1.28,1.4],[.46,.42,.94,.14375,0,.33]][sub]
 if(mode===12)return seal6
 if(pipe6())return sub===1?[.12,.16,.17,0,-.043,0]:sub===2?[.139,port+.043,.184,0,port,0]:[1.1,-1.4,5.65,0,-2,0]
 if(mode===11)return mixer6
 if(mode===13)return [0,.64,2.96,0,0,0]
 if(mode===10)return [-.3,-4.85,6,-5,-5.5,-5]
 if(mode===14)return [.61,-5.4,8.35,-1,-3.02,1]
 if(mode===9||mode===17)return all6
 if(assembly6())return mode===5?all6:side6
}
function init6(i){
 if(i===15)part=4
 if(i===14)dry6=true
 if([6,10,11,14].includes(i))cover=3
 if(i===9||i===17){stage6=-1;travel=0;follow=true;lesson6=0}
 if(i===13)cover=2
 formOpen=i===16
}
function update6(){
 hot6=true
 const tour=mode===9||mode===17
 micro.visible=mode===12||tour&&stage6>=13&&stage6<=15
 chem6.visible=mode===13
 hum.visible=!micro.visible&&!chem6.visible
 if(rig.children[0])rig.visible=!chem6.visible&&!(tour&&micro.visible)
 const inside=mode===6||mode===10||mode===11||mode===14
 if(mode===10||mode===11||mode===14){
 room.fog=new T.FogExp2(0x132c2b,.074)
}
 if(inside&&mode!==6){lamp.visible=warm.visible=true;pos(lamp,-5,-4,-4);pos(warm,4,-5,5);key.intensity=.35}
 if(mode===6){
  pos(lamp,-2,sub===1?-5:1.6,6);pos(warm,2,sub===1?-4.6:1.46,8)
  if(sub===1)torch.intensity=26;else torch.intensity=11
 }
 if(micro.visible||chem6.visible)room.background=new T.Color(0x081b29)
 if(mode===12||mode===13||tour&&micro.visible){cover=2;hum.visible=false}
 if(mode===12)for(let o of rig.children[0].children)o.material.transparent=false
 if(mode===14&&dry6)maintenance.visible=false
}
const focus6=new T.Group();room.add(focus6)
function applyPose6(k,t=0){
 const tour=mode===9||mode===17
 const site=(k<6||k>22)&&!lite6
 const p=site||k>=6&&k<=22?poses6[k]:all6
 const c=site?cam:eye,ctrl=site?ctl:orbit;ctl.enabled=site&&!follow;orbit.enabled=!site&&!follow
 if(stage6!==k){
  stage6=k;cover=k===7?3:k===10?0:3;cut=9;section=0;show5()
  if(k>=13&&k<=15){focus6.visible=true;pos(focus6,0,0,0)}
  if(k!==7&&k>=6&&k<=22){
   room.background=new T.Color(0x0a1d29)
   key.intensity=1.2;lamp.visible=warm.visible=true;pos(lamp,...p);pos(warm,1,-1,0)
  }
 }
 if(follow){
 c.position.fromArray(p);ctrl.target.fromArray(p,3)
 if(k===12)c.position.y=-.12-3.18*t
 else if(k===19)c.position.y=-.32+3.71*t
 else if(k===9)c.position.x=-11.7+10*t
 else if(k===20)c.position.x=.77+8*t
 else c.position.sub(ctrl.target).multiplyScalar((1.13-.24*t)*(site||k>=8&&k<=21?1:Math.max(1,1.42/eye.aspect)**.4)).add(ctrl.target)
 c.lookAt(ctrl.target)
 }
 focus6.visible=k>=13&&k<=15
 if(site){if(!follow)ctl.update();dome.position.copy(cam.position);r.render(scene,cam)}
 return site
}
let tprev=0
function render6(now){
 const dt=Math.min(.35,Math.max(0,(now-tprev)/1000));tprev=now
 if(mode===9||mode===17){
 if(mode===9&&run){travel+=dt*state6.speed/duration;if(travel>=1){travel=1;run=false;ui5()}}
 let u=travel*25,k=mode===17?steps6[lesson6]:Math.min(24,Math.floor(u))
 $('line6').textContent=(mode===17?'STEP '+(lesson6+1)+'/21  '+L(study6[lesson6]):String(k+1).padStart(2,'0')+' / 25   '+L(tour6[k]))+(lite6&&(k<6||k>22)?L('  ·  全景版で表示| · Full version only'):'')
 if($('seek6'))$('seek6').value=travel
 if(applyPose6(k,mode===17?.5:u-k))return true
 }else focus6.visible=false
 if(!fx.visible)return false
 let s=state6,t=tick,a=calc6(),h=s.level,flow=a.v/15.86,depth=h+7.18
 U6.uT.value=t;U6.uLift.value=Math.sqrt(flow);U6.uMix.value=s.rpm*s.count/72
 pool.scale.y=depth;pool.position.y=h-depth/2;pool.material.opacity=s.opacity*.004
 surf.position.y=h;surf.material.opacity=s.opacity*.013
 slice6.visible=cover===0&&section!==2&&Math.abs(cut)<11.48;slice6.scale.set(section?22.95:24.3,depth,1)
 slice6.rotation.y=section?Math.PI/2:0;slice6.position.set(section?cut-.004:0,h-depth/2,section?0:cut-.004);slice6.material.opacity=s.opacity*.005
 let h0=port-.035-.048*flow**2
 liquid6.scale.y=4+h0;liquid6.position.y=-4+(4+h0)/2;local6.scale.y=4.08+h;local6.position.y=h-local6.scale.y/2;film6.position.y=h
 local6.material.opacity=.0018*s.opacity;film6.material.opacity=.005*s.opacity
 for(const {obj,u,amount,type} of gpu6){
  u.level.value=h;u.size.value=canvas.height/Math.tan(eye.fov*Math.PI/360);u.rate.value=type===4?s.spray/100:type===3?s.air/100:flow
  obj.visible=u.rate.value>0&&display6!==2&&(type!==5&&type!==2||display6===0)
  obj.geometry.setDrawRange(0,Math.min(amount,Math.round(amount*s.dots*.01*(type===0?Math.max(.3,flow):Math.min(1,u.rate.value)))))
 }
 let wi=0
 if(wheel6&&hum.visible){
  for(let x of [-6,6])for(let z of [-6,6]){
   mat6.makeRotationY(wi<s.count?t*s.rpm*Math.PI/30:0);mat6.setPosition(x,-6.38,z);wheel6.setMatrixAt(wi++,mat6)
  }
  wheel6.instanceMatrix.needsUpdate=true
 }
 wi=0
 for(let {dots,line,track,n,kind} of trail6){
  let speed=kind==='mix'?(wi++<s.count?s.rpm/18:0):kind==='gas'?flow:s.spray/100
  line.visible=dots.visible=display6!==1&&speed>0
  if(!dots.visible)continue
  for(let j=0;j<n;j++){let p=track.getPoint((j/n+t*speed*.146)%1);dots.setMatrixAt(j,mat6.makeTranslation(p.x,p.y,p.z))}
  dots.instanceMatrix.needsUpdate=true
 }
 crystals.count=Math.min(1300,Math.round(750*s.lime/100));crystals.material.color.setHSL(.115,.35,.57+s.ph*.05)
 for(let j=0;j<crystals.count;j++){
  const ix=j%4,m=ix<s.count?s.rpm/18:0,ang=j*2.45+t*m*(.18+.05*(j%6)),d=.55+j%48*.082
  mat6.makeRotationY(ang);mat6.setPosition((ix<2?-6:6)+d*Math.sin(ang),m?-5.6+1.28*Math.cos(j+ang*2):-7.1,(ix%2?-6:6)+d*Math.cos(ang));crystals.setMatrixAt(j,mat6)
 }
 crystals.instanceMatrix.needsUpdate=true
 if(mode===13){
  let step=Math.floor(t/4)%4
  $('line6').textContent=['SO₂ + H₂O ⇌ H₂SO₃','H₂SO₃ + ½ O₂ → H₂SO₄','H₂SO₄ + CaCO₃ + H₂O → CaSO₄·2H₂O + CO₂','CaSO₄·2H₂O   ·   '+L('石膏の晶析|Gypsum')][step]
  chem6.children.slice(1).forEach((o,j)=>{o.rotation.y=t;o.position.set((j-1.5)*.52,.21+.14*Math.sin(j+t),0);o.scale.setScalar(j===step?1.42:.64)})
  grain.count=step===3?Math.floor((t%4)*27):6
  for(let j=0;j<grain.count;j++){mat6.makeRotationY(j+t);mat6.setPosition(.9*Math.cos(j*3),-.58+Math.sin(j+t)*.12,Math.sin(j)*.22);grain.setMatrixAt(j,mat6)}grain.instanceMatrix.needsUpdate=true
 }
 return false
}
document.body.insertAdjacentHTML('beforeend',`<style>
#board6,#line6,#toggle6{position:fixed;z-index:3;background:#081b26ed;border:1px solid #6badb14d;color:#def5f8;border-radius:12px}
#toggle6{top:88px;right:2vw;height:34px;font-size:12px}
#board6{right:2vw;top:128px;padding:14px;width:min(304px,94vw);max-height:calc(100dvh - 222px);overflow:auto;backdrop-filter:blur(12px);box-shadow:0 14px 45px #0004}
#board6 label{display:grid;grid-template-columns:1fr 80px;align-items:center;gap:2px;padding:5px 0;font-size:12px;border-bottom:1px solid #82999b38}
#board6 input{width:100%;margin:0;accent-color:#79e3c3}
#board6 button{height:32px;font-size:12px;margin:4px}
#board6 b,#read6{color:#9fefd8;font:12px/1.8 system-ui;font-variant-numeric:tabular-nums}
#line6{left:50%;transform:translateX(-50%);top:84px;text-align:center;padding:10px 18px;letter-spacing:.035em;font-size:13px;pointer-events:none;width:max-content;max-width:59vw}
#story{max-height:57vh;overflow:auto}#desk{z-index:4}
#tray{max-height:28dvh;overflow:auto}
#tray input{accent-color:#8ee3cc;max-width:118px}
#pick{z-index:7}
#seek6{width:18vw}
@media(max-width:820px){#toggle6{top:61px}#board6{top:101px;max-height:57dvh;z-index:6}#line6{top:101px;max-width:95vw;font-size:11px;padding:6px 9px}#tray button,#tray select{height:31px;font-size:11px;padding:0 7px}#tray{bottom:7px}#desk{top:61px}#pick{bottom:30dvh;font-size:11px}}
</style><button id="toggle6" hidden></button><div id="board6" hidden></div><div id="line6" hidden></div>`)
const fields6={
 power:['発電出力 MW|Output MW',90,360,5],q:['湿り Nm³/h|Wet Nm³/h',250000,1000000,1000],temp:['ガス ℃|Gas °C',20,75,1],pressure:['絶対圧 kPa|Abs. kPa',92,120,.001],level:['液面 m  デッキ基準|Level m vs deck',-3.47,-2.82,.01],rpm:['撹拌 rpm|Mix rpm',0,40,1],count:['稼働台数|Mixers',0,4,1],air:['酸化空気 %|Air %',0,150,1],lime:['石灰石 %|Limestone %',0,150,1],ph:['pH 色調モデル|pH tint',4,6,.1],spray:['循環液 %|Spray %',0,150,1],opacity:['液体不透明度 %|Opacity %',0,78,1],dots:['粒子密度 %|Density %',10,100,1],ppm:['入口 SO₂ ppm ※|Inlet ppm *',0,2000,10],eta:['仮定除去率 %|Removal % *',0,100,1]}
function read6(){
 let s=state6,a=calc6()
 if($('read6'))$('read6').innerHTML=`2,400 × Ø120 mm × 4 m<br>${a.q.toFixed(1)} Nm³/h · ${a.v.toFixed(2)} m/s · ${(4/a.v).toFixed(3)} s<br>SO₂ → ${a.exit.toFixed(1)} ppm　·　${s.eta}%<br>CaCO₃ ${a.lime.toFixed(0)} kg/h　·　${L('石膏|Gypsum')} ${a.gypsum.toFixed(0)} kg/h`
 for(let k in fields6)if($('val'+k)){$('val'+k).textContent=s[k];$('ctl'+k).value=s[k]}
 if([7,15].includes(mode))$('line6').textContent='#'+id6+'   ·   Ø120 × 4,000 mm   ·   '+a.q.toFixed(1)+' Nm³/h  ·  45.24 L'
 if(mode===12)$('line6').textContent=L('液封   /   側面 10孔（仮定）|Seal · 10 assumed ports')+'   •   '+a.v.toFixed(2)+' m/s'
 if([8,10,11,16].includes(mode))$('line6').textContent=mode===11||mode===10?s.count+' / 4    ·    '+s.rpm+' rpm    ·    '+L('配置推定|Illustrative'):s.power+' MW   /   '+(s.q/1e6).toFixed(3)+' M Nm³/h   /   '+a.v.toFixed(2)+' m/s'
}
function panel6(){
 const b=$('board6'),tog=$('toggle6')
 if(lite6)for(let j=0;j<5;j++)$('mode').options[j].disabled=$('mode').options[j].hidden=true
 tog.hidden=mode<5;b.hidden=!formOpen||tog.hidden
 tog.textContent=L(formOpen?'閉じる ×|Close ×':'運転条件 ＋|Controls +')
 tog.onclick=()=>{formOpen=!formOpen;panel6()}
 $('line6').hidden=![7,8,9,10,11,12,13,15,16,17].includes(mode)
 $('line6').textContent=''
 b.innerHTML='<b>'+L('教育用試算　/　1本あたり|Illustration / per tube')+'</b><div id="read6"></div><small>'+L('※ 湿り基準・均等分配、除去率は入力値。石膏と石灰石は全体の理論量。pHは濃淡にのみ反映。|* Uniform wet flow, assumed removal. Plant totals by stoichiometry. pH affects tint only.')+'</small>'
 for(let [k,[name,min,max,step]] of Object.entries(fields6)){
  let label=document.createElement('label')
  label.innerHTML='<span>'+L(name)+' <b id="val'+k+'"></b></span><input id="ctl'+k+'" type="'+(k==='pressure'?'number':'range')+'" min="'+min+'" max="'+max+'" step="'+step+'">'
  b.append(label);const e=$('ctl'+k)
  e[k==='pressure'?'onchange':'oninput']=()=>{state6[k]=T.MathUtils.clamp(Number(e.value),min,max)
   if(k==='power')state6.q=Math.round(1000000*state6.power/360)
   if(k==='q')state6.power=Math.round(360*state6.q/1000000)
   read6()}
 }
 const action=(name,f)=>{let e=document.createElement('button');e.textContent=L(name);e.onclick=f;b.append(e)}
 action('初期化|Default',()=>{state6={...defaults6};ui5()})
 action('保存|Save JSON',()=>{let a=document.createElement('a');a.href='data:application/json;charset=utf-8,'+encodeURIComponent(JSON.stringify(state6,null,2));a.download='fgd-public-v91.json';a.click()})
 action('読込|Open JSON',()=>{let e=document.createElement('input');e.type='file';e.accept='.json';e.onchange=async()=>{try{let data=JSON.parse(await e.files[0].text());for(let k in fields6){let [,min,max]=fields6[k];if(Number.isFinite(data[k]))state6[k]=T.MathUtils.clamp(data[k],min,max)}if(speeds6.includes(data.speed))state6.speed=data.speed;ui5()}catch{alert('Invalid JSON')}};e.click()})
 read6()
}
const speeds6=[1,.5,.2,.1,.02,.01,2,5]
function extra6(btn,select,refresh){
 if(mode===9){
 select(['60 s','180 s'],duration===60?0:1,i=>duration=i?180:60)
 btn('−5s',()=>travel=Math.max(0,travel-5/duration))
 const e=document.createElement('input');e.type='range';e.id='seek6';e.min=0;e.max=1;e.step=.0001;e.value=travel;e.oninput=()=>{travel=+e.value;follow=true};$('tray').append(e)
 btn('+5s',()=>travel=Math.min(1,travel+5/duration));btn('↺',()=>{travel=0;run=follow=true;ui5()})
 btn('追跡|Follow',()=>{follow=!follow;ui5()},follow)
 select(tour6,Math.min(24,Math.floor(travel*25)),i=>{travel=(i+.05)/25;follow=true})
 }
 if(mode===17){btn('追跡|Follow',()=>{follow=!follow;ui5()},follow);select(study6.map((s,i)=>s.split('|').map(x=>(i+1)+' '+x).join('|')),lesson6,i=>{lesson6=i;stage6=-1;follow=true;ui5()});btn('次へ|Next',()=>{lesson6=(lesson6+1)%21;stage6=-1;ui5()})}
 if(mode===14)btn(dry6?'運転に切替|Run wet':'排液して点検|Drain',()=>{dry6=!dry6;run=!dry6;refresh()})
 if(active6()){
 select(speeds6.map(s=>s+'×'),speeds6.indexOf(state6.speed),i=>state6.speed=speeds6[i])
 if(![13,9,17].includes(mode))select(['流線＋粒子|Traces','質感表示|Material','流線|Paths'],display6,i=>display6=i)
 if(mode===12){btn('孔を拡大|Ports',()=>{eye.position.set(.15,-3.50,.39);orbit.target.set(0,port,0);orbit.update()});btn('+ 1/30 s',()=>{run=false;tick+=1/30;ui5()});btn('全長|Whole',()=>{eye.position.set(.9,-1.5,5.55);orbit.target.set(0,-2,0);orbit.update()})}
 if(mode===13)btn('次の反応|Next',()=>{tick=4*(Math.floor(tick/4)+1);run=false;ui5()})
 }
 if(mode===6)btn('ID →',()=>{let n=Number(prompt('ID 1–2400',id6));if(!Number.isInteger(n)||n<1||n>2400)return;id6=n;go5(7)})
 if(mode===7)btn('液封 ↗|Seal ↗',()=>go5(12))
}
const init6Engine=async()=>{
 const tube=await load5('Sparger-Pipe-New'),o=tube.children[0].clone()
 o.material=o.material.clone();o.material.clippingPlanes=[new T.Plane(V(0,0,-1),0)];focus6.add(o);focus6.visible=false
 await init()
 if(test)window.dev6={audit:()=>{let orig=r.render;try{r.render=(s,c)=>{if(![...c.position.toArray(),...c.quaternion.toArray()].every(Number.isFinite))throw Error("camera")};for(let i=0;i<25;i++){dev6.pose(i);dev6.frame(i)}return 25}finally{r.render=orig}},state:()=>state6,calc:calc6,pose:(i)=>{travel=(i+.4)/25;run=false;follow=true},frame:(t)=>{tick=t;run=false;draw()},scene:()=>({mode,points:points6.length,n:mainPipe?.count,close:closePipe?.count,active:fx.visible}),lesson:i=>{lesson6=i;stage6=-1},set:(k,v)=>state6[k]=v}
}
// SI except dimensions in mm, standard gas in Nm3/h and time in days.
function Reactor7(){
const N=2400,M=40,R=60,pi=Math.PI,cl=x=>Math.min(1,Math.max(0,x)),arr=(n=N)=>new Float64Array(n)
const p={day:365,factor:1,rate:14,sat:1.2,wet:1,erosion:1,rho:1350,bias:.25,noise:.45,bridge:.32,dp:6000,head:8800,law:0,flow:1000000,temp:50,abs:101.325,level:0.324,rough:.023,film:0,reduce:0,rest:12,damage:3,interval:365,cycle:550,price:12500,wash:2600,labour:900,disposal:800,coat:3200,life:4,access:820000,stop:0,loss:0,extra:0,powerPrice:16,fanKW:0,MW:360,eff:42,LHV:25,C:65,H:4,O:8,S:.6,water:10,excess:1.2,leak:5,depth:0}
const initial={...p},th=arr(N*M),base=arr(N*M),vary=arr(),block=arr(),mass=arr(),gas=arr(),speed=arr(),g=arr(),port=arr(),mean=arr(),max=arr(),when=arr(),damage=arr(),clean=arr(),swap=arr(),x=arr(),z=arr(),last=arr()
let i=0
for(let b=0;b<40;b++)for(let a=0;a<60;a++){
 x[i]=(a-29.5)*.36;z[i]=(b-19.5)*.50;vary[i]=Math.sin(i*173.26)*.56+.44*Math.cos(i*43.71);
 for(let j=0;j<M;j++)base[i*M+j]=.21*Math.sin(i*37+j*.25)+.16*Math.cos(j*.6+i*3)+.52*Math.exp(-(((j-34)/3)**2))
 i++
}
function growth(){return Math.max(0,p.rate*(.72*Math.max(0,p.sat-1)/.2+.28)*p.wet-p.erosion)*p.factor}
function calc(){
 const t=growth()/365*(1-p.reduce/100),ratio=(273.15+p.temp)/273.15*101.325/p.abs,den=1.29/ratio,water=9810*p.level,rr=R-p.film/1000
 let sum=0,total=0,closed=0,avg=0,high=0,worst=0
 for(let i=0;i<N;i++){
 const h=Math.max(0,p.day<when[i]?p.day*t:(p.day-when[i])*t+last[i])*(1+p.noise*vary[i]-p.bias*x[i]/11.5)
 let mx=0,kg=0,av=0
 for(let j=0;j<M;j++){
 const k=i*M+j,d=Math.max(0,Math.min(rr,h*(1+base[k]*p.noise)))
 th[k]=d;av+=d;kg+=pi*(2*rr-d)*d*1e-7*p.rho;mx=Math.max(mx,d)
 }
 mean[i]=av/M;max[i]=mx;mass[i]=kg;total+=kg;avg+=av/M
 if(mx>max[worst])worst=i
 const r=rr-mx<.001?0:rr-mx,D=r*.002,A=pi*D*D*.25
 block[i]=1-(r/R)**2;port[i]=1-Math.max(0,1-th[i*M+35]*p.bridge/12.63)**2
 // Side ports in parallel with a residual end path. Illustrative fixed-Re friction.
 const out=10*pi*.01263**2*(1-port[i])+.12*A
 const f=.25/Math.log10(p.rough/1000/(3.7*Math.max(.0001,D))+5.74/100000**.9)**2
 g[i]=A?A*Math.sqrt(2/den/(1.5+f*4/D+(A/out)**2))*3600/ratio:0
 if(!A)closed++
 if(block[i]>.8)high++
 sum+=g[i]
 }
 let dp=0
 if(p.law===0)dp=sum&&p.flow?water+(p.flow/sum)**2:0
 if(p.law===1)dp=p.dp
 if(p.law===3)dp=p.head>water?water+(p.head-water)/(1+p.head*(sum/3800000)**2):p.head
 let flow=0
 for(let i=0;i<N;i++){
 gas[i]=p.law===2?(g[i]?p.flow/N:0):g[i]*Math.sqrt(Math.max(0,dp-water))
 if(p.law===2&&gas[i])dp=Math.max(dp,water+(gas[i]/g[i])**2)
 speed[i]=gas[i]?gas[i]*ratio/3600/(pi*(rr-max[i])**2*1e-6):0;flow+=gas[i]
 }
 return {flow,dp,total,closed,high,avg:avg/N,worst,invalid:!sum||dp>30000}
}
function service(i,replace){
 if(replace){last[i]=damage[i]=0;swap[i]++}
 else{last[i]=((p.day-when[i])*growth()/365*(1-p.reduce/100)+last[i])*p.rest/100;clean[i]++;if((i*217+clean[i]*53)%100<p.damage)damage[i]=1}
 when[i]=p.day
}
function economics(){
 const area=pi*.120*4*N,unit=N*(p.wash+p.labour+(p.price+p.disposal)*p.damage/100)+p.access+p.stop*p.loss
 const cost=area*p.coat,saving=unit*365*(1/p.interval-1/p.cycle)+p.fanKW*p.powerPrice*8760-p.extra
 const net=y=>saving*y-cost*Math.ceil(y/p.life)
 return {area,unit,cost,saving,net,roi:cost?100*net(5)/cost:null,pay:saving>0&&cost<=saving*p.life?cost/saving:null,limit:Math.max(0,saving*5/Math.ceil(5/p.life)/area),threshold:100*(cost/p.life+p.extra-p.fanKW*p.powerPrice*8760)/(unit*365/p.interval||1)}
}
function fuel(){
 const coal=p.MW*3600/(p.eff/100*p.LHV),o2=(p.C/12+p.H/4+p.S/32-p.O/32)/100,air=p.excess*(1+p.leak/100)
 const dry=(p.C/1200+p.S/3200+o2*(air/.21-1))*22.414*coal
 return {coal,dry,wet:dry+(p.H/200+p.water/1800)*22.414*coal}
}
return {p,initial,calc,growth,economics,fuel,service,th,mean,gas,speed,block,max,mass,port,x,z,history:{last,when,damage,clean,swap}}
}

import {mergeGeometries as combine7} from './BufferGeometryUtils.js'
const standalone7=false
modes5.push(...['排ガス流入口|Inlet','石膏の結晶成長|Crystals','内壁の石膏付着|Scaling','閉塞と分配|Blockage','2,400本マップ|Pipe map','内視鏡|Endoscope','洗浄と交換|Service','材料比較|Coatings','経済効果|Economics','長期運転|Long term','実測校正|Calibration','総合指標|Dashboard'])
const S7=Reactor7(),P7=S7.p,stage7=new T.Scene(),root7=new T.Group(),head7=new T.PointLight(0xffecd7,.02,1,2)
stage7.add(root7,head7,new T.HemisphereLight(0xe5f8ff,0x574934,1.1),pos(new T.DirectionalLight(0xffe9ce,2.1),4,5,3),pos(new T.DirectionalLight(0x8dc7ff,1.3),-3,1,-2))
stage7.background=new T.Color(0x0a1d2a)
const titles7=['PVC','研磨 PVC|Polished','フッ素系|Fluorinated','PFASフリー|PFAS free','セラミック|Ceramic','シリコーン|Silicone','複合膜|Composite','任意材料|Custom']
let mats7=titles7.map((_,i)=>({reduce:0,film:0,ra:0,angle:0,hyst:0,energy:0,adhesion:0,retention:100,cost:0,life:0,wear:0,nucleus:1,bond:0,loss:0})),slots7=[0,1,3,4],sel7=0,id7=1199,k7,dirty7=true,playing7=false,rate7=30,map7=0,split7=false,scope7=false,last7=0,t7=0,view7=[],sprays7=[],obs7=[],tab7=0,gas7=true,water7=true,inspection7=false,sec7=0
const e7=(tag,par,txt)=>{let e=document.createElement(tag);par.append(e);if(txt!==undefined)e.textContent=txt;return e}
const fmt7=(n,d=1)=>n==null||!isFinite(n)?'—':n.toLocaleString('en-US',{maximumFractionDigits:d})
function noise7(){
 let c=document.createElement('canvas');c.width=c.height=512;let ctx=c.getContext('2d'),seed=26
 function rand(){seed=(seed*16807)%2147483647;return seed/2147483647}
 for(let j=0;j<8;j++){
 let h=4<<j,b=document.createElement('canvas');b.width=b.height=h;let u=b.getContext('2d'),a=u.createImageData(h,h)
 for(let i=0;i<a.data.length;i+=4){let v=100+155*rand();a.data.set([v,v,v,255],i)}
 u.putImageData(a,0,0);ctx.globalAlpha=j?.28:1;ctx.drawImage(b,0,0,512,512)
 }
 let tex=new T.CanvasTexture(c);tex.wrapS=tex.wrapT=T.RepeatWrapping;return tex
}
const tex7=noise7()
function stone7(c,rough=.7,amount=.001){
 return new T.MeshStandardMaterial({color:c,map:tex7,bumpMap:tex7,bumpScale:amount,roughness:rough,side:T.DoubleSide})
}
function mesh7(g,mat,parent=root7){let o=new T.Mesh(g,mat);parent.add(o);return o}
function inlet7(){
 const box=(w,h,d,c,x,y,z)=>pos(mesh7(new T.BoxGeometry(w,h,d),stone7(c)),x,y,z);
 box(7,.18,5,0x788b96,0,0,0);
 box(.25,1.25,1.7,0x52848d,2.6,1.2,0);
 for(let j=0;j<12;j++){const x=(j%4)*.62-1.65,z=(Math.floor(j/4)-1)*.75;
  pos(mesh7(new T.TorusGeometry(.14,.025,12,24).rotateX(Math.PI/2),stone7(0xa4bfc6)),x,.15,z);}
 const n=256,g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(n*3),3));
 sprays7=[new T.Points(g,new T.PointsMaterial({color:0x82dfeb,size:.045,transparent:true,opacity:.75}))];root7.add(sprays7[0]);sprays7[0].frustumCulled=false;
}
function move7(){const o=sprays7[0];o.visible=gas7||water7;const a=o.geometry.attributes.position;for(let i=0;i<a.count;i++){const t=(i*.618+t7*.32)%1;a.setXYZ(i,2.55-4.2*t,.15+1.12*(1-t*t),Math.sin(i*4.17)*(.45+t*.4));}a.needsUpdate=true;}
function core7(slot){
 const group=new T.Group();root7.add(group)
 if(mode===25)group.position.set((slot%2-.5)*.181,(.5-Math.floor(slot/2))*.172,0)
 const end=split7?Math.PI*1.22:Math.PI*2,start=split7?.39*Math.PI:0
 const pvc=new T.MeshStandardMaterial({color:mode===25?[0xb1ced5,0x66adb5,0xb1bbdc,0x7fbea6][slot]:0x99b4bf,roughness:.32,side:T.DoubleSide})
 const shell=mesh7(new T.LatheGeometry([[.060,0],[.060,-4],[.064,-4],[.064,-.01],[.073,-.009],[.073,0],[.060,0]].map(v=>new T.Vector2(...v)),96,start,end),pvc,group)
 shell.rotation.x=Math.PI/2;shell.rotation.y=0;shell.scale.z=-1
 if(!split7&&focus6.children.length){
 shell.geometry.dispose();shell.geometry=focus6.children[0].geometry.clone();shell.scale.z=1
 }
 const n=mode===25?64:110,m=mode===25?82:166,geo=new T.PlaneGeometry(1,1,n,m),coat=mesh7(geo,stone7(0xfff4d5,.85,.003),group)
 coat.frustumCulled=false
 coat.material.onBeforeCompile=s=>{s.vertexShader='varying vec3 pos7;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\npos7=position;');s.fragmentShader='varying vec3 pos7;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 float radius7=length(pos7.xy);
 float dist7=abs(sin(5.*atan(pos7.x,pos7.y)))*radius7/5.;
 if(radius7>.04387&&length(vec2(dist7,pos7.z+3.5436))<.0126*(radius7-.04387)/.01263)discard;`)}
 
 let stones=new T.InstancedMesh(new T.OctahedronGeometry(1),stone7(0xfff9e8),mode===25?850:3600)
 group.add(stones);stones.frustumCulled=false
 view7.push({group,slot,n,m,geo,coat,stones,start,end})
}
function grow7({group,slot,n,m,geo,coat,stones,start,end}){
 const q=geo.attributes.position,mat=mats7[slots7[slot]],comp=mode===25,rate=comp?S7.growth()/P7.factor*P7.day/365*(1-mat.reduce/100)*mat.nucleus:0
 const f=j=>comp?Math.min(60,rate*(1+P7.noise*(.21*Math.sin(j*.25)+.16*Math.cos(j*.6)+.52*Math.exp(-(((j-34)/3)**2))))+mat.film/1000):S7.th[id7*40+j]+P7.film/1000
 let max=0
 function wall(a,z){
 let j=Math.min(39,z*10),i=Math.floor(j),h=f(i)*(1-j+i)+f(Math.min(i+1,39))*(j-i)
 max=Math.max(max,h)
 let w=.055*Math.sin(a*6+z*41)+.04*Math.cos(a*13-z*16)+.037*Math.sin(31*a+z*61)+.033*Math.cos(17*a-z*277)
 return Math.max(0,60-h-w*Math.min(h,60-h))*.001
 }
 for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
 let a=start+i/n*end,z=4*((Math.max(0,j-1)/(m-1))**1.74),d=j===0?.060:wall(a,z)
 q.setXYZ(j*(n+1)+i,d*Math.sin(a),d*Math.cos(a),-z)
 }
 q.needsUpdate=true;geo.computeVertexNormals();coat.visible=stones.visible=max>.001
 const ob=new T.Object3D()
 for(let i=0;i<stones.count;i++){
 let a=start+end*((i*.618034)%1),z=4*((i*.326457)%1)**(mode===23?1:4),d=wall(a,z)
 if(i%9===0){d+=((i*.74)%1)*(.060-d);z=0}
 ob.position.set(d*Math.sin(a),d*Math.cos(a),-z);ob.rotation.set(i*3,i*.71,i*.03)
 let size=Math.min(.0015,(.060-d)*.27)*(.12+.87*(i*.4321%1))
 ob.scale.set(size,.62*size,size*(i%5===0?3.3:1.3));ob.updateMatrix();stones.setMatrixAt(i,ob.matrix)
 }
 stones.instanceMatrix.needsUpdate=true
 if(mode===24&&S7.history.damage[id7])pvcDamage7(group)
 return max
}
function pvcDamage7(group){if(group.getObjectByName('scar'))return;let scar=mesh7(new T.SphereGeometry(.009,12,8),stone7(0x301e1c),group);scar.name='scar';scar.position.set(.056,0,-.025)}
const ui7=document.createElement('div');ui7.id='v7';document.body.append(ui7)
ui7.innerHTML='<section id="read7"></section><article id="chart7"></article><section id="tools7"></section><div id="bar7"></div><button id="open7"></button><div id="flag7"></div>'
document.head.insertAdjacentHTML('beforeend',`<style>
#v7{display:none}.seven #v7{display:block}.seven #desk,.seven #tray,.seven #toggle6,.seven #board6,.seven #line6,.seven #pick{display:none!important}
#v7 section,#v7 article,#bar7,#open7,#flag7{position:fixed;z-index:3}
#v7 section,#bar7,#v7 article{background:#091d2bed;border:1px solid #416070;border-radius:14px;box-shadow:0 16px 40px #02101640;padding:14px}
#v7 h2{font-size:19px;margin:2px 0 10px}#v7 b{letter-spacing:.02em;font-size:14px;color:#b2f4db}
#v7 small{font-size:11px;color:#a7bdcb;letter-spacing:.04em;line-height:1.6}
#read7{left:16px;top:80px;width:208px;font:13px/1.8 system-ui}#tools7{right:16px;top:120px;bottom:100px;width:245px;overflow:auto;scrollbar-width:thin}
#open7{right:16px;top:77px}#bar7{bottom:12px;left:50%;transform:translateX(-50%);width:min(950px,97vw);display:flex;gap:6px;align-items:center;flex-wrap:wrap}
#v7 label,#v7 summary{display:flex;justify-content:space-between;font-size:12px;align-items:center;margin:7px 0;cursor:pointer}
#v7 input,#v7 select,#v7 button{font:12px system-ui;color:#eef9ff;border:1px solid #436577;background:#163346;border-radius:7px;padding:5px;height:31px;max-width:100%}
#v7 select{appearance:auto;-webkit-appearance:menulist;line-height:normal!important;padding:0 4px;min-width:68px;color:white;background-color:#163346}#v7 button{cursor:pointer;margin:2px}#v7 input[type=number]{width:88px}#v7 input[type=range]{flex:1;min-width:70px;accent-color:#79f2cd;padding:0}
#v7 button:hover,#v7 button.on{background:#94efd1;color:#072b35}#v7 details{border-top:1px solid #33505e;padding:4px 0}#v7 summary{color:#96e3d1;font-weight:bold}#v7 summary:before{content:'＋'}#v7 details[open] summary:before{content:'−'}
#chart7{top:80px;bottom:105px;left:240px;right:277px;overflow:auto;line-height:1.7;font-size:13px}#chart7 canvas{width:100%;max-height:57vh;object-fit:fill;cursor:crosshair}#v7 table{width:100%;font-size:13px;border-collapse:collapse}#v7 td{padding:5px;border-bottom:1px solid #234555}#v7 td:last-child{color:#94efd1;text-align:right;font-variant-numeric:tabular-nums}
#flag7{bottom:105px;left:50%;transform:translateX(-50%);font-size:12px;background:#081a27dd;border-radius:9px;max-width:93vw;padding:6px;text-align:center;pointer-events:none}
#flag7:empty{display:none}#v7 .off{display:none}#v7.fold #tools7{display:none}#v7.fold #chart7{right:16px;top:116px}
@media(max-width:970px),(max-height:510px){#v7 #read7{top:65px;width:auto;left:8px;padding:7px;font-size:11px;max-width:65vw}#v7 #read7 h2{font-size:14px;margin:0}#read7 .aux{display:none}#open7{top:66px;right:6px}#tools7{top:105px;bottom:121px;right:5px;z-index:5!important;width:min(315px,94vw)}
#v7 #chart7{top:121px;bottom:118px;left:6px;right:6px;padding:9px}#bar7{bottom:4px;gap:3px;padding:6px;max-height:110px;overflow:auto}#v7 #bar7 button,#bar7 select{height:27px;font-size:11px}#flag7{bottom:116px;width:max-content}#bar7 input[type=range]{min-width:30vw}}
@media(max-height:510px){#v7 #chart7,#tools7{bottom:75px}#bar7{max-height:69px}#flag7{display:none}}
</style>`)
const fields7={
 rate:['成長 mm/年|Growth mm/y',0,250],sat:['過飽和比|Saturation ratio',1,3],wet:['液滴付着倍率|Wetting factor',0,4],erosion:['剥離 mm/年|Loss mm/y',0,150],rho:['見掛密度 kg/m³|Density',100,3000],noise:['ばらつき|Variation',0,.95],bias:['入口偏り|Inlet bias',-.5,.5],bridge:['側孔付着倍率|Port factor',0,2],reduce:['抑制率 %|Reduction %',0,100],film:['膜厚 μm|Film μm',0,3000],
 flow:['標準流量 Nm³/h|Flow Nm³/h',0,4000000],temp:['ガス ℃|Gas °C',0,180],abs:['絶対圧 kPa|Abs. kPa',80,160],level:['浸漬深さ m|Depth m',0,1],rough:['管粗さ mm|Roughness mm',0,3],dp:['固定差圧 Pa|Fixed Pa',0,20000],head:['締切圧 Pa|Fan head Pa',0,30000],
 rest:['洗浄後の残留 %|Residue %',0,100],damage:['損傷想定 %|Damage %',0,100],interval:['現状周期 日|Base days',1,3650],cycle:['改善周期 日|New days',1,3650],price:['新品 円/本|Pipe JPY',0,1e6],wash:['洗浄 円/本|Wash JPY',0,1e6],labour:['着脱 円/本|Labour JPY',0,1e6],disposal:['廃棄 円/本|Disposal JPY',0,1e6],coat:['施工 円/m²|Film JPY/m²',0,1e6],life:['寿命 年|Life y',.1,50],access:['足場等 円/回|Access JPY',0,1e9],stop:['追加停止 h/回|Extra hours',0,1000],loss:['停止損失 円/h|Loss JPY/h',0,1e9],extra:['追加経費 円/年|Extra JPY/y',0,1e9],powerPrice:['電力 円/kWh|JPY/kWh',0,500],fanKW:['削減電力 kW|Saved kW',-2400,2400],
 MW:['発電 MW|Power MW',0,1500],eff:['発電効率 %|Efficiency %',1,100],LHV:['発熱量 MJ/kg|LHV MJ/kg',5,45],C:['炭素 %|C %',0,100],H:['水素 %|H %',0,20],O:['酸素 %|O %',0,40],S:['硫黄 %|S %',0,20],water:['水分 %|Water %',0,50],excess:['空気比|Air ratio',1,3],leak:['漏気 %|Air leak %',0,50],
 ra:['Ra μm',0,500],angle:['接触角 °|Angle °',0,180],hyst:['履歴 °|Hysteresis °',0,180],energy:['自由エネルギー mJ/m²|Energy',0,500],adhesion:['付着強度 MPa|Adhesion',0,1000],retention:['洗浄後維持 %|Retention %',0,100],cost:['単価 円/m²|Cost JPY',0,1e6],wear:['摩耗指数|Wear',0,100],nucleus:['成長倍率|Growth factor',.01,5],bond:['密着 MPa|Bond',0,500],depth:['観察位置 m|Depth m',0,3.99]}
const btn7=(par,name,fn,on=false)=>{let b=e7('button',par,L(name));b.onclick=fn;b.classList.toggle('on',on);return b}
function select7(par,items,i,fn){let w=e7('span',par);w.style.cssText='position:relative;display:inline-block;padding:6px 9px;color:#fff;background:#1b4053;border-radius:6px;font-size:12px;max-width:100%'
let txt=e7('span',w,L(items[i])+' ▾'),e=e7('select',w);e.style.cssText='opacity:0;position:absolute;inset:0;width:100%;min-width:0;height:100%';e.setAttribute('aria-label',txt.textContent);items.forEach(t=>e.add(new Option(L(t))));e.selectedIndex=i;e.onchange=()=>{txt.textContent=L(items[e.selectedIndex])+' ▾';fn(e.selectedIndex)};return e}
function field7(par,k,obj=P7){let [str,min,max]=fields7[k],l=e7('label',par,L(str)),e=e7('input',l);Object.assign(e,{type:'number',min,max,step:'any',value:obj[k]});e.onchange=()=>{obj[k]=Math.min(max,Math.max(min,+e.value));e.value=obj[k];dirty7=true};return e}
function file7(name,body){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([body]));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2400)}
function table7(rows){return '<table>'+rows.map(([name,v])=>'<tr><td>'+L(name)+'</td><td>'+v+'</td></tr>').join('')+'</table>'}
function forms7(){
 let b=$('tools7'),a=$('bar7');b.replaceChildren();a.replaceChildren()
 $('open7').textContent=L('条件・保存 ☰|Controls ☰');$('open7').onclick=()=>ui7.classList.toggle('fold')
 const fold=(name,open=false)=>{let d=e7('details',b);d.open=open;e7('summary',d,L(name));return d}
 const add=(par,keys,obj=P7)=>keys.split(' ').forEach(k=>field7(par,k,obj))
 if(mode===18){
 for(let [s,f,v] of [['排ガス|Gas',()=>gas7=!gas7,gas7],['散水|Spray',()=>water7=!water7,water7],['点検足場|Scaffold',()=>inspection7=!inspection7,inspection7]])btn7(a,s,()=>{f();enter7()},v)
 btn7(a,'入口正面|Face inlet',()=>setcam7([-.9,1.28,0,1,1.42,0]))
 btn7(a,'配置に戻る|Reset',()=>enter7())
 btn7(a,'塔断面へ|Cutaway',()=>go5(8))
 e7('p',b,L('ガスと水滴が管群へ流れる架空の模式図。|Fictional schematic of gas and droplets entering a tube bank.'))
 }else{
 btn7(a,playing7?'Ⅱ 停止|Pause':'▶ 再生|Play',()=>{playing7=!playing7;forms7()},true)
 let slider=e7('input',a);Object.assign(slider,{type:'range',id:'time7',min:0,max:3650,step:.01,value:P7.day});slider.oninput=()=>{P7.day=+slider.value;playing7=false;dirty7=true;a.firstChild.textContent=L('▶ 再生|Play')}
 e7('b',a).id='day7'
 select7(a,['実時間|Real','1h/s','1d/s','7d/s','30d/s','182d/s'],[1/86400,1/24,1,7,30,182].indexOf(rate7),i=>rate7=[1/86400,1/24,1,7,30,182][i])
 for(let n of [0,182,365,1095,3650])btn7(a,['0','6M','1Y','3Y','10Y'][[0,182,365,1095,3650].indexOf(n)],()=>{P7.day=n;playing7=false;forms7();dirty7=true})
 if([19,20,21,24,25].includes(mode)){btn7(a,'切断|Cut',()=>{split7=!split7;enter7()},split7);btn7(a,'正面|Front',()=>{split7=false;enter7()})}
 if([19,20,21,24].includes(mode)){btn7(a,'側孔へ|Ports',()=>setcam7([.108,.12,-3.43,0,0,-3.544]));btn7(a,'全長|Length',()=>setcam7([.35,6.4,-2,0,0,-2]))}
 if(mode===21)btn7(a,'全閉塞例|Blocked demo',()=>{P7.day=3650;P7.noise=P7.bias=P7.reduce=0;P7.rate=14;P7.erosion=1;P7.sat=1.2;P7.wet=P7.factor=1;forms7();dirty7=true})
 if(mode===22)select7(a,['閉塞率|Blockage','平均厚|Mean','最大厚|Max','流量|Flow','流速|Speed','質量|Mass','側孔|Ports','洗浄|Washes','損傷|Damage'],map7,i=>{map7=i;dirty7=true})
 if(mode===23){
 let s=e7('input',a);Object.assign(s,{type:'range',min:0,max:3.99,step:.01,value:P7.depth});s.oninput=()=>{P7.depth=+s.value;dirty7=true}
 btn7(a,'透視|X-ray',()=>{scope7=!scope7;dirty7=true;forms7()},scope7)
 }
 if(mode===24)for(let all of [false,true])for(let op of [false,true])btn7(a,(all?'全管':'1本')+(op?'交換':'洗浄')+'|'+(all?'All ':'One ')+(op?'replace':'wash'),()=>{
 if(P7.day<Math.max(...S7.history.when))return alert(L('直近の作業日以降を指定してください|Choose a day after service'))
 if(all)for(let i=0;i<2400;i++)S7.service(i,op);else S7.service(id7,op);enter7()})
 if(mode===25){
 e7('b',b,L('左上 → 右上 → 左下 → 右下|TL · TR · BL · BR'))
 slots7.forEach((v,i)=>{let l=e7('label',b,'ABCD'[i]);select7(l,titles7,v,j=>{slots7[i]=j;sel7=i;forms7();dirty7=true})})
 select7(b,['A','B','C','D'].map((q,i)=>q+' · '+L(titles7[slots7[i]])),sel7,j=>{sel7=j;forms7()})
 btn7(b,'仮想比較 0/20/40/60%|Demo 0/20/40/60%',()=>{slots7=[0,1,3,4];slots7.forEach((v,i)=>mats7[v].reduce=20*i);forms7();dirty7=true})
 let m=mats7[slots7[sel7]];add(b,'reduce film nucleus',m)
 btn7(b,'選択材を全管に適用|Apply material',()=>{P7.reduce=m.reduce;P7.film=m.film;if(m.cost)P7.coat=m.cost;if(m.life)P7.life=m.life;P7.factor=m.nucleus;forms7();dirty7=true})
 add(fold('記録用物性・0は未入力|Metadata · 0 unset'),'ra angle hyst energy adhesion retention cost life wear bond loss',m)
 }
 if(mode===26)add(fold('費用条件 F・円|Costs · JPY',true),'interval cycle damage price wash labour disposal coat life access stop loss extra powerPrice fanKW')
 if(mode===28){
 e7('small',b,L('CSV 先頭行 day,mm（平均厚）|CSV header day,mm'))
 btn7(b,'CSV読込|Import CSV',()=>readfile7(true));btn7(b,'ひな形|Template',()=>file7('template.csv','day,mm\n'))
 btn7(b,'成長速度を合わせる|Fit growth',()=>{if(!obs7.length||!P7.wet||P7.reduce===100)return;let y=obs7.reduce((s,[x,t])=>s+x*t,0)/obs7.reduce((s,[x])=>s+x*x,0)*365
 P7.rate=Math.min(250,(y/((1-P7.reduce/100)*P7.factor)+P7.erosion)/P7.wet/(.72*(P7.sat-1)/.2+.28));forms7();dirty7=true})
 }
 if(mode!==25){
 let label=e7('label',b,'ID 1–2400'),i=e7('input',label);Object.assign(i,{type:'number',min:1,max:2400,value:id7+1})
 i.onchange=()=>{id7=Math.max(0,Math.min(2399,Math.round(+i.value)-1));i.value=id7+1;enter7()}
 btn7(b,'最大付着管|Worst pipe',()=>{id7=k7.worst;enter7()})
 btn7(b,'内視鏡|Scope',()=>go5(23))
 }
 let d=fold('付着条件 F|Scaling',mode===19||mode===20||mode===27);add(d,'rate sat wet erosion rho bias noise bridge reduce film factor')
 d=fold('ガス分配 F|Hydraulics',mode===21);select7(d,['総量一定|Total','差圧一定|Pressure','個別一定|Per tube','ファン|Fan'],P7.law,i=>{P7.law=i;dirty7=true});add(d,'flow temp abs level rough dp head')
 btn7(d,'V6運転条件から取込|From operation',()=>{Object.assign(P7,{flow:state6.q,temp:state6.temp,abs:state6.pressure,level:Math.round((state6.level-port)*1000)/1000});forms7();dirty7=true})
 if(mode!==26)add(fold('洗浄 F|Service',mode===24),'rest damage')
 let fuel=fold('燃焼収支 E|Combustion',mode===29);add(fuel,'MW eff LHV C H O S water excess leak');e7('div',fuel).id='fuel7'
 btn7(fuel,'湿り流量を採用|Use wet gas',()=>{let v=S7.fuel().wet;if(v>0&&v<=4e6&&P7.C+P7.H+P7.O+P7.S+P7.water<=100){P7.flow=Math.round(v);forms7();dirty7=true}})
 }
 let src=fold('計算根拠 A–H|Basis A–H')
 e7('small',src,L('架空装置と仮想条件による教育用モデル。運転や施工判断には使えません。|Fictional model for learning only.'))
 let save=fold('保存・出力|Data')
 btn7(save,'JSON保存|Save',()=>file7('JBR7.json',JSON.stringify({p:P7,mats7,slots7,obs7,id7,history:Object.fromEntries(Object.entries(S7.history).map(([k,a])=>[k,Array.from(a)]))})))
 btn7(save,'読込|Load',()=>readfile7(false));btn7(save,'CSV出力|Export',()=>file7('pipes.csv','id,x_m,z_m,day,mean_mm,max_mm,kg,block,gas_Nm3h,v_ms,port,washes,damage,replaced\n'+Array.from(S7.mean,(v,i)=>[i+1,S7.x[i],S7.z[i],P7.day,v,S7.max[i],S7.mass[i],S7.block[i],S7.gas[i],S7.speed[i],S7.port[i],S7.history.clean[i],S7.history.damage[i],S7.history.swap[i]].join(',')).join('\n')))
 btn7(save,'初期化|Reset',()=>{Object.assign(P7,S7.initial);for(let a of Object.values(S7.history))a.fill(0);obs7=[];for(let m of mats7){for(let k in m)m[k]=k==='retention'?100:k==='nucleus'?1:0}slots7=[0,1,3,4];playing7=false;enter7()})
 e7('p',b,L('装置と数値は架空です。|Equipment and dimensions are fictional.'))
}
fields7.factor=['成長倍率|Growth factor',.01,5]
function readfile7(csv){
 const inp=document.createElement('input');inp.type='file';inp.accept=csv?'.csv':'.json';inp.onchange=async()=>{try{
 let raw=await inp.files[0].text()
 if(csv){let a=raw.trim().split(/\r?\n/).slice(1).map(l=>l.split(',').map(Number));if(!a.length||!a.every(([d,t])=>d>0&&d<=3650&&t>=0&&t<=60))throw Error();obs7=a}
 else{let a=JSON.parse(raw),check=(obj,base)=>Object.keys(base).every(k=>Number.isFinite(obj[k])&&obj[k]>=(fields7[k]?.[1]??-.5)&&obj[k]<=(fields7[k]?.[2]??3650))
 if(!check(a.p,S7.initial)||!Number.isInteger(a.id7)||a.id7<0||a.id7>=2400||a.mats7.length!==8||!a.mats7.every(m=>check(m,mats7[0]))||a.slots7.length!==4||!a.slots7.every(i=>Number.isInteger(i)&&i>=0&&i<8)||!Array.isArray(a.obs7)||!a.obs7.every(v=>Array.isArray(v)&&v.every(Number.isFinite))||!Object.keys(S7.history).every(k=>a.history[k].length===2400&&a.history[k].every(Number.isFinite)))throw Error()
 Object.keys(S7.initial).forEach(k=>P7[k]=a.p[k]);mats7=a.mats7;slots7=a.slots7;obs7=a.obs7;id7=a.id7;for(let [k,v] of Object.entries(S7.history))v.set(a.history[k])
 }enter7()
 }catch{alert('Invalid file / 形式を確認してください')}};inp.click()
}
function chart7(){
 let c=$('chart7'),p=P7,s=S7,i=id7,f=fmt7,ec=s.economics()
 c.innerHTML='<h2>'+L(modes5[mode])+'</h2>'
 if(mode===22){
 const cv=e7('canvas',c);cv.width=900;cv.height=710
 let ctx=cv.getContext('2d'),ar=[s.block,s.mean,s.max,s.gas,s.speed,s.mass,s.port,s.history.clean,s.history.damage][map7],top=[1,60,60,Math.max(...s.gas),Math.max(...s.speed),Math.max(...s.mass),1,Math.max(...s.history.clean),1][map7]||1
 for(let j=0;j<2400;j++){let x=450+s.x[j]*38,y=355+s.z[j]*30,b=ar[j]/top
 ctx.fillStyle=s.history.damage[j]?'#c488fe':s.block[j]>=1?'#000':b<.25?'#65e0aa':b<.5?'#63c7fa':b<.8?'#ffae60':'#fa574f';ctx.fillRect(x-4,y-4,8,8)
 if(j===i){ctx.strokeStyle='white';ctx.lineWidth=3;ctx.strokeRect(x-8,y-8,16,16)}}
 cv.onclick=e=>{let r=cv.getBoundingClientRect(),min=Infinity;for(let j=0;j<2400;j++){let d=Math.hypot((e.clientX-r.left)/r.width*900-450-s.x[j]*38,(e.clientY-r.top)/r.height*710-355-s.z[j]*30);if(d<min){min=d;id7=j}}forms7();dirty7=true}
 e7('small',c,L('左端が入口。タップで選択 → 条件 → 内視鏡。緑・青・橙・赤は最大基準の25 / 50 / 80%で区分。黒は閉塞、紫は損傷。|Inlet at left. Tap a pipe. Thresholds 25/50/80%. Black closed, purple damaged.')+' MAX '+f(top,2))
 return
 }
 if(mode===26){
 c.innerHTML+=table7([['施工面積 m²|Area',f(ec.area)],['導入費 ¥|Capex',f(ec.cost,0)],['年間削減 ¥|Saved/y',f(ec.saving,0)],['回収 年（寿命内）|Payback y',f(ec.pay,2)],['5年累積 ¥|Net 5y',f(ec.net(5),0)],['10年累積 ¥|Net 10y',f(ec.net(10),0)],['5年 ROI %|5y ROI',f(ec.roi)],['5年損益分岐 円/m²|Break-even JPY/m²',f(ec.limit)],['必要な頻度削減 %|Required frequency cut %',f(ec.threshold)],['保全費 現状→改善 円/年|Service JPY/y',f(ec.unit*365/p.interval,0)+' → '+f(ec.unit*365/p.cycle+p.extra,0)],['廃棄本数 現状→改善 /年|Discarded/y',f(50*p.damage*365/p.interval)+' → '+f(50*p.damage*365/p.cycle)]])
 e7('small',c,L('仮定した洗浄周期に基づく比較。再施工費を累積額に反映。計画停止の損失は含めません。|Assumed service intervals. Net includes renewals. No planned outage losses.'));return
 }
 if(mode===28){
 c.innerHTML+=table7([['日数|Days','mm · H → E']].concat(obs7.slice(0,100).map(([d,v])=>[String(d),f(v,2)+' → '+f(Math.min(60,d*s.growth()*(1-p.reduce/100)/365),2)])))
 e7('p',c,L('条件から CSV を読み込みます。洗浄前の平均厚を、原点を通る直線で近似。閉塞後は校正対象外です。|Import pre-service measurements. Fit a line through the origin before closure.'))
 }
 if(mode===27||mode===28){
 let cv=e7('canvas',c);cv.width=720;cv.height=350;let g=cv.getContext('2d');g.font='17px sans-serif'
 for(let j=0;j<=5;j++){g.fillStyle='#9dc3d9';g.fillText(j*10+'',3,308-j*50);g.fillText(j*2+'y',39+j*127,336);g.fillStyle='#284355';g.fillRect(45,300-j*50,640,1)}
 g.strokeStyle='#79f2cc';g.lineWidth=4;g.beginPath()
 for(let j=0;j<=640;j++)g.lineTo(45+j,300-5*Math.min(60,s.growth()*10*j/640*(1-p.reduce/100)));g.stroke()
 g.fillStyle='#ffa156';for(let [d,v] of obs7){g.beginPath();g.arc(45+d*640/3650,300-v*5,5,0,7);g.fill()}
 g.fillRect(45+p.day*640/3650,10,2,290);e7('small',c,L('代表厚 mm ／ 無洗浄・ばらつきなし。橙点は実測。|Reference mm, no service or variability. Orange dots are measurements.'));return
 }
 c.innerHTML+=table7([['閉塞 / 2,400|Closed',k7.closed],['80%超|Above 80%',k7.high],['石膏 t|Deposit t',f(k7.total/1000,2)],['平均 mm|Mean mm',f(k7.avg,2)],['総流量 Nm³/h|Total flow',f(k7.flow,0)],['差圧 Pa|Pressure Pa',k7.invalid?'—':f(k7.dp)],['側孔閉塞 %|Port blockage',f(s.port[i]*100)],['最大付着 ID|Worst',k7.worst+1],['選択管 kg|Selected kg',f(s.mass[i])]])
 if(k7.invalid)e7('p',c,L('全閉塞または差圧がモデル範囲外。条件を見直してください。|All blocked or pressure outside model.'))
 for(let j of [20,22,23,25,26,28])btn7(c,modes5[j],()=>go5(j))
}
function update7(){
 dirty7=false;k7=S7.calc();let p=P7,i=id7,f=fmt7,s=S7
 if(mode===18){$('read7').innerHTML='<b>19　/　INLET</b><h2>'+L(modes5[18])+'</h2>'+L('左　管群　｜　右　入口|Bank ← Gas inlet')+'<div class="aux">'+L('架空の模式図|Fictional schematic')+'</div>';return}
 let mm=view7.map(grow7)
 if(mode===23){
 let j=0;while(j<40&&s.th[i*40+j]<56.49-p.film/1000)j++
 let d=scope7?p.depth:Math.min(p.depth,Math.max(0,j*.1-.04))
 eye.position.set(0,0,-d+.026);eye.lookAt(0,0,-5);head7.position.copy(eye.position);$('flag7').textContent=(scope7?'X-RAY · ':'')+f(d,2)+' m  /  '+f(s.th[i*40+Math.max(0,Math.floor(d*10))],2)+' mm'+(d<p.depth?' · STOP':'')
 }
 if(mode===25){
 $('flag7').textContent=mm.map((v,j)=>'ABCD'[j]+' '+f(v,2)+' mm').join('   /   ')
 }
 if(mode===24)$('flag7').textContent=L('洗浄|Wash')+' '+s.history.clean[i]+'  ·  '+L('交換|Replace')+' '+s.history.swap[i]+(s.history.damage[i]?L('   損傷例・交換候補| Damaged'):'')
 if([19,20,21].includes(mode))$('flag7').textContent=k7.invalid?L('全閉塞または圧力範囲外|Blocked or out of range'):L('有効径|Bore')+' '+f(Math.max(0,120-2*s.max[i]-p.film/500))+' mm  ·  '+f(s.speed[i])+' m/s'
 $('time7').value=p.day;$('day7').textContent=f(p.day,1)+' d'
 $('read7').innerHTML='<b>JBR　/　'+(mode+1)+'</b><h2>'+L(modes5[mode])+'</h2>'+(mode===25?L('最大厚・膜込み|Peak incl. film'):'#'+(i+1)+'　'+f(s.mean[i],2)+' mm　'+f(s.block[i]*100)+'%')+'<div class="aux">'+table7([['最大 mm|Max mm',f(s.max[i],2)],['Nm³/h',f(s.gas[i])],['閉塞本数|Closed',k7.closed],['全体 t|Total t',f(k7.total/1000)]])+'<small>'+L('仮想条件による試算|Illustration')+'</small></div>'
 if(mode===25)$('read7').innerHTML='<b>26 / LAB</b><h2>'+L(modes5[25])+'</h2>'+L('仮想比較・最大厚 mm|Scenario · peak mm')+'<div class="aux">'+table7(mm.map((v,j)=>['ABCD'[j]+' '+L(titles7[slots7[j]]),f(v,2)]))+'<small>'+L('位置による偏りを除いた代表管。膜厚を含みます。|Matched locations incl. film.')+'</small></div>'
 let fuel=s.fuel();$('fuel7').textContent=p.C+p.H+p.O+p.S+p.water>100?'Σ >100%':f(fuel.coal/1000)+' t/h · Dry '+f(fuel.dry,0)+' / Wet '+f(fuel.wet,0)+' Nm³/h · Δ '+f(100*(fuel.wet/1000000-1))+'%'
 if(!$('chart7').hidden)chart7()
}
function setcam7(a){eye.position.fromArray(a);orbit.target.fromArray(a,3);orbit.update()}
function enter7(){
 root7.traverse(o=>{o.geometry?.dispose();o.material?.dispose();if(o.isInstancedMesh)o.dispose()});root7.clear();view7=[];sprays7=[]
 $('chart7').hidden=!(mode===22||mode>=26);$('flag7').textContent=''
 orbit.enabled=mode!==23;orbit.autoRotate=false;orbit.enableDamping=false;orbit.update();orbit.enableDamping=true
 eye.fov=mode===18?79:mode===23?88:42;eye.aspect=innerWidth/innerHeight;eye.updateProjectionMatrix()
 stage7.environment=scene.environment;stage7.environmentIntensity=.38
 if(mode===18){inlet7();setcam7([.17,1.4,3.65,.1,1.26,-.8]);head7.intensity=1.7}
 else if($('chart7').hidden){
 for(let j=0;j<(mode===25?4:1);j++)core7(j)
 let d=(mode===25?.76:mode===19?.22:.34)*Math.max(1,.9/eye.aspect)
 setcam7(split7?[.13,d*.72,d*.58,0,0,-.075]:[0,0,d,0,0,-.04]);head7.intensity=mode===23?.008:.044
 }
 forms7();update7()
}
function frame7(now){
 let dt=Math.min(.25,Math.max(0,(now-last7)*.001));last7=now;t7+=dt
 if(playing7&&mode!==18){P7.day=Math.min(3650,P7.day+rate7*dt);dirty7=true;if(P7.day===3650){playing7=false;forms7()}}
 if(dirty7)update7()
 if(!$('chart7').hidden){r.setClearColor(0x0a1d2a);r.clear();return}
 if(mode===18)move7()
 if(mode!==23){orbit.update();head7.position.copy(eye.position)}
 r.render(stage7,eye)
}
function menu7(){
 let m=$('mode');m.replaceChildren()
 for(let [a,b,name] of [[0,5,'発電所|Plant'],[5,18,'吸収塔|JBR'],[18,25,'付着と保全|Scaling'],[25,30,'比較と分析|Analysis'],[30,35,'表面処理 LAB|Surface'],[35,45,'V9 • 2400管|2400 pipes']]){
 let g=e7('optgroup',m);g.label=L(name);for(let j=a;j<b;j++){let opt=new Option(String(j+1).padStart(2,'0')+'  '+L(modes5[j]));g.append(opt);if(lite6&&j<5||standalone7&&j<19)opt.hidden=opt.disabled=true}
 if(![...g.children].some(x=>!x.disabled))g.hidden=true
 }
 m.selectedIndex=mode
}

if(test)window.trial7=(day,t)=>{t7=t;last7=performance.now();P7.day=day;dirty7=true;frame7(last7);return {avg:k7.avg,closed:k7.closed,flow:k7.flow}}

modes5[5]='吸収塔断面 • V9.1|Reactor V9'
modes5[18]='排ガス流入口 • V9.1|Inlet V9'
modes5.push('管内観察|Pipe lab','被膜比較|Coating lab','清掃・補修|Maintenance','壁面・摩耗|Erosion','分析|Dashboard')
modes5.push('吸収塔全体|Full scale JBR','4000本俯瞰|Sparger field','点検通路|Walkway','噴霧と流入口|Gas inlet','分解展示|Exploded','ガス追跡|Gas journey','全管付着分布|Deposition','区画別施工|Coating area','保全マップ|Service map','内部探索|Explore')
const E=(()=>{
const defaults={time:58,speed:2,solid:64,gas:62,mist:75,stick:72,rough:43,anti:82,smooth:17,wear:68,corr:70,bond:86,film:50,wash:80,age:26,clean:88,seed:121,dist:5,inlet:0,id:1,case:0,from:15,to:70,rows:5,diam:90,length:5,grain:70,crystal:65,soft:46,hard:55,cycle:50,texture:44,flow:0,state:1,view:2,part:0,slice:40,mix:70}
let hot=false,p={...defaults},events=[],playing=false,paused=false,clock=1,last=0,active=false,fold=innerWidth<880,dirty=true,next=0,models=[],fields=[],points=[],hits=[],mixers=[],labels=[],tab=0,wet=true
const pi=Math.PI,tau=pi*2,cap=v=>Math.min(1,Math.max(0,v)),fmt=(v,d=1)=>Number(v).toFixed(d),pct=v=>fmt(v*100,0)+'%',rnd=i=>{let a=Math.sin(i*127.1+p.seed*37.33)*43758.5453;return a-Math.floor(a)},N=48,M=64,letters='ABCDE',cases=['未処理','上部 50%','下部 50%','全長','指定範囲'],parts=['工業内壁','FRP 表面','金属配管','ポンプ羽根車','ファン羽根','スプレーノズル']
const tower=()=>mode===5||mode===18||mode>=35||mode===30&&p.view===7
// Coordinate convention: the viewer on the walkway looks down -Z. Inlet at +X.
function makeGrid(){
 const cells=[null],blocks=[]
 for(let col=0;col<8;col++)for(let row=0;row<10;row++){
 let x=8.05-col*2.56,z=11.52-row*2.56,block=blocks.length;blocks.push({x,z})
 for(let k=0;k<7;k++)for(let j=0;j<8;j++){
 if((j===3||j===4)&&k>=2&&k<=4)continue
 let X=x+(.5*7-j)*.302
 cells.push({x:X,z:z+(3-k)*.34,block,dist:(9.107-X)/20.034})
 }}
 return {cells,blocks}
}
const {cells:grid,blocks}=makeGrid()
let region=0,face=0,selected=new Set(),brush=0,anchor=null,scope=0
function policy(c,id){
 if(!region||c===0)return c
 if(region===1)return id<=1000?3:0
 if(region===2)return id<=2500?3:0
 return selected.has(id)?region===3?3:4:0
}
function flags(ids){let bits=new Uint8Array(4001);for(let i of ids)bits[i]=1;return bits}
function event9(op){
 let e={op,t:p.time,eff:p.clean/100,easy:p.wash/100}
 if(scope){e.ids=scope===1?[p.id]:Array.from(selected);e.bits=flags(e.ids)}
 return e
}
function resetSettings(){region=face=scope=brush=0;selected.clear();anchor=null}
function options9(){return {region,face,scope,selection:[...selected]}}
function loadOptions(data){
 let o=data.options||{region:0,face:0,scope:0,selection:[]}
 function ok(ids){return Array.isArray(ids)&&ids.length<=4000&&ids.every(i=>Number.isInteger(i)&&i>=1&&i<=4000)}
 if(!ok(o.selection)||![0,1,2,3,4].includes(o.region)||![0,1,2].includes(o.face)||![0,1,2].includes(o.scope))throw Error()
 for(let e of data.events){delete e.bits;if(e.ids){if(!ok(e.ids))throw Error();e.bits=flags(e.ids)}}
 selected=new Set(o.selection);region=o.region;face=o.face;scope=o.scope
}

const covered=(c,u)=>[false,u<.5,u>=.5,true,u>=Math.min(p.from,p.to)/100&&u<Math.max(p.from,p.to)/100][c]&&p.film>0
const coord=id=>[(id-1)%12*1.16-6.38,((id-1)/12|0)*1.16-2.6]
const posFactor=d=>.35+.65*Math.exp(-d*2.8)
function condition(t,c,history=events){
 let start=0,washes=[],repair=0,n=0
 for(let e of history)if(e.t<=t){if(e.op===2){start=repair=e.t;washes=[];n=0}else if(e.op===1){repair=e.t;n=0}else{washes.push(e);n++}}
 let u=(t-start)/100,a=(t-repair)/100
 let abrasion=(a*p.gas*p.solid/5000+n*.22)*(1-p.wear/110)*45/(p.film+10)
 let corrosion=(1-p.corr/100)*a*.32,peel=cap((1-p.bond/100)*(a+n*.28)),left=cap(1-abrasion-corrosion-a*p.age/180-peel)
 let damage=cap(.055*washes.length+u*p.gas*p.solid/36000)
 return {u,left,damage,peel,corrosion,abrasion:cap(abrasion),washes:washes.length}
}
// A service event acts only on material already present at that instant.
function segments(t,history,h){
 let out=[],past=[],last=0
 for(let e of history){
 if(e.t>t)break
 if(e.op===2){out=[];past=[]}
 else out.push({dt:(e.t-last)/100,state:condition(e.t,0,past),event:e})
 last=e.t;past.push(e)
 }
 out.push({dt:(t-last)/100,state:h})
 return out
}
function field(c,t=p.time,id=p.id,history=events,n=N,m=M){
 let exterior=c===6;history=history.filter(e=>!e.ids||e.bits?.[id]||!e.bits&&e.ids.includes(id));c=exterior?policy(4,id):policy(c,id)
 let h=condition(t,c,history),inside=new Float32Array(n*m),outside=new Float32Array(n*m),film=new Float32Array(n*m),open=[],zone=[0,0,0],coat=0,area=0,total=0,outer=0,rough=0,layer=0
 let stages=segments(t,history,h)
 let pattern=Math.round(grid[id].dist*10000)*2+grid[id].block%2;let x=grid[id].dist,dist=p.inlet?2*Math.min(x,1-x):x,uniform=p.dist===0,side=p.dist===3||p.dist===5?posFactor(dist):1
 let radius=p.diam/2,raw=p.solid/100*p.stick/100*(.35+p.gas/100)*side
 for(let j=0;j<n;j++){
 let u=(j+.5)/n,z=[1,1.55-1.1*u,.45+1.1*u,1,1,1.35-.78*u+.32*Math.exp(-(((u-.94)/.07)**2))][p.dist],treated=covered(c,u)&&(exterior||!(region&&face===2))
 if(treated)coat+=1/n
 let aperture=0
 for(let k=0;k<m;k++){
 let i=j*m+k,a=tau*k/m,noise=rnd(pattern*3213+i),patch=.5+.25*Math.sin(5*a+u*19+pattern)+.25*Math.cos(9*a-31*u+p.seed)
 let f=treated&&patch>h.peel*.75?h.left:0,ra=(p.rough*(1-f)+p.smooth*f)/100+h.damage*(1-f)
 let uneven=uniform?1:p.dist===4?.12+noise*1.76:(.38+.86*patch+.36*noise)*(p.dist>=3?1-.24*Math.sin(a):1)
 let b=0
 for(let {dt,state:q,event:e} of stages){
 let ef=treated&&patch>q.peel*.75?q.left:0,rq=(p.rough*(1-ef)+p.smooth*ef)/100+q.damage*(1-ef)
 let dust=p.grain*p.mist/1e4,cr=p.crystal/100*Math.sqrt(q.u),soft=p.soft/100*(1-q.u*.55),hard=p.hard/100*q.u,dry=p.cycle/100*(uniform?1:.6+.8*(1-u)),tex=p.texture/100*rq
 b+=raw*dt*z*(.45*dust+.31*cr+.19*soft+.26*hard+.18*dry+.44*tex)*uneven*(1-p.anti*ef/100)
 if(e?.op===0)b*=1-e.eff*(.58+.4*e.easy*ef)
 }
 let v=inside[i]=Math.min(.985*radius,57*b),o=outside[i]=Math.min(radius*.45,17*b*(uniform?1:.35+u*1.25))
 film[i]=f;layer+=f;rough+=ra;total+=v;outer+=o;zone[Math.min(2,Math.floor(u*3))]+=v;area+=v>.5?1:0
 aperture+=Math.max(0,1-(v+f*p.film*.01)/radius)**2
 }
 open.push(aperture/m)
 }
 let count=n*m,mean=total/count,left=coat?layer/count/coat:0
 let coatOut=coat,filmOut=film
 if(!exterior&&region&&face!==0&&c!==0){
 let outerField=field(face===1?0:6,t,id,history,n,m)
 outside.set(outerField.outside);outer=outerField.outer*count;coatOut=outerField.coat;filmOut=outerField.film
 }
 return {inside,outside,film,filmOut,coatOut,open,zone:zone.map(v=>v*3/count),mean,outer:outer/count,area:area/count,coat,left,rough:rough/count,material:coat*p.film/50*p.length/5*p.diam/90,wear:coat*(1-left)*p.film,clean:58+40*coat*left*p.wash/100,amount:mean/radius*100,...{h}}
}
const stage=new T.Scene(),root=new T.Group(),cam8=new T.PerspectiveCamera(36,1,.012,300),control=new OrbitControls(cam8,canvas)
control.enabled=false;control.enableDamping=true;control.minDistance=.18;control.maxDistance=130
stage.add(root,new T.HemisphereLight(0xe5f7ff,0x778697,1.38),pos(new T.DirectionalLight(0xffefd9,2.65),4,9,6),pos(new T.DirectionalLight(0x83deff,2.4),-4,3,-6))
const grad=document.createElement('canvas');grad.width=8;grad.height=512
let ctx=grad.getContext('2d'),g=ctx.createLinearGradient(0,0,0,512);g.addColorStop(0,'#071625');g.addColorStop(.55,'#214158');g.addColorStop(1,'#091b2b');ctx.fillStyle=g;ctx.fillRect(0,0,8,512)
stage.background=new T.CanvasTexture(grad);stage.background.colorSpace=T.SRGBColorSpace
const normal8=new Uint8Array(256*256*4),rough8=normal8.slice()
for(let i=0;i<65536;i++){let a=rnd(i);normal8.set([85+85*a,85+85*rnd(i+1),248,255],4*i);rough8.set([255,115+139*a,255,255],4*i)}
const maps=[normal8,rough8].map(data=>{let t=new T.DataTexture(data,256,256);t.wrapT=t.wrapS=T.RepeatWrapping;t.repeat.set(3,5);t.needsUpdate=true;return t})
const mat=(color,metalness=.2,roughness=.47,opacity=1)=>new T.MeshStandardMaterial({color,metalness,roughness,side:T.DoubleSide,transparent:opacity<1,opacity,depthWrite:opacity===1})
const mesh=(geo,m,x=0,y=0,z=0,parent=root)=>{let o=new T.Mesh(geo,typeof m==='number'?mat(m):m);parent.add(o);return pos(o,x,y,z)}
const box=(w,h,d,...args)=>mesh(new T.BoxGeometry(w,h,d),...args),cyl=(r,h,...args)=>mesh(new T.CylinderGeometry(r,r,h,32),...args)
const tube=(a,b,r,m)=>{let x=V(...a),y=V(...b),o=mesh(new T.CylinderGeometry(r,r,x.distanceTo(y),24,1,true),m,...x.clone().lerp(y,.5).toArray());o.quaternion.setFromUnitVectors(V(0,1,0),y.sub(x).normalize());return o}
function line(path,r,m){for(let j=1;j<path.length;j++){tube(path[j-1],path[j],r,m);if(j<path.length-1)mesh(new T.SphereGeometry(r,16,10),m,...path[j])}}
const dummy=new T.Object3D()
function batch8(geo,m,count){let o=new T.InstancedMesh(geo,m,count);root.add(o);o.frustumCulled=false;return o}
function stamp(o,i,x,y,z,w=1,h=w,d=w,a=0){dummy.position.set(x,y,z);dummy.rotation.set(0,a,0);dummy.scale.set(w,h,d);dummy.updateMatrix();o.setMatrixAt(i,dummy.matrix)}
function tag(label,x,y,z,color='#e2f4ff'){let el=document.createElement('span');el.textContent=label;el.style.color=color;$('labels8').append(el);labels.push([el,V(x,y,z)])}
function clear(){resetNine();let trash=new Set();root.traverse(o=>{if(o.geometry)trash.add(o.geometry);if(o.material)trash.add(o.material);if(o.isInstancedMesh)trash.add(o)});trash.forEach(x=>x.dispose());root.clear();$('labels8').replaceChildren();points=[];models=[];hits=[];mixers=[];labels=[]}
const colours=[0xff9944,0x59cfff,0xe4ffff,0x39f9ae,0xffebba,0xbb99ff]
function particles(type,n,rad,fn){
 let count=Math.ceil(n*[.33,.6,1,1.45][quality]),geo=type===4?new T.OctahedronGeometry(1):new T.SphereGeometry(1,6,4)
 let o=batch8(geo,new T.MeshBasicMaterial({color:colours[type],transparent:true,opacity:type===2?.58:.92,depthWrite:false}),count)
 points.push(()=>{o.visible=wet&&(p.flow===0||p.flow===type+1)&&!(type===3&&(camera9===2||camera9===3));if(!o.visible)return
 o.count=Math.floor(count*density9*(type===1?p.mist/78:type===0||type===3||type===2?p.gas/90:type===4?p.solid/90:1));o.count=Math.min(count,o.count)
 for(let i=0;i<o.count;i++){
 let a=rnd(i*13),b=rnd(i*7+23),t=(clock*(.8+.4*b)*(type===0||type===3?p.gas/60:1)+a*11)%1
 let [x,y,z,s=1,stretch=1]=fn(t,i,a,b),v=rad*s*(.52+.8*b)*(tower()&&camera9>=4&&type===0?.4:1)
 stamp(o,i,x,y,z,v,v*stretch,v)
 }o.instanceMatrix.needsUpdate=true})
}
function along(path,t){let f=t*(path.length-1),i=Math.min(path.length-2,Math.floor(f));return path[i].map((v,j)=>v+(path[i+1][j]-v)*(f-i))}
let camera9=1,mapMode=0,explode=0,person=true,flash=false,layerOff=new Set(),groups={},deckY=0,travel9=0,follow9=false,free9=false,joystick=[0,0],density9=1
let current9=null,gen9=0,running9=false,queued9=null,worker9,updateBank,focus9,light9,guide9,low9,details9,detailKey='',last9=0
const surfaces=['天井','回収室','入口・分配室','床・通路','下降管','上昇管','吸収槽','撹拌機','循環系','粒子','人形']
function resetNine(){gen9++;queued9=null;groups={};stage.fog=null;current9=null;updateBank=null;detailKey=''}
function calculation(input){
 p=input.p;events=input.events;region=input.region;face=input.face;selected=new Set(input.selection)
 let values=new Float32Array(4000*9),cache=new Map(),sum=0,bare=0,treated=0,material=0,removed=0,wear=0,area=0,n=0,avgOuter=0
 let recent=events.filter(e=>e.t<=p.time)
 for(let i=1;i<=4000;i++){
 let c=policy(p.case,i),his=recent.filter(e=>!e.ids||e.bits[i]),key=grid[i].x.toFixed(4)+'_'+grid[i].block%2+'_'+his.map(e=>recent.indexOf(e)).join('.')
 function calc(k){
 let id=key+'_'+k
 if(!cache.has(id))cache.set(id,field(k,p.time,i,his,48,64))
 return cache.get(id)
 }
 let f=calc(c),a=calc(0),b=Math.max(f.coatOut,f.coat)
 if(b>0)treated++
 let r=(i-1)*9,ratio=p.diam/90*p.length/5*(f.coatOut+f.coat)
 material+=ratio*p.film/50;area+=ratio;sum+=f.mean;bare+=a.mean;avgOuter+=f.outer;wear+=f.h.damage;n+=his.length
 let last=his.at(-1)
 values.set([f.mean,f.outer,f.open[Math.min(47,Math.floor(p.slice*.48))],b,b?f.h.left:0,last?last.op+1:0,f.h.damage,f.open[0],f.zone[0]],r)
 }
 function fieldArea(c){let k=0;for(let j=0;j<48;j++)if(covered(c,(j+.5)/48))k++;return k/48}
 return {values,sum:sum/4000,bare:bare/4000,treated,material,area,wear:wear/4000,n,avgOuter:avgOuter/4000}
}
function startWorker(){
 let src='let p,events,region,face,selected;const N=48,M=64,tau=2*Math.PI,cap='+cap+',rnd='+rnd+',covered='+covered+',posFactor='+posFactor+';\n'+[makeGrid,policy,condition,segments,field,calculation].join('\n')+'\nconst grid=makeGrid().cells;onmessage=e=>{let a=calculation(e.data);postMessage({...a,g:e.data.g},[a.values.buffer])}'
 let url=URL.createObjectURL(new Blob([src],{type:'text/javascript'}))
 worker9=new Worker(url);URL.revokeObjectURL(url)
 worker9.onmessage=({data})=>{
 running9=false
 if(data.g===gen9&&active&&tower()&&updateBank){current9=data;updateBank();panel9()}
 if(queued9){let v=queued9;queued9=null;send9(v)}
 }
 worker9.onerror=e=>{console.error(e.message);$('caption8').textContent='全管計算エラー '+e.message}
}
function send9(v){
 if(!worker9)startWorker()
 if(running9){queued9=v;return}
 running9=true;worker9.postMessage(v)
}
function bank9(){send9({p:{...p},events,...options9(),g:gen9})}
function stoneTex(kind){
 let a=document.createElement('canvas');a.width=512;a.height=512
 let b=a.getContext('2d'),random=991,f=()=>((random=Math.imul(1664525,random)+1013904223>>>0)/4294967296)
 let g=b.createLinearGradient(0,0,0,512)
 let palette=kind===1?['#394338','#a3ac8a','#89a888','#318961','#047549','#086442','#064332']:kind===2?['#a9a694','#c5c7bc','#bbbcaa','#bbb9ac','#cbc9b7','#b1b3a6','#898d84']:['#655d53','#878476','#9e9c8d','#87847c','#928d81','#7a786f','#55524e']
 palette.forEach((s,i)=>g.addColorStop(i/6,s));b.fillStyle=g;b.fillRect(0,0,512,512)
 for(let i=0;i<5800;i++){
 let x=f()*512,y=f()*512,h=f()
 b.fillStyle=f()>.49?'#ebefdf':'#332d24';b.globalAlpha=.018+f()*.08
 b.beginPath();b.ellipse(x,y,.5+f()*7,.3+h*(kind===1?32:7),0,0,tau);b.fill()
 }
 for(let i=0;i<340;i++){let x=f()*512,y=f()*(kind===1?265:512)
 b.fillStyle=i%3?'#fffbe9':'#554137';b.globalAlpha=f()*.27
 for(let j=0;j<18;j++){x+=f()*7-3.5;y+=f()*5-2.25;b.fillRect(x,y,f()*5,1+f()*3)}}
 let t=new T.CanvasTexture(a);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t
}
const finish9=[0,1,2].map(stoneTex)
function reactor(){
 let extent=13.3,L=p.length,level=.65-L,floor=level-3.05,H=3.55,top=5.25,R=p.diam*.00105,coarse=quality<2?8:12
 const slate=mat(0x344b58,.64),steel=mat(0x73838b,.71),silver=mat(0xbac5be,.55),teal=mat(0x126340,.22),rail=mat(0xf2a147,.36),dark=mat(0x142535,.26),pipe=mat(0x9daead,.2,.5),darkGreen=mat(0x104535),grey=mat(0x777e75),blue=mat(0x367392,.52)
 function finish(k,m=.1){let o=mat(0xffffff,m,wet?.55:.81);o.map=finish9[k];o.normalMap=maps[0];o.normalScale.setScalar(.18);return o}
 let concrete=finish(2),lined=finish(1),rust=finish(0,.47)
 const group=n=>{let g=new T.Group();g.name=surfaces[n];root.add(g);groups[n]=g;return g}
 surfaces.forEach((_,i)=>group(i))
 let section=0
 function layer(i){section=i}
 function obj(o){groups[section].add(o);return o}
 function B(...args){return obj(box(...args))}
 function C(...args){return obj(cyl(...args))}
 function P(a,b,r,m){return obj(tube(a,b,r,m))}
 function batch(g,m,n){let o=obj(batch8(g,m,n));o.frustumCulled=true;return o}
 function ring(x,y,z,r,t,m){let o=obj(mesh(new T.TorusGeometry(r,t,6,24),m,x,y,z));o.rotation.x=pi/2;return o}
 function multi(w,h,d,m,list){let o=batch(new T.BoxGeometry(w,h,d),m,list.length);list.forEach((a,i)=>stamp(o,i,...a));return o}
 let seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i))
 layer(0)
 B(39.4,.23,26.85,slate,2.5,top,0)
 multi(39.8,.25,.12,steel,seq(15,i=>[2.5,top+.17,-13.3+i*1.9]))
 layer(1)

 B(39,1.7,.18,steel,2.5,H+.86,-13.3)
 // Outlet passes through the collector wall only.
 for(let sign of [-1,1])B(.2,1.7,7.3,steel,-17,H+.85,sign*9.65)
 B(.2,.19,12,steel,-17,H+.095,0)
 for(let y of [H+.13,top])B(6,.16,12,teal,-20,y,0)
 for(let z of [-6,6])B(6,1.6,.12,teal,-20,H+.86,z)
 for(let z of [-13.3,13.3])B(39,.18,.18,slate,2.5,H,z)
 layer(2)
 B(39,H,.18,grey,2.5,H/2,-13.3);B(.2,H,26.6,grey,-17,H/2,0)
 // Single shared diaphragm below the collector
 multi(39,.165,.13,rust,seq(11,i=>[2.5,H-.07,-12.8+i*2.56]))
 multi(.19,.17,26.5,rust,seq(9,i=>[-15.6+i*4.4,H-.095,0]))
 multi(.14,H,.14,rust,seq(6,i=>[9.51,H/2,-12.8+i*5.12]))
 multi(.3,.12,.3,slate,seq(6,i=>[9.51,.06,-12.8+i*5.12]))
 let lamps=new T.MeshBasicMaterial({color:0xe6fbff})
 multi(.16,.054,1.66,lamps,seq(12,i=>[10.65+(i%2)*5.9,H-.21,-12+(i>>1)*4.8]))
 // Wide inlet at right, a clear gap between spray rail and the inspection aisle.
 B(.18,.22,26.6,dark,22,H-.10,0)
 for(let y of [.08,3.34])B(2.4,.18,26.6,slate,23.2,y,0)
 for(let z of [-13.2,13.2])B(2.4,3.4,.15,slate,23.2,1.74,z)
 for(let y of [.08,3.34])B(5,.18,26.6,slate,19.55,y,0)
 for(let z of [-13.2,13.2])B(4.8,3.4,.15,slate,19.6,1.74,z)
 multi(.2,3.4,.22,steel,seq(11,i=>[18.9,1.72,-12.8+i*2.56]))
 for(let y of [.43,1.32,2.19,3.02])B(.78,.079,26,steel,20.5,y,0).rotation.z=-.23
 for(let y of [.37,1.37,2.51])P([17.42,y,-13],[17.42,y,13],y===2.51?.119:.069,blue)
 multi(.14,2.96,.105,slate,seq(6,i=>[17.62,1.55,-12.8+i*5.12]))
 let nozzles=batch(new T.CylinderGeometry(.05,.094,.29,12).rotateZ(-1.2),silver,64)
 for(let i=0;i<64;i++)stamp(nozzles,i,17.25,i%2?2.44:1.3,-12.4+(i>>1)*.8)
 layer(3)
 B(2.92,.22,26.6,concrete,11.03,-.11,0)
 B(4.76,.18,26.6,grey,14.87,-.1,0)
 B(.12,.25,26.48,teal,9.51,.118,0)
 B(.08,.07,26.5,steel,12.47,.02,0)
 multi(7.7,.008,.018,slate,seq(18,i=>[13.4,.006,-12.75+i*1.5]))
 for(let z of [-11,-4,3,10])B(.89,.019,1.05,dark,11,.011,z)
 multi(.88,.026,.022,steel,seq(84,i=>[11,.025,-11.5+(i/21|0)*7+i%21*.05]))
 multi(.027,.027,1.02,steel,seq(24,i=>[10.61+i%6*.155,.027,-11+(i/6|0)*7]))
 for(let x of [-16.65,9.43])B(x<0?.78:.34,.21,26.6,grey,x,-.11,0)
 for(let z of [-13.05,13.05])B(25.9,.19,.51,grey,-3.45,-.106,z)
 multi(26,.19,.12,steel,seq(11,i=>[-3.47,-.18,-12.8+i*2.56]))
 multi(.13,.21,25.7,slate,seq(11,i=>[-16.27+i*2.56,-.21,0]))
 // Perforated repeating tile. A real opening for every pipe and for each riser.
 let shape=new T.Shape();shape.moveTo(-1.28,-1.28);shape.lineTo(-1.28,1.28);shape.lineTo(1.28,1.28);shape.lineTo(1.28,-1.28);shape.closePath()
 function hole(x,z,r){let a=new T.Path();a.absarc(x,-z,r,0,tau,false);shape.holes.push(a)}
 hole(0,0,.349)
 for(let j=1;j<=50;j++)hole(grid[j].x-blocks[0].x,grid[j].z-blocks[0].z,R*.865)
 let tileGeo=new T.ShapeGeometry(shape,quality<2?4:6).rotateX(-pi/2)
 B(5.12,.20,25.6,concrete,-13.71,-.11,0)
 let tiles=batch(tileGeo,concrete,80)
 blocks.forEach(({x,z},i)=>stamp(tiles,i,x,0,z))
 let lip=batch(new T.LatheGeometry([[R*.825,0],[R*.825,.052],[R*.903,.066],[R*1.067,.054],[R*1.09,.007],[R*1.19,.002]].map(v=>new T.Vector2(...v)),coarse),mat(0xb1b4a2,.29,.55),4000)
 let bores=batch(new T.CircleGeometry(R*.833,coarse).rotateX(-pi/2),new T.MeshBasicMaterial({color:0x132029,side:T.DoubleSide}),4000)
 let heatGeo=new T.PlaneGeometry(.292,.328).rotateX(-pi/2),cells=batch(heatGeo,new T.MeshBasicMaterial({side:T.DoubleSide,toneMapped:false}),4000)
 let gypsum=batch(new T.RingGeometry(.005,1,coarse).rotateX(-pi/2),mat(0xf1e5cb,.05,.72),4000)
 let bore=new T.InstancedBufferAttribute(new Float32Array(4000),1);gypsum.geometry.setAttribute('bore',bore)
 gypsum.material.onBeforeCompile=s=>{s.vertexShader='attribute float bore;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nif(length(position.xz)<.5) transformed.xz*=200.0*bore;')}
 let rimShadow=batch(new T.RingGeometry(R*1.04,R*1.27,coarse).rotateX(-pi/2),mat(0x4e5043,.1,.9),4000)
 for(let i=0;i<4000;i++){
 let {x,z}=grid[i+1];stamp(lip,i,x,0,z);stamp(bores,i,x,.003,z);stamp(cells,i,x,.09,z);stamp(gypsum,i,x,.055,z,R*.85);stamp(rimShadow,i,x,.001,z)
 }
 let lodmat=new T.ShaderMaterial({
 uniforms:{bank:{value:null}},
 vertexShader:'attribute float ix;varying vec2 coord;varying vec2 tile;void main(){coord=uv*2.-1.;tile=vec2((mod(ix,100.)+.5)/100.,(floor(ix/100.)+.5)/40.);gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}',
 fragmentShader:'uniform sampler2D bank;varying vec2 coord;varying vec2 tile;void main(){float d=length(coord);if(d>1.)discard;vec4 attr=texture2D(bank,tile);vec3 c=mix(vec3(.46,.51,.49),vec3(.12,.69,.65),attr.g);c*=.94+.23*coord.y;if(d<.67)c=vec3(.86,.81,.68);if(d<.67*attr.r)c=vec3(.065,.106,.124);if(d>.88)c=vec3(.26,.29,.28);gl_FragColor=vec4(c,1.);}'
 })
 let bankData=new Uint8Array(4000*4),bankTex=new T.DataTexture(bankData,100,40)
 lodmat.uniforms.bank.value=bankTex;lodmat.addEventListener('dispose',()=>bankTex.dispose())
 let lod=batch(new T.PlaneGeometry(R*2.51,R*2.51).rotateX(-pi/2),lodmat,4000)
 lod.geometry.setAttribute('ix',new T.InstancedBufferAttribute(Float32Array.from({length:4000},(_,i)=>i),1))
 for(let i=0;i<4000;i++){let q=grid[i+1];stamp(lod,i,q.x,.015,q.z)}
 hits.push(lip,bores,cells,lod)
 focus9=ring(0,.12,0,R*1.36,.023,new T.MeshBasicMaterial({color:0xff973c}))
 layer(4)
 let barrels=[],hollow=new T.CylinderGeometry(R,R,L,quality<=1?6:10,1,true)
 for(let j=0;j<8;j++){
 let o=batch(hollow,pipe,500);o.userData.offset=j*500
 for(let k=0;k<500;k++){let {x,z}=grid[1+j*500+k];stamp(o,k,x,-L/2,z)}
 barrels.push(o);hits.push(o)
 }
 let ends=batch(new T.RingGeometry(.78*R,R,8).rotateX(-pi/2),silver,4000)
 for(let i=0;i<4000;i++){let {x,z}=grid[i+1];stamp(ends,i,x,-L,z)}
 details9=batch(new T.LatheGeometry([[R*.8,.05],[R*.82,0],[R*.82,-L],[R,-L],[R+.001,-L+.03],[R+.001,0],[R*1.12,.029],[R*.8,.05]].map(v=>new T.Vector2(...v)),24),mat(0xa1aaa6,.15),80);details9.frustumCulled=false;details9.count=0
 layer(5)
 let seals=batch(new T.RingGeometry(.327,.405,28).rotateX(-pi/2),teal,480)
 let risers=batch(new T.CylinderGeometry(.351,.351,H+1.92,28,1,true),lined,80)
 let collars=batch(new T.CylinderGeometry(.399,.399,.069,24,1,true),teal,240)
 let flanges=batch(new T.CylinderGeometry(.436,.436,.09,24,1,true),rust,80)
 let bolts=batch(new T.CylinderGeometry(.022,.022,.055,6),steel,640)
 blocks.forEach(({x,z},i)=>{
 stamp(risers,i,x,(H-1.12)/2,z,1,1,1,0)
 ;[-1.52,-.16,.04,H-.16,H+.16,H+.40].forEach((y,k)=>stamp(seals,i*6+k,x,y,z))
 for(let j=0;j<3;j++)stamp(collars,i*3+j,x,[-1.45,.046,H+.28][j],z)
 stamp(flanges,i,x,H-.14,z)
 for(let k=0;k<8;k++)stamp(bolts,8*i+k,x+.4*Math.sin(k*pi/4),H-.2,z+.4*Math.cos(k*pi/4))
 })
 layer(6)
 B(39.2,.38,26.9,slate,2.5,floor,0)
 B(39,-floor,.18,grey,2.5,floor/2,-13.3)
 let endWall=B(.18,-floor,26.6,steel,22,floor/2,0);B(.18,-floor,26.6,steel,-17,floor/2,0)
 for(let y of [floor,level,0,H,top])B(39.5,.17,.17,steel,2.5,y,13.35)
 let water=B(38.8,level-floor,26.36,mat(0x407c80,.13,.23,.42),2.5,(level+floor)/2,0);water.visible=wet
 let surface=B(38.8,.045,26.3,mat(0x6eac9e,.12,.3,.49),2.5,level,0);surface.visible=wet;surface.material.normalMap=maps[0]
 let panels=[]
 function panel(i,w,h,d,x,y,z,m){layer(i);panels.push(B(w,h,d,m,x,y,z))}
 panel(1,39,1.6,.15,2.5,H+.8,13.32,steel);B(.16,1.72,26.66,steel,22,H+.8,0)
 panel(2,39,H,.13,2.5,H/2,13.3,grey);panel(6,39,-floor,.13,2.5,floor/2,13.3,steel)
 layer(6)
 multi(.31,top-floor,.32,slate,seq(12,i=>[-17+i*3.54,(top+floor)/2,-13.44]))
 for(let z of [-13.42,13.42])for(let x of [-17,22])B(.35,top-floor,.35,slate,x,(top+floor)/2,z)
 layer(7)
 for(let x of [-12,-4,4,12,19])for(let z of [-8,1,10]){
 let o=new T.Group();groups[7].add(o);pos(o,x,floor+.84,z);mixers.push(o);cyl(.32,1.32,blue,0,0,0,o)
 for(let j=0;j<4;j++){let a=pi*j/2;let blade=box(1.48,.12,.51,silver,.87*Math.cos(a),0,.87*Math.sin(a),o);blade.rotation.order='YXZ';blade.rotation.y=-a;blade.rotation.x=.44}
 P([x-2.1,floor+.45,z-1.37],[x+2.1,floor+.45,z-1.37],.116,blue)
 }
 layer(8)
 let loops=[]
 for(let z of [-9,-3,3,9]){
 let path=[[20,floor+1,z],[24,floor+1,z],[24,2.51,z],[17.42,2.51,z],[17.42,.37,z]]
 loops.push(path)
 for(let j=1;j<path.length;j++)P(path[j-1],path[j],.169,blue)
 C(.65,1.4,blue,24,floor+1,z).rotation.x=pi/2
 C(.49,1.61,silver,24,floor+1,z).rotation.x=pi/2
 B(2,.31,2.6,slate,24,floor+.24,z)
 for(let y of [floor+2,-.47,2.43])ring(24,y,z,.195,.05,silver)
 }
 for(let z of [-13.5,13.5]){
 B(39,.17,1.06,slate,2.5,top+.24,z)
 multi(.053,1,.053,rail,seq(21,i=>[-16.9+i*1.94,top+.76,z]))
 for(let y of [top+.8,top+1.23])P([-17,y,z],[22,y,z],.036,rail)
 }
 for(let i=0;i<23;i++)B(1.16,.12,.46,steel,21.1,floor+.45+i*.53,-12.85+i*.55)
 for(let x of [20.55,21.65])P([x,floor+1.3,-12.85],[x,floor+13,-.5],.04,rail)
 layer(10)
 for(let j=0;j<5;j++)P([9.78+j*.23,.128,-3.2],[9.78+j*.23,.128,1.75],.093,pipe)
 let man=groups[10],suit=mat(0x21303f,.08),boot=mat(0x172029),pants=mat(0x415f76,.08),lid=mat(0xf0e7cf,.15)
 function oval(x,y,z,w,h,d,m){let o=obj(mesh(new T.SphereGeometry(1,14,10),m,x,y,z));o.scale.set(w,h,d);return o}
 function limb(a,b,t,m){P(a,b,t,m);oval(...a,t,t,t,m);oval(...b,t,t,t,m)}
 for(let k of [-1,1]){
 let x=10.6+k*.116,z=3.9+k*.09
 limb([x,.87,3.9],[x-.05,.51,z],.099,pants)
 limb([x-.05,.5,z],[x,.19,z],.085,pants)
 oval(x-.052,.079,z,.151,.081,.092,boot)
 C(.092,.19,boot,x,.18,z)
 limb([10.59+k*.18,1.346,3.92+k*.12],[10.5+k*.245,1.083,3.92+k*.127],.08,suit)
 limb([10.5+k*.245,1.083,3.92+k*.127],[10.38+k*.184,1.01,3.88+k*.153],.069,suit)
 oval(10.38+k*.184,.965,3.88+k*.153,.061,.083,.058,boot)
 }
 oval(10.6,.893,3.9,.214,.155,.16,pants)
 oval(10.6,1.172,3.9,.253,.356,.184,suit)
 C(.239,.056,rail,10.6,1.22,3.9).scale.z=.74
 C(.202,.056,boot,10.6,.929,3.9).scale.z=.82
 oval(10.57,1.578,3.9,.13,.176,.124,boot)
 oval(10.57,1.68,3.9,.164,.123,.157,lid)
 C(.183,.024,lid,10.558,1.667,3.9);C(.165,.019,rail,10.57,1.705,3.9)
 layer(6)
 let exterior=[]
 function skin(o){exterior.push(o);return o}
 skin(multi(.32,top-floor,.37,slate,seq(16,i=>[-16.9+2.59*i,(top+floor)/2,13.55])))
 skin(multi(39.6,.18,.25,silver,seq(6,i=>[2.5,floor+.4+i*(top-floor-.7)/5,13.69])))
 for(let y of [0,3.55]){
 skin(B(39.5,.18,1.32,steel,2.5,y,14.05))
 skin(multi(.065,1.04,.065,rail,seq(41,i=>[-17+i*.978,y+.57,14.62])))
 for(let h of [.54,1.07])skin(P([-17,y+h,14.62],[22,y+h,14.62],.036,rail))
 }
 for(let i=0;i<5;i++){
 let x=-14.8+i*8
 skin(P([x,floor,14.98],[x,top+.62,14.98],.22,blue))
 skin(P([x,top+.62,14.98],[x,top+.62,7.5],.22,blue))
 for(let y of [-5,-1,3,5.7])skin(ring(x,y,14.98,.235,.058,silver))
 }
 layer(1)
 let lidHoles=new T.Shape();lidHoles.moveTo(-17,-13.3);lidHoles.lineTo(22,-13.3);lidHoles.lineTo(22,13.3);lidHoles.lineTo(-17,13.3);lidHoles.closePath()
 for(let {x,z} of blocks){let h=new T.Path();h.absarc(x,-z,.35,0,tau,true);lidHoles.holes.push(h)}
 let plate=new T.ExtrudeGeometry(lidHoles,{depth:.28,bevelEnabled:false,curveSegments:14}).rotateX(-pi/2)
 let partition=obj(mesh(plate,mat(0x91a6ad,.28),0,H-.14,0))
 partition.name='分配室・回収室 隔壁'
 let edge=B(39.1,.32,.12,mat(0x204f61,.3),2.5,H,13.36)
 let stripe=B(39.1,.105,.03,new T.MeshBasicMaterial({color:0xb9e9f7}),2.5,H,13.435)
 tag('処理済みガス回収室',-9,4.45,13.6,'#6ff7c2')
 tag('隔壁',1.6,H,13.6,'#d2f3ff')
 tag('未処理ガス分配室',12,1.67,13.6,'#ffb56c')
 tag('吸収槽',10,level-1.34,13.6,'#a4ebff')
  light9=new T.PointLight(0xfff3d9,0,11,2);root.add(light9)
 guide9=new T.PointLight(0xfff8e4,12,8);root.add(guide9)
 // surface deposits
 layer(3)
 let deposits=batch(new T.DodecahedronGeometry(1),mat(wet?0xd3cbb5:0xfff8ea,.02,.75),2000)
 layer(2)
 let streaks=batch(new T.DodecahedronGeometry(1),mat(0xd2ccba,.04,.85),600)
 layer(9)
 let initial=root.children.length
 let route=i=>grid[1+(i*137)%4000]
 function feed(i,a=.55,b=.5){
 let {x,z,block}=route(i),hub=blocks[block],lane=hub.z+(z<hub.z?-1:1)*(.66+.43*b)
 return [[24,.5+2.3*a,lane],[17.25,.5+2.3*a,lane],[10,1+1.7*b,lane],[x,1.23,lane],[x,.86,z],[x,.04,z],[x,-L,z]]
 }
 function path(i){let {x,z,block}=route(i),b=blocks[block]
 return [...feed(i),[x,level,z],[x,level+.25,z],[b.x,-1.76,b.z],[b.x,H+.72,b.z],[-16.95,H+.8,b.z*.4],[-22.8,H+.8,b.z*.4]]}
 particles(0,1900,.058,(t,i,a,b)=>along(feed(i,a,b),t))
 particles(1,1600,.038,(t,i,a,b)=>[17.12-t*(1.3+3.6*a+p.gas/52),(i%2?2.39:1.25)*(1-.18*t-.81*t*t),-12.4+(i>>1)%32*.8+(b-.5)*t*1.64,1-.68*t,1.46])
 particles(1,490,.074,(t,i)=>along(loops[i%4],t))
 particles(1,740,.042,(t,i)=>{let {x,z}=route(i);return along([[14.8,.38,z],[x,.17,z],[x,-L,z]],t)})
 particles(2,1750,.083,(t,i,a,b)=>{let {x,z}=route(i);return [x+.12*Math.sin(i)*t,-L-.22*Math.sin(t*pi)+t*.65,z+.12*Math.cos(i)*t,.66+t]})
 particles(3,1780,.066,(t,i)=>along(path(i).slice(7),t))
 particles(4,1550,.058,(t,i,a,b)=>[36*a-15+.45*Math.sin(t*tau)*p.mix/100,level-.19-t*2.57+.68*Math.sin(t*pi)*p.mix/100,25*b-12.5,.4+t])
 particles(5,510,.061,(t,i,a,b)=>[(i%5)*7.7-12+a,floor+.5+2.55*t,((i>>2)%3)*9-9.4+b*.29])
 root.children.slice(initial).forEach(o=>groups[9].add(o))
 let trace=new T.CurvePath(),line=path(17).map(a=>V(...a))
 for(let j=1;j<line.length;j++)trace.add(new T.LineCurve3(line[j-1],line[j]))
 trace.getPointAt=t=>trace.getPoint(t)
 trace.getTangentAt=t=>trace.getTangent(t)
 let trail=obj(mesh(new T.TubeGeometry(trace,150,.043,6,false),new T.MeshBasicMaterial({color:0xffba69})))
 let colors=[],tg=trail.geometry,dryLen=trace.getCurveLengths()[5],wetLen=trace.getCurveLengths()[6]
 for(let k=0;k<=150;k++){
 let d=trace.getLength()*k/150,c=new T.Color(d<dryLen?colours[0]:d<wetLen?colours[2]:colours[3])
 for(let j=0;j<7;j++)colors.push(c.r,c.g,c.b)
 }
 tg.setAttribute('color',new T.Float32BufferAttribute(colors,3));trail.material.vertexColors=true;trail.material.color.set(0xffffff)
 let bead=obj(mesh(new T.SphereGeometry(.047,14,8),new T.MeshBasicMaterial({color:0xfffaf1})))
 low9={edge,stripe,endWall,lod,partition,exterior,panels,path,feed,trace,trail,bead,risers,collars,flanges,bolts,cells,bores,lip,rimShadow,gypsum,barrels,ends,tiles,deposits,streaks}
 updateBank=()=>{
 let color=new T.Color(),base=new T.Color(),f=current9?.values
 let {x,z}=grid[p.id];focus9.position.set(x,.119,z)
 for(let k=0;k<4000;k++){
 let j=k*9,a=f?.[j]||0,o=f?.[j+1]||0,co=f?.[j+3]||0,open=f?.[j+2]??1,loss=f?.[j+4]||0,op=f?.[j+5]||0
 let idx=mapMode===2?1-open:mapMode===5?1-loss:a/(p.diam*.21)
 if(mapMode===3)color.set(co?'#29ebc9':'#37546a')
 else if(mapMode===4)color.set(['#41576b','#72dcfa','#fdab5f','#bba3ff'][op])
 else if(mapMode===5&&!co)color.set('#344951')
 else color.copy(heat(idx))
 if(k+1===p.id)color.set('#ffffff')
 cells.setColorAt(k,color);let aperture=Math.sqrt(f?.[j+7]??1)
 bore.setX(k,aperture);bankData[4*k]=p.state?aperture*255:255;bankData[4*k+1]=co*255
 base.set(co?0x0e9b92:0x7b8586).lerp(new T.Color(0xffedcd),p.state?cap(o/5):0)
 barrels[k/500|0].setColorAt(k%500,base)
 lip.setColorAt(k,base)
 }
 bankTex.needsUpdate=bore.needsUpdate=true;for(let o of [...barrels,cells,lip])o.instanceColor.needsUpdate=true
 for(let i=0;i<2000;i++){let id=(i*373)%4000,{x,z}=grid[1+id],s=p.state?Math.min(.079,(f?.[9*id+8]||0)*.005)*rnd(i):0
 stamp(deposits,i,x+.09*Math.sin(i),.046,z+.09*Math.cos(i),s,s*.58,s*1.24,i)}
 for(let i=0;i<600;i++){let b=blocks[i%80],s=p.state?Math.min(.24,(f?.[i%80*450]||0)*.016)*rnd(i):0
 if(i%4)stamp(streaks,i,b.x+.35*Math.sin(i),2.28+rnd(i+5),b.z+.35*Math.cos(i),s,s*1.9,s*.62,i)
 else stamp(streaks,i,b.x,rnd(i+3)*H,-13.18,s*3,s*3,s)}
 deposits.instanceMatrix.needsUpdate=streaks.instanceMatrix.needsUpdate=true
 }
 models.push(()=>{updateBank();bank9()})
 apply9()
}
function apply9(){
 if(!low9||!tower())return
 let a=low9,inside=[4,5,6,7,8].includes(camera9),map=mapMode>0,e=explode/100
 let lift=[10,7,3.6,2.9,0,1.4,-3,-5,0,0,2.9]
 surfaces.forEach((s,i)=>{let o=groups[i];o.visible=!layerOff.has(i);o.position.y=e*lift[i]})
 deckY=groups[3].position.y
 groups[10].visible&&=person
 groups[9].visible&&=e<.01&&!map&&wet
 groups[0].visible&&=camera9===0||e>0
 a.endWall.visible=camera9!==1||innerWidth>=innerHeight;a.exterior.forEach(o=>o.visible=camera9===0)
 a.panels.forEach(o=>o.visible=camera9===0)
 groups[5].visible&&=!map&&camera9!==2
 groups[2].visible&&=!map
 groups[8].visible&&=!map
 groups[10].visible&&=!map
 a.cells.visible=map
 a.gypsum.visible=!map&&p.state!==0
 a.bores.visible=!map
 a.lip.visible=a.rimShadow.visible=!map
 a.deposits.visible=!map
 a.trail.visible=a.bead.visible=mode===40&&p.flow===0
 if(!e&&inside&&!follow9){groups[6].visible=groups[7].visible=false}
 if(!e&&(map||camera9===2)){
 groups[4].visible=groups[6].visible=groups[7].visible=false
 }
 // The separator belongs to the structure, independently of the collection walls.
 groups[1].visible=!map&&camera9!==2&&camera9!==3
 for(let o of groups[1].children)if(o!==a.partition&&o!==a.edge&&o!==a.stripe)o.visible=!layerOff.has(1)&&(!a.panels.includes(o)||camera9===0)
 a.partition.visible=true
 if(map)groups[0].visible=false
 if(camera9===13||inside||follow9||camera9===12)groups[0].visible=!layerOff.has(0)
 if(layerOff.has(5)||layerOff.has(1))groups[9].visible=false
 if(camera9===2||camera9===3) a.trail.visible=a.bead.visible=false
 stage.fog=inside?new T.FogExp2(0x596258,.034):null
 stage.environmentIntensity=inside?.28:.5
 r.toneMappingExposure=inside?.8:.91
}

const heat=v=>new T.Color('#17354e').lerp(new T.Color('#39d5c1'),cap(v*3)).lerp(new T.Color('#ffb451'),cap((v-.29)*2.7)).lerp(new T.Color('#e55535'),cap((v-.64)*3))
function specimen(c,x,view){
 let R=p.diam/100,H=p.length*1.08,cross=view===3,cut=[2,5,6].includes(view),flat=view===4,zoom=view===6,ghost=view===1,hm=view===5
 let n=cross?1:N,m=cut?M/2:M,beg=cut?pi/2:0,scale=zoom?4:1
 let parent=new T.Group();root.add(parent);parent.position.x=x
 if(cross)parent.rotation.x=pi/2
 const resin=mat(0x8fa9ba,.09,.43,ghost?.19:1),coat=mat(0x01c2af,.12,.34)
 const plaster=mat(0xffffff,.02,wet?.61:.96,ghost?.24:1)
 plaster.normalMap=maps[0];plaster.roughnessMap=maps[1];plaster.normalScale.setScalar(.58)
 plaster.vertexColors=true
 const sample=(j,k)=>(cross?Math.min(47,Math.floor(p.slice*.48)):Math.min(N-1,j))*M+(k+(cut?16:0))%M
 function layer(kind,material){
 let geom=new T.BufferGeometry(),count=(n+1)*(m+1),verts=new T.BufferAttribute(new Float32Array(6*count),3),col=new T.BufferAttribute(new Float32Array(6*count),3),uv=new T.BufferAttribute(new Float32Array(4*count),2),ix=[]
 let quad=(a,b,c,d)=>ix.push(a,b,c,a,c,d)
 for(let j=0;j<=n;j++)for(let k=0;k<=m;k++){
 let a=j*(m+1)+k,b=a+1,d=a+m+1,e=d+1
 for(let s of [0,count]){uv.setXY(a+s,k/m,j/n);if(j<n&&k<m)quad(a+s,b+s,e+s,d+s)}
 if((j===0||j===n)&&k<m)quad(a,b,b+count,a+count)
 if((k===0||k===m)&&j<n)quad(a,d,d+count,a+count)
 }
 geom.setIndex(ix);geom.setAttribute('position',verts);geom.setAttribute('color',col);geom.setAttribute('uv',uv)
 if((hm||flat)&&kind===2)material=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,toneMapped:false})
 let o=mesh(geom,material,0,0,0,parent);o.frustumCulled=false
 models.push(()=>{
 let f=fields[c];o.visible=kind===0||kind===1&&f.coat>0||kind===4&&f.coatOut>0||(kind===2||kind===3)&&p.state!==0&&(f.mean>0||flat||hm)
 if(!o.visible)return
 let color=new T.Color()
 for(let j=0;j<=n;j++)for(let k=0;k<=m;k++){
 let a=beg+k*tau/M,i=sample(j,k),y=(.5-j/n)*(cross?.23:H),d=f.inside[i],b=f.outside[i],a0=R*(1+.04*f.h.damage*(1-f.film[i])),a1=a0-f.film[i]*p.film*.001*scale
 let ro=R+.15+f.filmOut[i]*p.film*.001*scale;let radii=[[a0,R+.15],[a0,a1],[a1,Math.max(.001,a1-d*.02)],[ro,ro+b*.02],[R+.15,ro]][kind]
 if(hm||flat)color.copy(heat(d/(p.diam*.5)))
 else color.set(wet?0xd2c6ac:0xfff9e9).multiplyScalar(.61+.39*rnd(i+9)+.12*Math.sin(j*.85)-.18*p.hard/100*f.h.u)
 for(let l=0;l<2;l++){
 let v=j*(m+1)+k+l*count,r0=radii[l]
 if(flat)verts.setXYZ(v,(k/m-.5)*5.8,y,l*(.002+d*.014))
 else verts.setXYZ(v,Math.sin(a)*r0,y,Math.cos(a)*r0)
 col.setXYZ(v,color.r,color.g,color.b)
 }
 }
 verts.needsUpdate=col.needsUpdate=true;geom.computeVertexNormals();geom.computeBoundingSphere()
 })
 }
 if(!flat){layer(0,resin);layer(1,coat);layer(4,coat)}
 layer(2,plaster)
 if(!flat&&!hm)layer(3,plaster)
 if(!flat&&!cross&&!hm){
 let grain=batch8(new T.OctahedronGeometry(1),mat(wet?0xe5ddc7:0xf7f2e6,.05,wet?.32:.81),480)
 models.push(()=>{let f=fields[c];grain.visible=p.state!==0;for(let i=0;i<480;i++){
 let j=rnd(i+2)*N|0,k=rnd(i*32)*m|0,a=beg+tau*k/M,q=sample(j,k),outer=i%4===0,d=outer?f.outside[q]:f.inside[q],rad=outer?R+.15+.019*d+f.filmOut[q]*p.film*.001*scale:R-.02*d-f.film[q]*p.film*.001*scale
 let sz=Math.min(.067,d*.007)*rnd(i+1)*p.crystal/65
 stamp(grain,i,x+rad*Math.sin(a),(.5-(j+.5)/N)*H,rad*Math.cos(a),sz,sz*(1+2*rnd(i+5)),sz*.7,a)
 }grain.instanceMatrix.needsUpdate=true})
 }
 if(mode===31){tag(letters[c]+'  '+cases[c],x,-H*.5-.45,0,c?'#82f2dc':'#ffcb8c')
 let el=labels.at(-1)[0];models.push(()=>el.textContent=letters[c]+' '+(innerWidth<640?['無','上','下','全'][c]:cases[c])+' · '+fmt(fields[c].amount,1))}
}
function erosion(){
 let part=p.part,metal=mat(part===1?0xb2c9ca:0x889baa,part===1?.08:.72)
 if(part<2)box(5.5,4,.34,metal,0,0,-.17)
 else if(part===2||part===5){let o=mesh(new T.CylinderGeometry(part===5?.78:1.7,1.7,4,64,1,true),metal);for(let y of [-2,2])mesh(new T.TorusGeometry(y>0&&part===5?.78:1.7,.14,10,64),metal,0,y,0).rotation.x=pi/2}
 else{cyl(.65,.85,metal).rotation.x=pi/2;for(let j=0;j<8;j++){let a=j*pi/4;let o=box(part===3?1.83:2.2,part===3?.44:.84,.25,metal,1.42*Math.cos(a),1.42*Math.sin(a),0);o.rotation.z=a+.28;o.rotation.x=.26}}
 let patches=batch8(new T.DodecahedronGeometry(1),mat(0xffffff,.1,.63),1500)
 models.push(()=>{let f=fields[p.case],h=f.h
 metal.roughness=cap(.25+f.rough);metal.color.set(0x8598a3).lerp(new T.Color(0x13aa9f),f.coat*f.left)
 for(let i=0;i<1500;i++){
 let a=rnd(i+9),u=rnd(i+7),x=a*5.4-2.7,y=2-4*u,z=0,angle=0
 if(part===2||part===5){angle=(a-.5)*pi;let rad=part===2?1.7:.78+.92*u;x=rad*Math.sin(angle);z=rad*Math.cos(angle)}
 if(part===3||part===4){let b=i%8*pi/4;x=1.42*Math.cos(b)+(a-.5)*1.68*Math.cos(b+.28);y=1.42*Math.sin(b)+(a-.5)*1.68*Math.sin(b+.28);z=.13+(u-.5)*.14}
 let tr=covered(p.case,u),q=tr?h.abrasion+h.peel:h.damage,cor=tr?h.corrosion:h.u*.31,crust=i%3===0,v=crust?f.outside[(u*N|0)*M+(a*M|0)]*.023:i%3===1?q*.21:cor*.38
 if(p.state===0)v=0
 let s=Math.min(.18,v*rnd(i+3));stamp(patches,i,x,y,z,s*1.4,s,s*.58,angle);patches.setColorAt(i,new T.Color(crust?0xffefd3:i%3===1?0x293946:0xa4512b))
 }patches.instanceMatrix.needsUpdate=patches.instanceColor.needsUpdate=true})
 particles(4,480,.047,(t,i,a,b)=>[(a-.5)*4+1-t,(b-.5)*3,4.5*(1-t)+(part===2||part===5?1.5:.15)])
}
function fit(){
 if(tower())return fit9();cam8.fov=36;
 let w=innerWidth,h=innerHeight,small=w<880,bw=fold||small?0:308,hh=Math.max(160,h-(small?262:228)),ww=w-bw
 cam8.clearViewOffset();cam8.aspect=w/h;cam8.setViewOffset(w,h,bw/2,small?0:-5,w,h)
 let close=mode===18,group=mode===30&&p.view===7
 let spec=mode===31?[12.2,p.length*1.08+2.65]:mode===33?[7,6.3]:mode===32?[3.6,p.length*1.37]:p.view===4?[7,p.length*1.22]:p.view===3?[3.4,3.4]:p.view===6?[3.4,3.4]:[3.6,p.length*1.37]
 let [sw,sh]=tower()?close?[12,8]:group?[15,10]:[29.5,10+p.length]:spec
 let d=Math.max(sw*h/ww,sh*h/hh)/.65
 let target=tower()?close?V(-7.4,.55,0):group?V(0,-1,0):V(0,(3-p.length)/2,0):V(0,0,0)
 let dir=tower()?close?V(-.31,.23,1):group?V(.26,.88,1):V(.17,.245,1):(p.view===3||p.view===4)&&mode!==32||mode===31?V(0,mode===31?.48:0,1):V(.33,.42,1)
 control.enableDamping=false;control.update();control.target.copy(target);cam8.position.copy(target).addScaledVector(dir.normalize(),d);control.update();control.enableDamping=true;cam8.updateProjectionMatrix()
}
function rebuild(reset=true){
 clear();wet=p.state===1||p.state===2
 if(tower())reactor()
 else if(mode===31)for(let c=0;c<4;c++)specimen(c,(c-1.5)*2.74,hot?5:2)
 else if(mode===33)erosion()
 else specimen(p.case,0,mode===32?2:p.view===7?2:p.view)
 if(reset)fit();dirty=true
}
document.head.insertAdjacentHTML('beforeend',`<style>
#e8,.eight #desk,.eight #tray,.eight #board6,.eight #toggle6,.eight #line6,.eight #pick,.eight #lang,.eight #fps{display:none!important}
.eight #e8{display:block!important;--mint:#84efdb;--line:#385368;--dim:#afc8d6;font:13px system-ui;color:#eff8ff}
.eight header{padding:12px 18px;background:#071723eb;border-bottom:1px solid #243b4b}
#e8 button,#e8 select{font:500 12px system-ui;border-radius:7px;height:32px;border-color:#456072;background-color:#132f42;padding:0 10px;white-space:nowrap}
#e8 select{padding-right:22px}#e8 button:hover,#e8 button.on{color:#062631;background:var(--mint);border-color:var(--mint)}
#e8 .bar{display:flex;align-items:center;gap:6px;overflow-x:auto;scrollbar-width:thin}
#e8 nav,#dock8,#side8,#legend8,#caption8,#labels8 span,#scenes8{position:fixed;z-index:2}
#e8 nav{top:78px;left:16px;right:16px}#e8 nav strong{margin-right:auto;color:var(--mint);font:600 12px monospace;letter-spacing:2px}
#side8,#dock8{background:#0a1d2ceF;border:1px solid var(--line);border-radius:14px;box-shadow:0 12px 38px #02101f4d;backdrop-filter:blur(14px)}
#side8{width:296px;right:16px;top:127px;bottom:112px;overflow:auto;padding:12px;scrollbar-width:thin;scrollbar-color:#43647a transparent;z-index:3}
#e8 .tabs{position:sticky;top:-12px;z-index:1;background:#0a1d2c;padding:8px 0 12px;justify-content:space-between}
#e8 .tabs button{padding:0 9px;height:29px}
#e8 h3{font-size:13px;margin:14px 0 7px;border-top:1px solid var(--line);padding-top:11px;color:var(--mint);letter-spacing:.05em}
#e8 p{line-height:1.68;color:var(--dim);margin:7px 0;font-size:12px}
#e8 label{display:flex;gap:6px;align-items:center;justify-content:space-between;min-height:32px;font-size:12px}
#e8 label input{width:103px;margin-left:auto}#e8 input{accent-color:var(--mint);min-width:0}
#e8 output{font:12px monospace;color:var(--mint);min-width:26px;text-align:right}
#side8 select{max-width:170px}#side8 select,#side8 button{margin:2px 0}
#e8 table{width:100%;font-size:11px;border-collapse:collapse;text-align:right;font-variant-numeric:tabular-nums}#e8 td,#e8 th{padding:5px 2px;border-bottom:1px solid #284254}#e8 td:first-child,#e8 th:first-child{text-align:left;color:var(--dim)}
#e8 th{color:var(--mint)}#e8 .stats{display:grid;grid-template-columns:1fr 1fr;gap:6px}
#e8 .stats div{background:#122e41;padding:8px;border-radius:7px;color:var(--dim);font-size:11px}
#e8 .stats em{display:block;color:white;font:600 20px system-ui}
#labels8 span{pointer-events:none;transform:translate(-50%,-50%);background:#071824d9;padding:4px 8px;font-size:11px;border-radius:5px;white-space:nowrap;z-index:1}
#legend8{left:18px;top:175px;display:flex;gap:10px;flex-wrap:wrap;font-size:11px;text-shadow:0 1px 4px #001225}
#scenes8{left:16px;top:124px;max-width:calc(100vw - 345px)}
#caption8{bottom:120px;left:20px;max-width:calc(100vw - 360px);color:#c0d6df;font-size:12px;pointer-events:none;text-shadow:0 1px 4px #001123}
#dock8{bottom:12px;left:16px;right:16px;padding:11px 14px}
#dock8 input{flex:1;min-width:70px}#e8 .foot{display:flex;justify-content:space-between;gap:8px;font-size:11px;color:var(--dim);margin-top:8px}
#e8 .foot span:first-child{color:#f1c18e}#e8 .tiny{font-size:11px;color:var(--dim)}
#e8 canvas{width:100%;height:auto;touch-action:pan-y;border-radius:6px}
#e8 .bar::-webkit-scrollbar{height:0}
@media(max-width:879px),(max-height:580px){
.eight header{padding:8px}.eight header b{font-size:10px}#e8 nav{left:7px;right:7px;top:59px}
#e8 nav strong{display:none}#e8 nav button,#e8 #scenes8 button,#e8 #dock8 button{font-size:11px;padding:0 7px;height:30px}
#e8 nav button:last-child{position:sticky;right:0;box-shadow:-4px 0 10px #071725}
#side8{top:98px;bottom:124px;right:7px;width:min(320px,96vw);background:#081e2bfa}
#dock8{bottom:6px;left:6px;right:6px;padding:7px}
#dock8 .bar{flex-wrap:wrap;gap:4px}#dock8 input{order:9;flex-basis:77%}
#e8 .foot{font-size:10px;flex-wrap:wrap;gap:2px;margin-top:3px}
#scenes8{left:7px;max-width:97vw;top:98px}#legend8{top:140px;left:9px;gap:5px;font-size:10px}
#caption8{bottom:126px;left:9px;max-width:95vw;font-size:10px}
#labels8 span{font-size:9px;padding:2px 4px}#e8 #dock8 select{height:29px;font-size:11px}
}
@media(max-height:540px){#legend8,#caption8{display:none}#scenes8{top:92px}#dock8 input{flex-basis:80px}#side8{bottom:90px}}
@media(max-width:879px){
.eight header b:after{content:none}
#e8 nav{gap:3px}#e8 nav button{padding:0 5px;font-size:10px}
#e8 #scenes8{gap:3px}#e8 #scenes8 select{padding-left:5px;font-size:10px}
#e8 #scenes8 button{font-size:10px;padding:0 5px}
#e8 #labels8 span{font-size:9px}
#e8 .foot{line-height:1.35}
}
@media(min-width:880px){#e8 #scenes8{max-width:calc(100vw - 330px)}}
</style>`)
let ui=document.createElement('div');ui.id='e8';document.body.append(ui)
ui.innerHTML='<nav class="bar"></nav><div id="labels8"></div><div class="bar" id="scenes8"></div><div id="legend8"></div><div id="caption8"></div><div id="side8"></div><div id="dock8"></div>'
let nav=ui.querySelector('nav'),side=$('side8'),sc=$('scenes8'),dock=$('dock8')
const add=(parent,tag,txt)=>{let e=document.createElement(tag);parent.append(e);if(txt!=null)e.textContent=txt;return e}
function btn(parent,txt,fn,on=false){let e=add(parent,'button',txt);e.onclick=fn;e.classList.toggle('on',on);return e}
function select(parent,arr,value,fn){let e=add(parent,'select');e.replaceChildren(...arr.map(v=>new Option(v)));e.selectedIndex=value;e.onchange=()=>fn(e.selectedIndex);return e}
function bar(parent){let e=add(parent,'div');e.className='bar';return e}
let limits={},names={solid:'スラリー固形分',gas:'ガス流動',mist:'液滴接触',stick:'付着傾向',rough:'母材粗さ',anti:'非粘着性',smooth:'被膜粗さ',wear:'耐摩耗性',corr:'耐食性',bond:'被膜密着性',film:'被膜厚さ',wash:'清掃性',age:'経年劣化',clean:'清掃効果',seed:'乱数シード',from:'開始位置 %',to:'終了位置 %',id:'観察管 ID',rows:'列数 × 12',diam:'内径指数',length:'長さ指数',grain:'液滴固形分',crystal:'結晶成長',soft:'軟質堆積',hard:'硬質スケール',cycle:'乾湿変化',texture:'粗さの影響',slice:'断面位置 %',mix:'撹拌'}
for(let k in defaults)limits[k]=[0,100]
Object.assign(limits,{id:[1,4000],rows:[1,5],diam:[60,108],length:[4,7],seed:[1,999],case:[0,4],dist:[0,5],state:[0,3],inlet:[0,1],view:[0,7],part:[0,5],flow:[0,7],speed:[1,10]})
const selectField=(txt,k,options)=>select(add(side,'label',txt),options,p[k],v=>{p[k]=v;rebuild(false);layout()})
function ranges(keys){for(let k of keys.split(' ')){
 let l=add(side,'label',names[k]),e=add(l,'input'),v=add(l,'output',p[k])
 Object.assign(e,{type:'range',min:limits[k][0],max:k==='id'?4000:limits[k][1],value:p[k],id:'r8'+k})
 e.oninput=()=>{v.value=p[k]=+e.value;dirty=true;if(k==='rows')p.id=Math.min(p.id,4000);if(['rows','length','diam'].includes(k))rebuild();if(k==='id'&&tower())dirty=true}
 if(k==='rows')e.onchange=()=>layout()
}}
const header8=s=>add(side,'h3',s),note=s=>add(side,'p',s)
const flows=['全流体','未処理ガス','スラリー','気泡','処理済みガス','石膏粒子','酸化空気','流体なし'],views8=['外観','透明','縦断面','横断面','内壁展開','熱分布','被膜断面','管群'],dist8=['均一','上部優先','下部優先','片側偏り','ランダム','複合分布']
function service(op){
 if(scope===2&&!selected.size){alert('先に対象を選択してください');return}
 if(events.length>=100){alert("履歴は100件までです。保存してからリセットしてください。");return}
 playing=false;events=events.filter(e=>e.t<=p.time);events.push(event9(op));p.state=3;rebuild(false);layout()
}
function serviceButtons(parent){
 btn(parent,'清掃',()=>service(0));btn(parent,'再被覆',()=>service(1));btn(parent,'交換',()=>service(2));btn(parent,'戻す',()=>{events.pop();dirty=true;layout()})
}
function layout(){
 let scroll=side.scrollTop;nav.replaceChildren();side.replaceChildren();sc.replaceChildren();dock.replaceChildren()
 add(nav,'strong',tower()?'JBR   /   4,000':'CT–121   /   LAB')
 ;['吸収塔','流入口','管内','被膜比較','保全','壁面','分析'].forEach((v,i)=>{let id=[5,18,30,31,32,33,34][i];btn(nav,v,()=>go5(id),mode===id)})
 btn(nav,fold?'設定 ＋':'閉じる',()=>{fold=!fold;fit();layout()},fold)
 side.hidden=fold;ui.classList.toggle('fold',fold)
 if(tower()){
 select(sc,['清掃後・乾燥','通常運転','長期付着','保全点検'],p.state,v=>{p.state=v;if(v===0){playing=false;paused=false}if(v===2)p.time=90;if(v===1&&p.time===0)p.time=25;rebuild(false);layout()})
 select(sc,flows,p.flow,v=>{p.flow=v;layout()})
 btn(sc,'管内へ',()=>{p.view=2;go5(30)})
 }else if(mode===33)select(sc,parts,p.part,v=>{p.part=v;rebuild()})
 else if(mode===32)serviceButtons(sc)
 else if(mode===31){add(sc,'span','A–D   同一条件で比較');btn(sc,hot?'石膏に戻す':'熱分布',()=>{hot=!hot;rebuild(false);layout()},hot)}
 else select(sc,views8,p.view,v=>{p.view=v;rebuild();layout()})
 if(mode!==31&&!region)select(sc,cases.map((v,i)=>letters[i]+'  '+v),p.case,v=>{p.case=v;rebuild(false);layout()})
 btn(sc,'視点復帰',fit)
 $('legend8').innerHTML=tower()?(wet?['排ガス','循環液','気泡','処理済み','石膏','酸化空気'].map((s,i)=>p.flow&&p.flow!==i+1?'':'<span style="color:#'+colours[i].toString(16).padStart(6,'0')+'">● '+s+'</span>').join(''):'停止・無液'):mode===33?'青緑　被膜　／　褐色　腐食　／　濃紺　摩耗':(mode===31&&hot||(mode===30||mode===34)&&(p.view===5||p.view===4))?'薄　<span style="display:inline-block;width:105px;height:9px;background:linear-gradient(90deg,#17354e,#39d5c1,#ffb451,#e55535)"></span>　厚':'樹脂母材　／　<span style="color:#67ecdc">被膜</span>　／　石膏'
 $('caption8').textContent=tower()?'管をタップして観察　｜　下部槽 → ポンプ → 冷却噴霧 → 管内 → 吸収槽':mode===31?'上半分と下半分を入れ替え、入口側の付着の差を比較します。':mode===33?'処理面の付着と摩耗を別々に評価。形状は模式図です。':'上端から下端までの仮想分布　｜　内壁の堆積に伴って開口が狭まります。'
 let tabs=bar(side);tabs.classList.add('tabs')
 ;['結果','条件','被膜','解説'].forEach((v,i)=>btn(tabs,v,()=>{tab=i;side.scrollTop=0;layout()},i===tab))
 if(tab===0){
 let e=add(side,'div');e.id='results8';if(p.state===0)note('無液表示では付着層を隠しています。数値は選択時点の仮想値を保持します。')
 if(mode===32){ranges('clean');serviceButtons(bar(side))}
 if(mode!==31)ranges('id')
 if((mode===30||mode===34)&&p.view===3)ranges('slice')
 add(side,'canvas').id='chart8';add(side,'div').id='detail8'
 }else if(tab===1){
 selectField('分布','dist',dist8);selectField('流入','inlet',['右片側','両側の比較仮定'])
 ranges('solid gas mist stick rough mix seed');header8('付着機構の重み');ranges('grain crystal soft hard cycle texture')
 header8('仮想寸法・配置');ranges('diam length id');note('80 区画 × 50 本。ID 1 から流入口側の区画順。両側の仮定は分布計算のみ変更。')
 let j=bar(side);btn(j,'JSON 保存',save);btn(j,'読込',()=>infile.click())
 }else if(tab===2){
 selectField('処理','case',cases);ranges('from to');note('開始・終了は E のみ。上端が 0%、下端が 100%。')
 ranges('anti smooth wear corr bond film wash age clean');note('各値は無次元の仮定。非粘着性は初期の付着に、耐摩耗性は性能の持続に影響します。')
 }else{
 header8('なぜ脱硫する？');note('燃料中の硫黄に由来する SO₂ の大気への排出を減らします。下降管でガスを液中へ導き、気泡を作ることで気液の接触面積を増やします。')
 header8('吸収 → 酸化・中和 → 晶析');note('CaCO₃ + SO₂ + ½O₂ + 2H₂O → CaSO₄·2H₂O + CO₂');note('総括式です。酸化用空気を供給し、石膏が結晶化する過程を簡略化しています。撹拌で固形分が懸濁します。')
 btn(side,'MODE 14　反応アニメーション',()=>go5(13))
 header8('上端にも付着する理由');note('この仮想例では石膏を含む循環液で排ガスを冷却します。液滴が気流に運ばれ、上端や内壁に接触すると乾湿変化で固形分が残り、結晶が成長し得ます。複合分布では流入口から遠い管ほど接触を弱く設定しました。')
 header8('部分施工と清掃');note('被膜は対象区間だけの付着を抑えます。清掃の繰り返しで被膜を失うと、母材の粗さが再び影響します。再被覆では残留物を消さず、交換で履歴を区切ります。')
 header8('V7 資料ビュー');btn(side,'旧断面',()=>go5(5,true));btn(side,'旧流入口',()=>go5(18,true));note('旧版の独立した説明図と試算は V9 の計算と別系統です。実機の運転判断には利用できません。')
 }
 layout9();side.scrollTop=scroll
 let row=bar(dock);btn(row,playing?'一時停止':'▶ 開始',()=>{playing=!playing;paused=!playing;next=performance.now();if(playing&&p.time>=100){p.time=0;events=[]}layout()},true)
 btn(row,'停止',()=>{playing=false;paused=true;p.time=0;clock=0;dirty=true;layout()})
 btn(row,'リセット',()=>{resetSettings();p={...defaults,time:0};playing=paused=false;events=[];clock=0;rebuild();layout()})
 select(row,['1×','2×','5×','10×'],[1,2,5,10].indexOf(p.speed),i=>p.speed=[1,2,5,10][i])
 let t=add(row,'input');Object.assign(t,{type:'range',id:'time8',value:p.time,min:0,max:100,step:.1});t.setAttribute('aria-label','仮想経過時間')
 t.oninput=()=>{p.time=+t.value;dirty=true}
 add(row,'output').id='tick8'
 btn(row,'保存',save);btn(row,'読込',()=>infile.click())
 let foot=add(dock,'div');foot.className='foot';add(foot,'span','教育用仮想モデル ・ 実測値／運転判断には使用不可');add(foot,'span').id='live8'
 dirty=true
}
function results(){
 let caseName=region?'EFGH'[region-1]:letters[p.case],f=fields[p.case],j=Math.min(N-1,Math.floor(p.slice*.48)),t=p.time
 $('time8').value=t;$('tick8').textContent=['初期','短期','中期','長期'][t===0?0:t<30?1:t<70?2:3]+' '+fmt(t)
 $('live8').textContent='管 '+p.id+'　'+caseName+'　内壁 '+fmt(f.mean)+'　開口 '+pct(f.open[j])+'　被膜 '+pct(f.coat)
 if(tower())panel9();if(!$('results8')||fold)return
 const table=rows=>'<table>'+rows.map((row,i)=>'<tr>'+row.map(s=>i?'<td>'+s+'</td>':'<th>'+s+'</th>').join('')+'</tr>').join('')+'</table>'
 let html='<div class="stats">'+[['平均厚さ',fmt(f.mean)],['開口 @'+p.slice+'%',pct(f.open[j])],['付着面積率',pct(f.area)],['被覆率 内 / 外',pct(f.coat)+' / '+pct(f.coatOut)]].map(([s,v])=>'<div>'+s+'<em>'+v+'</em></div>').join('')+'</div>'
 let comp=table([['CASE','A','B','C','D','E'],...['相対付着','施工 %','残膜 %','膜損失','清掃性','材料比'].map((s,i)=>[s,...fields.map(o=>i===2&&!o.coat?'–':fmt([o.amount,o.coat*100,o.left*100,o.wear,o.clean,o.material][i],i===5?2:i===0?1:0))])])
 if(region)comp='<p>適用中の区域 '+caseName+' と未処理の比較です。</p>'+table([['選択管','未処理',caseName],['内壁平均',fmt(fields[0].mean),fmt(f.mean)],['外壁平均',fmt(fields[0].outer),fmt(f.outer)]])
 if(mode===31)html=comp+'<p>管の下の数値は相対付着量。材料比は基準寸法・厚さ 50 の全長処理を 1 とします。</p>'
 if(mode===33)html+='<h3>'+parts[p.part]+'</h3>'+table([['指数','値'],['相対付着',fmt(f.amount)],['被膜摩耗',pct(f.coat*f.h.abrasion)],['剥離',pct(f.coat*f.h.peel)],['腐食',pct(f.coat*f.h.corrosion+(1-f.coat)*f.h.u*.31)],['表面粗さ',fmt(f.rough*100)]])
 let prior=events.filter(e=>e.t<=t&&(!e.ids||e.bits[p.id])),before=field(p.case,t,p.id,prior.slice(0,-1))
 if(mode===32)html+=table([['履歴',prior.length+' 件'],['直前操作なし',fmt(before.mean)],['残留厚さ',fmt(f.mean)],['母材摩耗指数',pct(f.h.damage)],['被膜摩耗',pct(f.coat*f.h.abrasion)],['剥離',pct(f.coat*f.h.peel)]])
 $('results8').innerHTML=html
 let graph=$('chart8');graph.width=520;graph.height=282;let pen=graph.getContext('2d');pen.scale(2,2);pen.font='11px system-ui';pen.fillStyle='#c9e2ed';pen.fillText('相対付着  0–100   ／   残膜 %   ·   仮想時間 →',2,18)
 for(let y of [28,70,112]){pen.fillStyle='#324d5c';pen.fillRect(3,y,254,1)}
 for(let [c,key,color,label,x] of [[0,'amount','#ffad6c','A 未処理',3],[p.case,'amount','#72e7d6',caseName+' 選択',92],[p.case,'left','#b9a0ff','残膜',180]]){
 pen.beginPath();pen.strokeStyle=pen.fillStyle=color;pen.fillText(label,x,132)
 for(let i=0;i<=20;i++){let a=i===20?fields[c]:field(c,t*i/20);pen.lineTo(3+i*12.65,112-84*(key==='left'?a.left:a.amount/100))}
 pen.lineWidth=1.7;pen.stroke()
 }
 $('detail8').innerHTML='<h3>内壁展開　上端 → 下端 ↓</h3><canvas id="map8" width="256" height="144"></canvas><p id="cell8">位置をタップして厚さを確認</p>'+table([['厚さ指数','上','中','下'],['内壁',...f.zone.map(v=>fmt(v))],['内 / 外',fmt(f.mean),'/',fmt(f.outer)],['粗さ',fmt(f.rough*100),'相対量',fmt(f.amount)]])+(mode===31?'':comp)+'<p>開口面積比は各角度の残存半径比の二乗平均。付着面積率は厚さ指数 0.5 超の割合。数値と図は同一の仮想分布から計算。</p>'
 let el=$('map8'),ctx=el.getContext('2d')
 for(let a=0;a<N;a++)for(let b=0;b<M;b++){ctx.fillStyle='#'+heat(f.inside[a*M+b]/(p.diam*.5)).getHexString();ctx.fillRect(b*4,a*3,4,3)}
 ctx.fillStyle='#ffffff99';ctx.fillRect(0,j*3,256,1)
 el.onclick=e=>{let a=Math.min(47,Math.floor(e.offsetY/el.clientHeight*N)),b=Math.min(63,Math.floor(e.offsetX/el.clientWidth*M));$('cell8').textContent='上端から '+pct((a+.5)/N)+'　'+fmt(b*360/M,0)+'°　厚さ '+fmt(f.inside[a*M+b],2)}
}
function save(){
 let data={version:'CT121-9',settings:p,options:options9(),events:events.map(({bits,...e})=>e),results:cases.map((name,c)=>{let {inside,outside,film,filmOut,...d}=field(c);return {name,...d,inside:[...inside],outside:[...outside]}})}
 file7('CT121-V9.json',JSON.stringify(data))
}
const infile=document.createElement('input');infile.type='file';infile.accept='.json'
function restore(data){
 if(!['CT121-8','CT121-9'].includes(data.version)||!Array.isArray(data.events)||data.events.length>100)throw Error()
 let o={}
 for(let k in defaults){let v=data.settings[k],l=limits[k];if(!Number.isFinite(v)||v<l[0]||v>l[1]||k!=='time'&&!Number.isInteger(v))throw Error();o[k]=v}
 if(o.id>4000||![1,2,5,10].includes(o.speed)||data.events.some((e,i)=>![0,1,2].includes(e.op)||![e.t,e.easy,e.eff].every(Number.isFinite)||e.t<0||e.t>100||e.easy!==cap(e.easy)||e.eff!==cap(e.eff)||i&&e.t<data.events[i-1].t))throw Error()
 loadOptions(data);p=o;events=data.events;playing=false;paused=false;rebuild();layout()
}
infile.onchange=async()=>{try{restore(JSON.parse(await infile.files[0].text()))}catch{alert('V9 の設定形式を確認してください。')}infile.value=''}
function draw8(now){
 let dt=Math.max(0,Math.min(.15,(now-last)*.001));last=now
 if(!paused)clock+=dt*.28
 if(tower()&&!test&&auto&&dt>0)density9=Math.max(.25,Math.min(1,density9+(dt>.05?-.026:dt<.024?.008:0)))
 if(playing&&now>next){p.time=Math.min(100,p.time+p.speed*Math.min(.45,Math.max(.01,(now-next+140)*.001)));next=now+140;dirty=true;if(p.time>=100){playing=false;layout()}}
 if(dirty){fields=cases.map((_,i)=>field(i));models.forEach(f=>f());results();dirty=false}
 points.forEach(f=>f());if(wet)mixers.forEach(o=>o.rotation.y=clock*p.mix*.18)
 if(tower())tick9(dt);control.update();cam8.updateMatrixWorld()
 for(let [e,v] of labels){let q=v.clone().project(cam8);e.hidden=q.z>1||q.z<0||Math.abs(q.x)>.99||Math.abs(q.y)>.72||tower()&&(camera9!==1||explode>0||mapMode||follow9||uiHidden||cam8.position.z<16||layerOff.has(1));e.style.left=(1+q.x)*50+'%';e.style.top=(1-q.y)*50+'%'}
 r.render(stage,cam8)
}
const cameras=['外観','全体断面','真上・4,000本','管群','点検通路','入口正面','斜め全景','冷却ノズル','上段床面','管下部','液面','撹拌機','上昇管','回収室','管内部','付着拡大']
const mapNames=['材質','付着分布','開口減少','施工範囲','保全履歴','被膜劣化']
let lastTower=5,uiHidden=false,theta=0,phi=0,keys9={},look9=null
const styles9=add(document.head,'style')
styles9.textContent=`
.eight #e8 nav{top:68px}.eight #scenes8{top:109px}.eight #legend8{top:151px}.eight #side8{top:109px}.eight #caption8{bottom:110px}
#nineBar{display:flex;position:fixed;left:16px;bottom:143px;max-width:calc(100vw - 350px);align-items:center;gap:5px;overflow-x:auto;scrollbar-width:none;z-index:2}
#e8.fold #nineBar,#e8.fold #scenes8{max-width:calc(100vw - 30px)}
#e8 #nineBar input{width:96px}#e8 #nineBar select{max-width:155px}
#nineBar[hidden],#stick9[hidden],#return9[hidden]{display:none!important}
#stick9{position:fixed;z-index:5;left:25px;bottom:202px;width:88px;height:88px;border-radius:50%;border:1px solid #bde4dba6;background:#081e2d55;touch-action:none}
#stick9 i{position:absolute;top:27px;left:27px;width:32px;height:32px;border-radius:100%;background:#b9fff1b0}
#return9{position:fixed;bottom:14px;right:14px;z-index:15}
body.quiet9 header,body.quiet9 #e8>*:not(#return9):not(#stick9),body.quiet9 aside{display:none!important}
body.quiet9 #stick9{bottom:24px}
#e8 #caption8,#e8 #legend8{background:#071929b8;backdrop-filter:blur(5px);padding:3px 7px;border-radius:5px}
#e8 #caption8{font-size:11px}
#e8 #nineBar{background:#07192999;padding:3px;border-radius:9px}
#e8 #side8 .stats em{font-size:16px}
@media(max-width:520px){#e8 #dock8 .bar button{font-size:10px;padding:0 5px}#e8 #dock8 .bar select{padding:0 17px 0 5px}#e8 #dock8 .bar{gap:3px}#e8 #tick8{font-size:10px}#e8 #dock8 .foot{min-height:26px}#e8 #scenes8{max-width:97vw}}

#e8 .nineTitle{font-size:11px;color:#83eedd;letter-spacing:.12em;margin:0 0 9px}
#e8 #total9{font:12px/1.8 system-ui;border-left:2px solid #66e6d0;background:#132f42;padding:7px 10px;margin:6px 0}
#e8 #total9 b{color:#8ee7d3;font:600 13px system-ui}
#e8 #id9{background:#183646;border:1px solid #456072;border-radius:6px;padding:5px;color:white;width:85px}
#e8 #pickmap9{touch-action:none;border:1px solid #517682;cursor:crosshair}
#e8 #nineBar button{background-color:#0a2132d9}
#e8 #nineBar button.on{background:#84efdb}
#e8 #nineBar button:hover{color:#fff;background:#265367}
@media(max-width:879px),(max-height:580px){
.eight #e8 nav{top:56px}.eight #scenes8{top:93px}.eight #legend8{top:130px}.eight #side8{top:94px}.eight #caption8{bottom:121px}
#e8 #nineBar,#e8.fold #nineBar{left:7px;max-width:calc(100vw - 14px);bottom:154px}
#e8 #nineBar button,#e8 #nineBar select{height:29px;font-size:11px;padding-left:7px}
#e8 #nineBar button{padding-right:7px}
#e8 #nineBar select{max-width:112px}
#e8 .foot{min-height:26px}#e8 #caption8{max-width:94vw}
#e8 nav button{padding:0 4px}
}
@media(max-height:580px){
.eight #e8 nav{top:8px;left:150px;right:220px;z-index:6}.eight #scenes8{top:56px}.eight #side8{top:58px}.eight #e8 .foot{min-height:0}
#e8 #nineBar,#e8.fold #nineBar{bottom:81px}#stick9{bottom:120px}
}
`
let bar9=add(ui,'div');bar9.id='nineBar'
let back9=btn(ui,'显示 UI',()=>hide9(false));back9.id='return9';back9.textContent='操作を表示';back9.hidden=true
let pad=add(ui,'div');pad.id='stick9';let thumb=add(pad,'i');pad.hidden=true
function hide9(v){uiHidden=v;document.body.classList.toggle('quiet9',v);back9.hidden=!v;if(v)document.querySelector('aside').hidden=true;if(active)fit()}
pad.onpointerdown=e=>{pad.setPointerCapture(e.pointerId);pad.onpointermove(e)}
pad.onpointermove=e=>{if(!pad.hasPointerCapture(e.pointerId))return;let b=pad.getBoundingClientRect(),x=e.clientX-b.x-44,z=e.clientY-b.y-44,k=Math.max(30,Math.hypot(x,z));joystick=[x/k,z/k];thumb.style.transform='translate('+joystick[0]*29+'px,'+joystick[1]*29+'px)'}
pad.onlostpointercapture=()=>{joystick=[0,0];thumb.style.transform=''}
canvas.addEventListener('pointerdown',e=>{if(active&&free9){look9=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId)}})
canvas.addEventListener('pointermove',e=>{if(!look9)return;theta-=(e.clientX-look9[0])*.004;phi=T.MathUtils.clamp(phi-(e.clientY-look9[1])*.004,-1.37,1.37);look9=[e.clientX,e.clientY]})
canvas.addEventListener('lostpointercapture',()=>look9=null)
canvas.addEventListener('pointerup',()=>look9=null)
canvas.addEventListener('dblclick',()=>{if(active&&tower()&&!free9){cam8.position.lerp(control.target,.36);control.update()}})
addEventListener('keydown',e=>{if(active&&e.key==='Escape'&&uiHidden)hide9(false);keys9[e.code]=1})
addEventListener('keyup',e=>keys9[e.code]=0);addEventListener('blur',()=>keys9={})
function begin9(i){
 if(!tower()){if(i===31){region=0;p.case=0}return}
 lastTower=i;camera9=({5:1,18:4,30:3,35:0,36:2,37:4,38:7,39:1,40:4,41:2,42:2,43:2,44:6})[i]??1
 mapMode=({41:1,42:3,43:4})[i]||0;explode=i===39?76:0;free9=i===44;follow9=i===40;travel9=0;layerOff.clear()
 if(![42,43].includes(i)){brush=0;anchor=null}
 if(i===44){p.state=3;person=true}
 if(i===18||i===38){p.state=1;p.flow=0}
 if(i===42&&!region){region=1;p.case=4}
 if(i===43){scope=1;p.state=3}
 if(i===40){p.state=1;p.flow=0;paused=false}
 if(i===42||i===43)tab=0
}
let smallLast=innerWidth<880||innerHeight<580
 addEventListener('resize',()=>{let small=innerWidth<880||innerHeight<580
 if(small&&!smallLast)fold=true
 smallLast=small
 if(active&&tower())requestAnimationFrame(()=>{if(active&&tower()){fit();layout()}})})
function end9(){if(uiHidden)hide9(false);free9=follow9=false;look9=null;pad.hidden=true;control.enablePan=true;cam8.fov=36;cam8.updateProjectionMatrix();control.maxDistance=130}
function setPose(a,b){
 control.enableDamping=false;control.update();cam8.position.copy(a);control.target.copy(b);control.update();control.enableDamping=true
 theta=Math.atan2(a.x-b.x,a.z-b.z);phi=Math.asin((b.y-a.y)/a.distanceTo(b))
}
function fit9(){
 let w=innerWidth,h=innerHeight,small=w<880||h<580,bw=fold||small||uiHidden?0:315
 let inset=uiHidden?0:h<580?88:small?162:171
 let W=w-bw,H=Math.max(145,h-inset*2),fov=camera9===13?48:camera9>=4? (w<h?82:66):39
 cam8.fov=fov;cam8.clearViewOffset();cam8.setViewOffset(w,h,bw/2,0,w,h);cam8.updateProjectionMatrix();control.maxDistance=240
 control.enabled=!free9&&!follow9;pad.hidden=!free9
 let k=p.length,aspect=W/H,port=w<h,e=explode/100,ref=grid[p.id]
 let presets={
 4:[11.82,1.58,11.74,11.86,1.06,2],5:[12,1.63,2,19,1.45,1],6:[11.84,1.61,8.65,8.13,.93,1.38],
 7:[14.5,1.4,4.8,17.5,1.83,1.2],8:[10.06,1.14,7.4,8.2,.13,5.6],
 9:[8.4,-k+.46,15,7.55,-k+.15,11.2],10:[10.8,-k+1.44,11.9,8,-k+.62,8],
 11:[1,-k-.52,12.36,-4,-k-1.53,9.6],12:[8.91,1.69,10.55,8.05,2.13,8.99],
 13:[9.65,4.21,11.32,-10,3.99,7.2]}
 if(camera9>=4){let a=presets[camera9];setPose(V(...a.slice(0,3)),V(...a.slice(3)))}
 else{
 let top=camera9===2,group=camera9===3
 let aim=camera9===1&&!e?V(.8,-1,2):top?V(-3.44,0,0):group?V(ref.x,0,ref.z):V(1.4,-1+e*1.7,0)
 let dir=camera9===1&&!e?V(.19,.135,1):top?V(0,1,.0002):group?V(2.4,3.4,3.5):port?V(1.6,1.12,.28):V(.43,.4,1)
 let sw=camera9===1&&!e?52:top?27:group?9:port?45.8:55,sh=camera9===1&&!e?24:top?27:group?8:port?43+14*e:29+15*e
 let d=Math.max(sh,sw/aspect)*h/H/(2*Math.tan(fov*pi/360))
 setPose(aim.clone().addScaledVector(dir.normalize(),d),aim)
 }
 apply9()
}
function tick9(dt){
 let a=low9
 let far=cam8.position.y>5.5||camera9===0||mapMode>0||camera9===2||cam8.position.y<-.75
 let simple=far||quality===0
 let closeCount=[0,500,1000,1500][quality]
 if(camera9===3)closeCount=Math.min(4000,500*(1+Math.floor((p.id-1)/500)))
 for(let o of [a.lip,a.bores,a.rimShadow,a.gypsum])o.count=closeCount
 a.lod.visible=!mapMode&&camera9!==0
 a.bores.visible=a.lip.visible=a.rimShadow.visible=!simple&&!mapMode
 a.gypsum.visible=!simple&&!mapMode&&p.state!==0
 a.deposits.visible=!simple&&!mapMode
 if(camera9===0&&!explode){groups[9].visible=false}
 if(free9){
 let dx=joystick[0]+(keys9.KeyD||0)-(keys9.KeyA||0),dz=joystick[1]+(keys9.KeyS||0)-(keys9.KeyW||0)
 let v=V(dx,0,dz).applyAxisAngle(V(0,1,0),theta);cam8.position.addScaledVector(v,dt*2.45);cam8.position.clamp(V(9.9,1.63,-12.8),V(16.65,1.63,12.8))
 control.target.copy(cam8.position).add(V(0,0,-1).applyEuler(new T.Euler(phi,theta,0,'YXZ')))
 }
 if(mode===40){
 if(!paused)travel9=(travel9+dt/34)%1
 let q=a.trace.getPointAt(travel9);a.bead.position.copy(q);let d0=travel9*a.trace.getLength();a.bead.material.color.set(d0<a.trace.getCurveLengths()[5]?colours[0]:d0<a.trace.getCurveLengths()[6]?colours[2]:colours[3])
 if(follow9){let d=a.trace.getTangentAt(travel9);cam8.position.copy(q);control.target.copy(q).addScaledVector(d,.12);a.trail.visible=a.bead.visible=false
 groups[4].visible=groups[6].visible=groups[7].visible=groups[1].visible=true;a.bores.visible=a.gypsum.visible=a.lod.visible=false
 a.risers.material.side=T.DoubleSide;guide9.intensity=2
 }
 let v=$('travel9');if(v)v.value=travel9*100
 }
 light9.position.copy(cam8.position);light9.intensity=flash?30:0
 guide9.position.copy(cam8.position).add(V(0,.65,-.33))
 guide9.intensity=camera9>=4?8:0
 let {x,y,z}=cam8.position,key=[x|0,y|0,z|0].join(',')
 if(key!==detailKey){
 detailKey=key;details9.count=0
 if(y>-p.length-2&&y<3&&groups[4].visible)for(let i=1;i<=4000&&details9.count<80;i++){
 let a=grid[i];if((a.x-x)**2+(a.z-z)**2<3.9)stamp(details9,details9.count++,a.x,0,a.z)
 }
 details9.instanceMatrix.needsUpdate=true
 }
}
function navigate9(v){
 if(v>=14){p.view=v===14?2:6;go5(30);return}
 camera9=v;mapMode=explode=0;free9=follow9=false;layerOff.clear();fit();layout()
}
function select9(id,force=false){
 if(!grid[id])return
 p.id=id
 if(brush===1){selected.has(id)?selected.delete(id):selected.add(id)}
 if(brush===2){let b=grid[id].block,remove=selected.has(id);for(let i=b*50+1;i<=b*50+50;i++)remove?selected.delete(i):selected.add(i)}
 if(brush===3){if(!anchor)anchor=id;else{rectangle9(anchor,id);anchor=null}}
 if(brush&&mode===42&&!region){region=brush===2?3:4;p.case=4}
 if(!brush&&!force&&mode!==43&&mode!==42){p.view=2;go5(30);return}
 dirty=true;layout()
}
function rectangle9(a,b){let A=grid[a],B=grid[b];for(let i=1;i<=4000;i++){let q=grid[i];if((q.x-A.x)*(q.x-B.x)<=0&&(q.z-A.z)*(q.z-B.z)<=0)selected.add(i)}}
function pick(e){
 if(!tower()||free9||follow9)return
 ray5.setFromCamera(new T.Vector2(2*e.clientX/innerWidth-1,1-2*e.clientY/innerHeight),cam8)
 let h=ray5.intersectObjects(hits.filter(o=>o.visible&&o.parent.visible),false)[0]
 if(h)select9(1+h.instanceId+(h.object.userData.offset||0))
}
function selectPanel(){
 header8('対象範囲　'+selected.size.toLocaleString()+' 本')
 let row=bar(side)
 select(row,['1本を観察','複数選択','50本区画','矩形の2点'],brush,v=>{brush=v;anchor=null;if(v&&mode===42){region=v===2?3:4;p.case=4}layout()})
 btn(row,'全選択',()=>{selected=new Set(Array.from({length:4000},(_,i)=>i+1));if(mode===42){region=4;p.case=4}layout()})
 btn(row,'解除',()=>{selected.clear();anchor=null;layout()})
 let can=add(side,'canvas');can.id='pickmap9';can.width=260;can.height=165
 let ctx=can.getContext('2d')
 function draw(){ctx.fillStyle='#0d2538';ctx.fillRect(0,0,260,165)
 for(let j=0;j<80;j++){let id=j*50+1;ctx.fillStyle=selected.has(id)?'#48dfc4':region&&policy(p.case,id)?'#158d88':'#354f61';ctx.fillRect(1+(9-(j/10|0))*25,(9-j%10)*16+2,23,14)}
 ctx.fillStyle='#ffac54';ctx.fillRect(253,0,7,165)
 for(let id of selected){let q=grid[id];ctx.fillStyle='#83fff0';ctx.fillRect((q.x+16.27)/25.6*250,(q.z+12.8)/25.6*160,2,2)}
 let q=grid[p.id];ctx.fillStyle='white';ctx.beginPath();ctx.arc((q.x+16.27)/25.6*250,(q.z+12.8)/25.6*160,3,0,tau);ctx.fill()}
 draw()
 can.onclick=e=>{let x=e.offsetX/can.clientWidth*26.624-16.27,z=e.offsetY/can.clientHeight*26.4-12.8,best=1,d=1e9;for(let i=1;i<=4000;i++){let a=grid[i],s=(x-a.x)**2+(z-a.z)**2;if(s<d){best=i;d=s}}select9(best,true)}
 note(anchor?'始点 #'+anchor+' を選択中。対角の終点を指定。':'右端が入口側。図または3Dの管をタップ。')
}
function layout9(){
 bar9.replaceChildren();bar9.hidden=false
 if(!tower()){
 btn(bar9,'↩ 吸収塔',()=>go5(lastTower===30?5:lastTower))
 if(mode===32)serviceScope()
 return
 }
 select(bar9,cameras.map((v,i)=>String(i+1).padStart(2,'0')+' '+v),camera9,navigate9)
 select(bar9,mapNames,mapMode,v=>{mapMode=v;if(v){camera9=2;explode=0;free9=follow9=false}fit();layout()})
 btn(bar9,'俯瞰',()=>navigate9(2));btn(bar9,'通路',()=>navigate9(4))
 btn(bar9,'探索',()=>{free9=!free9;follow9=false;if(free9){camera9=6;mapMode=explode=0}fit();layout()},free9)
 btn(bar9,'全画面',()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.().catch(()=>hide9(true)));btn(bar9,'UI消去',()=>hide9(true))
 if(mode===40){
 let e=add(sc,'input');Object.assign(e,{type:'range',min:0,max:100,id:'travel9',step:.1,value:travel9*100});e.oninput=()=>{paused=true;travel9=+e.value/100}
 btn(sc,follow9?'俯瞰に戻る':'追跡',()=>{follow9=!follow9;camera9=follow9?4:1;paused=false;fit();layout()})
 }
 if(mode===39){let v=add(sc,'input');Object.assign(v,{type:'range',min:0,max:100,value:explode});v.oninput=()=>{explode=+v.value;fit()}}
 let tabs=side.firstChild
 if(tab===0){
 let div=add(side,'div');side.insertBefore(div,tabs.nextSibling)
 let head=add(div,'div','80 BLOCKS   /   4,000 PIPES');head.className='nineTitle'
 let count=add(div,'div');count.id='total9'
 let row=bar(div);add(row,'span','管 ID');let id=add(row,'input');Object.assign(id,{type:'number',id:'id9',min:1,max:4000,value:p.id});id.onchange=()=>{if(Number.isInteger(+id.value)&&grid[+id.value]){p.id=+id.value;layout()}}
 btn(row,'管内',()=>{p.view=2;go5(30)})
 btn(row,'接近',()=>navigate9(3))
 if(mode===5)note('上段は処理済みガスの回収室。隔壁を貫く緑の上昇管は、分配室内に開口しません。未処理ガスは床の小径管から吸収槽に入ります。')
 if(mode===42||mode===43||mode===39){
 let marker=div.nextSibling
 if(mode===42)areaPanel()
 if(mode===43){serviceScope();serviceButtons(bar(side));selectPanel()}
 if(mode===39)layersPanel()
 for(let item of Array.from(side.children).slice(Array.from(side.children).indexOf($('detail8'))+1))div.append(item)
 }
 }else if(tab===2){areaPanel()}
 if(tab===3||tab===1){layersPanel()}
 if(mode!==42&&mode!==43&&mode!==39&&tab===0){
 let row=bar(side);btn(row,'区画別施工',()=>go5(42));btn(row,'分解',()=>go5(39));btn(row,'保全図',()=>go5(43))
 }
 if(mapMode)$('legend8').textContent=mapMode===3?'青緑　処理対象　／　紺　未処理':mapMode===4?'水色　清掃　／　橙　再被覆　／　紫　交換':'小　🟦　🟩　🟧　🟥　大　・　'+mapNames[mapMode]
 $('caption8').textContent=free9?'左パッドで移動　・　画面ドラッグで見回す':mode===40?'排ガス → 降下 → 気液接触 → 上昇 → 回収':camera9===1&&!explode?'隔壁で上下を分離　｜　吸収槽 → 上昇管 → 回収室':camera9===6||camera9===4?'左　管群　／　中央　点検通路　／　右　噴霧・流入口':'4,000 本　・　80 区画　｜　'+cameras[camera9]+'　・　タップで管を選択'
 panel9()
}
function areaPanel(){
 header8('区域と施工面')
 select(add(side,'label','範囲'),['A–D / 全域・指定長','E 入口側 1,000本','F 入口側 2,500本','G 選択区画・全長','H 選択管・指定長'],region,v=>{region=v;p.case=v?4:0;brush=v===3?2:v===4?1:0;layout()})
 select(add(side,'label','施工面'),['内外両面','内壁のみ','外壁のみ'],face,v=>{face=v;dirty=true})
 if(!region)note('通常ケースは上部で選択。施工面の指定は E〜H に適用。')
 if(region===4)ranges('from to')
 selectPanel()
}
function layersPanel(){
 header8('断面と表示層')
 let l=add(side,'label','分解');let v=add(l,'input');Object.assign(v,{type:'range',min:0,max:100,value:explode});v.oninput=()=>{camera9=1;mapMode=0;free9=follow9=false;explode=+v.value;fit()}
 let row=bar(side)
 btn(row,'照明',()=>{flash=!flash;layout()},flash);btn(row,'人形',()=>{person=!person;apply9();layout()},person)
 btn(row,'全復帰',()=>{layerOff.clear();navigate9(1)})
 surfaces.forEach((n,i)=>{let e=add(add(side,'label',n),'input');e.type='checkbox';e.checked=!layerOff.has(i);e.onchange=()=>{e.checked?layerOff.delete(i):layerOff.add(i);apply9()}})
}
function serviceScope(){select(add(side,'label','保全対象'),['全4,000本','表示中の1本','選択した管'],scope,v=>scope=v)}
function panel9(){
 let e=$('total9'),a=current9
 if(!e)return
 if(!a){e.textContent='全管の分布を集計中…';return}
 let rate=a.material?(a.bare-a.sum)*4000/a.material:0
 e.innerHTML='<b>内壁平均 '+fmt(a.sum,2)+'　外壁 '+fmt(a.avgOuter,2)+'</b><br>処理 '+a.treated.toLocaleString()+' 本　・　延べ保全 '+a.n+' 本'+(mode===42||mode===43?'<br>施工面積指数 '+fmt(a.area,0)+'　材料比 '+fmt(a.material,1)+'<br>母材摩耗 '+pct(a.wear)+'　内壁低減 / 材料 '+fmt(rate,2):'')
}
const debug9={T,grid,blocks,routeForTest:i=>low9.path(i),get bank(){return current9},get busy(){return running9},get layers(){return groups},get meshes(){return low9},navigate9,select9,options9,get camera(){return camera9},get count(){return low9?.barrels.reduce((s,o)=>s+o.count,0)},setRegion(v,s=0){region=v;face=s;p.case=4;layout()},get stats(){return [r.info.render.calls,r.info.render.triangles,r.info.memory.geometries,r.info.memory.textures]},sync(){let gl=r.getContext();gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4))}}

function open(i){
 begin9(i);active=true;stage.environment=scene.environment;stage.environmentIntensity=.45;control.enabled=true;r.toneMappingExposure=.88;r.localClippingEnabled=false;tab=0
 if(i===32)p.state=3
 else if(i>=30&&i<35&&(p.state===3||p.state===0))p.state=1
 if(i===34)p.view=4
 if(i===30&&p.view===4)p.view=2
 if(i===33)p.flow=0
 rebuild();layout()
}
function close(){end9();active=control.enabled=false;clear();document.body.classList.remove('eight')}
$('quality').addEventListener('change',()=>{if(active)rebuild(false)})
if(test)window.ct8={__proto__:debug9,get p(){return p},get fields(){return fields},get events(){return events},field,service,restore,save,rebuild,layout,draw8,root,cam8}
return {get active(){return active},open,close,fit,pick,draw:draw8}
})()


init6Engine().catch(e=>{console.error(e);$('loading').textContent='WebGL 2 / '+e.message})

