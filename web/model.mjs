export const themes=['AI engineering','Family','Home','Strength','Persian music','Friendship']
export const chapters=[
 ['Out in the world','Someone I’ve never met opens the AI app I built. They finish the task on their first try. I close my laptop while there’s still light outside.',[
 ['Interview one person about a frustrating task',30,'Write one question to ask'],
 ['Build the smallest working flow with sample data',120,'Sketch the input and result'],
 ['Watch someone try it without my help and note where they pause',30,'Invite one tester']]],
 ['Tea for three','I can hear my parents talking in the kitchen. I pour three glasses of tea and tear off a piece of warm bread. We have the whole morning.',[
 ['Choose a morning when all three of us are free',10,'Suggest two mornings'],
 ['Pick up bread, cheese and everyone’s favourite jam',25,'Make a short shopping list'],
 ['Put my phone away and have a long breakfast together',60,'Set out three tea glasses']]],
 ['Keys to my own home','I’ve bought my own home. The key sticks a little. I turn it again and the door swings open. The rooms still echo. I already know where my reading chair will go.',[
 ['Write down three things I need in a home',15,'Describe my favourite kind of room'],
 ['Compare two neighbourhoods on a walk',60,'Mark one street on a map'],
 ['Visit a place and write down what felt right',60,'Choose an open house to visit']]],
 ['Strong in my stride','The lake turns gold before I get to the bend. My legs feel steady. I leave my watch alone and take the long way home.',[
 ['Pick a comfortable lakeside route and walk it',20,'Mark a turning point'],
 ['Make time for a strength session I enjoy',25,'Set out my training clothes'],
 ['Revisit the route and notice how the walk feels',30,'Choose a morning for the walk']]],
 ['A poem finds its voice','A Persian verse I’ve carried for years comes through my headphones as a song. I play it twice. The second time, I sing along.',[
 ['Read an original Persian verse aloud and mark the pauses',15,'Choose a verse from my notebook'],
 ['Record two different ways of singing one line',25,'Open a voice memo and hum the opening'],
 ['Finish a rough recording and listen with headphones',60,'Choose the take I want to keep']]],
 ['Stay a little longer','We’ve finished dinner, but nobody gets up. Someone passes the last peach across the table. We make plans for next week before we say goodnight.',[
 ['Pick a date and invite a few friends for supper',15,'Write a guest list'],
 ['Plan one shared dish and ask about food preferences',20,'Choose one simple recipe'],
 ['Set the table and host a slow dinner',120,'Count plates and chairs']]]
]
export const seed=chapters.map(([title,scene,rows])=>({title,scene,steps:rows.map(([action,minutes,starter])=>({action,minutes,starter}))}))
export function valid(g){
 const str=(x,n)=>typeof x==='string'&&x.trim().length>=3&&x.length<=n
 return !!g&&str(g.title,38)&&str(g.scene,180)&&Array.isArray(g.steps)&&g.steps.length===3&&new Set(g.steps.map(s=>s?.action)).size===3&&g.steps.every(s=>str(s?.action,110)&&str(s.starter,80)&&s.action!==s.starter&&Number.isInteger(s.minutes)&&s.minutes>=10&&s.minutes<=240)
}
export function fresh(){return {week:1,items:seed.map(g=>({g,index:0,small:false,done:false,prepared:false}))}}
export function safe(b){
 return Number.isSafeInteger(b?.week)&&b.week>0&&Array.isArray(b.items)&&b.items.length===seed.length&&b.items.every(i=>valid(i?.g)&&[0,1,2,3].includes(i.index)&&[i.done,i.small,i.prepared].every(x=>typeof x==='boolean')&&!(i.small&&i.prepared)&&!(i.index===3&&(i.small||i.done||i.prepared)))
}
export function advance(b){
 return {week:b.week+1,items:b.items.map(i=>{
 if(i.index===3)return i
 if(i.done&&!i.small)return {...i,index:i.index+1,done:false,prepared:false}
 if(i.done)return {...i,small:false,prepared:true,done:false}
 return {...i,small:!i.prepared}
 })}
}
