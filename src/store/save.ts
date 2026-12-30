import type {Item} from "@/lib/journey";
export type Collected=Item&{country:string;qty:number};
export type Memory={id:string;city:string;note:string;photo?:string;title?:string};
export type Save={ticket:boolean;bank:boolean;visited:string[];gifts:Collected[];meals:Collected[];memories:Memory[];lastPage:string;accepted:boolean;wish:string[];activities:string[]};
export const fresh=():Save=>({ticket:false,bank:false,visited:[],gifts:[],meals:[],memories:[],lastPage:"/",accepted:false,wish:[],activities:[]});
const key="aurora-express-2027-v1";
export function readSave():Save{try{const raw=localStorage.getItem(key);return raw?{...fresh(),...JSON.parse(raw)}:fresh()}catch{return fresh()}}
export function writeSave(s:Save){try{localStorage.setItem(key,JSON.stringify(s))}catch{const memories=s.memories.map(m=>({...m}));for(const m of memories){if(!m.photo)continue;delete m.photo;try{localStorage.setItem(key,JSON.stringify({...s,memories}));return}catch{}}}}
export function collect(list:Collected[],item:Item,country:string){const found=list.find(x=>x.name===item.name&&x.country===country);return found?list.map(x=>x===found?{...x,qty:x.qty+1}:x):[...list,{...item,country,qty:1}]}
