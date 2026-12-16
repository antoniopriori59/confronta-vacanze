/* App iPhone di Confronta Vacanze: schermate dell'app (mete, scheda, le mie mete, avvisi).
   Dati e regole di calcolo vengono da motore.js (estratto dal sito); i prezzi aggiornati da /api/dati. */
(function(){
'use strict';
const BASE='https://confrontavacanze.it';
const C=window.Capacitor||{},P=C.Plugins||{};
const el=id=>document.getElementById(id);
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const slug=t=>t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const ls={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const tocco=()=>{try{P.Haptics&&P.Haptics.impact({style:'LIGHT'})}catch(e){}};
function avviso(t){const d=document.createElement('div');d.className='toast';d.textContent=t;document.body.appendChild(d);setTimeout(()=>d.remove(),2600)}
const euro=n=>eur(n).replace('€ ','')+' €';
const MESI3=['gen','feb','mar','apr','mag','giu','lug','ago','set','ott','nov','dic'];
const CHEV='<svg class="chev" viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg>';

/* ---------- Dati ---------- */
let apt=ls.get('cv_apt','MXP');if(!APT.some(a=>a.c===apt))apt='MXP';
function applica(j){if(!j)return;if(j.META&&Object.keys(j.META).length)META=j.META;if(j.PREZZI&&Object.keys(j.PREZZI).length)PREZZI=j.PREZZI;if(j.CAL)CAL=j.CAL;if(j.CALM)CALM=j.CALM;if(j.RIL&&j.RIL.data)RIL=j.RIL}
async function carica(){
  const c=ls.get('cv_dati',null);if(c)applica(c.j);
  try{const r=await fetch(BASE+'/api/dati',{cache:'no-store'});if(!r.ok)throw 0;const j=await r.json();applica(j);ls.set('cv_dati',{t:Date.now(),j});el('offline').hidden=true}
  catch(e){el('offline').hidden=false}
}
const lun=d=>{const x=new Date(d);x.setHours(12,0,0,0);x.setDate(x.getDate()-((x.getDay()+6)%7));return iso(x)};
function settimane(k,a){const c=(CAL[k]||{})[a]||{},oggi=lun(new Date()),max=new Date();max.setMonth(max.getMonth()+3);const mx=iso(max);return Object.keys(c).filter(w=>w>=oggi&&w<=mx).sort()}
function minSett(k,a,w){const o=((CAL[k]||{})[a]||{})[w]||{};let m=Infinity;for(const op in o){const p=+o[op].p;if(p>0&&p<m)m=p}return m}
function prezzoDa(k,a){let m=Infinity;for(const w of settimane(k,a))m=Math.min(m,minSett(k,a,w));if(!isFinite(m)&&a==='MXP'){for(const op in (PREZZI[k]||{})){const p=+PREZZI[k][op].p;if(p>0&&p<m)m=p}}return isFinite(m)?Math.round(m/2):null}
const tipo=k=>{const t=TIPI.find(x=>x[2].includes(k));return t?t[0]:''};
const nomeApt=c=>(APT.find(a=>a.c===c)||{n:c}).n;
const citta=c=>nomeApt(c).split(' ')[0];

/* ---------- Statistiche anonime (contatore del sito, senza cookie) ---------- */
function conta(t,a,b,c){try{fetch(BASE+'/api/conta',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({t,a,b,c,app:1})}).catch(()=>{})}catch(e){}}

/* ---------- Navigazione ---------- */
let vista='mete',scheda=null;
function mostra(v){vista=v;['mete','mie','avvisi'].forEach(x=>el('v-'+x).hidden=x!==v);document.querySelectorAll('#tab button').forEach(b=>b.classList.toggle('on',b.dataset.v===v));
  if(v==='mie')disegnaMie();if(v==='avvisi')disegnaAvvisi()}
el('tab').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;tocco();chiudiScheda();mostra(b.dataset.v);el('v-'+b.dataset.v).scrollTop=0});

/* ---------- Mete ---------- */
function segm(box,val,cb){box.innerHTML=APT.map(a=>`<button data-c="${a.c}" class="${a.c===val?'on':''}">Da ${esc(citta(a.c))}</button>`).join('');box.onclick=e=>{const b=e.target.closest('button');if(!b)return;tocco();cb(b.dataset.c)}}
function disegnaMete(){
  segm(el('apt'),apt,c=>{apt=c;ls.set('cv_apt',c);disegnaMete()});
  const f=el('q').value.trim().toLowerCase();
  const riga=k=>{const p=prezzoDa(k,apt);return `<button class="riga" data-k="${k}"><div class="tx"><b>${esc(META[k].n)}</b><small>${p?'da '+euro(p)+' a persona':'Vedi le proposte'}</small></div>${CHEV}</button>`};
  const usate=new Set();let h='';
  for(const [t,,ks] of TIPI){const v=ks.filter(k=>META[k]&&(!f||META[k].n.toLowerCase().includes(f)));v.forEach(k=>usate.add(k));if(v.length)h+=`<div class="gruppo"><h2>${esc(t)}</h2><div class="lista">${v.map(riga).join('')}</div></div>`}
  const altre=Object.keys(META).filter(k=>!usate.has(k)&&(!f||META[k].n.toLowerCase().includes(f)));if(altre.length)h+=`<div class="gruppo"><h2>Altre mete</h2><div class="lista">${altre.map(riga).join('')}</div></div>`;
  el('elenco').innerHTML=h||'<p class="vuoto">Nessuna meta trovata.</p>';
  el('ril').textContent=`Prezzi "a partire da" a persona, volo e soggiorno (2 adulti, 7 notti), rilevati sui siti dei tour operator. Aggiornamento del ${RIL.data}.`;
}
el('q').addEventListener('input',disegnaMete);
el('elenco').addEventListener('click',e=>{const b=e.target.closest('.riga');if(b){tocco();apriScheda(b.dataset.k,apt,'Mete')}});

/* ---------- Scheda della meta ---------- */
let sApt='MXP',sSett=null;
function apriScheda(k,a,da){if(!META[k])return;scheda=k;sApt=a||apt;sSett=null;el('ind_t').textContent=da||'Mete';el('v-scheda').hidden=false;el('v-scheda').scrollTop=0;disegnaScheda();conta('ricerca',META[k].n,nomeApt(sApt),'')}
function chiudiScheda(){scheda=null;el('v-scheda').hidden=true}
el('indietro').addEventListener('click',()=>{tocco();chiudiScheda();if(vista==='mie')disegnaMie()});
function disegnaScheda(){
  const k=scheda,m=META[k];el('s_tit').textContent=m.n;el('s_tipo').textContent=tipo(k);
  segm(el('s_apt'),sApt,c=>{sApt=c;sSett=null;disegnaScheda()});
  const ws=settimane(k,sApt);if(!sSett||!ws.includes(sSett))sSett=ws.reduce((b,w)=>minSett(k,sApt,w)<minSett(k,sApt,b)?w:b,ws[0]||null);
  el('s_sett').innerHTML=ws.map(w=>{const d=new Date(w+'T12:00:00'),p=minSett(k,sApt,w);return `<button data-w="${w}" class="${w===sSett?'on':''}"><b>${d.getDate()} ${MESI3[d.getMonth()]}</b><small>${isFinite(p)?'da '+euro(Math.round(p/2)):'—'}</small></button>`}).join('')||'<p class="nota">Nessun prezzo rilevato nei prossimi 3 mesi da questo aeroporto.</p>';
  {const on=el('s_sett').querySelector('.on');if(on)requestAnimationFrame(()=>{const b=el('s_sett');b.scrollLeft=on.offsetLeft-b.clientWidth/2+on.offsetWidth/2})}
  const q={meta:k,apt:sApt,data:sSett||lun(new Date(Date.now()+30*864e5)),notti:'7',adulti:'2'};
  const o=((CAL[k]||{})[sApt]||{})[sSett]||{};
  const L=links(q).map(l=>({l,r:o[l.op]||null})).sort((x,y)=>((x.r?+x.r.p:Infinity)-(y.r?+y.r.p:Infinity))||x.l.op.localeCompare(y.l.op,'it'));
  el('s_prop').innerHTML='<h2 class="sez">Proposte dei tour operator</h2>'+L.map(({l,r})=>`<div class="prop"><div class="op"><b>${esc(l.op)}</b>${r?`<span class="pz">${euro(Math.round(r.p/2))}</span>`:''}</div>
    ${r?`<div class="pp">a persona, volo e soggiorno</div><div class="hn">${esc(r.h)}</div><div class="dt">Partenza ${esc(r.d)} da ${esc(nomeApt(sApt))}</div>`:`<div class="no">${l.u?'Per questa settimana non abbiamo un prezzo rilevato: lo trovi sul sito del tour operator.':esc(l.nota)}</div>`}
    ${l.u?`<button class="vai${r?'':' sec'}" data-u="${esc(l.u)}" data-op="${esc(l.op)}">Vedi le offerte ${esc(l.op)}</button>`:''}</div>`).join('');
  const mi=new Date().getMonth(),tm=m.tm||[],mare=(EXTRA[k]||{}).mare||[];
  el('s_clima').innerHTML=tm.map((t,i)=>`<div class="${i===mi?'ora':''}">${MESI3[i]}<b>${t}°</b>${mare[i]?`<span title="mare">🌊${mare[i]}°</span>`:''}</div>`).join('');
  el('s_nota').textContent=`Prezzi "a partire da" rilevati sui siti dei tour operator (aggiornamento del ${RIL.data}). Ogni proposta è diversa per albergo e trattamento: il prezzo aggiornato è quello sul sito del tour operator, dove si prenota. Temperature: massime medie dell'aria e del mare.`;
  const mie=ls.get('cv_mie',[]);el('b_salva').classList.toggle('on',mie.some(x=>x.meta===k&&x.apt===sApt));
}
el('s_sett').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;tocco();sSett=b.dataset.w;disegnaScheda()});
el('s_prop').addEventListener('click',e=>{const b=e.target.closest('.vai');if(!b)return;const u=b.dataset.u;let h='';try{h=new URL(u).hostname.replace(/^www\./,'')}catch(_){}conta('clic',h,META[scheda].n,nomeApt(sApt));
  if(P.Browser)P.Browser.open({url:u,presentationStyle:'fullscreen'}).catch(()=>window.open(u,'_blank'));else window.open(u,'_blank')});
el('b_cond').addEventListener('click',async()=>{tocco();const m=META[scheda],p=prezzoDa(scheda,sApt),url=BASE+'/vacanze/'+slug(m.n);const text=`Vacanze ${m.n}: le proposte di 8 tour operator${p?', da '+euro(p)+' a persona':''}.`;
  try{if(P.Share)await P.Share.share({title:'Confronta Vacanze',text,url,dialogTitle:'Condividi'});else if(navigator.share)await navigator.share({title:'Confronta Vacanze',text,url})}catch(e){}});

/* ---------- Le mie mete (salvate sul telefono) ---------- */
el('b_salva').addEventListener('click',()=>{tocco();const mie=ls.get('cv_mie',[]),i=mie.findIndex(x=>x.meta===scheda&&x.apt===sApt);
  if(i>=0){mie.splice(i,1);avviso('Tolta da Le mie mete')}else{mie.unshift({meta:scheda,apt:sApt,pz:prezzoDa(scheda,sApt),il:new Date().toISOString().slice(0,10)});avviso('Salvata in Le mie mete')}
  ls.set('cv_mie',mie);el('b_salva').classList.toggle('on',i<0)});
function disegnaMie(){
  const mie=ls.get('cv_mie',[]).filter(x=>META[x.meta]);
  if(!mie.length){el('mie').innerHTML=`<div class="vuoto"><svg viewBox="0 0 24 24"><path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/></svg><b>Nessuna meta salvata</b>Apri una meta e tocca la stella: la ritrovi qui con il prezzo da cui è partita, anche senza internet.</div>`;return}
  el('mie').innerHTML='<div class="lista">'+mie.map((x,i)=>{const p=prezzoDa(x.meta,x.apt),d=x.pz&&p?p-x.pz:0;
    const var_=d?`<span class="${d>0?'su':'giu'}">${d>0?'▲':'▼'} ${euro(Math.abs(d))}</span> rispetto a quando l'hai salvata`:x.pz?'Stesso prezzo di quando l\'hai salvata':'';
    return `<div class="riga" data-i="${i}"><button class="tx" data-apri="${i}" style="text-align:left"><b>${esc(META[x.meta].n)}</b><small>Da ${esc(citta(x.apt))}${p?' · da '+euro(p)+' a persona':''}</small><small>${var_}</small></button><button class="x" data-del="${i}" aria-label="Togli"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div>`}).join('')+'</div><p class="nota">Le mete salvate restano su questo iPhone. I prezzi sono quelli dell\'ultimo aggiornamento scaricato.</p>';
}
el('mie').addEventListener('click',e=>{const a=e.target.closest('[data-apri]'),d=e.target.closest('[data-del]');const mie=ls.get('cv_mie',[]).filter(x=>META[x.meta]);
  if(d){tocco();mie.splice(+d.dataset.del,1);ls.set('cv_mie',mie);disegnaMie();return}
  if(a){tocco();const x=mie[+a.dataset.apri];apriScheda(x.meta,x.apt,'Le mie mete')}});

/* ---------- Avvisi prezzo (notifiche) ---------- */
let TOK=ls.get('cv_tok',null);
async function api(o){const r=await fetch(BASE+'/api/avvisi',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(o)});return r.json()}
async function token(){if(TOK)return TOK;const N=P.PushNotifications;if(!N)throw new Error('no');let st=await N.checkPermissions();if(st.receive!=='granted')st=await N.requestPermissions();if(st.receive!=='granted')throw new Error('permesso');
  TOK=await new Promise((ok,ko)=>{N.addListener('registration',t=>ok(t.value));N.addListener('registrationError',e=>ko(e));N.register()});ls.set('cv_tok',TOK);return TOK}
async function disegnaAvvisi(){
  const box=el('avvisi');
  const vuoto=`<div class="vuoto"><svg viewBox="0 0 24 24"><path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15zM10 20.5a2 2 0 0 0 4 0"/></svg><b>Nessun avviso attivo</b>Apri una meta e tocca la campanella: scegli la cifra e ti mandiamo una notifica quando una proposta scende sotto quel prezzo.</div>`;
  if(!TOK){box.innerHTML=vuoto;return}
  box.innerHTML='<p class="nota">Caricamento…</p>';
  const j=await api({azione:'elenco',token:TOK}).catch(()=>null);
  if(!j||!j.avvisi){box.innerHTML='<p class="vuoto">Per vedere gli avvisi serve la connessione a internet.</p>';return}
  if(!j.avvisi.length){box.innerHTML=vuoto;return}
  box.innerHTML='<div class="lista">'+j.avvisi.map(x=>{const m=META[x.meta];return `<div class="riga"><button class="tx" data-meta="${esc(x.meta)}" data-apt="${esc(x.apt)}" style="text-align:left"><b>${esc(m?m.n:x.meta)}</b><small>Da ${esc(citta(x.apt))} · sotto ${euro(Math.round(x.soglia/2))} a persona</small></button><button class="x" data-id="${x.id}" aria-label="Elimina avviso"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div>`}).join('')+'</div><p class="nota">Controlliamo i prezzi una volta a settimana: se una proposta scende sotto la cifra scelta ricevi una notifica.</p>';
}
el('avvisi').addEventListener('click',async e=>{const d=e.target.closest('[data-id]'),a=e.target.closest('[data-meta]');
  if(d){tocco();await api({azione:'elimina',token:TOK,id:+d.dataset.id}).catch(()=>{});disegnaAvvisi();return}
  if(a&&META[a.dataset.meta]){tocco();apriScheda(a.dataset.meta,a.dataset.apt,'Avvisi')}});
let soglia=500;
const passo=v=>v<1000?10:v<3000?50:100;
function apriFoglio(){const p=prezzoDa(scheda,sApt)||500;soglia=Math.max(50,Math.round(p*0.9/10)*10);el('f_sott').textContent=`${META[scheda].n} da ${nomeApt(sApt)}`;el('f_val').textContent=euro(soglia);
  el('f_msg').textContent="Prezzo a persona (2 adulti, 7 notti). Ricevi una notifica dopo l'aggiornamento settimanale dei prezzi, se una proposta scende sotto questa cifra.";el('velo').hidden=false;el('foglio').hidden=false}
function chiudiFoglio(){el('velo').hidden=true;el('foglio').hidden=true}
el('b_avv').addEventListener('click',()=>{tocco();apriFoglio()});
el('velo').addEventListener('click',chiudiFoglio);el('f_annulla').addEventListener('click',chiudiFoglio);
el('f_meno').addEventListener('click',()=>{tocco();soglia=Math.max(50,soglia-passo(soglia));el('f_val').textContent=euro(soglia)});
el('f_piu').addEventListener('click',()=>{tocco();soglia=Math.min(25000,soglia+passo(soglia));el('f_val').textContent=euro(soglia)});
el('f_ok').addEventListener('click',async()=>{try{const t=await token();const j=await api({azione:'crea',token:t,meta:scheda,apt:sApt,soglia:soglia*2});
  if(j.ok){chiudiFoglio();avviso('Avviso attivato')}else el('f_msg').textContent=j.errore||"Non è stato possibile attivare l'avviso."}
  catch(e){el('f_msg').textContent=String(e&&e.message)==='permesso'?'Per ricevere gli avvisi consenti le notifiche a Confronta Vacanze in Impostazioni > Notifiche.':'Serve la connessione a internet per attivare l\'avviso.'}});
try{P.PushNotifications&&P.PushNotifications.addListener('pushNotificationActionPerformed',n=>{const d=(n.notification&&n.notification.data)||{};if(d.meta&&META[d.meta]){mostra('avvisi');apriScheda(d.meta,d.apt||apt,'Avvisi')}})}catch(e){}

/* ---------- Avvio ---------- */
disegnaMete();
carica().then(()=>{disegnaMete();if(scheda)disegnaScheda();if(vista==='mie')disegnaMie()});
conta('arrivo','app','/app','');
document.addEventListener('visibilitychange',()=>{if(!document.hidden)carica().then(()=>{disegnaMete();if(scheda)disegnaScheda();if(vista==='mie')disegnaMie()})});
})();
