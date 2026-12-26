'use strict';
const $=s=>document.querySelector(s), on=(s,f)=>$(s)?.addEventListener('click',f);
const vol=+document.body.dataset.vol,num=+document.body.dataset.num,dialog=$('dialog'),panel=$('#panel');
function legacy(){
 const h=location.hash.slice(1);
 if(vol&&/^(poema-\d+|notas|capa)$/.test(h)){
 if(h.startsWith('poema')&&!catalog[+h.slice(6)-1])return;
 location.replace(h==='capa'?'./':h+'.html')
 }else if(!vol)$('#'+({poemas:'livros','sobre-autor':'autor',inicio:'main',contato:'contato'}[h]||'none'))?.scrollIntoView()
}
legacy();window.addEventListener('hashchange',legacy);
let timer;
function msg(s){$('output').textContent=s;clearTimeout(timer);timer=setTimeout(()=>$('output').textContent='',4400)}
function read(k,d){try{return JSON.parse(localStorage.getItem('cafe:'+k))??d}catch{return d}}
function save(k,d){try{localStorage.setItem('cafe:'+k,JSON.stringify(d))}catch{msg('Armazenamento local indisponível')}}
function show(label,html){
 dialog.setAttribute('aria-label',label);
 panel.replaceChildren();
 if(typeof html==='string')panel.innerHTML=html;
 else panel.append(html);
 if(!dialog.open)dialog.showModal();
 dialog.scrollTop=0
}
dialog.addEventListener('close',()=>{if(!dialog.open)panel.replaceChildren()});
function anchor(el,u,t){let a=document.createElement('a');a.href=u;a.textContent=t;el.append(a);return a}
const url=(v,n)=>'../um-poema-um-cafe---vol-'+v+'/poema-'+n+'.html';
const key=vol+'-'+num;
function list(el,items,empty='Nenhum poema encontrado.'){
 el.replaceChildren();
 for(const p of items){
 let a=anchor(el,p.u,'Vol. '+p.v+' · '+p.t);
 if(a.pathname===location.pathname)a.setAttribute('aria-current','page')
 }
 if(!items.length)el.textContent=empty
}
function resume(){
 for(let v of [vol,1,2,3]){
 const el=$(v===vol?'#resume':'#resume'+v),p=read('last'+v,null);
 if(el&&p){el.replaceChildren();anchor(el,url(p.v,p.n),'Continuar · '+p.t+' ('+p.n+'/'+(p.v===3?41:42)+')')}
 }
}
window.addEventListener('pageshow',resume);
if(num){
 let item={v:vol,n:num,t:catalog[num-1].t};
 for(let v of [vol,0])save('last'+v,item);
 save('recent',[item,...read('recent',[]).filter(p=>p.v!==vol||p.n!==num)].slice(0,30));
 function mark(){let yes=!!read('favorites',{})[key];$('#fav').textContent=yes?'♥ Favorito':'♡ Favoritar';$('#fav').setAttribute('aria-pressed',yes)}
 mark();window.addEventListener('pageshow',mark);
 on('#fav',()=>{let f=read('favorites',{});if(f[key])delete f[key];else f[key]=item;save('favorites',f);mark()});
 let x,y;
 $('.verse').addEventListener('touchstart',e=>{x=e.touches.length===1?e.touches[0].clientX:null;y=e.touches[0].clientY},{passive:true});
 $('.verse').addEventListener('touchend',e=>{let dx=e.changedTouches[0].clientX-x;if(x!=null&&!e.touches.length&&!getSelection().toString()&&Math.abs(dx)>95&&Math.abs(e.changedTouches[0].clientY-y)<40)$(dx<0?'[rel=next]':'[rel=prev]').click();x=null});
 document.addEventListener('keydown',e=>{if(dialog.open||e.target.matches('input,select,button')||e.altKey||e.ctrlKey||e.metaKey)return;if(e.key==='ArrowRight')$('[rel=next]').click();if(e.key==='ArrowLeft')$('[rel=prev]').click()});
 const play=$('#listen'),stop=$('#stop');
 for(const option of $('#speed').options){
 option.value=option.value;
 option.textContent=option.value.replace('.',',')+'×'
 }
 if(!window.speechSynthesis){play.hidden=$('#speed').hidden=true}
 else{
 let active=false,paused=false,parts=[],generation=0;
 function reset(){generation++;speechSynthesis.cancel();active=paused=false;play.textContent='Ouvir';stop.hidden=true}
 function speak(id){
 if(id!==generation)return;
 if(!parts.length)return reset();
 let u=new SpeechSynthesisUtterance(parts.shift());u.lang='pt-BR';u.rate=+$('#speed').value;
 u.onend=()=>speak(id);u.onerror=()=>{if(id===generation){reset();msg('Voz indisponível neste navegador.')}};speechSynthesis.speak(u)
 }
 on('#listen',()=>{if(!active){parts=$('.verse').innerText.split(/\n+/).filter(s=>s.trim());active=true;stop.hidden=false;speak(++generation)}
 else{paused=!paused;paused?speechSynthesis.pause():speechSynthesis.resume()}
 play.textContent=paused?'Continuar':'Pausar'});
 on('#stop',reset);window.addEventListener('pagehide',reset)
 }
}
if(!vol){
 let today=new Date(),p=catalog[Math.floor(Date.UTC(today.getFullYear(),today.getMonth(),today.getDate())/86400000)%catalog.length];
 $('#daily').innerHTML='<small>Poema do dia</small>';anchor($('#daily'),p.u,p.t+' · Volume '+p.v+' →');
 on('#random',()=>location.assign(catalog[Math.floor(Math.random()*catalog.length)].u))
}
function search(){
 show('Buscar por título ou verso','<label>Buscar por título ou verso<input type="search" placeholder="Digite uma palavra"></label><div id="results"></div>');
 const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
 const input=panel.querySelector('input[type=search]');input.oninput=()=>list($('#results'),catalog.filter(p=>norm(p.t+' '+p.q).includes(norm(input.value.trim()))));input.oninput();input.focus()
}
on('#search',search);on('.index',search);
on('#shelf',()=>{
 show('Minha estante','<h2>Minha estante</h2><p>Salva neste navegador.</p><h3>Favoritos</h3><div id="f"></div><h3>Recentes</h3><div id="r"></div>');
 for(const [id,arr] of [['#f',Object.values(read('favorites',{}))],['#r',read('recent',[])]])list($(id),arr.map(p=>({...p,u:url(p.v,p.n)})),id==='#f'?'Você ainda não favoritou nenhum poema.':'Você ainda não leu nenhum poema.')
});
on('#zoom',()=>{
 const cover=$('#zoom img').cloneNode();
 cover.style.cssText='display:block;height:auto;max-height:70dvh;object-fit:contain';
 show(cover.alt,cover)
});
let settings=read('settings',{theme:'papel',size:21,line:1.65});
function apply(){
 const r=document.documentElement;r.dataset.theme=settings.theme;r.style.setProperty('--size',settings.size+'px');r.style.setProperty('--line',settings.line)
}
apply();window.addEventListener('pageshow',()=>{settings=read('settings',settings);apply()});
on('#prefs',()=>{
 show('Configurações de leitura','<h2>Leitura</h2><label>Tema <select id="theme"><option value="papel">Papel</option><option value="claro">Claro</option><option value="noite">Noturno</option></select></label><label>Tamanho da letra<input id="size" type="range" min="17" max="36"></label><label>Espaço entre linhas<input id="line" type="range" min="1.25" max="2.25" step=".05"></label><p class="verse">Um poema, um café...</p><button id="full">Alternar tela cheia</button>');
 for(let k of ['theme','size','line']){let a=$('#'+k);a.value=settings[k];a.oninput=()=>{settings[k]=a.value;apply();save('settings',settings)}}
 $('#full').hidden=!document.fullscreenEnabled;
 on('#full',()=>{dialog.close();(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>msg('Tela cheia indisponível'))})
});
on('#share',async()=>{try{if(navigator.share)await navigator.share({title:document.title,url:location.href});else{await navigator.clipboard.writeText(location.href);msg('Link copiado')}}catch(e){if(e.name!=='AbortError')prompt('Copie o endereço',location.href)}});
if('serviceWorker' in navigator){
 const reg=navigator.serviceWorker.register('sw.js').catch(()=>null);
 on('#offline',async()=>{
 let btn=$('#offline');btn.disabled=true;btn.textContent='Salvando…';
 try{
 if(!await reg)throw Error();
 const ready=await navigator.serviceWorker.ready,c=new MessageChannel();
 c.port1.onmessage=e=>{btn.disabled=false;btn.textContent=e.data?'Salvo offline · atualizar':'Tentar salvar novamente'};
 ready.active.postMessage('save',[c.port2])
 }catch{btn.disabled=false;btn.textContent='Modo offline indisponível'}
 })
}else $('#offline').hidden=true;
