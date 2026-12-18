/* Ανεξάρτητη εκτίμηση συνολικής πλήρωσης v4.8 — χωρίς αλλαγές στις σειρές. */
(function(){
  'use strict';
  const CAPACITY=447.91, TRUCK_TONS=24.5, STORAGE='hypo-v48-total-fill';
  const el=id=>document.getElementById(id);
  const fields={stock:el('totalFillStock'),rate:el('totalFillRate'),start:el('totalFillStart'),trucks:el('totalFillTruckCount')};
  if(Object.values(fields).some(x=>!x))return;
  const message=el('totalFillMessage'),body=el('totalFillResultBody');
  const units=new Intl.NumberFormat('el-GR',{minimumFractionDigits:2,maximumFractionDigits:2});
  const nowLocal=()=>{
    const d=new Date(),pad=n=>String(n).padStart(2,'0');
    return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())+'T'+pad(d.getHours())+':'+pad(d.getMinutes());
  };
  function parseDecimal(value){
    const s=String(value??'').trim();
    if(!/^\d+(?:[.,]\d+)?$/.test(s)) return NaN;
    return Number(s.replace(',','.'));
  }
  function displayDate(date){
    const parts=new Intl.DateTimeFormat('el-GR',{weekday:'long',day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(date);
    const get=type=>parts.find(p=>p.type===type)?.value||'';
    const day=get('weekday');
    return day.charAt(0).toLocaleUpperCase('el-GR')+day.slice(1)+' '+get('day')+'/'+get('month')+'/'+get('year')+' '+get('hour')+':'+get('minute');
  }
  function values(){return Object.fromEntries(Object.entries(fields).map(([k,f])=>[k,f.value]));}
  function save(){try{localStorage.setItem(STORAGE,JSON.stringify(values()));}catch(_){}}
  function load(){
    let saved={};
    try{saved=JSON.parse(localStorage.getItem(STORAGE)||'{}')||{};}catch(_){}
    fields.stock.value=typeof saved.stock==='string'?saved.stock:'';
    fields.rate.value=typeof saved.rate==='string'?saved.rate:'';
    fields.start.value=typeof saved.start==='string'&&saved.start?saved.start:nowLocal();
    if(!fields.start.value)fields.start.value=nowLocal();
    fields.trucks.value=typeof saved.trucks==='string'?saved.trucks:'0';
  }
  function hide(text){message.textContent=text;message.hidden=false;body.hidden=true;}
  function calculate(){
    const v=values();
    if(!v.stock.trim()||!v.rate.trim()){hide('Συμπλήρωσε τους τόνους και την παραγωγή.');return;}
    const stock=parseDecimal(v.stock),rate=parseDecimal(v.rate),trucks=v.trucks.trim()===''?0:parseDecimal(v.trucks);
    if(!Number.isFinite(stock)||stock<0||stock>CAPACITY){hide('Οι τόνοι αποθέματος πρέπει να είναι από 0 έως 447,91.');return;}
    if(!Number.isFinite(rate)||rate<=0){hide('Η παραγωγή πρέπει να είναι θετικός αριθμός (kg/hr).');return;}
    if(!Number.isSafeInteger(trucks)||trucks<0){hide('Τα βυτία πρέπει να είναι ακέραιος αριθμός από 0 και πάνω.');return;}
    const start=new Date(v.start);
    if(!v.start||!Number.isFinite(start.getTime())){hide('Συμπλήρωσε έγκυρη ημερομηνία και ώρα έναρξης.');return;}
    const missing=Math.max(0,CAPACITY-stock);
    const total=missing+trucks*TRUCK_TONS;
    const minutes=Math.round(total*60000/rate);
    const end=new Date(start.getTime()+minutes*60000);
    if(!Number.isSafeInteger(minutes)||!Number.isFinite(end.getTime())){hide('Έλεγξε την παραγωγή και τα βυτία.');return;}
    el('totalFillMissing').textContent=units.format(missing)+' tn';
    el('totalFillRequired').textContent=units.format(total)+' tn';
    el('totalFillDuration').textContent=Math.floor(minutes/60)+'ω '+String(minutes%60).padStart(2,'0')+'λ';
    el('totalFillETA').textContent=displayDate(end);
    message.hidden=true;body.hidden=false;
  }
  function update(){save();calculate();}
  for(const field of Object.values(fields)){
    field.addEventListener('input',update);field.addEventListener('change',update);
  }
  function changeTrucks(step){
    const n=parseDecimal(fields.trucks.value);
    const current=Number.isSafeInteger(n)&&n>=0?n:0;
    fields.trucks.value=String(Math.max(0,current+step));update();
  }
  el('totalFillPlus1').addEventListener('click',()=>changeTrucks(1));
  el('totalFillPlus2').addEventListener('click',()=>changeTrucks(2));
  el('totalFillMinus1').addEventListener('click',()=>changeTrucks(-1));
  el('totalFillZero').addEventListener('click',()=>{fields.trucks.value='0';update();});
  el('totalFillNow').addEventListener('click',()=>{fields.start.value=nowLocal();update();});
  el('totalFillClear').addEventListener('click',()=>{
    fields.stock.value='';fields.rate.value='';fields.start.value=nowLocal();fields.trucks.value='0';update();
  });
  load();calculate();
})();
