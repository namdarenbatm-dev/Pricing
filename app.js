'use strict'
const $=id=>document.getElementById(id),f=x=>x.toLocaleString('fa-IR',{maximumFractionDigits:2}),digits=s=>s.trim().replace(/[۰-۹٠-٩]/g,x=>x.charCodeAt(0)%16).replace(/٫/g,'.').replace(/[٬,]/g,''),num=s=>/^\d+(\.\d+)?$/.test(digits(s))?Number(digits(s)):NaN,val=k=>num($(k).value),set=(id,t)=>$(id).textContent=t
const date=i=>new Intl.DateTimeFormat('fa-IR',{dateStyle:'medium',timeZone:'UTC'}).format(new Date($('start').valueAsNumber+i*86400000))
const ids=['agent','model','price','qty','dp','rate','start','cash','cap','shape','requested','end','nmax','early'],names=['فشار بالا','فشار متوسط','فشار کم'],tones=['#d04f42','#ec9b1d','#10a482']
let fixedDemand=false,pick=false;let rev=false,idx=1,sets,all,c,active,dirty=false,installEvent
const fresh=()=>defaults.map(days=>({days:[...days],locks:[]}))
function init(sample){
fixedDemand=false;pick=false;sets=fresh();rev=false;idx=sample?2:1;$('filter').value='all'
const values=['',sample?'Nexgo G25':'',sample?'۲۰٬۰۰۰٬۰۰۰':'',sample?'۱۰':'','۲۰','۳۶',new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Tehran'}).format(new Date()),sample?'۴۰٬۰۰۰٬۰۰۰':'',sample?'۴۵٬۰۰۰٬۰۰۰':'','even',sample?'۱۰':'','۶۰','4','۱']
ids.forEach((k,i)=>$(k).value=values[i]);render()
}
function data(){
let p=val('price'),q=val('qty'),dp=val('dp'),r=val('rate'),limits=rev||fixedDemand,cash=limits&&$('cash').value.trim()?val('cash'):Infinity,cap=$('cap').value.trim()?val('cap'):Infinity
check($('model').value.trim()&&p>=1&&Number.isSafeInteger(p)&&(rev||q>0&&Number.isSafeInteger(q)),'نام کالا، قیمت و تعداد صحیح و مثبت را وارد کنید.')
check(limits||dp>=10&&dp<=50,'پیش‌پرداخت باید بین ۱۰ و ۵۰ درصد باشد.')
check(r>=0&&r<=1000&&Number.isFinite($('start').valueAsNumber),'نرخ سالانه و تاریخ شروع را بررسی کنید.')
const requested=limits&&$('requested').value.trim()?val('requested'):Infinity,end=val('end'),early=val('early'),nmax=val('nmax')
if(limits){
check(Number.isSafeInteger(requested)&&requested>0&&requested*p<=1e14,'تعداد درخواستی را به صورت عدد صحیح مثبت وارد کنید. ارزش نقدی سفارش حداکثر ۱۰۰ هزار میلیارد تومان است.')
check(Number.isSafeInteger(cash)&&cash>=0,'توان پیش‌پرداخت را به تومان وارد کنید.')
schedules(end,early,nmax)
}
check(cap===Infinity||Number.isSafeInteger(cap)&&cap>0,'سقف هر چک باید مبلغ صحیح و مثبت باشد.')
return {p,q,dp,r,cash,cap,requested,end,early,nmax,limits,reverse:rev}}
function render(){
syncCalendar();dirty=false;active=null;$('paper').replaceChildren();set('note','');set('editError','');$('qtyBox').hidden=rev;$('dpControls').hidden=$('less').hidden=rev||fixedDemand;$('cashBox').hidden=!rev&&!fixedDemand;$('generate').hidden=!rev;$('cap').placeholder='اختیاری'
$('capacity').classList.toggle('active',rev);$('order').classList.toggle('active',!rev)
$('slider').value=val('dp')||10;set('startFa',$('start').value?date(0):'');set('preHint','')
$('pdf').disabled=$('print').disabled=$('save').disabled=true
try{c=data();if(rev&&pick){sets=schedules(c.end,c.early,c.nmax).map(days=>({days,locks:[]}));$('filter').value='all'}$('warning').hidden=true;$('board').hidden=false}catch(e){$('warning').hidden=false;set('warning',e.message);$('board').hidden=true;return}
all=sets.map(s=>{try{return solve(c,s.days,s.locks,$('shape').value)}catch(e){return {error:e.message}}})
let best=all.map((a,i)=>({...a,i})).filter(a=>a.fits).sort((a,b)=>b.q-a.q||a.unit-b.unit||a.peak-b.peak)[0]
if(rev&&pick&&best)idx=best.i;pick=false;
if($('filter').value!=='all')idx=+$('filter').value
$('plans').innerHTML=all.map((a,i)=>{
let days=sets[i].days,custom=days.join()!=(c.limits?schedules(c.end,c.early,c.nmax)[i]:defaults[i]).join()||sets[i].locks.some(x=>x!=null)
if($('filter').value!=='all'&&i!==idx)return ''
return '<button class="plan '+(i===idx?'selected':'')+'" style="--tone:'+tones[i]+'" data-id="'+i+'"><div class="line"><b>'+names[i]+'</b><em>'+f(days.at(-1))+' روزه</em></div><small>'+f(days.length)+' چک'+(custom?' · ویرایشی':'')+'</small>'+(a.error?'<small class="bad">'+a.error+'</small>':'<strong>'+(rev?f(a.q)+' دستگاه':f(a.unit))+'</strong><small>'+(rev?'قیمت واحد '+f(a.unit):'هر دستگاه · '+f(a.q)+' عدد')+'</small><footer>'+(c.limits?'<span>کل '+f(a.total)+'</span><span>نقدی '+f(a.pre)+' ('+f(a.dp)+'٪)</span><span>'+(a.q===c.requested?'سفارش کامل':f(a.q)+' از '+f(c.requested)+' دستگاه')+'</span>':'')+'بیشترین چک<br>'+f(a.peak)+'</footer>'+(!a.fits?'<span class="bad">بیش از سقف</span>':''))+'</button>'}).join('')
$('suggest').innerHTML=best?'<span>پیشنهاد با '+(rev?'بیشترین تعداد و سپس کمترین قیمت':'کمترین قیمت در محدوده مجاز')+' بین سه بسته · '+names[best.i]+'، '+f(best.q)+' دستگاه</span><button data-best="'+best.i+'">'+(idx===best.i?'انتخاب شده':'انتخاب پیشنهاد')+'</button>':'هیچ بسته‌ای با محدودیت‌های فعلی سازگار نیست. تعداد، سقف چک یا پیش‌پرداخت را تغییر دهید.'
active=all[idx];let a=active
$('balance').hidden=!!a.error||!c.limits
if(!$('balance').hidden){
let left=c.requested-a.q
$('balance').innerHTML='<div class="line"><b>پوشش سفارش کارگزار</b><b>'+f(a.q)+' از '+f(c.requested)+' دستگاه</b></div><progress max="'+c.requested+'" value="'+a.q+'"></progress><div class="line"><span>پیش‌پرداخت '+f(a.pre)+' تومان ('+f(a.dp)+'٪)</span><b>'+(left===0?'سفارش کامل':left>0?f(left)+' دستگاه کمتر': 'بیش از درخواست')+'</b></div>'+(a.reason?'<small class="bad">'+a.reason+'</small>':'')+(c.cash>a.pre?'<p class="hint">مازاد توان پیش‌پرداخت نسبت به سقف ۵۰٪ این بسته '+f(c.cash-a.pre)+' تومان است.</p>':'')
}
document.querySelector('.hero').hidden=!!a.error
$('save').disabled=!!a.error;$('pdf').disabled=$('print').disabled=!a.fits
$('manual').hidden=!rev||!!a.error;$('more').disabled=rev
$('chart').hidden=!!a.error;if(!a.error){
drawChart(a);
set('unit',f(a.unit));set('delta',f(a.unit-c.p)+' تومان بیشتر از نقدی · '+f(a.q)+' دستگاه');set('pct',f(a.dp)+'٪');set('preHint',f(a.pre)+' تومان')
$('donut').style.background='conic-gradient(#56e0ce '+a.dp+'%,#ffffff32 0)'
$('stats').innerHTML=['پیش‌پرداخت','هزینه اعتبار','جمع قرارداد'].map((l,i)=>'<div><small>'+l+'</small><b>'+f([a.pre,a.cost,a.total][i])+'</b></div>').join('')
}
edit(sets[idx].days,a.rows||[],sets[idx].locks)
if(a.error||!a.fits)set('editError',a.error||'تعداد درخواستی، پیش‌پرداخت یا سقف چک رعایت نشده است. تا اصلاح شرایط، چاپ غیرفعال است.')
}
function edit(days,rows,locks){
$('count').value=days.length;$('first').value=f(days[0]);$('first').disabled=days.length===1;$('last').value=f(days.at(-1))
$('editor').innerHTML=days.map((day,i)=>{
let row=rows[i],fixed=!rev&&locks[i]!=null
return '<div class="entry"><span>چک '+f(i+1)+'</span><label>سررسید شمسی<select class="day">'+Array.from({length:60},(_,j)=>'<option value="'+(j+1)+'" '+(j+1===day?'selected':'')+'>'+date(j+1)+' · روز '+f(j+1)+'</option>').join('')+'</select></label><label>مبلغ چک<input inputmode="numeric" class="amount" value="'+(fixed?f(locks[i]):row?f(row.amount):'')+'" '+(rev?'readonly':'')+'><i style="width:'+(row?100*row.amount/active.peak:0)+'%"></i></label><button class="lock '+(fixed?'locked':'')+'" '+(rev?'disabled':'')+'>'+(fixed?'ثابت':'آزاد')+'</button></div>'}).join('')
set('how',rev?'تعداد پیشنهادی از درخواست کارگزار بیشتر نمی‌شود. برای تعیین مبلغ دلخواه ابتدا تعداد پیشنهادی را ثابت کنید.':'تغییر مبلغ، آن چک را ثابت می‌کند. برای محاسبه مجدد روی «ثابت» بزنید تا آزاد شود. سررسید هر چک جداگانه قابل انتخاب است.')
}
const entries=()=>[...document.querySelectorAll('.entry')]
function draft(){let e=entries();return {days:e.map(x=>+x.querySelector('select').value),locks:e.map(x=>x.querySelector('button').classList.contains('locked')?num(x.querySelector('input').value):null)}}
function change(){dirty=true;$('save').disabled=$('pdf').disabled=$('print').disabled=true;set('editError','برای به‌روزرسانی قیمت، تغییرات را اعمال کنید.')}
function update(s){
try{let a=solve(c,s.days,s.locks,$('shape').value);sets[idx]=s;render();return a}catch(e){set('editError',e.message);return null}}
function spread(){
let n=+$('count').value,t=val('last'),d=n===1?t:val('first'),old=draft()
if(!(Number.isInteger(t)&&Number.isInteger(d)&&d>=1&&t<=60&&t-d>=n-1))return set('editError','اولین و آخرین سررسید باید در محدوده ۱ تا ۶۰ و با فاصله کافی باشند.')
if(old.locks.slice(n).some(x=>x!=null))return set('editError','ابتدا مبلغ چک‌هایی را که حذف می‌شوند آزاد کنید.')
update({days:Array.from({length:n},(_,i)=>n===1?t:Math.round(d+i*(t-d)/(n-1))),locks:old.locks.slice(0,n)})}
function format(el){
if(!/^\d+$/.test(digits(el.value))||!Number.isSafeInteger(num(el.value)))return
let tail=digits(el.value.slice(el.selectionStart)).length;el.value=f(num(el.value));let k=el.value.length;while(tail&&k)if(digits(el.value[--k]))tail--;el.setSelectionRange(k,k)}
$('editor').oninput=e=>{if(e.target.matches('input')){format(e.target);let b=e.target.closest('.entry').querySelector('button');b.classList.add('locked');b.textContent='ثابت'}change()}
$('editor').onclick=e=>{if(e.target.matches('button')){e.target.textContent=e.target.classList.toggle('locked')?'ثابت':'آزاد';change()}}
$('apply').onclick=()=>{let s=draft();if(s.days.length!==+$('count').value||val('last')!==sets[idx].days.at(-1)||s.days.length>1&&val('first')!==sets[idx].days[0])spread();else update(s)}
$('count').onchange=()=>{$('first').disabled=$('count').value==='1';if(!$('first').disabled&&val('first')>=val('last'))$('first').value=Math.max(1,Math.floor(val('last')/+$('count').value));change()}
$('first').oninput=$('last').oninput=change;$('spread').onclick=spread;$('cancel').onclick=render;$('reset').onclick=()=>{sets[idx]=c.limits?{days:schedules(c.end,c.early,c.nmax)[idx],locks:[]}:fresh()[idx];render()}
$('fields').oninput=e=>{let k=e.target.id;if(['jy','jm','jd'].includes(k))calendar(val('jy'),val('jm'),val('jd'));if(k==='slider')$('dp').value=f(+e.target.value);if(['price','qty','cash','cap','requested'].includes(k))format(e.target);if(rev&&['end','early','nmax'].includes(k))pick=true;render()}
function choose(i){idx=i;$('filter').value='all';render()}
$('plans').onclick=e=>{let b=e.target.closest('button');if(b)choose(+b.dataset.id)}
$('suggest').onclick=e=>{if(e.target.dataset.best)choose(+e.target.dataset.best)}
$('filter').onchange=render
$('capacity').onclick=()=>{if(!rev){if(sets.some(s=>s.locks.some(x=>x!=null))&&!confirm('برای محاسبه تعداد جدید، مبالغ ثابت آزاد شوند؟'))return;sets.forEach(s=>s.locks=[]);fixedDemand=false;rev=true;pick=true;render()}}
$('generate').onclick=()=>{pick=true;render();($( 'board').hidden?$('warning'):$('plans')).scrollIntoView({behavior:'smooth',block:'start'})}
$('order').onclick=$('manual').onclick=e=>{fixedDemand=e.currentTarget.id==='manual';if(!fixedDemand&&active?.dp)$('dp').value=f(active.dp);if(rev&&active?.q)$('qty').value=f(active.q);rev=false;render()}
$('example').onclick=()=>init(true);$('clear').onclick=()=>init(false)
function say(t){set('note',t)}
$('less').onclick=()=>{$('dp').value=f(Math.max(10,c.dp-5));render();say('پیش‌پرداخت '+f(val('dp'))+'٪ است. حداقل مجاز ۱۰٪ است.')}
$('breath').onclick=()=>{let s=sets[idx],n=s.days.length,days=s.days.map((d,i)=>d+(n===1?5:Math.round(5*(n-1-i)/(n-1))))
if(days.at(-1)>60||days.some((x,i)=>i&&x<=days[i-1]))return say('برای افزودن ۵ روز، فاصله کافی وجود ندارد.')
if(update({...s,days}))say('اولین سررسید ۵ روز عقب رفت.')}
$('lighter').onclick=()=>{
let s=sets[idx],n=s.days.length,t=s.days.at(-1)
if(s.locks.some(x=>x!=null))return say('برای بازتوزیع مبالغ، چک‌های ثابت را آزاد کنید.')
if(n>=4||t<=n)return say('امکان افزودن چک نیست. پیش‌پرداخت را بیشتر یا تعداد دستگاه را کمتر کنید.')
let days=Array.from({length:n+1},(_,i)=>Math.round(t*(i+1)/(n+1)))
if(update({days,locks:[]}))say('یک چک به برنامه اضافه شد. بیشترین مبلغ را دوباره بررسی کنید.')}
$('cheaper').onclick=()=>{let a=all.map((x,i)=>({...x,i})).filter(x=>x.fits&&x.q===active.q&&x.unit<active.unit).sort((x,y)=>x.unit-y.unit)[0];if(a){choose(a.i);say('بسته ارزان‌تر برای همین تعداد انتخاب شد.')}else say('گزینه ارزان‌تری برای همین تعداد در سه بسته موجود نیست.')}
$('more').onclick=()=>{if(!active.q)return;try{let a=compute({...c,q:c.q+1},sets[idx].days,sets[idx].locks,$('shape').value);if(!a.fits)return say('افزودن یک دستگاه از محدودیت‌های پرداخت عبور می‌کند.');$('qty').value=f(a.q);render();say('یک دستگاه به سفارش اضافه شد.')}catch(e){say(e.message)}}
function modal(t,msg){set('modalTitle',t);set('content',msg);$('modal').showModal()}
$('close').onclick=()=>$('modal').close()
let key='pricing.local.v1'
function saved(){return JSON.parse(localStorage.getItem(key)||'[]')}
$('save').onclick=()=>{try{let list=saved();list.unshift({demandVersion:1,values:ids.map(k=>$(k).value),rev,fixedDemand,sets,idx,total:active.total,q:active.q});localStorage.setItem(key,JSON.stringify(list));modal('پیشنهاد ذخیره شد','این پیشنهاد در همین مرورگر و دستگاه در «پیشنهادهای من» در دسترس است. پاک کردن داده‌های مرورگر، پیشنهادها را حذف می‌کند.')}catch{modal('ذخیره نشد','فضای ذخیره‌سازی مرورگر در دسترس نیست.')}}
$('history').onclick=()=>{let list;try{list=saved()}catch{return modal('خطا','امکان دسترسی به حافظه وجود ندارد.')}
modal('پیشنهادهای من',list.length?'':'هنوز پیشنهادی روی این دستگاه ذخیره نشده است.')
list.forEach((v,i)=>{let item=document.createElement('div');item.className='saved';item.textContent=[v.values[0],v.values[1],f(v.q)+' عدد',names[v.idx],f(v.total)+' تومان'].filter(Boolean).join(' · ')
let open=document.createElement('button'),remove=document.createElement('button');open.textContent='باز کردن';remove.textContent='حذف'
open.onclick=()=>{ids.forEach((k,j)=>$(k).value=v.values[j]??['','۶۰','4','۱'][j-10]);if(!v.demandVersion){$('requested').value=f(v.q);if(v.rev||v.fixedBudget)$('qty').value=f(v.q)}fixedDemand=!!v.fixedDemand;pick=false;rev=!!v.demandVersion&&v.rev;sets=v.sets;idx=v.idx;$('filter').value='all';$('modal').close();render()}
remove.onclick=()=>{if(confirm('این پیشنهاد از دستگاه حذف شود؟')){list.splice(i,1);localStorage.setItem(key,JSON.stringify(list));$('modal').close();$('history').click()}}
item.append(document.createElement('br'),open,remove);$('content').append(item)})}
$('print').onclick=()=>{if(dirty||!active?.fits)return
let a=active;$('paper').innerHTML='<div class="line"><img src="logo.png"><h1>پیشنهاد فروش اعتباری</h1></div><hr><h2 id="buyer"></h2><p id="goods"></p><p>میانگین قیمت اعتباری واحد '+f(a.unit)+' تومان</p><p>پیش‌پرداخت '+f(a.dp)+'٪ از ارزش نقدی سفارش · تسویه طی '+f(a.rows.at(-1).day)+' روز</p><table><thead><tr><th>پرداخت</th><th>سررسید</th><th>مبلغ به تومان</th></tr></thead><tbody>'+[{day:0,amount:a.pre},...a.rows].map((x,i)=>'<tr><td>'+(i?'چک '+f(i):'پیش‌پرداخت')+'</td><td>'+date(x.day)+'</td><td>'+f(x.amount)+'</td></tr>').join('')+'</tbody></table><h2>جمع پرداختی '+f(a.total)+' تومان</h2>'
set('buyer',$('agent').value);set('goods',$('model').value+' · '+f(a.q)+' دستگاه');window.print()}
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installEvent=e})
$('install').onclick=async()=>{if(installEvent){await installEvent.prompt();installEvent=null;return}modal('نصب Pricing','آیفون و آیپد\nدر Safari از منوی اشتراک‌گذاری، Add to Home Screen را انتخاب کنید.\n\nاندروید و رایانه\nدر منوی مرورگر گزینه Install app یا افزودن به صفحه اصلی را انتخاب کنید.\n\nبرای استفاده آفلاین ابتدا برنامه را یک بار با اینترنت باز کنید. دسترسی آفلاین به پشتیبانی مرورگر و میزبان بستگی دارد.')}
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{$('install').textContent='راهنمای نصب'})
init(true)

$('today').onclick=()=>{$('start').value=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Tehran'}).format(new Date());render()}
$('pdf').onclick=async()=>{
if(dirty||!active?.fits)return
try{
let a=active, buyer=$('agent').value.trim(),model=$('model').value,dp=a.dp,dates=[date(0),...a.rows.map(x=>date(x.day))]
await document.fonts.ready
let logo=document.querySelector('.brand img');await logo.decode()
let page=document.createElement('canvas')
makePage(page,logo,a,buyer,model,dp,dates)
let blob=new Blob([pdfBytes(page.toDataURL('image/jpeg',.96))],{type:'application/pdf'})
let link=document.createElement('a');link.download='Pricing-'+$('start').value+'.pdf';link.href=URL.createObjectURL(blob);document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(link.href),60000)
}catch(err){modal('دریافت فایل','از دکمه چاپ و گزینه ذخیره PDF استفاده کنید.')}}
