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
