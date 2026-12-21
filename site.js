const menu=document.querySelector('.menu-button');
const nav=document.getElementById('navigation');
menu.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')==='true';menu.setAttribute('aria-expanded',String(!open));nav.classList.toggle('open',!open)});
nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{menu.setAttribute('aria-expanded','false');nav.classList.remove('open')}));
document.getElementById('load-player').addEventListener('click',function(){
 const frame=document.createElement('iframe');
 frame.src='https://open.spotify.com/embed/show/11rYkAd8Q8EpCFMjgDwzNb';
 frame.title='Episódios do Psicologia em Cena no Spotify';
 frame.allow='encrypted-media; fullscreen; picture-in-picture';
 frame.loading='lazy';
 document.getElementById('spotify-player').append(frame);
 this.hidden=true;
});
const form=document.getElementById('intake-form');
const status=document.getElementById('form-status');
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

// Animação de entrada progressiva. Sem JavaScript ou com movimento reduzido,
// o conteúdo permanece normalmente visível e todos os links continuam acessíveis.
(function(){
 if(!('IntersectionObserver' in window)||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const selectors=[
  '.intro-duo > section','.audience-copy','.topics h3','.topic-grid li',
  '.work .display','.work-grid .polaroid','.work-secondary .polaroid',
  '.podcast-cover','.podcast-copy','.writing > div',
  '.faq-intro','.faq-panel','.contact-intro','.contact .form'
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
