import {create} from 'zustand'
import {persist,createJSONStorage} from 'zustand/middleware'
import {type Brief,type Finish, initial,script,estimate,finishText,layouts,brand} from './business'
export type Line={me?:boolean;text:string}
export type Lead={id:string;time:number;b:Brief;c:Finish;amount:number;messages:Line[];status:number;comments:string[];summary:string}
type Data={c:Finish;b:Brief;messages:Line[];leads:Lead[];done?:string}
type UI={panel:'3d'|'chat'|'desk'|'menu'|'project'|'gallery'|null;project:number;from3d:boolean;selected?:string}
const fresh=():Pick<Data,'b'|'messages'|'done'>=>({b:{},messages:[{text:script.welcome}],done:undefined})
export const useStore=create<Data&UI>()(persist(():Data&UI=>({...fresh(),c:initial,leads:[],panel:null,project:0,from3d:false}),{name:'forma-demo-v1',storage:createJSONStorage(()=>sessionStorage),skipHydration:true,partialize:({c,b,leads,messages,done})=>({c,b,leads,messages,done})}))
export const set=useStore.setState
export const get=useStore.getState
export function adjust(changes:Partial<Finish>){set({c:{...get().c,...changes}})}
export const close=()=>set({panel:null,from3d:false})
export function chat(transfer=false,layout?:number){
 const s=get()
 if(!transfer){set({panel:'chat',from3d:false});return}
 const {b,messages}=s.done?fresh():s
 const next={...b,chosen:true}
 if(layout!=null&&layout!==b.layout){next.layout=layout;next.dims=undefined}
 set({panel:'chat',from3d:s.panel==='3d',done:undefined,b:next,messages:[...messages.slice(messages.length===1?1:0),{me:true,text:'Мой выбор: '+finishText(s.c)},{text:script.transfer+script[stage(next)]}]})
}
export function book(){
 const {b,messages}=get().done?fresh():get()
 set({panel:'chat',from3d:false,done:undefined,b:{...b,measure:true,date:undefined},messages:[
  ...messages.slice(messages.length===1?1:0),{me:true,text:'Хочу записаться на замер'},{text:script.booking}
 ]})
}
export function stage(b:Brief){
 if(b.measure&&!b.date)return 'date'
 if(b.layout==null)return 'layout'
 if(!b.dims)return 'dims'
 if(!b.style)return 'style'
 if(!b.budget)return 'budget'
 if(!b.chosen)return 'front'
 if(b.measure===undefined)return 'estimate'
 if(!b.name)return 'contact'
 return 'confirm'
}
export function submit(){
 const {b,c,messages,leads,done}=get()
 if(done||stage(b)!=='confirm')return
 const id=Date.now().toString(36).toUpperCase()
 const amount=estimate(b,c)
 const summary=(b.layout===3?'Кухня с островом':layouts[b.layout!]+' кухня')+', '+b.dims!.map(x=>x.toLocaleString('ru-RU')).join(' × ')+' м. Стиль: '+b.style+'. '+finishText(c)+'. '+(amount>b.budget!?'Расчёт превышает бюджет. ':'Расчёт в пределах бюджета. ')+(b.measure?'Замер: '+b.date+'.':'Нужна только консультация.')+' '+(b.notes??[]).join(' ')
 const history=[...messages,{me:true,text:'Создать тестовую заявку • '+brand.contact},{text:script.done}]
 set({done:id,messages:history,leads:[{id,b,c,messages:history,status:0,time:Date.now(),comments:[],amount,summary},...leads]})
}
export function resetChat(){set(fresh())}
export function resetDemo(){set({...fresh(),leads:[],c:initial,selected:undefined})}


