import {type Brief,type Finish,fronts,tops,handles,layouts,styles,rate,script,dimensionCount,estimate,money,finishText} from './business'
import {set,get,stage,submit} from './store'
export function answer(text:string,change:Brief={},finish:Partial<Finish>={},reply=''){
 const {b,c,messages}=get(),next={...b,...change},config={...c,...finish}
 const step=stage(next)
 let intro=reply
 if(step==='front'&&!intro){
 const low=next.budget!<estimate(next,config)
 intro=low?script.recommendLow:next.style===styles[3]?script.recommendLoft:script.recommendLight
 }
 if(step==='estimate'&&!intro)intro='Предварительно '+money(estimate(next,config))+'. '+(estimate(next,config)>next.budget!?'Выше бюджета на '+money(estimate(next,config)-next.budget!)+'.':'Укладываемся в бюджет.')
 set({b:next,c:config,messages:[...messages,{me:true,text},{text:[intro,(!reply||step!==stage(b))?script[step]:''].filter(Boolean).join(' ')}]})
}
export function parse(text:string){
 text=text.trim().slice(0,450)
 if(!text)return
 const {b,c}=get(),step=stage(b),q=text.toLowerCase().replace(/ё/g,'е')
 const respond=(s:string)=>answer(text,{},{},s)
 if(/^(привет|здравств|добрый)/.test(q)&&q.length<23)return respond(script.hello)
 if(/как(ой|ая|ие|ую)|сколько|подскажи|что |чем |\?|расскажи|цена|стоимость/.test(q)){
 if(/стоит|цен|стоим|сколько/.test(q))return respond(b.dims?'По текущему выбору получится '+money(estimate(b,c))+'. '+finishText(c)+'.':'Базовая ставка '+money(rate.base)+' за метр плюс отделка и опции. Для сметы нужны планировка и длина стен.')
 if(/материал|фасад|дуб|орех|мрамор|столешниц|бетон/.test(q)){
 const found=[...fronts,...tops].find(s=>s.name.toLowerCase().split(' ').some(w=>q.includes(w)))
 return respond(found?found.name+'. '+found.desc:script.materialHelp)
 }
 if(/ручк/.test(q))return respond(handles.map(h=>h.name+' • '+money(h.price)).join('. '))
 if(/подсвет/.test(q))return respond('Подсветка рабочей зоны добавляет '+money(rate.light)+'. Её можно отключить в 3D.')
 const found=script.answers.find(s=>s.pattern.test(q))
 if(found)return respond(found.text)
 }
 if(step==='contact'&&/^[а-яa-z -]{2,40}$/i.test(q)&&!/замер|кухн|цен|материал|стиль/.test(q))return answer(text,{name:text})
 const change:Brief={},finish:Partial<Finish>={}
 const l=[/прям|линейн/,/углов|г-образ/,/п[- ]?образ/,/остров/].findIndex(r=>r.test(q))
 if(l>=0&&l!==b.layout){change.layout=l;change.dims=undefined}
 const style=[/минимал/,/сканд/,/современ/,/лофт/].findIndex(r=>r.test(q))
 if(style>=0)change.style=styles[style]
 const cost=q.replace(/(\d)\s+(?=\d{3})/g,'$1').match(/(\d+(?:[.,]\d+)?)\s*(тыс|к\b|млн|миллион|₽|руб)|\b(\d{5,8})\b/)
 if(cost||step==='budget'&&/^\d{3,4}$/.test(q)){
 const raw=Number((cost?.[1]??cost?.[3]??q).replace(',','.'))
 const n=Math.round(raw*(/млн|миллион/.test(cost?.[2]??'')?1e6:raw<10000?1000:1))
 if(n>0&&n<=100000000)change.budget=n
 }
 const length=dimensionCount(change.layout??b.layout)
 const numbers=(q.replace(cost?.[0]??'','').match(/\d+(?:[.,]\d+)?/g)??[]).map(x=>+x.replace(',','.')).map(x=>x>1000?x/1000:x>60?x/100:x)
 if((step==='dims'||l>=0||/метр|размер/.test(q))&&numbers.length===length&&numbers.every(x=>x>=.6&&x<=15))change.dims=numbers
 const f=[/дуб/,/орех/,/бел(ые|ый фасад)|молоч/,/графит/].findIndex(r=>r.test(q))
 if(f>=0){finish.front=f;change.chosen=true}
 const t=[/кремов/,/мрамор/,/бетон/].findIndex(r=>r.test(q))
 if(t>=0)finish.top=t
 if(/без подсвет|выключи подсвет/.test(q))finish.light=false
 if(/с подсвет|включи подсвет/.test(q))finish.light=true
 if(/латун/.test(q))finish.handle=2
 if(/без руч/.test(q))finish.handle=0
 if(/черн.*скоб/.test(q))finish.handle=1
 if((step==='estimate'&&/замер|^да$|^нет$|консультац/.test(q))||/хочу замер|записаться на замер|без замера/.test(q)){change.measure=!/без замер|нет|не нужен|только консультац/.test(q)}
 if(step==='confirm'&&/^(созда(й|ть)|подтверждаю|да)/.test(q))return submit()
 if(Object.keys(change).length||Object.keys(finish).length)return answer(text,change,finish)
 const found=script.answers.find(s=>s.pattern.test(q))
 if(found)return respond(found.text)
 
 if(step==='style'&&!q.includes('?')&&q.length<50&&!/хочу|важно|нуж|пожелан/.test(q))return answer(text,{style:text})
 if(step==='dims'&&numbers.length)return respond('Нужно значений: '+length+'. Допустимая длина каждой стены от 0,6 до 15 м.')
 if(/хочу|нуж|важно|учти|предпоч|место|пожелан/.test(q))return answer(text,{notes:[...(b.notes??[]),text]}, {},script.recorded)
 respond(script.fallback)
}
