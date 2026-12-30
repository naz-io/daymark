export const themes=['Adventure','Craft','Connection']
function goal(title,scene,rows){
 return {title,scene,steps:rows.map(([action,minutes,starter])=>({action,minutes,starter}))}
}
export const seed=[
 goal('A sunrise hike','I reach the ridge with a friend just as the first light touches the peaks.',[
 ['Compare two local sunrise trails and choose one',20,'Bookmark one nearby trail'],
 ['Agree on a date, gear and a backup route with a friend',30,'Text a friend two possible dates'],
 ['Walk the chosen route together at sunrise if conditions are safe',120,'Check trail conditions and sunrise time']]),
 goal('Clay to table','I pour water from a blue pitcher I shaped and glazed with my own hands.',[
 ['Find a beginner pottery studio and book a class',15,'Save one studio timetable'],
 ['Hand-build a small pitcher with a studio instructor',90,'Sketch the handle and spout'],
 ['Glaze the pitcher and arrange firing and pickup',60,'Choose a blue glaze sample']]),
 goal('The long table','Six friends pass bowls across a garden table as the string lights flicker on.',[
 ['Pick a garden supper date and invite six friends',15,'Write a guest list'],
 ['Plan a shared menu around everyone’s food needs',30,'Ask guests about food restrictions'],
 ['Set the garden table and host the potluck',150,'Count plates and chairs']])
]
export function valid(g){
 const str=(x,n)=>typeof x==='string'&&x.trim().length>=3&&x.length<=n
 return !!g&&str(g.title,38)&&str(g.scene,180)&&Array.isArray(g.steps)&&g.steps.length===3&&new Set(g.steps.map(s=>s?.action)).size===3&&g.steps.every(s=>str(s?.action,110)&&str(s.starter,80)&&s.action!==s.starter&&Number.isInteger(s.minutes)&&s.minutes>=10&&s.minutes<=240)
}
export function fresh(){return {week:1,items:seed.map(g=>({g,index:0,small:false,done:false,prepared:false}))}}
export function safe(b){
 return Number.isSafeInteger(b?.week)&&b.week>0&&Array.isArray(b.items)&&b.items.length===3&&b.items.every(i=>valid(i?.g)&&[0,1,2,3].includes(i.index)&&[i.done,i.small,i.prepared].every(x=>typeof x==='boolean')&&!(i.small&&i.prepared)&&!(i.index===3&&(i.small||i.done||i.prepared)))
}
export function advance(b){
 return {week:b.week+1,items:b.items.map(i=>{
 if(i.index===3)return i
 if(i.done&&!i.small)return {...i,index:i.index+1,done:false,prepared:false}
 if(i.done)return {...i,small:false,prepared:true,done:false}
 return {...i,small:!i.prepared}
 })}
}
