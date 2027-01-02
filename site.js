'use strict';
const one=s=>document.querySelector(s);
const all=s=>Array.from(document.querySelectorAll(s));
const el=(tag,cls,label)=>{
  const element=document.createElement(tag);
  if(cls) element.className=cls;
  if(label) element.textContent=label;
  return element;
};
function icon(parent,id) {
  const s=document.createElementNS('http://www.w3.org/2000/svg','svg');
  const use=document.createElementNS(s.namespaceURI,'use');
  use.setAttribute('href','#'+id);
  s.setAttribute('aria-hidden','true');
  s.append(use);
  parent.append(s);
}
const gh='https://github.com/Dm1tR0N/SiberiaCity-Game';
const scenes=[
  ['yard','Кожевниково · Томская область','Осенний двор с зелёной машиной у деревянного дома','route149','Неровная дорога'],
  ['120-dusk','После дождя · Вечер','Свет фар на мокрой дороге','shower120','Вечер после дождя'],
  ['135-porch','За околицей · У дома','Бревенчатый дом в осеннем свете','porch135','У крыльца'],
  ['winter','Родной двор · Первый снег','Двор и заснеженная машина','menu150','Дорога домой']
];
const gallery=[['square','У дома'],['108-road','За рулём'],['135-street','Сельская улица'],['winter','Первый снег'],['148-rack','В гараже'],['120-dusk','После дождя'],['142-bag','Рюкзак'],['149-lights','Свет фар'],['141-kiosk','У киоска']];
const nav=one('#nav'),toggle=one('.toggle'),viewer=one('#viewer'),screenBox=one('#screen');
let scene=0,photo=0;
const indexText=i=>String(i+1).padStart(2,'0');
function navOpen(yes){
  nav.classList.toggle('open',yes);
  toggle.setAttribute('aria-expanded',String(yes));
  toggle.querySelector('use').setAttribute('href',yes?'#cross':'#bars');
}
toggle.onclick=()=>navOpen(!nav.classList.contains('open'));
document.addEventListener('click',e=>{if(!e.target.closest('.toggle'))navOpen(false)});
function moveScene(delta){
  scene=(scene+delta+scenes.length)%scenes.length;
  const [file,label,alt]=scenes[scene],image=one('#scene');
  image.src='screens/'+file+'.webp';image.alt=alt;
  one('#place').textContent=label;
  one('#number').textContent=indexText(scene);
  one('.track i').style.transform='translateX('+(scene*100)+'%)';
}
all('[data-turn]').forEach(button=>button.onclick=()=>moveScene(+button.dataset.turn));
function present(title,content,isPhoto){
  one('#caption').textContent=title;
  screenBox.replaceChildren(content);
  one('#carousel').hidden=!isPhoto;
  if(!viewer.open)viewer.showModal();
}
function movie(url,title,poster){
  const film=el('video');
  film.controls=true;film.playsInline=true;film.preload='auto';
  film.poster=poster;
  film.setAttribute('aria-label',title);
  film.src=url;
  film.onerror=()=>{
    if(!film.isConnected)return;
    const link=el('a','cta','Открыть ролик на GitHub');
    link.href=gh+'/blob/main/'+url;
    link.target='_blank';link.rel='noopener';
    screenBox.replaceChildren(link);
  };
  present(title,film,false);
  film.play().catch(()=>{});
}
one('#watch').onclick=()=>movie('video/'+scenes[scene][3]+'.mp4',scenes[scene][4],one('#scene').src);
one('#close').onclick=()=>viewer.close();
viewer.addEventListener('click',ev=>{if(ev.target===viewer)viewer.close()});
viewer.addEventListener('close',()=>{screenBox.replaceChildren()});
function photoAt(i){
  photo=(i+gallery.length)%gallery.length;
  const [file,title]=gallery[photo], image=el('img');
  image.src='screens/'+file+'.webp';image.alt=title;
  one('#photoNo').textContent=(photo+1)+' / '+gallery.length;
  present(title,image,true);
}
gallery.forEach(([file,title],i)=>{
  const item=el('button','photo'),image=el('img');
  image.loading='lazy';image.alt='';image.src='screens/'+file+'.webp';
  item.append(image,el('span','',title));
  item.onclick=()=>photoAt(i);
  one('#photos').append(item);
});
all('[data-photo]').forEach(button=>button.onclick=()=>photoAt(photo+Number(button.dataset.photo)));
document.addEventListener('keydown',e=>{
  if(e.key==='Escape')navOpen(false);
  if(viewer.open&&!one('#carousel').hidden&&['ArrowLeft','ArrowRight'].includes(e.key))photoAt(photo+(e.key==='ArrowRight'?1:-1));
});
const feed=one('#feed'),query=one('#query'),category=one('#category'),older=one('#older'),reset=one('#reset');
const fmt=new Intl.DateTimeFormat('ru-RU',{year:'numeric',month:'long',day:'numeric',timeZone:'UTC'});
const clean=s=>s.toLocaleLowerCase('ru').replaceAll('ё','е').trim();
function post(a){
  const card=el('article','card'),poster=el('div','poster');
  const image=el('img');
  image.alt='';image.loading='lazy';image.src=a.image||'screens/yard.webp';
  image.onerror=()=>{image.onerror=null;image.src='screens/yard.webp'};
  poster.append(image);card.append(poster);
  card.append(el('span','version',a.version?'v'+a.version:'Из архива'));
  const meta=el('div','meta');
  meta.append(el('span','',a.category));
  if(a.date){
    const t=el('time','',fmt.format(new Date(a.date)));t.dateTime=a.date;meta.append(t);
  }
  const h=el('h3'),link=el('a','',a.title);
  link.href=gh+'/blob/main/'+(a.slug.startsWith('README.md#')?'':'devlog/')+a.slug;
  link.target='_blank';link.rel='noopener';link.title='Читать выпуск на GitHub';
  icon(link,'out');h.append(link);
  card.append(meta,h,el('p','',a.summary));
  if(a.video){
    const play=el('button','vid');play.setAttribute('aria-label','Смотреть видео «'+a.title+'»');
    icon(play,'play');play.onclick=()=>movie(a.video,a.title,image.src);card.append(play);
  }
  return card;
}
const entries=window.RELEASES||[];
let results=[],shown=0;
function more(){
  const slice=results.slice(shown,shown+6);
  feed.append(...slice.map(post));
  shown+=slice.length;
  one('.moreFeed .count').textContent=shown?'Показано '+shown+' из '+results.length:'Ничего не найдено';
  older.hidden=shown>=results.length;
  reset.hidden=!query.value&&!category.value;
}
function filter(){
  const search=clean(query.value);
  const version=search.match(/^v?(\d+\.\d+(?:\.\d+)?)$/);
  const terms=search.split(/\s+/).filter(Boolean);
  results=entries.filter(a=>{
    if(category.value&&category.value!==a.category)return false;
    if(version)return a.version===version[1];
    const text=clean([a.title,a.summary,a.category,a.tags,a.version?'v'+a.version:'',a.date].join(' '));
    return terms.every(t=>text.includes(t));
  });
  feed.replaceChildren();shown=0;more();
}
for(const label of [...new Set(entries.map(a=>a.category))].sort((a,b)=>a.localeCompare(b,'ru')))category.add(new Option(label,label));
older.onclick=()=>{const old=shown;more();feed.children[old]?.querySelector('a').focus({preventScroll:true})};
reset.onclick=()=>{query.value='';category.value='';filter();query.focus()};
query.addEventListener('input',filter);
category.addEventListener('change',filter);
filter();

function setupIdeas(form) {
  const topic=one('#ideaTopic'),subject=one('#ideaSubject'),message=form.elements.namedItem('text');
  const counter=one('#ideaCount'),trap=one('#ideaTrap'),status=one('#ideaStatus');
  const send=one('#ideaSend'),retry=one('#ideaRetry');
  const chat='https://t.me/dmitryvldh',key=form.dataset.formKey;
  const connected=/^fk_[A-Za-z0-9_-]{8,128}$/.test(key);
  let pending=false;
  const label=connected?'Отправить пожелание':'Открыть в Telegram';
  if(connected){
    one('#ideaNote').textContent='Пожелание получит автор игры через Formgong и Telegram. Регистрация не нужна. Не указывай личные данные.';
    send.textContent=label;
  }
  function update(){
    message.setCustomValidity(message.value.trim()?'':'Расскажи о своей идее.');
    counter.textContent=message.value.length+' / '+message.maxLength;
    if(!pending){
      status.textContent='';
      retry.hidden=true;
      retry.href=chat;
    }
  }
  function draft(){
    return ['СбирьСити · '+topic.value,subject.value.trim(),message.value.trim()].filter(Boolean).join('\n');
  }
  form.addEventListener('input',update);
  window.addEventListener('pageshow',update);
  subject.addEventListener('keydown',event=>{
    if(event.key==='Enter'&&!event.isComposing)event.preventDefault();
  });
  form.addEventListener('formdata',event=>{
    event.formData.delete('botcheck');
    event.formData.set('text',draft());
  });
  form.addEventListener('submit',async event=>{
    if(pending||trap.value||!message.value.trim()){
      event.preventDefault();
      return;
    }
    if(!connected)return;
    event.preventDefault();
    const text=draft();
    pending=true;
    for(const field of [send,topic,subject,message])field.disabled=true;
    form.setAttribute('aria-busy','true');
    send.textContent='Отправляем…';
    status.textContent='';
    retry.hidden=true;
    const controller=new AbortController();
    const timer=setTimeout(()=>controller.abort(),15000);
    try{
      const response=await fetch('https://formgong.com/submit',{
        method:'POST',credentials:'omit',referrerPolicy:'strict-origin',redirect:'error',
        signal:controller.signal,headers:{'Content-Type':'application/json',Accept:'application/json'},
        body:JSON.stringify({access_key:key,message:text,botcheck:''})
      });
      if(!response.ok||(await response.json()).success!==true)throw new Error('Rejected');
      form.reset();
      update();
      status.textContent='Спасибо! Пожелание принято для передачи автору.';
    }catch{
      status.textContent='Подтвердить отправку не удалось. Текст остался в форме. Можно повторить позже или написать автору в Telegram.';
      retry.href=chat+'?text='+encodeURIComponent(text);
      retry.hidden=false;
    }finally{
      clearTimeout(timer);
      pending=false;
      form.removeAttribute('aria-busy');
      for(const field of [send,topic,subject,message])field.disabled=false;
      send.textContent=label;
    }
  });
  update();
}
const idea=one('#ideaForm');
if(idea)setupIdeas(idea);
