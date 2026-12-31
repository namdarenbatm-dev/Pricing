const faParts=new Intl.DateTimeFormat('en-US-u-ca-persian',{day:'numeric',month:'numeric',year:'numeric',timeZone:'UTC'})
const splitFa=ms=>Object.fromEntries(faParts.formatToParts(ms).filter(x=>x.type!=='literal').map(x=>[x.type,+x.value]))
const months='فروردین اردیبهشت خرداد تیر مرداد شهریور مهر آبان آذر دی بهمن اسفند'.split(' ')
const yearCache=new Map()
function spring(y){
if(!yearCache.has(y)){
let ms=Date.UTC(y+621,2,18)
while(splitFa(ms).year<y)ms+=86400000
yearCache.set(y,ms)}
return yearCache.get(y)}
function calendar(y,m,d){
let length=m<=6?31:m<=11?30:(spring(y+1)-spring(y))/86400000-336
d=Math.min(d,length)
const options=(id,start,len,v,fmt)=>document.getElementById(id).innerHTML=Array.from({length:len},(_,i)=>'<option value="'+(i+start)+'" '+(i+start===v?'selected':'')+'>'+fmt(i+start)+'</option>').join('')
options('jy',y-10,21,y,f);options('jm',1,12,m,i=>months[i-1]);options('jd',1,length,d,f)
document.getElementById('start').value=new Date(spring(y)+((m-1)*30+Math.min(m-1,6)+d-1)*86400000).toISOString().slice(0,10)
}
function syncCalendar(){let x=splitFa(document.getElementById('start').valueAsNumber);calendar(x.year,x.month,x.day)}
