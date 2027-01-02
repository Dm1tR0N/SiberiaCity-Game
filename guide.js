'use strict';
const find = (selector, root = document) => root.querySelector(selector);
const list = (selector, root = document) => Array.from(root.querySelectorAll(selector));
const reader = find('#reader'), search = find('#lookup'), topics = find('#topics');
const pages = list('article',reader);
const index = list('#list a').map(link=>{
  const page = document.getElementById(link.hash.slice(1));
  return { link,page,words:normalize([link.dataset.words,link.textContent,page.textContent].join(' ')) };
});
function normalize(text){
  return text.toLowerCase().replaceAll('ё','е').replace(/[^a-zа-я0-9]+/g,' ').trim();
}
function catalog(open){
  topics.setAttribute('aria-expanded',String(open));
  find('b',topics).textContent=open?'−':'＋';
}
topics.onclick=()=>catalog(topics.getAttribute('aria-expanded')!=='true');
function filter(){
  const terms=normalize(search.value).split(' ').filter(Boolean);
  for(const item of index)item.link.hidden=!terms.every(term=>item.words.includes(term));
  for(const section of list('#list section'))section.hidden=!find('a:not([hidden])',section);
  find('#none').hidden=!!find('#list a:not([hidden])');
  find('#list').scrollTop=0;
}
search.addEventListener('input',filter);
search.addEventListener('keydown',e=>{
  if(e.key==='Escape'){search.value='';filter();search.blur();}
  if(e.key==='Enter'){const match=find('#list a:not([hidden])');if(match)match.click();}
});
document.addEventListener('keydown',e=>{
  if(e.code==='Slash'&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&e.target!==search){
    e.preventDefault();catalog(true);search.focus();search.select();
  }
});
function show(scroll){
  const current=index.find(row=>row.link.hash===location.hash)||index[0];
  for(const item of index){
    if(current!==item)find('video',item.page)?.pause();
    item.page.hidden=current!==item;
    if(current===item)item.link.setAttribute('aria-current','page');
    else item.link.removeAttribute('aria-current');
  }
  if(current.link.hidden){search.value='';filter();}
  catalog(false);
  document.title=find('h2',current.page).textContent+' · Справочник СбирьСити';
  const box=find('#list'), rect=current.link.getBoundingClientRect(), zone=box.getBoundingClientRect();
  if(rect.bottom>zone.bottom||rect.top<zone.top)box.scrollTop+=rect.top-zone.top-48;
  if(scroll){
    find('h2',current.page).focus({preventScroll:true});
    reader.scrollIntoView({block:'start',behavior:'instant'});
  }
}
window.addEventListener('hashchange',()=>show(true));
for(const clip of list('.clip'))clip.ontoggle=()=>{
  if(!clip.open)find('video',clip).pause();
};
for(const a of list('a[href^="#"]')){
  if(a.hash==='#reader')continue;
  a.addEventListener('click',e=>{
    if(a.hash===location.hash){e.preventDefault();show(true);}
  });
}
function sessionOnly(){
  find('#persistence').textContent='Хранилище браузера недоступно. Отметки останутся до закрытия страницы.';
}
for(const {page,link} of index){
  const steps=list('.step input',page), progress=find('progress',page), reset=find('.clear',page);
  const key='sibcity.guide.v1.'+page.id;
  try{
    const bits=localStorage.getItem(key);
    if(bits&&bits.length===steps.length)steps.forEach((s,i)=>s.checked=bits[i]==='1');
  }catch{sessionOnly();}
  function sync(save){
    const checked=steps.filter(s=>s.checked).length;
    progress.value=checked;
    reset.disabled=checked===0;
    link.classList.toggle('done',checked===steps.length);
    find('.meter',page).textContent=checked===steps.length?'Готово · '+checked+' из '+steps.length:'Пройдено '+checked+' из '+steps.length;
    if(save)try{
      if(checked)localStorage.setItem(key,steps.map(s=>s.checked?'1':'0').join(''));
      else localStorage.removeItem(key);
    }catch{sessionOnly();}
  }
  for(const c of steps)c.onchange=()=>sync(true);
  reset.onclick=()=>{steps.forEach(s=>s.checked=false);sync(true)};
  const share=find('.share',page);
  share.onclick=async()=>{
    const full=new URL('#'+page.id,location.href).href;
    try{
      await navigator.clipboard.writeText(full);
      share.lastChild.textContent='Ссылка скопирована';
      setTimeout(()=>share.lastChild.textContent='Скопировать ссылку',2300);
    }catch{
      let control=find('.manualLink',page);
      if(!control){
        control=document.createElement('input');control.readOnly=true;
        control.className='manualLink';control.setAttribute('aria-label','Ссылка на инструкцию');page.append(control);
      }
      control.value=full;control.focus();control.select();
    }
  };
  sync(false);
}
const budget=find('.cost');
function recalc(){
  const price=Number(find('#model').value)+(find('#own').checked?0:6500);
  find('#total').value=price.toLocaleString('ru-RU')+' ₽';
}
budget.onchange=recalc;
budget.onsubmit=e=>e.preventDefault();
recalc();
show(location.hash.length>1&&location.hash!=='#reader');
document.body.classList.add('ready');

// This practice wheel uses the same fastener numbering as the two in-game axles.
const patterns={5:{order:[1,3,5,2,4],mm:19,torque:108},6:{order:[1,4,2,5,3,6],mm:22,torque:135}};
const rim=find('#rim'), hub=find('#hub'), statusLine=find('#trHint');
let currentPattern, bolts;
function turnBolt(values,order,n){
  if(values[n-1]===2)return 'Уже затянуто. Следуй подсказке под схемой.';
  if(values.includes(0)){
    if(values[n-1]!==0)return 'Сначала наживи остальные крепления.';
    values[n-1]=1;
  }else{
    const next=order.find(k=>values[k-1]===1);
    if(next!==n)return 'Нарушена схема. Сейчас нужен № '+next+'.';
    values[n-1]=2;
  }
  return '';
}
function syncRim(message=''){
  const n=bolts.length, pending=bolts.filter(x=>x===0).length;
  const done=bolts.filter(x=>x===2).length;
  const next=pending?0:currentPattern.order.find(k=>bolts[k-1]===1);
  hub.textContent=(pending?n-pending:done)+' / '+n;
  find('#trPhase').textContent=pending?'1. Наживи весь комплект':done<n?'2. Затяни по схеме':'Колесо закреплено';
  list('button',rim).forEach((b,i)=>{
    const state=bolts[i];
    b.className='stud step'+state+(next===i+1?' suggested':'');
    b.setAttribute('aria-label','Крепление '+(i+1)+' · '+['снято','наживлено','затянуто'][state]);
  });
  list('#trOrder span').forEach((s,i)=>s.className=i<done?'tight':!pending&&i===done?'now':'');
  statusLine.textContent=message||(pending?'Выбирай любой серый номер.':next?'Затяни крепление № '+next+'.':'Готово. Попробуй другую машину.');
}
function selectWheel(n){
  bolts=Array(n).fill(0);
  currentPattern=patterns[n];
  find('#trSpecs').textContent='Головка '+currentPattern.mm+' мм · '+currentPattern.torque+' Н·м';
  for(const button of list('[data-pattern]'))button.setAttribute('aria-pressed',String(+button.dataset.pattern===n));
  rim.replaceChildren(hub);
  find('#trOrder').replaceChildren(...currentPattern.order.map(number=>{
    const span=document.createElement('span');span.textContent=number;return span;
  }));
  for(let i=0;i<n;++i){
    const b=document.createElement('button'), angle=i*2*Math.PI/n;
    b.textContent=i+1;b.style.left=(50+30*Math.sin(angle))+'%';b.style.top=(50-30*Math.cos(angle))+'%';
    b.onclick=()=>syncRim(turnBolt(bolts,currentPattern.order,i+1));
    rim.append(b);
  }
  syncRim();
}
for(const button of list('[data-pattern]'))button.onclick=()=>{
  if(+button.dataset.pattern!==bolts.length)selectWheel(+button.dataset.pattern);
};
find('.restart').onclick=()=>selectWheel(bolts.length);
selectWheel(5);
