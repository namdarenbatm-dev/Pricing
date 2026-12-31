const palette=['#064789','#009d97','#497ed9','#e4a032','#815dc4']
function payments(a){return [{amount:a.pre,day:0},...a.rows].map((x,i)=>({...x,label:i?'چک '+f(i):'پیش‌پرداخت',share:x.amount*100/a.total,color:palette[i]}))}
function drawChart(a){
let parts=payments(a),pos=0,stops=parts.map(x=>x.color+' '+pos+'% '+(pos+=x.share)+'%')
$('chart').innerHTML='<div class="line"><h2>ترکیب پرداخت‌ها</h2><small>سهم از کل قرارداد</small></div><div class="distribution"><div class="pie" style="background:conic-gradient('+stops.join(',')+')"><b>'+f(a.rows.length)+' چک</b><small>'+f(a.rows.at(-1).day)+' روزه</small></div><div>'+parts.map(x=>'<div class="legend" style="--tone:'+x.color+'"><span>'+x.label+'</span><b>'+f(x.amount)+'</b><small>'+f(x.share)+'٪</small></div>').join('')+'</div></div><small>پیش‌پرداخت بر پایه قیمت نقدی محاسبه می‌شود. در این نمودار، سهم آن از کل مبلغ اعتباری را می‌بینید.</small>'
}
function makePage(canvas,logo,a,buyer,model,dp,dates,sample=false){
canvas.width=1654;canvas.height=2339
const g=canvas.getContext('2d'),navy='#092f5e',blue='#064789',teal='#007c79',grey='#4c6280',light='#eff5fa',parts=payments(a)
function box(x,y,w,h,t){g.fillStyle=t;g.fillRect(x,y,w,h)}
function write(s,x,y,size,color=navy,align='right',max=1440){
g.direction='rtl';g.textAlign=align;g.textBaseline='middle';g.font=size+'px Yekan, DejaVu Sans, sans-serif';g.fillStyle=color;g.fillText(String(s),x,y,max)}
function dot(x,y,r,c){g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()}
box(0,0,1654,2339,'white');box(0,0,1654,24,blue);box(0,0,420,24,teal)
g.drawImage(logo,1300,85,245,180)
write('سناریوی پیشنهادی فروش اعتباری',110,151,64,navy,'left',1110)
write((sample?'نمونه محاسباتی   |   ':'')+'تاریخ شروع قرارداد   '+dates[0],110,235,37,grey,'left')
box(110,315,1435,3,'#d7e3ed')
write('کارگزار',1545,375,33,grey);write(buyer||'بدون نام',1545,442,44,navy,'right',650)
write('نوع کالا و تعداد',774,375,33,grey);write(model+'   •   '+f(a.q)+' دستگاه',774,442,44,navy,'right',660)
box(110,518,1435,228,navy)
;[['مبلغ کل قرارداد',f(a.total)],['قیمت میانگین هر دستگاه',f(a.unit)],['مدت تسویه',f(parts.at(-1).day)+' روز']].forEach(([l,v],i)=>{let x=[1280,790,335][i];write(l,x,584,34,'#c7e4ff','center');write(v,x,672,55,'white','center',430)})
write('زمان‌بندی پرداخت‌ها',1545,847,50);write('تمام مبالغ به تومان',110,847,34,grey,'left')
box(110,915,1435,94,light)
let cols=[1480,1090,685,166]
;['مرحله پرداخت','تاریخ شمسی','فاصله از شروع','مبلغ پرداخت'].forEach((l,i)=>write(l,cols[i],963,35,grey,i===3?'left':'right'))
parts.forEach((v,i)=>{let y=1069+i*110;dot(1518,y,11,v.color);[v.label,dates[i],i?f(v.day)+' روز':'روز قرارداد',f(v.amount)].forEach((l,j)=>write(l,cols[j],y,j===3?43:38,navy,j===3?'left':'right'));box(110,y+52,1435,2,'#e1eaf2')})
box(110,1610,1435,455,'#f3f8fc');write('سهم هر پرداخت از مبلغ کل قرارداد',1480,1678,41)
let pos=-Math.PI/2
parts.forEach((v,i)=>{let end=pos+v.share*Math.PI/50;g.lineWidth=68;g.strokeStyle=v.color;g.beginPath();g.arc(402,1835,142,pos,end);g.stroke();pos=end
let y=1750+i*63;dot(1464,y,11,v.color);write(v.label,1425,y,36);write(f(v.share)+'٪',742,y,36,blue,'left')})
write(f(a.rows.length)+' چک',402,1835,42,blue,'center')
write('پیش‌پرداخت معادل '+f(dp)+'٪ از قیمت نقدی سفارش است. مبنای نمودار، مبلغ کل قرارداد است.',1545,2144,33,grey)
box(110,2210,1435,3,'#d7e3ed');write('این پیشنهاد برای بررسی شرایط خرید ارائه شده است.',1545,2264,32,grey)
g.font='bold 34px sans-serif';g.textAlign='left';g.fillStyle=blue;g.fillText('Pricing',110,2264)
}
function pdfBytes(uri){
const jpg=Uint8Array.from(atob(uri.split(',')[1]),x=>x.charCodeAt(0)),enc=new TextEncoder(),chunks=[],offset=[0];let size=0
function add(t){let x=typeof t==='string'?enc.encode(t):t;chunks.push(x);size+=x.length}
function obj(n,t){offset[n]=size;add(n+' 0 obj\n'+t+'\nendobj\n')}
add('%PDF-1.4\n')
obj(1,'<< /Type /Catalog /Pages 2 0 R >>');obj(2,'<< /Type /Pages /Count 1 /Kids [3 0 R] >>')
obj(3,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /XObject << /PageImage 5 0 R >> >> >>')
let ops='q 595 0 0 842 0 0 cm /PageImage Do Q\n';obj(4,'<< /Length '+ops.length+' >>\nstream\n'+ops+'endstream')
offset[5]=size;add('5 0 obj\n<< /Type /XObject /Subtype /Image /Width 1654 /Height 2339 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+jpg.length+' >>\nstream\n');add(jpg);add('\nendstream\nendobj\n')
let start=size;add('xref\n0 6\n0000000000 65535 f \n');offset.slice(1).forEach(n=>add(String(n).padStart(10,'0')+' 00000 n \n'));add('trailer\n<< /Root 1 0 R /Size 6 >>\nstartxref\n'+start+'\n%%EOF')
let output=new Uint8Array(size),i=0;for(let x of chunks){output.set(x,i);i+=x.length}return output
}
