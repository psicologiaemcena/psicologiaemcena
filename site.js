const menu=document.querySelector('.menu-button');
const nav=document.getElementById('navigation');
if(menu&&nav){
menu.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')==='true';menu.setAttribute('aria-expanded',String(!open));nav.classList.toggle('open',!open)});
nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{menu.setAttribute('aria-expanded','false');nav.classList.remove('open')}));
}
const form=document.getElementById('intake-form');
const status=document.getElementById('form-status');
const intakeSubmit=document.getElementById('intake-submit');
if(form&&status&&intakeSubmit){
intakeSubmit.disabled=false;
function validatePeriods(){
 const inputs=[...form.querySelectorAll('input[name="periodo"]')];
 const ok=inputs.some(x=>x.checked);
 inputs[0].setCustomValidity(ok?'':'Selecione pelo menos um período disponível.');
}
form.querySelectorAll('input[name="periodo"]').forEach(x=>x.addEventListener('change',validatePeriods));
validatePeriods();
form.addEventListener('submit',event=>{
 event.preventDefault();
 validatePeriods();
 if(!form.reportValidity())return;
 const f=new FormData(form);
 const fields=[['Nome','nome'],['E-mail','email'],['WhatsApp','whatsapp'],['Idade','idade'],['Identidade de gênero','genero'],['Experiência com psicoterapia','experiencia'],['Tipo de atendimento','atendimento'],['Dias/horários disponíveis','horarios']];
 const lines=fields.flatMap(([label,key])=>{const value=String(f.get(key)||'').trim();return value?[label+': '+value]:[]});
 lines.push('Períodos disponíveis: '+f.getAll('periodo').join(', '));
 const text='Oiê, Bianca! Gostaria de conversar sobre iniciar um processo terapêutico.\n\n'+lines.join('\n');
 const url='https://wa.me/5562983444914?text='+encodeURIComponent(text);
 status.textContent='Mensagem preparada. Revise e envie pelo WhatsApp; o agendamento ainda não está confirmado.';
 window.location.href=url;
});
}

// Animação de entrada progressiva. Sem JavaScript ou com movimento reduzido,
// o conteúdo permanece normalmente visível e todos os links continuam acessíveis.
(function(){
 if(!('IntersectionObserver' in window)||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const selectors=[
  '.intro-duo > section','.audience > .fragment-heading','.audience-copy','.topics h3','.topic-grid li',
  '.work .fragment-heading','.work-carousel',
  '.podcast-cover','.podcast-copy','.suggestions-copy','.suggestions-form','.writing > div',
  '.faq-intro','.faq-panel','.contact-intro','.contact .form','.services-intro','.services-form'
 ];
 const nodes=[...document.querySelectorAll(selectors.join(','))];
 const observer=new IntersectionObserver(entries=>{
  for(const entry of entries)if(entry.isIntersecting){
   entry.target.classList.add('revealed');
   observer.unobserve(entry.target);
  }
 },{threshold:.035,rootMargin:'0px 0px -18px 0px'});
 for(const el of nodes){
  // A parte já visível da página não deve piscar ou desaparecer.
  if(el.getBoundingClientRect().top>window.innerHeight-10){
   const i=[...el.parentElement.children].indexOf(el);
   el.style.setProperty('--reveal-delay',Math.min(Math.max(i,0)*60,180)+'ms');
   el.classList.add('scroll-reveal');
   observer.observe(el);
  }
 }
 // Navegação por âncoras e teclado revela também os blocos em que o foco chega.
 const revealTarget=()=>{
  const id=decodeURIComponent(location.hash.slice(1));
  const target=id&&document.getElementById(id);
  if(!target)return;
  for(const el of nodes)if(el===target||el.contains(target)||target.contains(el)){
   el.classList.add('revealed');observer.unobserve(el);
  }
 };
 window.addEventListener('hashchange',revealTarget);
 document.addEventListener('focusin',event=>{for(const el of nodes)if(el.contains(event.target)){el.classList.add('revealed');observer.unobserve(el)}});
 revealTarget();
})();

// Mantém uma pergunta por vez expandida, inclusive em navegadores que
// ainda não implementam o agrupamento nativo de elementos details.
const questions=[...document.querySelectorAll('.faq-list details')];
questions.forEach(detail=>detail.addEventListener('toggle',()=>{
 if(detail.open)questions.forEach(other=>{if(other!==detail&&other.open)other.open=false});
}));

// Sincroniza a lista editorial com publicações reais do Substack.
(function(){
 const list=document.getElementById('article-list');
 if(!list)return;
 const destination='https://psiemcena.substack.com/';
 // Cópia pública das cinco publicações verificadas em 22/12/2026,
 // exibida caso o feed ao vivo esteja temporariamente indisponível.
 const savedPosts=[["#06 Guerreiras do k-pop: entre batalhas internas e externas","https://psiemcena.substack.com/p/06-guerreiras-do-k-pop-entre-batalhas","2026-12-21","Confesso que, quando dei play em Guerreiras do K-Pop, não imaginava que, além de passar dias com as músicas na cabeça, ficaria pensando tanto sobre todas as batalhas internas e externas que,…"],["#05 O horror existencial em Backrooms","https://psiemcena.substack.com/p/05-o-horror-existencial-em-backrooms-52c","2026-06-08","Dos fóruns anônimos da internet aos cinemas, os Backrooms nasceram como creepypasta coletiva para se tornarem um fenômeno cultural."],["#04 A única saída do sujeito neoliberal feat. Serpa","https://psiemcena.substack.com/p/04-a-unica-saida-do-sujeito-neoliberal-0d2","2026-05-26","Com a participação da queridíssima Serpa, nesse episódio conversamos sobre o filme sul-coreano A Única Saída (2025) e sobre como o neoliberalismo molda nossa relação com o trabalho, com a família…"],["#03 6x1: Quando o trabalho cobra pedágio da vida","https://psiemcena.substack.com/p/03-6x1-quando-o-trabalho-cobra-pedagio-7a2","2026-05-01","Neste episódio, partimos do filme brasileiro Pedágio (2023) para abrir uma conversa urgente sobre a realidade da jornada 6x1 no Brasil."],["#02 Amor, rivalidade e masculinidades em Heated Rivalry feat. Mari Straccialini","https://psiemcena.substack.com/p/02-amor-rivalidade-e-masculinidades-df6","2026-03-17","Hoje temos a ilustre participação da Mari para falar sobre Heated Rivalry, ou Rivalidade Ardente. Série adaptada por Jacob Tierney da série de livros Game Changers de Rachel Ried."]].map(([title,url,date,description])=>({title,url,date:new Date(date+'T12:00:00-03:00'),description}));
 function fallback(){
  renderPosts(savedPosts);
  const p=document.createElement('p');p.className='article-state';
  p.append('Veja atualizações diretamente no ');
  const link=document.createElement('a');
  link.href=destination;link.target='_blank';link.rel='noopener noreferrer';link.textContent='Substack';
  p.append(link,'.');list.append(p);
 }
 const element=(name,className,content)=>{
  const node=document.createElement(name);node.className=className;
  if(content)node.textContent=content;return node;
 };
 const safeLink=value=>{
  try{const url=new URL(value);return url.protocol==='https:'&&url.hostname==='psiemcena.substack.com'&&url.pathname.startsWith('/p/')?url.href:null}catch{return null}
 };
 // O RSS pode trazer entidades HTML numéricas, nomeadas ou duplamente codificadas.
 // Decodifica somente entidades, sem inserir o conteúdo do feed no DOM da página.
 const entityDecoder=document.createElement('textarea');
 function decodeEntities(text){
  for(let pass=0;pass<3;pass++){
   const decoded=text.replace(/&(?:#(?:[0-9]+|x[0-9a-f]+)|[a-z][a-z0-9]+);/gi,entity=>{
    entityDecoder.innerHTML=entity;
    return entityDecoder.value;
   });
   if(decoded===text)break;
   text=decoded;
  }
  return text;
 }
 function summary(rssText){
  const plain=rssText.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,' ').replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi,' ').replace(/<[^>]*>/g,' ');
  return decodeEntities(plain).replace(/\s+/g,' ').trim();
 }
 function renderPosts(posts){
   const frag=document.createDocumentFragment();
   for(const post of posts){
    const row=element('article','article-row'),copy=element('div','article-copy');
    if(!Number.isNaN(post.date.getTime())){
     const date=element('time','article-date',new Intl.DateTimeFormat('pt-BR',{dateStyle:'long',timeZone:'America/Sao_Paulo'}).format(post.date));
     date.dateTime=post.date.toISOString();copy.append(date);
    }
    const heading=element('h3','article-title'),title=element('a','',post.title);
    title.href=post.url;title.target='_blank';title.rel='noopener noreferrer';heading.append(title);copy.append(heading);
    if(post.description)copy.append(element('p','article-excerpt',post.description.length>200?post.description.slice(0,197).replace(/\s+\S*$/,'')+'…':post.description));
    const link=element('a','article-link','Ler texto');link.href=post.url;link.target='_blank';link.rel='noopener noreferrer';link.setAttribute('aria-label','Ler texto: '+post.title);
    row.append(copy,link);frag.append(row);
   }
   list.replaceChildren(frag);
 }
 async function load(){
  try{
   const response=await fetch('/.netlify/functions/substack-feed',{headers:{Accept:'application/xml'}});
   if(!response.ok)throw new Error('Feed unavailable');
   const doc=new DOMParser().parseFromString(await response.text(),'application/xml');
   if(doc.querySelector('parsererror'))throw new Error('Invalid XML');
   const posts=[],seen=new Set();
   for(const item of doc.querySelectorAll('item')){
    const get=key=>item.querySelector(key)?.textContent?.trim()||'';
    const title=decodeEntities(get('title')),url=safeLink(get('link'));
    if(!title||!url||seen.has(url))continue;
    seen.add(url);posts.push({title,url,date:new Date(get('pubDate')),description:summary(get('description'))});
    if(posts.length>=5)break;
   }
   if(!posts.length){fallback();return}
   renderPosts(posts);
  }catch{fallback()}
 }
 if('IntersectionObserver' in window){
  const watch=new IntersectionObserver(entries=>{if(entries.some(entry=>entry.isIntersecting)){watch.disconnect();load()}},{rootMargin:'400px'});
  watch.observe(list);
 }else load();
})();


// Página e âncora ativas, com links antigos preservados.
(function(){
 const links=[...document.querySelectorAll('#navigation a:not(.button)')];
 function setCurrent(){
  const path=window.location.pathname.replace(/\/+$/,'')||'/';
  const hash=window.location.hash;
  if(path==='/'){
   const oldRoutes={'#podcast':'/podcast/','#indicacoes':'/podcast/#indicacoes','#escritos':'/escritos/'};
   if(oldRoutes[hash]){window.location.replace(oldRoutes[hash]);return}
  }
  const current=links.find(link=>{
   const url=new URL(link.href);
   const dest=url.pathname.replace(/\/+$/,'')||'/';
   return dest===path&&url.hash&&url.hash===hash;
  })||links.find(link=>{
   const url=new URL(link.href);
   return !url.hash&&(url.pathname.replace(/\/+$/,'')||'/')===path;
  });
  links.forEach(link=>{
   if(link===current)link.setAttribute('aria-current',new URL(link.href).hash?'location':'page');
   else link.removeAttribute('aria-current');
  });
 }
 window.addEventListener('hashchange',setCurrent);
 setCurrent();
})();

// Galeria horizontal: setas, teclado, toque e limites atualizados.
(function(){
 const gallery=document.getElementById('work-gallery');
 const previous=document.querySelector('.gallery-prev');
 const next=document.querySelector('.gallery-next');
 if(!gallery||!previous||!next)return;
 previous.hidden=false;next.hidden=false;
 gallery.classList.add('has-controls');
 const refresh=()=>{
  previous.disabled=gallery.scrollLeft<=2;
  next.disabled=gallery.scrollLeft>=gallery.scrollWidth-gallery.clientWidth-2;
 };
 function step(direction){
  const card=gallery.firstElementChild;
  if(!card)return;
  const gap=parseFloat(getComputedStyle(gallery).columnGap)||0;
  const scrollAmount=card.offsetWidth+gap;
  gallery.scrollBy({left:direction*scrollAmount,behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
 }
 previous.addEventListener('click',()=>step(-1));
 next.addEventListener('click',()=>step(1));
 gallery.addEventListener('scroll',refresh,{passive:true});
 window.addEventListener('resize',refresh);
 if('ResizeObserver' in window)new ResizeObserver(refresh).observe(gallery);
 refresh();
})();

// Contato não clínico: prepara a mensagem localmente e abre o WhatsApp.
(function(){
 const serviceForm=document.getElementById('services-form');
 const button=document.getElementById('services-submit');
 const feedback=document.getElementById('services-status');
 if(!serviceForm||!button||!feedback)return;
 button.disabled=false;
 serviceForm.addEventListener('submit',event=>{
  event.preventDefault();
  if(!serviceForm.reportValidity())return;
  const entries=new FormData(serviceForm);
  const labels=[['Nome','nome'],['Serviço','servico'],['Instituição ou organização','instituicao'],['Proposta','proposta']];
  const details=labels.flatMap(([label,key])=>{
   const value=String(entries.get(key)||'').trim();
   return value?[label+': '+value]:[];
  });
  const message='Oiê, Bianca! Gostaria de conversar sobre seus outros serviços profissionais.\n\n'+details.join('\n');
  feedback.textContent='Mensagem preparada. Revise e envie pelo WhatsApp.';
  window.location.href='https://wa.me/5562983444914?text='+encodeURIComponent(message);
 });
})();
