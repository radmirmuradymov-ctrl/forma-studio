import {Suspense,useState,useRef,useMemo,useEffect,Component,type ReactNode} from 'react'
import {Canvas,useThree,useFrame} from '@react-three/fiber'
import {Environment,OrbitControls,useGLTF,useTexture} from '@react-three/drei'
import type {OrbitControls as Controls} from 'three-stdlib'
import * as T from 'three'
import {type Finish,fronts,tops} from '../lib/business'
type Vec=[number,number,number]
type Props={c:Finish;view?:number;zoom?:number;doors?:boolean;drawers?:boolean;toggle?:(kind:'doors'|'drawers')=>void;progress?:number;onReady?:()=>void;paused?:boolean}
const box=new T.BoxGeometry()
const shade=new T.MeshBasicMaterial({colorWrite:false,depthWrite:false})
const floorGeometry=new T.PlaneGeometry(26,20,300,240).rotateX(-Math.PI/2)
const coords=floorGeometry.getAttribute('position')
const colors=[] as number[]
for(let i=0;i<coords.count;i++){
 const x=coords.getX(i),z=coords.getZ(i)
 const contact=(cx:number,cz:number,w:number,d:number)=>Math.exp(-5.6*Math.hypot(Math.max(0,Math.abs(x-cx)-w),Math.max(0,Math.abs(z-cz)-d)))
 const k=1-.93*contact(0,.94,1.39,.4)-.83*contact(0,-1.29,2.97,.31)-.28*contact(0,-1.65,10,.02)
 colors.push(k,k,k)
}
floorGeometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
const floorSurface=new T.MeshStandardMaterial({color:'#c5b9aa',roughness:.39,vertexColors:true})
const detail=new T.MeshStandardMaterial({color:'#392f26',roughness:.58})
const solid=(color:string,roughness=.68,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness})
const dark=solid('#25241f',.33,.58),wood=solid('#9e8465'),steel=solid('#ccccca',.22,.89),brass=solid('#dcb77a',.31,.8),glass=solid('#121213',.1,.37),wall=solid('#ede9df'),linen=solid('#fffaf3'),porcelain=solid('#a39780'),base=solid('#594636')
function Part({p,s,m,click}:{p:Vec;s:Vec;m:T.Material;click?:()=>void}){
 return <mesh geometry={box} material={m} position={p} scale={s} receiveShadow castShadow onClick={click?e=>{e.stopPropagation();if(e.delta<5)click()}:undefined}/>
}
const series=(n:number)=>Array.from({length:n},(_,i)=>i)
const smooth=(value:number,start:number,end:number)=>T.MathUtils.smoothstep(value,start,end)
function Rig({view=0,zoom=1,progress}:Props){
 const ref=useRef<Controls>(null),camera=useThree(s=>s.camera),invalidate=useThree(s=>s.invalidate),size=useThree(s=>s.size)
 const goal=useRef<T.Vector3|null>(null),target=useRef(new T.Vector3()),first=useRef(true)
 useEffect(()=>{
 const a=size.width/size.height,dist=Math.max(1,T.MathUtils.lerp(1.18,1.34,smooth(a,.75,1.25))/a)/zoom
 let v=[[1.9,1.96,6.7],[0,1.63,6.22],[-3.05,2.19,5.85],[.95,3.86,3.95],[-1.62,1.41,2.48],[1.77,1.63,1.87]][view]
 let t=new T.Vector3(view===4?-1.46:view===5?.87:0,view===3?.75:view===5?.69:1.18,view===3?.62:view===4||view===5?-.92:0)
 if(progress!=null){const k=smooth(progress,.03,.82);v=[-3.1+k*5,2.5-.87*k,7.3-1.12*k];t.y=a<1?1.04:1.17}
 target.current=t
 goal.current=new T.Vector3(...v).sub(t).multiplyScalar(view>=4?Math.min(1.4,dist):dist).add(t)
 if(first.current||progress!=null||matchMedia('(prefers-reduced-motion:reduce)').matches){
  camera.position.copy(goal.current);ref.current?.target.copy(t);camera.lookAt(t);first.current=false;goal.current=null
 }
 invalidate()
 },[view,zoom,progress,size,camera,invalidate])
 useFrame((_,delta)=>{
 if(!goal.current)return
 const k=1-Math.exp(-Math.min(.06,delta)*6)
 camera.position.lerp(goal.current,k)
 if(ref.current){ref.current.target.lerp(target.current,k);ref.current.update()}
 if(camera.position.distanceTo(goal.current)<.005)goal.current=null
 else invalidate()
 })
 return progress==null?<OrbitControls ref={ref} makeDefault enablePan={false} minDistance={1.5} maxDistance={18} minPolarAngle={.41} maxPolarAngle={1.68} minAzimuthAngle={-1.22} maxAzimuthAngle={1.22} onStart={()=>{goal.current=null}}/>:null
}
function Surface({children,open,kind,position,side=1}:{children:ReactNode;open:boolean;kind:string;position:Vec;side?:number}){
 const ref=useRef<T.Group>(null),value=useRef(0)
 useFrame(({invalidate},dt)=>{
 const to=open?1:0
 if(value.current===to||!ref.current)return
 value.current=T.MathUtils.damp(value.current,to,7,Math.min(dt,.08))
 if(Math.abs(value.current-to)<.002||matchMedia('(prefers-reduced-motion:reduce)').matches)value.current=to
 if(kind==='door')ref.current.rotation.y=-side*value.current*1.68
 else ref.current.position.z=position[2]+value.current*.455
 invalidate()
 })
 return <group ref={ref} position={position}>{children}</group>
}
function Kitchen({c,doors=false,drawers=false,toggle,progress=1,onReady}:Props){
 const fk=fronts[c.front].key,tk=tops[c.top].key
 const [fac,fn,stone,sn]=useTexture(['./'+fk+'.webp','./'+fk+'-n.webp','./'+tk+'.webp','./'+tk+'-n.webp'])
 const gltf=useGLTF('./island.glb');const decor=useMemo(()=>({scene:gltf.scene.clone()}),[gltf])
 const previous=useRef<{fac:T.Texture;stone:T.Texture}|null>(null)
 const blend=useRef({value:1})
 const {front,top}=useMemo(()=>{
 for(const t of [fac,stone]){t.colorSpace=T.SRGBColorSpace;t.anisotropy=4}
 const front=new T.MeshStandardMaterial({map:fac,normalMap:fn,roughness:.48,color:'#dac8b4'})
 const top=new T.MeshStandardMaterial({map:stone,normalMap:sn,roughness:.28,normalScale:new T.Vector2(.18,.18)})
 
 for(const [mat,old] of [[front,previous.current?.fac],[top,previous.current?.stone]] as const){
   mat.onBeforeCompile=shader=>{
    shader.uniforms.prior={value:old??mat.map}
    shader.uniforms.mixAmount=blend.current
    shader.fragmentShader='uniform sampler2D prior; uniform float mixAmount;\n'+shader.fragmentShader.replace('#include <map_fragment>','diffuseColor *= mix(texture2D(prior,vMapUv),texture2D(map,vMapUv),mixAmount);')
   }
  }
  return {front,top}
 },[fac,fn,stone,sn])
 useEffect(()=>{if(previous.current&&!matchMedia('(prefers-reduced-motion:reduce)').matches)blend.current.value=0;previous.current={fac,stone}},[fac,stone])
 useFrame(({invalidate},dt)=>{if(blend.current.value<1){blend.current.value=Math.min(1,blend.current.value+Math.min(.06,dt)*3.6);invalidate()}})
 useEffect(()=>()=>{front.dispose();top.dispose()},[front,top])
 useEffect(()=>{decor.scene.traverse(m=>{if(m instanceof T.Mesh)m.castShadow=true});onReady?.()},[decor,onReady])
 const f=1-smooth(progress,.37,.6),t=1-smooth(progress,.56,.74),a=1-smooth(progress,.69,.86),led=c.light?smooth(progress,.82,.95):0
 const handle=c.handle===2?brass:dark
 function pull(x:number,y:number,z:number){return !!c.handle&&<group position={[x,y,z]}>
 <Part p={[0,0,.032]} s={[.178,.014,.015]} m={handle}/>
 {[-.075,.075].map(i=><Part key={i} p={[i,0,.017]} s={[.012,.012,.034]} m={handle}/>)}</group>}
 return <>
 <ambientLight intensity={c.night?.08:.17}/>
 <hemisphereLight args={['#fff7ef','#948679',c.night?.25:.49]}/>
 <directionalLight position={[5.9,4.2,3.6]} color="#ffe7c8" intensity={c.night?.04:2.18} castShadow shadow-mapSize={[1024,1024]} shadow-bias={-.00035} shadow-normalBias={.009} shadow-radius={6} shadow-camera-left={-4.5} shadow-camera-right={4.5} shadow-camera-top={4.5} shadow-camera-bottom={-4.5}/>
 <Environment files="./studio.hdr" environmentIntensity={c.night?.16:.45} environmentRotation={[0,1,0]}/>
 <mesh geometry={floorGeometry} material={floorSurface} receiveShadow/>
 {[0,1,2].map(n=><Part key={n} p={[4,3,n*2.12]} s={[.04,6,.08]} m={shade}/>)}
 <Part p={[4,4.95,1.6]} s={[.05,.12,9]} m={shade}/>
 <Part p={[0,6.1,-1.67]} s={[26,12.2,.1]} m={wall}/>
 <Part p={[-4.5,6.1,0]} s={[.1,12.2,6]} m={wall}/>
 {series(16).map(i=><Part key={i} p={[3.74+Math.sin(i*2)*.06,2.2,-1.52+i*.062]} s={[.08,4.4,.07]} m={linen}/>)}
 <group position={[0,0,-1.3]}>
 <Part p={[0,.07,0]} s={[5.94,.14,.51]} m={dark}/>
 <Part p={[0,1.35,-.29]} s={[3.63,.91,.052]} m={top}/>
 <Part p={[0,1.52,-.17]} s={[3.61,.032,.285]} m={front}/>
 <Part p={[0,.908+t*.45,0]} s={[3.6,.05,.7]} m={top}/>
 <group position={[0,0,a*.7]} visible={a<.99}><Part p={[.4,.939,0]} s={[.78,.012,.46]} m={glass}/>
 {[-.2,.2].map(i=><mesh key={i} position={[.4+i,.946,0]} rotation={[-Math.PI/2,0,0]}><ringGeometry args={[.151,.153,40]}/><meshBasicMaterial color="#666"/></mesh>)}</group>
 {series(10).map(i=>{
 const tall=i<2||i>7,h=tall?2.33:.76,x=(i-4.5)*.6
 const lift=1-smooth(progress,.055+i*.012,.22+i*.012)
 return <group key={i} position={[x+lift*x*.31,lift*.32,0]} visible={lift<.99}>
 <Part p={[0,.12+h/2,-.29]} s={[.596,h,.032]} m={wood}/>
 {[-.288,.288].map(j=><Part key={j} p={[j,.12+h/2,0]} s={[.02,h,.6]} m={wood}/>)}
 {series(tall?7:3).map(j=><Part key={j} p={[0,.13+j*(h-.02)/(tall?6:2),0]} s={[.576,.02,.58]} m={wood}/>)}
 {!tall&&<group position={[0,lift*.55,0]}><Part p={[0,2.12,-.1]} s={[.598,.66,.42]} m={base}/><Part p={[0,2.12,.126+f*.4]} s={[.589,.646,.031]} m={front}/></group>}
 {i===1?<><Part p={[0,.395,.32+f*.55]} s={[.594,.55,.039]} m={front}/><Part p={[0,2.164,.32+f*.55]} s={[.594,.566,.039]} m={front}/>
 {[.973,1.575].map(y=><group key={y} position={[0,y,.35+a*.95]} visible={a<.99}>
 <Part p={[0,0,-.22]} s={[.59,.593,.45]} m={glass}/><Part p={[0,-.029,.007]} s={[.493,.35,.012]} m={dark}/><Part p={[0,-.025,.018]} s={[.455,.29,.008]} m={glass}/>
 <Part p={[0,.176,.055]} s={[.524,.025,.05]} m={steel}/><Part p={[0,.247,.01]} s={[.074,.022,.006]} m={steel}/>
 {[-.206,.206].map(k=><mesh key={k} position={[k,.242,.019]} rotation={[Math.PI/2,0,0]} material={steel}><cylinderGeometry args={[.029,.029,.029,24]}/></mesh>)}</group>)}</>:tall?
 <Surface open={doors} position={[i>7?.297:-.297,.12+h/2,.32+f*.6]} kind="door" side={i>7?-1:1}>
 <Part p={[i>7?-.297:.297,0,0]} s={[.589,h-.009,.036]} m={front} click={toggle?()=>toggle('doors'):undefined}/>{pull(i>7?-.45:.45,0,.016)}</Surface>:
 [0,1,2].map(j=>{
 const slide=1-smooth(progress,.24+j*.026,.415+j*.025)
 return <Surface key={j} kind="drawer" open={drawers&&j===1} position={[0,.246+j*.254,.32]}>
 <group position={[0,0,slide*.8]} visible={slide<.995}><Part p={[0,-.096,-.27]} s={[.525,.024,.52]} m={wood}/>
 {[-.26,.26].map(k=><Part key={k} p={[k,-.028,-.27]} s={[.023,.156,.53]} m={steel}/>)}<Part p={[0,-.02,-.528]} s={[.52,.16,.021]} m={wood}/></group>
 <group position={[0,0,f*.98]} visible={f<.995}><Part p={[0,0,0]} s={[.588,.242,.036]} m={front} click={toggle?()=>toggle('drawers'):undefined}/>{pull(0,.061,.017)}</group></Surface>
 })}
 </group>})}
 <mesh position={[0,1.493,-.075]}><boxGeometry args={[3.58,.013,.031]}/><meshStandardMaterial color="#b89c77" emissive="#ffcb85" emissiveIntensity={led*4}/></mesh>
 {[-1.22,0,1.22].map(x=><pointLight key={x} position={[x,1.38,-.068]} intensity={led*.69} distance={1.32} color="#ffc681"/>)}
 {[-1.4,-1.13,.92].map((x,i)=><mesh key={x} position={[x,1.54,-.133]} material={porcelain}><latheGeometry args={[[[0,0],[.08,0],[.106,.073],[.095,.13],[.05,.16+i*.02],[.05,.18+i*.02]].map(v=>new T.Vector2(...v)),24]}/></mesh>)}
 </group>
 <group position={[0,0,.93]} visible={progress>.025}>
 <group position={[0,0,(1-smooth(progress,.025,.33))*1.28]}>
 <Part p={[0,.07,0]} s={[2.66,.14,.73]} m={dark}/>
 <Part p={[0,.489,0]} s={[2.78,.753,.842]} m={base}/>
 <group position={[0,0,f*.48]} visible={f<.995}>
 <Part p={[0,.49,.42]} s={[2.78,.752,.029]} m={detail}/>
 {series(68).map(i=><Part key={i} p={[(i-33.5)*.0408,.49,.443]} s={[.033,.75,.028]} m={front}/>)}</group>
 </group>
 {[-1,1].map(i=><Part key={i} p={[i*(1.434+t*.46),.437,0]} s={[.083,.872,.95]} m={top}/>)}
 <group position={[0,t*.83,0]} visible={t<.99}><Part p={[0,.91,0]} s={[2.955,.09,.95]} m={top}/><primitive object={decor.scene} position={[0,.957,0]}/></group>
 </group>
 <Part p={[0,2.16,.87]} s={[2.4,.042,.054]} m={dark}/>
 {[-.9,.9].map(x=><Part key={x} p={[x,6.45,.87]} s={[.007,8.58,.007]} m={dark}/>)}
 <mesh position={[0,2.137,.87]}><boxGeometry args={[2.36,.007,.044]}/><meshBasicMaterial color={led>.2?'#ffe3ae':'#888'}/></mesh>
 <pointLight position={[0,1.97,.79]} intensity={led*1.65} color="#ffdcaa" distance={2.6}/>
 </>
}
function Flat({c,onReady,doors,drawers,view=0,zoom=1}:Props){
 useEffect(()=>{onReady?.()},[onReady])
 return <div className="flat" style={{filter:c.night?'brightness(.54)':'none'}}><div style={{transform:'scale('+zoom+') rotateY('+[0,0,-24,20,-12,14][view]+'deg)'}}>
 {series(8).map(i=><span key={i} style={{backgroundImage:'url(./'+fronts[c.front].key+'.webp)',transform:doors&&i!==1?'rotateY(-62deg)':''}}>{i===1?'▤':c.handle?'━':''}</span>)}
 <div style={{backgroundImage:'url(./'+tops[c.top].key+'.webp)',boxShadow:c.light?'inset 0 12px 28px #ffdfa2':''}}/>
 {series(8).map(i=><span key={i} style={{backgroundImage:'url(./'+fronts[c.front].key+'.webp)',transform:drawers?'translateZ(45px)':''}}>{c.handle?'━':''}</span>)}</div><small>Эскиз без WebGL</small></div>
}
class Boundary extends Component<{children:ReactNode;fallback:ReactNode},{failed:boolean}>{
 state={failed:false}
 static getDerivedStateFromError(){return {failed:true}}
 render(){return this.state.failed?this.props.fallback:this.props.children}
}
let supported:boolean|undefined
function webglAvailable(){
 if(supported===undefined){
  const ctx=document.createElement('canvas').getContext('webgl2')
  supported=!!ctx
  ctx?.getExtension('WEBGL_lose_context')?.loseContext()
 }
 return supported
}
export default function Scene(props:Props){
 const [fallback,fail]=useState(()=>!webglAvailable())
 const flat=<Flat {...props}/>
 if(fallback)return flat
 return <Boundary fallback={flat}><Canvas shadows="percentage" dpr={[1,innerWidth<800||navigator.hardwareConcurrency<=4?1:1.5]} frameloop={props.paused?'never':'demand'} camera={{position:[2,2,6],fov:35,near:.04,far:60}} gl={{antialias:true,powerPreference:'high-performance',toneMapping:T.ACESFilmicToneMapping}} onCreated={({gl})=>{gl.domElement.addEventListener('webglcontextlost',()=>fail(true),{once:true})}}>
 <color attach="background" args={[props.c.night?'#2d2c31':'#f3ede3']}/><Rig {...props}/><Suspense fallback={null}><Kitchen {...props}/></Suspense>
 </Canvas></Boundary>
}



