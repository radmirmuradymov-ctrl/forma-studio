import {ArrowUpRight,X,UserRound,PanelsTopLeft} from 'lucide-react'
import {brand,projects,fronts,tops,handles,type Finish,type Brief,layouts,money,estimate,rate} from '../lib/business'
import {close,set} from '../lib/store'
export function Logo(){return <button className="logo" onClick={()=>{close();window.scrollTo({top:0})}} aria-label="На главную">{brand.name}</button>}
export function Switch({desk=false}:{desk?:boolean}){return <div className="switch"><button aria-pressed={!desk} onClick={close}><UserRound/>Клиент</button><button aria-pressed={desk} onClick={()=>set({panel:'desk',selected:undefined})}><PanelsTopLeft/>Менеджер</button></div>}
export function Exit({onClick=close}:{onClick?:()=>void}){return <button className="circle" onClick={onClick} aria-label="Закрыть"><X/></button>}
export function Build(){return <button className="action" onClick={()=>set({panel:'3d'})}>Создать свою кухню <ArrowUpRight/></button>}
export function Details({b,c,amount=estimate(b,c)}:{b:Brief;c:Finish;amount?:number}){
 const p=projects.find(x=>x.layout===b.layout&&x.front===c.front)??projects.find(x=>x.layout===b.layout)??projects[0]
 return <div className="details"><img src={p.img} alt={p.name}/><small>Пример планировки · {p.name}</small><dl>
 {Object.entries({'Планировка':layouts[b.layout!],'Размеры':b.dims?.map(x=>x.toLocaleString('ru-RU')).join(' × ')+' м','Стиль':b.style,'Бюджет':money(b.budget!),'Фасады':fronts[c.front].name,'Столешница':tops[c.top].name,'Ручки':handles[c.handle].name,'Подсветка':c.light?'Есть':'Нет','Замер':b.date??(b.measure===false?'Без замера':undefined)}).map(([k,v])=>v&&<div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
 </dl><div className="between"><span>Демо-расчёт</span><b>{money(amount)}</b></div>
 <details><summary>Из чего складывается цена</summary><p>{b.dims?.reduce((a,d)=>a+d,0).toLocaleString('ru-RU',{maximumFractionDigits:2})} м × {money(rate.base+fronts[c.front].price+tops[c.top].price)} за метр с отделкой. Доплата за планировку {money(rate.extra[b.layout!])}, ручки {money(handles[c.handle].price)}, свет {money(c.light?rate.light:0)}. Без техники, сантехники, доставки и монтажа.</p></details></div>
}
