const ROOMS=[
 {id:1,name:'Двор',type:'Стандарт',max:2,price:420000,tags:['Окна во двор','Двуспальная кровать'],c:['#2fa7a0','#14506b']},
 {id:2,name:'Чайхона',type:'Стандарт',max:3,price:480000,tags:['Терраса','Диван-кровать'],c:['#4d7ea8','#1b3a57']},
 {id:3,name:'Ремесленник',type:'Комфорт',max:2,price:650000,tags:['Сюзани ручной работы','Ванна'],c:['#c0653a','#5a2b1a']},
 {id:4,name:'Шёлковый путь',type:'Комфорт',max:3,price:720000,tags:['Вид на минареты','Кофемашина'],c:['#e8b04a','#6a4a12']},
 {id:5,name:'Семейный',type:'Семейный',max:5,price:980000,tags:['Две спальни','Кухонная зона'],c:['#6a9a5b','#27432a']},
 {id:6,name:'Тимуридский люкс',type:'Люкс',max:2,price:1350000,tags:['Роспись по ганчу','Собственный балкон','Джакузи'],c:['#7a5ca8','#2c1f4a']}
];
const BF=80000,KEY='bron-house-v1',$=s=>document.querySelector(s);
const fmt=n=>new Intl.NumberFormat('ru-RU').format(n)+' сум';
const iso=d=>d.toISOString().slice(0,10);
const addDays=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
const nights=(a,b)=>Math.round((new Date(b)-new Date(a))/864e5);
const plural=(n,a,b,c)=>{const m=n%10,h=n%100;return n+' '+(m==1&&h!=11?a:m>=2&&m<=4&&(h<10||h>=20)?b:c)};
let bookings=[];try{bookings=JSON.parse(localStorage.getItem(KEY))||[]}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(bookings))}catch(e){}};
let type='Все',pick=null;
const today=new Date();
$('#in').min=iso(today);$('#in').value=iso(addDays(today,1));$('#out').value=iso(addDays(today,3));
$('#guests').innerHTML=[1,2,3,4,5].map(n=>`<option value="${n}">${n}</option>`).join('');$('#guests').value=2;
const types=['Все',...new Set(ROOMS.map(r=>r.type))];
$('#chips').innerHTML=types.map(t=>`<button class="chip" type="button" aria-pressed="${t=='Все'}">${t}</button>`).join('');
$('#chips').onclick=e=>{const b=e.target.closest('.chip');if(!b)return;type=b.textContent;[...$('#chips').children].forEach(c=>c.setAttribute('aria-pressed',c===b));render()};
$('#sort').onchange=render;
$('#in').onchange=()=>{const i=$('#in').value;if($('#out').value<=i)$('#out').value=iso(addDays(i,1))};
$('#search').onsubmit=e=>{e.preventDefault();render();$('#rooms').scrollIntoView()};
const free=(id,a,b)=>!bookings.some(k=>k.room==id&&!k.off&&a<k.out&&b>k.in);
function render(){
 const a=$('#in').value,b=$('#out').value,g=+$('#guests').value,n=nights(a,b),err=$('#err');
 if(!a||!b||n<1){err.textContent='Дата выезда должна быть позже даты заезда.';return}
 err.textContent='';
 let list=ROOMS.filter(r=>(type=='Все'||r.type==type)&&r.max>=g);
 const s=$('#sort').value;
 list.sort((x,y)=>s=='p'?x.price-y.price:s=='d'?y.price-x.price:y.max-x.max);
 $('#summary').textContent=`${a.split('-').reverse().join('.')} — ${b.split('-').reverse().join('.')}, ${plural(n,'ночь','ночи','ночей')}, гостей: ${g}. Найдено номеров: ${list.length}.`;
 $('#grid').innerHTML=list.map(r=>{const ok=free(r.id,a,b);return `<article class="room ${ok?'':'busy'}">
  <div class="art" style="background:linear-gradient(135deg,${r.c[0]},${r.c[1]})">${r.type}</div>
  <div class="body"><h3>${r.name}</h3>
  <p class="muted">До ${plural(r.max,'гостя','гостей','гостей').replace(/^(\d+) гостя$/,'$1 гостей')}</p>
  <ul class="tags">${r.tags.map(t=>`<li>${t}</li>`).join('')}</ul>
  <div class="price"><span><b>${fmt(r.price*n)}</b><small>${fmt(r.price)} за ночь</small></span>
  <button data-id="${r.id}" ${ok?'':'disabled'}>${ok?'Забронировать':'Занято'}</button></div></div></article>`}).join('')||'<p class="muted">Для такого числа гостей и типа номеров ничего нет. Попробуйте изменить фильтр.</p>';
}
$('#grid').onclick=e=>{const b=e.target.closest('button[data-id]');if(!b)return;pick=ROOMS.find(r=>r.id==b.dataset.id);$('#bf').checked=false;calc();$('#dlg').showModal()};
function calc(){
 const a=$('#in').value,b=$('#out').value,g=+$('#guests').value,n=nights(a,b);
 const t=pick.price*n+($('#bf').checked?BF*g*n:0);
 $('#dsum').textContent=`«${pick.name}», ${a.split('-').reverse().join('.')} — ${b.split('-').reverse().join('.')}, ${plural(n,'ночь','ночи','ночей')}, гостей: ${g}`;
 $('#dtotal').textContent='Итого: '+fmt(t);return t;
}
$('#bf').onchange=calc;
$('#cancel').onclick=()=>$('#dlg').close();
$('#bookForm').onsubmit=e=>{
 e.preventDefault();const f=new FormData(e.target),a=$('#in').value,b=$('#out').value;
 if(!free(pick.id,a,b)){toast('Номер уже занят на эти даты');$('#dlg').close();render();return}
 const k={code:'RH-'+Math.random().toString(36).slice(2,7).toUpperCase(),room:pick.id,in:a,out:b,g:+$('#guests').value,
  name:f.get('name'),phone:f.get('phone'),email:f.get('email'),bf:$('#bf').checked,total:calc(),off:false};
 bookings.push(k);save();$('#dlg').close();e.target.reset();render();list();
 toast('Бронь '+k.code+' подтверждена');$('#mine').scrollIntoView();
};
function list(){
 const el=$('#list'),act=bookings.filter(k=>!k.off).length;
 $('#cnt').hidden=!act;$('#cnt').textContent=act;
 el.innerHTML=bookings.length?bookings.slice().reverse().map(k=>{const r=ROOMS.find(x=>x.id==k.room);return `<div class="bk ${k.off?'off':''}">
  <div><span class="code">${k.code}</span> · ${r.name}<br><span class="muted">${k.in.split('-').reverse().join('.')} — ${k.out.split('-').reverse().join('.')}, ${k.name}${k.bf?', с завтраком':''}</span></div>
  <div><b>${fmt(k.total)}</b> ${k.off?'<span class="muted">отменена</span>':`<button class="ghost" data-c="${k.code}">Отменить</button>`}</div></div>`}).join(''):'<p class="muted">Пока нет броней. Выберите номер выше — подтверждение появится здесь.</p>';
}
$('#list').onclick=e=>{const b=e.target.closest('[data-c]');if(!b||!confirm('Отменить бронь '+b.dataset.c+'?'))return;
 bookings.find(k=>k.code==b.dataset.c).off=true;save();list();render();toast('Бронь отменена')};
let tt;function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('show');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('show'),3200)}
render();list();
