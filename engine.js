const defaults=[[15,30],[15,30,45],[24,36,48,60]]
function check(ok,msg){if(!ok)throw Error(msg)}
function weights(n,shape){return Array.from({length:n},(_,i)=>shape==='up'?i+1:shape==='down'?n-i:1)}
function compute(c,days,locks=[],shape='even'){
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
return {q,b,pre,net,rows,peak,total,cost:total-b,unit:Math.round(total/q),fits:peak<=cap&&pre<=cash}
}
function solve(c,days,locks,shape){
if(!c.reverse)return compute(c,days,locks,shape)
let hi=Math.min(Math.floor(1e14/c.p),Math.floor((c.cash+.49999)*100/c.dp/c.p)),lo=1,answer=null
while(lo<=hi){let mid=Math.floor((hi+lo)/2),a=compute({...c,q:mid},days,[],shape)
if(a.fits){answer=a;lo=mid+1}else hi=mid-1}
check(answer,'با این سقف‌ها حتی یک دستگاه هم قابل خرید نیست.')
return answer
}
