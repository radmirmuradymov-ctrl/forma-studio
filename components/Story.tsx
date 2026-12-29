import {useCallback,useEffect,useRef,useState} from 'react'
import {gsap} from 'gsap'
import {ScrollTrigger} from 'gsap/ScrollTrigger'
import {initial} from '../lib/business'
import {useStore} from '../lib/store'
import Scene from './Scene'
import {Build} from './Shared'
gsap.registerPlugin(ScrollTrigger)
const parts=['Конструкция','Корпуса','Направляющие','Фасады','Столешница','Техника','Освещение','Кухня Terra']
export default function Story(){
 const host=useRef<HTMLDivElement>(null),[p,setP]=useState(0),[visible,show]=useState(false)
 const panel=useStore(s=>s.panel)
 const [ready,mark]=useState(false)
 const onReady=useCallback(()=>mark(true),[])
 useEffect(()=>{if(!visible||panel)mark(false)},[visible,panel])
 useEffect(()=>{
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const el=host.current!.parentElement!
 const progress={value:0}
 const tween=reduced.matches?null:gsap.to(progress,{value:1,ease:'none',scrollTrigger:{trigger:el,start:'top top',end:'bottom bottom',scrub:.36},onUpdate:()=>setP(progress.value)})
 setP(tween?.scrollTrigger?.progress??1)
 const obs=new IntersectionObserver(([e])=>show(e.isIntersecting),{rootMargin:'80px'})
 obs.observe(el)
 return()=>{obs.disconnect();tween?.scrollTrigger?.kill();tween?.kill()}
 },[])
 const assembly=p<.18?1-.92*gsap.parseEase('power1.inOut')(p/.18):.08+.92*(p-.18)/.82
 const title=p<.18?parts[0]:parts[[.05,.24,.405,.585,.72,.835,.945,1.1].findIndex(k=>assembly<k)]
 return <div ref={host} className="storyFrame">
 {visible&&!panel&&<Scene c={initial} progress={assembly} onReady={onReady}/>}
 <div className={ready?"coverShot ready":"coverShot"}><img src="./joint.webp" loading="lazy" alt="Кромка каменной столешницы"/></div><div className="storyText"><div key={title} className="assemblyCopy"><h2>{title}</h2><p>{[
 'Кухня Terra в разрезе','Боковины и полки образуют основу модулей','Ящики скользят по металлическим полозьям','Вертикальный рисунок дуба объединяет модули','Камень закрывает поверхность и торцы острова','Духовой шкаф и варочная панель занимают свои ниши','Линия света под полкой освещает рабочую зону','Подберите свою отделку в конструкторе'][parts.indexOf(title)]}</p></div><Build/></div><div className="rail" style={{width:p*100+'%'}}/></div>
}
