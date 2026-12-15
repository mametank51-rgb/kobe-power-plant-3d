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
 const words={subtitle:['3D   /   V7.0　設備学習モデル','3D   /   V7.0   CONCEPT MODEL'],hint:['ドラッグで回転　ピンチで拡大　右ドラッグ・2本指で移動','Drag to orbit   ·   Pinch to zoom   ·   Right drag or two fingers to pan'],menu:['設定','Options'],spin:['周回','Orbit'],labels:['設備名','Labels'],film:['シネマカメラ','Cinema'],texture:['テクスチャ省略','Hide textures'],wire:['ワイヤーフレーム','Wireframe'],speed:['FPS 表示','FPS'],full:['全画面','Fullscreen'],shot:['画像を保存','Save PNG'],lang:['EN','日本語']}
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
const loader5=new GLTFLoader(),lib={},getAsset=n=>'./assets/'+n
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
// Fictional training geometry; does not depict a real interior.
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
async function go5(i){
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
function set5(i){auto=i===4;mobile6=i===5;qualitySet(auto?(innerWidth<760?1:2):mobile6?1:i===6?3:i);if(i===6){density=1.15;size()}if(mobile6){density=.8;size()}if(lab&&mode<18)show5();$('quality').selectedIndex=i;r.shadowMap.needsUpdate=true}
function labDraw(now){if(loading6)return; if(mode>=18)return frame7(now)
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
'この架空の吸収塔では排ガスを吸収液に吹き込みます。断面を動かすと、上下の空間をつなぐ管が見えます。|In this fictional absorber, gas is injected into slurry. Move the section to inspect both decks.',
'上段の開口部と下段の管の並びを見比べてください。太い筒は処理後のガスが通る管の模式表現です。|Compare upper openings with hanging tubes below. Green columns are interpreted as gas risers.',
'新品にも側面の規則的な穴があります。損傷例の不規則な穴は洗浄時の損傷を説明するための仮想例です。|Even new tubes have regular side holes. The irregular damaged area is illustrative.',
'橙は未処理ガス、水色は処理後のガス、白はスラリーの流れを示します。軌跡と気泡は原理説明用です。|Orange shows incoming gas, cyan treated gas and ivory slurry. Paths and bubbles are illustrative.',
'二酸化硫黄を吸収し、酸化・中和を経て石膏が析出します。|SO₂ is absorbed and oxidised. Neutralisation and crystallisation yield gypsum.']
const lessons=['排ガスが細い管を下り、液中に気泡をつくります。|Flue gas descends through spargers and forms bubbles.','気泡と吸収液が接触し、SO₂が液に溶け込みます。|SO₂ dissolves where gas bubbles contact the liquid.','空気中の酸素が酸化を促し、石灰石が酸を中和します。|Oxygen promotes oxidation and limestone neutralises the acid.','石膏の結晶が生じます。処理後のガスは太い管を上昇します。|Gypsum crystallises. Treated gas rises through larger pipes.']
const states=['新品|New','使用済み|Used','付着物|Deposit','損傷例|Damage','新旧比較|Compare','摩耗例|Wear','部分閉塞|Partial plug']
function ui5(){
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
 let ok=look&&look[2]<6;look=null;if(!ok||!lab||mode>=18)return
 ray5.setFromCamera(new T.Vector2(2*e.clientX/innerWidth-1,1-2*e.clientY/innerHeight),eye)
 let h=ray5.intersectObjects(rig.children,true).find(h=>h.object.name&&h.object.visible&&(!h.object.material.clippingPlanes?.length||clip.distanceToPoint(h.point)>=0))
 if(!h)return;if(pick6(h)||!h.object.material.emissive)return;clear5();highlight=h.object.material;highlight.emissive.setHex(0x07574b)
 $('pick').textContent=L(names5[h.object.name.replace(/[0-9]+$/,'')]||h.object.name)
 until=setTimeout(()=>{clear5();$('pick').textContent=''},2300)
})
window.addEventListener('keydown',e=>{if(!walking)return;let k=e.key.toLowerCase();if(k==='a'||k==='d')eye.translateX(k==='a'?-.21:.21);move5(k==='w'?.23:k==='s'?-.23:0)})
function setup5(){
 let reset=()=>{if(lab)reset5();else exterior()}
 $('shot').onclick=()=>{draw();let a=document.createElement('a');a.download='Kobe-V7-'+(mode+1)+'.png';a.href=canvas.toDataURL();a.click()}
 $('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.()

 $('mode').onchange=e=>go5(e.target.selectedIndex);$('help').onclick=()=>{$('story').hidden=!$('story').hidden;ui5()}
 $('view').addEventListener('change',()=>{if(mode!==0){go5(0)}})
 let lang=$('lang').onclick;$('lang').onclick=()=>{lang();ui5()}
 let learn=$('learn').onclick;$('learn').onclick=()=>{learn();if(!guiding&&mode===4){mode=0;ui5()}}
 addEventListener('resize',()=>mode>=18?enter7():lens());set5(4);ui5()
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
 action('保存|Save JSON',()=>{let a=document.createElement('a');a.href='data:application/json;charset=utf-8,'+encodeURIComponent(JSON.stringify(state6,null,2));a.download='fictional-fgd-settings.json';a.click()})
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
 e7('p',b,L('ガスと水滴が管群に向かう架空の模式図です。|Fictional model of gas and droplets entering a tube bank.'))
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
 i.onchange=()=>{id7=Math.max(0,Math.min(4999,Math.round(+i.value)-1));i.value=id7+1;enter7()}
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
 e7('small',src,L('本アプリは架空の装置・仮想条件での比較です。閉塞率は径比から算出。実機の予測、運転・施工判断には使えません。|Fictional training scenario. Not suitable for operational or engineering decisions.'))
 let save=fold('保存・出力|Data')
 btn7(save,'JSON保存|Save',()=>file7('JBR7.json',JSON.stringify({p:P7,mats7,slots7,obs7,id7,history:Object.fromEntries(Object.entries(S7.history).map(([k,a])=>[k,Array.from(a)]))})))
 btn7(save,'読込|Load',()=>readfile7(false));btn7(save,'CSV出力|Export',()=>file7('pipes.csv','id,x_m,z_m,day,mean_mm,max_mm,kg,block,gas_Nm3h,v_ms,port,washes,damage,replaced\n'+Array.from(S7.mean,(v,i)=>[i+1,S7.x[i],S7.z[i],P7.day,v,S7.max[i],S7.mass[i],S7.block[i],S7.gas[i],S7.speed[i],S7.port[i],S7.history.clean[i],S7.history.damage[i],S7.history.swap[i]].join(',')).join('\n')))
 btn7(save,'初期化|Reset',()=>{Object.assign(P7,S7.initial);for(let a of Object.values(S7.history))a.fill(0);obs7=[];for(let m of mats7){for(let k in m)m[k]=k==='retention'?100:k==='nucleus'?1:0}slots7=[0,1,3,4];playing7=false;enter7()})
 e7('p',b,L('装置・寸法・付着速度・費用は架空の条件です。|Equipment, scale rates and costs are hypothetical.'))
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
 if(mode===18){$('read7').innerHTML='<b>19　/　INLET</b><h2>'+L(modes5[18])+'</h2>'+L('管群への流入|Flow to tube bank')+'<div class="aux">'+L('架空装置の模式図|Fictional schematic')+'</div>';return}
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
 let fuel=s.fuel();$('fuel7').textContent=p.C+p.H+p.O+p.S+p.water>100?'Σ >100%':f(fuel.coal/1000)+' t/h · Dry '+f(fuel.dry,0)+' / Wet '+f(fuel.wet,0)+' Nm³/h'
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
 for(let [a,b,name] of [[0,5,'発電所|Plant'],[5,18,'吸収塔|JBR'],[18,25,'付着と保全|Scaling'],[25,30,'比較と分析|Analysis']]){
 let g=e7('optgroup',m);g.label=L(name);for(let j=a;j<b;j++){let opt=new Option(String(j+1).padStart(2,'0')+'  '+L(modes5[j]));g.append(opt);if(lite6&&j<5||standalone7&&j<19)opt.hidden=opt.disabled=true}
 if(![...g.children].some(x=>!x.disabled))g.hidden=true
 }
 m.selectedIndex=mode
}

if(test)window.trial7=(day,t)=>{t7=t;last7=performance.now();P7.day=day;dirty7=true;frame7(last7);return {avg:k7.avg,closed:k7.closed,flow:k7.flow}}


init6Engine().catch(e=>{console.error(e);$('loading').textContent='WebGL 2 / '+e.message})
