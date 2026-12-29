'use client'
import {useEffect,useRef,useState} from 'react'
import dynamic from 'next/dynamic'
import {MotionConfig,motion,AnimatePresence} from 'motion/react'
import Lenis from 'lenis'
import {ArrowLeft,ArrowRight,ArrowUpRight,Plus,MessageCircle,ArrowUp,Maximize2,Minimize2} from 'lucide-react'
import {Hero,MenuPanel} from '../components/Hero'
import {Build,Logo,Exit} from '../components/Shared'
import {brand,projects,fronts,tops,handles,layouts,processSteps,faq} from '../lib/business'
import {set,chat,resetChat,close,useStore,adjust,get,book} from '../lib/store'
import styles from './page.module.css'
const Designer=dynamic(()=>import('../components/Designer'),{ssr:false,loading:()=> <p className="loading">Открываем студию…</p>})
const Chat=dynamic(()=>import('../components/Chat'),{ssr:false})
const Desk=dynamic(()=>import('../components/Desk'),{ssr:false})
const Story=dynamic(()=>import('../components/Story'),{ssr:false})
function Gallery({detail}:{detail:boolean}){
 const [full,fit]=useState(false),touch=useRef(0)
 const index=useStore(s=>s.project),p=projects[index]
 function shift(by:number){set({project:(index+by+projects.length)%projects.length})}
 useEffect(()=>{const key=(e:KeyboardEvent)=>{if(e.key==='ArrowLeft')shift(-1);if(e.key==='ArrowRight')shift(1)};window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key)},[index])
 return <article className={'project '+(detail?'':'wide')}><Exit/>{!detail&&<button className="circle fit" aria-label={full?'Заполнить экран':'Показать весь кадр'} onClick={()=>fit(!full)}>{full?<Minimize2/>:<Maximize2/>}</button>}
 <div className={'projectPhoto '+(full?'contain':'')} onTouchStart={e=>touch.current=e.touches[0].clientX} onTouchEnd={e=>{const delta=touch.current-e.changedTouches[0].clientX;if(Math.abs(delta)>70)shift(Math.sign(delta))}}>
 <img key={p.name} src={p.img} alt={p.name}/></div><div className="projectInfo"><div className="between"><h2>{p.name}</h2><div className="row"><button className="circle" aria-label="Предыдущая" onClick={()=>shift(-1)}><ArrowLeft/></button><button className="circle" aria-label="Следующая" onClick={()=>shift(1)}><ArrowRight/></button></div></div>
 {detail?<><p>{p.text}</p><dl className="specs">{[['Планировка',layouts[p.layout]],['Фасады',fronts[p.front].name],['Столешница',tops[p.top].name]].map(([k,v])=><div key={k} className="between"><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
 <button className="action" onClick={()=>{adjust({front:p.front,top:p.top});set({panel:'3d'})}}>Посмотреть отделку в 3D <ArrowUpRight/></button>
 <button className="under" onClick={()=>{adjust({front:p.front,top:p.top});chat(true,p.layout)}}>Рассчитать эту кухню</button></>:<button className="row" onClick={()=>set({panel:'project'})}>О проекте <ArrowUpRight/></button>}</div></article>
}
function Collections(){
 const [filter,select]=useState(-1),track=useRef<HTMLDivElement>(null)
 const filtered=projects.filter(p=>filter<0||p.layout===filter)
 return <section id="collections" className={styles.catalog}><div className="between"><h2>Коллекции</h2><button className="under" onClick={()=>set({panel:'gallery',project:0})}>Галерея интерьеров <ArrowUpRight/></button></div>
 <div className="between"><div className="filters">{['Все',...layouts].map((name,i)=><button key={name} aria-pressed={i-1===filter} onClick={()=>{select(i-1);track.current?.scrollTo(0,0)}}>{name}</button>)}</div>
 {filtered.length>1&&<div className="row arrows">{[-1,1].map(n=><button key={n} className="circle" aria-label={n<0?'Назад':'Вперёд'} onClick={()=>{
 const el=track.current!
 const offsets=Array.from(el.children).map(item=>item.getBoundingClientRect().left-el.getBoundingClientRect().left+el.scrollLeft)
 const x=n>0?(el.scrollLeft+el.clientWidth>=el.scrollWidth-2?0:offsets.find(y=>y>el.scrollLeft+2)??el.scrollWidth):offsets.reverse().find(y=>y<el.scrollLeft-2)??el.scrollWidth
 el.scrollTo({left:x,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'})
 }}>{n<0?<ArrowLeft/>:<ArrowRight/>}</button>)}</div>}</div>
 <div className={styles.track} ref={track}>{filtered.map(p=><button key={p.name} onClick={()=>set({panel:'project',project:projects.indexOf(p)})}><div><img loading="lazy" src={p.img} alt={p.name}/></div><span className="between">{p.name}<ArrowUpRight/></span><small>{layouts[p.layout]} · {fronts[p.front].name}</small></button>)}</div></section>
}
function Materials(){
 const [front,facade]=useState(0),[top,stone]=useState(0),[handle,pull]=useState(0)
 const [active,focus]=useState('front')
 const m=active==='front'?fronts[front]:tops[top]
 const preview=front===0&&top===0?'./joint.webp':'./'+m.key+'.webp'
 return <section className={styles.materials} id="materials">
 <div className={styles.plate}><img key={preview} loading="lazy" src={preview} alt={preview==='./joint.webp'?'Соединение дуба и светлого камня':m.name}/></div>
 <div className={styles.selector}><h2>Материалы<br/>и фурнитура</h2>
 {([['Фасады',fronts,front,facade],['Столешница',tops,top,stone]] as const).map(([label,list,value,change])=><div key={label}>
 <div className="between"><b>{label}</b><span>{list[value].name}</span></div>
 <div className="samples">{list.map((s,j)=><button key={s.key} aria-label={s.name} title={s.desc} aria-pressed={value===j} onClick={()=>{change(j);focus(list===fronts?'front':'top')}} style={{backgroundImage:'url(./'+s.key+'.webp)'}}/>)}</div></div>)}
 <label className="between"><b>Ручки</b><select aria-label="Ручки кухни" value={handle} onChange={e=>pull(+e.target.value)}>{handles.map((v,i)=><option key={v.name} value={i}>{v.name}</option>)}</select></label>
 <p key={m.key}>{m.desc}</p>
 <button className="under" onClick={()=>{adjust({front,top,handle});set({panel:'3d'})}}>Примерить в 3D <ArrowUpRight/></button></div></section>
}
function Process(){
 const [current,choose]=useState(0)
 return <section id="process" className={styles.work}>
 <div><h2>Как мы работаем</h2>
 {processSteps.map(([title,body],i)=><div className={styles.step} key={title}><button aria-expanded={current===i} onClick={()=>choose(i===current?-1:i)}>{title}<Plus/></button>
 <div aria-hidden={current!==i}><p>{body}</p></div></div>)}</div>
 <img src="./craft.webp" loading="lazy" alt="Разметка дубовой панели в мастерской"/>
 </section>
}
function Faq(){
 return <section id="faq" className={styles.fold}><h2>Частые вопросы</h2><div>{faq.map(([q,a])=><details key={q}><summary>{q}<Plus/></summary><p>{a}</p></details>)}</div></section>
}
function Modal(){
 const panel=useStore(s=>s.panel),ref=useRef<HTMLDialogElement>(null)
 useEffect(()=>{const el=ref.current!
 if(panel){
  el.showModal()
  el.scrollTo(0,0)
  document.body.style.overflow='hidden'
 }else el.close()
 return()=>{document.body.style.overflow=''}
 },[panel])
 return <dialog className={panel==='chat'?'chat':''} data-lenis-prevent="" ref={ref} onCancel={close} onClick={e=>{if(e.target===ref.current)close()}} aria-label="Студия FORMA">
 <AnimatePresence initial={false}>{panel&&<motion.div className="layer" key={panel} initial={{opacity:0,y:panel==='chat'?0:6}} animate={{opacity:1,y:0}} exit={{opacity:0,transition:{duration:0}}} transition={{duration:.27,ease:[.2,.75,.2,1]}}>
 {panel==='menu'?<MenuPanel/>:panel==='project'||panel==='gallery'?<Gallery detail={panel==='project'}/>:panel==='3d'?<Designer/>:panel==='chat'?<Chat/>:<Desk/>}
 </motion.div>}</AnimatePresence></dialog>
}
export default function Home(){
 const [load,ready]=useState(false),[compact,minimize]=useState(false)
 useEffect(()=>{
 useStore.persist.rehydrate()
 try{const saved=localStorage.getItem('forma-finish');if(saved&&!sessionStorage.getItem('forma-demo-v1'))adjust(JSON.parse(saved))}catch{}
 const obs=new IntersectionObserver(([e])=>{if(e.intersectionRatio>0){ready(true);obs.disconnect()}},{threshold:[0,.005]})
 obs.observe(document.getElementById('assembly')!)
 const headerObserver=new IntersectionObserver(([e])=>minimize(!e.isIntersecting))
 headerObserver.observe(document.querySelector('.hero')!)
 const scroll=matchMedia('(prefers-reduced-motion: reduce), (pointer: coarse)').matches?null:new Lenis({autoRaf:true,anchors:true,duration:.92,prevent:()=>!!get().panel})
 return()=>{obs.disconnect();headerObserver.disconnect();scroll?.destroy()}
 },[])
 return <MotionConfig reducedMotion="user"><main><Hero/><div id="assembly" className={styles.story}>{load&&<Story/>}</div>
 <Collections/><Materials/><Process/><Faq/>
 <footer><h2>Сколько стоит<br/>ваша кухня?</h2><p>Укажите размеры и выберите отделку. После расчёта можно выбрать дату замера.</p><button className="action" onClick={()=>{if(get().done)resetChat();chat()}}>Рассчитать кухню <ArrowUpRight/></button><div className="between"><Logo/><button className="row" onClick={book}>Записаться на замер <ArrowUpRight/></button><span>{brand.description} · Демо</span><a href="#">Наверх <ArrowUp/></a></div></footer>
 </main><button className={compact?"ai compact":"ai"} aria-label="Открыть FORMA AI" onClick={()=>chat()}><MessageCircle/><span>{brand.assistant}</span></button><Modal/></MotionConfig>
}
