import {useState} from 'react'
import {Inbox,FolderCheck,RotateCcw,Search,ArrowLeft,ArrowUpRight,Clock3,Check,CalendarDays,ArchiveX} from 'lucide-react'
import {set,useStore,resetDemo,resetChat,chat,type Lead} from '../lib/store'
import {states,brand,layouts,money,styles} from '../lib/business'
import {Logo,Switch,Details} from './Shared'
import Scene from './Scene'
const stamp=(n:number)=>new Date(n).toLocaleString('ru-RU',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})
function Sheet({item,back}:{item:Lead;back:()=>void}){
 const [tab,open]=useState(0),[draft,write]=useState('')
 const {b,c}=item
 const update=(data:Partial<Lead>)=>set(s=>({leads:s.leads.map(l=>l.id===item.id?{...l,...data}:l)}))
 return <div className="sheet"><button className="row" onClick={back}><ArrowLeft/>К заявкам</button>
 <div className="between"><h3>{b.name}</h3><select aria-label="Статус заявки" value={item.status} onChange={e=>update({status:+e.target.value})}>{states.map((s,i)=><option key={s} value={i}>{s}</option>)}</select></div>
 <small>{brand.contact} · {stamp(item.time)}</small>
 <div className="filters">{['Обзор','Комплектация','Переписка','Комментарии'].map((s,i)=><button key={s} aria-pressed={i===tab} onClick={()=>open(i)}>{s}</button>)}</div>
 {tab===0&&<><h4>Резюме диалога</h4><p>{item.summary}</p><Details {...{b,c}} amount={item.amount}/></>}
 {tab===1&&<><div className="miniScene"><Scene c={c}/></div><small>Отделка клиента на модели Terra</small><Details {...{b,c}} amount={item.amount}/></>}
 {tab===2&&<div className="messages">{item.messages.map((m,i)=><p key={i} className={m.me?'me':''}>{m.text}</p>)}</div>}
 {tab===3&&<><form className="interactive" onSubmit={e=>{e.preventDefault();if(draft.trim()){update({comments:[...item.comments,draft.trim()]});write('')}}}><textarea aria-label="Заметка для менеджера" placeholder="Заметка для менеджера" value={draft} onChange={e=>write(e.target.value)} maxLength={1200}/><button className="primary" disabled={!draft.trim()}>Добавить комментарий</button></form>{item.comments.map((s,i)=><p key={i} className="comment">{s}</p>)}</>}
 </div>
}
export default function Desk(){
 const {leads,selected}=useStore(),[filter,choose]=useState(-1),[q,search]=useState(''),[ask,prompt]=useState(false)
 const item=leads.find(l=>l.id===selected)
 const rows=leads.filter(l=>(filter===-1||filter===l.status)&&[l.b.name,l.id,l.summary,l.b.date,l.comments.join(' '),brand.contact,stamp(l.time),l.amount,states[l.status]].join(' ').toLowerCase().includes(q.trim().toLowerCase()))
 function go(i:number){choose(i);set({selected:undefined})}
 return <section className="dashboard"><header><Logo/><Switch desk/></header><aside><small>Кабинет менеджера</small>
 {[[-1,'Все заявки'],[0,'Новые'],[1,'В работе'],[2,'Замеры'],[3,'Завершённые'],[4,'Отказы']].map(([n,title])=><button key={n} aria-pressed={filter===n} onClick={()=>go(+n)}>{[<Inbox key='all'/>,<FolderCheck key='fresh'/>,<Clock3 key='progress'/>,<CalendarDays key='measure'/>,<Check key='complete'/>,<ArchiveX key='archive'/>][+n+1]}{title}<span>{leads.filter(l=>n===-1||l.status===n).length}</span></button>)}
 <button className="reset" onClick={()=>prompt(true)}><RotateCcw/>Сбросить демо</button></aside>
 <main><div className="between"><h3>Заявки</h3><button className="primary" onClick={()=>{if(useStore.getState().done)resetChat();chat()}}>Новая заявка <ArrowUpRight/></button></div>
 <small>Демо · Данные доступны только в этой вкладке</small>
 <div className="searchbar"><Search/><input type="search" aria-label="Поиск по заявкам" value={q} onChange={e=>search(e.target.value)} placeholder="Поиск по заявкам"/><select aria-label="Фильтр статусов" value={filter} onChange={e=>go(+e.target.value)}><option value={-1}>Все статусы</option>{states.map((v,i)=><option key={v} value={i}>{v}</option>)}</select></div>
 <div className="table"><div className="thead"><span>Клиент</span><span>Планировка</span><span>Расчёт</span><span>Статус</span><span>Замер</span></div>
 {rows.map(l=><button key={l.id} className="tr" onClick={()=>set({selected:l.id})}><span>{l.b.name}<small>{stamp(l.time)}</small></span><span>{layouts[l.b.layout!]}<small>{l.b.dims?.map(x=>x.toLocaleString('ru-RU')).join(' × ')} м</small></span><b>{money(l.amount)}</b><span className={'status st'+l.status}>{states[l.status]}</span><span>{l.b.date??'Без замера'}</span></button>)}
 {!rows.length&&<div className="empty"><Inbox/><h4>{leads.length?'Совпадений нет':'Здесь появятся заявки'}</h4>{!leads.length&&<p>Выберите отделку и подтвердите расчёт в чате. Здесь можно будет открыть смету, переписку и дату замера.</p>}{leads.length?<button className="under" onClick={()=>{go(-1);search('')}}>Очистить фильтры</button>:<button className="under" onClick={()=>chat()}>Пройти путь клиента <ArrowUpRight/></button>}</div>}</div></main>
 {item&&<><button className="veil" aria-label="Закрыть заявку" onClick={()=>set({selected:undefined})}/><Sheet item={item} back={()=>set({selected:undefined})}/></>}
 {ask&&<><button className="veil" aria-label="Отмена" onClick={()=>prompt(false)}/><div className="ask"><h3>Сбросить демо?</h3><p>Диалог, заявки и комментарии этой вкладки будут удалены. Сохранённая на устройстве отделка останется.</p><div className="between"><button onClick={()=>prompt(false)}>Отмена</button><button className="primary" onClick={()=>{resetDemo();prompt(false);search('');go(-1)}}>Сбросить</button></div></div></>}
 </section>
}
