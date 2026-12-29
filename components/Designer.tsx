import {useState,useCallback} from 'react'
import {ArrowUpRight,RotateCcw,Bookmark,Sun,Moon,Lightbulb,Plus,Minus,PanelLeftOpen,Archive,ChevronDown,Check} from 'lucide-react'
import {fronts,tops,handles,initial} from '../lib/business'
import {adjust,chat,set,useStore} from '../lib/store'
import Scene from './Scene'
import {Exit,Logo} from './Shared'
export default function Designer(){
 const c=useStore(s=>s.c)
 const [tab,choose]=useState(0),[ready,mark]=useState(false),[fold,hide]=useState(false)
 const [view,angle]=useState(0),[zoom,scale]=useState(1),[doors,swing]=useState(false),[drawers,slide]=useState(false),[saved,save]=useState('')
 const onReady=useCallback(()=>mark(true),[])
 function reset(){set({c:initial});angle(0);scale(1);swing(false);slide(false);save('');choose(0)}
 function remember(){
 try{localStorage.setItem('forma-finish',JSON.stringify(c));save('Сохранено на устройстве')}catch{save('Хранилище недоступно')}
 setTimeout(()=>save(''),2300)
 }
 function toggle(kind:'doors'|'drawers'){if(kind==='doors')swing(!doors);else {slide(!drawers);angle(drawers?0:5);scale(1)}}
 const item=tab===0?fronts[c.front]:tops[c.top],opts=tab===0?fronts:tops
 return <section className={'designer '+(fold?'folded':'')}>
 <header><Logo/><div className="row"><button className="tool" aria-label="Сбросить" onClick={reset}><RotateCcw/><span>Сбросить</span></button>
 <button className="tool" aria-label="Сохранить" onClick={remember}><Bookmark/><span>Сохранить</span></button><Exit/></div></header>
 <div className="viewport">
 <Scene {...{c,view,zoom,doors,drawers,toggle,onReady}}/>
 {!ready&&<div className="preparing">Загружаем модель…</div>}
 <div className="controls"><button title="Освещение помещения" onClick={()=>adjust({night:!c.night})}>{c.night?<Moon/>:<Sun/>}{c.night?'Вечер':'День'}</button>
 <button aria-label="Подсветка" title="Подсветка" aria-pressed={c.light} onClick={()=>adjust({light:!c.light})}><Lightbulb/></button>
 <button aria-pressed={doors} aria-label="Дверцы" onClick={()=>toggle('doors')}><PanelLeftOpen/><span>Дверцы</span></button>
 <button aria-pressed={drawers} aria-label="Ящики" onClick={()=>toggle('drawers')}><Archive/><span>Ящики</span></button></div>
 <div className="cameras"><select aria-label="Ракурс" value={view} onChange={e=>{angle(+e.target.value);scale(1)}}>{['Общий вид','Спереди','Слева','Остров','Техника','Ящики'].map((v,i)=><option key={v} value={i}>{v}</option>)}</select>
 <button aria-label="Отдалить" onClick={()=>scale(Math.max(.7,zoom-.2))}><Minus/></button>
 <button aria-label="Приблизить" onClick={()=>scale(Math.min(2.8,zoom+.2))}><Plus/></button></div>
 {saved&&<div role="status" className="toast">{saved}</div>}</div>
 <aside><button className="grip" aria-label="Панель материалов" onClick={()=>hide(!fold)}><ChevronDown/></button>
 <div className="between"><h3>Ваша кухня</h3><small>Terra · 3D</small></div>
 <div className="filters">{['Фасады','Столешница','Ручки'].map((v,i)=><button key={v} aria-pressed={tab===i} onClick={()=>{choose(i);hide(false)}}>{v}</button>)}</div>
 <div className="choices" key={tab}>{tab<2?<><div className="swatches">{opts.map((o,i)=><button key={o.key} aria-label={o.name} onClick={()=>adjust(tab?{top:i}:{front:i})} aria-pressed={o===item} style={{backgroundImage:'url(./'+o.key+'.webp)'}}>{item===o&&<Check/>}</button>)}</div><h4>{item.name}</h4><p>{item.desc}</p></>:handles.map((h,i)=><button className="handle" aria-pressed={c.handle===i} key={h.name} onClick={()=>{adjust({handle:i});angle(5);scale(1)}}><i/>{h.name}{c.handle===i&&<Check/>}</button>)}</div>
 <button className="action" onClick={()=>chat(true)}>Обсудить с FORMA AI <ArrowUpRight/></button></aside>
 </section>
}
