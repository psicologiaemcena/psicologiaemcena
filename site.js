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
