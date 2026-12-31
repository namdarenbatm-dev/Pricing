const defaults=[[15,30],[15,30,45],[24,36,48,60]]
function check(ok,msg){if(!ok)throw Error(msg)}
function weights(n,shape){return Array.from({length:n},(_,i)=>shape==='up'?i+1:shape==='down'?n-i:1)}
function compute(c,days,locks=[],shape='even'){
if(c.limits){
check(days.length<=c.nmax,'تعداد چک از سقف کارگزار بیشتر است.')
check(days[0]>=c.early&&days.at(-1)<=c.end,'سررسیدها خارج از بازه مورد نظر کارگزار هستند.')
}
const {p,q,dp,r,cap,cash}=c,b=p*q,pre=Math.round(b*dp/100),net=b-pre,n=days.length
check(Number.isSafeInteger(b)&&b>0&&b<=1e14&&net>=n,'مبلغ سفارش برای تقسیم بین چک‌ها معتبر نیست.')
check(days.every((d,i)=>Number.isInteger(d)&&d>(days[i-1]||0)&&d<=60),'تاریخ‌ها باید به ترتیب و در روزهای ۱ تا ۶۰ باشند.')
const factor=days.map(d=>1+r*d/36500),w=weights(n,shape)
let free=net,sum=0
for(let i=0;i<n;i++){
if(locks[i]!=null){check(Number.isSafeInteger(locks[i])&&locks[i]>0,'مبلغ چک ثابت را کامل کنید.');free-=locks[i]/factor[i]}
else sum+=w[i]
}
check(sum?free>0:Math.abs(free)<=n*.5,'ارزش نقدی چک‌ها با مانده اعتبار سازگار نیست. یک مبلغ را آزاد کنید.')
let left=free,wt=sum
let rows=days.map((day,i)=>{
let fixed=locks[i]!=null,principal=fixed?locks[i]/factor[i]:wt===w[i]?left:Math.floor(free*w[i]/sum)
if(!fixed){left-=principal;wt-=w[i]}
let amount=fixed?locks[i]:Math.round(principal*factor[i])
check(amount>0,'مبلغ باقی‌مانده برای چک‌ها کافی نیست.')
return {day,amount,fixed}
})
let peak=Math.max(...rows.map(x=>x.amount)),total=pre+rows.reduce((s,x)=>s+x.amount,0)
return {q,b,pre,net,rows,peak,total,cost:total-b,unit:Math.round(total/q),fits:peak<=cap&&pre<=cash&&total<=(c.budget??Infinity)}
}
function solve(c,days,locks,shape){
if(!c.reverse)return compute(c,days,locks,shape)
let hi=Math.min(Math.floor((c.budget??Infinity)/c.p),Math.floor(1e14/c.p),Math.floor((c.cash+.49999)*100/c.dp/c.p)),lo=1,answer=null
while(lo<=hi){let mid=Math.floor((hi+lo)/2),a=compute({...c,q:mid},days,[],shape)
if(a.fits){answer=a;lo=mid+1}else hi=mid-1}
if(!answer){
let one=compute({...c,q:1},days,[],shape)
check(one.total<=c.budget,'بودجه لازم برای یک دستگاه '+one.total.toLocaleString('fa-IR')+' تومان است.')
check(one.pre<=c.cash,'نقدینگی برای پیش‌پرداخت یک دستگاه کافی نیست.')
throw Error('سقف هر چک برای یک دستگاه کافی نیست.')
}
return answer
}
function schedules(maxDays,earliest,maxChecks){
check(Number.isInteger(maxDays)&&maxDays>=1&&maxDays<=60,'حداکثر زمان تسویه باید بین ۱ تا ۶۰ روز باشد.')
check(Number.isInteger(earliest)&&earliest>=1&&earliest<=maxDays,'اولین روز مجاز چک باید بین روز اول و آخرین روز تسویه باشد.')
return defaults.map((pattern,i)=>{
const end=Math.max(earliest,Math.round(maxDays*pattern.at(-1)/60))
const n=Math.min(maxChecks,pattern.length,end-earliest+1)
if(n===1)return [end]
const start=Math.min(end-n+1,Math.max(earliest,Math.round(end*pattern[0]/pattern.at(-1))))
return Array.from({length:n},(_,j)=>Math.round(start+j*(end-start)/(n-1)))
})
}
