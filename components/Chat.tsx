import {useState,useRef,useEffect} from 'react'
import {ArrowUp,ArrowLeft,RotateCcw,Check} from 'lucide-react'
import {useStore,set,stage,submit,resetChat,adjust} from '../lib/store'
import {answer,parse} from '../lib/conversation'
import {fronts,layouts,brand,dimensionCount,styles,rate,money,times,projects,estimate} from '../lib/business'
import {Exit,Details} from './Shared'
function Dimensions(){
 const layout=useStore(s=>s.b.layout)!,count=dimensionCount(layout)
 const [values,update]=useState(['3.2','2.4','1.8'].slice(0,count))
 return <form className="interactive" onSubmit={e=>{e.preventDefault();answer(values.join(' × ')+' м',{dims:values.map(Number)})}}>
 {layout===3&&<small>Укажите основную стену. Остров 2,95 × 0,95 м включён отдельно.</small>}
 <div className="row">{values.map((v,i)=><label key={i}>Стена {'АБВ'[i]}, м<input type="number" required min=".6" max="15" step=".01" value={v} onChange={e=>update(values.map((x,j)=>j===i?e.target.value:x))}/></label>)}</div>
 <button className="primary">Подтвердить размеры</button></form>
}
function Planner(){
 const [time,pick]=useState(times[0])
 const tomorrow=new Date();tomorrow.setDate(tomorrow.getDate()+1)
 const dateKey=(d:Date)=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')
 const [date,select]=useState(dateKey(tomorrow))
 return <form className="interactive" onSubmit={e=>{e.preventDefault();const value=date.split('-').reverse().join('.')+' в '+time;answer(value,{date:value})}}>
 <label>Дата замера<input type="date" required min={dateKey(tomorrow)} value={date} onChange={e=>select(e.target.value)}/></label>
 <div className="pills">{times.map(t=><button type="button" key={t} aria-pressed={t===time} onClick={()=>pick(t)}>{t}</button>)}</div><button className="primary">Выбрать время</button></form>
}
function Options(){
 const {c,b,done}=useStore()
 const [value,slide]=useState(rate.default)
 const project=projects.find(p=>p.layout===b.layout)!
 if(done)return <div className="interactive"><button className="primary" onClick={()=>set({panel:'desk',selected:done})}>Открыть заявку менеджера</button><button onClick={resetChat}>Новый расчёт</button></div>
 switch(stage(b)){
 case 'layout':return <div className="plans">{layouts.map((l,i)=><button key={l} onClick={()=>answer(l,{layout:i})}><svg viewBox="0 0 60 38" fill="none"><path d={['M5 8H55','M9 33V7H55','M9 33V7H51V33','M5 7H55 M16 27H44'][i]} stroke="currentColor" strokeWidth="8"/></svg>{l}</button>)}</div>
 case 'dims':return <Dimensions key={b.layout}/>
 case 'style':return <div className="pills">{styles.map(s=><button key={s} onClick={()=>answer(s,{style:s})}>{s}</button>)}</div>
 case 'budget':return <div className="interactive"><h3>{money(value)}</h3><input aria-label="Бюджет" type="range" min={rate.min} max={rate.max} value={value} step={rate.step} onChange={e=>slide(+e.target.value)}/><button className="primary" onClick={()=>answer(money(value),{budget:value})}>Подтвердить бюджет</button></div>
 case 'front':return <div className="interactive"><img src={project.img} alt={project.name}/><small>Пример планировки · {project.name}</small><div className="materialChoices">{fronts.map((f,i)=><button key={f.key} onClick={()=>answer(f.name,{chosen:true},{front:i})} style={{backgroundImage:'url(./'+f.key+'.webp)'}}><span>{f.name}</span></button>)}</div></div>
 case 'estimate':return <div className="interactive estimate"><Details {...{b,c}}/>
 {estimate(b,c)>b.budget!&&(c.front!==2||c.top!==2||c.light||c.handle!==0)&&<button className="under" onClick={()=>answer('Подобрать дешевле',{},{front:2,top:2,light:false,handle:0})}>Рассчитать экономный вариант</button>}
 <button className="primary" onClick={()=>answer('Записаться на замер',{measure:true})}>Записаться на замер</button>
 <button onClick={()=>answer('Только консультация',{measure:false})}>Заявка без замера</button></div>
 case 'date':return <Planner/>
 case 'contact':return <div className="interactive"><small>{brand.contact} · Без отправки сообщений</small><button className="primary" onClick={()=>answer(brand.client,{name:brand.client})}>Использовать имя «{brand.client}»</button></div>
 case 'confirm':return <div className="interactive confirm"><b>{b.name} · {brand.contact}</b><Details {...{b,c}}/><button className="primary commit" onClick={submit}>Создать тестовую заявку <Check/></button>
 <button onClick={()=>answer('Изменить планировку и размеры',{layout:undefined,dims:undefined,measure:undefined,date:undefined})}>Изменить исходные данные</button></div>
 }
}
export default function Chat(){
 const {messages,done,from3d,b}=useStore(),[input,write]=useState(''),[ask,confirm]=useState(false)
 const feed=useRef<HTMLDivElement>(null),box=useRef<HTMLDivElement>(null)
 useEffect(()=>{
 const fit=()=>{if(box.current){box.current.style.height=(window.visualViewport?.height??innerHeight)+'px';box.current.style.top=(window.visualViewport?.offsetTop??0)+'px'}}
 fit();visualViewport?.addEventListener('resize',fit);visualViewport?.addEventListener('scroll',fit)
 return()=>{visualViewport?.removeEventListener('resize',fit);visualViewport?.removeEventListener('scroll',fit)}
 },[])
 useEffect(()=>{const el=feed.current!;const last=el.querySelector('.messages p:last-child') as HTMLElement
 el.scrollTop=last?last.offsetTop-20:el.scrollHeight},[messages])
 return <div ref={box} className="chatbox"><div className="between chatTop">
 {from3d&&<button aria-label="К модели" onClick={()=>set({panel:'3d'})}><ArrowLeft/></button>}<div><b>{brand.assistant}</b><small>Демо · Сценарий без нейросети</small></div><div className="row"><button aria-label="Начать заново" onClick={()=>confirm(true)}><RotateCcw/></button><Exit/></div></div>
 {ask&&<div className="prompt">Начать новый диалог?<button onClick={()=>{resetChat();confirm(false)}}>Да</button><button onClick={()=>confirm(false)}>Отмена</button></div>}
 <div className="feed" ref={feed}><div className="messages" aria-live="polite">{messages.map((m,i)=><p key={i} className={m.me?'me':''}>{m.text}</p>)}</div><Options key={done??stage(b)}/></div>
 {!done&&<form className="compose" onSubmit={e=>{e.preventDefault();parse(input);write('')}}><input value={input} maxLength={450} aria-label="Сообщение" onChange={e=>write(e.target.value)} placeholder={stage(b)==='contact'?'Условное имя':'Ваш ответ или вопрос…'}/><button disabled={!input.trim()} aria-label="Отправить"><ArrowUp/></button></form>}</div>
}
