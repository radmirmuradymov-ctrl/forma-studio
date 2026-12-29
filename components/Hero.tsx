import {useEffect,useRef,useState} from 'react'
import {ArrowDown,Menu,Plus,ArrowUpRight,ArrowRight} from 'lucide-react'
import {Build,Logo,Switch,Exit} from './Shared'
import {set,close} from '../lib/store'
export const links=[['Коллекции','collections'],['Материалы','materials'],['Производство','process'],['Вопросы','faq']]
export function Nav(){return <nav>{links.map(([name,id])=><a key={id} href={'#'+id} onClick={close}>{name}<ArrowRight aria-hidden/></a>)}</nav>}
export function MenuPanel(){return <div className="menupanel"><header><Logo/><Exit/></header><Nav/><div><Build/></div></div>}
const points=[['Дубовый шпон','Вертикальные волокна продолжают ритм реек на острове.'],['Каменная столешница','Камень огибает остров и закрывает его торцы.'],['Встроенный свет','Тёплая подсветка рабочей зоны.']]
export function Hero(){
 const canvas=useRef<HTMLCanvasElement>(null),img=useRef<HTMLImageElement>(null),frame=useRef<HTMLDivElement>(null)
 const [point,show]=useState(-1)
 // Keep foreground olive leaves and pendant suspension in front of the lettering.
 function depth(){
  const ctx=canvas.current?.getContext('2d',{willReadFrequently:true})
  if(!ctx||!img.current?.naturalWidth)return
  const portrait=img.current.naturalWidth===941
  if(ctx.canvas.dataset.src===img.current.currentSrc)return
  ctx.canvas.dataset.src=img.current.currentSrc
  const width=portrait?941:1587,height=portrait?798:370
  ctx.canvas.width=width;ctx.canvas.height=height
  ctx.drawImage(img.current,0,0)
  const layer=ctx.getImageData(0,0,width,height),d=layer.data
  for(let i=0;i<d.length;i+=4){
   const x=i/4%width,y=Math.floor(i/(width*4))
   const cable=portrait?Math.abs(x-221)<1.5||Math.abs(x-720)<1.5:Math.abs(x-476)<2||Math.abs(x-1097)<2
   d[i+3]=cable?255:(portrait?x>595&&x<920&&y>670:x>925&&x<1350&&y>179)?Math.max(0,Math.min(255,(166-d[i])*8,(157-d[i+1])*10)+Math.max(0,d[i+1]-d[i+2]-37)*20):0
  }
  ctx.putImageData(layer,0,0)
 }
 useEffect(()=>{depth()
 const esc=(e:KeyboardEvent)=>{if(e.key==='Escape')show(-1)}
 window.addEventListener('keydown',esc)
 return()=>window.removeEventListener('keydown',esc)
 },[])
 return <section className="hero" onPointerMove={e=>{
 if(e.pointerType!=='mouse'||matchMedia('(prefers-reduced-motion: reduce)').matches)return
 frame.current?.style.setProperty('--dx',(e.clientX/innerWidth-.5)*-12+'px')
 frame.current?.style.setProperty('--dy',(e.clientY/innerHeight-.5)*-7+'px')
 }} onClick={()=>show(-1)}>
 <div className="scene" ref={frame}><picture><source media="(max-aspect-ratio: 4/5)" srcSet="./portrait.webp"/><img ref={img} className="mainpic" src="./forma.webp" fetchPriority="high" onLoad={depth} alt="Кухня Terra с дубовыми фасадами и каменным островом"/></picture>
 <h1 aria-label="FORMA — кухни на заказ"><svg viewBox="0 0 1000 208" preserveAspectRatio="none" aria-hidden="true"><path fillRule="evenodd" d="M0 4H150V27H27V94H135V117H27V204H0Z
 M263 0C323 0 365 43 365 104S323 208 263 208S161 165 161 104S203 0 263 0M263 24C219 24 189 57 189 104S219 184 263 184S337 151 337 104S307 24 263 24
 M392 4H479C521 4 548 26 548 65C548 96 530 117 499 123L556 204H523L469 126H419V204H392ZM419 27V103H477Q520 103 520 65Q520 27 477 27Z
 M580 4H614L687 169L760 4H794V204H768V48L699 204H675L606 48V204H580Z
 M813 204L892 4H921L1000 204H971L950 150H862L841 204ZM871 127H941L906 35Z"/></svg></h1>
 <canvas width="1587" height="370" ref={canvas} aria-hidden/>
 {points.map(([title,desc],i)=><div key={title} className={'point p'+i} onClick={e=>e.stopPropagation()}><button aria-label={title} aria-expanded={point===i} onClick={()=>show(point===i?-1:i)}><Plus/></button>{point===i&&<div className="tip"><b>{title}</b><p>{desc}</p><button onClick={()=>{show(-1);set({panel:'3d'})}}>Посмотреть в 3D <ArrowUpRight/></button></div>}</div>)}
 </div>
 <header><div className="identity"><Logo/><span>Кухни на заказ</span></div><Nav/><Switch/><button className="burger" aria-label="Меню" onClick={()=>set({panel:'menu'})}><Menu/></button></header>
 <div className="herofoot"><a href="#assembly" className="scroll"><span><ArrowDown/></span>Сборка в 3D</a><Build/></div>
 </section>
}
