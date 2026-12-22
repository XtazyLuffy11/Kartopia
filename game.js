(()=>{'use strict';
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=n=>Math.round(n).toLocaleString('fr-FR');
const pc=(x,d=1)=>x.toLocaleString('fr-FR',{minimumFractionDigits:0,maximumFractionDigits:d});
const f1=x=>Math.round(x*10)/10;
const hsl=(h,s,l,a=1)=>`hsla(${Math.round(((h%360)+360)%360)},${s}%,${l}%,${a})`;
const uid=()=>Math.random().toString(36).slice(2,9);

/* ---------- Données ---------- */
const RAR={
  C:{k:'C',name:'Commune',w:62,base:4,gems:1},
  U:{k:'U',name:'Peu commune',w:24,base:12,gems:2},
  R:{k:'R',name:'Rare',w:10,base:40,gems:3},
  E:{k:'E',name:'Épique',w:3.2,base:150,gems:4},
  L:{k:'L',name:'Légendaire',w:0.8,base:600,gems:5}
};
const ORDER=['C','U','R','E','L'];
const NONC=ORDER.slice(1).reduce((a,k)=>a+RAR[k].w,0); // 38
const SETS=[
 {key:'astre',name:'Forge Astrale',tag:'Survie spatiale en équipage',hue:200,a:'#5ad1ff',b:'#0b2340',c:'#1c4a7a',cards:[
  ['Mécano Brindille','C','h','Répare tout, sauf ses propres erreurs.'],
  ['Cadette Lumen','C','h','Première sortie dans le vide. Premier hublot fêlé.'],
  ['Drone Pépin','C','b','Livre le courrier entre deux astéroïdes.'],
  ['Cuistot Képlo','C','h','Sa soupe est radioactive, mais délicieuse.'],
  ['Vigie Marnie','C','h','Voit tout. Ne dit presque rien.'],
  ['Robot Crouton','C','b','Programmé pour trier. Rêve de danser.'],
  ['Contrebandier Tarn','U','h','Son cargo n\'a jamais été contrôlé. Jamais.'],
  ['Pilote Zéphyr','U','h','Vole à l\'oreille, juste sous les radars.'],
  ['Navigatrice Ouïa','U','h','Lit les cartes stellaires comme des recettes.'],
  ['Garde Bolt','U','b','Cent portes à surveiller, zéro pause café.'],
  ['Docteure Okoye-7','R','h','Soigne l\'équipage, et parfois les machines.'],
  ['Capitaine Vesper','R','h','Elle n\'a jamais perdu un vaisseau. Seulement égaré.'],
  ['Archiviste Nyx','R','e','Garde la mémoire de mille étoiles éteintes.'],
  ['Reine Hélia','E','h','Règne sur sept stations et une rancune.'],
  ['Le Vide Rampant','E','e','Il avance. Tout le reste recule.'],
  ['Aïon, l\'Étoile Forgée','L','e','Le premier feu, plié en forme de vaisseau.']]},
 {key:'sylve',name:'Sylve d\'Ombre',tag:'Quêtes dans une forêt vivante',hue:135,a:'#7fdc8a',b:'#0f2a1a',c:'#2a6b3d',cards:[
  ['Bûcheron Mousse','C','h','Ne coupe que ce qui repousse.'],
  ['Apprentie Ronce','C','h','Ses sortilèges accrochent un peu.'],
  ['Lutin Pissenlit','C','a','Disparaît au moindre souffle.'],
  ['Hérisson Gardien','C','a','Petit, piquant, très sérieux.'],
  ['Meunière Aubépine','C','h','Sa farine soigne les rhumes.'],
  ['Corbeau Messager','C','a','Livre toujours, même ce qu\'on ne veut pas lire.'],
  ['Chasseur Brume','U','h','Suit une piste qui n\'existe plus.'],
  ['Renard-Lune','U','a','Il vole l\'éclat de la lune, une nuit sur deux.'],
  ['Sorcière Ortie','U','h','Elle pique avant de saluer.'],
  ['Chevalier Rouille','U','h','Armure en miettes, honneur intact.'],
  ['Maëlys la Druidesse','R','h','Parle aux arbres, et ils répondent.'],
  ['Brisecorne le Cerf','R','a','Ses bois portent un petit village.'],
  ['Ancien Chêne','R','e','Il se souvient de la première pluie.'],
  ['Reine des Racines','E','h','Ce qui est sous terre lui appartient.'],
  ['Le Loup Sans Ombre','E','a','Même la nuit l\'évite.'],
  ['Yggra, Cœur de la Sylve','L','e','Quand elle respire, la forêt change de saison.']]},
 {key:'neon',name:'Néon Dojo',tag:'Arts martiaux dans une ville électrique',hue:320,a:'#ff4fa3',b:'#26092b',c:'#7a1f6e',cards:[
  ['Stagiaire Volt','C','h','Troisième jour, déjà deux portes cassées.'],
  ['Livreur Turbo','C','h','Livré en trois minutes, ou c\'est gratuit.'],
  ['Hackeuse Glitch','C','h','Un clic, et le distributeur crache des nouilles.'],
  ['Videur Maki','C','h','Pas de badge, pas d\'entrée. Pas de négociation.'],
  ['Cuistot Ramen-9','C','b','Bouillon réglé à la seconde près.'],
  ['Drone Kata','C','b','Répète la même figure depuis des mois.'],
  ['Ninja Pixelle','U','h','Disparaît entre deux images.'],
  ['Boxeur Chrome','U','h','Poings en alliage, cœur en caoutchouc.'],
  ['Moine Binaire','U','h','Il médite en zéros et en uns.'],
  ['DJ Katana','U','h','Ses beats tranchent le bruit de la ville.'],
  ['Maître Sakura-Zéro','R','h','Un seul pétale suffit à désarmer une armée.'],
  ['Yuna la Lame de Néon','R','h','Sa lame laisse une traîne rose dans la nuit.'],
  ['Shogun Overclock','R','b','Tourne à 200 %, dort à 0 %.'],
  ['L\'Oni de Câbles','E','e','Né d\'un nœud de fibres oublié sous la ville.'],
  ['Impératrice Quartz','E','h','Son trône est un serveur. Il ne s\'éteint jamais.'],
  ['Ryū-Prime, Dragon de Données','L','e','Chaque réseau de la ville tient dans son souffle.']]},
 {key:'abysses',name:'Abysses de Corail',tag:'Pirates des profondeurs',hue:18,a:'#ff9a62',b:'#062a33',c:'#0f6272',cards:[
  ['Mousse Bulle','C','h','Astique le pont depuis ce matin. Sous l\'eau.'],
  ['Crabe Cambusier','C','a','Pince tout ce qui traîne à bord.'],
  ['Pêcheuse Perle','C','h','Plonge pour une perle, ressort avec un trésor.'],
  ['Mouette Postale','C','a','Livre les lettres, mange les enveloppes.'],
  ['Tortue Cartographe','C','a','Dessine la carte au rythme de sa nage.'],
  ['Poulpe Cuistot','C','a','Huit bras, huit casseroles.'],
  ['Capitaine Algue','U','h','Sa barbe pousse plus vite que ses dettes.'],
  ['Harponneur Sel','U','h','Ne rate jamais sa cible, ni l\'occasion de s\'en vanter.'],
  ['Sirène Écume','U','h','Chante faux, mais personne n\'ose le dire.'],
  ['Forban Corail','U','h','Son trésor est un récif. Il le garde bien.'],
  ['Amirale Marée','R','h','Quand elle lève l\'ancre, les océans suivent.'],
  ['Kraken Timide','R','a','Énorme, redoutable, et très gêné d\'être vu.'],
  ['Le Cartographe des Gouffres','R','e','Il connaît des mers qui n\'existent pas encore.'],
  ['Reine Nacre','E','h','Sa couronne compte mille perles volées.'],
  ['Léviathan Doré','E','a','Il avale les tempêtes pour dîner.'],
  ['Abyssia, Lumière du Fond','L','e','La seule étoile qui brille sous l\'eau.']]}
];
const CARDS={},SET={};
SETS.forEach(s=>{SET[s.key]=s;s.list=s.cards.map((c,i)=>{const o={id:s.key+'-'+(i+1),set:s.key,i:i+1,name:c[0],r:c[1],k:c[2],t:c[3]};CARDS[o.id]=o;return o});s.total=s.list.length});
const BONUS_PER_CARD=25;
/* Packs perso : boosters/packs.js (généré par outils/generer-packs.py) */
(function(){
  const L=Array.isArray(window.KARTOPIA_PACKS)?window.KARTOPIA_PACKS:[];
  const enc=f=>String(f).split('/').map(encodeURIComponent).join('/');
  for(const p of L){
    try{
      if(!p||!p.cle||!Array.isArray(p.cartes)||!p.cartes.length)continue;
      const key='p_'+p.cle;if(SET[key])continue;
      let hh=0;for(let i=0;i<p.cle.length;i++)hh=(hh*31+p.cle.charCodeAt(i))%360;
      const dir='boosters/'+enc(p.dossier)+'/';
      const s={key,name:String(p.nom||p.dossier),tag:p.cartes.length+' cartes · pack perso',ext:true,
        a:`hsl(${hh} 85% 62%)`,b:`hsl(${hh} 55% 9%)`,c:`hsl(${(hh+10)%360} 50% 28%)`,
        pochette:p.pochette?dir+enc(p.pochette):'',dos:p.dos?dir+enc(p.dos):''};
      s.list=p.cartes.map((c,i)=>({id:key+'-'+c.id,set:key,i:i+1,name:String(c.nom),r:RAR[c.rarete]?c.rarete:'C',k:'x',t:'',img:dir+enc(c.fichier)}));
      s.total=s.list.length;SETS.push(s);SET[key]=s;s.list.forEach(c=>{CARDS[c.id]=c});
    }catch(e){}
  }
  SETS.forEach(s=>{s.present=ORDER.filter(k=>s.list.some(c=>c.r===k));s.bonus=s.total*BONUS_PER_CARD});
})();
const ALLIDS=Object.keys(CARDS);
function hash(s){let h=2166136261>>>0;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function rngOf(seed){let a=seed>>>0;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const BASE0={};ALLIDS.forEach(id=>{BASE0[id]=.85+(hash(id)%36)/100});
function slotP(c){
  const s=SET[c.set],n=s.list.filter(x=>x.r===c.r).length;
  const tot=s.present.reduce((a,k)=>a+RAR[k].w,0),nc=s.present.filter(k=>k!=='C'),totN=nc.reduce((a,k)=>a+RAR[k].w,0);
  const each=RAR[c.r].w/tot/n;
  const p5=c.r==='C'?0:nc.length?RAR[c.r].w/totN/n:each;
  return{each,any:1-Math.pow(1-each,4)*(1-p5)};
}

/* ---------- Réglages ---------- */
const KEY='kartopia.save.v1',FREE_MAX=3,FREE_MS=90*60*1000,STEP=15000,TAX=.08,PACK=100,BASE_SLOTS=4,SLOT_COSTS=[300,700,1500,3000];
const BUYERS=['Mira_88','Lucien','TomTom','Aya.k','Zélie','Bastien_C','PixelPaul','Noor','Capucine','Dédé','Inès','Ravi','Léna_B','Oscar'];

/* ---------- État ---------- */
function fresh(){const now=Date.now();return{v:1,mt:0,savedAt:0,coins:250,cards:{},isNew:{},free:{n:2,at:now+FREE_MS},listings:[],slots:BASE_SLOTS,log:[],cote:{},lastTick:now,opened:0,sold:0,earned:0,claimed:{}}}
function load(){try{const t=localStorage.getItem(KEY);if(!t)return null;const o=JSON.parse(t);return o&&o.v===1?Object.assign(fresh(),o):null}catch(e){return null}}
let state=load()||fresh();
function sanitize(){
  /* Les cartes d'un pack absent sont mises de côté (pas perdues) et reviennent si le pack revient. */
  const o=state.orph=state.orph||{cards:{},listings:[]};
  for(const k of Object.keys(state.cards||{}))if(!CARDS[k]){o.cards[k]=(o.cards[k]||0)+state.cards[k];delete state.cards[k]}
  for(const k of Object.keys(o.cards))if(CARDS[k]){state.cards[k]=(state.cards[k]||0)+o.cards[k];delete o.cards[k]}
  const keep=[];for(const l of state.listings||[]){if(l&&CARDS[l.cardId])keep.push(l);else if(l)o.listings.push(l)}
  state.listings=keep;
  o.listings=o.listings.filter(l=>{if(CARDS[l.cardId]){state.listings.push(l);return false}return true});
  for(const k of Object.keys(state.isNew||{}))if(!CARDS[k])delete state.isNew[k];
  state.log=(state.log||[]).filter(e=>e&&(e.k==='bonus'?!!SET[e.set]:!!CARDS[e.id]));
}
sanitize();
function ensureCote(){for(const id of ALLIDS)if(typeof state.cote[id]!=='number')state.cote[id]=BASE0[id]}
ensureCote();
/* Mettre true pour réafficher la boutique, la collection et le marché de cartes. */
const CARDS_ON=false;
const ui={tab:CARDS_ON?'shop':'games',setF:'all',stF:'all',rarF:'all'};
try{const u=JSON.parse(localStorage.getItem('kartopia.ui')||'null');
  if(u&&(CARDS_ON?['shop','col','games','board','cards','casino','farming','words','bonus','market','rank','friends']:['games','board','cards','casino','farming','words','bonus','rank','friends']).includes(u.tab)){ui.tab=u.tab;if((u.tab==='games'||u.tab==='words'||u.tab==='board'||u.tab==='cards'||u.tab==='casino')&&['dice','inv','snake','brick','pong','glide','rocks','blocks','cross','maze','memo','mine','c4','ttt','hang','mole','run','shoot','sok','bomb','def','pin','orb','pipe','chef','navy','cword','arrow','wsearch','garden','sudoku','lock','checkers','chess','wordle','anag','cryp','slide','lights','cats','mahj','soli','war','slots','roul','bj','hilo','vpok','keno','grat','dice','riff','plko','horse','coin','crash','bingo','wheel','pusher','claw'].includes(u.game))ui.game=u.game;else if(typeof u.game==='string'&&/^[a-z0-9]{2,12}$/.test(u.game))ui._g=u.game}}catch(e){}
const qty=id=>state.cards[id]||0;
const listedOf=id=>state.listings.reduce((a,l)=>a+(l.cardId===id?1:0),0);
const have=id=>qty(id)>0||listedOf(id)>0;
const value=id=>Math.max(1,Math.round(RAR[CARDS[id].r].base*state.cote[id]));
const ownedIn=s=>s.list.reduce((a,c)=>a+(have(c.id)?1:0),0);
const uniqueOwned=()=>ALLIDS.reduce((a,id)=>a+(have(id)?1:0),0);

let remoteRef=null,remoteDirty=false,saveT=0,inflight=false;
function save(meaningful){
  state.savedAt=Date.now();
  if(meaningful){state.mt=state.savedAt;remoteDirty=true;scheduleRemote()}
  try{localStorage.setItem(KEY,JSON.stringify(state))}catch(e){}
}
function scheduleRemote(){if(!remoteRef||saveT)return;saveT=setTimeout(pushRemote,1500)}
async function pushRemote(){
  if(saveT){clearTimeout(saveT);saveT=0}
  if(!remoteRef||!remoteDirty||inflight)return;
  inflight=true;remoteDirty=false;
  try{await remoteRef.set({json:JSON.stringify(state),mt:state.mt})}
  catch(e){if(['invalid_argument','revoked','not_granted','capability_disabled','capability_removed'].includes(e&&e.code))remoteRef=null;else{remoteDirty=true;saveT=setTimeout(pushRemote,10000)}}
  inflight=false;
  if(remoteDirty&&!saveT&&remoteRef)scheduleRemote();
}
async function initRemote(){
  try{
    if(!window.claude||!window.claude.use)return;
    const [user,db]=await Promise.all([window.claude.use('user'),window.claude.use('db')]);
    if(!user||!db)return;
    const id=await user.id();if(!id)return;
    const ref=db.doc('data/users/'+id+'/save');
    let snap=await ref.get();
    if(snap.metadata.fromCache){await new Promise(r=>setTimeout(r,3000));snap=await ref.get()}
    if(snap.metadata.fromCache)return;
    const d=snap.exists?snap.data():null;
    if(d&&typeof d.json==='string'){
      const r=JSON.parse(d.json);
      if(r&&r.v===1&&(r.mt||0)>(state.mt||0)){state=Object.assign(fresh(),r);sanitize();ensureCote();try{localStorage.setItem(KEY,JSON.stringify(state))}catch(e){};tick();dailyLogin();render();updateHud()}
    }
    remoteRef=ref;
    if(state.mt>0){remoteDirty=true;scheduleRemote()}
  }catch(e){}
}

/* ---------- Marché simulé ---------- */
function pSale(r){return r>3?0:.045*Math.min(3,Math.exp(-3*(r-.9)))}
function interest(r){if(r<=.8)return{l:'Vente éclair',d:4};if(r<=1.05)return{l:'Bon prix',d:3};if(r<=1.3)return{l:'Patience',d:2};if(r<=1.8)return{l:'Très lent',d:1};return{l:'Quasi invendable',d:0}}
function eta(r){const p=pSale(r);if(p<=0)return 'jamais';const min=STEP/p/60000;if(min<1.5)return 'en moins de 2 min';if(min<90)return `en ≈ ${Math.round(min)} min`;const h=min/60;if(h<30)return `en ≈ ${Math.round(h)} h`;return 'en plusieurs jours'}
const dots=d=>`<span class="dots" aria-hidden="true">${'●'.repeat(d)}${'○'.repeat(4-d)}</span>`;
function stepMarket(t,sales){
  for(const id of ALLIDS){const b=BASE0[id];let m=state.cote[id];m+=(b-m)*.03+(Math.random()-.5)*.045;state.cote[id]=Math.min(b*1.5,Math.max(b*.65,m))}
  for(let i=state.listings.length-1;i>=0;i--){
    const L=state.listings[i];const ratio=L.price/value(L.cardId);
    if(Math.random()<pSale(ratio)){
      const net=Math.floor(L.price*(1-TAX));
      state.coins+=net;state.sold++;state.earned+=net;
      const e={t,k:'sale',b:BUYERS[Math.floor(Math.random()*BUYERS.length)],id:L.cardId,price:L.price,net};
      state.log.unshift(e);state.listings.splice(i,1);sales.push(e);
    }
  }
  if(state.log.length>40)state.log.length=40;
}
let lastMarketRender=0;
function tick(){
  const now=Date.now(),sales=[];let ch=false;
  if(state.free.n<FREE_MAX){
    while(state.free.n<FREE_MAX&&now>=state.free.at){state.free.n++;state.free.at+=FREE_MS;ch=true}
    if(state.free.n>=FREE_MAX)state.free.at=now+FREE_MS;
  }
  let behind=Math.floor((now-state.lastTick)/STEP);
  if(behind>2880){state.lastTick=now-2880*STEP;behind=2880}
  for(let i=1;i<=behind;i++)stepMarket(state.lastTick+i*STEP,sales);
  state.lastTick+=behind*STEP;
  if(behind>0||ch)save(sales.length>0||ch);
  updateHud();
  if(sales.length){
    announce(sales);updateTabs();
    if(!SG&&ui.tab==='market'&&!editing())render();
  }else if(behind>0&&ui.tab==='market'&&now-lastMarketRender>30000&&!SG&&!editing())render();
}
function announce(sales){
  if(sales.length<=3){for(const e of sales)toast(`<b>${esc(e.b)}</b> a acheté ${esc(CARDS[e.id].name)} · <b class="up">+${fmt(e.net)}</b> <i class="coin"></i>`,'gold')}
  else{const tot=sales.reduce((a,e)=>a+e.net,0);toast(`${sales.length} ventes pendant votre absence · <b class="up">+${fmt(tot)}</b> <i class="coin"></i>`,'gold')}
}
const editing=()=>{const a=document.activeElement;return a&&a.tagName==='INPUT'};

/* ---------- Tirage ---------- */
function rollR(s,skipC){let list=s.present;if(skipC&&list.some(k=>k!=='C'))list=list.filter(k=>k!=='C');const tot=list.reduce((a,k)=>a+RAR[k].w,0);let x=Math.random()*tot;for(const k of list){x-=RAR[k].w;if(x<0)return k}return list[list.length-1]}
function drawBooster(s){const out=[];for(let i=0;i<5;i++){const r=rollR(s,i===4);const pool=s.list.filter(c=>c.r===r);out.push(pool[Math.floor(Math.random()*pool.length)])}return out}
function checkSets(){
  const msgs=[];
  for(const s of SETS){if(!state.claimed[s.key]&&s.list.every(c=>have(c.id))){state.claimed[s.key]=1;state.coins+=s.bonus;state.log.unshift({t:Date.now(),k:'bonus',set:s.key});msgs.push(`Collection « ${s.name} » complète : +${s.bonus} pièces`)}}
  return msgs;
}

/* ---------- Illustrations générées ---------- */
let UID=0;const ART_CACHE={};
const SKIN=['#f4cfb0','#e0ac7e','#c58a5b','#a06640','#7a4a2e','#5a3522'];
function backdrop(key,R,h,glow){
  let s='';
  if(key==='astre'){
    for(let i=0;i<34;i++)s+=`<circle cx="${f1(R()*200)}" cy="${f1(R()*130)}" r="${f1(.5+R()*1.1)}" fill="#fff" opacity="${(.3+R()*.6).toFixed(2)}"/>`;
    const px=30+R()*140,py=12+R()*34,pr=13+R()*15;
    s+=`<circle cx="${f1(px)}" cy="${f1(py)}" r="${f1(pr)}" fill="${hsl(h+40,50,42)}" opacity=".85"/><ellipse cx="${f1(px)}" cy="${f1(py)}" rx="${f1(pr*1.8)}" ry="${f1(pr*.34)}" fill="none" stroke="${hsl(h+40,70,72)}" stroke-width="1.4" opacity=".7" transform="rotate(-18 ${f1(px)} ${f1(py)})"/>`;
  }else if(key==='sylve'){
    for(let i=0;i<7;i++){const x=R()*210-10,w=20+R()*20,t=36+R()*44;
      s+=`<path d="M${f1(x)} 130 L${f1(x+w/2)} ${f1(130-t)} L${f1(x+w)} 130Z" fill="${hsl(h+10,40,8+R()*8)}"/>`;
      s+=`<path d="M${f1(x+3)} ${f1(130-t*.4)} L${f1(x+w/2)} ${f1(130-t*1.05)} L${f1(x+w-3)} ${f1(130-t*.4)}Z" fill="${hsl(h+10,42,12+R()*8)}"/>`}
    for(let i=0;i<12;i++)s+=`<circle cx="${f1(R()*200)}" cy="${f1(20+R()*90)}" r="${f1(.8+R()*.9)}" fill="${glow}" opacity="${(.5+R()*.5).toFixed(2)}"/>`;
  }else if(key==='neon'){
    s+=`<circle cx="${f1(60+R()*80)}" cy="52" r="30" fill="${glow}" opacity=".38"/>`;
    for(let i=0;i<9;i++){const x=i*24+R()*8-6,w=12+R()*12,t=20+R()*38;
      s+=`<rect x="${f1(x)}" y="${f1(90-t)}" width="${f1(w)}" height="${f1(t)}" fill="${hsl(h+20,45,7)}"/>`;
      if(R()<.7)s+=`<rect x="${f1(x+2)}" y="${f1(90-t+4)}" width="2" height="2" fill="${glow}" opacity=".8"/>`}
    s+=`<rect y="90" width="200" height="40" fill="${hsl(h+10,50,8)}"/>`;
    for(let i=0;i<6;i++){const y=92+i*i*1.3;s+=`<line x1="0" y1="${f1(y)}" x2="200" y2="${f1(y)}" stroke="${glow}" stroke-width=".6" opacity=".5"/>`}
    for(let i=-6;i<=6;i++)s+=`<line x1="${100+i*7}" y1="90" x2="${100+i*30}" y2="130" stroke="${glow}" stroke-width=".6" opacity=".45"/>`;
  }else{
    for(let i=0;i<4;i++){const x=R()*200;s+=`<polygon points="${f1(x)},0 ${f1(x+16)},0 ${f1(x+44)},130 ${f1(x-12)},130" fill="${glow}" opacity=".07"/>`}
    for(let i=0;i<14;i++)s+=`<circle cx="${f1(R()*200)}" cy="${f1(R()*130)}" r="${f1(1+R()*4)}" fill="none" stroke="#fff" stroke-width=".7" opacity="${(.2+R()*.35).toFixed(2)}"/>`;
    s+=`<path d="M0 118 Q30 108 60 116 T120 114 T200 111 V130 H0Z" fill="${hsl(h+10,35,9)}"/>`;
    for(let i=0;i<3;i++){const x=15+R()*170;s+=`<path d="M${f1(x)} 120 q-4 -14 2 -24 M${f1(x)} 120 q6 -12 12 -16" stroke="${hsl(h-20,70,55)}" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".8"/>`}
  }
  return s;
}
function gear(key,v,glow,h){
  if(key==='astre')return `<circle cx="100" cy="64" r="31" fill="#cfe9ff" opacity=".10"/><path d="M71 60 A30 30 0 0 1 129 60" fill="none" stroke="#eaf6ff" stroke-width="2" opacity=".65"/><path d="M80 44 Q86 38 96 36" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".7"/><ellipse cx="100" cy="94" rx="24" ry="6" fill="${glow}" opacity=".85"/>`+(v?`<path d="M128 40 L136 24" stroke="#cfd8ea" stroke-width="2"/><circle cx="136" cy="23" r="3" fill="${glow}"/>`:'');
  if(key==='sylve'){
    if(v===0){let s='';for(let i=0;i<7;i++){const ang=-70+i*23,a=ang*Math.PI/180,x=100+Math.sin(a)*21,y=48-Math.cos(a)*14;s+=`<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="4.5" ry="9" fill="${hsl(h+(i%2?10:-10),55,38+(i%3)*6)}" transform="rotate(${ang} ${f1(x)} ${f1(y)})"/>`}return s}
    return `<path d="M72 56 Q100 -4 128 56 Q100 46 72 56Z" fill="${hsl(h,40,22)}"/><path d="M70 56 Q100 46 130 56 L130 59 Q100 50 70 59Z" fill="${hsl(h,50,34)}"/>`;
  }
  if(key==='neon'){
    if(v===0)return `<rect x="76" y="59" width="48" height="11" rx="5.5" fill="${glow}" opacity=".92"/><rect x="76" y="59" width="48" height="11" rx="5.5" fill="none" stroke="#fff" stroke-width=".8" opacity=".7"/>`;
    return `<path d="M95 44 L100 16 L105 44Z" fill="${glow}"/><path d="M80 52 Q100 44 120 52" stroke="${glow}" stroke-width="3" fill="none"/>`;
  }
  if(v===0)return `<path d="M70 52 Q100 20 130 52 L124 56 Q100 40 76 56Z" fill="#1d1b26"/><path d="M76 56 Q100 40 124 56" stroke="${glow}" stroke-width="2.4" fill="none"/>`;
  return `<path d="M79 54 Q100 42 121 54 L121 59 Q100 50 79 59Z" fill="${glow}"/><path d="M121 56 L132 62 L124 66Z" fill="${glow}"/>`;
}
function human(set,R,h,glow){
  const skin=SKIN[Math.floor(R()*6)],g1=hsl(h+R()*120-60,45,38),g2=hsl(h+R()*120-60,50,26),hc=hsl(R()*360,R()<.5?20:60,12+R()*40);
  const hv=Math.floor(R()*4),mv=Math.floor(R()*3),gv=Math.floor(R()*2);
  let s='';
  if(hv===1)s+=`<path d="M78 62 Q74 100 84 110 L116 110 Q126 100 122 62Z" fill="${hc}"/>`;
  s+=`<path d="M36 130 Q40 96 100 92 Q160 96 164 130Z" fill="${g1}"/><path d="M36 130 Q40 112 62 104 L72 130Z" fill="${g2}" opacity=".6"/>`;
  s+=`<rect x="90" y="82" width="20" height="16" rx="6" fill="${skin}"/><path d="M90 90 Q100 98 110 90 V97 H90Z" fill="#000" opacity=".15"/>`;
  s+=`<ellipse cx="80" cy="68" rx="3.2" ry="5" fill="${skin}"/><ellipse cx="120" cy="68" rx="3.2" ry="5" fill="${skin}"/><ellipse cx="100" cy="66" rx="20" ry="23" fill="${skin}"/>`;
  if(hv===0)s+=`<path d="M79 62 Q78 40 100 40 Q122 40 121 62 Q112 52 100 52 Q88 52 79 62Z" fill="${hc}"/>`;
  if(hv===1)s+=`<path d="M79 64 Q76 38 100 38 Q124 38 121 64 Q114 48 100 48 Q86 48 79 64Z" fill="${hc}"/>`;
  if(hv===2)s+=`<path d="M79 60 L82 40 L90 50 L96 34 L104 50 L112 38 L118 50 L121 60 Q110 50 100 50 Q90 50 79 60Z" fill="${hc}"/>`;
  if(hv===3)s+=`<path d="M88 82 Q100 96 112 82 Q112 90 100 94 Q88 90 88 82Z" fill="${hc}"/>`;
  s+=`<ellipse cx="92" cy="66" rx="2.6" ry="3" fill="#1b1424"/><ellipse cx="108" cy="66" rx="2.6" ry="3" fill="#1b1424"/><circle cx="93" cy="65" r=".9" fill="#fff"/><circle cx="109" cy="65" r=".9" fill="#fff"/>`;
  s+=`<path d="M87 60 L96 59 M104 59 L113 60" stroke="${hc}" stroke-width="1.8" stroke-linecap="round"/>`;
  s+=`<path d="${['M94 77 Q100 82 106 77','M95 78 H105','M95 78 Q101 80 106 75'][mv]}" stroke="#5a2a2a" stroke-width="1.6" fill="none" stroke-linecap="round"/>`;
  return s+gear(set.key,gv,glow,h);
}
function bot(set,R,h,glow){
  const m=hsl(h,18,62),m2=hsl(h,22,40),dk=hsl(h,45,9),ev=Math.floor(R()*3),rr=6+Math.floor(R()*10);
  let s=`<line x1="100" y1="34" x2="100" y2="48" stroke="${m2}" stroke-width="2"/><circle cx="100" cy="32" r="4" fill="${glow}"/>`;
  s+=`<path d="M52 130 L60 100 Q100 90 140 100 L148 130Z" fill="${m2}"/><rect x="86" y="90" width="28" height="12" rx="3" fill="${dk}"/><circle cx="100" cy="118" r="6" fill="${glow}" opacity=".9"/>`;
  s+=`<rect x="68" y="60" width="6" height="14" rx="2" fill="${m2}"/><rect x="126" y="60" width="6" height="14" rx="2" fill="${m2}"/><rect x="74" y="46" width="52" height="46" rx="${rr}" fill="${m}"/><rect x="80" y="56" width="40" height="26" rx="6" fill="${dk}"/>`;
  if(ev===0)s+=`<circle cx="91" cy="67" r="4" fill="${glow}"/><circle cx="109" cy="67" r="4" fill="${glow}"/>`;
  else if(ev===1)s+=`<rect x="85" y="65" width="12" height="4" rx="2" fill="${glow}"/><rect x="103" y="65" width="12" height="4" rx="2" fill="${glow}"/>`;
  else s+=`<path d="M86 70 Q91 62 96 70 M104 70 Q109 62 114 70" stroke="${glow}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
  return s+`<path d="M91 76 H109" stroke="${glow}" stroke-width="1.6" stroke-dasharray="3 2" opacity=".7"/>`;
}
function beast(set,R,h,glow){
  const furs=[hsl(25,70,52),hsl(30,14,46),hsl(38,40,68),hsl(h,25,38),hsl(0,0,24),hsl(20,55,34)];
  const fur=furs[Math.floor(R()*6)],cream=hsl(40,45,86),v=Math.floor(R()*3);
  let s=`<path d="M46 130 Q50 100 100 96 Q150 100 154 130Z" fill="${fur}"/><path d="M84 99 L116 99 L100 122Z" fill="${glow}"/>`;
  if(v===0)s+=`<path d="M73 54 L78 22 L97 44Z" fill="${fur}"/><path d="M127 54 L122 22 L103 44Z" fill="${fur}"/><path d="M80 46 L82 31 L91 43Z" fill="#f6b8c2" opacity=".85"/><path d="M120 46 L118 31 L109 43Z" fill="#f6b8c2" opacity=".85"/>`;
  if(v===1)s+=`<circle cx="76" cy="48" r="11" fill="${fur}"/><circle cx="124" cy="48" r="11" fill="${fur}"/><circle cx="76" cy="48" r="5.5" fill="${cream}" opacity=".8"/><circle cx="124" cy="48" r="5.5" fill="${cream}" opacity=".8"/>`;
  if(v===2)s+=`<path d="M90 46 Q100 18 110 46Z" fill="${glow}"/>`;
  s+=`<ellipse cx="100" cy="72" rx="28" ry="25" fill="${fur}"/>`;
  if(v!==2)s+=`<ellipse cx="100" cy="82" rx="13" ry="10" fill="${cream}"/><ellipse cx="100" cy="77" rx="3.6" ry="2.6" fill="#2a1a22"/><path d="M100 79 V84 M96 85 Q100 88 104 85" stroke="#2a1a22" stroke-width="1.2" fill="none"/><path d="M70 80 L86 82 M70 86 L86 85 M130 80 L114 82 M130 86 L114 85" stroke="#fff" stroke-width=".8" opacity=".7"/>`;
  else s+=`<path d="M91 76 L109 76 L100 93Z" fill="#f0b43c"/>`;
  return s+`<ellipse cx="89" cy="65" rx="3.4" ry="4" fill="#1b1424"/><ellipse cx="111" cy="65" rx="3.4" ry="4" fill="#1b1424"/><circle cx="90" cy="63.6" r="1.1" fill="#fff"/><circle cx="112" cy="63.6" r="1.1" fill="#fff"/>`;
}
function entity(card,R,h,glow){
  const n=3+(card.r==='L'?2:card.r==='E'?1:0);
  let s=`<circle cx="100" cy="70" r="46" fill="url(#§g)"/>`;
  for(let i=0;i<n;i++)s+=`<ellipse cx="100" cy="70" rx="${30+i*8}" ry="${10+i*3}" fill="none" stroke="${glow}" stroke-width="1.2" opacity="${(.85-i*.12).toFixed(2)}" transform="rotate(${Math.round(-30+i*(150/n))} 100 70)"/>`;
  s+=`<circle cx="100" cy="70" r="22" fill="${hsl(h,80,52)}"/><circle cx="100" cy="70" r="15" fill="${hsl(h,90,76)}" opacity=".9"/>`;
  if(R()<.6)s+=`<path d="M82 70 Q100 54 118 70 Q100 86 82 70Z" fill="#0c0a18"/><circle cx="100" cy="70" r="6" fill="${glow}"/><circle cx="102" cy="68" r="1.8" fill="#fff"/>`;
  else s+=`<path d="M100 55 L112 78 H88Z" fill="none" stroke="#0c0a18" stroke-width="2.2"/><circle cx="100" cy="70" r="3" fill="#0c0a18"/>`;
  for(let i=0;i<16;i++){const a=R()*6.283,d=34+R()*26;s+=`<circle cx="${f1(100+Math.cos(a)*d)}" cy="${f1(70+Math.sin(a)*d*.8)}" r="${f1(.8+R()*1.6)}" fill="#fff" opacity="${(.35+R()*.5).toFixed(2)}"/>`}
  return s;
}
function sparkles(R){let s='';for(let i=0;i<9;i++){const x=R()*200,y=R()*110,k=2.5+R()*3.5,q=k*.28;s+=`<path d="M${f1(x)} ${f1(y-k)} L${f1(x+q)} ${f1(y-q)} L${f1(x+k)} ${f1(y)} L${f1(x+q)} ${f1(y+q)} L${f1(x)} ${f1(y+k)} L${f1(x-q)} ${f1(y+q)} L${f1(x-k)} ${f1(y)} L${f1(x-q)} ${f1(y-q)}Z" fill="#fff4c2" opacity=".9"/>`}return s}
function buildArt(card){
  const set=SET[card.set],R=rngOf(hash(card.id)),off=R()*50-25,h=set.hue+off;
  const glow=hsl(h,95,62);
  let s=`<svg viewBox="0 0 200 130" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="§b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${hsl(h,55,30)}"/><stop offset="1" stop-color="${hsl(h+25,60,11)}"/></linearGradient><radialGradient id="§g"><stop offset="0" stop-color="${glow}" stop-opacity=".55"/><stop offset="1" stop-color="${glow}" stop-opacity="0"/></radialGradient><radialGradient id="§v" cx=".5" cy=".5" r=".75"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".5"/></radialGradient></defs><rect width="200" height="130" fill="url(#§b)"/>`;
  s+=backdrop(set.key,R,h,glow);
  if(card.r==='E'||card.r==='L')s+=`<circle cx="100" cy="72" r="64" fill="url(#§g)"/>`;
  s+=card.k==='h'?human(set,R,h,glow):card.k==='b'?bot(set,R,h,glow):card.k==='a'?beast(set,R,h,glow):entity(card,R,h,glow);
  if(card.r==='L')s+=sparkles(R);
  return s+`<rect width="200" height="130" fill="url(#§v)"/></svg>`;
}
const artSVG=c=>(ART_CACHE[c.id]||(ART_CACHE[c.id]=buildArt(c))).split('§').join('g'+(++UID)+'_');
function glyph(k){
  if(String(k).startsWith('p_'))return `<rect x="-30" y="-34" width="40" height="56" rx="5" fill="none" stroke-width="3" transform="rotate(-12)"/><rect x="-8" y="-24" width="40" height="56" rx="5" stroke="none" transform="rotate(9)"/>`;
  if(k==='astre')return `<path d="M0 -34 L7 -7 L34 0 L7 7 L0 34 L-7 7 L-34 0 L-7 -7Z" stroke="none"/><ellipse rx="44" ry="13" fill="none" stroke-width="2.4" transform="rotate(-24)"/><circle cx="38" cy="-17" r="3.5" stroke="none"/>`;
  if(k==='sylve')return `<path d="M0 -36 L20 -8 H8 L26 16 H-26 L-8 -8 H-20Z" stroke="none"/><rect x="-4" y="16" width="8" height="18" stroke="none"/>`;
  if(k==='neon')return `<path d="M8 -36 L-18 4 H-3 L-9 36 L19 -8 H4Z" stroke="none"/><circle r="40" fill="none" stroke-width="2.4"/>`;
  return `<path d="M-38 -6 Q-19 -22 0 -6 T38 -6" fill="none" stroke-width="3.2" stroke-linecap="round"/><path d="M-38 10 Q-19 -6 0 10 T38 10" fill="none" stroke-width="3.2" stroke-linecap="round"/><path d="M-38 26 Q-19 10 0 26 T38 26" fill="none" stroke-width="3.2" stroke-linecap="round"/><circle cy="-26" r="9" stroke="none"/>`;
}
function backSVG(s){
  const u='g'+(++UID)+'_';
  return `<svg viewBox="0 0 100 140" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="${u}k" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${s.c}"/><stop offset="1" stop-color="${s.b}"/></linearGradient></defs><rect width="100" height="140" fill="url(#${u}k)"/><rect x="5" y="5" width="90" height="130" rx="8" fill="none" stroke="${s.a}" stroke-opacity=".6" stroke-width="1.2"/><rect x="10" y="10" width="80" height="120" rx="5" fill="none" stroke="${s.a}" stroke-opacity=".25"/><g transform="translate(50 70) scale(.9)" fill="${s.a}" stroke="${s.a}">${glyph(s.key)}</g></svg>`;
}
const packVisual=s=>s.pochette?`<img class="packimg" src="${s.pochette}" alt="${esc(s.name)}" decoding="async" data-pk="${s.key}">`:packSVG(s);
function packSVG(s){
  const u='g'+(++UID)+'_',T=10,W=16;let d='M10 16';
  for(let i=0;i<T;i++)d+=` L${10+i*W+W/2} 6 L${10+(i+1)*W} 16`;
  d+=' L170 236';
  for(let i=T;i>0;i--)d+=` L${10+i*W-W/2} 246 L${10+(i-1)*W} 236`;
  d+=' Z';
  let lines='';for(let x=14;x<170;x+=6)lines+=`M${x} 16V32M${x} 220V236`;
  const words=s.name.split(' '),w1=words[0],w2=words.slice(1).join(' '),fs=Math.round(Math.max(11,Math.min(21,240/Math.max(w1.length,w2.length,6))));
  return `<svg class="packsvg" viewBox="0 0 180 252" aria-hidden="true"><defs><linearGradient id="${u}p" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${s.a}"/><stop offset=".42" stop-color="${s.c}"/><stop offset="1" stop-color="${s.b}"/></linearGradient></defs><path d="${d}" fill="url(#${u}p)" stroke="rgba(255,255,255,.35)" stroke-width="1.2"/><rect x="10" y="16" width="160" height="16" fill="rgba(0,0,0,.2)"/><rect x="10" y="220" width="160" height="16" fill="rgba(0,0,0,.2)"/><path d="${lines}" stroke="rgba(255,255,255,.2)" stroke-width="1"/><g transform="translate(90 104)" fill="#fff" stroke="#fff" opacity=".92">${glyph(s.key)}</g><text x="90" y="168" text-anchor="middle" font-family="Bricolage Grotesque,system-ui,sans-serif" font-weight="800" font-size="${fs}" fill="#fff">${esc(w1)}</text><text x="90" y="190" text-anchor="middle" font-family="Bricolage Grotesque,system-ui,sans-serif" font-weight="800" font-size="${fs}" fill="#fff">${esc(w2)}</text><text x="90" y="210" text-anchor="middle" font-family="JetBrains Mono,monospace" font-size="7.5" letter-spacing="1.6" fill="#fff" opacity=".8">BOOSTER · 5 CARTES</text><path d="M10 16 L96 16 L10 156Z" fill="#fff" opacity=".1"/></svg>`;
}

/* ---------- Carte ---------- */
function cardHTML(c,o={}){
  const s=SET[c.set],r=RAR[c.r],sil=!!o.sil,nm=sil?'???':c.name,nf=nm.length>22?4.9:nm.length>16?5.7:7;
  if(c.img){
    const back=o.back?`<div class="face back img">${s.dos?`<img class="cimg" src="${s.dos}" alt="" decoding="async">`:backSVG(s)}</div>`:'';
    const face=sil?`<div class="numb"><b>${String(c.i).padStart(2,'0')}</b><span>${r.name}</span></div>`:'';
    return `<div class="card full rar-${c.r}${o.down?' down':''}${sil?' sil':''}" style="--a:${s.a};--b:${s.b};--c:${s.c}"${o.tilt?' data-tilt':''}><div class="tl"><div class="fl"><div class="face front"><div class="fb"><span>${sil?'':esc(c.name)}</span></div><img class="cimg" src="${c.img}" alt="${sil?'':esc(c.name)}" decoding="async">${face}<div class="holo"></div><div class="glare"></div>${o.isNew?'<span class="newb">Nouveau</span>':''}</div>${back}</div></div></div>`;
  }
  return `<div class="card rar-${c.r}${o.down?' down':''}${sil?' sil':''}" style="--a:${s.a};--b:${s.b};--c:${s.c};--nf:${nf}cqw"${o.tilt?' data-tilt':''}><div class="tl"><div class="fl"><div class="face front"><div class="body"><div class="nm"><span>${esc(nm)}</span></div><div class="art">${artSVG(c)}</div><div class="rl"><span>${'<i class="gem"></i>'.repeat(r.gems)}</span><span>${r.name}</span></div><p class="tx">${sil?'':esc(c.t)}</p><div class="ft"><span>${esc(s.name)}</span><span>${String(c.i).padStart(2,'0')}/${s.total}</span></div></div><div class="holo"></div><div class="glare"></div>${o.isNew?'<span class="newb">Nouveau</span>':''}</div>${o.back?`<div class="face back">${backSVG(s)}</div>`:''}</div></div></div>`;
}

/* images : repli si absente */
document.addEventListener('error',e=>{const t=e.target;if(!t||t.tagName!=='IMG')return;if(t.dataset.pk&&SET[t.dataset.pk]){t.outerHTML=packSVG(SET[t.dataset.pk]);return}t.classList.add('broken')},true);
document.addEventListener('load',e=>{const t=e.target;if(t&&t.tagName==='IMG'&&t.closest('.face'))t.closest('.face').classList.add('imgok')},true);

/* ---------- Interface ---------- */
const clock=ms=>{const t=Math.ceil(ms/1000),h=Math.floor(t/3600),m=Math.floor(t%3600/60),s=t%60;return(h?h+':'+String(m).padStart(2,'0'):m)+':'+String(s).padStart(2,'0')};
const ago=t=>{const m=Math.floor((Date.now()-t)/60000);if(m<1)return "à l'instant";if(m<60)return `il y a ${m} min`;const h=Math.floor(m/60);if(h<24)return `il y a ${h} h`;return `il y a ${Math.floor(h/24)} j`};
function updateHud(){
  $('#coins').textContent=fmt(state.coins);
  $('#free').textContent=state.free.n>=FREE_MAX?`Boosters offerts ×${state.free.n} (max)`:`Boosters offerts ×${state.free.n} · prochain dans ${clock(Math.max(0,state.free.at-Date.now()))}`;
}
function updateTabs(){
  document.querySelectorAll('.tab').forEach(b=>b.setAttribute('aria-selected',String(b.dataset.t===ui.tab)));
  $('#n-col').textContent=`${uniqueOwned()}/${ALLIDS.length}`;
  $('#n-bonus').textContent=wheelReady()?'●':'';$('#n-bonus').style.color='var(--gold)';
  $('#n-mkt').textContent=`${state.listings.length}/${state.slots}`;
}
function toast(html,kind){
  const el=document.createElement('div');el.className='toast'+(kind?' '+kind:'');el.innerHTML=html;$('#toasts').appendChild(el);
  while($('#toasts').children.length>3)$('#toasts').firstChild.remove();
  setTimeout(()=>el.remove(),4200);
}
const chip=(k,v,label,cur,extra='')=>`<button class="chip" data-act="f" data-k="${k}" data-v="${v}" aria-pressed="${cur===v}">${label}${extra}</button>`;

function ratesPanel(){
  return `<section class="panel"><h2>Taux de tirage</h2><p class="mut small" style="margin:0">Un booster contient 5 cartes. Les emplacements 1 à 4 suivent ces taux, le 5ᵉ exclut les communes.</p><div class="rates" role="img" aria-label="Répartition des raretés">${ORDER.map(k=>`<i style="flex:${RAR[k].w} 1 0;background:var(--r${k})"></i>`).join('')}</div><div class="legend">${ORDER.map(k=>`<div><span class="sw" style="background:var(--r${k})"></span>${RAR[k].name}<b>${pc(RAR[k].w)} %</b></div>`).join('')}</div><p class="mut small" style="margin:14px 0 0">Les jeux perso suivent les mêmes proportions, réparties sur les raretés présentes dans le jeu.</p><p class="mut small" style="margin:8px 0 0">5ᵉ emplacement : ${ORDER.slice(1).map(k=>`${RAR[k].name} ${pc(RAR[k].w/NONC*100)} %`).join(' · ')}</p></section>`;
}
function viewShop(){
  let h='<div class="stack"><div class="packs">';
  for(const s of SETS){
    const own=ownedIn(s),p=own/s.total*100;
    h+=`<article class="pk" style="--a:${s.a}"><div class="pkart">${packVisual(s)}</div><div><h3>${esc(s.name)}</h3><p>${esc(s.tag)}</p></div><div class="pm"><div class="meta"><span>${own}/${s.total} cartes</span><span>${Math.round(p)} %</span></div><div class="bar"><i style="width:${p}%"></i></div></div><div class="btns">${state.free.n>0?`<button class="btn free" data-act="open" data-set="${s.key}" data-free="1">Booster offert <span class="mono">×${state.free.n}</span></button>`:''}<button class="btn pri" data-act="open" data-set="${s.key}"${state.coins<PACK?' disabled':''}>Acheter · ${PACK} <i class="coin"></i></button></div></article>`;
  }
  h+='</div>'+ratesPanel();
  h+=`<section class="panel"><div class="stats"><div><b>${fmt(state.opened)}</b><span>boosters ouverts</span></div><div><b>${uniqueOwned()}/${ALLIDS.length}</b><span>cartes différentes</span></div><div><b>${fmt(state.sold)}</b><span>ventes au marché</span></div><div><b>${fmt(state.earned)}</b><span>pièces gagnées en ventes</span></div></div></section></div>`;
  return h;
}
function cardTile(c){
  const q=qty(c.id),l=listedOf(c.id),has=q>0||l>0;
  return `<div class="tile" data-act="card" data-id="${c.id}" role="button" tabindex="0" aria-label="${esc(has?c.name:'Carte inconnue numéro '+c.i)}">${cardHTML(c,{sil:!has,tilt:true,isNew:!!state.isNew[c.id]})}${q>1?`<span class="qty">×${q}</span>`:''}${l?`<span class="tag">En vente${l>1?' ×'+l:''}</span>`:''}</div>`;
}
function viewCol(){
  const tot=uniqueOwned(),all=ALLIDS.length,done=SETS.every(s=>state.claimed[s.key]);
  let list=ALLIDS.map(id=>CARDS[id]);
  if(ui.setF!=='all')list=list.filter(c=>c.set===ui.setF);
  if(ui.rarF!=='all')list=list.filter(c=>c.r===ui.rarF);
  if(ui.stF==='have')list=list.filter(c=>have(c.id));
  if(ui.stF==='miss')list=list.filter(c=>!have(c.id));
  if(ui.stF==='dup')list=list.filter(c=>qty(c.id)>1);
  let h=`<div class="sum panel"><div><div class="big">${tot}<small>/${all}</small></div><div class="mut">cartes différentes${done?' · Maître collectionneur, les '+all+' cartes sont à vous':''}</div></div><div class="bar"><i style="width:${tot/all*100}%;background:var(--gold)"></i></div><div class="mut small">Compléter un jeu rapporte ${BONUS_PER_CARD} pièces par carte du jeu.</div></div>`;
  h+=`<div class="filters"><div class="chips">${chip('setF','all','Tous les jeux',ui.setF)}${SETS.map(s=>chip('setF',s.key,esc(s.name),ui.setF,` <span class="cn">${ownedIn(s)}/${s.total}${state.claimed[s.key]?' ✓':''}</span>`)).join('')}</div><div class="chips">${chip('stF','all','Toutes',ui.stF)}${chip('stF','have','Possédées',ui.stF)}${chip('stF','miss','Manquantes',ui.stF)}${chip('stF','dup','Doublons',ui.stF)}</div><div class="chips">${chip('rarF','all','Toutes raretés',ui.rarF)}${ORDER.map(k=>chip('rarF',k,`<span class="sw" style="background:var(--r${k})"></span>${RAR[k].name}`,ui.rarF)).join('')}</div></div>`;
  h+=list.length?`<div class="grid">${list.map(cardTile).join('')}</div>`:'<div class="empty-note">Aucune carte ne correspond à ces filtres.</div>';
  return h;
}
const trendPct=id=>Math.round((state.cote[id]/BASE0[id]-1)*100);
const trendHTML=id=>{const t=trendPct(id);return `<span class="${t>=0?'up':'dn'}">${t>=0?'▲ +':'▼ '}${t} %</span>`};
function logLine(e){
  const when=`<span>${ago(e.t)}</span>`;
  if(e.k==='bonus')return `<li>${when}<div>Collection <b>${esc(SET[e.set].name)}</b> complète · <b class="up">+${SET[e.set].bonus}</b> <i class="coin"></i></div></li>`;
  if(e.k==='quick')return `<li>${when}<div>Vente rapide de ${esc(CARDS[e.id].name)} · <b class="up">+${fmt(e.net)}</b> <i class="coin"></i></div></li>`;
  return `<li>${when}<div><b>${esc(e.b)}</b> a acheté ${esc(CARDS[e.id].name)} · <b class="up">+${fmt(e.net)}</b> <i class="coin"></i></div></li>`;
}
function viewMarket(){
  lastMarketRender=Date.now();
  const free=state.slots-state.listings.length;
  let h=`<div class="stack"><section class="panel"><div style="display:flex;flex-wrap:wrap;gap:10px 16px;align-items:center;justify-content:space-between"><div><h2>Mon étal</h2><div class="mut small">${state.listings.length}/${state.slots} emplacements utilisés · taxe de ${TAX*100} % sur chaque vente</div></div>${state.slots<BASE_SLOTS+SLOT_COSTS.length?`<button class="btn sm" data-act="upgrade"${state.coins<SLOT_COSTS[state.slots-BASE_SLOTS]?' disabled':''}>Agrandir l'étal · ${fmt(SLOT_COSTS[state.slots-BASE_SLOTS])} <i class="coin"></i></button>`:'<span class="mut small">Étal au maximum</span>'}</div><div class="stall">`;
  for(const L of state.listings){
    const c=CARDS[L.cardId],val=value(L.cardId),it=interest(L.price/val);
    h+=`<div class="lst"><div class="cw">${cardHTML(c,{})}</div><div class="lbody"><b>${esc(c.name)}</b><div class="prow"><input type="number" min="1" max="999999" step="1" inputmode="numeric" value="${L.price}" data-lprice="${L.id}" aria-label="Prix de ${esc(c.name)}"><i class="coin"></i></div><div class="mut small">Cote ${fmt(val)} ${trendHTML(L.cardId)}</div><div class="small">${dots(it.d)} ${it.l}<br><span class="mut">Vente estimée ${eta(L.price/val)}</span></div><div><button class="btn sm" data-act="unlist" data-lid="${L.id}">Retirer</button></div></div></div>`;
  }
  for(let i=0;i<free;i++)h+=`<button class="emptyslot" data-act="picker">+ Mettre une carte en vente</button>`;
  h+='</div></section>';
  const owned=ALLIDS.filter(have).sort((a,b)=>trendPct(b)-trendPct(a));
  const ups=owned.slice(0,3),dns=owned.slice(-3).reverse().filter(id=>!ups.includes(id));
  const row=id=>`<div><span>${esc(CARDS[id].name)}</span><span class="mono">${fmt(value(id))} ${trendHTML(id)}</span></div>`;
  h+=`<div class="two"><section class="panel"><h2>Tendances</h2><div class="mut small">Parmi vos cartes. Les cotes bougent toutes les quelques minutes.</div><div class="mini">${owned.length?ups.map(row).join('')+dns.map(row).join(''):'<div class="mut">Ouvrez un booster pour voir les cotes.</div>'}</div></section><section class="panel"><h2>Journal</h2>${state.log.length?`<ul class="feed">${state.log.slice(0,14).map(logLine).join('')}</ul>`:'<div class="mut small" style="margin-top:8px">Aucune vente pour le moment. Les acheteurs passent surtout quand le prix est proche de la cote.</div>'}</section></div></div>`;
  return h;
}
function gnorm(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')}
const GG=k=>k==='dice'?{name:'Dés maudits',short:'Lance les dés et trouve les bons symboles. Attention aux crânes !',a:'#ff7a59'}:ARCADE[k];
function gsort(a){return a.sort((x,y)=>GG(x).name.localeCompare(GG(y).name,'fr',{sensitivity:'base'}))}
function gsClear(){const e=document.getElementById('gsearch');if(e)e.value=''}
function searchView(q){const tk=gnorm(q).split(/\s+/).filter(Boolean);
  const items=[{k:'dice',name:'Dés maudits',short:'Lance les dés et trouve les bons symboles. Attention aux crânes !',a:'#ff7a59'}].concat(Object.keys(ARCADE).map(k=>({k,name:ARCADE[k].name,short:ARCADE[k].short||'',a:ARCADE[k].a})));
  const H=items.map(g=>{const nm=gnorm(g.name),all=nm+' '+gnorm(g.short);return {g,s:tk.every(t=>nm.includes(t))?(nm.startsWith(tk[0])?3:2):tk.every(t=>all.includes(t))?1:0}}).filter(x=>x.s).sort((a,b)=>b.s-a.s||a.g.name.localeCompare(b.g.name,'fr',{sensitivity:'base'})),hit=H.some(x=>x.s>=2)?H.filter(x=>x.s>=2):H;
  return `<div class="stack"><p class="mut small" style="margin:0 0 4px">${hit.length?hit.length+(hit.length>1?' jeux trouvés':' jeu trouvé')+' pour « '+esc(q.trim())+' »':'Aucun jeu trouvé pour « '+esc(q.trim())+' ».'}</p>${hit.length?`<div class="packs gm">${hit.map(({g})=>`<article class="pk" style="--a:${g.a}"><div class="gico" aria-hidden="true">${icoOf(g.k)}</div><div><h3>${esc(g.name)}</h3><p>${esc(g.short)}</p></div><div class="btns"><button class="btn pri" data-act="sgame" data-g="${g.k}">Jouer</button></div></article>`).join('')}</div>`:''}</div>`}
function render(){
  if(ui._g){const g=ui._g;ui._g=null;if(ARCADE[g]&&!ui.game){ui.game=g;if(ARCADE[g].cat==='farming')ui.tab='farming'}}
  if(SFX.isDice&&!(ui.tab==='games'&&ui.game==='dice'))SFX.stop();
  try{localStorage.setItem('kartopia.ui',JSON.stringify({tab:ui._keep||ui.tab,game:(ui.tab==='bonus'||ui.tab==='rank'||ui.tab==='friends'||ui._keep)?null:(ui.game||null)}))}catch(e){}
  stopArcade();
  const v=$('#view');
  const gq=((document.getElementById('gsearch')||{}).value||'').trim();
  v.innerHTML=gq?searchView(gq):ui.tab==='shop'?viewShop():ui.tab==='col'?viewCol():ui.tab==='games'?viewGames():ui.tab==='words'?viewWords():ui.tab==='board'?viewBoard():ui.tab==='cards'?viewCards():ui.tab==='casino'?viewCasino():ui.tab==='farming'?viewFarming():ui.tab==='bonus'?wheelView():ui.tab==='rank'?viewRank():ui.tab==='friends'?viewFriends():viewMarket();
  if(!gq&&ui.tab==='games'&&ui.game==='dice')diceAnimate();
  if(!gq)gthApply();
  if(!gq)padApply();
  if(!gq&&(ui.tab==='games'||ui.tab==='words'||ui.tab==='board'||ui.tab==='cards'||ui.tab==='casino'||ui.tab==='farming')&&ARCADE[ui.game])drawShipPreviews();
  { const ing=!!ui.game&&['games','words','board','cards','casino','farming'].includes(ui.tab),gs=document.getElementById('gsearch'),gh=document.getElementById('gohome');if(gs)gs.hidden=ing;if(gh)gh.hidden=!ing;document.body.classList.toggle('ingame',ing) }
  updateTabs();updateHud();
}



/* ---------- Roue du jour ---------- */
const WHEEL_PRICE=100;
const WHEEL=[[10,18],[25,14],[15,16],[50,8],[20,16],[100,4],[30,12],[75,5],[20,14],[300,1]];
const dayKey=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const wheelReady=()=>state.wheelDay!==dayKey();
function untilMidnight(){const d=new Date();d.setHours(24,0,0,0);return d-Date.now()}
function wheelSVG(){
  const n=WHEEL.length,A=360/n,R=150,cx=160,cy=160;
  const pt=(a,r)=>{const t=(a-90)*Math.PI/180;return [cx+r*Math.cos(t),cy+r*Math.sin(t)]};
  let g='';
  WHEEL.forEach((w,i)=>{
    const a0=i*A,a1=(i+1)*A,p0=pt(a0,R),p1=pt(a1,R),big=w[0]>=100,hue=big?44:[210,265,160,330,190][i%5];
    g+=`<path d="M${cx} ${cy}L${p0[0].toFixed(1)} ${p0[1].toFixed(1)}A${R} ${R} 0 0 1 ${p1[0].toFixed(1)} ${p1[1].toFixed(1)}Z" fill="hsl(${hue} ${big?85:55}% ${big?52:(i%2?26:32)}%)" stroke="#0f1127" stroke-width="2"/>`;
    const m=a0+A/2,tp=pt(m,R*.68);
    g+=`<text x="${tp[0].toFixed(1)}" y="${tp[1].toFixed(1)}" transform="rotate(${m} ${tp[0].toFixed(1)} ${tp[1].toFixed(1)})" text-anchor="middle" dominant-baseline="central" font-family="JetBrains Mono,monospace" font-weight="700" font-size="${big?24:20}" fill="${big?'#2e2004':'#fff'}">${w[0]}</text>`;
  });
  return `<svg viewBox="0 0 320 320" class="wsvg" aria-hidden="true"><circle cx="160" cy="160" r="156" fill="#0f1127" stroke="#31366a" stroke-width="3"/><g id="wheelrot" style="transform-origin:160px 160px;transform:rotate(${ui.wheelRot||0}deg)">${g}</g><circle cx="160" cy="160" r="22" fill="#171a38" stroke="#f4bf4f" stroke-width="3"/></svg>`;
}
function wheelView(){
  const ready=wheelReady();
  return `<div class="stack"><section class="panel wh"><h2>Roue du jour</h2><div class="wheelbox"><i class="wptr" aria-hidden="true"></i>${wheelSVG()}</div><div id="wres" class="wres" aria-live="polite">${ui.wheelWin?`+${ui.wheelWin} pièces !`:''}</div><div class="btns row">${ready?`<button class="btn pri" id="wbtn" data-act="wspin">Tourner la roue</button>`:`<button class="btn pri" id="wbtn" data-act="wspin"${state.coins<WHEEL_PRICE?' disabled':''}>Retenter · ${WHEEL_PRICE} <i class="coin"></i></button><span class="mut small" style="align-self:center">Tour gratuit dans ${clock(untilMidnight())}</span>`}</div></section></div>`;
}

/* ---------- Jeux d'arcade (canvas) ---------- */
const ARCADE={
  inv:{short:'Détruis les vagues d’aliens et affronte des boss.',name:'Envahisseurs',ico:'▲',a:'#58d6a0',desc:'Détruisez les vagues d’aliens (4 schémas de mouvement, costauds, tireurs). Des bonus tombent parfois, un miniboss arrive aux vagues 5, 15, 25… et un gros boss aux vagues 10, 20, 30… (qui rend les aliens plus résistants).',ctl:[['A D  ou  ← →','Se déplacer'],['Clic gauche  ou  Espace','Tirer']],gain:'1 pièce par alien, 10 par vaisseau bonus, 5 par vague, 25 par miniboss, 50 par gros boss',rows:[['1 alien','+1'],['Fin de vague','+5'],['Mini boss','+25'],['Boss','+50'],['Vaisseau bonus','+10']],keys:'← → pour bouger, Espace pour tirer. Ramassez les bonus qui tombent.'},
  snake:{short:'Mange les pommes sans te mordre ni toucher les murs.',name:'Serpent',ico:'S',a:'#5ad88a',desc:'Mangez les pommes sans vous mordre ni toucher les murs.',ctl:[['← ↑ ↓ →  ou  Z Q S D','Diriger le serpent']],gain:'1 pièce par pomme (5 pommes sur le terrain)',rows:[['1 pomme','+1']],keys:'Flèches (ou balayage) pour tourner'},
  brick:{short:'Casse toutes les briques avec la balle sans la laisser tomber.',name:'Bricks',ico:'▤',a:'#ff8f7a',desc:'Casse toutes les briques avec la balle.',ctl:[['← →  ou  Q D','Bouger la raquette'],['Espace  ou  clic','Lancer la balle']],gain:'1 pièce par brique, 5 par niveau, 20 par carte géante',rows:[['1 brique','+1'],['Niveau terminé','+5'],['Carte géante (tous les 5 niveaux)','+20'],['Drop pièces','+2']],keys:'Flèches pour bouger, Espace pour lancer'},
  pong:{short:'Renvoie la balle et marque 5 points pour passer au niveau suivant.',name:'Pong',ico:'●',a:'#6b7bf0',desc:'Renvoie la balle et marque des points contre l’ordinateur.',ctl:[['← →  ou  Q D','Bouger la raquette']],gain:'1 pièce par point, 5 par niveau',rows:[['1 point marqué','+1'],['Niveau (5 points)','+5']],keys:'Flèches pour bouger'},
  glide:{short:'Passe entre les colonnes sans les toucher.',name:'Planeur',ico:'»',a:'#ff9f6b',desc:'Vole entre les colonnes sans les toucher.',ctl:[['Espace  ou  ↑','Monter']],gain:'1 pièce par passage, 2 par pièce ramassée, 5 tous les 10 passages',rows:[['1 passage','+1'],['10 passages','+5'],['Pièce ramassée','+2']],keys:'Espace pour monter'},
  rocks:{short:'Détruis les météorites avant qu’elles ne t’écrasent.',name:'Météores',ico:'☄',a:'#7ab8ff',desc:'Détruis les météorites qui se divisent en petits morceaux.',ctl:[['← →  ou  Q D','Tourner'],['↑  ou  Z','Avancer'],['Espace','Tirer']],gain:'1 pièce par météorite, 5 par vague',rows:[['1 météorite','+1'],['Fin de vague','+5']],keys:'← → pour tourner, ↑ pour avancer, Espace pour tirer'},
  blocks:{short:'Empile les pièces et complète des lignes avant d’atteindre le haut.',name:'Blocs',ico:'▦',a:'#c79bff',desc:'Fais tomber et tourne les pièces pour former des lignes complètes.',ctl:[['← →  ou  Q D','Déplacer'],['↑  ou  Z','Tourner'],['↓  ou  S','Descendre'],['Espace','Chute rapide']],gain:'1 ligne +1, 2 lignes +3, 3 lignes +5, 4 lignes +8',rows:[['1 ligne','+1'],['2 lignes','+3'],['3 lignes','+5'],['4 lignes','+8']],keys:'Flèches pour déplacer et tourner, Espace pour chute rapide'},
  cross:{short:'Traverse les routes sans te faire écraser par les voitures.',name:'Traversée',ico:'⇅',a:'#58d6a0',desc:'Traverse les routes et rejoins l’autre côté sans te faire écraser.',ctl:[['← ↑ ↓ →  ou  Z Q S D','Se déplacer']],gain:'1 pièce par voie franchie, 5 par traversée réussie',rows:[['1 voie franchie','+1'],['Traversée réussie','+5']],keys:'Flèches pour avancer'},
  maze:{short:'Ramasse toutes les gemmes du labyrinthe sans te faire attraper.',name:'Labyrinthe',ico:'▣',a:'#4a64d8',desc:'Ramasse toutes les gemmes du labyrinthe en évitant les poursuivants. Les gemmes brillantes les rendent vulnérables.',ctl:[['← ↑ ↓ →  ou  Z Q S D','Se déplacer']],gain:'1 pièce toutes les 5 gemmes, 2 par poursuivant mangé, 5 par niveau',rows:[['5 gemmes','+1'],['Poursuivant mangé','+2'],['Niveau terminé','+5']],keys:'Flèches pour te déplacer'},
  memo:{short:'Retiens la suite de couleurs et reproduis-la sans te tromper.',name:'Mémoire',ico:'◔',a:'#4a8bff',desc:'Regarde la suite de couleurs qui s’allume puis reproduis-la dans le même ordre. Elle s’allonge à chaque tour.',ctl:[['← ↑ ↓ →  ou  Z Q S D','Reproduire la suite']],gain:'1 pièce par tour réussi, 5 de plus tous les 5 tours',rows:[['1 tour réussi','+1'],['Tous les 5 tours','+5']],keys:'Flèches pour reproduire la suite'},
  mine:{short:'Dévoile toutes les cases sans toucher une mine.',name:'Démineur',ico:'✹',a:'#6b7bf0',desc:'Dévoile toutes les cases sans mine. Les chiffres indiquent combien de mines touchent la case.',ctl:[['← ↑ ↓ →  ou  Z Q S D','Déplacer le curseur'],['Espace  ou  clic','Dévoiler la case'],['X  ou  clic droit','Poser un drapeau']],gain:'1 pièce par tranche de 10 cases dévoilées, 10 par grille terminée',rows:[['10 cases dévoilées','+1'],['Grille terminée','+10']],keys:'Espace pour dévoiler, X pour un drapeau'},
  c4:{short:'Aligne 4 jetons avant l’ordinateur.',name:'Puissance 4',ico:'●',a:'#4a64e0',desc:'Aligne 4 jetons avant l’ordinateur. Il devient plus fort à chaque manche gagnée.',ctl:[['← →  ou  Q D','Choisir la colonne'],['Espace  ou  clic','Lâcher le jeton']],gain:'10 pièces par manche gagnée, 5 par match nul, −10 si tu perds',rows:[['Manche gagnée','+10'],['Match nul','+5'],['Manche perdue','−10']],keys:'Flèches puis Espace'},
  ttt:{short:'Aligne 3 symboles avant l’ordinateur.',name:'Morpion',ico:'✕',a:'#5ad1ff',desc:'Aligne 3 symboles avant l’ordinateur. Il devient plus malin à chaque partie.',ctl:[['← ↑ ↓ →  ou  Z Q S D','Déplacer le curseur'],['Espace  ou  clic','Placer ton symbole']],gain:'10 pièces par partie gagnée, 5 par match nul, −5 si tu perds',rows:[['Partie gagnée','+10'],['Match nul','+5'],['Partie perdue','−5']],keys:'Flèches puis Espace'},
  sudoku:{short:'Remplis la grille : chaque chiffre une seule fois par ligne, colonne et carré.',name:'Sudoku',ico:'▦',a:'#58a8ff',desc:'Une grille de sudoku unique est créée pour toi. Place les chiffres de 1 à 9 pour que chaque ligne, chaque colonne et chaque carré de 3×3 contienne tous les chiffres une seule fois. Trois niveaux de difficulté.',ctl:[['Souris','Choisir une case, puis un chiffre en bas'],['1 – 9','Écrire un chiffre'],['← ↑ ↓ →','Se déplacer'],['Retour arrière','Effacer'],['N','Mode notes (petits chiffres)'],['Entrée  ou  H','Indice (−1 pièce)']],gain:'Facile 10, moyen 15, difficile 20 pièces, −1 par indice',rows:[['Facile terminé','+10'],['Moyen terminé','+15'],['Difficile terminé','+20'],['Chaque indice','−1 (peut être négatif)']],keys:'Clavier + souris'},
  lock:{short:'Trouve le code secret du cadenas grâce aux indices.',name:'Cadenas',ico:'🔒',a:'#d4a62c',desc:'Un code secret est caché dans le cadenas, avec des chiffres tous différents. À chaque essai, tu sais combien de chiffres sont bien placés et combien sont justes mais mal placés. Trouve le code en un minimum d’essais.',ctl:[['Souris','Cliquer sur ▲ ▼ ou sur une molette'],['0 – 9','Écrire un chiffre'],['← →','Changer de molette'],['↑ ↓','Changer le chiffre'],['Espace','Valider l’essai']],gain:'Facile 9, moyen 12, difficile 15 pièces, −1 tous les 2 essais',rows:[['Facile (3 chiffres)','+9'],['Moyen (4 chiffres)','+12'],['Difficile (5 chiffres)','+15'],['Chaque 2 essais en plus','−1']],keys:'Clavier + souris'},
  checkers:{cat:'board',short:'Jeu de dames contre l’ordinateur, avec prise obligatoire.',name:'Dames',ico:'⛀',a:'#a8703a',desc:'Joue les blancs contre l’ordinateur. Les pions avancent en diagonale, la prise est obligatoire (même en arrière) et un pion qui atteint le bout devient une dame qui peut parcourir toute la diagonale. Capture ou bloque tous les pions adverses.',ctl:[['Souris','Cliquer un pion, puis sa case d’arrivée']],gain:'Facile 10, moyen 15, difficile 20 pièces, nul 5',rows:[['Victoire facile','+10'],['Victoire moyen','+15'],['Victoire difficile','+20'],['Match nul','+5']],keys:'Souris'},
  slide:{short:'Fais glisser les tuiles pour les remettre dans l’ordre.',name:'Taquin',ico:'▤',a:'#4be0c8',desc:'Les tuiles numérotées sont mélangées autour d’une case vide. Fais-les glisser pour les remettre dans l’ordre, de 1 jusqu’à la dernière, avec la case vide en bas à droite. Tu peux déplacer plusieurs tuiles d’un coup si elles sont alignées avec la case vide. Trois tailles de grille.',ctl:[['Souris','Cliquer une tuile alignée avec la case vide'],['← ↑ ↓ →','Faire glisser une tuile']],gain:'3×3 : 10, 4×4 : 15, 5×5 : 20 pièces',rows:[['Facile (3×3)','+10'],['Moyen (4×4)','+15'],['Difficile (5×5)','+20']],keys:'Clavier + souris'},
  lights:{short:'Éteins toutes les lumières : chaque clic change aussi les voisines.',name:'Lumières éteintes',ico:'◉',a:'#ffd23f',desc:'Une grille de lampes est en partie allumée. Quand tu cliques une lampe, elle change d’état, ainsi que ses quatre voisines (haut, bas, gauche, droite). Éteins toutes les lampes. La grille est toujours possible, et l’écran t’indique en combien de coups au maximum.',ctl:[['Souris','Cliquer une lampe'],['← ↑ ↓ →','Déplacer le curseur'],['Espace  ou  Entrée','Changer la lampe'],['R','Recommencer la grille']],gain:'4×4 : 10, 5×5 : 15, 6×6 : 20 pièces',rows:[['Facile (4×4)','+10'],['Moyen (5×5)','+15'],['Difficile (6×6)','+20']],keys:'Clavier + souris'},
  link:{short:'Relie les points de même couleur sans croiser les chemins, et remplis toute la grille.',name:'Chemins reliés',ico:'🔗',a:'#4a8dff',desc:'Des paires de points de couleur sont posées sur la grille. Relie chaque paire par un chemin, sans que deux chemins se croisent, et remplis toutes les cases. Maintiens le clic sur un point et glisse pour tracer. Si tu passes sur un autre chemin, tu le coupes. Les niveaux se suivent et ta progression est enregistrée sur ton compte. Pas de vies : prends ton temps.',ctl:[['Clic gauche + glisser','Tracer un chemin depuis un point (ou depuis le bout d’un chemin)'],['Clic droit','Effacer le chemin touché'],['← ↑ ↓ →','Déplacer le curseur'],['Espace  ou  Entrée','Saisir / lâcher le chemin (puis flèches pour tracer)'],['Retour arrière','Effacer le chemin sous le curseur'],['R','Tout effacer']],gain:'Facile 10, moyen 15, difficile 20, extrême 30 pièces',rows:[['Facile (5×5)','+10'],['Moyen · niv. 5, 15, 25… (7×7)','+15'],['Difficile · niv. 10, 20, 30… (9×9)','+20'],['Extrême · niv. 50, 100… (10×10)','+30']],keys:'Souris, doigt + clavier'},
  seq:{short:'Trouve le nombre qui continue la suite logique.',name:'Suite logique',ico:'🔢',a:'#58a8ff',desc:'Une suite de nombres s’affiche, le dernier terme est caché. Trouve la règle et choisis le bon nombre parmi quatre réponses. Les suites deviennent plus difficiles toutes les 3 séries. Tu as 3 vies : une mauvaise réponse en fait perdre une.',ctl:[['Clic  ou  1 2 3 4','Choisir une réponse']],gain:'2 pièces par bonne réponse (60 au maximum)',rows:[['Bonne réponse','+1 pt · +2 pièces'],['Mauvaise réponse','−1 vie'],['3 vies perdues','fin de la partie']],keys:'Souris + clavier'},
  dom:{short:'Pose tes tuiles et vide ta main avant l’ordinateur.',name:'Dominos',ico:'🁣',a:'#2aa870',desc:'Chaque joueur reçoit 7 tuiles. À ton tour, pose une tuile dont un côté correspond à un bout de la chaîne. Si tu ne peux pas jouer, pioche dans la pioche, ou passe si elle est vide. Le premier qui n’a plus de tuiles gagne et marque les points restants de l’autre. Si la partie est bloquée, la plus petite main gagne.',ctl:[['Clic','Poser une tuile (en vert) ou piocher'],['1  /  2','Côté gauche / droit quand les deux sont possibles']],gain:'Victoire 15 pièces, égalité 5 pièces',rows:[['Victoire','+15 pièces'],['Égalité','+5 pièces'],['Score','points de la main adverse']],keys:'Souris'},
  riddle:{short:'Résous des énigmes à choix multiples.',name:'Énigmes',ico:'💡',a:'#ffd24a',desc:'Une énigme s’affiche avec quatre réponses possibles. Choisis la bonne. L’indice retire deux mauvaises réponses mais ne rapporte qu’un point au lieu de deux. Il n’y a pas de limite : les énigmes s’enchaînent jusqu’à ta dernière vie (3 vies, une mauvaise réponse en fait perdre une). Choisis un thème pour changer le décor.',ctl:[['Clic  ou  1 2 3 4','Choisir une réponse'],['Espace','Utiliser l’indice']],gain:'2 pièces par point (60 au maximum)',rows:[['Bonne réponse','+2 pts'],['Avec indice','+1 pt'],['Mauvaise réponse','−1 vie']],keys:'Souris + clavier'},
  farm:{cat:'farming',short:'Récolte, élève des animaux et fais grandir ta ferme.',name:'Ferme',ico:'🚜',a:'#5cb85c',desc:'Clique sur le champ pour récolter, puis achète des poules, un potager, des vaches, un tracteur et plus encore : ils récoltent tout seuls, même quand tu es parti. Améliore tes outils, attrape le papillon doré qui passe de temps en temps (il te donne 5 pièces Kartopia et un bonus), puis lance une nouvelle saison pour gagner des graines d’or qui boostent la production pour toujours. Ta progression est sauvegardée. Choisis un thème pour changer le décor.',ctl:[['Clic  ou  Espace','Récolter'],['1 2 3','Changer d’onglet'],['4','Quantité d’achat']],gain:'Papillon doré : 5 pièces. Nouvelle saison : 1 pièce par graine d’or (50 au maximum)',rows:[['Cultures','Récoltent seules'],['Hors ligne','50 % (jusqu’à 100 %)'],['Papillon doré','+5 pièces et un bonus'],['10 graines d’or','+1 % de production']],keys:'Souris + clavier'},
  dig:{cat:'farming',short:'Creuse toujours plus profond et trouve des gemmes.',name:'Mine profonde',ico:'⛏️',a:'#8a6ad8',desc:'Clique sur la roche pour creuser, puis engage des mineurs et achète pioches, wagonnets, dynamite et foreuses : ils extraient tout seuls, même quand tu es parti. Améliore ton équipement, attrape la gemme qui traverse l’écran de temps en temps (elle te donne 5 pièces Kartopia et un bonus), puis provoque un effondrement pour gagner des diamants qui boostent la production pour toujours. Ta progression est sauvegardée. Choisis un thème pour changer le décor.',ctl:[['Clic  ou  Espace','Creuser'],['1 2 3','Changer d’onglet'],['4','Quantité d’achat']],gain:'Gemme : 5 pièces. Effondrement : 1 pièce par diamant (50 au maximum)',rows:[['Équipe','Extrait seule'],['Hors ligne','50 % (jusqu’à 100 %)'],['Gemme','+5 pièces et un bonus'],['10 diamants','+1 % de production']],keys:'Souris + clavier'},
  fact:{cat:'farming',short:'Clique, achète des machines et bâtis ton empire de pièces.',name:'Usine à pièces',ico:'🏭',a:'#ffc233',desc:'Clique sur la presse pour fabriquer des pièces, puis achète des ouvriers et des machines qui en produisent toutes seules, même quand tu es parti. Améliore tes outils, attrape la pièce dorée qui traverse l’écran de temps en temps (elle te donne 5 pièces Kartopia et un bonus), puis vends ton usine pour gagner des brevets qui boostent la production définitivement. Ta progression est sauvegardée. Choisis un thème pour changer le décor.',ctl:[['Clic  ou  Espace','Fabriquer des pièces'],['1 2 3','Changer d’onglet'],['4','Quantité d’achat']],gain:'Pièce dorée : 5 pièces. Vendre l’usine : 1 pièce par brevet gagné (50 au maximum)',rows:[['Machines','Produisent seules'],['Hors ligne','50 % (jusqu’à 100 %)'],['Pièce dorée','+5 pièces et un bonus'],['10 brevets','+1 % de production']],keys:'Souris + clavier'},
  stp:{short:'Arrête le chrono pile sur le temps demandé.',name:'Pile à l’heure',ico:'⏱',a:'#ff5a78',desc:'L’ordinateur demande un temps au hasard, par exemple 6 secondes. Lance le chrono puis arrête-le le plus près possible de ce temps. Plus tu es proche, plus tu gagnes de points. En mode Facile tu vois le compteur tourner. En mode Difficile, il disparaît petit à petit bien avant le temps demandé. 5 manches par partie.',ctl:[['Clic  ou  Espace','Lancer puis arrêter le chrono']],gain:'Facile : 1 pièce par 50 points. Difficile : 1 pièce par 25 points',rows:[['Pile (±0,03 s)','100 pts'],['Moins proche','100 pts qui baissent'],['Trop loin','0 pt'],['Facile','jusqu’à 10 pièces'],['Difficile','jusqu’à 20 pièces']],keys:'Souris + clavier'},
  cats:{short:'Place un chat par ligne, colonne et zone de couleur, sans qu’ils se touchent.',name:'Chats siesteurs',ico:'🐈',a:'#ff9f4a',desc:'Une grille découpée en zones de couleur est créée pour toi, avec une seule solution. Installe un chat dans chaque ligne, chaque colonne et chaque zone, sans que deux chats se touchent, même en diagonale. Premier clic gauche : une croix, deuxième clic gauche : un chat, clic droit : on enlève. Tu as 3 vies : un chat mal placé en fait perdre une, peu importe l’erreur. Les niveaux se suivent et ta progression est enregistrée sur ton compte.',ctl:[['Clic gauche','1er clic : croix (maintiens et glisse : plusieurs croix), 2e clic : chat'],['Clic droit','Enlever la croix ou le chat'],['← ↑ ↓ →','Déplacer le curseur'],['Espace  ou  Entrée','Croix, chat, puis vide'],['X  /  C','Croix  /  chat'],['M','Mode effacer (téléphone)'],['R','Tout effacer']],gain:'Facile 10, moyen 15, difficile 20, extrême 30 pièces',rows:[['Facile (5×5)','+10'],['Moyen · niv. 5, 15, 25… (7×7)','+15'],['Difficile · niv. 10, 20, 30… (9×9)','+20'],['Extrême · niv. 50, 100… (10×10)','+30']],keys:'Souris + clavier'},
  mahj:{cat:'board',short:'Retire les paires de tuiles identiques et libres pour vider le plateau.',name:'Mah-jong',ico:'▥',a:'#3a4ab8',desc:'Des tuiles sont empilées en pyramide. Retire-les deux par deux en cliquant deux tuiles identiques. Une tuile est libre si rien n’est posé dessus et si son côté gauche ou son côté droit est dégagé. Les tuiles bloquées sont assombries. S’il n’y a plus de paire possible, les tuiles sont mélangées. Vide tout le plateau.',ctl:[['Souris','Cliquer deux tuiles identiques et libres'],['H','Indice (−1 pièce)']],gain:'Facile 10, moyen 15, difficile 20 pièces, −1 par indice',rows:[['Petite pyramide','+10'],['Moyenne pyramide','+15'],['Grande pyramide','+20'],['Chaque indice','−1 (peut être négatif)']],keys:'Souris'},
  soli:{cat:'cards',short:'Le solitaire classique : range toutes les cartes par couleur, de l’as au roi.',name:'Solitaire',ico:'♠',a:'#2aa870',desc:'Range les 52 cartes sur les quatre piles du haut, par couleur, de l’as jusqu’au roi. Dans les colonnes, empile les cartes en ordre décroissant en alternant rouge et noir. Seul un roi peut aller sur une colonne vide. Pioche une carte à la fois dans le tas en haut à droite quand tu es bloqué. Le nombre de passes dans la pioche dépend du niveau. Un indice te montre un coup possible mais enlève 1 pièce à ton gain. Tu peux choisir le dessin de tes cartes avant de jouer.',ctl:[['Clic','Jouer la carte automatiquement'],['Glisser','Déplacer une carte ou une suite'],['Clic sur la pioche  ou  D','Tirer des cartes'],['U','Annuler le dernier coup'],['H','Indice (−1 pièce)']],gain:'Facile 10, moyen 15, difficile 20 pièces, −1 par indice',rows:[['Facile (passes illimitées)','+10'],['Moyen (5 passes)','+15'],['Difficile (3 passes)','+20'],['Chaque indice','−1 (peut être négatif)']],keys:'Souris'},
  war:{cat:'cards',short:'La bataille : retourne ta carte, la plus forte gagne.',name:'Bataille',ico:'⚔',a:'#2aa870',desc:'Chaque joueur retourne la carte du dessus de sa pioche. La plus forte emporte les deux cartes, l’as est la plus forte. Si les cartes sont égales, c’est la bataille : chacun pose une carte cachée puis une carte visible, et le plus fort prend tout. Vide la pioche de l’adversaire en 100 manches, sinon celui qui a le plus de cartes gagne.',ctl:[['Clic  ou  Espace','Retourner la carte'],['A','Jeu automatique']],gain:'Facile 10, moyen 15, difficile 20 pièces, égalité +5',rows:[['Facile (tu as 30 cartes)','+10'],['Moyen (26 cartes chacun)','+15'],['Difficile (tu as 22 cartes)','+20'],['Égalité','+5']],keys:'Souris'},
  slots:{cat:'casino',short:'Fais tourner les rouleaux et aligne trois symboles.',name:'Machine à sous',ico:'🎰',a:'#c23a52',desc:'Choisis ta mise puis lance les rouleaux : tire la poignée à droite avec la souris, ou appuie sur Espace. Seule la ligne du milieu compte. Choisis un thème (Classique, Noël, Halloween, Pâques, Océan, Espace) : les symboles changent mais les gains sont les mêmes. Du symbole n°1 (le plus fréquent) au n°6 (le plus rare), plus un symbole est rare, plus il rapporte. Trois symboles identiques te rapportent un multiple de ta mise, et deux cerises te rendent une fois et demie ta mise. La mise est retirée de ta banque à chaque tour, les gains sont ajoutés tout de suite.',ctl:[['Souris','Lancer, choisir la mise'],['Espace  ou  Entrée','Lancer les rouleaux'],['↑ ↓','Changer la mise']],gain:'Trois symboles identiques : ×8 à ×150 la mise',rows:[['Trois du symbole n°1','×8'],['Trois du symbole n°2','×12'],['Trois du symbole n°3','×20'],['Trois du symbole n°4','×30'],['Trois du symbole n°5','×60'],['Trois du symbole n°6','×150'],['Exactement deux n°1','×1,5']],keys:'Clavier + souris'},
  roul:{cat:'casino',short:'Mise sur un numéro, une couleur ou une douzaine.',name:'Roulette',ico:'◎',a:'#2aa870',desc:'Roulette européenne, de 0 à 36. Pose des jetons sur les cases du tapis : un numéro, une douzaine, rouge ou noir, pair ou impair, ou la moitié basse ou haute. Plusieurs mises sont possibles en même temps. Si le 0 sort, seules les mises sur le 0 lui-même gagnent. Les gains sont arrondis à la pièce.',ctl:[['Clic gauche','Choisir un jeton, ajouter une mise sur une case'],['Clic droit','Retirer la valeur du jeton de la case'],['Espace  ou  Entrée','Lancer la bille'],['C','Effacer les mises']],gain:'Numéro ×36, le 0 ×50, douzaine ×5, autres ×2,5',rows:[['Un numéro','×36'],['Le 0','×50'],['Une douzaine','×5'],['Rouge / noir','×2,5'],['Pair / impair','×2,5'],['1-18 / 19-36','×2,5']],keys:'Clavier + souris'},
  bj:{cat:'casino',short:'Rapproche-toi de 21 sans le dépasser, face à la banque.',name:'Blackjack',ico:'♣',a:'#2aa870',desc:'Fais une main plus proche de 21 que la banque, sans dépasser. Les figures valent 10, l’as vaut 1 ou 11. Tu peux tirer une carte, rester, ou doubler ta mise (une seule carte de plus). La banque tire jusqu’à 17. Un blackjack (as et figure dès le départ) paie 3 pour 2. Tu peux choisir le dessin des cartes.',ctl:[['Souris','Boutons et jetons'],['Espace  ou  Entrée','Distribuer'],['C','Carte'],['R','Rester'],['D','Doubler']],gain:'Victoire ×2, blackjack ×2,5, égalité : mise rendue',rows:[['Victoire','×2 la mise'],['Blackjack','×2,5 la mise'],['Égalité','mise rendue'],['Défaite','perdu']],keys:'Clavier + souris'},
  hilo:{cat:'casino',short:'Devine si la prochaine carte est plus haute ou plus basse.',name:'Plus ou moins',ico:'⇅',a:'#6a5ae0',desc:'Une carte est retournée. Devine si la suivante sera plus haute ou plus basse. Chaque bonne réponse multiplie ton pot, d’autant plus que la réponse était risquée. Tu peux encaisser quand tu veux, mais une erreur ou une égalité te fait tout perdre. L’as est la carte la plus basse.',ctl:[['Souris','Boutons'],['↑','Plus haut'],['↓','Plus bas'],['Espace','Commencer ou encaisser']],gain:'Chaque bonne réponse multiplie le pot',rows:[['Bonne réponse','pot × cote'],['Encaisser','pot versé'],['Erreur ou égalité','mise perdue']],keys:'Clavier + souris'},
  vpok:{cat:'casino',short:'Fais la meilleure main de poker en un seul tirage.',name:'Vidéo poker',ico:'♥',a:'#2aa870',desc:'Tu reçois cinq cartes. Garde celles que tu veux, puis tire pour remplacer les autres, une seule fois. Ta main finale est payée selon le tableau, à partir d’une paire de valets. Tu peux choisir le dessin des cartes.',ctl:[['Souris','Clique les cartes à garder'],['1 – 5','Garder ou lâcher une carte'],['Espace  ou  Entrée','Distribuer, tirer']],gain:'Paire de valets ×1 jusqu’à la quinte flush royale ×250',rows:[['Paire de valets ou mieux','×1'],['Double paire','×2'],['Brelan','×3'],['Quinte','×4'],['Couleur','×6'],['Full','×9'],['Carré','×25'],['Quinte flush','×50'],['Quinte flush royale','×250']],keys:'Clavier + souris'},
  keno:{cat:'casino',short:'Choisis tes numéros et regarde le tirage.',name:'Keno',ico:'⑩',a:'#3a56d0',desc:'Choisis de 1 à 6 numéros parmi 40. Dix numéros sont tirés. Plus tu as de bons numéros, plus le gain est élevé. Le tableau de gains s’adapte au nombre de numéros choisis, et tu le vois avant de jouer.',ctl:[['Souris','Cliquer les numéros et les boutons'],['Espace  ou  Entrée','Lancer le tirage'],['C','Effacer ta sélection']],gain:'Gains variables selon le nombre de bons numéros',rows:[['Numéros à choisir','1 à 6'],['Numéros tirés','10 sur 40'],['Gains','affichés sous la grille']],keys:'Clavier + souris'},
  grat:{cat:'casino',short:'Gratte les cases : trois symboles identiques font gagner.',name:'Carte à gratter',ico:'✦',a:'#8a5ae0',desc:'Achète un ticket au prix de ta mise, puis gratte les neuf cases avec la souris, en maintenant le clic. Si tu trouves trois symboles identiques, tu gagnes le multiple indiqué. Tu peux aussi tout gratter d’un coup.',ctl:[['Souris (clic maintenu)','Gratter'],['Espace','Acheter, tout gratter']],gain:'Trois symboles identiques : ×2 à ×200 la mise',rows:[['Trois ×2','×2'],['Trois ×3','×3'],['Trois ×5','×5'],['Trois ×10','×10'],['Trois ×50','×50'],['Trois ×200','×200']],keys:'Souris'},
  dice:{cat:'casino',short:'Parie sur le total de deux dés.',name:'Deux dés',ico:'⚂',a:'#2aa870',desc:'Deux dés sont lancés. Parie que le total sera inférieur à 7, exactement 7, ou supérieur à 7. Les paris « moins » et « plus » paient 2,2 fois la mise, le 7 exact paie 5,4 fois.',ctl:[['Souris','Choisir le pari, lancer'],['← →','Changer de pari'],['Espace  ou  Entrée','Lancer les dés']],gain:'Moins / plus de 7 : ×2,2 · Exactement 7 : ×5,4',rows:[['Moins de 7','×2,2'],['Exactement 7','×5,4'],['Plus de 7','×2,2']],keys:'Clavier + souris'},
  plko:{cat:'casino',short:'Lâche des billes dans les picots.',name:'Plinko',ico:'●',a:'#3a56d0',desc:'Lâche une bille : elle rebondit sur les rangées de picots et tombe dans une case qui multiplie ta mise. Les cases du bord paient le plus. Choisis le risque : faible, moyen ou élevé (↑ ↓ ou Z / S). Jusqu’à 5 billes en même temps. 5 maps : plus il y a de rangées, plus les gains du bord sont gros. En mode Carré (mêmes maps, mais en grille, avec des gains plus élevés), tu choisis la colonne de départ avec Q / D, ← → ou en cliquant en haut : certaines colonnes rendent plus que d’autres.',gain:'Cases de ×0,1 à ×73 selon map et risque',rows:[['Risque faible','jusqu’à ×5'],['Risque moyen','jusqu’à ×18'],['Risque élevé','jusqu’à ×73 (selon la map)']],keys:'Clavier + souris'},
  horse:{cat:'casino',short:'Parie sur le cheval gagnant.',name:'Course de chevaux',ico:'♞',a:'#2aa870',desc:'Cinq chevaux, chacun avec sa cote. Choisis ton cheval (touches 1 à 5 ou clic), mise, puis lance la course. Si ton cheval gagne, tu touches la mise × la cote. Les favoris paient peu, les outsiders beaucoup.',gain:'Mise × cote du cheval',rows:[['Favori','≈ ×2,8'],['Milieu de peloton','≈ ×3,6 à ×7'],['Outsider','≈ ×10']],keys:'Touches 1 à 5 + Espace'},
  coin:{cat:'casino',short:'Double ou rien sur une pièce.',name:'Pile ou face',ico:'◉',a:'#8a5ae0',desc:'Choisis pile ou face et lance la pièce. Chaque victoire multiplie ta cagnotte par 1,9 : relance pour doubler encore ou encaisse quand tu veux. Une défaite fait perdre la cagnotte. Série maximale : 12 victoires.',gain:'×1,9 à chaque victoire',rows:[['1 victoire','×1,9'],['2 victoires','×3,6'],['3 victoires','×6,9'],['5 victoires','×24,8']],keys:'P / F, Espace, E'},
  crash:{cat:'casino',short:'Encaisse avant que la fusée explose.',name:'Crash',ico:'🚀',a:'#e0354a',desc:'Mise puis décolle : le multiplicateur grimpe sans arrêt. Encaisse avant le crash pour gagner ta mise × le multiplicateur. Si la fusée explose avant, tu perds ta mise. Tu peux régler un encaissement automatique avec ← →.',gain:'Mise × multiplicateur au moment d’encaisser',rows:[['Encaisser à ×1,5','mise × 1,5'],['Encaisser à ×2','mise × 2'],['Encaisser à ×10','mise × 10']],keys:'Espace, ← →'},
  bingo:{cat:'casino',short:'Remplis des lignes sur ta carte.',name:'Bingo',ico:'🎱',a:'#3a8cf0',desc:'Une carte 5×5 avec une case libre au centre. 40 boules sont tirées : tes numéros sortis se marquent tout seuls. Plus tu complètes de lignes, colonnes ou diagonales, plus tu gagnes. Tu peux changer de carte gratuitement avant de jouer (R).',gain:'Selon le nombre de lignes complétées',rows:[['1 ligne','×1,2'],['2 lignes','×3'],['3 lignes','×7'],['4 lignes','×18'],['5 lignes','×45'],['6 lignes','×100'],['7 lignes ou plus','×250'],['Carton plein','×1000']],keys:'Espace, R'},
  wheel:{cat:'casino',short:'Lance la roue et gagne un multiplicateur.',name:'Roue de la fortune',ico:'🎡',a:'#a050e8',desc:'Choisis ta mise puis lance la roue : elle tourne, ralentit et s’arrête sur un multiplicateur. Ton gain est ta mise multipliée par la case sous la flèche. Choisis aussi un thème avant de jouer.',gain:'Mise × multiplicateur de la case',rows:[['×0','mise perdue'],['×0,5','moitié remboursée'],['×1','mise remboursée'],['×2','mise doublée'],['×3','mise × 3'],['×10','JACKPOT : mise × 10']],keys:'Espace'},
  pusher:{cat:'casino',short:'Fais tomber les pièces du plateau.',name:'Pousse-pièces',ico:'🪙',a:'#e0a020',desc:'Chaque pièce que tu lâches coûte ta mise. Elle tombe devant le pousseur qui avance et recule : les pièces poussées vers le bord central tombent et te rapportent des pièces. Celles qui tombent dans les coins rouges sont perdues. La mise est verrouillée après la première pièce. Les pièces changent d’apparence selon le thème choisi.',gain:'Mise × valeur de la pièce tombée',rows:[['Pièce normale','mise × 1'],['Pièce bleue','mise × 2'],['Pièce d’or','mise × 3'],['Pièce rouge','mise × 5'],['Pièce diamant','mise × 10']],keys:'← →, Espace'},
  claw:{cat:'casino',short:'Attrape un jouet avec la pince.',name:'Machine à pinces',ico:'🧸',a:'#ff4aa8',desc:'Place la pince au-dessus d’un jouet avec ← →, puis descends. Plus tu es bien centré, plus elle a de chances de l’attraper. Les jouets plus précieux glissent plus facilement. Si tu le ramènes à la sortie, tu gagnes ta mise × la valeur du jouet. Les jouets changent selon le thème choisi.',gain:'Mise × valeur du jouet ramené',rows:[['Cube','×0,5'],['Balle','×1'],['Ourson','×2'],['Robot','×3'],['Licorne','×5'],['Dragon','×10']],keys:'← →, Espace'},
  chess:{cat:'board',short:'Parties d’échecs contre l’ordinateur, trois niveaux.',name:'Échecs',ico:'♞',a:'#4a5fc8',desc:'Joue les blancs contre l’ordinateur. Toutes les règles sont là : roque, prise en passant, promotion automatique en dame, échec et mat. Clique une pièce pour voir où elle peut aller.',ctl:[['Souris','Cliquer une pièce, puis sa case d’arrivée']],gain:'Facile 10, moyen 15, difficile 20 pièces, nul 5',rows:[['Victoire facile','+10'],['Victoire moyen','+15'],['Victoire difficile','+20'],['Match nul','+5']],keys:'Souris'},
  wordle:{cat:'mots',short:'Devine le mot caché grâce aux couleurs : mot du jour ou partie libre.',name:'Mot mystère',ico:'Ⓦ',a:'#3a56b8',desc:'Un mot est caché. Après chaque essai, vert = bonne lettre bien placée, jaune = bonne lettre mal placée, gris = lettre absente. Deux modes : le « Mot du jour » (5 lettres, un seul essai par jour, le même pour tout le monde, puis il faut attendre demain) et « Jouer » (mots de 4, 5 ou 6 lettres, autant de parties que tu veux).',ctl:[['A – Z','Écrire une lettre'],['Retour arrière','Effacer'],['Entrée','Valider'],['Souris','Clavier à l’écran']],gain:'12 pièces au 1er essai, 2 de moins par essai ; 4 lettres ×0,7 · 6 lettres ×1,5 ; mot du jour +5',rows:[['Mot du jour (5 lettres)','12 → 2, +5'],['Facile (4 lettres)','×0,7'],['Moyen (5 lettres)','×1'],['Difficile (6 lettres)','×1,5'],['1er essai (base)','12'],['Chaque essai en plus','−2']],keys:'Clavier + souris'},
  anag:{cat:'mots',short:'Remets les lettres dans l’ordre avant la fin du temps.',name:'Anagrammes',ico:'⇄',a:'#3a56b8',desc:'Des lettres mélangées forment un mot. Retrouve-le avant la fin des 90 secondes, avec un indice pour t’aider. Chaque mot trouvé rapporte 1 pièce par paire de lettres (nombre impair : on arrondit au-dessus). Tu peux passer un mot en perdant 5 secondes.',ctl:[['A – Z','Choisir une lettre'],['Retour arrière','Reprendre la dernière lettre'],['Souris','Cliquer les lettres']],gain:'1 pièce par paire de lettres (arrondi au-dessus)',rows:[['2 lettres','+1'],['3 – 4 lettres','+2'],['5 – 6 lettres','+3'],['7 – 8 lettres','+4'],['Passer un mot','−5 s']],keys:'Clavier + souris'},
  cryp:{cat:'mots',short:'Chaque numéro est une lettre : décode toute la grille.',name:'Mots codés',ico:'#',a:'#3a56b8',desc:'Dans cette grille de mots croisés sans définitions, chaque numéro cache toujours la même lettre. Quelques lettres sont données au départ. Trouve les autres en croisant les mots, tous les chiffres identiques changent en même temps.',ctl:[['Souris','Choisir une case'],['A – Z','Écrire une lettre'],['← ↑ ↓ →','Se déplacer'],['Retour arrière','Effacer'],['Entrée','Indice (−1 pièce)']],gain:'Petite 10, moyenne 15, grande 20 pièces, −1 par indice',rows:[['Petite grille','+10'],['Moyenne grille','+15'],['Grande grille','+20'],['Chaque indice','−1 (peut être négatif)']],keys:'Clavier + souris'},
  hang:{cat:'mots',short:'Devine le mot lettre par lettre avant d’être pendu.',name:'Pendu',ico:'☠',a:'#d9a066',desc:'Devine le mot caché lettre par lettre. Six erreurs et c’est perdu.',ctl:[['A – Z','Choisir une lettre'],['clic','Choisir une lettre']],gain:'10 pièces par mot trouvé, 5 de plus sans erreur',rows:[['Mot trouvé','+10'],['Sans erreur','+5']],keys:'Tape les lettres au clavier'},
  riff:{short:'Appuie sur les notes au bon moment et tiens le plus longtemps possible.',name:'Riff Rush',ico:'♬',a:'#8a4aff',desc:'Des notes tombent sur 4 pistes. Appuie sur la bonne touche quand une note arrive sur le cercle. Chaque note ratée ou mauvais appui vide ta barre d’énergie. Les notes réussies la remplissent. La musique accélère : tiens le plus longtemps possible ! Trois difficultés : Facile, Moyen, Difficile.',ctl:[['D  F  J  K','Jouer les 4 pistes (ou ← ↓ ↑ →)'],['Clic / toucher','Taper la piste']],gain:'1 pièce (Facile), 2 (Moyen) ou 3 (Difficile) toutes les 10 secondes tenues, 7 pièces (Facile), 15 (Moyen) ou 20 (Difficile) toutes les 25 notes réussies',rows:[['Note parfaite','+10 pts'],['Note bien placée','+5 pts'],['Note manquée','énergie −8 · −10 · −14'],['Mauvais appui','énergie −2 · −3 · −5'],['10 s tenues','+1 · +2 · +3 pièces'],['25 notes réussies','+7 · +15 · +20 pièces']],keys:'D F J K'},
  mole:{short:'Tape les taupes avant qu’elles ne se cachent.',name:'Taupes',ico:'◉',a:'#c98a52',desc:'Tape les taupes qui sortent des trous avant qu’elles ne disparaissent. Les taupes dorées rapportent plus.',ctl:[['Clic','Taper une taupe'],['A Z E / Q S D / W X C','Taper (disposition 3×3)'],['7 8 9 / 4 5 6 / 1 2 3','Taper (pavé numérique)']],gain:'1 pièce par taupe, 3 par taupe dorée, 5 par niveau, −2 et 1 cœur si tu tapes la taupe à casque, +1 si tu l’évites. 1 cœur perdu par taupe qui rentre dans son trou (3 = perdu), 1 regagné tous les 5 niveaux',rows:[['Taupe','+1'],['Taupe dorée','+3'],['Niveau suivant','+5'],['Taupe à casque frappée','−2 et ♥'],['Taupe à casque évitée','+1']],keys:'Clic sur les trous'},
  run:{short:'Cours, saute et baisse-toi pour éviter les obstacles.',name:'Course',ico:'»',a:'#5ad1ff',desc:'Cours le plus loin possible : saute par-dessus les caisses, baisse-toi sous les drones et ramasse les pièces.',ctl:[['Espace  ou  ↑  ou  Z','Sauter (reste appuyé pour sauter plus haut)'],['↓  ou  S','Se baisser'],['Clic','Sauter']],gain:'1 pièce par pièce ramassée, 3 tous les 100 m',rows:[['Pièce ramassée','+1'],['100 m','+3']],keys:'Espace pour sauter, ↓ pour se baisser'},
  shoot:{short:'Tire sur les cibles avant la fin du temps.',name:'Stand de tir',ico:'◎',a:'#ff5a6e',desc:'45 secondes pour toucher un maximum de cibles. Évite les bombes ! Tu as 6 balles, puis rechargement automatique.',ctl:[['Souris  +  clic','Viser et tirer'],['← → ↑ ↓  ou  ZQSD','Déplacer le viseur'],['Espace','Tirer'],['R','Recharger']],gain:'1 pièce par cible, 3 par cible dorée, −2 par bombe',rows:[['Cible','+1'],['Cible dorée','+3'],['Bombe touchée','−2']],keys:'Souris pour viser, clic pour tirer'},
  sok:{short:'Pousse toutes les caisses sur les cibles.',name:'Caisses',ico:'▣',a:'#b07a4a',desc:'Pousse les caisses sur les cibles dorées. Tu ne peux que pousser, jamais tirer. Les niveaux sont générés au hasard et toujours possibles.',ctl:[['← ↑ → ↓  ou  ZQSD','Se déplacer'],['U  ou  Retour arrière','Annuler le dernier mouvement'],['R','Recommencer le niveau (−15 s)']],gain:'Compte à rebours de 60 s pour toute la partie, +10 s tous les 5 niveaux terminés. 3 pièces par niveau, +2 sans annuler. Plus tu es rapide, plus tu marques',rows:[['Niveau terminé','+3'],['Sans annuler','+2'],['Temps restant','points']],keys:'Flèches ou ZQSD'},
  bomb:{short:'Pose des bombes pour éliminer tous les monstres.',name:'Bomber-Boy',ico:'●',a:'#ff5a46',desc:'Pose des bombes pour détruire les blocs et éliminer tous les monstres du labyrinthe. Cartes aléatoires, et tous les 5 niveaux une carte géante où les monstres posent aussi des bombes. Ne reste pas dans l’explosion !',ctl:[['← ↑ → ↓  ou  ZQSD','Se déplacer'],['Espace','Poser une bombe']],gain:'1 pièce par monstre, 5 par niveau. Les blocs cachent des bonus (portée, bombe, vitesse)',rows:[['Monstre éliminé','+1'],['Niveau terminé','+5'],['Grande carte (niv. 5, 10…)','+15']],keys:'Flèches puis Espace'},
  def:{short:'Détruis les missiles avant qu’ils touchent tes villes.',name:'Défense',ico:'✦',a:'#4aa8d8',desc:'Des missiles tombent du ciel sur tes 6 villes. Tu as 3 vies : chaque missile qui touche une ville ou ton canon en coûte une (les bâtiments restent debout). Vise avec la souris (ou les flèches) et tire : chaque tir explose à l’endroit visé et détruit tout ce qui passe dedans. Ta réserve est de 12 missiles. Missiles rapides, gros (2 tirs) ou qui zigzaguent. Chaque vague est un compte à rebours à survivre : 15 s la première, puis 5 s de plus à chaque vague.',ctl:[['Souris','Viser'],['Clic  ou  Espace','Tirer un missile'],['← ↑ → ↓','Viser au clavier'],['R','Recharger, une balle à la fois']],gain:'3 pièces par vague + 1 par vie restante, +3 de plus tous les 5 niveaux, +1 pièce tous les 10 missiles détruits. Le chargeur se remplit tout seul entre deux vagues',rows:[['Vague terminée','+3'],['Vie restante','+1'],['Tous les 5 niveaux','+3 de bonus'],['10 missiles détruits','+1']],keys:'Souris ou flèches puis Espace'},
  pin:{short:'Garde la bille en jeu et marque un maximum de points.',name:'Flipper',ico:'◉',a:'#8a6bff',desc:'Une table de flipper avec 9 maps à choisir : bumpers, cibles, obstacles et 3 billes. Lance la bille en maintenant Espace, puis relâche. Frappe les 3 cibles du haut pour monter le multiplicateur.',ctl:[['← / Q  ou  clic gauche','Flipper gauche'],['→ / D  ou  clic droit','Flipper droit'],['Espace','Lancer la bille (maintenir puis relâcher)']],gain:'1 pièce tous les 500 points, +5 pièces par série de 3 cibles',rows:[['Bumper','100 pts'],['Cible','200 pts'],['3 cibles','+5 pièces, +1000 pts, multiplicateur'],['500 points','+1 pièce']],keys:'Flèches ou Q D, Espace'},
  orb:{short:'Tire des perles colorées pour arrêter la chaîne avant le trou.',name:'Chaîne de perles',ico:'●',a:'#58a8ff',desc:'Des perles roulent vers un trou. Tire une perle de la même couleur que ses voisines : à 3 perles identiques collées, elles éclatent. Vide la chaîne avant qu’elle n’arrive au trou !',ctl:[['Souris','Viser'],['Clic  ou  Espace','Tirer']],gain:'1 pièce toutes les 12 perles, 3 pièces par niveau terminé',rows:[['12 perles éclatées','+1 pièce'],['Niveau terminé','+3 pièces']],keys:'Souris, Espace'},
  pipe:{short:'Fais pivoter les tuyaux pour relier le réservoir à la sortie.',name:'Tuyaux',ico:'┗',a:'#3fb6ff',desc:'Fais pivoter les tuyaux pour relier le réservoir d’eau (à gauche) à la sortie (à droite) avant la fin du chrono. Quand le temps est écoulé, l’eau coule toute seule : si le chemin est coupé, c’est une fuite et tu perds un cœur.',ctl:[['Souris','Cliquer un tuyau = le faire pivoter'],['← ↑ ↓ →','Choisir un tuyau'],['Espace  ou  R','Faire pivoter'],['Clic sur le réservoir','Ouvrir l’eau tout de suite']],gain:'5 pièces par niveau réussi, plus un bonus si tu ouvres l’eau en avance',rows:[['Niveau réussi','+5'],['Bonus d’avance','+1 par 6 s restantes'],['Fuite','−1 cœur (3 cœurs)']],keys:'Souris ou flèches + Espace'},
  chef:{short:'Prépare des burgers dans le bon ordre avant que les clients partent.',name:'Cuisine express',ico:'🍔',a:'#ff9f4a',desc:'Choisis burgers, pizzas ou sushis, puis des clients passent commande. Burgers : pain en bas, garnitures, pain au-dessus. Pizzas : pâte, sauce, garnitures, puis le four pour finir. Sushis : riz, garnitures, puis le nori pour rouler. Empile les ingrédients dans le bon ordre. Le jeu se joue par vagues : chaque vague compte 2 clients de plus que la précédente, et les commandes grossissent. Quand le burger est fermé, il est servi automatiquement au bon client. Si un client perd patience, tu perds un cœur.',ctl:[['Souris','Cliquer les ingrédients'],['1 2 3 4 5 6','Pain, steak, salade, tomate, fromage, oignon'],['A Z E Q S D','Les mêmes ingrédients (1 à 6)'],['C  ou  Retour arrière','Jeter l’assiette']],gain:'1 pièce pour 2 ingrédients (arrondi au pair au-dessus)',rows:[['Burger de 3 ou 4 ingrédients','+2'],['Burger de 5 ou 6 ingrédients','+3'],['Burger de 7 ou 8 ingrédients','+4'],['Client parti','−1 cœur (3 cœurs)']],keys:'Souris ou touches 1 à 6'},
  navy:{short:'Coule la flotte ennemie avant qu’elle coule la tienne.',name:'Bataille navale',ico:'⚓',a:'#4aa8f0',desc:'Chaque camp cache 5 navires sur une grille de 8×8. À tour de rôle, tire sur une case : à l’eau, touché ou coulé. Le premier qui coule toute la flotte adverse gagne. L’ennemi devient plus malin à chaque victoire.',ctl:[['Souris','Cliquer une case pour tirer'],['← ↑ ↓ →','Déplacer le viseur'],['Espace  ou  Entrée','Tirer'],['R','Mélanger ta flotte (avant le début)']],gain:'10 pièces par victoire, −5 par défaite, et chaque navire coulé rapporte (ou coûte) autant de pièces que de cases',rows:[['Victoire','+10'],['Défaite','−5'],['Tu coules un navire','+ nb de cases (2 à 4)'],['L’ennemi coule un navire','− nb de cases (2 à 4)']],keys:'Souris ou flèches + Espace'},
  cword:{cat:'mots',short:'Remplis la grille de mots croisés à l’aide des définitions.',name:'Mots croisés',ico:'▦',a:'#3a56b8',desc:'Une grille de mots croisés est créée pour toi à chaque partie. Clique une case, lis la définition en bas, puis tape les lettres. Les mots se croisent : une lettre peut servir à deux mots.',ctl:[['Souris','Choisir une case (re-clic = changer de sens)'],['A – Z','Écrire une lettre'],['← ↑ ↓ →','Se déplacer'],['Tab  ou  Espace','Changer de sens'],['Retour arrière','Effacer'],['Entrée','Indice (−1 pièce)']],gain:'Petite 10, moyenne 15, grande 20 pièces à la fin, −1 par indice (le total peut devenir négatif et se déduit de ta banque)',rows:[['Petite grille terminée','+10'],['Moyenne grille terminée','+15'],['Grande grille terminée','+20'],['Chaque indice','−1 (peut être négatif)']],keys:'Clavier + souris'},
  arrow:{cat:'mots',short:'Mots fléchés : les définitions sont dans la grille.',name:'Mots fléchés',ico:'➜',a:'#3a56b8',desc:'Les définitions sont écrites dans les cases bleues, avec une flèche qui montre où écrire le mot (vers la droite ou vers le bas). Clique une case bleue pour aller au début du mot.',ctl:[['Souris','Choisir une case ou une définition'],['A – Z','Écrire une lettre'],['← ↑ ↓ →','Se déplacer'],['Tab  ou  Espace','Changer de sens'],['Retour arrière','Effacer'],['Entrée','Indice (−1 pièce)']],gain:'Petite 10, moyenne 15, grande 20 pièces à la fin, −1 par indice (le total peut devenir négatif et se déduit de ta banque)',rows:[['Petite grille terminée','+10'],['Moyenne grille terminée','+15'],['Grande grille terminée','+20'],['Chaque indice','−1 (peut être négatif)']],keys:'Clavier + souris'},
  wsearch:{cat:'mots',short:'Retrouve tous les mots cachés dans la grille de lettres.',name:'Mots mêlés',ico:'▤',a:'#2a6aa8',desc:'Des mots sont cachés dans une grille de lettres. Fais glisser la souris sur un mot pour le sélectionner. Les mots peuvent se lire à l’endroit ou (en taille moyenne et grande) à l’envers et en diagonale.',ctl:[['Souris','Maintiens et glisse sur les lettres du mot']],gain:'1 pièce par mot trouvé : grille complète = 6, 8 ou 10 pièces',rows:[['Mot trouvé','+1'],['Petite grille complète (6 mots)','+6'],['Moyenne grille complète (8 mots)','+8'],['Grande grille complète (10 mots)','+10']],keys:'Souris'},
  garden:{short:'Plante des défenseurs pour arrêter les revenants avant la maison.',name:'Jardin assiégé',ico:'✿',a:'#4be07a',desc:'Des revenants avancent vers ta maison, rangée par rangée. Récolte des soleils pour planter des défenseurs : fleurs d’or qui produisent des soleils, tireurs de graines, citrouille bouclier, givre qui ralentit et piment explosif. Tiens 150 secondes ! Une tondeuse protège chaque rangée une seule fois.',ctl:[['Souris','Cliquer les soleils, choisir une plante puis une case'],['1 – 6','Choisir une plante'],['7  ou  X','Pelle (retirer une plante)']],gain:'1 pièce par 5 revenants repoussés, 15 pièces si tu tiens jusqu’au bout',rows:[['5 revenants repoussés','+1'],['Jardin sauvé','+15']],keys:'Souris, touches 1 à 7'},
};
let arcRun=null;
let fsManual=false;
function toggleFs(){const e=document.getElementById('acplay');if(!e)return;if(document.fullscreenElement){fsManual=true;document.exitFullscreen()}else if(e.requestFullscreen)e.requestFullscreen().then(()=>{try{if(navigator.keyboard&&navigator.keyboard.lock)navigator.keyboard.lock(['Escape']).catch(()=>{})}catch(x){}}).catch(()=>{})}
function stopArcade(){if(!arcRun)return;arcRun.stop();arcRun=null}
const SHIPS=[
  {n:'Comète',col:'#5ad1ff',rows:['.....#.....','....###....','....###....','..#######..','.#########.','###.###.###','#...#.#...#']},
  {n:'Faucon',col:'#ffa05a',rows:['#....#....#','#...###...#','##.#####.##','###########','.#########.','..##.#.##..','...#...#...']},
  {n:'Orbe',col:'#c79bff',rows:['.....#.....','...#####...','..#######..','.####.####.','.#########.','..#.###.#..','..#.....#..']},
  {n:'Foudre',col:'#ffe066',rows:['.....#.....','....###....','#...###...#','##.#####.##','###########','.##.###.##.','..#..#..#..']},
  {n:'Aigle',col:'#7dffb0',rows:['....#.#....','#...#.#...#','##.#####.##','.#########.','..#######..','...##.##...','....#.#....']},
  {n:'Raie',col:'#ff8fc8',rows:['....###....','..#######..','.#########.','###.###.###','##.......##','#...#.#...#','....#.#....']}
];
const ALLIES=[
  {n:'Drone',col:'#58d6a0',rows:['...#...','..###..','.#####.','##.#.##','#.....#']},
  {n:'Satellite',col:'#f4bf4f',rows:['#.....#','#.###.#','#######','#.###.#','#.....#']},
  {n:'Lance',col:'#ff8fc8',rows:['..#.#..','..###..','.#####.','#.###.#','#..#..#']}
];
let invTest=0,gdTest=0;
const TESTB=[[5,'Forteresse'],[15,'Traqueur'],[25,'Essaim'],[10,'Colosse'],[20,'Hydre'],[30,'Éclipse']];
const GD_PL=[['Fleur d’or',50,'100 PV','+25 soleils toutes les 8 s','#ffd23f'],['Tireur',100,'100 PV','22 dégâts toutes les 1,5 s','#5ad06a'],['Double',150,'100 PV','2 tirs de 22 dégâts','#8af09a'],['Citrouille',50,'800 PV','Mur : bloque les revenants','#ff8a2a'],['Givre',125,'100 PV','22 dégâts + ralentit de moitié (4 s)','#9ad4ff'],['Piment',125,'—','Explose : 1800 dégâts autour (3 rangées)','#e0354a']],
GD_MB=[['Normal','150 PV','1 case / 6 s','7 tirs','#8ab87a'],['Casque','400 PV','1 case / 6 s','19 tirs','#aab2cc'],['Coureur','110 PV','1 case / 3,6 s','5 tirs','#e0354a'],['Géant','1000 PV','1 case / 9,5 s','46 tirs','#a8641c']];
function gdPlantsHtml(){return `<h3>Les plantes</h3><ul class="gdg">${GD_PL.map((p,i)=>`<li><b style="color:${p[4]}">${i+1} · ${p[0]}</b><span>${p[1]} ☀ · ${p[2]}</span><em>${p[3]}</em></li>`).join('')}</ul>`}
function gdMobsHtml(){return `<h3>Les revenants</h3><ul class="gdg">${GD_MB.map(m=>`<li><b style="color:${m[4]}">${m[0]}</b><span>${m[1]} · ${m[2]}</span><em>Tué en ${m[3]} (Tireur)</em></li>`).join('')}</ul><p class="mut small">Ils grignotent 16 PV/s (le géant 60). Une tondeuse écrase toute la rangée, une fois par rangée.</p>`}
const SIDE_G={
link:{l:['Les règles',[['Relier','#4a8dff','Chaque paire de même couleur est reliée','Par un seul chemin continu'],['Sans croiser','#ff5a5a','Deux chemins ne se croisent jamais','Ni ne partagent une case'],['Tout remplir','#4be07a','Chaque case de la grille est occupée','Il n’y a aucune case vide à la fin'],['Couper','#ffd24a','Passer sur un autre chemin le coupe','Reprends-le depuis son point']]],r:['Comment jouer',[['Tracer','#9ad4ff','Clic gauche sur un point, puis glisse','Sur téléphone : pose le doigt et glisse'],['Corriger','#ffe066','Reviens en arrière pour raccourcir','Clic droit : efface le chemin touché'],['Départ','#8af09a','Reprends un chemin depuis son bout','Ou depuis un de ses points de couleur'],['Pièces','#ff9f4a','Facile +10 · moyen +15','Difficile +20 · extrême +30']]]},
  cats:{l:['Les règles',[['Une par ligne','#ff9f4a','Chaque ligne contient un seul chat','Jamais deux dans la même ligne'],['Une par colonne','#58a8ff','Chaque colonne contient un seul chat','Jamais deux dans la même colonne'],['Une par zone','#8af09a','Chaque zone de couleur contient un seul chat','Les zones sont séparées par un trait épais'],['Pas de contact','#ff7aa8','Deux chats ne se touchent jamais','Même en diagonale']]],
 r:['Comment jouer',[['Croix','#9ad4ff','Premier clic gauche sur une case : une croix. Maintiens et glisse pour en poser plusieurs','Sans risque, pour t’aider à réfléchir'],['Chat','#ffe066','Deuxième clic gauche : un chat','Un chat mal placé fait perdre une vie'],['Effacer','#c8a2ff','Clic droit : enlève la croix ou le chat','Maintiens et glisse pour enlever des croix. Sur téléphone : bouton « Tape : effacer »'],['Vies','#ff6b6b','3 vies : un chat mal placé en fait perdre une','Peu importe l’erreur'],['Niveaux','#58d6a0','Moyen tous les 5 niveaux, difficile tous les 10','Extrême tous les 50. Progression enregistrée'],['Score','#ffe066','Le score mondial est ton niveau le plus haut','']]]},
sudoku:{l:['Les règles',[['Les lignes','#58a8ff','Chaque ligne contient les chiffres de 1 à 9','Une seule fois chacun'],['Les colonnes','#4be0c8','Chaque colonne contient les chiffres de 1 à 9','Une seule fois chacun'],['Les carrés','#ffe066','Chaque carré de 3×3 contient les chiffres de 1 à 9','Une seule fois chacun'],['Grille unique','#c8a2ff','Une seule solution possible','Pas besoin de deviner : tout se déduit']]],
 r:['Comment jouer',[['Placer','#8af09a','Clique une case, puis un chiffre en bas ou au clavier','Les chiffres de départ ne changent pas'],['Notes','#9ad4ff','N : petits chiffres pour noter les possibilités','Utile pour éliminer les candidats'],['Indice','#ff9f4a','Entrée ou H : révèle un chiffre','−1 pièce par indice, le compteur peut devenir négatif'],['Victoire','#4be07a','Grille complète et correcte','Facile +10, moyen +15, difficile +20']]]},
cryp:{l:['Le principe',[['Un numéro = une lettre','#4be0c8','Chaque chiffre cache toujours la même lettre','Les chiffres identiques changent ensemble'],['Une lettre = un numéro','#ffe066','Deux numéros différents ne sont jamais la même lettre',''],['Pas de définitions','#9ad4ff','Tu devines les mots avec les lettres déjà connues','Quelques lettres sont données au départ']]],
 r:['Comment jouer',[['Écrire','#8af09a','Clique une case puis tape une lettre','La lettre s’affiche partout où il y a ce numéro'],['Indice','#ff9f4a','Entrée : révèle une lettre','−1 pièce par indice, le compteur peut devenir négatif'],['Astuce','#c8a2ff','Cherche d’abord les mots courts et les lettres fréquentes','E, A, S, R, I, N sont très courantes'],['Victoire','#4be07a','Toute la grille est décodée','Petite +10, moyenne +15, grande +20']]]},
chess:{l:['Les pièces',[['Roi','#ffe066','1 case dans toutes les directions','Ne doit jamais rester en échec'],['Dame','#ff9f4a','Autant de cases que tu veux','Lignes, colonnes et diagonales'],['Tour','#9ad4ff','Lignes et colonnes','Sert aussi au roque'],['Fou','#8af09a','Diagonales, autant de cases que tu veux','Reste sur la même couleur'],['Cavalier','#c8a2ff','Saute en L (2 cases puis 1)','Passe par-dessus les pièces'],['Pion','#e8ecff','Avance de 1 case (2 au départ)','Prend en diagonale · devient dame au bout']]],
 r:['Les règles',[['Échec','#ff7a8a','Ton roi est attaqué : tu dois le protéger',''],['Échec et mat','#ff7a8a','Impossible de parer l’échec : partie perdue',''],['Roque','#ffe066','Roi + tour en un coup, si aucun n’a bougé','et si le roi ne passe pas par une case attaquée'],['Prise en passant','#8af09a','Un pion peut prendre un pion qui vient d’avancer de 2 cases',''],['Match nul','#9ad4ff','Pat, rois seuls, ou 50 coups sans prise ni pion','Rapporte 5 pièces'],['Niveaux','#e8ecff','Facile : l’ordinateur fait des erreurs','Difficile : il réfléchit 3 coups à l’avance']]]},
checkers:{l:['Les pièces',[['Pion','#e8ecff','Avance d’une case en diagonale','Prend en avant et en arrière'],['Dame','#ffd23f','Se déplace de plusieurs cases en diagonale','Prend de loin, en sautant par-dessus un pion'],['Promotion','#8af09a','Un pion qui atteint le bout du plateau devient une dame','']]],
 r:['Les règles',[['Prise obligatoire','#ff7a8a','Si tu peux prendre, tu dois le faire','Les cases d’arrivée d’une prise sont en rouge'],['Prises multiples','#ffe066','Tu enchaînes plusieurs prises dans le même coup','Clique la case d’arrivée finale'],['Victoire','#4be07a','Prends tous les pions adverses ou bloque-les',''],['Match nul','#9ad4ff','50 coups sans prise ni mouvement de pion','Rapporte 5 pièces'],['Niveaux','#e8ecff','Facile : l’ordinateur fait des erreurs','Difficile : il réfléchit 5 coups à l’avance']]]}};
function sideHtml(id,side){if(id==='garden')return side==='l'?gdPlantsHtml():gdMobsHtml();const g=SIDE_G[id];if(!g){const A=ARCADE[id];if(!A||side!=='l'||!A.desc)return '';const cols=['#4be0c8','#ffe066','#9ad4ff','#8af09a','#ff9f4a','#c8a2ff'];const ph=A.desc.split(/(?<=[.!?])\s+/).filter(x=>x.trim());return `<h3>Règles du jeu</h3><ul class="gdg">${ph.map((p,i)=>`<li><b style="color:${cols[i%6]}">${i+1}</b><span>${p}</span></li>`).join('')}</ul>`}const [t,it]=g[side];return `<h3>${t}</h3><ul class="gdg">${it.map(p=>`<li><b style="color:${p[1]}">${p[0]}</b><span>${p[2]}</span>${p[3]?`<em>${p[3]}</em>`:''}</li>`).join('')}</ul>`}
function sideFs(id){const l=sideHtml(id,'l'),r=sideHtml(id,'r');return (l?'<div class="gdfs gdl">'+l+'</div>':'')+(r?'<div class="gdfs gdr">'+r+'</div>':'')}
function chessTuto(){const N=5,C=11,P=[
['Roi','R','#ffe066',[[-1,-1],[0,-1],[1,-1],[-1,0],[1,0],[-1,1],[0,1],[1,1]],[],'1 case, partout'],
['Dame','D','#ff9f4a',(()=>{const o=[];for(let k=1;k<3;k++)[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]].forEach(d=>o.push([d[0]*k,d[1]*k]));return o})(),[],'Toutes directions'],
['Tour','T','#9ad4ff',(()=>{const o=[];for(let k=1;k<3;k++)[[1,0],[-1,0],[0,1],[0,-1]].forEach(d=>o.push([d[0]*k,d[1]*k]));return o})(),[],'Lignes et colonnes'],
['Fou','F','#8af09a',(()=>{const o=[];for(let k=1;k<3;k++)[[1,1],[1,-1],[-1,1],[-1,-1]].forEach(d=>o.push([d[0]*k,d[1]*k]));return o})(),[],'Diagonales'],
['Cavalier','C','#c8a2ff',[[1,-2],[-1,-2],[2,-1],[-2,-1],[2,1],[-2,1],[1,2],[-1,2]],[],'En L, saute'],
['Pion','P','#e8ecff',[[0,-1],[0,-2]],[[-1,-1],[1,-1]],'1 ou 2 cases, prend en diagonale']];
const card=([n,l,col,mv,cp,txt])=>{const cx=2,cy=n==='Pion'?3:2;let g='';for(let j=0;j<N;j++)for(let i=0;i<N;i++)g+=`<rect x="${i*C}" y="${j*C}" width="${C}" height="${C}" fill="${(i+j)%2?'#b07a45':'#ead9b0'}"/>`;
 mv.forEach(([dx,dy])=>{const x=cx+dx,y=cy+dy;if(x>=0&&x<N&&y>=0&&y<N)g+=`<circle cx="${x*C+C/2}" cy="${y*C+C/2}" r="3.4" fill="#28a050"/>`});
 cp.forEach(([dx,dy])=>{const x=cx+dx,y=cy+dy;g+=`<circle cx="${x*C+C/2}" cy="${y*C+C/2}" r="4.6" fill="none" stroke="#e0354a" stroke-width="1.8"/>`});
 g+=`<circle cx="${cx*C+C/2}" cy="${cy*C+C/2}" r="5.6" fill="${col}" stroke="#10143a" stroke-width="1.2"/><text x="${cx*C+C/2}" y="${cy*C+C/2+3.4}" font-size="9" font-weight="700" text-anchor="middle" fill="#10143a" font-family="monospace">${l}</text>`;
 return `<div class="tcard"><svg width="${N*C}" height="${N*C}" viewBox="0 0 ${N*C} ${N*C}" aria-hidden="true">${g}</svg><b style="color:${col}">${n}</b><small>${txt}</small></div>`};
return `<details class="testbox tuto"><summary>Tuto : déplacements des pièces</summary><div class="tgrid">${P.map(card).join('')}<p class="tnote">Points verts : cases possibles · cercle rouge : prise du pion. Le cavalier est la seule pièce qui saute par-dessus les autres.</p></div></details>`}
function pokerTuto(){const H=[
['Paire de valets','×1','J♥ J♠ 4♦ 8♣ 2♠',2,'Deux valets, dames, rois ou as'],
['Double paire','×2','9♥ 9♣ 5♦ 5♠ K♣',4,'Deux paires différentes'],
['Brelan','×3','7♥ 7♠ 7♦ K♣ 2♠',3,'Trois cartes identiques'],
['Quinte','×4','5♥ 6♠ 7♦ 8♣ 9♠',5,'Cinq valeurs qui se suivent'],
['Couleur','×6','A♥ 9♥ 6♥ 4♥ 2♥',5,'Cinq cartes de la même couleur'],
['Full','×9','Q♥ Q♠ Q♦ 4♣ 4♠',5,'Un brelan et une paire'],
['Carré','×25','8♥ 8♠ 8♦ 8♣ K♠',4,'Quatre cartes identiques'],
['Quinte flush','×50','4♠ 5♠ 6♠ 7♠ 8♠',5,'Quinte de la même couleur'],
['Quinte flush royale','×250','10♥ J♥ Q♥ K♥ A♥',5,'10, V, D, R, As de la même couleur']];
const card=([n,m,cs,k,t])=>{const w=15,h=21,g=2;let sv='';cs.split(' ').forEach((x,i)=>{const su=x.slice(-1),r=x.slice(0,-1),red=su==='♥'||su==='♦',hl=k===5?true:(n==='Double paire'?i<4:n==='Full'?true:i<k),px=i*(w+g);
sv+=`<g opacity="${hl?1:.35}"><rect x="${px}" y="0" width="${w}" height="${h}" rx="2" fill="#f4efe2" stroke="${hl?'#e0b030':'#10143a'}" stroke-width="${hl?1.4:1}"/><text x="${px+w/2}" y="10" font-size="${r.length>1?7:9}" font-weight="700" text-anchor="middle" fill="${red?'#c8283c':'#10143a'}" font-family="monospace">${r}</text><text x="${px+w/2}" y="19" font-size="9" text-anchor="middle" fill="${red?'#c8283c':'#10143a'}">${su}</text></g>`});
const W=5*w+4*g;return `<div class="tcard"><svg class="pk" width="${W}" height="${h}" viewBox="0 0 ${W} ${h}" aria-hidden="true">${sv}</svg><b style="color:#ffe066">${n} ${m}</b><small>${t}</small></div>`};
return `<details class="testbox tuto"><summary>Tuto : les mains du poker</summary><div class="tgrid">${H.map(card).join('')}<p class="tnote">Du plus faible au plus fort. Les cartes en pleine couleur forment la main, les autres ne comptent pas. Moins qu’une paire de valets, tu ne gagnes rien.</p></div></details>`}
function checkersTuto(){const N=5,C=11;
const disc=(x,y,w,k,o)=>`<g opacity="${o||1}"><circle cx="${x*C+C/2}" cy="${y*C+C/2+.6}" r="4.4" fill="${w?'#b8ae90':'#0b0d22'}"/><circle cx="${x*C+C/2}" cy="${y*C+C/2}" r="4.4" fill="${w?'#f4efe0':'#3a3f78'}"/>${k?`<path d="M${x*C+C/2-3} ${y*C+C/2+1.6}L${x*C+C/2-3.4} ${y*C+C/2-2}L${x*C+C/2-1.2} ${y*C+C/2-.4}L${x*C+C/2} ${y*C+C/2-2.6}L${x*C+C/2+1.2} ${y*C+C/2-.4}L${x*C+C/2+3.4} ${y*C+C/2-2}L${x*C+C/2+3} ${y*C+C/2+1.6}Z" fill="#ffd23f"/>`:''}</g>`;
const dot=(x,y)=>`<circle cx="${x*C+C/2}" cy="${y*C+C/2}" r="2.8" fill="#28a050"/>`,ring=(x,y)=>`<circle cx="${x*C+C/2}" cy="${y*C+C/2}" r="5.6" fill="none" stroke="#e0354a" stroke-width="1.6"/>`;
const P=[['Pion','#e8ecff','1 case en diagonale, vers l’avant',[[2,3,1,0]],[[1,2],[3,2]],[]],
['Dame','#ffd23f','Plusieurs cases, en diagonale',[[2,2,1,1]],[[1,1],[0,0],[3,1],[4,0],[1,3],[0,4],[3,3],[4,4]],[]],
['Prise du pion','#ff7a8a','Saute un pion adverse, avant ou arrière',[[1,3,1,0],[2,2,0,0]],[[3,1]],[[2,2]]],
['Prise de la dame','#ff9f4a','La dame prend de loin',[[0,4,1,1],[2,2,0,0]],[[3,1],[4,0]],[[2,2]]],
['Prises multiples','#ffe066','On enchaîne dans le même coup',[[0,4,1,0],[1,3,0,0],[3,1,0,0]],[[2,2],[4,0]],[[1,3],[3,1]]],
['Promotion','#8af09a','Au bord adverse : devient dame',[[1,1,1,0],[2,0,1,1,.55]],[[0,0]],[]]];
const card=([n,col,txt,ds,dots,rings])=>{let g='';for(let j=0;j<N;j++)for(let i=0;i<N;i++)g+=`<rect x="${i*C}" y="${j*C}" width="${C}" height="${C}" fill="${(i+j)%2===(ds[0][0]+ds[0][1])%2?'#8a5a34':'#e6d5a8'}"/>`;
 rings.forEach(([x,y])=>{g+=ring(x,y)});dots.forEach(([x,y])=>{g+=dot(x,y)});ds.forEach(([x,y,w,k,o])=>{g+=disc(x,y,w,k,o)});
 return `<div class="tcard"><svg width="${N*C}" height="${N*C}" viewBox="0 0 ${N*C} ${N*C}" aria-hidden="true">${g}</svg><b style="color:${col}">${n}</b><small>${txt}</small></div>`};
return `<details class="testbox tuto"><summary>Tuto : déplacements des pièces</summary><div class="tgrid">${P.map(card).join('')}<p class="tnote">Points verts : cases possibles · cercle rouge : pion pris. Si tu peux prendre, tu dois le faire !</p></div></details>`}
function testPicker(){return `<details class="testbox"><summary>Mode Boss</summary><div class="tbtn">${TESTB.map(([w,n])=>`<button class="btn sm" data-act="testboss" data-w="${w}">${w%10===0?'Gros':'Mini'} · ${n}</button>`).join('')}</div></details>`}
const PONGC=[['Menthe','#7dffb0'],['Ciel','#5ad1ff'],['Or','#f4bf4f'],['Violet','#c79bff'],['Blanc','#e8ecff']];
const GLIDEC=[['Orange','#ff9f6b'],['Ciel','#5ad1ff'],['Or','#f4bf4f'],['Violet','#c79bff'],['Rose','#ff8fc8']];
const GSKINS=[{n:'Jet',eye:[6,1],rows:['.....##..','.#######.','#########','.#######.','.....##..']},{n:'Fusée',eye:[7,2],rows:['.##........','#########..','###########','#########..','.##........']},{n:'Soucoupe',eye:[4,0],rows:['...###...','..#####..','#########','.#######.','..#...#..']},
  {n:'Flèche',eye:[6,2],rows:['.#.........','.###.......','###########','.###.......','.#.........']},
  {n:'Poisson',eye:[8,2],rows:['.#...####..','##.#######.','###########','##.#######.','.#...####..']},
  {n:'Biplan',eye:[9,2],rows:['..#..#.....','..##.##....','###########','..##.##....','..#..#.....']}];
function gsprSvg(sk,col,p){const cl=[];sk.rows.forEach((r,y)=>{for(let x=0;x<r.length;x++)if(r[x]==='#')cl.push([x,y,(x===sk.eye[0]&&y===sk.eye[1])?'#ffffff':col])});return pxSvg(cl,11,5,p)}
function glidePicker(){const cur=state.glideSkin||0,col=(GLIDEC[state.glideCol||0]||GLIDEC[0])[1];
  return `<div class="gskins" role="group" aria-label="Apparence">${GSKINS.map((x,i)=>`<button class="gskin" data-act="gskin" data-s="${i}" aria-pressed="${i===cur}" aria-label="${x.n}"><span class="gsp">${gsprSvg(x,col,4)}</span><small>${x.n}</small></button>`).join('')}</div>${pongPicker('glide')}`}
const CSKINS=[
  {n:'Robot',m:'#5ad1ff',o:'#e8ecff',x:'#0b0d22',rows:['....o....','.#######.','.#x###x#.','.#######.','#########','#.#####.#','..#####..','..#...#..','.##...##.']},
  {n:'Poussin',m:'#ffe066',o:'#ff9f43',x:'#0b0d22',rows:['...###...','..#####..','.#x###x#.','.###o###.','#########','#########','.#######.','...o.o...','..oo.oo..']},
  {n:'Lapin',m:'#ff8fc8',o:'#ffd6ea',x:'#0b0d22',rows:['.##...##.','.#o...o#.','.#######.','.#x###x#.','.###o###.','.#######.','#########','.#######.','.##...##.']},
  {n:'Fantôme',m:'#c79bff',o:'#f0e4ff',x:'#0b0d22',rows:['..#####..','.#o#####.','#########','##x###x##','#########','#########','#########','#########','#.##.##.#']},
  {n:'Astronaute',m:'#e8ecff',o:'#8fd0ff',x:'#2a4a8a',rows:['..#####..','.#######.','#xxxxxxx#','#xoxxxxx#','.#######.','#########','#.#####.#','..#...#..','.##...##.']},
  {n:'Chat',m:'#ffa05a',o:'#ff6a8a',x:'#0b0d22',rows:['.#.....#.','.##...##.','.#######.','.#x###x#.','.###o###.','#########','.#######.','.#######.','.##...##.']}
];
function drawSk(c,sk,x,y,px){sk.rows.forEach((r,j)=>{for(let i=0;i<r.length;i++){const ch=r[i];if(ch==='.')continue;c.fillStyle=ch==='#'?sk.m:ch==='o'?sk.o:sk.x;c.fillRect(Math.round(x+i*px),Math.round(y+j*px),px,px)}})}
const TEAMS={c4:[['Équipe rouge','#ff5a6e','●'],['Équipe jaune','#ffd23f','●']],ttt:[['Équipe bleue (X)','#5ad1ff','✕'],['Équipe rouge (O)','#ff5a6e','○']]};
function teamPicker(id){const cur=state[id+'Team']||0;return `<div class="gskins teams" role="group" aria-label="Équipe">${TEAMS[id].map((t,i)=>`<button class="gskin" data-act="team" data-g="${id}" data-s="${i}" aria-pressed="${i===cur}" aria-label="${t[0]}"><span class="gsp" style="font-size:30px;line-height:1;color:${t[1]}">${t[2]}</span><small>${t[0]}</small></button>`).join('')}</div>`}
const MAZEC=[['Ciel','#5ad1ff'],['Menthe','#7dffb0'],['Or','#ffd23f'],['Rose','#ff8fc8'],['Violet','#c79bff']];
function mixHex(h,t){const n=parseInt(h.slice(1),16);let r=n>>16,g=n>>8&255,b=n&255;const f=t>0?255:0,a=Math.abs(t);r=Math.round(r+(f-r)*a);g=Math.round(g+(f-g)*a);b=Math.round(b+(f-b)*a);return '#'+((1<<24)+(r<<16)+(g<<8)+b).toString(16).slice(1)}
function mazePicker(){const cur=state.mazeCol||0;return `<div class="gskins teams" role="group" aria-label="Couleur du personnage">${MAZEC.map((t,i)=>`<button class="gskin" data-act="mzcol" data-s="${i}" aria-pressed="${i===cur}" aria-label="${t[0]}"><span class="gsp" style="display:block;width:26px;height:26px;margin:0 auto;border-radius:4px;background:${t[1]};box-shadow:inset 0 5px 0 ${mixHex(t[1],.5)}"></span><small>${t[0]}</small></button>`).join('')}</div>`}
const RUNSK=[{n:'Robot',b:'#5ad1ff',l:'#8fe1ff',s:'#2a8fb8',h:'#a8e8ff',v:'#0b0d22',e:'#7dffb0',acc:'ant'},{n:'Ninja',b:'#3a3f66',l:'#5a6090',s:'#232744',h:'#4a5080',v:'#e8ecff',e:'#0b0d22',acc:'band'},{n:'Astronaute',b:'#e8ecff',l:'#ffffff',s:'#9aa6e8',h:'#f4f6ff',v:'#ffb84a',e:'#ffe9a8',acc:'helm'},{n:'Dino',b:'#58d68d',l:'#8ff0b5',s:'#2f9a5e',h:'#7be8a8',v:'#0b0d22',e:'#ffe066',acc:'dino'},{n:'Chat',b:'#ff9f5a',l:'#ffc48f',s:'#c4682a',h:'#ffb070',v:'#0b0d22',e:'#7dffb0',acc:'cat'},{n:'Lapin',b:'#ffb8d6',l:'#ffd6e8',s:'#d9709a',h:'#ffd6e8',v:'#0b0d22',e:'#ffffff',acc:'bunny'}];
function runPicker(){const cur=state.runSkin||0;return `<div class="gskins" role="group" aria-label="Personnage">${RUNSK.map((x,i)=>{const cl=[],R=(a,b,w,h,c)=>{for(let u=0;u<w;u++)for(let v=0;v<h;v++)cl.push([a+u,b+v,c])};
  R(2,1,6,5,x.h);R(4,2,4,2,x.v);R(6,2,1,1,x.e);R(2,6,6,5,x.b);R(2,6,6,1,x.l);R(2,11,2,2,x.s);R(6,11,2,2,x.s);
  if(x.acc==='ant'){R(4,0,1,1,'#e8ecff');}else if(x.acc==='band'){R(2,3,6,1,'#ff5a6e');R(0,3,2,1,'#ff5a6e')}else if(x.acc==='helm'){R(1,0,8,1,'rgba(255,255,255,.6)');R(1,0,1,6,'rgba(255,255,255,.6)');R(8,0,1,6,'rgba(255,255,255,.6)')}else if(x.acc==='dino'){R(3,0,1,1,x.s);R(5,0,1,1,x.s);R(7,0,1,1,x.s);R(0,8,2,1,x.b)}else if(x.acc==='bunny'){R(2,0,2,2,x.h);R(6,0,2,2,x.h);R(2,-0,1,1,x.s);R(0,8,2,2,'#ffffff')}else{R(2,0,1,1,x.h);R(7,0,1,1,x.h);R(0,8,2,1,x.b);R(0,7,1,1,x.b)}
  return `<button class="gskin" data-act="rskin" data-s="${i}" aria-pressed="${i===cur}" aria-label="${x.n}"><span class="gsp">${pxSvg(cl,10,13,3)}</span><small>${x.n}</small></button>`}).join('')}</div>`}
const SOKSK=['Ouvrier','Princesse','Fantôme'];
function sokPicker(){const cur=state.sokSkin||0;return `<div class="gskins" role="group" aria-label="Personnage">${SOKSK.map((n,i)=>{const cl=[],R=(a,b,w,h,c)=>{for(let u=0;u<w;u++)for(let v=0;v<h;v++)cl.push([a+u,b+v,c])};const P=(a,b,c)=>cl.push([a,b,c]);
  if(i===0){R(2,2,6,4,'#ff9f6b');R(2,1,6,1,'#ffd23f');R(4,0,2,1,'#ffd23f');R(3,3,1,2,'#0b0d22');R(6,3,1,2,'#0b0d22');R(2,6,6,5,'#5ad1ff');R(2,6,6,1,'#8fe1ff');R(2,11,2,2,'#2a8fb8');R(6,11,2,2,'#2a8fb8')}
  else if(i===1){R(1,2,8,8,'#f4bf4f');R(3,3,4,4,'#ffd6b8');R(3,3,4,1,'#f4bf4f');R(2,1,6,1,'#ffd23f');P(2,0,'#ffd23f');P(5,0,'#ffd23f');P(7,0,'#ffd23f');P(5,1,'#ff5a6e');P(3,5,'#0b0d22');P(6,5,'#0b0d22');P(3,6,'#ff9fb0');P(6,6,'#ff9fb0');R(3,7,4,1,'#ffd6b8');R(2,8,6,2,'#ff8fc8');R(2,8,6,1,'#ffb8dc');R(1,10,8,3,'#ff8fc8');R(1,10,8,1,'#ffb8dc');R(1,12,8,1,'#c04a8a');R(2,9,6,1,'#c04a8a')}
  else{R(3,0,4,1,'#f4f1ff');R(2,1,6,1,'#f4f1ff');R(1,2,8,8,'#f4f1ff');R(7,2,2,8,'#d9d4f5');R(1,2,1,7,'#ffffff');R(3,3,2,3,'#14102a');R(6,3,2,3,'#14102a');P(3,3,'#ffffff');P(6,3,'#ffffff');P(2,6,'#ffb8d6');P(8,6,'#ffb8d6');R(4,7,2,1,'#14102a');R(1,10,2,2,'#f4f1ff');R(4,10,2,2,'#f4f1ff');R(7,10,2,2,'#f4f1ff');R(0,5,1,3,'#f4f1ff');R(9,5,1,3,'#d9d4f5')}
  return `<button class="gskin" data-act="sokskin" data-s="${i}" aria-pressed="${i===cur}" aria-label="${n}"><span class="gsp">${pxSvg(cl,10,13,3)}</span><small>${n}</small></button>`}).join('')}</div>`}
const BOMBC=[['Blanc','#e8ecff'],['Bleu','#5ad1ff'],['Rouge','#ff5a6e'],['Vert','#7dffb0'],['Violet','#c79bff']];
const DEFSK=[
  {n:'Classique',b:'#8f96c8',b2:'#c4cbe6',t:'#5ad1ff',bar:'#e8ecff',bar2:'#8f96c8',tip:'#ffd23f',w:6,len:17},
  {n:'Militaire',b:'#4a6a3a',b2:'#7aa058',t:'#2e4a28',bar:'#7b9a58',bar2:'#3a5a2a',tip:'#d8dcb0',w:9,len:15,twin:1},
  {n:'Laser',b:'#3a2a7a',b2:'#7a5af0',t:'#5ad1ff',bar:'#a98bff',bar2:'#5a3ad0',tip:'#7dffee',w:4,len:19,glow:1},
  {n:'Doré',b:'#c98f1d',b2:'#ffd23f',t:'#ff5a6e',bar:'#ffe066',bar2:'#c98f1d',tip:'#ff5a6e',w:7,len:17},
  {n:'Rouge',b:'#8f1f2a',b2:'#ff5a6e',t:'#ffe066',bar:'#ff8272',bar2:'#8f1f2a',tip:'#fff3a8',w:10,len:13,twin:1}];
const PINMAPS=[
  {n:'Classique',t:[132,180,228],b:[[140,150,15],[212,150,15],[176,204,15]],s:[]},
  {n:'Triangle',t:[132,180,228],b:[[176,112,13],[132,172,13],[220,172,13],[176,160,9]],s:[]},
  {n:'Colonne',t:[120,170,220],b:[[108,140,13],[236,140,13],[172,208,12]],s:[[172,104,172,172,.5]]},
  {n:'Deux couloirs',t:[110,170,230],b:[[172,128,16],[112,212,12],[232,212,12]],s:[[66,96,112,160,.5],[278,96,232,160,.5]]},
  {n:'Diamant',t:[132,180,228],b:[[172,100,10],[122,150,10],[222,150,10],[172,200,10],[172,150,13]],s:[]},
  {n:'Mur de bumpers',t:[100,180,260],b:[[70,130,9],[120,130,9],[170,130,9],[220,130,9],[270,130,9],[95,186,9],[145,186,9],[195,186,9],[245,186,9]],s:[]},
  {n:'Sablier',t:[132,180,228],b:[[172,196,14],[104,208,11],[240,208,11],[172,120,9]],s:[[56,104,148,146,.5],[288,104,196,146,.5]]},
  {n:'Anneau',t:[132,180,228],b:[[172,160,14],[172,108,8],[218,134,8],[218,186,8],[172,212,8],[126,186,8],[126,134,8]],s:[]},
  {n:'Zigzag',t:[110,170,230],b:[[246,108,13],[96,196,13],[172,216,11]],s:[[44,118,140,142,.6],[296,160,204,182,.6],[44,176,110,196,.6]]}
];
const PINCOL=['#ff5a6e','#5ad1ff','#ffd23f','#7be28a','#c79bff','#ff9f6b','#5ad1ff','#ff5a6e','#ffd23f'];
function chefPicker(){const cur=state.chefMode||0,I=[['Burgers','<svg width="44" height="44" viewBox="0 0 44 44"><path d="M6 20a16 12 0 0 1 32 0z" fill="#e0a050"/><rect x="5" y="22" width="34" height="4" rx="2" fill="#3fb060"/><rect x="6" y="26" width="32" height="5" rx="2.5" fill="#6a3a22"/><rect x="6" y="31" width="32" height="5" rx="3" fill="#e0a050"/></svg>'],['Pizzas','<svg width="44" height="44" viewBox="0 0 44 44"><circle cx="22" cy="22" r="19" fill="#d8a860"/><circle cx="22" cy="22" r="16" fill="#e0354a"/><circle cx="22" cy="22" r="14" fill="#ffd23f"/><circle cx="16" cy="17" r="3.4" fill="#e0546a"/><circle cx="28" cy="20" r="3.4" fill="#e0546a"/><circle cx="20" cy="29" r="3.4" fill="#e0546a"/><circle cx="29" cy="29" r="2" fill="#3fb060"/><circle cx="13" cy="26" r="2" fill="#3fb060"/></svg>'],['Sushis','<svg width="44" height="44" viewBox="0 0 44 44"><ellipse cx="22" cy="30" rx="17" ry="8" fill="#e8e2d0"/><ellipse cx="22" cy="24" rx="18" ry="8.5" fill="#f4f1e8"/><ellipse cx="22" cy="21" rx="17" ry="7.5" fill="#ff8a4a"/><path d="M8 20q6-3 12 0M18 24q6-3 12 0M26 19q5-2 9 0" stroke="#ffd0a8" stroke-width="1.6" fill="none"/><rect x="19" y="11" width="6" height="26" rx="2" fill="#1a2a24"/></svg>']];return `<div class="gskins" role="group" aria-label="Plat">${I.map((t,i)=>`<button type="button" class="gskin" data-act="chefmode" data-s="${i}" aria-pressed="${i===cur}"><span class="gsp">${t[1]}</span><small>${t[0]}</small></button>`).join('')}</div>`}
function gardenPicker(){const cur=state.gardenSk||0,C=[['Jour','#5cb85c','#7ac0f0'],['Soir','#2f6a5a','#2a2050'],['Neige','#e4f0f8','#b8d8f0']];return `<div class="gskins" role="group" aria-label="Décor">${C.map((t,i)=>`<button type="button" class="gskin" data-act="gardensk" data-s="${i}" aria-pressed="${i===cur}"><span class="gsp"><svg width="44" height="44" viewBox="0 0 44 44"><rect width="44" height="22" fill="${t[2]}"/><rect y="22" width="44" height="22" fill="${t[1]}"/><circle cx="32" cy="11" r="5" fill="${i===1?'#e8ecff':'#ffd23f'}"/><path d="M12 36v-10" stroke="#2f7a3a" stroke-width="3"/><circle cx="12" cy="24" r="5" fill="#5ad06a"/></svg></span><small>${t[0]}</small></button>`).join('')}</div>`}
const DECKS=[{name:'Classique',paper:'#fbf8ee',edge:'#8a8fb8',red:'#d93a4e',blk:'#10143a',felt:'#0e3a2e',felt2:'#0b2a22',line:'#4a8a72',line2:'#2f6a56',txt:'#8fc8b0'}];
function thDecor(c,k,t,W,H){const y0=26,y1=H-6,sw=(y,sd)=>Math.sin(y/18+sd)*4;c.save();c.lineCap='round';
  for(const sd of[0,1]){const cx=sd?W-7:7,dir=sd?-1:1;
    if(k===0){for(let i=0,y=y0+6;y<y1;i++,y+=13){const on=(i+Math.floor(t*6))%3===0;c.fillStyle=on?'rgba(255,226,122,.3)':'rgba(255,226,122,.0)';if(on){c.beginPath();c.arc(cx,y,6,0,6.283);c.fill()}c.fillStyle=on?'#ffe27a':'#8a6a20';c.beginPath();c.arc(cx,y,2.6,0,6.283);c.fill()}}
    else if(k===1){c.strokeStyle='#2f8f45';c.lineWidth=3.2;c.beginPath();for(let y=y0;y<=y1;y+=4){const x=cx+sw(y,sd);y===y0?c.moveTo(x,y):c.lineTo(x,y)}c.stroke();c.strokeStyle='#1e6a30';c.lineWidth=1;c.beginPath();for(let y=y0;y<=y1;y+=4){const x=cx+sw(y,sd)+1;y===y0?c.moveTo(x,y):c.lineTo(x,y)}c.stroke();
      for(let i=0,y=y0+8;y<y1;i++,y+=20){const x=cx+sw(y,sd)+dir*3,col=['#ff4a5e','#ffd23f','#4fd8ff','#6fe06a'][i%4],on=Math.sin(t*3+i*1.3+sd*2)>-.2;c.globalAlpha=on?1:.35;if(on){c.fillStyle=col;c.globalAlpha=.25;c.beginPath();c.arc(x,y+2,6,0,6.283);c.fill();c.globalAlpha=1}c.fillStyle=col;c.beginPath();c.arc(x,y+2,2.8,0,6.283);c.fill();c.fillStyle='#10143a';c.fillRect(x-1,y-2,2,2);c.globalAlpha=1}}
    else if(k===2){const ox=sd?W:0;c.strokeStyle='rgba(230,230,255,.38)';c.lineWidth=1;for(let a=0;a<=4;a++){const an=a*Math.PI/8;c.beginPath();c.moveTo(ox,y0);c.lineTo(ox+dir*Math.cos(an)*34,y0+Math.sin(an)*34);c.stroke()}for(let r=10;r<=30;r+=10){c.beginPath();for(let a=0;a<=4;a++){const an=a*Math.PI/8,x=ox+dir*Math.cos(an)*r,y=y0+Math.sin(an)*r;a?c.lineTo(x,y):c.moveTo(x,y)}c.stroke()}
      const sy=y0+70+Math.sin(t*1.3+sd*2)*10+sd*60;c.strokeStyle='rgba(230,230,255,.5)';c.beginPath();c.moveTo(cx,y0);c.lineTo(cx,sy);c.stroke();c.fillStyle='#10081a';c.strokeStyle='#8a5ad8';c.beginPath();c.arc(cx,sy+3,3.6,0,6.283);c.fill();for(let q=-1;q<=1;q+=2){c.beginPath();c.moveTo(cx,sy+3);c.lineTo(cx+q*6,sy-1);c.moveTo(cx,sy+3);c.lineTo(cx+q*6,sy+7);c.stroke()}c.fillStyle='#ff4a4a';c.fillRect(cx-1.5,sy+2,1,1);c.fillRect(cx+.5,sy+2,1,1);
      c.fillStyle='#ff8a1c';c.beginPath();c.arc(cx,y1-6,6,0,6.283);c.fill();c.fillStyle='#4a8a2a';c.fillRect(cx-1,y1-14,2,4);c.fillStyle='#241632';c.fillRect(cx-3,y1-8,2,2);c.fillRect(cx+1,y1-8,2,2)}
    else if(k===3){c.strokeStyle='#3fb04a';c.lineWidth=2.4;c.beginPath();for(let y=y0;y<=y1;y+=4){const x=cx+Math.sin(y/20+sd+t*.8)*3.5;y===y0?c.moveTo(x,y):c.lineTo(x,y)}c.stroke();
      for(let i=0,y=y0+12;y<y1;i++,y+=36){const x=cx+Math.sin(y/20+sd+t*.8)*3.5+dir*4,pc=['#ff9ac8','#ffe27a','#fff','#b79aff'][i%4];c.fillStyle=pc;for(let p=0;p<5;p++){const a=p*Math.PI*2/5+i;c.beginPath();c.arc(x+Math.cos(a)*3.2,y+Math.sin(a)*3.2,2.4,0,6.283);c.fill()}c.fillStyle=pc==='#ffe27a'?'#ff8a1c':'#ffd23f';c.beginPath();c.arc(x,y,2,0,6.283);c.fill()}}
    else if(k===4){for(let b=0;b<3;b++){const h=80+b*28,bx=cx+dir*(b*3-3);c.strokeStyle=['#2fb07a','#1f9a6a','#3fc88a'][b];c.lineWidth=3;c.beginPath();for(let y=y1;y>=y1-h;y-=5){const f=(y1-y)/h,x=bx+Math.sin(t*1.5+y/14+b+sd)*4*f;y===y1?c.moveTo(x,y):c.lineTo(x,y)}c.stroke()}
      c.strokeStyle='rgba(190,244,255,.8)';c.lineWidth=1;for(let i=0;i<4;i++){const yy=y1-((t*16+i*80+sd*40)%(y1-y0)),xx=cx+dir*(Math.sin(t*2+i)*4+3);c.beginPath();c.arc(xx,yy,1.6+(i%2),0,6.283);c.stroke()}}
    else{for(let i=0;i<14;i++){const y=y0+((i*47+sd*23)%(y1-y0)),x=cx+((i*13)%9-4)*dir,a=.4+.6*Math.abs(Math.sin(t*2+i+sd)),r=i%3===0?3:1.4;c.globalAlpha=a;c.fillStyle=i%4===0?'#c58aff':'#fff3b0';if(i%3===0){c.beginPath();c.moveTo(x,y-r*1.6);c.lineTo(x+r*.45,y-r*.45);c.lineTo(x+r*1.6,y);c.lineTo(x+r*.45,y+r*.45);c.lineTo(x,y+r*1.6);c.lineTo(x-r*.45,y+r*.45);c.lineTo(x-r*1.6,y);c.lineTo(x-r*.45,y-r*.45);c.fill()}else{c.beginPath();c.arc(x,y,r,0,6.283);c.fill()}c.globalAlpha=1}
      if(sd===0){const p=(t%7)/1.1;if(p<1){const sx=-10+p*70,sy=y0+20+p*40;c.strokeStyle='rgba(255,255,255,'+(1-p)+')';c.lineWidth=1.6;c.beginPath();c.moveTo(sx,sy);c.lineTo(sx-22,sy-14);c.stroke()}}}}
  c.restore()}
/* ---------- Thèmes de la Machine à sous pour les jeux sans sélection (décors + couleurs) ---------- */
const GTH_IDS=['sudoku','slide','riff','navy','blocks','orb','link','mine','memo','snake','shoot','mole','pipe','anag','hang'];
const GTH_FX=['none','hue-rotate(-80deg) saturate(1.15)','sepia(.65) saturate(2.2) hue-rotate(-25deg) brightness(.95)','hue-rotate(60deg) saturate(.7) brightness(1.3)','hue-rotate(-35deg) saturate(1.25)','hue-rotate(45deg) saturate(1.3) brightness(.92)'];
function gthIdx(id){const g=state.gth||{};return Math.min(SLOT_TH.length-1,g[id]||0)}
function gthPick(id){if(!GTH_IDS.includes(id))return '';const cur=gthIdx(id);return '<span class="mut small">Choisis ton thème</span><div class="gskins gthp" role="group" aria-label="Thème" style="grid-template-columns:repeat(3,1fr);gap:5px;width:100%">'+SLOT_TH.map((t,i)=>`<button type="button" class="gskin" data-act="gth" data-s="${i}" aria-pressed="${i===cur}" style="padding:3px 2px;min-width:0"><span class="gsp" style="font-size:20px;line-height:1.1;height:auto">${t.ic}</span><small style="font-size:10px">${t.n}</small></button>`).join('')+'</div>'}
const GTH_PV={stp:'stTh',seq:'sqTh',dom:'dmTh',riddle:'enTh',fact:'fcTh',farm:'fmTh',dig:'dgTh'};
const GTH_PS={slots:'slotTh',roul:'rlTh',bj:'bjTh',hilo:'hlTh',vpok:'vpTh',keno:'knTh',grat:'grTh',dice:'dcTh',horse:'hrTh',coin:'cnTh',bingo:'bgTh',wheel:'whTh',pusher:'puTh',claw:'clTh'};
/* infos d'aperçu : décor, cadre et fond du thème choisi (les jeux de GTH_IDS sont aussi recolorés) */
function gthInfo(id){
  if(GTH_IDS.includes(id)){const i=gthIdx(id),T=SLOT_TH[i];return{k:i,trim:T.trim,bg:T.bg,bg2:T.bg2,fx:GTH_FX[i],always:1}}
  if(GTH_PV[id]){const T=STP_TH[Math.min(STP_TH.length-1,state[GTH_PV[id]]||0)];return{k:T.dk,trim:T.ac,bg:T.bg,bg2:T.pn}}
  if(GTH_PS[id]){const i=Math.min(SLOT_TH.length-1,state[GTH_PS[id]]||0),T=SLOT_TH[i];return{k:i,trim:T.trim,bg:T.bg,bg2:T.bg2}}
  return null}
let gthRaf=0;
function gthApply(){cancelAnimationFrame(gthRaf);const id=ui.game,cv=document.getElementById('arc'),wrap=cv&&cv.parentElement,inf=gthInfo(id);
  if(!wrap||!inf)return;
  cv.style.filter=inf.fx&&inf.fx!=='none'?inf.fx:'';
  wrap.style.setProperty('--gth-trim',inf.trim);wrap.style.setProperty('--gth-bg',inf.bg);
  const pl=document.getElementById('acplay');if(pl){pl.style.setProperty('--gth-bg',inf.bg);pl.style.setProperty('--gth-bg2',inf.bg2)}
  let ov=document.getElementById('gthfx');if(!ov){ov=document.createElement('canvas');ov.id='gthfx';ov.width=cv.width;ov.height=cv.height;ov.setAttribute('aria-hidden','true');ov.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:4';cv.insertAdjacentElement('afterend',ov)}
  const c=ov.getContext('2d'),loop=t=>{if(!document.body.contains(ov))return;const so=document.getElementById('acov'),show=inf.always||(so&&!so.hidden);
    if(show){wrap.dataset.gth='1';if(pl)pl.dataset.gth='1'}else{delete wrap.dataset.gth;if(pl)delete pl.dataset.gth}
    c.clearRect(0,0,ov.width,ov.height);if(show)thDecor(c,inf.k,t/1000,ov.width,ov.height);gthRaf=requestAnimationFrame(loop)};gthRaf=requestAnimationFrame(loop)}
/* ---------- Manette tactile (téléphone) pour les jeux qui se jouent au clavier ---------- */
const PADS={snake:['LURD'],cross:['LURD'],maze:['LURD'],memo:['LURD'],sok:['LURD',[['↶','u'],['⟲','r']]],bomb:['LURD',[['💣',' ']]],blocks:['LRD',[['⟳','ArrowUp'],['⤓',' ']]],rocks:['LR',[['▲','ArrowUp'],['●',' ']]],pong:['LR'],inv:['LR',[['●',' ']]],brick:['LR',[['▶',' ']]],glide:['',[['⤒',' ']]],run:['',[['⤒','ArrowUp'],['⤓','ArrowDown']]],pin:['LR',[['●',' ']]]};
const PAD_K={L:'ArrowLeft',R:'ArrowRight',U:'ArrowUp',D:'ArrowDown'},PAD_I={L:'◀',R:'▶',U:'▲',D:'▼'},PAD_P={U:'2/1',L:'1/2',R:'3/2',D:'2/3'};
function padApply(){const old=document.getElementById('tpad');if(old)old.remove();
  const cfg=PADS[ui.game],pl=document.getElementById('acplay');
  if(!cfg||!pl||!window.matchMedia||!matchMedia('(pointer:coarse)').matches)return;
  const bar=pl.querySelector('.acbar');if(!bar)return;
  const fire=(k,t,rep)=>document.dispatchEvent(new KeyboardEvent(t,{key:k,code:k.length===1?(k===' '?'Space':'Key'+k.toUpperCase()):k,bubbles:true,cancelable:true,repeat:!!rep}));
  const wire=(btn,k,hold)=>{let t1=0,t2=0;const up=()=>{clearTimeout(t1);clearInterval(t2);if(btn.classList.contains('on')){btn.classList.remove('on');fire(k,'keyup')}};
    btn.addEventListener('pointerdown',e=>{e.preventDefault();try{btn.setPointerCapture(e.pointerId)}catch(_){}btn.classList.add('on');fire(k,'keydown',false);if(hold)t1=setTimeout(()=>{t2=setInterval(()=>fire(k,'keydown',true),90)},260)});
    ['pointerup','pointercancel','lostpointercapture'].forEach(ev=>btn.addEventListener(ev,up));btn.addEventListener('contextmenu',e=>e.preventDefault())};
  const root=document.createElement('div');root.id='tpad';root.className='tpad';root.setAttribute('aria-label','Commandes tactiles');
  if(cfg[0]){const dp=document.createElement('div');dp.className='dp';[...cfg[0]].forEach(d=>{const b=document.createElement('button');b.type='button';b.textContent=PAD_I[d];b.setAttribute('aria-label',PAD_K[d]);b.style.gridArea=PAD_P[d].replace('/',' / ');b.style.gridColumn=PAD_P[d].split('/')[0];b.style.gridRow=PAD_P[d].split('/')[1];wire(b,PAD_K[d],true);dp.appendChild(b)});root.appendChild(dp)}else root.appendChild(document.createElement('span'));
  if(cfg[1]){const ab=document.createElement('div');ab.className='ab';cfg[1].forEach(([l,k])=>{const b=document.createElement('button');b.type='button';b.textContent=l;wire(b,k,false);ab.appendChild(b)});root.appendChild(ab)}
  bar.insertAdjacentElement('afterend',root)}
function slotSyms(c){
    const ci=(x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,6.283);c.fill()},el=(x,y,rx,ry,col,rot)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,rot||0,0,6.283);c.fill()},rc=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)},po=(col,...p)=>{c.fillStyle=col;c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();c.fill()},ln=(col,w,...p)=>{c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.stroke();c.lineCap='butt'},sp=(x,y,col,r)=>po(col,x,y-r,x+r*.3,y-r*.3,x+r,y,x+r*.3,y+r*.3,x,y+r,x-r*.3,y+r*.3,x-r,y,x-r*.3,y-r*.3);
    const DR=[null,[
      (x,y)=>{el(x-9,y+1,12,5,'#2f8f45',-.55);el(x+9,y+1,12,5,'#2f8f45',.55);ln('#1e6a30',1.2,x-17,y+6,x-3,y-2);ln('#1e6a30',1.2,x+17,y+6,x+3,y-2);ci(x-4,y+4,4.5,'#d93a4e');ci(x+4,y+4,4.5,'#d93a4e');ci(x,y-3,4.5,'#e0354a');ci(x-5.5,y+2.5,1.2,'#fff');ci(x+2.5,y+2.5,1.2,'#fff');ci(x-1.5,y-4.5,1.2,'#fff')},
      (x,y)=>{const P=()=>{c.beginPath();c.moveTo(x+7,y+17);c.lineTo(x+7,y-6);c.arc(x-1,y-6,8,0,Math.PI,true)};c.lineCap='round';c.strokeStyle='#c8ccd8';c.lineWidth=11;P();c.stroke();c.strokeStyle='#fff';c.lineWidth=9;P();c.stroke();c.strokeStyle='#d93a4e';c.lineWidth=9;c.setLineDash([4,5]);P();c.stroke();c.setLineDash([]);c.lineCap='butt'},
      (x,y)=>{po('#2f8f45',x,y-18,x+9,y-6,x-9,y-6);po('#2f8f45',x,y-12,x+13,y+3,x-13,y+3);po('#256f38',x,y-4,x+17,y+13,x-17,y+13);rc(x-3,y+13,6,5,'#7a4a20');sp(x,y-19,'#ffb800',5);ci(x-5,y+8,2,'#e0354a');ci(x+6,y+6,2,'#58a8ff');ci(x-1,y-1,2,'#ffd23f');ci(x+4,y-8,1.7,'#e0354a');ci(x-4,y-6,1.5,'#58a8ff')},
      (x,y)=>{rc(x-13,y-6,26,20,'#d93a4e');rc(x-13,y-6,26,5,'#b02a3e');rc(x-3,y-6,6,20,'#ffd23f');rc(x-13,y+2,26,5,'#ffd23f');el(x-6,y-10,6,4,'#ffd23f',-.4);el(x+6,y-10,6,4,'#ffd23f',.4);ci(x,y-7,3,'#e0a010')},
      (x,y)=>{ci(x,y+9,11,'#f4f8ff');ci(x,y-8,8,'#f4f8ff');c.strokeStyle='#b8c4e0';c.lineWidth=1.2;c.beginPath();c.arc(x,y+9,11,0,6.283);c.stroke();c.beginPath();c.arc(x,y-8,8,0,6.283);c.stroke();rc(x-9,y-17,18,3,'#10143a');rc(x-5,y-23,10,7,'#10143a');rc(x-8,y-2,16,4,'#d93a4e');ci(x-3,y-10,1.3,'#10143a');ci(x+3,y-10,1.3,'#10143a');po('#ff8a1c',x,y-8,x+9,y-6,x,y-5);ci(x,y+6,1.4,'#10143a');ci(x,y+11,1.4,'#10143a')},
      (x,y)=>{ci(x,y+4,10,'#f6c9a0');el(x,y+13,11,9,'#fff');c.strokeStyle='#c8d0e8';c.lineWidth=1;c.beginPath();c.ellipse(x,y+13,11,9,0,0,6.283);c.stroke();po('#d93a4e',x-11,y-3,x+11,y-3,x+2,y-20);ci(x+2,y-20,3.5,'#fff');c.stroke();rc(x-12,y-5,24,5,'#fff');ci(x-4,y+3,1.4,'#10143a');ci(x+4,y+3,1.4,'#10143a');ci(x,y+7,2.2,'#e07a6a')}],
    [
      (x,y)=>{po('#ff8a1c',x-17,y-7,x-9,y,x-17,y+7);po('#ff8a1c',x+17,y-7,x+9,y,x+17,y+7);el(x,y,10,7,'#ff8a1c');ln('#8a4ae8',2.4,x-4,y-6,x-4,y+6);ln('#8a4ae8',2.4,x+4,y-6,x+4,y+6);ln('#8a4ae8',2.4,x,y-7,x,y+7)},
      (x,y)=>{c.fillStyle='#8a5ad8';c.beginPath();c.moveTo(x,y-2);c.quadraticCurveTo(x-8,y-14,x-20,y-8);c.quadraticCurveTo(x-16,y-3,x-18,y+3);c.quadraticCurveTo(x-12,y,x-9,y+6);c.quadraticCurveTo(x-5,y+1,x,y+4);c.quadraticCurveTo(x+5,y+1,x+9,y+6);c.quadraticCurveTo(x+12,y,x+18,y+3);c.quadraticCurveTo(x+16,y-3,x+20,y-8);c.quadraticCurveTo(x+8,y-14,x,y-2);c.fill();el(x,y+1,4,6,'#5a2aa0');po('#5a2aa0',x-4,y-4,x-3,y-10,x-1,y-4);po('#5a2aa0',x+4,y-4,x+3,y-10,x+1,y-4);ci(x-1.8,y-1,1.1,'#ff4a4a');ci(x+1.8,y-1,1.1,'#ff4a4a')},
      (x,y)=>{c.fillStyle='#f4f4ff';c.beginPath();c.moveTo(x-11,y+15);c.lineTo(x-11,y-4);c.arc(x,y-4,11,Math.PI,0);c.lineTo(x+11,y+15);c.lineTo(x+7,y+11);c.lineTo(x+3.5,y+15);c.lineTo(x,y+11);c.lineTo(x-3.5,y+15);c.lineTo(x-7,y+11);c.closePath();c.fill();el(x-4,y-5,2.2,3.2,'#241632');el(x+4,y-5,2.2,3.2,'#241632');el(x,y+3,2.4,3,'#241632')},
      (x,y)=>{el(x-6,y+2,9,12,'#e8741a');el(x+6,y+2,9,12,'#e8741a');el(x,y+2,8,13,'#ff8a1c');rc(x-2,y-14,4,6,'#4a8a2a');po('#ffd23f',x-7,y-3,x-2,y-3,x-4.5,y+2);po('#ffd23f',x+7,y-3,x+2,y-3,x+4.5,y+2);c.fillStyle='#ffd23f';c.beginPath();c.moveTo(x-8,y+6);c.lineTo(x-4,y+9);c.lineTo(x-2,y+6);c.lineTo(x,y+9);c.lineTo(x+2,y+6);c.lineTo(x+4,y+9);c.lineTo(x+8,y+6);c.lineTo(x+4,y+13);c.lineTo(x-4,y+13);c.closePath();c.fill()},
      (x,y)=>{ci(x,y-3,12,'#f4f0e0');rc(x-7,y+6,14,9,'#f4f0e0');ci(x-5,y-2,3.6,'#241632');ci(x+5,y-2,3.6,'#241632');po('#241632',x,y+3,x+2.2,y+7,x-2.2,y+7);rc(x-4,y+11,1.4,4,'#241632');rc(x,y+11,1.4,4,'#241632');rc(x+3,y+11,1.4,4,'#241632')},
      (x,y)=>{ln('#ff8a1c',3.5,x-10,y+3,x-12,y+14);ln('#ff8a1c',3.5,x+10,y+3,x+12,y+14);ci(x,y+6,10,'#6fd06a');po('#6a3aa8',x-18,y-3,x+18,y-3,x+4,y-22);rc(x-9,y-6,18,4,'#8a4ae8');rc(x-3,y-8,6,6,'#ffd23f');rc(x-1.5,y-6.5,3,3,'#6a3aa8');ci(x-4,y+4,1.6,'#241632');ci(x+4,y+4,1.6,'#241632');po('#4aa040',x,y+5,x+3,y+11,x-1,y+10);c.strokeStyle='#241632';c.lineWidth=1.5;c.beginPath();c.arc(x,y+9,4,.2,Math.PI-.2);c.stroke()}],
    [
      (x,y)=>{el(x,y,11,14,'#ff9ac8');c.save();c.beginPath();c.ellipse(x,y,11,14,0,0,6.283);c.clip();c.strokeStyle='#fff';c.lineWidth=3;c.beginPath();c.moveTo(x-12,y+1);for(let i=0;i<6;i++)c.lineTo(x-12+i*5+2.5,y+(i%2?2:-3));c.stroke();ci(x-4,y-8,1.8,'#58c8ff');ci(x+4,y-8,1.8,'#58c8ff');ci(x-4,y+8,1.8,'#ffd23f');ci(x+4,y+8,1.8,'#ffd23f');c.restore();el(x-4,y-7,2,4,'rgba(255,255,255,.6)',-.4)},
      (x,y)=>{ci(x,y+4,12,'#ffd23f');ci(x,y-8,8,'#ffd84a');po('#ff8a1c',x-3,y-7,x+3,y-7,x,y-3);ci(x-3,y-10,1.4,'#10143a');ci(x+3,y-10,1.4,'#10143a');el(x-9,y+4,4,7,'#f4b820',.3);ln('#ff8a1c',2,x-4,y+15,x-4,y+19);ln('#ff8a1c',2,x+4,y+15,x+4,y+19);po('#ffd23f',x-2,y-16,x,y-20,x+2,y-16)},
      (x,y)=>{po('#ff8a1c',x-7,y-10,x+7,y-10,x,y+19);ln('#e06a10',1.5,x-4,y-4,x+2,y-4);ln('#e06a10',1.5,x-3,y+3,x+2,y+3);ln('#e06a10',1.5,x-1,y+9,x+1,y+9);el(x-4,y-14,3,7,'#3fb04a',-.4);el(x,y-16,3,8,'#4bc05a');el(x+4,y-14,3,7,'#3fb04a',.4)},
      (x,y)=>{ln('#3fb04a',3,x,y+18,x,y+2);el(x-6,y+12,7,3,'#3fb04a',-.6);po('#ff5a8a',x-10,y-10,x-10,y+2,x,y+7,x+10,y+2,x+10,y-10,x+5,y-4,x,y-12,x-5,y-4);po('#e03a70',x,y-12,x+5,y-4,x+10,y-10,x+10,y+2,x,y+7)},
      (x,y)=>{el(x-5,y-12,4.6,11.4,'#c8c0d8',-.15);el(x+5,y-12,4.6,11.4,'#c8c0d8',.15);el(x-5,y-12,3.5,10,'#fff',-.15);el(x+5,y-12,3.5,10,'#fff',.15);el(x-5,y-12,1.6,7,'#ffb0c8',-.15);el(x+5,y-12,1.6,7,'#ffb0c8',.15);ci(x,y+6,12.8,'#c8c0d8');ci(x,y+6,12,'#fff');ci(x-4.5,y+3,1.7,'#10143a');ci(x+4.5,y+3,1.7,'#10143a');po('#ff8aa8',x-2,y+7,x+2,y+7,x,y+10);ln('#c8c0d8',1,x-3,y+11,x-9,y+10);ln('#c8c0d8',1,x+3,y+11,x+9,y+10)},
      (x,y)=>{el(x,y,11,14,'#e0a010');el(x,y,9,12,'#ffd23f');el(x-3,y-5,3,6,'#fff3a0',-.3);ln('#e0a010',1.5,x-9,y+2,x+9,y+2);sp(x+13,y-12,'#ffb800',5);sp(x-14,y+10,'#ffb800',4)}],
    [
      (x,y)=>{po('#ff8a1c',x+8,y,x+19,y-9,x+19,y+9);el(x-2,y,13,9,'#ff9a30');ln('#fff',2.5,x+2,y-8,x+2,y+8);ln('#fff',2,x-5,y-7,x-5,y+7);ci(x-9,y-2,2.2,'#fff');ci(x-9,y-2,1.1,'#10143a')},
      (x,y)=>{c.fillStyle='#ff7a5a';c.beginPath();for(let k=0;k<10;k++){const a=-Math.PI/2+k*Math.PI/5,r=k%2?6:17;c[k?'lineTo':'moveTo'](x+Math.cos(a)*r,y+Math.sin(a)*r)}c.closePath();c.fill();for(let k=0;k<5;k++){const a=-Math.PI/2+k*Math.PI*2/5;ci(x+Math.cos(a)*9,y+Math.sin(a)*9,1.4,'#ffd0b0')}},
      (x,y)=>{c.fillStyle='#ffb0c8';c.beginPath();c.moveTo(x,y+14);c.arc(x,y+14,22,-Math.PI*.85,-Math.PI*.15);c.closePath();c.fill();for(let k=0;k<5;k++){const a=-Math.PI*.85+k*(Math.PI*.7/4);ln('#e0809a',1.3,x,y+14,x+Math.cos(a)*22,y+14+Math.sin(a)*22)}rc(x-5,y+13,10,4,'#e0809a')},
      (x,y)=>{for(const sg of[-1,1])for(let k=0;k<3;k++)ln('#d93a2a',2,x+sg*9,y+3+k*2,x+sg*(15+k*1.5),y+9+k*3);el(x,y+3,12,8,'#e84a3a');ci(x-18,y-6,4.5,'#e84a3a');ci(x+18,y-6,4.5,'#e84a3a');ln('#e84a3a',3,x-10,y+1,x-16,y-5);ln('#e84a3a',3,x+10,y+1,x+16,y-5);ln('#e84a3a',2,x-4,y-4,x-4,y-9);ln('#e84a3a',2,x+4,y-4,x+4,y-9);ci(x-4,y-10,2.2,'#fff');ci(x+4,y-10,2.2,'#fff');ci(x-4,y-10,1,'#10143a');ci(x+4,y-10,1,'#10143a')},
      (x,y)=>{el(x,y,16,13,'#c8b0f0');c.fillStyle='#9a80d0';c.beginPath();c.ellipse(x,y+3,16,10,0,0,Math.PI);c.fill();ci(x,y,8.6,'#b0b8d8');ci(x,y,8,'#f4f4ff');ci(x+2,y+2,5,'#e0e0f0');ci(x-3,y-3,2.2,'#fff')},
      (x,y)=>{rc(x-16,y-4,32,18,'#8a5a2a');c.fillStyle='#a06a30';c.beginPath();c.moveTo(x-16,y-4);c.quadraticCurveTo(x,y-22,x+16,y-4);c.closePath();c.fill();rc(x-16,y+3,32,3,'#ffd23f');rc(x-16,y-4,3,18,'#ffd23f');rc(x+13,y-4,3,18,'#ffd23f');rc(x-3,y-3,6,8,'#ffd23f');rc(x-1,y,2,3,'#6a4a10');sp(x+15,y-14,'#ffb800',5)}],
    [
      (x,y)=>{sp(x,y,'#ffe27a',16);ci(x,y,3,'#fff6c0')},
      (x,y)=>{ci(x,y,14,'#f4ecb0');ci(x+7,y-3,12,'#14194a');ci(x-6,y+6,1.8,'#d8cf90');ci(x-8,y-4,1.3,'#d8cf90')},
      (x,y)=>{c.strokeStyle='#e8c0ff';c.lineWidth=3;c.beginPath();c.ellipse(x,y,19,6,-.45,Math.PI,2*Math.PI);c.stroke();ci(x,y,11,'#ff8a4a');ci(x-3,y-3,5,'#ffa86a');c.strokeStyle='#e8c0ff';c.lineWidth=3;c.beginPath();c.ellipse(x,y,19,6,-.45,0,Math.PI);c.stroke()},
      (x,y)=>{c.save();c.translate(x,y);c.rotate(.6);po('#ff8a1c',-4,12,4,12,0,24);po('#ffd23f',-2.5,12,2.5,12,0,19);el(0,-1,6.5,15,'#f4f4ff');po('#e0354a',-6,-9,6,-9,0,-20);po('#e0354a',-6,4,-12,14,-6,12);po('#e0354a',6,4,12,14,6,12);ci(0,-2,3,'#58c8ff');c.restore()},
      (x,y)=>{el(x,y+1,12,14,'#6fe06a');el(x-5.5,y-1,3.6,5.5,'#10143a',.5);el(x+5.5,y-1,3.6,5.5,'#10143a',-.5);ci(x-6,y-3,1,'#fff');ci(x+5,y-3,1,'#fff');ln('#6fe06a',1.6,x-5,y-12,x-9,y-19);ln('#6fe06a',1.6,x+5,y-12,x+9,y-19);ci(x-9,y-19,2,'#ffd23f');ci(x+9,y-19,2,'#ffd23f');ln('#10143a',1.2,x-3,y+8,x+3,y+8)},
      (x,y)=>{for(let arm=0;arm<2;arm++)for(let i=0;i<26;i++){const a=i*.28+arm*Math.PI,r=2+i*.62;ci(x+Math.cos(a)*r,y+Math.sin(a)*r*.7,1.2+(26-i)*.04,['#c58aff','#ff8ad8','#8ad8ff'][i%3])}ci(x,y,4,'#fff6d0');sp(x+14,y-12,'#fff',3)}]];
    return DR}
const SLOT_TH=[
 {n:'Classique',ic:'🍒',nm:['Cerise','Citron','Cloche','BAR','Diamant','7'],bg:'#1a0b10',bg2:'#2a1119',cab:'#8a1a2a',trim:'#ffd23f',inner:'#10143a',paper:'#fbf8ee',dark:0},
 {n:'Noël',ic:'🎄',nm:['Houx','Canne','Sapin','Cadeau','Bonhomme','Père Noël'],bg:'#0b1c12',bg2:'#12301d',cab:'#9c1c2a',trim:'#ffd23f',inner:'#0f2a1a',paper:'#fbf8ee',dark:0},
 {n:'Halloween',ic:'🎃',nm:['Bonbon','Chauve-souris','Fantôme','Citrouille','Crâne','Sorcière'],bg:'#120a1c',bg2:'#1e0f2e',cab:'#c9560a',trim:'#8a4ae8',inner:'#1a0d28',paper:'#241632',dark:1},
 {n:'Pâques',ic:'🐰',nm:['Œuf','Poussin','Carotte','Tulipe','Lapin','Œuf d’or'],bg:'#2a2040',bg2:'#3a2c58',cab:'#e07ab8',trim:'#ffe27a',inner:'#4a3a70',paper:'#fff4e0',dark:0},
 {n:'Océan',ic:'🐠',nm:['Poisson','Étoile','Coquillage','Crabe','Perle','Coffre'],bg:'#041a28',bg2:'#08304a',cab:'#0d7aa0',trim:'#7fe8ff',inner:'#06324a',paper:'#e3f4fa',dark:0},
 {n:'Espace',ic:'🚀',nm:['Étoile','Lune','Planète','Fusée','Alien','Galaxie'],bg:'#06081c',bg2:'#0c1038',cab:'#3a2a8a',trim:'#c58aff',inner:'#0a0e30',paper:'#14194a',dark:1}];
const CRSK=[
  {n:'Classique',ic:'🚀',t:'r',b:'#e8ecff',d:'#aab4dc',nz:'#e0354a',f:'#c02838',w:'#58a8ff',fl:['#ff5a2a','#ff9f2a','#ffe680'],tr:'#ffb347'},
  {n:'Néon',ic:'⚡',t:'r',b:'#3ee8ff',d:'#1a9ab8',nz:'#ff3ad0',f:'#8a2ae0',w:'#fff3a0',fl:['#a02ae0','#3ee8ff','#ffffff'],tr:'#3ee8ff'},
  {n:'Doré',ic:'🌟',t:'r',b:'#ffd23f',d:'#c8901a',nz:'#fff3b0',f:'#a8601a',w:'#10143a',fl:['#ff7a1a','#ffd23f','#ffffff'],tr:'#ffd23f'},
  {n:'Soucoupe',ic:'🛸',t:'u',b:'#9aa6c8',d:'#5a6690',nz:'#6fe8a0',f:'#2fbf62',w:'#cfeaff',fl:['#2fbf62','#8affb0','#ffffff'],tr:'#6fe8a0'},
  {n:'Avion',ic:'✈️',t:'p',b:'#ffffff',d:'#c8d0e8',nz:'#e0354a',f:'#8f96c8',w:'#fff',fl:['#58a8ff','#a8d0ff','#ffffff'],tr:'#cfd8ff'},
  {n:'Météore',ic:'☄️',t:'m',b:'#ff9f2a',d:'#a8381a',nz:'#ffe680',f:'#6a2a1a',w:'#fff',fl:['#ff3a1a','#ff9f2a','#ffe680'],tr:'#ff7a2a'}];
function crPicker(){const cur=Math.min(CRSK.length-1,state.crSk||0);return `<div class="gskins" role="group" aria-label="Skin de fusée">${CRSK.map((t,i)=>`<button type="button" class="gskin" data-act="scrk" data-s="${i}" aria-pressed="${i===cur}"><span class="gsp" style="font-size:24px;line-height:1.3">${t.ic}</span><small>${t.n}</small></button>`).join('')}</div>`}
function drawRk(c,x,y,a,run,K){const fr=()=>Math.random();c.save();c.translate(x,y);c.scale(1.35,1.35);
  if(K.t==='r'){c.rotate(a);if(run){for(let q=0;q<3;q++){c.fillStyle=K.fl[q];c.globalAlpha=.9-q*.2;c.beginPath();c.moveTo(-8,0);c.lineTo(-16-q*6-fr()*5,-3+q);c.lineTo(-16-q*6-fr()*5,3-q);c.closePath();c.fill()}c.globalAlpha=1}
    c.fillStyle=K.f;c.beginPath();c.moveTo(-8,-4.5);c.lineTo(-12,-9);c.lineTo(-3,-4.5);c.closePath();c.moveTo(-8,4.5);c.lineTo(-12,9);c.lineTo(-3,4.5);c.closePath();c.fill();
    c.fillStyle=K.b;c.beginPath();c.moveTo(11,0);c.lineTo(3,-4.5);c.lineTo(-8,-4.5);c.lineTo(-8,4.5);c.lineTo(3,4.5);c.closePath();c.fill();
    c.fillStyle=K.d;c.fillRect(-8,1,11,3.5);c.fillStyle=K.nz;c.beginPath();c.moveTo(11,0);c.lineTo(5,-4);c.lineTo(5,4);c.closePath();c.fill();c.fillRect(-5,-4.5,2,9);
    c.fillStyle=K.w;c.beginPath();c.arc(-1,0,2.2,0,6.283);c.fill();c.fillStyle='rgba(255,255,255,.7)';c.fillRect(-2,-1.5,1,1)}
  else if(K.t==='u'){c.rotate(a*.25);if(run){for(let q=0;q<5;q++){c.fillStyle=K.fl[q%3];c.globalAlpha=.7-q*.1;c.fillRect(-14-q*7-fr()*3,-2+(q%2)*3+fr()*2-1,4,2)}c.globalAlpha=1}
    c.fillStyle=K.w;c.globalAlpha=.85;c.beginPath();c.ellipse(0,-3,6,5,0,Math.PI,0);c.fill();c.globalAlpha=1;
    c.fillStyle=K.b;c.beginPath();c.ellipse(0,0,13,4.5,0,0,6.283);c.fill();c.fillStyle=K.d;c.beginPath();c.ellipse(0,1.5,13,3,0,0,Math.PI);c.fill();
    for(let i=-2;i<=2;i++){c.fillStyle=Math.sin(performance.now()/120+i)>0?K.nz:'#ffe680';c.fillRect(i*4.5-1,-.5,2.4,2)}c.fillStyle='#fff';c.fillRect(-3,-6,2,1.4)}
  else if(K.t==='p'){c.rotate(a);if(run){c.strokeStyle=K.tr;c.lineWidth=1.5;c.setLineDash([3,3]);c.beginPath();c.moveTo(-8,0);c.lineTo(-30,3);c.stroke();c.setLineDash([])}
    c.fillStyle=K.d;c.beginPath();c.moveTo(12,0);c.lineTo(-8,-7);c.lineTo(-3,0);c.closePath();c.fill();
    c.fillStyle=K.b;c.beginPath();c.moveTo(12,0);c.lineTo(-8,7);c.lineTo(-3,0);c.closePath();c.fill();
    c.fillStyle=K.f;c.beginPath();c.moveTo(12,0);c.lineTo(-3,0);c.lineTo(-8,2.5);c.closePath();c.fill();
    c.fillStyle=K.nz;c.beginPath();c.arc(8,0,1.3,0,6.283);c.fill()}
  else{c.rotate(a);if(run){for(let q=0;q<4;q++){c.fillStyle=K.fl[q%3];c.globalAlpha=.85-q*.15;c.beginPath();c.moveTo(-3,-5+q);c.lineTo(-20-q*7-fr()*6,-1-q*.5+fr()*2);c.lineTo(-3,5-q);c.closePath();c.fill()}c.globalAlpha=1}
    const g=c.createRadialGradient(-1,-2,1,0,0,8);g.addColorStop(0,K.nz);g.addColorStop(.5,K.b);g.addColorStop(1,K.d);c.fillStyle=g;c.beginPath();c.arc(0,0,7,0,6.283);c.fill();
    c.fillStyle=K.f;c.beginPath();c.arc(-2,2,1.6,0,6.283);c.arc(2,-2,1.1,0,6.283);c.fill()}
  c.restore()}
function pushSim(o){o=o||{};const X0=34,X1=326,YB=44,YF=236,R=9,GW=o.gw==null?50:o.gw;
  const S={coins:[],t:0,out:[],yf:0,X0,X1,YB,YF,R,GW,drop:null};
  const pf=t=>70+40*(.5-.5*Math.cos(t*6.2832/3.4));
  S.yf=pf(0);
  S.add=(x,y,k)=>{const c={x,y,k:k||0,fall:0};S.coins.push(c);return c};
  S.seed=n=>{let tries=0;while(n>0&&tries<500){tries++;const x=X0+R+Math.random()*(X1-X0-2*R),y=118+Math.random()*100;if(S.coins.every(c=>Math.hypot(c.x-x,c.y-y)>2*R+1)){S.add(x,y,n<=1?2:n<=4?1:0);n--}}};
  S.seedGrid=pick=>{let r=0;for(let y=112;y<=228;y+=17,r++){for(let x=X0+R+(r%2?9.5:0);x<=X1-R;x+=19){const q=Math.random();S.add(x+Math.random()*2-1,y+Math.random()*2-1,pick())}}};
  S.dropCoin=(x,k)=>{x=Math.max(X0+R,Math.min(X1-R,x));return S.add(x,S.yf+R+1,k)};
  S.step=dt=>{S.t+=dt;S.yf=pf(S.t);const cs=S.coins;
    for(let it=0;it<8;it++){
      for(let i=0;i<cs.length;i++){const a=cs[i];if(a.fall)continue;for(let j=i+1;j<cs.length;j++){const b=cs[j];if(b.fall)continue;const dx=b.x-a.x,dy=b.y-a.y,d2=dx*dx+dy*dy;if(d2<4*R*R&&d2>1e-6){const d=Math.sqrt(d2),p=(2*R-d)/2/d;a.x-=dx*p;a.y-=dy*p;b.x+=dx*p;b.y+=dy*p}else if(d2<=1e-6){a.x-=.5;b.x+=.5}}}
      for(const c of cs){if(c.fall)continue;if(c.x<X0+R)c.x=X0+R;if(c.x>X1-R)c.x=X1-R;if(c.y-R<S.yf)c.y=S.yf+R}}
    for(let i=cs.length-1;i>=0;i--){const c=cs[i];if(!c.fall&&c.y>YF){c.fall=.001;const ok=c.x>=X0+GW&&c.x<=X1-GW;c.pay=ok;S.out.push(c)}}
    for(let i=cs.length-1;i>=0;i--){const c=cs[i];if(c.fall){c.fall+=dt;c.y+=60*dt;if(c.fall>.45)cs.splice(i,1)}}};
  return S}


function slotPicker(k){k=k||'slotTh';const act={rlTh:'srlt',bjTh:'sbjt',hlTh:'shlt',vpTh:'svpt',knTh:'sknt',grTh:'sgrt',dcTh:'sdct',hrTh:'shrt',cnTh:'scnt',bgTh:'sbgt',whTh:'swht',puTh:'sput',clTh:'sclt'}[k]||'sslot',cur=Math.min(SLOT_TH.length-1,state[k]||0);return `<div class="gskins" role="group" aria-label="Thème">${SLOT_TH.map((t,i)=>`<button type="button" class="gskin" data-act="${act}" data-s="${i}" aria-pressed="${i===cur}"><span class="gsp" style="font-size:24px;line-height:1.3">${t.ic}</span><small>${t.n}</small></button>`).join('')}</div>`}
function deckPicker(){const cur=Math.min(DECKS.length-1,state.deck||0);const th=[`<svg width="30" height="42" viewBox="0 0 30 42"><rect x=".5" y=".5" width="29" height="41" rx="3" fill="#fbf8ee" stroke="#8a8fb8"/><path d="M15 31C4 22 8 11 15 17C22 11 26 22 15 31Z" fill="#d93a4e"/></svg>`,`<svg width="30" height="42" viewBox="0 0 30 42"><rect x=".5" y=".5" width="29" height="41" rx="3" fill="#1c1424" stroke="#c0392b"/><rect x="3.5" y="3.5" width="23" height="35" fill="none" stroke="#6e0d1a"/><path d="M15 9C17 15 24 18 22 27C20 33 10 33 8 27C6 20 13 17 15 9Z" fill="#ff6a4a"/></svg>`,`<svg width="30" height="42" viewBox="0 0 30 42"><rect x=".5" y=".5" width="29" height="41" rx="3" fill="#f3eedd" stroke="#8a8fb8"/><circle cx="10" cy="12" r="4" fill="#d93a4e"/><path d="M10 5V7M10 17V19M3 12H5M15 12H17M5 7L6.5 8.5M14 7L12.5 8.5M5 17L6.5 15.5M14 17L12.5 15.5" stroke="#d93a4e" stroke-width="1.4"/><path d="M20 28a5 5 0 1 1 10 0v3h-10z" fill="#10143a" transform="translate(-5 2)"/><rect x="17" y="31" width="6" height="3" fill="#10143a"/><rect x="17" y="27" width="2" height="2" fill="#f3eedd"/><rect x="21" y="27" width="2" height="2" fill="#f3eedd"/></svg>`];
return `<div class="gskins teams" role="group" aria-label="Jeu de cartes">${DECKS.map((d,i)=>`<button class="gskin" data-act="sdeck" data-s="${i}" aria-pressed="${i===cur}" aria-label="${d.name}"><span class="gsp" style="display:block;margin:0 auto;width:30px;height:42px">${th[i]}</span><small>${d.name}</small></button>`).join('')}</div>`}
function cardKit(c,DK,CW,CH){const TH=DECKS[DK],rank=x=>x%13,suit=x=>(x/13)|0,isRed=x=>{const q=suit(x);return q===1||q===2},RL=['A','2','3','4','5','6','7','8','9','10','J','Q','K'];
    const suit2=(s,cx,cy,r,col)=>{c.fillStyle=col;c.beginPath();
  if(s===0){c.moveTo(cx,cy-r*1.2);c.lineTo(cx+r*.26,cy-r*.6);c.lineTo(cx+r*.2,cy+r*.4);c.lineTo(cx-r*.2,cy+r*.4);c.lineTo(cx-r*.26,cy-r*.6);c.fill();c.fillRect(cx-r*.62,cy+r*.4,r*1.24,r*.22);c.fillRect(cx-r*.14,cy+r*.62,r*.28,r*.55)}
  else if(s===1){c.moveTo(cx,cy-r*1.2);c.bezierCurveTo(cx+r*.2,cy-r*.5,cx+r*.95,cy-r*.1,cx+r*.7,cy+r*.6);c.bezierCurveTo(cx+r*.5,cy+r*1.1,cx-r*.5,cy+r*1.1,cx-r*.7,cy+r*.6);c.bezierCurveTo(cx-r*.95,cy,cx-r*.3,cy-r*.3,cx,cy-r*1.2);c.fill()}
  else if(s===2){for(let k=0;k<8;k++){const a=-Math.PI/2+k*Math.PI/4,rr=k%2?r*.38:r*1.15;c[k?'lineTo':'moveTo'](cx+Math.cos(a)*rr,cy+Math.sin(a)*rr)}c.closePath();c.fill()}
  else{c.arc(cx,cy+r*.1,r*.78,0,6.283);c.fill();c.beginPath();c.moveTo(cx-r*.7,cy-r*.3);c.lineTo(cx-r*.95,cy-r*1.2);c.lineTo(cx-r*.15,cy-r*.65);c.fill();c.beginPath();c.moveTo(cx+r*.7,cy-r*.3);c.lineTo(cx+r*.95,cy-r*1.2);c.lineTo(cx+r*.15,cy-r*.65);c.fill();c.fillStyle=TH.paper;c.beginPath();c.moveTo(cx-r*.55,cy-r*.15);c.lineTo(cx-r*.15,cy+r*.05);c.lineTo(cx-r*.5,cy+r*.2);c.fill();c.beginPath();c.moveTo(cx+r*.55,cy-r*.15);c.lineTo(cx+r*.15,cy+r*.05);c.lineTo(cx+r*.5,cy+r*.2);c.fill();c.fillRect(cx-r*.35,cy+r*.5,r*.7,r*.13)}};
const SC3=['#10143a','#d93a4e','#d93a4e','#10143a'],SA=['#c65bff','#4fd8ff','#ffcf4a','#ff4a5e'];
const suit3=(s,cx,cy,r,col)=>{c.fillStyle=col;c.beginPath();
  if(s===0){c.arc(cx,cy-r*.2,r*.85,0,6.283);c.fill();c.fillRect(cx-r*.5,cy+r*.4,r,r*.7);c.fillStyle=TH.paper;c.beginPath();c.arc(cx-r*.34,cy-r*.2,r*.24,0,6.283);c.arc(cx+r*.34,cy-r*.2,r*.24,0,6.283);c.fill();c.beginPath();c.moveTo(cx,cy+r*.05);c.lineTo(cx+r*.14,cy+r*.35);c.lineTo(cx-r*.14,cy+r*.35);c.fill();c.fillRect(cx-r*.2,cy+r*.7,r*.08,r*.4);c.fillRect(cx+r*.12,cy+r*.7,r*.08,r*.4)}
  else if(s===1){c.moveTo(cx-r*.9,cy-r);c.lineTo(cx+r*.9,cy-r);c.lineTo(cx+r*.9,cy+r*.1);c.quadraticCurveTo(cx+r*.8,cy+r*.8,cx,cy+r*1.25);c.quadraticCurveTo(cx-r*.8,cy+r*.8,cx-r*.9,cy+r*.1);c.fill();c.fillStyle=TH.paper;c.fillRect(cx-r*.12,cy-r*.65,r*.24,r*1.5);c.fillRect(cx-r*.5,cy-r*.2,r,r*.24)}
  else if(s===2){c.arc(cx,cy,r*.55,0,6.283);c.fill();for(let k=0;k<8;k++){const a=k*Math.PI/4,a1=a-.2,a2=a+.2;c.beginPath();c.moveTo(cx+Math.cos(a1)*r*.72,cy+Math.sin(a1)*r*.72);c.lineTo(cx+Math.cos(a)*r*1.3,cy+Math.sin(a)*r*1.3);c.lineTo(cx+Math.cos(a2)*r*.72,cy+Math.sin(a2)*r*.72);c.fill()}}
  else{c.moveTo(cx-r*.75,cy-r*.3);c.lineTo(cx+r*.75,cy-r*.3);c.lineTo(cx+r*.35,cy+r*1.05);c.lineTo(cx-r*.35,cy+r*1.05);c.fill();c.beginPath();c.moveTo(cx-r*.7,cy-r*.3);c.quadraticCurveTo(cx-r*1.3,cy-r*.5,cx-r*1.05,cy-r*1.3);c.quadraticCurveTo(cx-r*.7,cy-r*.7,cx-r*.2,cy-r*.45);c.fill();c.beginPath();c.moveTo(cx+r*.7,cy-r*.3);c.quadraticCurveTo(cx+r*1.3,cy-r*.5,cx+r*1.05,cy-r*1.3);c.quadraticCurveTo(cx+r*.7,cy-r*.7,cx+r*.2,cy-r*.45);c.fill();c.fillStyle=TH.paper;c.beginPath();c.moveTo(cx-r*.55,cy+r*.05);c.lineTo(cx-r*.15,cy+r*.15);c.lineTo(cx-r*.5,cy+r*.28);c.fill();c.beginPath();c.moveTo(cx+r*.55,cy+r*.05);c.lineTo(cx+r*.15,cy+r*.15);c.lineTo(cx+r*.5,cy+r*.28);c.fill()}};
const figure=(x,y,s,rk)=>{const bx=x+CW*.21,by=y+CH*.09,bw=CW*.58,bh=CH*.82,u=bw/27,cx=bx+bw/2,hero=s===1||s===2,A=SA[s],skin=[ '#aeb4d0','#f2c9a0','#f6d3a8','#c0504a'][s],dk=hero?'#10224a':'#1a0d2e';
  c.fillStyle=hero?'#1a2a5a':'#24103e';c.fillRect(bx,by,bw,bh);c.strokeStyle=SC3[s];c.lineWidth=1.6;c.strokeRect(bx+.8,by+.8,bw-1.6,bh-1.6);
  c.save();c.beginPath();c.rect(bx+1,by+1,bw-2,bh-2);c.clip();
  c.fillStyle=A;c.globalAlpha=.25;c.beginPath();c.arc(cx,by+bh*.45,bw*.42,0,6.283);c.fill();c.globalAlpha=1;
  const T=(a,b)=>[cx+a*u,by+bh*b];
  if(rk===12){c.fillStyle=hero?A:'#5a1230';c.beginPath();let p=T(-17,1);c.moveTo(p[0],p[1]);p=T(-15,.45);c.lineTo(p[0],p[1]);p=T(15,.45);c.lineTo(p[0],p[1]);p=T(17,1);c.lineTo(p[0],p[1]);c.fill()}
  c.fillStyle=dk;c.beginPath();let q=T(-14,1);c.moveTo(q[0],q[1]);q=T(-11,.72);c.lineTo(q[0],q[1]);q=T(-4,.66);c.lineTo(q[0],q[1]);q=T(4,.66);c.lineTo(q[0],q[1]);q=T(11,.72);c.lineTo(q[0],q[1]);q=T(14,1);c.lineTo(q[0],q[1]);c.fill();
  c.fillStyle=A;c.fillRect(cx-3*u,by+bh*.78,6*u,bh*.22);
  if(!hero&&rk>=11){c.fillStyle=A;for(const sg of[-1,1]){c.beginPath();q=T(sg*11,.72);c.moveTo(q[0],q[1]);q=T(sg*16,.5);c.lineTo(q[0],q[1]);q=T(sg*14,.9);c.lineTo(q[0],q[1]);c.fill()}}
  c.fillStyle=skin;c.fillRect(cx-2.5*u,by+bh*.55,5*u,bh*.14);
  if(rk===11){c.fillStyle=s===1?'#e6f2ff':hero?'#ffb04a':A;c.beginPath();q=T(-8,.5);c.moveTo(q[0],q[1]);q=T(-12,.9);c.quadraticCurveTo(q[0],q[1],cx-5*u,by+bh*.9);q=T(12,.9);c.lineTo(cx+5*u,by+bh*.9);c.quadraticCurveTo(q[0],q[1],cx+8*u,by+bh*.5);c.fill()}
  if(rk===10&&!hero){c.fillStyle='#1a0d2e';c.beginPath();q=T(0,.04);c.moveTo(q[0],q[1]);q=T(-11,.5);c.lineTo(q[0],q[1]);q=T(-8,.7);c.lineTo(q[0],q[1]);q=T(8,.7);c.lineTo(q[0],q[1]);q=T(11,.5);c.lineTo(q[0],q[1]);c.fill()}
  c.fillStyle=skin;c.beginPath();c.ellipse(cx,by+bh*.4,7*u,bh*.2,0,0,6.283);c.fill();
  if(rk===10&&hero){c.fillStyle=A;c.fillRect(cx-7*u,by+bh*.28,14*u,bh*.07);c.fillRect(cx+6*u,by+bh*.3,5*u,bh*.04)}
  if(rk===11){c.fillStyle=s===1?'#e6f2ff':hero?'#ffb04a':A;c.beginPath();c.ellipse(cx,by+bh*.28,7.4*u,bh*.1,0,Math.PI,0);c.fill();c.fillRect(cx-7.4*u,by+bh*.28,2.4*u,bh*.2);c.fillRect(cx+5*u,by+bh*.28,2.4*u,bh*.2)}
  if(rk===12){c.fillStyle=A;c.beginPath();q=T(-8,.26);c.moveTo(q[0],q[1]);q=T(-6,.0);c.lineTo(q[0],q[1]);q=T(-2,.18);c.lineTo(q[0],q[1]);q=T(0,-.04);c.lineTo(q[0],q[1]);q=T(2,.18);c.lineTo(q[0],q[1]);q=T(6,.0);c.lineTo(q[0],q[1]);q=T(8,.26);c.lineTo(q[0],q[1]);c.fill();c.fillStyle=hero?'#fff':'#ff3a3a';c.fillRect(cx-1*u,by+bh*.05,2*u,bh*.07)}
  if(!hero){c.fillStyle=A;const hh=rk===12?.34:rk===11?.26:.18;for(const sg of[-1,1]){c.beginPath();q=T(sg*5,.28);c.moveTo(q[0],q[1]);q=T(sg*(rk===12?13:9),.28-hh);c.quadraticCurveTo(cx+sg*10*u,by+bh*.12,q[0],q[1]);q=T(sg*8,.3);c.lineTo(q[0],q[1]);c.fill()}}
  c.fillStyle=hero?'#fff':'#ffe14a';c.fillRect(cx-5*u,by+bh*.38,3.2*u,bh*.045);c.fillRect(cx+1.8*u,by+bh*.38,3.2*u,bh*.045);
  c.fillStyle=hero?A:'#ff3a3a';c.fillRect(cx-3.8*u,by+bh*.385,1.6*u,bh*.04);c.fillRect(cx+2.6*u,by+bh*.385,1.6*u,bh*.04);
  c.fillStyle=hero?'#b04a3a':'#2a0a16';c.fillRect(cx-2.5*u,by+bh*.5,5*u,bh*.03);
  if(!hero&&rk===10){c.strokeStyle='#2a0a16';c.lineWidth=1;c.beginPath();q=T(4,.32);c.moveTo(q[0],q[1]);q=T(7,.5);c.lineTo(q[0],q[1]);c.stroke()}
  c.restore()};
const suitDraw=(s,cx,cy,r,col)=>{if(DK===2){suit3(s,cx,cy,r,col);return}if(DK===1){suit2(s,cx,cy,r,col);return}c.fillStyle=col;c.beginPath();
  if(s===1||s===0){const u=s===1?1:-1;c.moveTo(cx,cy+u*r);c.bezierCurveTo(cx-r*1.5,cy+u*r*-.1,cx-r*.6,cy-u*r*1.1,cx,cy-u*r*.3);c.bezierCurveTo(cx+r*.6,cy-u*r*1.1,cx+r*1.5,cy+u*r*-.1,cx,cy+u*r);c.fill();if(s===0){c.beginPath();c.moveTo(cx,cy+r*.1);c.lineTo(cx+r*.45,cy+r*1.05);c.lineTo(cx-r*.45,cy+r*1.05);c.fill()}}
  else if(s===2){c.moveTo(cx,cy-r*1.1);c.lineTo(cx+r*.8,cy);c.lineTo(cx,cy+r*1.1);c.lineTo(cx-r*.8,cy);c.fill()}
  else{c.arc(cx,cy-r*.45,r*.5,0,6.283);c.arc(cx-r*.55,cy+r*.3,r*.5,0,6.283);c.moveTo(cx+r*1.05,cy+r*.3);c.arc(cx+r*.55,cy+r*.3,r*.5,0,6.283);c.fill();c.beginPath();c.moveTo(cx,cy);c.lineTo(cx+r*.4,cy+r*1.05);c.lineTo(cx-r*.4,cy+r*1.05);c.fill()}};
const rrP=(x,y,w,h,r)=>{c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()};
const drawCard=(x,y,cd,w)=>{const R=Math.max(2,CW*.08);c.fillStyle='rgba(0,0,0,.35)';rrP(x+1,y+2,CW,CH,R);c.fill();c.save();rrP(x,y,CW,CH,R);c.clip();drawCard0(x,y,cd,w);c.restore();c.strokeStyle=cd.up?TH.edge:DK===1?'#e8dcc0':'#e8ecff';c.lineWidth=1;rrP(x+.5,y+.5,CW-1,CH-1,R);c.stroke()};
const drawCard0=(x,y,cd,w)=>{
  if(!cd.up){if(DK===2){c.fillStyle='#5a6aa8';c.fillRect(x,y,CW,CH);c.fillStyle='#0a1128';c.fillRect(x+2,y+2,CW-4,CH-4);c.save();c.beginPath();c.rect(x+3,y+3,CW-6,CH-6);c.clip();c.fillStyle='#3a2f12';c.beginPath();c.moveTo(x+3,y+3);c.lineTo(x+CW-3,y+3);c.lineTo(x+3,y+CH-3);c.fill();c.fillStyle='#2a1244';c.beginPath();c.moveTo(x+CW-3,y+CH-3);c.lineTo(x+3,y+CH-3);c.lineTo(x+CW-3,y+3);c.fill();c.restore();suit3(2,x+CW*.3,y+CH*.3,CW*.14,'#ffcf4a');suit3(0,x+CW*.7,y+CH*.7,CW*.14,'#c65bff');c.fillStyle='#0a1128';c.beginPath();c.arc(x+CW/2,y+CH/2,CW*.1,0,6.283);c.fill();c.strokeStyle='#e8ecff';c.lineWidth=1;c.strokeRect(x+.5,y+.5,CW-1,CH-1);return}if(DK===1){c.fillStyle='#6e0d1a';c.fillRect(x,y,CW,CH);c.fillStyle='#15090e';c.fillRect(x+3,y+3,CW-6,CH-6);c.save();c.beginPath();c.rect(x+4,y+4,CW-8,CH-8);c.clip();c.strokeStyle='#a8182c';c.lineWidth=1.2;for(let j=0;j<8;j++)for(let i=-1;i<6;i++){const cx0=x+4+i*8+(j%2?4:0),cy0=y+6+j*7;for(let q=1;q<=3;q++){c.beginPath();c.arc(cx0,cy0,q*2.6,Math.PI,0);c.stroke()}}c.restore();c.fillStyle='#15090e';c.beginPath();c.arc(x+CW/2,y+CH/2,11,0,6.283);c.fill();suit2(3,x+CW/2,y+CH/2,8,'#e8dcc0');c.strokeStyle='#e8dcc0';c.lineWidth=1;c.strokeRect(x+.5,y+.5,CW-1,CH-1);return}c.fillStyle='#1c2a78';c.fillRect(x,y,CW,CH);c.fillStyle='#2f43b8';c.fillRect(x+3,y+3,CW-6,CH-6);c.fillStyle='#1c2a78';for(let i=0;i<5;i++)for(let j=0;j<7;j++)if((i+j)%2===0)c.fillRect(x+5+i*7,y+5+j*7,6,6);c.strokeStyle='#e8ecff';c.lineWidth=1;c.strokeRect(x+.5,y+.5,CW-1,CH-1);return}
  const col=DK===2?SC3[suit(cd.c)]:isRed(cd.c)?TH.red:TH.blk,rk=rank(cd.c),sv=suit(cd.c),dark=DK===1;
  c.fillStyle=TH.paper;c.fillRect(x,y,CW,CH);const g=c.createLinearGradient(x,y,x+CW*.4,y+CH);g.addColorStop(0,dark?'rgba(255,255,255,.07)':'rgba(255,255,255,.55)');g.addColorStop(1,dark?'rgba(0,0,0,.3)':'rgba(120,110,80,.14)');c.fillStyle=g;c.fillRect(x,y,CW,CH);
  c.strokeStyle=DK===2?'#b89a50':dark?'#6e0d1a':'rgba(138,143,184,.6)';c.lineWidth=1;c.strokeRect(x+2.5,y+2.5,CW-5,CH-5);
  const idx=()=>{c.fillStyle=col;c.font='bold '+Math.round(CW*(rk===9?.21:.27))+'px monospace';c.textAlign='center';c.fillText(RL[rk],x+CW*.17,y+CH*.2);suitDraw(sv,x+CW*.17,y+CH*.3,CW*.062,col)};
  idx();c.save();c.translate(x+CW,y+CH);c.rotate(Math.PI);c.translate(-x,-y);idx();c.restore();c.textAlign='left';
  const pip=(u,v,r)=>{const px=x+CW*(.38+.24*u),py=y+CH*(.15+.7*v);if(v>.5){c.save();c.translate(px,py);c.rotate(Math.PI);suitDraw(sv,0,0,r,col);c.restore()}else suitDraw(sv,px,py,r,col)};
  if(rk===0){c.strokeStyle=col;c.globalAlpha=.28;c.lineWidth=1;c.beginPath();c.arc(x+CW/2,y+CH/2,CW*.3,0,6.283);c.stroke();c.beginPath();c.arc(x+CW/2,y+CH/2,CW*.34,0,6.283);c.stroke();c.globalAlpha=1;suitDraw(sv,x+CW/2,y+CH/2,CW*.22,col)}
  else if(rk<=9){const L={1:[[.5,0],[.5,1]],2:[[.5,0],[.5,.5],[.5,1]],3:[[0,0],[1,0],[0,1],[1,1]],4:[[0,0],[1,0],[.5,.5],[0,1],[1,1]],5:[[0,0],[1,0],[0,.5],[1,.5],[0,1],[1,1]],6:[[0,0],[1,0],[0,.5],[1,.5],[0,1],[1,1],[.5,.25]],7:[[0,0],[1,0],[0,.5],[1,.5],[0,1],[1,1],[.5,.25],[.5,.75]],8:[[0,0],[1,0],[0,.33],[1,.33],[0,.67],[1,.67],[0,1],[1,1],[.5,.5]],9:[[0,0],[1,0],[0,.33],[1,.33],[0,.67],[1,.67],[0,1],[1,1],[.5,.17],[.5,.83]]};L[rk].forEach(p=>pip(p[0],p[1],CW*.085))}
  else if(DK===2)figure(x,y,sv,rk);
  else{const px=x+CW*.2,py=y+CH*.1,pw=CW*.6,ph=CH*.8,cx=px+pw/2;c.fillStyle=col;c.globalAlpha=.1;c.fillRect(px,py,pw,ph);c.globalAlpha=1;c.strokeStyle=col;c.lineWidth=1;c.strokeRect(px+.5,py+.5,pw-1,ph-1);
   c.globalAlpha=.35;c.beginPath();c.moveTo(px,py+ph);c.lineTo(px+pw,py);c.stroke();c.globalAlpha=1;
   suitDraw(sv,px+pw*.28,py+ph*.2,CW*.085,col);c.save();c.translate(px+pw*.72,py+ph*.8);c.rotate(Math.PI);suitDraw(sv,0,0,CW*.085,col);c.restore();
   const cy=py+ph*.5,w=CW*.3;c.fillStyle=col;c.beginPath();c.moveTo(cx-w/2,cy+w*.3);
   if(rk===10){c.ellipse(cx,cy,w*.5,w*.3,-.5,0,6.283);c.fill();c.strokeStyle=TH.paper;c.lineWidth=1;c.beginPath();c.moveTo(cx-w*.4,cy+w*.1);c.lineTo(cx+w*.45,cy-w*.3);c.stroke()}
   else{const n=rk===12?5:3;c.moveTo(cx-w/2,cy+w*.3);for(let i=0;i<n;i++){const xx=cx-w/2+w*i/(n-1);c.lineTo(xx,cy-w*(i%2===0?.35:.1)+(rk===12?-w*.05:0));if(i<n-1)c.lineTo(xx+w/(n-1)/2,cy+w*.05)}c.lineTo(cx+w/2,cy+w*.3);c.closePath();c.fill();c.fillRect(cx-w/2,cy+w*.3,w,w*.12);c.fillStyle=TH.paper;for(let i=0;i<n;i++)c.fillRect(cx-w/2+w*i/(n-1)-.7,cy-w*(i%2===0?.35:.1)-1,1.6,1.6)}
   c.fillStyle=col;c.font='bold '+Math.round(CW*.17)+'px monospace';c.textAlign='center';c.fillText(RL[rk],cx,py+ph*.78);c.textAlign='left'}};
return {drawCard,suitDraw,TH,rank,suit,isRed,RL}}
const BETS=[5,10,25,50,100],CHIPC={5:'#e0455a',10:'#58a8ff',25:'#4be07a',50:'#a07aff',100:'#ffd23f'};
const PLMAPS=[{n:'Classique',r:10,bg:['#141a5a','#0a0e30'],peg:'#9aa8f0',ball:['#fff6c0','#ffd23f','#a8701a'],ln:'rgba(120,140,255,.18)',c:'#3a56d0'},{n:'Mini',r:8,bg:['#0f5a56','#06302e'],peg:'#8ae8d8',ball:['#ffffff','#ff9ec8','#a8325a'],ln:'rgba(120,255,230,.16)',c:'#2a9a90'},{n:'Géante',r:12,bg:['#4a1a78','#1c0a38'],peg:'#d8a8ff',ball:['#ffffff','#7be28a','#1a7a3a'],ln:'rgba(200,140,255,.18)',c:'#8a4ad0'},{n:'Volcan',r:10,bg:['#7a1a0a','#2e0804'],peg:'#ffb070',ball:['#ffffff','#ffe066','#d86a10'],ln:'rgba(255,150,90,.2)',c:'#d8501a'},{n:'Cosmos',r:14,bg:['#0a0a2a','#000010'],peg:'#c0d0ff',ball:['#ffffff','#5ad1ff','#1a5aa0'],ln:'rgba(140,170,255,.14)',c:'#3a4aa8'}];
function plMult(n,risk){const G=[1.9,3.4,5.2][risk],c=n/2,C=(a,b)=>{let r=1;for(let i=0;i<b;i++)r=r*(a-i)/(i+1);return r},w=[],p=[];let t=0;for(let k=0;k<=n;k++){p.push(C(n,k)/Math.pow(2,n));w.push(Math.exp(G*Math.pow(Math.abs(k-c)/c,1.6)));t+=p[k]*w[k]}const sc=.95/t;return w.map(x=>{x*=sc;return x>=10?Math.round(x):Math.max(.1,Math.round(x*10)/10)})}
function plSq(M,R,risk){const c=(M-1)/2,sg=.8,Hh=[.8,3,10][risk],bs=[.45,.2,.04][risk],N=2*(M-1)+1;const w=[],cw=[1,1,2][risk];for(let j=0;j<M;j++)w.push(bs+Hh*(Math.exp(-Math.pow(j/sg,2))+cw*Math.exp(-Math.pow((j-c)/sg,2))+Math.exp(-Math.pow((j-M+1)/sg,2))));
  const D=[];for(let s0=0;s0<M;s0++){let q=new Array(N).fill(0);q[2*s0]=1;for(let i=0;i<R;i++){const n=new Array(N).fill(0);for(let x=0;x<N;x++){if(!q[x])continue;if(x===0)n[1]+=q[x];else if(x===N-1)n[N-2]+=q[x];else{n[x-1]+=q[x]/2;n[x+1]+=q[x]/2}}q=n}D.push(q.filter((_,x)=>x%2===0))}
  const ev=m=>D.map(d=>d.reduce((a,v,j)=>a+v*m[j],0));let r=ev(w);const sc=1.05/Math.max(...r),m=w.map(x=>{x*=sc;return x>=10?Math.round(x):Math.max(.1,Math.round(x*10)/10)});return {m,rt:ev(m)}}
function plModePicker(){const cur=state.plMode?1:0;return `<div class="gskins" role="group" aria-label="Mode">${[['Triangle',0],['Carré',1]].map(([t,i])=>`<button type="button" class="gskin" data-act="plmode" data-s="${i}" aria-pressed="${i===cur}"><span class="gsp"><svg width="44" height="44" viewBox="0 0 44 44" aria-hidden="true"><rect width="44" height="44" rx="6" fill="#141a5a"/>${Array.from({length:4},(_,r)=>Array.from({length:i?4:r+1},(_,q)=>`<circle cx="${i?10+q*8+(r%2?4:0):22+(q-r/2)*9}" cy="${9+r*7}" r="1.6" fill="#9aa8f0"/>`).join('')).join('')}${i?'<path d="M22 31l-3-4h6z" fill="#ffd23f"/>':''}<circle cx="22" cy="35" r="3" fill="#ffd23f"/></svg></span><small>${t}</small></button>`).join('')}</div>`}
function plPicker(){const cur=Math.min(4,state.plMap||0),cm=state.plMode?1:0;return [['Triangle',0],['Carré',1]].map(([lab,sqm])=>`<span class="mut small" style="display:block;margin-top:2px">${lab}</span><div class="gskins pinp plkp" role="group" aria-label="Maps ${lab}">${PLMAPS.map((M,i)=>`<button type="button" class="gskin" data-act="plmap" data-m="${sqm}" data-s="${i}" aria-pressed="${sqm===cm&&i===cur}"><span class="gsp"><svg width="38" height="38" viewBox="0 0 44 44" aria-hidden="true"><rect width="44" height="44" rx="6" fill="${M.bg[0]}"/>${Array.from({length:4},(_,r)=>Array.from({length:sqm?(r%2?4:5):r+2},(_,q)=>`<circle cx="${sqm?(r%2?10:6)+q*8:22+(q-(r+1)/2)*(M.r>11?7:9)}" cy="${8+r*7}" r="1.6" fill="${M.peg}"/>`).join('')).join('')}<circle cx="23" cy="30" r="3" fill="${M.ball[1]}"/><rect x="6" y="37" width="32" height="4" rx="1" fill="${M.c}"/></svg></span><small>${M.n}</small></button>`).join('')}</div>`).join('')}
function casPay(d){state.coins=Math.max(0,state.coins+d);save(true);updateHud()}
function casChips(c,y,sel,dis){BETS.forEach((b,i)=>{const x=60+i*60;c.globalAlpha=dis?.35:1;c.fillStyle='#10143a';c.beginPath();c.arc(x,y+1.5,15,0,6.283);c.fill();c.fillStyle=CHIPC[b];c.beginPath();c.arc(x,y,14,0,6.283);c.fill();c.strokeStyle='#fff';c.setLineDash([3,3]);c.lineWidth=2;c.beginPath();c.arc(x,y,10.5,0,6.283);c.stroke();c.setLineDash([]);c.fillStyle='#10143a';c.font='bold 10px monospace';c.textAlign='center';c.fillText(b,x,y+3.5);if(i===sel){c.strokeStyle='#fff';c.lineWidth=2;c.beginPath();c.arc(x,y,17.5,0,6.283);c.stroke()}c.globalAlpha=1})}
function casChipHit(px,py,y){for(let i=0;i<BETS.length;i++){const x=60+i*60;if((px-x)*(px-x)+(py-y)*(py-y)<=361)return i}return -1}
function casBtn(c,x,y,w,h,txt,col,dis){c.globalAlpha=dis?.4:1;c.fillStyle='#10143a';c.fillRect(x,y,w,h);c.fillStyle=col||'#f4bf4f';c.fillRect(x,y,w,2);c.font='bold 11px monospace';c.textAlign='center';c.fillText(txt,x+w/2,y+h/2+4);c.globalAlpha=1}
const casIn=(px,py,x,y,w,h)=>px>=x&&px<=x+w&&py>=y&&py<=y+h;
let casNet0=null;
function casHead(c,W,title){c.font='bold 13px monospace';c.textAlign='left';c.fillStyle='#e8ecff';c.fillText(title,10,16);c.textAlign='right';c.fillStyle='#ffd23f';c.fillText('Banque : '+state.coins,W-10,16);if(casNet0!==null){const n=state.coins-casNet0;c.fillStyle=n>0?'#4be07a':n<0?'#ff7a8a':'#8f96c8';c.font='bold 11px monospace';c.fillText('Net : '+(n>0?'+':'')+n,W-10,32)}c.textAlign='left'}
function wordleNote(){const m=state.wMode?1:0,done=state.wordleDay===wDay(),last=state.wordleLast;if(m)return 'Choisis la longueur du mot';return done?(last&&last.day===wDay()&&last.won?'Trouvé en '+last.tries+' essai'+(last.tries>1?'s':'')+' · reviens demain !':'Déjà joué aujourd’hui · reviens demain !'):'1 seul essai par jour, le même mot pour tous'}
function wordleMenu(){const m=state.wMode?1:0,L=Math.min(2,state.wLen||0);return `<div class="gskins" role="group" aria-label="Mode">${[['Mot du jour','☀'],['Jouer','▶']].map(([t,ic],i)=>`<button type="button" class="gskin" data-act="wmode" data-s="${i}" aria-pressed="${i===m}"><span class="gsp" style="font-size:22px;line-height:1.3">${ic}</span><small>${t}</small></button>`).join('')}</div><span class="mut small" id="wnote">${wordleNote()}</span><div class="gskins" id="wlen" style="${m?'':'display:none'}" role="group" aria-label="Longueur">${['Facile','Moyen','Difficile'].map((t,i)=>`<button type="button" class="gskin" data-act="wlen" data-s="${i}" aria-pressed="${i===L}"><span class="gsp" style="font-size:22px;line-height:1.3">${[4,5,6][i]}</span><small>${t}</small></button>`).join('')}</div>`}
function riffPicker(){const cur=Math.min(2,state.rfLvl??1);return `<div class="gskins" role="group" aria-label="Difficulté">${['Facile','Moyen','Difficile'].map((t,i)=>`<button type="button" class="gskin" data-act="rflvl" data-s="${i}" aria-pressed="${i===cur}"><span class="gsp" style="font-size:20px;line-height:1.3">${['★','★★','★★★'][i]}</span><small>${t}</small></button>`).join('')}</div>`}
function lvlPicker(){const cur=Math.min(2,state.bdLvl||0);return `<div class="gskins" role="group" aria-label="Niveau">${['Facile','Moyen','Difficile'].map((t,i)=>`<button type="button" class="gskin" data-act="bdlvl" data-s="${i}" aria-pressed="${i===cur}"><span class="gsp" style="font-size:20px;line-height:1.3">${['★','★★','★★★'][i]}</span><small>${t}</small></button>`).join('')}</div>`}
function wsizePicker(){const cur=Math.min(2,state.wSize||0);return `<div class="gskins" role="group" aria-label="Taille">${['Petite','Moyenne','Grande'].map((t,i)=>`<button type="button" class="gskin" data-act="wsize" data-s="${i}" aria-pressed="${i===cur}"><span class="gsp" style="font-size:26px;line-height:1">${['▫','▪','■'][i]}</span><small>${t}</small></button>`).join('')}</div>`}
function pinPicker(){const cur=state.pinMap||0;return `<div class="gskins pinp" role="group" aria-label="Maps">${PINMAPS.map((M,i)=>`<button type="button" class="gskin" data-act="pinmap" data-s="${i}" aria-pressed="${i===cur}"><span class="gsp"><svg width="44" height="44" viewBox="0 0 340 340"><rect width="340" height="340" rx="24" fill="#14123a"/>${M.s.map(q=>`<line x1="${q[0]}" y1="${q[1]}" x2="${q[2]}" y2="${q[3]}" stroke="#7a6bff" stroke-width="12" stroke-linecap="round"/>`).join('')}${M.t.map(x=>`<rect x="${x-13}" y="72" width="26" height="10" fill="#ffd23f"/>`).join('')}${M.b.map((q,j)=>`<circle cx="${q[0]}" cy="${q[1]}" r="${q[2]+4}" fill="${PINCOL[j%PINCOL.length]}"/>`).join('')}<line x1="22" y1="260" x2="120" y2="316" stroke="#7a6bff" stroke-width="10"/><line x1="318" y1="260" x2="220" y2="316" stroke="#7a6bff" stroke-width="10"/></svg></span><small>${M.n}</small></button>`).join('')}</div>`}
function defPicker(){const cur=state.defSk||0;return `<div class="gskins" role="group" aria-label="Lance-missiles">${DEFSK.map((S,i)=>{const bw=S.twin?S.w/2:S.w,bars=(S.twin?[-3.5,3.5]:[0]).map(o=>`<rect x="0" y="${o-bw/2}" width="${S.len}" height="${bw}" fill="${S.bar}"/><rect x="0" y="${o+bw/2-1.5}" width="${S.len}" height="1.5" fill="${S.bar2}"/><rect x="${S.len-3}" y="${o-bw/2}" width="3" height="${bw}" fill="${S.tip}"/>`).join('');
  return `<button class="gskin" data-act="defsk" data-s="${i}" aria-pressed="${i===cur}" aria-label="${S.n}"><span class="gsp"><svg width="46" height="36" viewBox="0 0 46 36" aria-hidden="true" style="display:block;margin:0 auto"><polygon points="7,35 14,25 32,25 39,35" fill="${S.b}"/><rect x="14" y="25" width="18" height="2" fill="${S.b2}"/><g transform="translate(23,22) rotate(-48)">${bars}</g><circle cx="23" cy="22" r="6" fill="${S.t}"/><rect x="20" y="18" width="3" height="3" fill="rgba(255,255,255,.7)"/></svg></span><small>${S.n}</small></button>`}).join('')}</div>`}
function bombPicker(){const cur=state.bombCol||0;return `<div class="gskins teams" role="group" aria-label="Couleur du personnage">${BOMBC.map((t,i)=>`<button class="gskin" data-act="bmcol" data-s="${i}" aria-pressed="${i===cur}" aria-label="${t[0]}"><span class="gsp" style="display:block;width:26px;height:26px;margin:0 auto;border-radius:50%;background:${t[1]};box-shadow:inset 0 5px 0 ${mixHex(t[1],.5)}"></span><small>${t[0]}</small></button>`).join('')}</div>`}
function crossPicker(){const cur=state.crossSkin||0;
  return `<div class="gskins" role="group" aria-label="Apparence">${CSKINS.map((x,i)=>{const cl=[];x.rows.forEach((r,j)=>{for(let k=0;k<r.length;k++){const ch=r[k];if(ch!=='.')cl.push([k,j,ch==='#'?x.m:ch==='o'?x.o:x.x])}});return `<button class="gskin" data-act="cskin" data-s="${i}" aria-pressed="${i===cur}" aria-label="${x.n}"><span class="gsp">${pxSvg(cl,9,9,4)}</span><small>${x.n}</small></button>`}).join('')}</div>`}
const ROCKC=[['Orange','#ffb347'],['Ciel','#5ad1ff'],['Or','#f4d35e'],['Menthe','#7dffb0'],['Rose','#ff8fc8']];
const RSKINS=[{n:'Dard',d:'M12 0 L-9 -8 L-5 0 L-9 8 Z',rows:['##.......','.####....','#########','.####....','##.......']},{n:'Croix',d:'M12 0 L4 -4 L-2 -12 L-6 -12 L-4 -4 L-10 -4 L-10 4 L-4 4 L-6 12 L-2 12 L4 4 Z',rows:['..#...#..','..##.##..','#########','..##.##..','..#...#..']},{n:'Disque',d:'M8 0 A8 8 0 1 0 -8 0 A8 8 0 1 0 8 0 M8 0 L14 0 M-3 -3 L3 -3',rows:['...###...','..#####..','#########','.#######.','..#####..']},
  {n:'Faucon',d:'M13 0 L2 -3 L-10 -12 L-6 -3 L-9 0 L-6 3 L-10 12 L2 3 Z',rows:['#.#......','.##......','#########','.##......','#.#......']},
  {n:'Étoile',d:'M13 0 L3 -3 L0 -12 L-3 -3 L-12 0 L-3 3 L0 12 L3 3 Z',rows:['....#....','...###...','#########','...###...','....#....']},
  {n:'Croissant',d:'M9 -9 A12 12 0 1 0 9 9 A9 9 0 1 1 9 -9 Z',rows:['.###.....','#.#......','#.......#','#.#......','.###.....']}];
function rocksPicker(){const cur=state.rocksSkin||0;
  return `<div class="ships" role="group" aria-label="Choix du vaisseau">${SHIPS.map((x,k)=>`<button class="shipbtn" data-act="rship" data-s="${k}" aria-pressed="${k===cur}"><canvas class="shp" width="36" height="24" data-i="${k}"></canvas><span>${x.n}</span></button>`).join('')}</div>`}
function pongPicker(k){k=k||'pong';const P=k==='glide'?GLIDEC:k==='rocks'?ROCKC:PONGC,cur=state[k+'Col']||0;return `<div class="pcols" role="group" aria-label="Couleur de la barre">${P.map((x,i)=>`<button class="pcol" data-act="pcol" data-k="${k}" data-s="${i}" style="--c:${x[1]}" title="${x[0]}" aria-label="${x[0]}" aria-pressed="${i===cur}"></button>`).join('')}</div>`}
function shipPicker(){
  const cur=state.invShip||0;
  return `<div class="ships" role="group" aria-label="Choix du vaisseau">${SHIPS.map((x,i)=>`<button class="shipbtn" data-act="ship" data-s="${i}" aria-pressed="${i===cur}"><canvas class="shp" width="36" height="24" data-i="${i}"></canvas><span>${x.n}</span></button>`).join('')}</div>`;
}
function drawShipPreviews(){document.querySelectorAll('canvas.shp').forEach(cv=>{const x=SHIPS[+cv.dataset.i],c=cv.getContext('2d');c.clearRect(0,0,36,24);drawSpr(c,x.rows,1.5,1.5,3,x.col)})}
function addScore(id,sc){sc=Math.floor(sc);if(!(sc>0))return -1;state.scores=state.scores||{};const a=state.scores[id]=state.scores[id]||[],e={s:sc,d:Date.now()};a.push(e);a.sort((x,y)=>y.s-x.s||x.d-y.d);const r=a.indexOf(e);if(a.length>5)a.length=5;save(true);pushScore(id,sc);return r>=5?-1:r}
/* Top 5 des jeux Farming : classés au nombre total de brevets (on ne garde que le meilleur) */
function brevetScore(id,bt){bt=Math.floor(bt);if(!(bt>0))return;state.scores=state.scores||{};const cur=(state.scores[id]||[])[0];if(cur&&cur.s>=bt){pushScore(id,cur.s);return}state.scores[id]=[];addScore(id,bt)}
const bdLocalRows=id=>{const a=(state.scores&&state.scores[id])||[];
  return Array.from({length:5},(_,i)=>{const e=a[i];if(!e)return `<tr><td>${i+1}</td><td class="mut">—</td><td></td></tr>`;const d=new Date(e.d);return `<tr><td>${i+1}</td><td><b>${e.s}</b></td><td class="mut">${String(d.getDate()).padStart(2,'0')}/${String(d.getMonth()+1).padStart(2,'0')}</td></tr>`}).join('')};
const lsGet=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}},lsSet=(k,v)=>{try{if(v==null)localStorage.removeItem(k);else localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const _e=(x,y,rx,ry,f,x2='')=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" ${x2}/>`;
const _p=(d,f,x2='')=>`<path d="${d}" fill="${f}" ${x2}/>`;
const _c=(x,y,r,f,x2='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${x2}/>`;
const _o=(d,w=1.6)=>`stroke="${d}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const _l=(d,c,w=1.6,x2='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x2}/>`;
const _hd=(c,d,cx=32,cy=37,rx=21,ry=19)=>_e(cx,cy,rx,ry,c,_o(d))+_e(cx,cy+ry*.5,rx*.78,ry*.4,d,'opacity=".16"')+_e(cx-rx*.3,cy-ry*.5,rx*.42,ry*.2,'#fff','opacity=".3"');
const _ey=(y=34,dx=9,r=3.4,iris)=>[32-dx,32+dx].map(x=>(iris?_e(x,y,r,r*1.15,iris):'')+_e(x,y,iris?r*.62:r,(iris?r*.62:r)*1.15,'#1a1a2e')+_c(x-r*.3,y-r*.4,r*.36,'#fff')+_c(x+r*.38,y+r*.4,r*.16,'#fff','opacity=".8"')).join('');
const _ck=(y=42,dx=13,c='#ff7a98',r=3.4)=>[32-dx,32+dx].map(x=>_e(x,y,r,r*.7,c,'opacity=".55"')).join('');
const _mo=(y=45,w=3,c='#3a1a12')=>_l(`M${32-w} ${y}q${w/2} ${w*.9} ${w} 0q${w/2} ${w*.9} ${w} 0`,c,1.5);
const _ns=(y,c,w=3)=>_p(`M${32-w} ${y}h${2*w}q${-w*.2} ${w*.95} ${-w} ${w}q${-w*.8} ${-w*.05} ${-w} ${-w}z`,c)+_e(32-w*.3,y+w*.25,w*.35,w*.2,'#fff','opacity=".5"');
const AVS=[
['Chat',['#ffe6b8','#f0a04b'],()=>_p('M9 26L12 5L27 17Z','#f2a24b',_o('#9a5513'))+_p('M37 17L52 5L55 26Z','#f2a24b',_o('#9a5513'))+_p('M13 21L14 11L22 17Z','#ff9fb2')+_p('M42 17L50 11L51 21Z','#ff9fb2')+_hd('#f2a24b','#9a5513')+_l('M32 19v6M26.5 20l1.2 5M37.5 20l-1.2 5','#b86a1a',2)+_e(32,45,9,6.5,'#fff3dc')+_ey(35,9,3.6,'#7bd05a')+_ns(40.5,'#ff7f98',2.6)+_mo(44.5,2.4)+_l('M5 40h13M6 45l12-2M59 40H46M58 45l-12-2','#fff',1.2,'opacity=".8"')],
['Chien',['#e6f0ff','#8fb0e8'],()=>_e(11,34,7,13,'#6b3d1c',_o('#432511')+' transform="rotate(12 11 34)"')+_e(53,34,7,13,'#6b3d1c',_o('#432511')+' transform="rotate(-12 53 34)"')+_hd('#d19a5e','#6b3d1c')+_e(40,33,6.5,6.5,'#6b3d1c','opacity=".85"')+_e(32,46,10,7.5,'#f6dfc0')+_ey(34,9,3.4)+_e(32,40,4.2,3.1,'#2a1a12')+_c(31,39,1,'#fff','opacity=".7"')+_l('M32 43v3M27 47q5 3 10 0','#3a1a12',1.4)+_p('M30 47q2 6 4 0z','#ff7a98')+_ck(42,15,'#ff8a8a',3)],
['Ours',['#ffe9d0','#c08a5a'],()=>_c(13,17,7.5,'#8a5a36',_o('#4a2a12'))+_c(51,17,7.5,'#8a5a36',_o('#4a2a12'))+_c(13,17,3.6,'#d8a878')+_c(51,17,3.6,'#d8a878')+_hd('#8a5a36','#4a2a12')+_e(32,44,10.5,8,'#e0b88c')+_ey(33,9.5,3.3)+_e(32,39.5,5,3.6,'#22150c')+_c(30.6,38.6,1.2,'#fff','opacity=".6"')+_l('M32 43v3M27.5 47q4.5 3.5 9 0','#3a1a12',1.5)],
['Renard',['#fff0dc','#ee7a2a'],()=>_p('M8 28L10 4L26 18Z','#ee7a2a',_o('#8a3a0a'))+_p('M38 18L54 4L56 28Z','#ee7a2a',_o('#8a3a0a'))+_p('M10 9L11 4L16 8Z','#2b1a12')+_p('M48 8L53 4L54 9Z','#2b1a12')+_p('M13 22L14 11L21 18Z','#2b1a12','opacity=".75"')+_p('M43 18L50 11L51 22Z','#2b1a12','opacity=".75"')+_hd('#ee7a2a','#8a3a0a')+_p('M11 40Q22 40 32 56Q42 40 53 40Q50 54 32 57Q14 54 11 40Z','#fff6ec')+_ey(34,9.5,3.2,'#f0b020')+_e(32,47,2.8,2.2,'#2b1a12')+_l('M32 49v2M28 52q4 2.5 8 0','#2b1a12',1.3)+_ck(41,17,'#ff8a6a',2.6)],
['Lapin',['#f4eaff','#c9b0f0'],()=>_e(22,15,6.5,15,'#ece8f6',_o('#5b5870'))+_e(42,15,6.5,15,'#ece8f6',_o('#5b5870'))+_e(22,16,3,11,'#ffb8cc')+_e(42,16,3,11,'#ffb8cc')+_hd('#ece8f6','#5b5870',32,41,21,17)+_ey(38,9,3.5,'#e0607a')+_ns(44,'#ff7f98',2.4)+_l('M32 46v2M28 49q4 3 8 0','#5b5870',1.3)+_p('M30 49h4v4h-4z','#fff',_o('#5b5870').replace('1.6','1'))+_ck(46,15,'#ff9fb2',3)],
['Hibou',['#fff0d0','#b08850'],()=>_p('M10 22L9 6L25 16Z','#9b7653',_o('#4a3420'))+_p('M39 16L55 6L54 22Z','#9b7653',_o('#4a3420'))+_hd('#9b7653','#4a3420')+_e(32,52,10,5,'#f1e0b8','opacity=".8"')+_c(22.5,35,9,'#f6ebcf',_o('#4a3420'))+_c(41.5,35,9,'#f6ebcf',_o('#4a3420'))+_c(22.5,35,5.2,'#f2b320')+_c(41.5,35,5.2,'#f2b320')+_c(22.5,35,2.9,'#1a1a2e')+_c(41.5,35,2.9,'#1a1a2e')+_c(21.4,33.8,1.1,'#fff')+_c(40.4,33.8,1.1,'#fff')+_p('M29 40L35 40L32 47Z','#f08a1f',_o('#a85a0a').replace('1.6','1'))+_l('M25 50q2 2 4 0M31 52q2 2 4 0M37 50q2 2 4 0','#7a5a3a',1.1)],
['Grenouille',['#e6ffd9','#6ecb52'],()=>_hd('#5fc24a','#1d5a14',32,40,22,17)+_c(18,22,9,'#5fc24a',_o('#1d5a14'))+_c(46,22,9,'#5fc24a',_o('#1d5a14'))+_c(18,22,6,'#fff')+_c(46,22,6,'#fff')+_c(18,22.5,3.4,'#1a1a2e')+_c(46,22.5,3.4,'#1a1a2e')+_c(17,21,1.2,'#fff')+_c(45,21,1.2,'#fff')+_l('M13 44Q32 58 51 44','#1d5a14',1.8)+_p('M16 45Q32 56 48 45Q32 50 16 45Z','#ff6f7a','opacity=".7"')+_c(28,36,1,'#1d5a14')+_c(36,36,1,'#1d5a14')+_ck(41,17,'#ff8a8a',3)+_e(32,48,6,2.6,'#c9f2b0','opacity=".6"')],
['Panda',['#e8f0ff','#9ab0d8'],()=>_c(13,17,8,'#22222c',_o('#111'))+_c(51,17,8,'#22222c',_o('#111'))+_hd('#fafafa','#555568')+_e(23,34,6.5,8,'#22222c','transform="rotate(20 23 34)"')+_e(41,34,6.5,8,'#22222c','transform="rotate(-20 41 34)"')+_c(23.4,34,2.6,'#fff')+_c(40.6,34,2.6,'#fff')+_c(23.4,34.2,1.7,'#1a1a2e')+_c(40.6,34.2,1.7,'#1a1a2e')+_c(23,33.4,.7,'#fff')+_c(40.2,33.4,.7,'#fff')+_e(32,43,4,3,'#22222c')+_l('M32 46v2M28 49q4 3 8 0','#22222c',1.4)+_ck(45,15,'#ff9ab0',3)],
['Robot',['#d8f4ff','#6aa8d0'],()=>_l('M32 6v8','#2c3a4a',2)+_c(32,6,3,'#ff5b5b',_o('#2c3a4a').replace('1.6','1.2'))+_p('M10 22h44a4 4 0 0 1 4 4v24a4 4 0 0 1-4 4H10a4 4 0 0 1-4-4V26a4 4 0 0 1 4-4Z','#aec4d8',_o('#2c3a4a'))+_p('M10 22h44a4 4 0 0 1 4 4v3H6v-3a4 4 0 0 1 4-4Z','#fff','opacity=".3"')+_p('M12 29h40a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H12a3 3 0 0 1-3-3V32a3 3 0 0 1 3-3Z','#12202e')+_e(22,37,5,5.5,'#5ff0ff')+_e(42,37,5,5.5,'#5ff0ff')+_c(20.5,35.3,1.6,'#fff')+_c(40.5,35.3,1.6,'#fff')+_p('M22 48h20v3a2 2 0 0 1-2 2H24a2 2 0 0 1-2-2z','#2c3a4a')+_l('M26 48v5M30 48v5M34 48v5M38 48v5','#aec4d8',1)+_c(10,26,1.6,'#2c3a4a')+_c(54,26,1.6,'#2c3a4a')+_p('M2 34h4v10H2zM58 34h4v10h-4z','#7e96ac',_o('#2c3a4a').replace('1.6','1.2'))],
['Alien',['#f0ffe0','#7fd45a'],()=>_l('M22 16Q18 9 12 9','#1f5a18',2)+_c(12,9,2.8,'#d6ff6a',_o('#1f5a18').replace('1.6','1'))+_l('M42 16Q46 9 52 9','#1f5a18',2)+_c(52,9,2.8,'#d6ff6a',_o('#1f5a18').replace('1.6','1'))+_p('M32 12C48 12 56 26 52 40C49 52 40 58 32 58C24 58 15 52 12 40C8 26 16 12 32 12Z','#8ee06a',_o('#235a18'))+_e(24,24,7,3,'#fff','opacity=".3" transform="rotate(-20 24 24)"')+_p('M14 29Q22 28 29 38Q22 44 15 38Q11 33 14 29Z','#14141f')+_p('M50 29Q42 28 35 38Q42 44 49 38Q53 33 50 29Z','#14141f')+_e(21,34,2,2.6,'#fff','opacity=".85"')+_e(43,34,2,2.6,'#fff','opacity=".85"')+_l('M27 50q5 3 10 0','#235a18',1.6)+_c(30,44,.9,'#235a18')+_c(34,44,.9,'#235a18')],
['Fantôme',['#e4e8ff','#8a96e8'],()=>_p('M10 30C10 14 20 7 32 7C44 7 54 14 54 30V56L48 51L42 57L36 51L32 57L28 51L22 57L16 51L10 56Z','#f4f6ff',_o('#6a74a8'))+_e(24,18,8,4,'#fff','opacity=".65"')+_p('M12 44C20 49 44 49 52 44V55L48 51L42 57L36 51L32 57L28 51L22 57L16 51L12 55Z','#6a74a8','opacity=".15"')+_ey(31,8.5,3.8)+_ck(38,14,'#ff8fb4',3.6)+_e(32,42,3.2,4,'#4a4f88')+_e(32,43.5,2,2,'#ff8fb4')],
['Dragon',['#d8ffe6','#3fbf7a'],()=>_p('M10 24L5 8L22 17Z','#ffe08a',_o('#8a6a10'))+_p('M42 17L59 8L54 24Z','#ffe08a',_o('#8a6a10'))+_p('M26 12L29 4L32 12L35 4L38 12Z','#ff7a2a',_o('#8a3a0a').replace('1.6','1.2'))+_hd('#4ac27a','#12502f')+_e(32,47,11,8,'#8fe6a8',_o('#12502f').replace('1.6','1.2'))+_e(28,46,1.4,1.8,'#12502f')+_e(36,46,1.4,1.8,'#12502f')+_l('M24 51q8 4 16 0','#12502f',1.5)+_e(22.5,34,4.6,4.2,'#ffd23a')+_e(41.5,34,4.6,4.2,'#ffd23a')+_e(22.5,34,1.5,3.6,'#1a1a2e')+_e(41.5,34,1.5,3.6,'#1a1a2e')+_c(21.4,32.6,1,'#fff')+_c(40.4,32.6,1,'#fff')+_l('M18 28l8 3M46 28l-8 3','#12502f',1.8)+_p('M15 44l2 3l2-3zM45 44l2 3l2-3z','#fff')],
['Pingouin',['#e6f4ff','#7ab0e0'],()=>_hd('#2a3350','#0e1226',32,37,21,20)+_p('M32 24C24 20 14 26 14 38C14 50 24 56 32 56C40 56 50 50 50 38C50 26 40 20 32 24Z','#f6f8ff')+_ey(35,9,3.2)+_p('M26 41Q32 38 38 41L32 49Z','#ff9a1f',_o('#b8620a').replace('1.6','1.1'))+_l('M27 43.5h10','#b8620a',.9)+_ck(43,14,'#ff9ab0',3)+_p('M9 40Q4 46 8 52Q14 48 13 42Z','#2a3350',_o('#0e1226').replace('1.6','1.1'))+_p('M55 40Q60 46 56 52Q50 48 51 42Z','#2a3350',_o('#0e1226').replace('1.6','1.1'))],
['Singe',['#ffe9cf','#c08850'],()=>_c(9,35,8,'#a8693a',_o('#4a2810'))+_c(55,35,8,'#a8693a',_o('#4a2810'))+_c(9,35,4.5,'#f0c898')+_c(55,35,4.5,'#f0c898')+_hd('#a8693a','#4a2810')+_p('M20 32C20 26 28 28 32 33C36 28 44 26 44 32C47 42 40 56 32 56C24 56 17 42 20 32Z','#f4d2a8')+_ey(35,8,3.1)+_e(30,44,1.1,1.5,'#4a2810')+_e(34,44,1.1,1.5,'#4a2810')+_l('M26 49q6 4 12 0','#4a2810',1.5)+_ck(46,13,'#ff9a8a',2.4)],
['Sorcier',['#efe4ff','#7b52d6'],()=>_p('M12 30Q32 22 52 30L50 36H14Z','#5a3aaa',_o('#2e1a66'))+_p('M18 30Q20 10 32 3Q36 12 46 30Z','#6a46c8',_o('#2e1a66'))+_p('M30 18l1.5 3.4 3.7.4-2.8 2.4.9 3.6-3.3-1.9-3.3 1.9.9-3.6-2.8-2.4 3.7-.4z','#ffd94a')+_p('M14 36H50V38H14Z','#ffd94a')+_e(32,43,15,12,'#f2c9a0',_o('#9a6a40'))+_p('M18 42Q20 58 32 60Q44 58 46 42Q40 50 32 49Q24 50 18 42Z','#eeeef8',_o('#8888a8').replace('1.6','1.1'))+_ey(41,7,2.7)+_ns(45,'#e8a080',2)+_p('M24 36Q32 33 40 36L38 39Q32 37 26 39Z','#eeeef8')+_ck(46,11,'#ff9a8a',2.2)],
['Citrouille',['#fff3d0','#ff9a2a'],()=>_p('M30 10Q32 4 36 7L35 14Z','#3a8a1e',_o('#1f5a0a').replace('1.6','1.2'))+_e(32,37,24,19,'#ff8a1f',_o('#8a3a05'))+_e(20,37,10,19,'#ff9a30','opacity=".55"')+_e(44,37,10,19,'#e87510','opacity=".5"')+_l('M32 18Q26 37 32 56M21 20Q11 37 21 54M43 20Q53 37 43 54','#a84a08',1.5,'opacity=".6"')+_p('M19 31L27 31L23 38Z','#ffe14a')+_p('M37 31L45 31L41 38Z','#ffe14a')+_p('M29 40L32 37L35 40Z','#ffe14a')+_p('M19 45Q32 56 45 45L41 45L38 48L34 45L30 45L26 48L23 45Z','#ffe14a')+_e(22,22,7,3,'#fff','opacity=".3" transform="rotate(-20 22 22)"')],
['Poussin',['#fff9cf','#ffd23a'],()=>_p('M28 12Q32 3 36 10Q32 9 30 14Z','#ffc21a',_o('#a87a05').replace('1.6','1'))+_e(32,38,22,20,'#ffe14a',_o('#b88a05'))+_e(32,50,14,8,'#fff3a0','opacity=".6"')+_e(24,27,8,3.6,'#fff','opacity=".4" transform="rotate(-15 24 27)"')+_ey(34,10,3.4)+_p('M26 40Q32 36 38 40L32 48Z','#ff9a1f',_o('#b8620a').replace('1.6','1.1'))+_l('M27 42h10','#b8620a',.9)+_ck(42,16,'#ff9a6a',3.3)+_p('M8 42Q3 48 8 54Q13 50 12 44Z','#ffd23a',_o('#b88a05').replace('1.6','1.1'))+_p('M56 42Q61 48 56 54Q51 50 52 44Z','#ffd23a',_o('#b88a05').replace('1.6','1.1'))],
['Poisson',['#d8f4ff','#3a90f0'],()=>_p('M44 32L60 18V46Z','#ff8a4a',_o('#9a3a0a'))+_p('M24 18Q32 6 40 18Z','#ff8a4a',_o('#9a3a0a'))+_p('M26 46Q34 58 42 46Z','#ff8a4a',_o('#9a3a0a'))+_e(28,32,22,17,'#4aa8ff',_o('#124a8a'))+_e(28,40,17,8,'#bfe6ff','opacity=".55"')+_e(21,23,9,3.5,'#fff','opacity=".4" transform="rotate(-20 21 23)"')+_l('M36 24q4 8 0 16M42 25q3 7 0 14','#124a8a',1.2,'opacity=".4"')+_c(15,29,5,'#fff')+_c(14.4,29.2,3,'#1a1a2e')+_c(13.4,28,1.1,'#fff')+_l('M9 38q4 3 8 0','#124a8a',1.5)+_ck(37,19,'#ff7a8a',2.4)+_c(52,10,2.5,'#fff','opacity=".7"')+_c(57,5,1.6,'#fff','opacity=".7"')],
['Licorne',['#ffe6f8','#c08af0'],()=>_p('M24 18Q10 10 6 26Q12 22 18 26Z','#ff8ad0')+_p('M12 40Q4 38 4 50Q10 46 14 48Z','#8ad0ff')+_p('M26 16L30 4L34 16Z','#ffd94a',_o('#b88a05').replace('1.6','1.2'))+_l('M27.4 12l5.2-2M28.4 8.6l3.2-1.2','#b88a05',1)+_p('M13 24L14 10L25 18Z','#f6f0ff',_o('#7a5aa8'))+_p('M39 18L50 10L51 24Z','#f6f0ff',_o('#7a5aa8'))+_p('M16 20L16.5 14L21 18Z','#ffb0e0')+_p('M43 18L47.5 14L48 20Z','#ffb0e0')+_hd('#f6f0ff','#7a5aa8')+_p('M22 18Q28 12 32 20Q36 12 42 18Q38 22 32 22Q26 22 22 18Z','#ff8ad0','opacity=".9"')+_ey(35,9,3.5,'#9a6ae8')+_e(32,46,9,6,'#ffe0f0')+_c(29.5,46,1,'#b070a0')+_c(34.5,46,1,'#b070a0')+_l('M28 50q4 2.5 8 0','#b070a0',1.3)+_ck(41,15,'#ff8ac0',3)],
['Souris',['#fde8f0','#a8a8c8'],()=>_c(12,17,11,'#b8b8c8',_o('#4a4a5e'))+_c(52,17,11,'#b8b8c8',_o('#4a4a5e'))+_c(12,17,7,'#ffb0c4')+_c(52,17,7,'#ffb0c4')+_hd('#b8b8c8','#4a4a5e',32,38,20,18)+_e(32,46,8,6,'#e8e8f2')+_ey(35,9,3.2)+_e(32,41.5,3,2.4,'#ff7a98')+_c(31,40.8,.9,'#fff','opacity=".7"')+_l('M32 44v2M28.5 47.5q3.5 2.5 7 0','#4a4a5e',1.3)+_l('M3 42h14M4 48l13-3M61 42H47M60 48l-13-3','#fff',1.2,'opacity=".85"')+_ck(43,15,'#ff9ab0',3)],
['Tigre',['#fff0d0','#f59a2a'],()=>_c(13,16,8,'#f59a2a',_o('#7a3a08'))+_c(51,16,8,'#f59a2a',_o('#7a3a08'))+_c(13,16,4,'#fff0d0')+_c(51,16,4,'#fff0d0')+_hd('#f59a2a','#7a3a08')+_l('M32 18v7M25 19l2 6M39 19l-2 6M11 32l7 2M11 39l7-1M53 32l-7 2M53 39l-7-1','#3a1a08',2.4)+_e(32,45,10,7,'#fff3d8')+_ey(34,9,3.3,'#f0c020')+_ns(40,'#ff7f98',2.8)+_l('M32 43v3M27.5 47q4.5 3 9 0','#3a1a08',1.4)+_ck(42,15,'#ff9a6a',2.6)],
['Cochon',['#fff0f4','#ff9ab8'],()=>_p('M10 24L8 8Q22 8 27 18Z','#ff9ab8',_o('#a8405e'))+_p('M37 18Q42 8 56 8L54 24Z','#ff9ab8',_o('#a8405e'))+_hd('#ffb0c4','#a8405e')+_ey(31,10,3.3)+_e(32,44,11.5,8.5,'#ff8aa8',_o('#a8405e').replace('1.6','1.2'))+_e(27.5,44,2.2,3.4,'#a8405e')+_e(36.5,44,2.2,3.4,'#a8405e')+_e(28,42.6,.8,1,'#fff','opacity=".6"')+_ck(38,18,'#ff6a8a',3)],
['Vache',['#eaf6ff','#9ac0e8'],()=>_p('M16 14Q12 4 8 3Q8 12 12 18Z','#f5e6c0',_o('#7a6a40'))+_p('M48 14Q52 4 56 3Q56 12 52 18Z','#f5e6c0',_o('#7a6a40'))+_e(9,26,9,5.5,'#fafafa',_o('#2a2a34')+' transform="rotate(-18 9 26)"')+_e(55,26,9,5.5,'#fafafa',_o('#2a2a34')+' transform="rotate(18 55 26)"')+_e(9,26.5,5,2.4,'#ffb0c0','transform="rotate(-18 9 26)"')+_e(55,26.5,5,2.4,'#ffb0c0','transform="rotate(18 55 26)"')+_hd('#fafafa','#2a2a34')+_p('M18 22Q28 16 30 24Q26 32 17 30Z','#2a2a34')+_e(45,32,5.5,6,'#2a2a34')+_ey(33,9,3.2)+_e(32,46,11,7.5,'#ffb0c0',_o('#c06a84').replace('1.6','1.1'))+_e(27.5,46,1.8,2.4,'#a8405e')+_e(36.5,46,1.8,2.4,'#a8405e')],
['Koala',['#eef2fa','#9aa4b8'],()=>_c(11,22,12,'#9aa4b8',_o('#3a4258'))+_c(53,22,12,'#9aa4b8',_o('#3a4258'))+_c(11,22,7.5,'#e8edf8')+_c(53,22,7.5,'#e8edf8')+_hd('#a8b2c6','#3a4258')+_ey(33,10,3.1)+_e(32,41,5.6,7.2,'#1a1a2e')+_e(30,38,1.8,2.6,'#fff','opacity=".35"')+_l('M32 48v3M27.5 52q4.5 3 9 0','#3a4258',1.4)+_ck(45,16,'#ffa0b0',3)],
['Lion',['#fff0c8','#e89a1a'],()=>[...Array(12)].map((_,k)=>{const a=k*Math.PI/6;return _c(32+Math.cos(a)*21,37+Math.sin(a)*20,9,k%2?'#b86a14':'#c97a1a',_o('#6a3a08').replace('1.6','1.2'))}).join('')+_c(14,22,6,'#f5c04a',_o('#7a3a0a'))+_c(50,22,6,'#f5c04a',_o('#7a3a0a'))+_hd('#f5c04a','#9a5a10',32,38,17,16)+_e(32,45,9,6.5,'#fff0c8')+_ey(34,7.5,3,'#8a4a0a')+_ns(40,'#6a3a18',2.8)+_l('M32 43v3M27.5 47q4.5 3 9 0','#6a3a18',1.4)+_ck(42,12,'#ff9a6a',2.4)],
['Pirate',['#ffe6dc','#e04a4a'],()=>_p('M9 34Q9 12 32 11Q55 12 55 34Q48 26 32 26Q16 26 9 34Z','#d42a2a',_o('#7a0a0a'))+_p('M52 28L61 24L58 33L62 36L53 36Z','#d42a2a',_o('#7a0a0a').replace('1.6','1.2'))+_c(20,19,1.6,'#fff')+_c(30,15.5,1.6,'#fff')+_c(41,17,1.6,'#fff')+_c(46,23,1.4,'#fff')+_e(32,41,20,17,'#f2c9a0',_o('#9a6a40'))+_p('M12 33Q32 24 52 33L52 36Q32 28 12 36Z','#d42a2a')+_l('M12 36L52 31','#1a1a2e',1.6)+_e(41,38,5.6,4.8,'#1a1a2e')+_c(39.6,36.8,1.2,'#fff','opacity=".4"')+_ey(39,9,3.1).split('<ellipse')[0]+_e(23,39,3,3.5,'#1a1a2e')+_c(22,37.8,1,'#fff')+_ns(45,'#d8987a',2)+_l('M24 51Q32 56 40 51','#7a3a22',1.6)+_p('M27 52.5Q32 55 37 52.5','none','')+_c(12,44,2.6,'none','stroke="#ffd94a" stroke-width="1.5"')+_l('M43 30l3 17','#c07a60',1.2,'opacity=".7"')],
['Ninja',['#eaeaf6','#3a4070'],()=>_hd('#2a2f4a','#0a0c1a',32,37,22,21)+_p('M12 31Q32 27 52 31V43Q32 47 12 43Z','#f2c9a0',_o('#9a6a40').replace('1.6','1.1'))+_e(23,37,5,3.6,'#fff')+_e(41,37,5,3.6,'#fff')+_e(23.6,37.2,3,3,'#1a1a2e')+_e(40.4,37.2,3,3,'#1a1a2e')+_c(22.6,36,1,'#fff')+_c(39.4,36,1,'#fff')+_l('M15 33Q23 31 28 34M49 33Q41 31 36 34','#3a1a12',1.6)+_p('M10 24Q32 16 54 24V28Q32 21 10 28Z','#d42a2a',_o('#7a0a0a').replace('1.6','1.1'))+_p('M54 24L62 20L58 27L63 32L54 28Z','#d42a2a')+_p('M26 21h12v5H26z','#c0c8d8',_o('#6a7488').replace('1.6','1'))+_l('M32 22.5v2','#6a7488',1)+_l('M22 52q10 5 20 0','#0a0c1a',1.3,'opacity=".6"')],
['Astronaute',['#e0f0ff','#4a70c8'],()=>_e(32,38,24,23,'#f4f6ff',_o('#3a4468'))+_e(24,20,10,4,'#fff','opacity=".5" transform="rotate(-25 24 20)"')+_e(32,37,17,15.5,'#2a3a68',_o('#1a2448'))+_e(32,37,15,13.5,'#1a2a5a')+_p('M20 30Q28 24 40 28L36 33Q28 29 22 36Z','#8ad8ff','opacity=".55"')+_e(22,43,3,1.6,'#fff','opacity=".25"')+_ey(38,7,3.2)+_ck(44,11,'#ff8a9a',2.4)+_l('M28 46q4 2.5 8 0','#8ad8ff',1.3)+_p('M7 30h5v13H7zM52 30h5v13h-5z','#d0d6ea',_o('#3a4468').replace('1.6','1.1'))+_c(32,60,3,'#ff7a2a')+_p('M30 59h4v2h-4z','#fff')],
['Champignon',['#fff0e8','#e8384a'],()=>_p('M26 34H38L40 56Q32 60 24 56Z','#f6e8d0',_o('#9a7a50'))+_e(32,36,24,22,'#fff','opacity="0"')+_p('M5 36C5 16 18 6 32 6C46 6 59 16 59 36C59 40 54 41 49 41H15C10 41 5 40 5 36Z','#e8384a',_o('#7a0a1a'))+_e(20,18,9,4,'#fff','opacity=".3" transform="rotate(-25 20 18)"')+_c(18,28,5,'#fff6ee')+_c(32,16,4.6,'#fff6ee')+_c(46,28,5,'#fff6ee')+_c(10,36,2.6,'#fff6ee')+_c(54,36,2.6,'#fff6ee')+_c(32,31,2.8,'#fff6ee')+_ey(48,6,2.8)+_ck(52,9.5,'#ff8a8a',2.6)+_l('M29.5 54q2.5 2 5 0','#7a4a2a',1.2)],
['Cristal',['#eaf8ff','#4ab0f0'],()=>_p('M32 4L50 16L58 34L32 62L6 34L14 16Z','#6ad8ff',_o('#0e5a9a'))+_p('M32 4L50 16L32 22L14 16Z','#c8f4ff')+_p('M14 16L32 22L6 34Z','#8ae4ff')+_p('M50 16L58 34L32 22Z','#4ac0f0')+_p('M6 34L32 22L32 62Z','#38a8e8')+_p('M58 34L32 22L32 62Z','#1e88d0')+_l('M14 16L32 22L50 16M6 34L32 22L58 34M32 22V62','#fff',1,'opacity=".55"')+_p('M22 14L30 8L32 14Z','#fff','opacity=".7"')+_p('M54 8l1.6 3.4 3.4 1.6-3.4 1.6L54 18l-1.6-3.4-3.4-1.6 3.4-1.6z','#fff')+_p('M9 18l1 2.2 2.2 1-2.2 1L9 24.4l-1-2.2-2.2-1 2.2-1z','#fff','opacity=".8"')]
];
const AVC={};let pendAv=null;
function avSvg(i){return AVC[i]||(AVC[i]='<svg viewBox="0 0 64 64" aria-hidden="true">'+AVS[i][2]()+'</svg>')}
AVS.push(
['Loup',['#e8eef8','#7a8aa8'],()=>_p('M9 28L10 4L26 17Z','#7c8aa0',_o('#3a4658'))+_p('M38 17L54 4L55 28Z','#7c8aa0',_o('#3a4658'))+_p('M13 22L14 10L22 17Z','#2e3848')+_p('M42 17L50 10L51 22Z','#2e3848')+_hd('#8a98ae','#3a4658')+_p('M10 40Q22 38 32 58Q42 38 54 40Q50 54 32 58Q14 54 10 40Z','#e8eef8')+_ey(34,9.5,3.1,'#ffd23a')+_e(32,46,3.2,2.5,'#1a1a2e')+_l('M32 48v2.5M27.5 51.5q4.5 3 9 0','#1a1a2e',1.3)+_l('M24 24q3 4 8 4q5 0 8-4','#3a4658',1.6,'opacity=".5"')],
['Zèbre',['#f0f0ff','#8a90b8'],()=>_e(14,16,6,10,'#f4f4f8',_o('#222')+' transform="rotate(-20 14 16)"')+_e(50,16,6,10,'#f4f4f8',_o('#222')+' transform="rotate(20 50 16)"')+_p('M26 14L27 3L31 11L33 2L36 11L38 4L38 15Z','#22222c')+_hd('#f6f6fa','#22222c')+_l('M20 22q4 6 2 12M44 22q-4 6-2 12M13 34q5 2 6 8M51 34q-5 2-6 8M32 18v8','#22222c',2.6)+_e(32,47,11,8,'#8a8aa0',_o('#22222c',1.2))+_ey(34,9.5,3.2)+_e(28,47,1.5,2.2,'#22222c')+_e(36,47,1.5,2.2,'#22222c')+_ck(41,17,'#ffa0b0',2.6)],
['Girafe',['#fff4d0','#f0b84a'],()=>_l('M24 15V6M40 15V6','#c8863a',2.4)+_c(24,6,3,'#8a5a2a')+_c(40,6,3,'#8a5a2a')+_e(9,24,7,3.6,'#f6c860',_o('#8a5a2a')+' transform="rotate(-25 9 24)"')+_e(55,24,7,3.6,'#f6c860',_o('#8a5a2a')+' transform="rotate(25 55 24)"')+_hd('#f6c860','#8a5a2a')+[[20,25,3.4],[44,27,3.6],[14,39,2.8],[50,41,3],[32,20,2.4]].map(a=>_e(a[0],a[1],a[2],a[2]*.85,'#c8863a','opacity=".75"')).join('')+_e(32,46,10.5,8,'#fff0cc')+_ey(34,9.5,3.3)+_e(28,46,1.3,2,'#8a5a2a')+_e(36,46,1.3,2,'#8a5a2a')+_l('M28 51q4 2.5 8 0','#8a5a2a',1.3)+_ck(41,17,'#ff9a8a',2.6)],
['Éléphant',['#e8f0ff','#8a9ac0'],()=>_e(10,30,11,15,'#a0aec8',_o('#4a5878'))+_e(54,30,11,15,'#a0aec8',_o('#4a5878'))+_e(10,31,6.5,10,'#f0b0c0','opacity=".65"')+_e(54,31,6.5,10,'#f0b0c0','opacity=".65"')+_hd('#aebad2','#4a5878',32,34,18,17)+_p('M27 38Q26 56 33 58Q39 60 38 54Q35 56 34 52Q34 44 37 38Z','#aebad2',_o('#4a5878'))+_l('M29 47h6M29.5 51h5','#4a5878',1,'opacity=".5"')+_ey(32,8,3.1)+_p('M23 42L19 52L27 46Z','#fff6e0',_o('#a89a70',1))+_p('M41 42L45 52L37 46Z','#fff6e0',_o('#a89a70',1))+_ck(38,13,'#ff9ab0',2.6)],
['Hippopotame',['#efe8ff','#9a8ac8'],()=>_c(13,17,6,'#9a8ac0',_o('#4a3a78'))+_c(51,17,6,'#9a8ac0',_o('#4a3a78'))+_c(13,17,3,'#f0b0d0')+_c(51,17,3,'#f0b0d0')+_hd('#a898d0','#4a3a78',32,36,22,18)+_e(32,47,17,11,'#c0b0e4',_o('#4a3a78',1.3))+_e(25,44,2.4,3.4,'#4a3a78')+_e(39,44,2.4,3.4,'#4a3a78')+_c(22,28,4.6,'#fff',_o('#4a3a78',1.1))+_c(42,28,4.6,'#fff',_o('#4a3a78',1.1))+_c(22.4,28.4,2.6,'#1a1a2e')+_c(42.4,28.4,2.6,'#1a1a2e')+_c(21.6,27.4,.9,'#fff')+_c(41.6,27.4,.9,'#fff')+_l('M25 52q7 4 14 0','#4a3a78',1.4)+_p('M27 52l1.5 3 1.5-2.4zM37 52l-1.5 3-1.5-2.4z','#fff')],
['Rhinocéros',['#eef2f8','#8a98b0'],()=>_e(14,17,6,8,'#98a4ba',_o('#3a4660')+' transform="rotate(-20 14 17)"')+_e(50,17,6,8,'#98a4ba',_o('#3a4660')+' transform="rotate(20 50 17)"')+_hd('#a6b2c8','#3a4660')+_e(32,46,12,8.5,'#c4cede',_o('#3a4660',1.2))+_p('M26 42Q32 16 38 42Z','#f4ead0',_o('#8a7a58',1.3))+_l('M28.6 36h6.8M29.6 31h4.8','#8a7a58',1,'opacity=".5"')+_ey(34,10.5,3.1)+_e(28,47,1.6,2,'#3a4660')+_e(36,47,1.6,2,'#3a4660')+_l('M28 52q4 2.5 8 0','#3a4660',1.3)],
['Crocodile',['#e0ffd8','#4aa84a'],()=>_hd('#4cae4c','#1d5a1d',32,38,21,17)+_c(20,22,6,'#4cae4c',_o('#1d5a1d'))+_c(44,22,6,'#4cae4c',_o('#1d5a1d'))+_e(20,22,3.4,4.4,'#ffd23a')+_e(44,22,3.4,4.4,'#ffd23a')+_e(20,22,1.2,3.6,'#1a1a2e')+_e(44,22,1.2,3.6,'#1a1a2e')+_c(19,20.6,.9,'#fff')+_c(43,20.6,.9,'#fff')+_e(32,48,15,9,'#7cd07c',_o('#1d5a1d',1.3))+_c(27,43.5,1.3,'#1d5a1d')+_c(37,43.5,1.3,'#1d5a1d')+_l('M19 51q13 7 26 0','#1d5a1d',1.5)+_p('M22 51l1.6 3.2 1.6-2.4zM28.6 53l1.6 3.2 1.6-3zM35 53l1.6 3.2 1.6-2.6zM41 51l1.6 3 1-3z','#fff')+[[16,34],[48,34],[22,30],[42,30]].map(a=>_c(a[0],a[1],1.5,'#2a7a2a','opacity=".5"')).join('')],
['Tortue',['#e8ffe0','#58b858'],()=>_e(32,28,24,19,'#7a5a2a',_o('#3a2810'))+_e(24,17,9,3.6,'#fff','opacity=".3" transform="rotate(-20 24 17)"')+_p('M32 13l8 5v9l-8 5-8-5v-9z','#a8823e',_o('#3a2810',1.2))+_p('M16 21l8-3v9l-6 4-5-5zM48 21l-8-3v9l6 4 5-5z','#8f6c32','opacity=".9"')+_l('M24 18l-8 3M40 18l8 3M24 27l-6 4M40 27l6 4M32 32v5','#3a2810',1.2)+_e(32,46,13,12,'#8ad07a',_o('#2a6a2a'))+_e(26,38,5,2.2,'#fff','opacity=".3"')+_ey(45,6.5,3)+_ck(51,10,'#ff9a8a',2.4)+_l('M29 53q3 2.2 6 0','#2a6a2a',1.3)+_e(11,50,5,4,'#8ad07a',_o('#2a6a2a',1.2))+_e(53,50,5,4,'#8ad07a',_o('#2a6a2a',1.2))],
['Serpent',['#f0ffd8','#8acb3a'],()=>_p('M32 6C46 6 56 18 54 34C52 50 42 58 32 58C22 58 12 50 10 34C8 18 18 6 32 6Z','#8acb3a',_o('#3a6a10'))+_e(24,16,9,3.6,'#fff','opacity=".3" transform="rotate(-20 24 16)"')+_p('M32 10L38 18L32 26L26 18Z','#3a6a10')+_p('M32 12L35.5 18L32 24L28.5 18Z','#ffd23a')+[[16,28],[48,28],[18,44],[46,44]].map(a=>_e(a[0],a[1],3,2.4,'#3a6a10','opacity=".45"')).join('')+_e(32,47,12,8,'#d8f090')+_e(22,33,4.4,4.8,'#ffd23a')+_e(42,33,4.4,4.8,'#ffd23a')+_e(22,33,1.3,4.2,'#1a1a2e')+_e(42,33,1.3,4.2,'#1a1a2e')+_c(21,31.4,1,'#fff')+_c(41,31.4,1,'#fff')+_c(29,43,.9,'#3a6a10')+_c(35,43,.9,'#3a6a10')+_l('M24 50q8 3.5 16 0','#3a6a10',1.4)+_l('M32 51v8M32 59l-3 3M32 59l3 3','#ff4a5a',1.6)],
['Escargot',['#fff3e0','#e8a860'],()=>_p('M4 58Q4 50 12 50H50Q58 50 58 56Q58 59 54 59H8Q4 59 4 58Z','#f0d090',_o('#8a6a30'))+_c(24,32,19,'#d8764a',_o('#7a3418'))+_c(24,32,13,'#e8946a',_o('#7a3418',1.2))+_c(24,32,7,'#f0b088',_o('#7a3418',1.1))+_c(24,32,2.6,'#d8764a')+_e(18,21,7,3,'#fff','opacity=".3" transform="rotate(-25 18 21)")')+_e(46,42,10,12,'#f0d090',_o('#8a6a30'))+_l('M43 33Q41 22 39 16M50 33Q52 22 54 16','#8a6a30',2)+_c(39,15,3.4,'#f0d090',_o('#8a6a30',1.2))+_c(54,15,3.4,'#f0d090',_o('#8a6a30',1.2))+_c(39,15,1.5,'#1a1a2e')+_c(54,15,1.5,'#1a1a2e')+_c(43,40,2,'#1a1a2e')+_c(50,40,2,'#1a1a2e')+_c(42.4,39.2,.7,'#fff')+_c(49.4,39.2,.7,'#fff')+_l('M43.5 46q3 2.5 6 0','#8a6a30',1.3)+_e(39,45,2,1.4,'#ff9a8a','opacity=".6"')],
['Abeille',['#fff8c8','#ffc61a'],()=>_e(14,22,10,6,'#e8f8ff',_o('#7aa8c8',1.2)+' opacity=".9" transform="rotate(-35 14 22)"')+_e(50,22,10,6,'#e8f8ff',_o('#7aa8c8',1.2)+' opacity=".9" transform="rotate(35 50 22)"')+_l('M26 16Q22 8 16 6M38 16Q42 8 48 6','#3a2a08',1.8)+_c(16,6,2.4,'#3a2a08')+_c(48,6,2.4,'#3a2a08')+_hd('#ffd23a','#3a2a08')+_p('M16 24Q32 18 48 24L47 28Q32 22 17 28Z','#3a2a08','opacity=".9"')+_p('M14 47Q32 53 50 47L48 51Q32 57 16 51Z','#3a2a08','opacity=".9"')+_ey(34,9,3.6)+_l('M28 41q4 3.4 8 0','#3a2a08',1.6)+_ck(41,15,'#ff8a6a',2.8)],
['Coccinelle',['#ffecec','#e84a4a'],()=>_l('M26 14Q22 6 16 5M38 14Q42 6 48 5','#1a1a2e',1.8)+_c(16,5,2.2,'#1a1a2e')+_c(48,5,2.2,'#1a1a2e')+_e(32,36,23,21,'#e03a3a',_o('#6a0a0a'))+_e(24,19,10,4,'#fff','opacity=".35" transform="rotate(-20 24 19)"')+[[14,26,3.6],[50,26,3.6],[12,42,3],[52,42,3],[32,16,3]].map(a=>_c(a[0],a[1],a[2],'#1a1a2e')).join('')+_e(32,40,16,14,'#1a1a2e')+_e(23,38,5.4,5.8,'#fff')+_e(41,38,5.4,5.8,'#fff')+_c(23.4,38.4,3.1,'#1a1a2e')+_c(41.4,38.4,3.1,'#1a1a2e')+_c(22.4,37,1.1,'#fff')+_c(40.4,37,1.1,'#fff')+_l('M28 47q4 3.4 8 0','#fff',1.5)+_ck(44,13,'#ff7a8a',2.6)],
['Papillon',['#ffe8ff','#c06ae8'],()=>_p('M30 30C22 4 4 6 6 24C8 34 20 36 30 34Z','#c06ae8',_o('#5a1a88'))+_p('M34 30C42 4 60 6 58 24C56 34 44 36 34 34Z','#c06ae8',_o('#5a1a88'))+_p('M30 38C20 38 8 42 12 54C16 62 28 56 30 46Z','#ff8ad0',_o('#5a1a88'))+_p('M34 38C44 38 56 42 52 54C48 62 36 56 34 46Z','#ff8ad0',_o('#5a1a88'))+_c(17,20,5,'#ffe8ff','opacity=".8"')+_c(47,20,5,'#ffe8ff','opacity=".8"')+_c(18,50,3.4,'#ffe8ff','opacity=".8"')+_c(46,50,3.4,'#ffe8ff','opacity=".8"')+_e(32,38,6,17,'#4a2a5a',_o('#2a1038'))+_c(32,26,9,'#6a3a7a',_o('#2a1038'))+_ey(26,3.6,2.4)+_l('M28 19Q25 10 19 8M36 19Q39 10 45 8','#2a1038',1.5)+_c(19,8,1.8,'#2a1038')+_c(45,8,1.8,'#2a1038')+_l('M29.5 31q2.5 2 5 0','#ffe8ff',1.2)],
['Pieuvre',['#ffe6f4','#e0508a'],()=>[10,20,32,44,54].map((x,k)=>{const d=`M${x} 44Q${x+(k%2?-9:9)} 52 ${x+(k%2?4:-4)} 59`;return _l(d,'#8a1a4a',7.4)+_l(d,'#e0508a',4.6)}).join('')+_hd('#e0508a','#8a1a4a',32,28,22,20)+[[16,19],[48,19],[32,10]].map(a=>_c(a[0],a[1],2.2,'#ff9ac0','opacity=".7"')).join('')+_ey(30,9,4.2)+_ck(37,15,'#ff9ac0',3.2)+_l('M28 38q4 3.6 8 0','#8a1a4a',1.6)],
['Méduse',['#e8f6ff','#8a8ae8'],()=>[16,24,32,40,48].map(x=>_l(`M${x} 38Q${x+5} 46 ${x} 52Q${x-5} 58 ${x} 62`,'#c8a8f8',3,'opacity=".85"')).join('')+_p('M8 38C8 14 20 6 32 6C44 6 56 14 56 38Q48 42 40 38Q32 43 24 38Q16 42 8 38Z','#d8b8ff',_o('#7a52c8')+' opacity=".95"')+_e(24,16,8,3.6,'#fff','opacity=".5" transform="rotate(-20 24 16)"')+[[20,26],[44,24],[32,16]].map(a=>_c(a[0],a[1],2.4,'#fff','opacity=".45"')).join('')+_ey(29,8,3.2)+_ck(34,14,'#ff9ac8',2.8)+_l('M29 35q3 2.4 6 0','#7a52c8',1.3)],
['Crabe',['#fff0e8','#f06a4a'],()=>_l('M16 32L10 22M48 32L54 22','#c04a2a',4)+_c(9,16,8.4,'#f06a4a',_o('#8a1a0a'))+_c(55,16,8.4,'#f06a4a',_o('#8a1a0a'))+_p('M9 7.6L12 16L9 14L6 16Z','#fff0e8',_o('#8a1a0a',1))+_p('M55 7.6L58 16L55 14L52 16Z','#fff0e8',_o('#8a1a0a',1))+_l('M24 30V20M40 30V20','#c04a2a',3)+_c(24,18,5.4,'#fff',_o('#8a1a0a',1.2))+_c(40,18,5.4,'#fff',_o('#8a1a0a',1.2))+_c(24.4,18.6,3,'#1a1a2e')+_c(40.4,18.6,3,'#1a1a2e')+_c(23.4,17.4,1,'#fff')+_c(39.4,17.4,1,'#fff')+_hd('#f06a4a','#8a1a0a',32,42,24,16)+_ck(46,15,'#ffb0a0',3)+_l('M27 47q5 4 10 0','#8a1a0a',1.6)+_l('M12 52L6 58M20 56L16 62M52 52L58 58M44 56L48 62','#c04a2a',3,'')],
['Baleine',['#e0f4ff','#3a8ae0'],()=>_l('M32 18V9M32 11Q26 4 21 8M32 11Q38 4 43 8','#a8e0ff',2.2)+_p('M8 34Q0 28 3 20Q11 22 13 32Z','#4a96e8',_o('#1a4a98',1.1))+_hd('#4a96e8','#1a4a98',32,38,24,19)+_e(32,51,19,7,'#e8f6ff','opacity=".95"')+_l('M18 50q14 5 28 0','#1a4a98',1,'opacity=".3"')+_ey(36,11.5,3.4)+_ck(43,17,'#ff8ab0',3.2)+_l('M25 46q7 4.4 14 0','#1a4a98',1.5)],
['Dauphin',['#e4faff','#4ab8d8'],()=>_p('M24 18Q31 0 41 15Z','#5a9ab8',_o('#2a5a78'))+_hd('#6aaed0','#2a5a78')+_e(32,50,15,7,'#eaf8ff')+_e(32,45,10,7,'#eaf8ff',_o('#2a5a78',1.1))+_ey(35,10,3.4)+_l('M26 46q6 3.4 12 0','#2a5a78',1.4)+_ck(41,16,'#ff8aa8',2.8)+_c(32,41.5,1.2,'#2a5a78')],
['Requin',['#e6f2ff','#5a88b8'],()=>_p('M25 20L32 1L40 20Z','#6a8aa8',_o('#2a4058'))+_hd('#7a9ab8','#2a4058',32,38,23,19)+_e(32,51,17,7,'#eef4fa')+_ey(32,11,3.3)+_p('M17 43Q32 57 47 43Q32 63 17 43Z','#7a2a3a',_o('#2a4058',1.1))+_p('M19.5 44.6l2 3.6 2-2.6zM25.6 47.4l2 3.6 2-3zM31.6 48.4l2 3.6 2-3.2zM37.6 47.4l2 3.6 2-3zM43 44.6l-1.6 3.4-3-1z','#fff')+_l('M13 34v6M16 33v7','#2a4058',1.4,'opacity=".5"')+_l('M51 34v6M48 33v7','#2a4058',1.4,'opacity=".5"')],
['Flamant',['#ffe6f0','#ff7aa8'],()=>_p('M24 14Q26 3 32 6Q38 3 40 14Z','#ff9ac0',_o('#b84a78',1.2))+_hd('#ff8ab4','#b84a78')+_ey(32,9.5,3.4,'#ffd23a')+_p('M20 40Q32 35 44 40Q46 52 34 58Q30 59 27 55Q17 50 20 40Z','#ffd8e4',_o('#b84a78',1.2))+_p('M27 55Q30 60 36 57Q44 52 45 44Q41 52 34 53Z','#2a1a2a')+_c(29,44,1.2,'#b84a78')+_c(35,44,1.2,'#b84a78')+_ck(40,14,'#ffb0c8',3)],
['Perroquet',['#e8ffe0','#3ac84a'],()=>_p('M24 14Q21 4 28 1Q30 8 32 3Q34 8 36 1Q43 4 40 14Z','#e83a3a',_o('#7a0a0a',1.1))+_hd('#3ac84a','#14601c')+_e(21,34,8,7,'#fff3e0','opacity=".95"')+_e(43,34,8,7,'#fff3e0','opacity=".95"')+_ey(34,10.5,3.2)+_p('M24 40Q32 33 40 40Q43 50 35 58Q31 57 31 54Q22 50 24 40Z','#ffd23a',_o('#b88a05',1.2))+_p('M31 54Q31 57 35 58Q38 55 40 50Q36 53 31 54Z','#e88a1a')+_c(29,43.5,1.2,'#b88a05')+_c(35,43.5,1.2,'#b88a05')],
['Toucan',['#fff2c8','#2a7ae0'],()=>_hd('#1e1e2c','#0a0a14',32,34,20,18)+_e(32,40,14,12,'#fff6dc')+_ey(31,10,3.4,'#4ac8ff')+_p('M18 38Q32 26 46 38Q46 54 32 60Q18 54 18 38Z','#ff9a1f',_o('#a85a0a'))+_p('M18 38Q32 26 46 38Q44 42 32 42Q20 42 18 38Z','#ffd23a')+_p('M26 50Q32 54 38 50Q36 58 32 60Q28 58 26 50Z','#e83a3a')+_l('M20 42Q32 46 44 42','#a85a0a',1.4)+_c(29,36,1.2,'#a85a0a')+_c(35,36,1.2,'#a85a0a')],
['Canard',['#fff9d0','#ffd23a'],()=>_p('M26 12Q32 0 38 12Q32 9 26 12Z','#ffe14a',_o('#b88a05',1.1))+_hd('#ffe14a','#b88a05')+_e(32,50,13,6,'#fff3a0','opacity=".6"')+_ey(33,10,3.3)+_e(32,44,12,6.6,'#ff9a1f',_o('#a85a0a'))+_e(32,42,11,3.2,'#ffb84a')+_e(28,42,1.1,1.5,'#a85a0a')+_e(36,42,1.1,1.5,'#a85a0a')+_l('M24 46q8 4 16 0','#a85a0a',1.2)+_ck(40,17,'#ff9a6a',3)],
['Cygne',['#e8f2ff','#9ab8e8'],()=>_p('M32 4C42 4 46 14 44 22C52 24 56 34 54 42C52 54 42 60 32 60C22 60 12 54 10 42C8 34 12 24 20 22C18 14 22 4 32 4Z','#fafcff',_o('#7a8aaa'))+_e(26,14,6,3,'#fff','opacity=".6"')+_p('M24 24Q32 18 40 24Q38 32 32 34Q26 32 24 24Z','#2a2a38')+_ey(26,6,2.4)+_p('M26 34Q32 28 38 34Q40 44 32 50Q24 44 26 34Z','#ff8a1f',_o('#a85a0a',1.2))+_p('M30 30Q32 28 34 30L33 36L31 36Z','#2a2a38')+_c(29.5,40,1,'#a85a0a')+_c(34.5,40,1,'#a85a0a')+_ck(32,10.5,'#ffb0c0',2.4)],
['Aigle',['#fff2d8','#a8743a'],()=>_hd('#7a5530','#3a2810',32,38,22,19)+_p('M12 30Q32 8 52 30Q44 24 32 24Q20 24 12 30Z','#fafaf2',_o('#9a8a6a',1.1))+_p('M12 30Q10 46 22 54L32 56L42 54Q54 46 52 30Q44 38 32 36Q20 38 12 30Z','#fafaf2')+_p('M16 30L26 34L28 30Z','#3a2810','opacity=".6"')+_ey(33,10,3.3,'#ffd23a')+_l('M15 26Q23 30 28 31M49 26Q41 30 36 31','#3a2810',2.2)+_p('M24 40Q32 34 40 40Q42 52 34 58Q32 54 32 52Q22 50 24 40Z','#ffc21a',_o('#a87a05',1.2))+_p('M34 58Q40 52 38 46Q36 54 32 54Z','#e8a010')+_c(29,43.5,1.2,'#a87a05')+_c(35,43.5,1.2,'#a87a05')],
['Paresseux',['#f4ead8','#b89868'],()=>_hd('#b89a6a','#5a4228')+_p('M14 30Q16 20 30 28L32 36L24 46Q14 42 14 30Z','#4a3420','opacity=".85"')+_p('M50 30Q48 20 34 28L32 36L40 46Q50 42 50 30Z','#4a3420','opacity=".85"')+_e(32,39,15,13,'#e8d6b0')+_e(22,34,5,5.6,'#4a3420')+_e(42,34,5,5.6,'#4a3420')+_c(22.4,34.2,2.8,'#1a1a2e')+_c(41.6,34.2,2.8,'#1a1a2e')+_c(21.4,33,1,'#fff')+_c(40.6,33,1,'#fff')+_e(32,40,3.4,2.5,'#2a1a12')+_l('M24 46q8 6 16 0','#5a4228',1.6)+_ck(43,15,'#ffa090',2.6)],
['Raton laveur',['#eef0f6','#7a8098'],()=>_p('M11 26L12 8L26 16Z','#8a90a8',_o('#3a4058'))+_p('M38 16L52 8L53 26Z','#8a90a8',_o('#3a4058'))+_p('M15 21L16 13L22 17Z','#2a2f40')+_p('M42 17L48 13L49 21Z','#2a2f40')+_hd('#9aa0b8','#3a4058')+_e(32,47,10,8,'#f2f4fa')+_p('M10 32Q20 26 32 32Q44 26 54 32Q52 44 42 43Q36 38 32 38Q28 38 22 43Q12 44 10 32Z','#22263a')+_e(23,35.5,3.6,3.4,'#fff')+_e(41,35.5,3.6,3.4,'#fff')+_c(23.4,36,2,'#1a1a2e')+_c(40.6,36,2,'#1a1a2e')+_c(22.6,35,.8,'#fff')+_c(39.8,35,.8,'#fff')+_e(32,44,3.4,2.6,'#1a1a2e')+_l('M32 46.5v2.4M28 50q4 3 8 0','#3a4058',1.3)],
['Chauve-souris',['#efe6ff','#5a3a98'],()=>_p('M4 20Q10 10 18 24L16 40Q8 38 4 20Z','#4a2f7a',_o('#1e1038'))+_p('M60 20Q54 10 46 24L48 40Q56 38 60 20Z','#4a2f7a',_o('#1e1038'))+_p('M12 30L10 3L26 16Z','#4a2f7a',_o('#1e1038'))+_p('M38 16L54 3L52 30Z','#4a2f7a',_o('#1e1038'))+_p('M14 22L14 10L22 17Z','#ff9ac0','opacity=".8"')+_p('M42 17L50 10L50 22Z','#ff9ac0','opacity=".8"')+_hd('#5a3a98','#1e1038')+_e(22,33,5,5.6,'#ffe14a')+_e(42,33,5,5.6,'#ffe14a')+_e(22,33,1.6,4.6,'#1a1a2e')+_e(42,33,1.6,4.6,'#1a1a2e')+_c(21,31,1,'#fff')+_c(41,31,1,'#fff')+_e(32,41,2.4,1.8,'#ff9ac0')+_p('M25 46Q32 52 39 46Q32 49 25 46Z','#2a1a3a')+_p('M27 47.6l1.4 3.2 1.4-2.4zM36.2 47.6l-1.4 3.2-1.4-2.4z','#fff')],
['Hérisson',['#fff0dc','#a07848'],()=>_p('M6 38Q4 20 14 14Q16 6 24 8Q28 2 34 6Q42 2 46 10Q56 12 58 24Q62 34 58 42Q50 28 32 26Q14 28 6 38Z','#5a4230',_o('#2a1c10'))+_l('M12 18l4 8M20 12l3 9M30 9l1 9M40 11l-2 9M48 16l-4 8M54 24l-6 6','#8a6a48',2,'')+_e(32,44,18,15,'#f0d0a4',_o('#8a6a40'))+_e(26,34,10,3.6,'#fff','opacity=".3"')+_ey(40,8.5,3.1)+_e(32,47.5,3.2,2.6,'#2a1a12')+_c(31,46.8,.9,'#fff','opacity=".6"')+_l('M32 50v2M27.5 53q4.5 3 9 0','#6a4a2a',1.3)+_ck(48,13,'#ff9a8a',2.6)],
['Écureuil',['#fff0dc','#e8803a'],()=>_p('M44 40Q64 36 60 14Q56 4 46 8Q58 12 54 26Q52 34 44 36Z','#e8803a',_o('#8a3a0a'))+_p('M12 26L14 6L28 17Z','#e8803a',_o('#8a3a0a'))+_p('M36 17L50 6L52 26Z','#e8803a',_o('#8a3a0a'))+_p('M16 21L17 11L24 17Z','#ffc8a0')+_p('M40 17L47 11L48 21Z','#ffc8a0')+_hd('#e8803a','#8a3a0a')+_e(32,46,10,7.5,'#fff0dc')+_ey(34,9.5,3.3)+_e(32,41,2.8,2.2,'#3a1a0a')+_l('M32 43v2','#3a1a0a',1.2)+_p('M28.4 46h7.2v6.4h-7.2z','#fff',_o('#8a3a0a',1))+_l('M32 46v6.4','#8a3a0a',.9)+_ck(43,16,'#ff9a6a',2.8)],
['Castor',['#f0e4d4','#9a6a3a'],()=>_c(13,18,6,'#8a5a30',_o('#3e2610'))+_c(51,18,6,'#8a5a30',_o('#3e2610'))+_c(13,18,3,'#d0a070')+_c(51,18,3,'#d0a070')+_hd('#9a6a3a','#3e2610')+_e(32,46,11,8.5,'#d8b088')+_ey(34,9.5,3.2)+_e(32,40.5,4.6,3.4,'#2a1a12')+_c(30.6,39.6,1.2,'#fff','opacity=".6"')+_p('M27.4 47h4.4v7.4h-4.4zM32.2 47h4.4v7.4h-4.4z','#fff6e0',_o('#8a6a40',1.1))+_ck(42,16,'#ff9a7a',2.6)],
['Chèvre',['#f2f6e8','#a8b890'],()=>_p('M20 18Q10 6 14 0Q22 4 26 16Z','#e8dcb8',_o('#7a6a40'))+_p('M44 18Q54 6 50 0Q42 4 38 16Z','#e8dcb8',_o('#7a6a40'))+_e(8,28,8,3.6,'#f2f2ea',_o('#6a6a58')+' transform="rotate(20 8 28)"')+_e(56,28,8,3.6,'#f2f2ea',_o('#6a6a58')+' transform="rotate(-20 56 28)"')+_hd('#f4f4ec','#6a6a58')+_e(32,46,10,8,'#e4e4d4')+_e(22,33,4.4,4.8,'#f0c020')+_e(42,33,4.4,4.8,'#f0c020')+_e(22,33,3.2,1.2,'#1a1a2e')+_e(42,33,3.2,1.2,'#1a1a2e')+_e(28,45,1.2,1.8,'#6a6a58')+_e(36,45,1.2,1.8,'#6a6a58')+_l('M28 50q4 2.4 8 0','#6a6a58',1.3)+_p('M28 54Q32 64 36 54Q32 58 28 54Z','#e8e8dc',_o('#6a6a58',1.1))],
['Mouton',['#f4f0ff','#a89ad8'],()=>[[32,12],[20,16],[44,16],[11,26],[53,26],[10,40],[54,40],[18,52],[46,52],[32,54]].map(a=>_c(a[0],a[1],10,'#f6f4ff',_o('#9a90c0',1.2))).join('')+_c(32,24,11,'#f6f4ff')+_e(32,40,15,15,'#4a4258',_o('#1e1a28'))+_e(26,28,7,3,'#fff','opacity=".25" transform="rotate(-20 26 28)"')+_ey(38,7,3.1)+_ck(45,10.5,'#ff9ab0',2.4)+_l('M29 47q3 2.4 6 0','#f0e8ff',1.3)+_e(14,40,5,3.4,'#4a4258',_o('#1e1a28',1.1)+' transform="rotate(20 14 40)"')+_e(50,40,5,3.4,'#4a4258',_o('#1e1a28',1.1)+' transform="rotate(-20 50 40)"')],
['Lama',['#fff4e8','#d8b890'],()=>_p('M18 24L16 2L28 16Z','#f0e2cc',_o('#8a7050'))+_p('M36 16L48 2L46 24Z','#f0e2cc',_o('#8a7050'))+_p('M20 17L19 8L25 15Z','#ffc0c8')+_p('M39 15L45 8L44 17Z','#ffc0c8')+_hd('#f4e8d4','#8a7050')+_p('M18 22Q22 12 32 14Q42 12 46 22Q40 26 32 24Q24 26 18 22Z','#e4d0b0',_o('#8a7050',1))+_e(32,46,10,8,'#fff6ea')+_ey(33,9.5,3.2)+_e(28,45,1.3,1.8,'#6a5030')+_e(36,45,1.3,1.8,'#6a5030')+_l('M28 50q4 2.6 8 0','#6a5030',1.3)+_ck(40,16,'#ffa8a0',2.6)],
['Kangourou',['#ffeedd','#d89060'],()=>_p('M10 26L8 2L26 16Z','#d89060',_o('#7a4018'))+_p('M38 16L56 2L54 26Z','#d89060',_o('#7a4018'))+_p('M13 20L12 9L21 16Z','#ffc0b0')+_p('M43 16L52 9L51 20Z','#ffc0b0')+_hd('#d89060','#7a4018')+_e(32,46,11,8.5,'#f6dcc0')+_ey(34,9.5,3.2)+_ns(41,'#3a1a0a',3)+_l('M32 44v2.6M27.5 49q4.5 3 9 0','#7a4018',1.3)+_ck(42,16,'#ff8a7a',2.6)]
);
const _sk='#f2c9a0',_sd='#9a6a40';
AVS.push(
['Chevalier',['#e8f0ff','#6a80b0'],()=>_p('M31 9Q30 0 40 1Q46 6 36 12Z','#e83a3a',_o('#7a0a0a',1.1))+_p('M9 38C9 16 20 8 32 8C44 8 55 16 55 38V54Q55 60 49 60H15Q9 60 9 54Z','#b8c4d8',_o('#3a4660'))+_e(23,16,10,4,'#fff','opacity=".5" transform="rotate(-25 23 16)"')+_p('M16 29H48V45Q48 55 32 55Q16 55 16 45Z','#f2c9a0',_o(_sd,1.2))+_p('M16 26H48V31H16Z','#8a98b0',_o('#3a4660',1.1))+_l('M32 10V40','#8a98b0',3.4)+_ey(38,8.5,3)+_l('M28 48q4 2.6 8 0','#8a4a3a',1.3)+_ck(44,11,'#ff9a8a',2.4)+[[13,40],[51,40],[13,50],[51,50]].map(a=>_c(a[0],a[1],1.2,'#6a7890')).join('')],
['Viking',['#fff0d8','#c06a2a'],()=>_p('M12 26L4 8Q2 4 6 3Q12 6 16 18Z','#f4ead0',_o('#8a7a50'))+_p('M52 26L60 8Q62 4 58 3Q52 6 48 18Z','#f4ead0',_o('#8a7a50'))+_p('M12 56Q8 40 12 32L52 32Q56 40 52 56Q46 64 32 64Q18 64 12 56Z','#d8662a',_o('#7a2a0a'))+_p('M20 52L18 60M28 56L27 63M36 56L37 63M44 52L46 60','none','stroke="#7a2a0a" stroke-width="1.4" stroke-linecap="round"')+_e(32,36,17,16,_sk,_o(_sd))+_p('M11 28Q11 8 32 8Q53 8 53 28L50 26Q32 18 14 26Z','#8a98b0',_o('#3a4660'))+_p('M11 26Q32 18 53 26L53 30Q32 22 11 30Z','#ffd23a',_o('#a87a05',1.1))+_c(32,24,2.2,'#e83a3a')+_ey(37,8,3,'#4a98e8')+_l('M25 33l5 1M39 33l-5 1','#7a2a0a',1.6)+_ns(41,'#e0a080',2)+_p('M18 46Q32 40 46 46Q42 58 32 60Q22 58 18 46Z','#d8662a')+_l('M28 49q4 2.4 8 0','#7a2a0a',1.3)],
['Samouraï',['#ffe8e8','#b8283a'],()=>_p('M4 34Q2 14 32 12Q62 14 60 34Q56 44 50 44H14Q8 44 4 34Z','#b8283a',_o('#4a0810'))+_p('M24 14Q32 -2 40 14Q32 10 24 14Z','#ffd23a',_o('#a87a05',1.1))+_p('M6 34Q8 44 20 46L26 40Q12 40 6 34ZM58 34Q56 44 44 46L38 40Q52 40 58 34Z','#8a1a28',_o('#4a0810',1.1))+_e(32,42,16,16,_sk,_o(_sd))+_p('M14 30Q32 26 50 30L50 36Q32 32 14 36Z','#2a1a1a')+_ey(39,8,2.8)+_l('M24 34Q28 32 30 34M40 34Q36 32 34 34','#1a1a2e',1.8)+_p('M22 48Q27 44 32 47Q37 44 42 48Q37 50 32 49Q27 50 22 48Z','#1a1a2e')+_l('M28 53q4 2 8 0','#8a4a3a',1.3)],
['Cowboy',['#fff2d8','#c8884a'],()=>_e(32,38,17,17,_sk,_o(_sd))+_p('M0 28Q10 40 32 38Q54 40 64 28Q58 18 46 22Q40 4 32 4Q24 4 18 22Q6 18 0 28Z','#a8683a',_o('#4a2a10'))+_p('M18 22Q32 28 46 22L46 27Q32 33 18 27Z','#6a3a1a')+_c(32,28,2.2,'#ffd23a')+_ey(41,7.5,3)+_ns(46,'#e0a080',2.2)+_l('M27 51q5 3 10 0','#8a4a3a',1.4)+_p('M14 52Q32 66 50 52L48 60Q32 68 16 60Z','#d83a3a',_o('#7a0a0a',1.1))+_c(24,59,1,'#fff')+_c(32,62,1,'#fff')+_c(40,59,1,'#fff')+_ck(48,12,'#ff9a8a',2.4)],
['Détective',['#eef0f4','#7a8498'],()=>_e(32,40,17,17,_sk,_o(_sd))+_p('M12 56L14 50Q32 62 50 50L52 56Q32 66 12 56Z','#8a7a68',_o('#3a3028',1.1))+_p('M8 28Q32 40 56 28Q50 22 44 22Q42 6 32 6Q22 6 20 22Q14 22 8 28Z','#6a7488',_o('#2a3040'))+_p('M20 22Q32 28 44 22L44 26Q32 32 20 26Z','#2a3040')+_ey(40,8,3)+_l('M24 34Q27 33 30 34M40 34Q37 33 34 34','#3a2a1a',1.6)+_ns(45,'#e0a080',2.2)+_l('M28 51q4 2.4 8 0','#8a4a3a',1.3)+_c(51,50,7,'#c8e8ff',_o('#a87a05',2)+' fill-opacity=".45"')+_l('M56 55L61 61','#6a4a1a',3)],
['Chef',['#fff4e8','#e8e8f0'],()=>_c(20,16,10,'#fff',_o('#a8a8b8',1.2))+_c(32,11,11,'#fff',_o('#a8a8b8',1.2))+_c(44,16,10,'#fff',_o('#a8a8b8',1.2))+_p('M18 22H46V32H18Z','#fff',_o('#a8a8b8',1.2))+_e(32,28,15,5,'#fff')+_e(32,42,17,16,_sk,_o(_sd))+_p('M14 30Q32 36 50 30L50 34Q32 40 14 34Z','#fff',_o('#a8a8b8',1.1))+_ey(41,8,3)+_ns(46,'#e0a080',2.2)+_p('M20 50Q26 44 32 48Q38 44 44 50Q38 53 32 51Q26 53 20 50Z','#4a3a2a')+_l('M27 55q5 3 10 0','#8a4a3a',1.4)+_ck(49,12,'#ff9a8a',2.6)],
['Clown',['#fff0f8','#ff5aa8'],()=>[[10,28,'#3a8ae8'],[54,28,'#3a8ae8'],[8,42,'#ffd23a'],[56,42,'#ffd23a'],[14,16,'#e83a3a'],[50,16,'#e83a3a'],[22,8,'#4ac84a'],[42,8,'#4ac84a']].map(a=>_c(a[0],a[1],9,a[2],_o('#2a1038',1.2))).join('')+_e(32,38,18,19,'#fff6f0',_o('#9a8a9a'))+_p('M22 25l2 4.4 4.6.4-3.6 3 1.2 4.6-4.2-2.6-4.2 2.6 1.2-4.6-3.6-3 4.6-.4z','#3a8ae8','opacity=".85"')+_ey(34,9,3.2)+_c(32,41,5,'#e83a3a',_o('#7a0a0a',1.1))+_c(30.4,39.6,1.5,'#fff','opacity=".7"')+_p('M19 46Q32 62 45 46Q32 54 19 46Z','#e83a3a',_o('#7a0a0a',1.2))+_p('M23 49Q32 53 41 49Q32 57 23 49Z','#fff')+_ck(40,15,'#ff8ab0',3)],
['Roi',['#fff6d0','#e8b020'],()=>_p('M13 24L10 4L22 14L32 2L42 14L54 4L51 24Z','#ffd23a',_o('#a87a05'))+_p('M13 24H51V29H13Z','#e8a010',_o('#a87a05',1.2))+_c(10,4,2.4,'#e83a3a')+_c(32,2.6,2.6,'#4a98e8')+_c(54,4,2.4,'#e83a3a')+_c(32,26.5,2,'#e83a3a')+_p('M8 62Q10 50 18 48L32 56L46 48Q54 50 56 62Z','#c8283a',_o('#5a0810'))+_p('M18 48L32 56L46 48L44 52L32 60L20 52Z','#fafafa','opacity=".95"')+_e(32,42,17,16,_sk,_o(_sd))+_p('M15 44Q15 60 32 62Q49 60 49 44Q42 52 32 50Q22 52 15 44Z','#d8d8e0',_o('#8a8a9a',1.1))+_p('M22 46Q27 42 32 45Q37 42 42 46Q37 48 32 47Q27 48 22 46Z','#e8e8f0')+_ey(38,8,3)+_l('M24 34l5 1M40 34l-5 1','#8a8a9a',1.6)+_ns(41.5,'#e0a080',2.2)+_ck(44,12,'#ff9a8a',2.4)],
['Reine',['#ffe6f0','#d84a8a'],()=>_p('M6 60Q2 28 14 16Q22 8 32 10Q42 8 50 16Q62 28 58 60Q52 40 46 34L18 34Q12 40 6 60Z','#f6d060',_o('#a87a1a'))+_e(32,40,16,17,_sk,_o(_sd))+_p('M16 32Q24 18 32 22Q40 18 48 32Q40 26 32 28Q24 26 16 32Z','#f6d060')+_p('M17 20L15 6L24 13L32 3L40 13L49 6L47 20Z','#ffd23a',_o('#a87a05'))+_c(32,4,2.2,'#e83a3a')+_c(15,6,1.8,'#4a98e8')+_c(49,6,1.8,'#4a98e8')+_c(32,16,2,'#d84a8a')+_ey(39,7.5,3.1,'#4a98e8')+_l('M23 34Q27 32 30 34M41 34Q37 32 34 34','#8a5a1a',1.5)+_ns(44.5,'#e0a080',2)+_p('M26 49Q32 46 38 49Q32 55 26 49Z','#e8384a')+_ck(44,12,'#ff8aa8',2.8)],
['Pharaon',['#e6f6ff','#2a8ad8'],()=>_p('M10 24Q10 6 32 6Q54 6 54 24L58 60H44V42H20V60H6Z','#ffd23a',_o('#8a6a05'))+_l('M12 26H52M10 34H54M8 44H20M44 44H56M7 54H20M44 54H57','#2a58c8',2.6)+_e(32,38,15,17,'#e8b888',_o('#8a5a30'))+_p('M10 22Q32 14 54 22L54 28Q32 20 10 28Z','#ffd23a',_o('#8a6a05',1.2))+_p('M29 14Q32 4 35 14Z','#2a8ad8',_o('#1a3a88',1))+_e(24,36,5,3.2,'#fff')+_e(40,36,5,3.2,'#fff')+_c(24.4,36,2.2,'#1a1a2e')+_c(40.4,36,2.2,'#1a1a2e')+_l('M17 36Q15 36 13 38M47 36Q49 36 51 38M19 33Q24 31 29 34M45 33Q40 31 35 34','#1a1a2e',1.6)+_ns(43,'#c89868',2)+_l('M28 49q4 2.4 8 0','#8a4a3a',1.3)+_p('M29 53H35V62H29Z','#2a58c8',_o('#1a3a88',1))],
['Père Noël',['#ffe8e8','#d83a3a'],()=>_p('M10 30Q12 4 34 4Q52 6 54 30Q32 24 10 30Z','#d83a3a',_o('#7a0a0a'))+_p('M44 8Q58 6 60 20Q54 14 48 16Z','#d83a3a',_o('#7a0a0a',1.2))+_c(60,21,5.2,'#fff',_o('#b0b0c0',1.1))+_p('M6 32Q32 22 58 32Q58 40 52 40H12Q6 40 6 32Z','#fff',_o('#b0b0c0',1.2))+_e(32,42,15,12,_sk,_o(_sd))+_p('M12 38Q8 62 32 62Q56 62 52 38Q46 52 32 50Q18 52 12 38Z','#fff',_o('#b0b0c0',1.2))+_p('M20 48Q26 42 32 46Q38 42 44 48Q38 52 32 50Q26 52 20 48Z','#fff')+_ey(40,8,2.8)+_e(32,45.5,3.4,2.8,'#e0605a')+_p('M28 53Q32 56 36 53Q32 55 28 53Z','#b8283a')+_ck(46,12,'#ff7a7a',3)],
['Vampire',['#f0e0f4','#7a1a4a'],()=>_p('M10 56L6 40Q4 20 14 12L26 28L32 20L38 28L50 12Q60 20 58 40L54 56Q44 64 32 64Q20 64 10 56Z','#c8283a',_o('#4a0810'))+_p('M14 24Q14 8 32 8Q50 8 50 24Q44 22 38 20L32 28L26 20Q20 22 14 24Z','#1a1a2e',_o('#000',1))+_e(32,38,16,18,'#ecdcea',_o('#8a6a8a'))+_p('M16 28Q22 22 32 30Q42 22 48 28Q42 18 32 22Q22 18 16 28Z','#1a1a2e')+_e(24,36,4.4,4,'#fff')+_e(40,36,4.4,4,'#fff')+_c(24.4,36.4,2.6,'#e83a3a')+_c(40.4,36.4,2.6,'#e83a3a')+_c(24.4,36.4,1,'#1a1a2e')+_c(40.4,36.4,1,'#1a1a2e')+_l('M19 31Q24 29 29 32M45 31Q40 29 35 32','#1a1a2e',1.6)+_l('M32 38v5','#b898b0',1.2)+_p('M24 48Q32 54 40 48Q32 51 24 48Z','#8a1a3a')+_p('M26.6 49l1.4 3.6 1.4-2.6zM37.4 49l-1.4 3.6-1.4-2.6z','#fff')+_ck(44,13,'#ff9ab0',2.2)],
['Momie',['#f4f0e0','#b8a878'],()=>_e(32,36,22,23,'#ede0bc',_o('#7a6a40'))+_e(24,20,9,3.6,'#fff','opacity=".4" transform="rotate(-20 24 20)"')+_p('M10 24L54 16L54 21L10 29Z','#f8f0d8',_o('#7a6a40',1.2))+_p('M10 46L54 38L53 43L11 51Z','#f8f0d8',_o('#7a6a40',1.2))+_p('M12 34L52 30L52 34L12 38Z','#f8f0d8',_o('#7a6a40',1.2))+_p('M14 29L50 25V35L14 39Z','#1a1a24')+_c(24,33,3.8,'#fff')+_c(40,31.4,3.8,'#fff')+_c(24.6,33.4,2.1,'#1a1a2e')+_c(40.6,31.8,2.1,'#1a1a2e')+_c(23.6,32.2,.8,'#fff')+_c(39.6,30.6,.8,'#fff')+_l('M20 54L10 62M26 58L22 64M40 58L44 64M46 54L56 62','#d8c898',3,'')+_l('M27 49q5 3 10 0','#7a6a40',1.3)],
['Zombie',['#e8ffe0','#6aa84a'],()=>_p('M8 34Q4 14 18 10L22 20L28 8L34 18L42 8L46 20L54 12Q62 30 56 40Z','#4a3a2a',_o('#1e140a',1.2))+_hd('#8ac070','#3a6a2a',32,40,19,19)+_c(22,34,6,'#fff',_o('#3a6a2a',1.2))+_c(42,35,4.2,'#fff',_o('#3a6a2a',1.2))+_c(22.6,34.4,2.8,'#d83a3a')+_c(42.2,35.4,2,'#1a1a2e')+_c(22.6,34.4,1.2,'#1a1a2e')+_l('M16 27Q22 24 28 28M36 31Q42 29 47 32','#3a6a2a',1.8)+_l('M27 39l-2 6','#3a6a2a',1.3)+_p('M20 49Q32 56 44 49L44 53Q32 58 20 53Z','#5a2a2a',_o('#2a1010',1.1))+_p('M23 50l2 3 2-2.4zM29 52l2 3 2-3zM37 52l2 3 2-3z','#f4ead0')+_l('M44 26L50 38M44.6 29h3M45.6 32h3M46.6 35h3','#3a3a2a',1.2)+_c(8,38,2.6,'#8a98a8')+_c(56,38,2.6,'#8a98a8')],
['Squelette',['#f0eef8','#7a78a8'],()=>_p('M32 5C48 5 57 16 55 31C54 38 50 41 48 46V52Q48 57 43 57H21Q16 57 16 52V46C14 41 10 38 9 31C7 16 16 5 32 5Z','#f4f0e4',_o('#5a5870'))+_e(24,15,8,3.4,'#fff','opacity=".6" transform="rotate(-20 24 15)"')+_e(22,31,7.4,8.6,'#1e1e2e')+_e(42,31,7.4,8.6,'#1e1e2e')+_c(22,31.6,2.4,'#ff8a3a','opacity=".85"')+_c(42,31.6,2.4,'#ff8a3a','opacity=".85"')+_p('M32 38L28.4 46H35.6Z','#1e1e2e')+_l('M32 5L30 12L34 16','#9a98b0',1.2)+_p('M20 49H44V56H20Z','#fff',_o('#5a5870',1.2))+_l('M26 49V56M32 49V56M38 49V56M20 52.5H44','#5a5870',1.2)+_l('M12 38q2 4 0 8M52 38q-2 4 0 8','#9a98b0',1.1)],
['Sorcière',['#e8ffe0','#6a3ab0'],()=>_p('M8 60Q2 30 10 22Q8 40 16 46Z','#2a1a3a')+_p('M56 60Q62 30 54 22Q56 40 48 46Z','#2a1a3a')+_e(32,42,16,16,'#8ad070',_o('#3a6a2a'))+_p('M4 30Q32 40 60 30Q52 26 46 26Q44 8 36 2Q30 2 26 10Q22 20 18 26Q10 26 4 30Z','#2a1a3a',_o('#0a0614'))+_p('M18 26Q32 32 46 26L45 20Q32 26 19 20Z','#ff8a1f',_o('#7a3a05',1))+_p('M29 20h6v5h-6z','#ffd23a')+_ey(40,7.5,3,'#ffd23a')+_l('M22 34l6 1.6M42 34l-6 1.6','#2a1a3a',1.8)+_p('M30 40Q32 38 34 40Q36 46 32 47Q28 46 30 40Z','#7ac060',_o('#3a6a2a',1))+_c(35,45,1.1,'#5a8a3a')+_p('M20 49Q32 60 44 49Q32 54 20 49Z','#a8283a',_o('#4a0810',1.1))+_p('M25 51l1.4 2.6 1.4-2zM36 51l1.4 2.6 1.4-2z','#fff')],
['Fée',['#fff0fa','#e88ad8'],()=>_p('M30 36C16 36 2 28 6 14C10 4 24 12 30 30Z','#d8f4ff',_o('#7aaad0',1.2)+' fill-opacity=".8"')+_p('M34 36C48 36 62 28 58 14C54 4 40 12 34 30Z','#d8f4ff',_o('#7aaad0',1.2)+' fill-opacity=".8"')+_p('M30 40C20 42 10 46 14 54C18 60 28 54 30 46Z','#e8d8ff',_o('#9a7ac8',1.1)+' fill-opacity=".8"')+_p('M34 40C44 42 54 46 50 54C46 60 36 54 34 46Z','#e8d8ff',_o('#9a7ac8',1.1)+' fill-opacity=".8"')+_c(32,10,6,'#ff9ad8',_o('#a8408a'))+_e(32,36,14,16,'#ff9ad8',_o('#a8408a'))+_e(32,38,12,13,_sk,_o(_sd,1.2))+_p('M20 32Q32 20 44 32Q38 28 32 30Q26 28 20 32Z','#ff9ad8')+_c(28,10,1.6,'#fff')+_c(36,10,3,'#ffd23a',_o('#a87a05',1))+_ey(38,6.4,2.7,'#8a5ad8')+_ns(43,'#e0a080',1.6)+_l('M29 47q3 2.2 6 0','#c84a7a',1.3)+_ck(43,10,'#ff8aa8',2.2)+_p('M54 6l1.4 3.4 3.6.4-2.8 2.4.8 3.6-3-2-3 2 .8-3.6-2.8-2.4 3.6-.4z','#ffd23a')],
['Elfe',['#e8ffe8','#5ab86a'],()=>_p('M12 28Q8 48 16 60Q6 44 8 28Z','#f6d870')+_p('M52 28Q56 48 48 60Q58 44 56 28Z','#f6d870')+_p('M12 38L1 28L15 30Z','#f2c9a0',_o(_sd,1.2))+_p('M52 38L63 28L49 30Z','#f2c9a0',_o(_sd,1.2))+_p('M10 34Q8 8 32 8Q56 8 54 34Q50 20 32 20Q14 20 10 34Z','#f6d870',_o('#a8841a'))+_e(32,38,16,17,_sk,_o(_sd))+_p('M16 30Q24 18 32 24Q40 18 48 30Q40 24 32 28Q24 24 16 30Z','#f6d870')+_p('M16 22Q32 12 48 22','none','stroke="#3a9a4a" stroke-width="2" stroke-linecap="round"')+_p('M24 17l-4-6 6 2zM32 14l0-7 3 6zM40 17l4-6-6 2z','#4ac85a',_o('#1e6a2a',.9))+_ey(37,7.5,3.1,'#3ac85a')+_l('M24 32Q27 30 30 32M40 32Q37 30 34 32','#a8841a',1.4)+_ns(42.5,'#e0a080',1.8)+_l('M28.5 47q3.5 2.6 7 0','#c84a5a',1.4)+_ck(43,11,'#ff9a8a',2.4)],
['Sirène',['#e0fff8','#2ab8a8'],()=>_p('M8 62Q0 30 12 16Q22 6 32 8Q42 6 52 16Q64 30 56 62Q54 46 48 38L16 38Q10 46 8 62Z','#e8403a',_o('#7a0a0a'))+_e(32,40,16,17,_sk,_o(_sd))+_p('M16 32Q22 18 32 22Q42 18 48 32Q40 24 32 27Q24 24 16 32Z','#e8403a')+_p('M20 18Q22 6 32 5Q42 6 44 18Q32 12 20 18Z','#ffb8d0',_o('#c8608a',1.2))+_p('M32 6L28 18H36Z','#ffe0ec',_o('#c8608a',1))+_l('M24 16Q26 9 30 7M40 16Q38 9 34 7','#c8608a',1)+_ey(38,7.5,3.1,'#2ab8a8')+_l('M24 33Q27 31 30 33M40 33Q37 31 34 33','#7a0a0a',1.4)+_ns(43,'#e0a080',1.8)+_p('M26 48Q32 45 38 48Q32 54 26 48Z','#e8384a')+_ck(44,11,'#ff8aa8',2.6)+_c(8,24,2.4,'#fff','opacity=".6"')+_c(55,18,1.8,'#fff','opacity=".6"')+_c(58,30,2.8,'#fff','opacity=".5"')],
['Ogre',['#f0ffd0','#8aa82a'],()=>_p('M12 22L7 6L22 16Z','#f0e4c0',_o('#7a6a30'))+_p('M42 16L57 6L52 22Z','#f0e4c0',_o('#7a6a30'))+_hd('#9ab83a','#3a5010',32,38,23,20)+_p('M12 30Q32 22 52 30L52 33Q32 26 12 33Z','#3a5010','opacity=".35"')+_l('M15 30Q22 26 29 31M49 30Q42 26 35 31','#2a3a08',2.6)+_e(23,35,3.2,3.4,'#ffe14a')+_e(41,35,3.2,3.4,'#ffe14a')+_c(23.4,35.4,1.6,'#1a1a2e')+_c(41.4,35.4,1.6,'#1a1a2e')+_e(32,43,6,4.4,'#7a9a2a',_o('#3a5010',1.1))+_c(29.6,43,1.3,'#2a3a08')+_c(34.4,43,1.3,'#2a3a08')+_p('M18 49Q32 62 46 49Q32 54 18 49Z','#5a2a1a',_o('#2a1008',1.2))+_p('M20 50L17 40L25 50ZM44 50L47 40L39 50Z','#fff6e0',_o('#a89a70',1))+_l('M46 26L40 36M44.6 29l3.4 1.4','#7a3a1a',1.4)+_ck(46,17,'#ffa05a',2.6)],
['Génie',['#e8f4ff','#3a6ae8'],()=>_p('M26 60Q32 66 38 60Q34 52 32 54Q30 52 26 60Z','#8ac0ff','opacity=".9"')+_e(32,38,17,17,'#58a8f0',_o('#1a4a98'))+_p('M12 24Q12 4 32 4Q52 4 52 24Q42 18 32 20Q22 18 12 24Z','#7a3ad8',_o('#3a1a78'))+_p('M12 24Q32 30 52 24L52 29Q32 36 12 29Z','#9a5af0',_o('#3a1a78',1.2))+_p('M32 8l3 6 6 1-4.4 4.2 1 6-5.6-3-5.6 3 1-6-4.4-4.2 6-1z','#ffd23a',_o('#a87a05',1))+_c(32,17,2.4,'#e83a3a')+_ey(38,8,3,'#ffd23a')+_l('M22 32Q27 30 31 33M42 32Q37 30 33 33','#1a1a2e',2)+_ns(43,'#3a88d8',2)+_p('M16 47Q24 40 32 46Q40 40 48 47Q40 50 32 48Q24 50 16 47Z','#1a1a2e')+_p('M26 52Q32 62 38 52Q32 56 26 52Z','#1a1a2e')+_l('M28 51q4 2.4 8 0','#fff',1.3)+_c(14,44,3,'none','stroke="#ffd23a" stroke-width="1.8"')+_c(50,44,3,'none','stroke="#ffd23a" stroke-width="1.8"')],
['Cyclope',['#f6e6ff','#a05ad8'],()=>_p('M20 20L16 4L28 14Z','#f4ead0',_o('#8a7a50'))+_p('M36 14L48 4L44 20Z','#f4ead0',_o('#8a7a50'))+_hd('#b070e8','#4a1a88',32,38,22,20)+_c(32,32,11,'#fff',_o('#4a1a88',1.4))+_c(32,33,6.6,'#58d8a8')+_c(32,33,3.8,'#1a1a2e')+_c(30,31,1.6,'#fff')+_c(34.4,35,.8,'#fff')+_l('M20 20Q32 12 44 20','#4a1a88',2.6)+_p('M16 46Q32 62 48 46Q32 52 16 46Z','#fff',_o('#4a1a88',1.2))+_l('M22 50l1.2 2.6M28 52l.8 3M36 52l-.8 3M42 50l-1.2 2.6','#4a1a88',1.2)+_ck(44,15,'#ff8ad0',3)],
['Yéti',['#e8f6ff','#8ac8f0'],()=>_c(12,26,8,'#eaf4ff',_o('#6a8aa8'))+_c(52,26,8,'#eaf4ff',_o('#6a8aa8'))+_p('M10 40C4 22 16 8 32 8C48 8 60 22 54 40C54 54 44 62 32 62C20 62 10 54 10 40Z','#f2f8ff',_o('#6a8aa8'))+_p('M22 14Q32 4 42 14Q36 18 32 16Q28 18 22 14Z','#d8ecff',_o('#6a8aa8',1.1))+_e(32,40,15,15,'#a8d8f8',_o('#4a7aa0',1.2))+_ey(36,8,3.2,'#2a58c8')+_l('M22 30Q27 27 30 30M42 30Q37 27 34 30','#4a7aa0',2)+_ns(41.5,'#4a7aa0',2.2)+_p('M22 47Q32 56 42 47Q32 50 22 47Z','#4a2a3a')+_p('M26 48l1.4 4 1.6-3zM38 48l-1.4 4-1.6-3z','#fff')+_ck(44,12,'#8ab8ff',2.6)+_c(8,12,1.6,'#fff')+_c(58,14,2,'#fff')],
['Phénix',['#fff0c8','#ff6a1a'],()=>_p('M20 22Q14 10 22 2Q22 12 28 14Q26 4 32 0Q34 8 36 14Q42 12 42 2Q50 10 44 22Z','#ffb21a',_o('#c8480a',1.2))+_p('M26 20Q28 12 32 8Q36 12 38 20Z','#e83a1a')+_p('M8 38Q0 28 6 18Q10 26 16 28Z','#ff8a1a',_o('#c8480a',1.1))+_p('M56 38Q64 28 58 18Q54 26 48 28Z','#ff8a1a',_o('#c8480a',1.1))+_hd('#ff7a1a','#a82a0a',32,38,20,19)+_e(32,50,13,7,'#ffd23a','opacity=".7"')+_ey(34,9.5,3.2,'#ffe14a')+_p('M26 42Q32 36 38 42Q38 52 32 58Q26 52 26 42Z','#ffd23a',_o('#b88a05',1.2))+_l('M32 43v8','#b88a05',1,'opacity=".6"')+_ck(42,15,'#ff4a2a',3)],
['Dinosaure',['#e8ffe8','#58c878'],()=>_p('M20 14L24 4L28 12L32 2L36 12L40 4L44 14Z','#ff8a3a',_o('#a8480a',1.2))+_hd('#5ac878','#1a6a38',32,38,22,19)+_e(32,50,15,9,'#b8f0c0',_o('#1a6a38',1.2))+_e(26,46,1.4,2,'#1a6a38')+_e(38,46,1.4,2,'#1a6a38')+_ey(33,9.5,3.4,'#ffe14a')+_l('M20 52q12 7 24 0','#1a6a38',1.6)+[[15,28],[49,28],[18,42],[46,42],[32,22]].map(a=>_c(a[0],a[1],2.2,'#3aa85a','opacity=".7"')).join('')+_ck(42,15,'#ff9a8a',2.6)],
['Glace',['#ffeef6','#ff8ac0'],()=>_p('M20 38L32 63L44 38Z','#e8b060',_o('#8a5a1a'))+_l('M24 42L38 42M26 48L36 48M28 54L34 54M22 40L34 60M30 40L40 52M42 40L28 58','#b8802a',1,'opacity=".6"')+_c(32,32,16,'#7ae0c0',_o('#1a7a60'))+_p('M16 36Q20 44 26 38Q32 46 38 38Q44 44 48 36Q50 32 32 32Q14 32 16 36Z','#7ae0c0','')+_c(32,20,15,'#ff9ac8',_o('#a8407a'))+_e(26,13,7,3.4,'#fff','opacity=".45" transform="rotate(-20 26 13)"')+_c(32,3,4,'#e83a3a',_o('#7a0a0a',1.1))+_l('M32 0Q34 -3 38 -3','#3a8a1e',1.4)+_ey(21,7,2.7)+_ck(26,11,'#ff6a9a',2.4)+_l('M29 27q3 2.4 6 0','#a8407a',1.3)],
['Cupcake',['#fff0e8','#e8789a'],()=>_p('M14 40H50L45 62H19Z','#f6a84a',_o('#a8641a'))+_l('M22 40L24 62M30 40V62M38 40L36 62M46 40L44 62','#d8801a',1.5,'opacity=".5"')+_p('M10 40Q6 28 18 26Q16 16 28 16Q30 6 38 10Q44 8 46 18Q58 20 54 40Z','#ff9ac8',_o('#a8407a'))+_p('M12 34Q32 44 52 34','none','stroke="#fff" stroke-width="2.4" stroke-opacity=".45" stroke-linecap="round"')+_e(22,24,6,3,'#fff','opacity=".4" transform="rotate(-20 22 24)"')+_c(32,6,4.4,'#e83a3a',_o('#7a0a0a',1.1))+_c(30.6,4.6,1.2,'#fff','opacity=".7"')+_ey(31,8,3)+_ck(37,12,'#ff6a9a',2.6)+_l('M29 38q3 2.4 6 0','#a8407a',1.4)+[[18,28],[44,26],[26,22],[38,20]].map(a=>_c(a[0],a[1],1,['#ffd23a','#4ac8ff','#fff','#7ae04a'][a[0]%4])).join('')],
['Pizza',['#fff2d0','#ff9a2a'],()=>_p('M32 62L6 14Q32 4 58 14Z','#ffd060',_o('#a8680a'))+_p('M5 12Q32 0 59 12L58 17Q32 7 6 17Z','#e0a050',_o('#8a5a1a'))+_p('M14 28Q18 34 22 28','none','stroke="#fff3b0" stroke-width="3" stroke-linecap="round"')+_c(20,24,5,'#e8403a',_o('#8a1a1a',1.1))+_c(42,24,5,'#e8403a',_o('#8a1a1a',1.1))+_c(32,46,4,'#e8403a',_o('#8a1a1a',1.1))+_c(33,28,1.6,'#4ac84a')+_c(26,36,1.4,'#4ac84a')+_c(40,36,1.4,'#4ac84a')+_ey(30,6,2.6)+_ck(35,9,'#ff7a5a',2.4)+_l('M28 38q4 2.8 8 0','#8a1a1a',1.4)+_e(18,19,6,2,'#fff','opacity=".4" transform="rotate(-10 18 19)"')],
['Pastèque',['#eaffe8','#4ac86a'],()=>_p('M4 22H60Q60 62 32 62Q4 62 4 22Z','#3aa84a',_o('#14601c'))+_p('M8 22H56Q56 57 32 57Q8 57 8 22Z','#e8f6c8')+_p('M10 22H54Q54 53 32 53Q10 53 10 22Z','#ff5a6a')+_e(24,28,9,3,'#fff','opacity=".25" transform="rotate(-10 24 28)"')+_p('M3 22H61','none','stroke="#14601c" stroke-width="2.4" stroke-linecap="round"')+[[18,34],[46,34],[26,46],[38,46],[32,28]].map(a=>_e(a[0],a[1],1.4,2.2,'#2a1a1a')).join('')+_ey(36,8,3)+_ck(42,12,'#ff9aa8',2.6)+_l('M28 46q4 3 8 0','#8a1a2a',1.4)],
['Cactus',['#eaffe0','#e8803a'],()=>_p('M14 52H50L46 64H18Z','#d8662a',_o('#7a2a0a'))+_p('M12 50H52V54H12Z','#e8803a',_o('#7a2a0a',1.2))+_p('M10 32Q8 24 14 24Q18 24 18 32V38Q18 40 22 40V46H14Q10 44 10 38Z','#4ac860',_o('#1a6a2a'))+_p('M54 28Q56 20 50 20Q46 20 46 28V36Q46 38 42 38V46H50Q54 44 54 36Z','#4ac860',_o('#1a6a2a'))+_p('M20 52V14Q20 4 32 4Q44 4 44 14V52Z','#58d870',_o('#1a6a2a'))+_l('M32 5V52M26 8V50M38 8V50','#2aa040',1.2,'opacity=".55"')+_e(25,14,3,6,'#fff','opacity=".3"')+_c(32,3,4.4,'#ff6aa8',_o('#a8306a',1.1))+_c(32,3,1.8,'#ffd23a')+_ey(27,6.4,2.8)+_ck(33,9.6,'#ff8aa8',2.3)+_l('M29 36q3 2.4 6 0','#1a6a2a',1.3)+[[22,20],[42,20],[22,40],[42,40]].map(a=>_l(`M${a[0]} ${a[1]}l${a[0]<32?-3:3} -1.4`,'#fff',1.2)).join('')],
['Tournesol',['#e8f8ff','#ffd23a'],()=>[...Array(14)].map((_,k)=>{const a=k*2*Math.PI/14;return _e(32+Math.cos(a)*21,32+Math.sin(a)*21,9,4.4,k%2?'#ffc21a':'#ffd84a',_o('#b87a05',1.1)+` transform="rotate(${k*360/14} ${32+Math.cos(a)*21} ${32+Math.sin(a)*21})"`)}).join('')+_c(32,32,17,'#8a5a2a',_o('#3e2610'))+_c(32,32,13,'#6a4018','opacity=".6"')+[[24,22],[40,22],[20,34],[44,34],[30,16],[34,48]].map(a=>_c(a[0],a[1],.9,'#3e2610','opacity=".6"')).join('')+_ey(31,7,3)+_ck(38,10.5,'#ff9a6a',2.6)+_l('M28 42q4 3.2 8 0','#2a1608',1.5)+_p('M26 62L32 54L38 62Z','#4ac860','opacity="0"')],
['Bonhomme de neige',['#e8f4ff','#7ab0e8'],()=>_c(32,46,17,'#fafcff',_o('#7a8aa8'))+_c(32,24,14,'#fafcff',_o('#7a8aa8'))+_e(26,18,6,2.6,'#fff','opacity=".7" transform="rotate(-20 26 18)"')+_p('M16 15H48V12H42V0H22V12H16Z','#2a2a38',_o('#0a0a14',1.2))+_p('M22 10H42V13H22Z','#e83a3a')+_c(26,24,2,'#1a1a2e')+_c(38,24,2,'#1a1a2e')+_c(25.4,23.2,.7,'#fff')+_c(37.4,23.2,.7,'#fff')+_p('M32 26L46 29L32 31Z','#ff8a1f',_o('#a8480a',1))+[[27,31],[30,32.6],[34,32.6],[37,31]].map(a=>_c(a[0],a[1],.9,'#1a1a2e')).join('')+_p('M18 36Q32 44 46 36L46 42Q32 50 18 42Z','#d83a3a',_o('#7a0a0a',1.1))+_c(32,52,2,'#1a1a2e')+_c(32,58,2,'#1a1a2e')+_ck(28,10,'#ffa0b0',2.2)],
['Planète',['#f0e8ff','#6a3ad8'],()=>_p('M2 36Q2 26 32 24Q62 26 62 36Q62 44 32 46Q2 44 2 36Z','none','stroke="#8a58e8" stroke-width="5"')+_c(32,34,21,'#ff9a5a',_o('#8a3a0a'))+_p('M12 30Q32 22 52 30Q50 34 32 33Q14 34 12 30Z','#ffb88a','opacity=".6"')+_p('M14 42Q32 48 50 42Q46 50 32 52Q18 50 14 42Z','#e8703a','opacity=".5"')+_e(24,22,7,3.2,'#fff','opacity=".45" transform="rotate(-25 24 22)"')+_ey(34,8,3.3)+_ck(40,12.5,'#ff6a8a',2.8)+_l('M28 44q4 3 8 0','#8a3a0a',1.5)+_p('M2 36Q2 44 32 46Q62 44 62 36Q58 44 32 43Q6 44 2 36Z','#8a58e8',_o('#4a1a98',1.1))+_c(8,10,1.4,'#fff')+_c(56,8,1.8,'#ffd23a')+_c(58,56,1.4,'#fff')+_c(6,54,1.8,'#ffd23a')],
['Fusée',['#e0e8ff','#4a58c8'],()=>_p('M22 50L8 60V44Q12 36 22 36Z','#e8403a',_o('#7a0a0a'))+_p('M42 50L56 60V44Q52 36 42 36Z','#e8403a',_o('#7a0a0a'))+_p('M24 58Q32 70 40 58Z','#ffb21a',_o('#c8480a',1.2))+_p('M27 58Q32 66 37 58Z','#fff3a0')+_p('M32 2C46 12 46 36 44 54H20C18 36 18 12 32 2Z','#f6f8ff',_o('#3a4468'))+_p('M32 2C38 6 42 12 43 18H21C22 12 26 6 32 2Z','#e8403a',_o('#7a0a0a',1.2))+_e(26,28,3,10,'#fff','opacity=".5"')+_c(32,32,9,'#2a3a68',_o('#1a2448',2))+_c(32,32,6.8,'#8ad8ff')+_ey(32,2.7,1.8)+_l('M29.6 35.4q2.4 1.6 4.8 0','#2a3a68',1)+_p('M20 48H44V52H20Z','#e8403a','opacity=".9"')+_c(56,10,1.6,'#fff')+_c(8,18,1.4,'#ffd23a')],
['Cœur',['#fff0f4','#ff5a7a'],()=>_p('M32 58C10 44 4 30 6 20C8 8 24 4 32 16C40 4 56 8 58 20C60 30 54 44 32 58Z','#ff4a6a',_o('#8a0a2a'))+_p('M12 18Q14 10 22 10Q16 12 15 20Z','#fff','opacity=".6"')+_e(40,22,6,3,'#fff','opacity=".2" transform="rotate(30 40 22)"')+_ey(28,8,3.2)+_ck(34,13,'#ffa0b8',3)+_p('M26 38Q32 46 38 38Q32 42 26 38Z','#8a0a2a')+_p('M54 8l1.2 2.6 2.8.4-2 2 .5 2.8-2.5-1.3-2.5 1.3.5-2.8-2-2 2.8-.4z','#fff','opacity=".8"')]
);
AVS.push(
['Loutre',['#dcf6ff','#3aaee0'],()=>_l('M1 61Q9 57 17 61T33 61T49 61T63 61','#fff',2,'opacity=".55"')+_l('M5 56Q11 53 17 56','#fff',1.4,'opacity=".4"')+_c(8,11,2.8,'#fff','opacity=".6"')+_c(13,5,1.6,'#fff','opacity=".6"')+_c(56,9,3.2,'#fff','opacity=".55"')+_c(52,3.6,1.5,'#fff','opacity=".55"')+_c(7,23,1.4,'#fff','opacity=".5"')+_c(12,19,6.4,'#7a4a28',_o('#3e2410'))+_c(52,19,6.4,'#7a4a28',_o('#3e2410'))+_c(12,19.4,3.3,'#f2aaa2')+_c(52,19.4,3.3,'#f2aaa2')+_p('M9 34Q5 22 14 18Q22 12 32 12Q42 12 50 18Q59 22 55 34Q59 44 50 49Q42 54 32 54Q22 54 14 49Q5 44 9 34Z','#9c6c44',_o('#3e2410'))+_e(32,45,18,7,'#5a3216','opacity=".18"')+_l('M18 20q3 1.4 5 5M25 15q1.6 2.4 2 6M39 15q-1.6 2.4-2 6M46 20q-3 1.4-5 5M32 13.6v4','#c8946a',1.6,'opacity=".7"')+_p('M10 36l3.4 1.2M10.6 41l3.4-.8M54 36l-3.4 1.2M53.4 41l-3.4-.8','none','stroke="#c8946a" stroke-width="1.5" stroke-linecap="round" opacity=".8"')+_e(23,19,9,3.2,'#fff','opacity=".26" transform="rotate(-18 23 19)"')+_p('M32 24C42 24 53 30 53 38C53 47 43 53 32 53C21 53 11 47 11 38C11 30 22 24 32 24Z','#f6e6cc')+_e(32,46,12,6,'#fff6e6','opacity=".7"')+_e(32,28,6,3,'#b88a5e','opacity=".25"')+_e(22,30.4,4.2,4.6,'#2a160a')+_e(42,30.4,4.2,4.6,'#2a160a')+_c(20.6,28.6,1.6,'#fff')+_c(40.6,28.6,1.6,'#fff')+_c(23.4,32.2,.8,'#fff','opacity=".85"')+_c(43.4,32.2,.8,'#fff','opacity=".85"')+_ck(38,14.4,'#ff98ac',3.4)+_p('M26.6 36.4h10.8q-.4 5-5.4 5.8q-5-.8-5.4-5.8z','#3a2014')+_e(29.6,37.4,2.6,1.1,'#fff','opacity=".55"')+_l('M32 42v3','#5a3220',1.3)+_l('M27 45.4q2.5 2.8 5 0q2.5 2.8 5 0','#5a3220',1.4)+_p('M30 47q2 4 4 0z','#ff8a9c')+[[26,41.6],[28.6,43.6],[35.4,43.6],[38,41.6],[27.6,39.4],[36.4,39.4]].map(a=>_c(a[0],a[1],.75,'#8a5a38','opacity=".6"')).join('')+_l('M3 38h14M4 44l13-3M61 38H47M60 44l-13-3M5 32l11 3M59 32l-11 3','#fff',1.2,'opacity=".95"')+_p('M32 62C23.6 57 20.4 53.6 22 50.4C23.8 47.2 29 47.8 32 51.6C35 47.8 40.2 47.2 42 50.4C43.6 53.6 40.4 57 32 62Z','#ff5a7c',_o('#a8203a',1.3))+_e(26.6,50.6,3,1.6,'#fff','opacity=".7" transform="rotate(-35 26.6 50.6)"')+_c(38.4,52.8,1,'#fff','opacity=".5"')+_e(21,55.4,6,4.8,'#8a5a36',_o('#3e2410',1.3))+_e(43,55.4,6,4.8,'#8a5a36',_o('#3e2410',1.3))+_l('M18.6 53v2.6M21 52.4v3M23.4 53v2.6M40.6 53v2.6M43 52.4v3M45.4 53v2.6','#3e2410',1)+_e(19,57,2.4,1.1,'#c8946a','opacity=".7"')+_e(45,57,2.4,1.1,'#c8946a','opacity=".7"')],
['Panthère des neiges',['#eaf6ff','#6a98d0'],()=>{const R=(x,y,r)=>_c(x,y,r,'#cfd6e0','stroke="#3a4050" stroke-width="1.9"')+_c(x,y,r*.38,'#7a8498');return [[8,12,1.8],[56,9,2.6],[52,55,1.8],[7,50,2.4],[58,30,1.4],[5,26,1.3]].map(a=>_c(a[0],a[1],a[2],'#fff','opacity=".75"')).join('')+_p('M56 9l.8 2.4 2.4.8-2.4.8L56 15.4l-.8-2.4-2.4-.8 2.4-.8z','#fff','opacity=".9"')+_p('M14 50Q32 70 50 50Q46 62 32 64Q18 62 14 50Z','#f4f7fb',_o('#3e4454',1.2))+_c(14,17,8.4,'#d8dee8',_o('#3e4454'))+_c(50,17,8.4,'#d8dee8',_o('#3e4454'))+_p('M6.4 15Q8 6 18 8Q11 9 9.4 17Z','#262a36')+_p('M57.6 15Q56 6 46 8Q53 9 54.6 17Z','#262a36')+_e(14,18,4.4,5,'#f8d0d4')+_e(50,18,4.4,5,'#f8d0d4')+_l('M12 14q2-2 4 0M48 14q2-2 4 0','#fff',1.2,'opacity=".8"')+_p('M9 35Q4 28 11 22Q14 11 32 11Q50 11 53 22Q60 28 55 35Q60 42 53 46Q50 56 32 56Q14 56 11 46Q4 42 9 35Z','#eaeef4',_o('#3e4454'))+_p('M9 35l5 1M10 41l5-.8M55 35l-5 1M54 41l-5-.8M12 30l4 1.6M52 30l-4 1.6','none','stroke="#b0b8c6" stroke-width="1.5" stroke-linecap="round"')+_e(32,47,18,7,'#7a869c','opacity=".2"')+_e(24,18,9,3.4,'#fff','opacity=".5" transform="rotate(-18 24 18)"')+_l('M32 12v7M27 12.6l1.4 6M37 12.6l-1.4 6','#3a4050',2.2)+R(20,21,3.4)+R(44,21,3.4)+R(13,33,3)+R(51,33,3)+R(14,44,2.6)+R(50,44,2.6)+[[25,16],[39,16],[22,14],[42,14],[10,26],[54,26]].map(a=>_c(a[0],a[1],1.3,'#3a4050')).join('')+_l('M22.6 37Q20.6 43 22.6 49M41.4 37Q43.4 43 41.4 49','#4a5266',2,'opacity=".45"')+_e(32,45,10.4,8.6,'#fbfcfe')+_e(23,31.4,5.6,4.6,'#a8ecea',_o('#2a2e3a',1.3))+_e(41,31.4,5.6,4.6,'#a8ecea',_o('#2a2e3a',1.3))+_e(23,31.6,3.2,3.6,'#7ad0d0')+_e(41,31.6,3.2,3.6,'#7ad0d0')+_e(23,31.6,2,3,'#101018')+_e(41,31.6,2,3,'#101018')+_c(21.4,29.8,1.4,'#fff')+_c(39.4,29.8,1.4,'#fff')+_c(24.4,33.2,.7,'#fff','opacity=".8"')+_c(42.4,33.2,.7,'#fff','opacity=".8"')+_l('M16 31.6Q23 25.4 29.6 31M34.4 31Q41 25.4 48 31.6','#101018',2)+_l('M17 33l-3 2.6M47 33l3 2.6','#101018',1.4)+_p('M27 38.6h10q-.4 5-5 5.8q-4.6-.8-5-5.8z','#f09aa6',_o('#6a3a44',1.2))+_e(30,39.6,2.4,1,'#fff','opacity=".6"')+_l('M32 44v3','#3a2a30',1.3)+_l('M26.4 47.4q2.8 3 5.6 0q2.8 3 5.6 0','#2a2e3a',1.5)+[[26.6,43.6],[28.8,45.6],[35.2,45.6],[37.4,43.6],[27.4,41.6],[36.6,41.6]].map(a=>_c(a[0],a[1],.8,'#4a5266','opacity=".7"')).join('')+_ck(40.6,15.4,'#ffb0bc',2.8)+_l('M2 38h13M3 44l12-3M62 38H49M61 44l-12-3M4 32l10 3M60 32l-10 3','#fff',1.2,'opacity=".95"')}]
);
const avOk=i=>Number.isInteger(i)&&i>=0&&i<AVS.length;
const avTag=(i,cls)=>avOk(i)?`<span class="av${cls?' '+cls:''}" title="${AVS[i][0]}" style="background:radial-gradient(circle at 30% 25%,${AVS[i][1][0]},${AVS[i][1][1]})">${avSvg(i)}</span>`:'';
const myAv=()=>avOk(state.av)?state.av:null;
let avMode='acct',pendPs='';
function avGrid(sel,cls){return '<div class="avg'+(cls?' '+cls:'')+'" role="group" aria-label="Avatar">'+AVS.map((a,i)=>`<button type="button" class="avb" data-act="avpick" data-i="${i}" aria-label="${a[0]}" aria-pressed="${i===sel}">${avTag(i)}</button>`).join('')+'</div>'}
const avRow=()=>{const a=pendAv!=null?pendAv:myAv();return `<div class="avrow">${a!=null?avTag(a,'big'):'<span class="av big empty">?</span>'}<div><b>${a!=null?AVS[a][0]:'Aucun avatar'}</b><br><button type="button" class="btn" data-act="avopen" style="margin-top:6px">${a!=null?'Changer d’avatar':'Choisir mon avatar'}</button></div></div>${cloudUser&&avMode!=='pseudo'?`<p id="avst" class="small" style="margin:8px 0 0;font-weight:600;color:${avStat.startsWith('✓')?'#4be07a':'#ff9a8a'}">${esc2(avStat)}</p>`:''}`};
const AVCAT=[
['Animaux',['Loutre','Chat','Chien','Ours','Renard','Lapin','Hibou','Grenouille','Panda','Singe','Poussin','Poisson','Souris','Tigre','Cochon','Vache','Koala','Lion','Pingouin','Panthère des neiges','Loup','Zèbre','Girafe','Éléphant','Hippopotame','Rhinocéros','Crocodile','Tortue','Serpent','Escargot','Abeille','Coccinelle','Papillon','Pieuvre','Méduse','Crabe','Baleine','Dauphin','Requin','Flamant','Perroquet','Toucan','Canard','Cygne','Aigle','Paresseux','Raton laveur','Chauve-souris','Hérisson','Écureuil','Castor','Chèvre','Mouton','Lama','Kangourou']],
['Fantastique',['Licorne','Dragon','Phénix','Dinosaure','Fée','Elfe','Sirène','Sorcier','Sorcière','Génie','Ogre','Cyclope','Yéti','Vampire','Momie','Zombie','Squelette','Fantôme','Alien','Citrouille']],
['Personnages',['Chevalier','Viking','Samouraï','Ninja','Pirate','Cowboy','Détective','Chef','Clown','Roi','Reine','Pharaon','Père Noël','Astronaute','Robot']],
['Nourriture et objets',['Glace','Cupcake','Pizza','Pastèque','Champignon','Cactus','Tournesol','Bonhomme de neige','Planète','Fusée','Cristal','Cœur']]
];
function avModal(){
  const sel=avMode==='pseudo'?(pendAv!=null?pendAv:myAv()):myAv();
  const idx=n=>AVS.findIndex(a=>a[0]===n);
  const used=new Set(),secs=AVCAT.map(([t,ns])=>{const ids=ns.map(idx).filter(i=>i>=0);ids.forEach(i=>used.add(i));return [t,ids]});
  const rest=AVS.map((_,i)=>i).filter(i=>!used.has(i));if(rest.length)secs.push(['Autres',rest]);
  const grid=ids=>'<div class="avg big" role="group">'+ids.map(i=>`<button type="button" class="avb" data-act="avpick" data-i="${i}" aria-label="${AVS[i][0]}" title="${AVS[i][0]}" aria-pressed="${i===sel}">${avTag(i)}</button>`).join('')+'</div>';
  showModal(`<div class="sheet" style="grid-template-columns:1fr;max-width:540px" role="dialog" aria-modal="true" aria-label="Avatar"><button class="mx" data-act="${avMode==='pseudo'?'avdone':'closemodal'}" aria-label="Fermer">✕</button><div><h2 style="font:800 24px var(--fd);padding-right:40px">Choisis ton avatar</h2><p class="mut small" style="margin-top:6px">${AVS.length} avatars disponibles</p><div class="avscroll">${secs.map(([t,ids])=>`<h3 class="avh">${t} <span class="mut small">${ids.length}</span></h3>${grid(ids)}`).join('')}</div><div class="btns row" style="margin-top:14px"><button class="btn pri" data-act="avdone">Terminé</button></div></div></div>`);
  const cur=document.querySelector('.avb[aria-pressed="true"]');if(cur&&cur.scrollIntoView)cur.scrollIntoView({block:'center'});
}
const cachedPseudo=()=>{const v=lsGet('kartopia.pseudo');return typeof v==='string'?v:''};
const pseudoNow=()=>cloudProfile?cloudProfile.pseudo:(cloudProfile===undefined?cachedPseudo():'');
let gbc=lsGet('kartopia.gb')||{};
const gbSave=()=>{const o={};Object.keys(GB).forEach(k=>{if(GB[k]&&GB[k].rows)o[k]={rows:GB[k].rows,me:GB[k].me||null}});gbc=Object.assign(gbc,o);lsSet('kartopia.gb',gbc)};
function boardInner(id,cls,cap){
  const g=(GB[id]&&GB[id].rows)?GB[id]:(window.KARTOPIA_CLOUD&&window.KARTOPIA_CLOUD.url&&cachedPseudo()&&gbc[id]?gbc[id]:GB[id]),me=pseudoNow();
  let rows,c=cap;
  if((cloudOn()||g===gbc[id])&&g&&g.rows){
    rows=Array.from({length:5},(_,i)=>{const e=g.rows[i];if(!e)return `<tr><td>${i+1}</td><td class="mut pn">—</td><td></td></tr>`;return `<tr${me&&e.pseudo===me?' class="me"':''}><td>${i+1}</td><td class="pn">${avTag(me&&e.pseudo===me&&myAv()!=null?myAv():e.avatar)}${esc2(e.pseudo)}</td><td><b>${e.score}</b></td></tr>`}).join('');
    c=cap.replace('Top 5','Top 5 mondial');
  }else rows=bdLocalRows(id);
  {const loc=((state.scores&&state.scores[id])||[])[0],m=g&&g.me;
   const sc=m?m.score:(loc?loc.s:null);
   rows+=`<tr class="myrow"><td>${m?'#'+m.rank:'—'}</td><td class="pn">${avTag(myAv())}${esc2(pseudoNow()||'Toi')}</td><td>${sc!=null?`<b>${sc}</b>`:'<span class="mut">—</span>'}</td></tr>`}
  let note='';
  if(cls.trim()&&cloudOn()&&cloudReady){note=!cloudUser?'Connecte-toi (☁) pour entrer dans le classement mondial.':cloudProfile===null?'Choisis un pseudo dans ton compte (☁) pour apparaître.':''}
  return `<table class="dbd${cls}"><caption>${c}</caption>${cls.trim()?'<colgroup><col style="width:46px"><col><col style="width:72px"></colgroup>':''}<tbody>${rows}</tbody></table>${note?`<p class="mut small bdn">${note}</p>`:''}`}
function boardTable(id,cls,cap){
  if(cloudOn())loadBoard(id);
  return `<div data-bd="${id}" data-cls="${cls}" data-cap="${cap}">${boardInner(id,cls,cap)}</div>`}
function scoreBoard(id){return boardTable(id,' st','Top 5 · score')}
function diceBoard(){return boardTable('dice','','Top 5 · points')}
function arcadeView(id){
  const g=ARCADE[id],inv=id==='inv',pg=id==='pong';
  return `<div class="stack"><div><button class="btn sm" data-act="gback">← Jeux</button></div><section class="panel ac"><h2>${g.name}</h2><div class="acrow"><aside class="acinfo acctl"><h3>Commandes</h3><ul>${(g.ctl||[]).concat([['Échap','Pause'],['F','Plein écran']]).map(r=>`<li><kbd>${r[0]}</kbd><span>${r[1]}</span></li>`).join('')}</ul>${sideHtml(id,'l')}</aside><div class="acplay" id="acplay">${sideFs(id)}${pg?'<div class="pgstage">':''}<div class="acwrap" style="aspect-ratio:${inv?'360/480':'1/1'}"><canvas id="arc" width="360" height="${inv?480:360}" aria-label="${g.name}"></canvas><div class="acov" id="acpause" hidden><b>Pause</b><span class="mut small">Échap pour reprendre</span><button class="btn pri" data-act="pause">Reprendre</button><button class="btn" data-act="tosel">↺ Retour à la sélection</button><button class="btn" data-act="quit">← Quitter la partie</button><span class="mut small" id="quitinfo"></span></div><div class="acov" id="acov"><b>${g.name}</b>${inv?'<span class="mut small">Sélection du personnage</span>'+shipPicker():''}${inv?testPicker():''}${pg||id==='brick'?'<span class="mut small">Couleur de la barre</span>'+pongPicker(id):id==='glide'?'<span class="mut small">Sélection du personnage</span>'+glidePicker():id==='rocks'?'<span class="mut small">Sélection du personnage</span>'+rocksPicker():id==='cross'?'<span class="mut small">Sélection du personnage</span>'+crossPicker():(id==='c4'||id==='ttt')?'<span class="mut small">Choisis ton équipe</span>'+teamPicker(id):id==='maze'?'<span class="mut small">Couleur du personnage</span>'+mazePicker():id==='run'?'<span class="mut small">Sélection du personnage</span>'+runPicker():id==='sok'?'<span class="mut small">Sélection du personnage</span>'+sokPicker():id==='bomb'?'<span class="mut small">Couleur du personnage</span>'+bombPicker():id==='def'?'<span class="mut small">Sélection du lance-missiles</span>'+defPicker():id==='pin'?'<span class="mut small">Choisis ta map</span>'+pinPicker():id==='chef'?'<span class="mut small">Choisis ton plat</span>'+chefPicker():id==='riff'?'<span class="mut small">Difficulté</span>'+riffPicker():id==='plko'?plPicker():id==='bj'?'<span class="mut small">Choisis ton thème</span>'+slotPicker('bjTh'):id==='hilo'?'<span class="mut small">Choisis ton thème</span>'+slotPicker('hlTh'):id==='vpok'?'<span class="mut small">Choisis ton thème</span>'+slotPicker('vpTh')+pokerTuto():id==='keno'?'<span class="mut small">Choisis ton thème</span>'+slotPicker('knTh'):id==='grat'?'<span class="mut small">Choisis ton thème</span>'+slotPicker('grTh'):id==='dice'?'<span class="mut small">Choisis ton thème</span>'+slotPicker('dcTh'):id==='horse'?'<span class="mut small">Choisis ton thème</span>'+slotPicker('hrTh'):id==='coin'?'<span class="mut small">Choisis ton thème</span>'+slotPicker('cnTh'):id==='crash'?'<span class="mut small">Choisis ta fusée</span>'+crPicker():id==='bingo'?'<span class="mut small">Choisis ton thème</span>'+slotPicker('bgTh'):id==='wheel'?'<span class="mut small">Choisis ton thème</span>'+slotPicker('whTh'):id==='pusher'?'<span class="mut small">Choisis ton thème</span>'+slotPicker('puTh'):id==='claw'?'<span class="mut small">Choisis ton thème</span>'+slotPicker('clTh'):id==='slots'?'<span class="mut small">Choisis ton thème</span>'+slotPicker():id==='roul'?'<span class="mut small">Choisis ton thème</span>'+slotPicker('rlTh'):id==='wordle'?'<span class="mut small">Mode de jeu</span>'+wordleMenu():id==='fact'?stpThPicker('fcTh','fcth'):id==='farm'?stpThPicker('fmTh','fmth'):id==='dig'?stpThPicker('dgTh','dgth'):id==='riddle'?stpThPicker('enTh','enth'):id==='dom'?stpThPicker('dmTh','dmth'):id==='seq'?stpThPicker('sqTh','sqth'):id==='stp'?stpPicker():id==='link'?'<span class="mut small">'+linkLabel()+'</span><span class="mut small">Glisse d’un point à l’autre, remplis toute la grille</span>':id==='cats'?'<span class="mut small">'+catsLabel()+'</span><span class="mut small">Choisis ton thème</span>'+catsPicker()+catsTuto():(id==='sudoku'||id==='lock'||id==='checkers'||id==='chess'||id==='slide'||id==='lights'||id==='mahj'||id==='soli'||id==='war')?'<span class="mut small">Niveau</span>'+lvlPicker()+(id==='chess'?chessTuto():id==='checkers'?checkersTuto():(id==='soli'||id==='war')?'':''):(id==='cword'||id==='arrow'||id==='wsearch'||id==='cryp')?'<span class="mut small">Taille de la grille</span>'+wsizePicker():id==='garden'?'<span class="mut small">Choisis ton décor</span>'+gardenPicker()+'<details class="testbox"><summary>Mode test</summary><div class="tbtn"><button class="btn sm" data-act="gardentest">Toutes les plantes et tous les revenants</button></div></details>':''}${gthPick(id)}<button class="btn pri" data-act="arcstart">Jouer</button></div></div>${pg?'<div class="pscore" id="pgs"></div></div>':''}<div class="actl" id="actl" hidden></div><div class="acbar${pg?' pg':''}">${pg?'<span class="mono pgl" id="pgl"></span>':inv||id==='brick'||id==='glide'||id==='rocks'||id==='blocks'||id==='cross'||id==='maze'||id==='memo'||id==='mine'||id==='c4'||id==='ttt'||id==='hang'||id==='mole'||id==='riff'||id==='run'||id==='shoot'||id==='sok'||id==='bomb'||id==='def'||id==='pin'||id==='orb'||id==='pipe'||id==='chef'||id==='navy'||id==='cword'||id==='arrow'||id==='wsearch'||id==='garden'||id==='sudoku'||id==='lock'||id==='checkers'||id==='chess'||id==='wordle'||id==='anag'||id==='cryp'||id==='slide'||id==='lights'||id==='cats'||id==='link'||id==='seq'||id==='dom'||id==='riddle'||id==='stp'||id==='fact'||id==='farm'||id==='dig'||id==='mahj'||id==='soli'||id==='war'||id==='slots'||id==='roul'||id==='bj'||id==='hilo'||id==='vpok'||id==='keno'||id==='grat'||id==='dice'||id==='plko'||id==='horse'||id==='coin'||id==='crash'||id==='bingo'||id==='wheel'||id==='pusher'||id==='claw'?'<span></span>':'<span class="mono" id="acscore">Score 0</span><span class="mut small" id="acinfo"></span>'}<div class="acbtns"${pg?' style="grid-area:c;justify-content:center"':''}>${1?'<span class="vstk" style="display:flex;flex-direction:column;gap:10px;align-items:flex-start"><label class="vol" title="Musique"><button type="button" class="vsp msp" data-act="mmute" aria-label="Couper ou remettre la musique" title="Musique" style="opacity:'+(SFX.mmuted||SFX.mlevel<=0?.4:1)+'">🎵</button><input type="range" id="mvol" min="0" max="100" step="5" value="'+Math.round(SFX.mlevel*100)+'" aria-label="Volume de la musique"></label><label class="vol" title="Bruitages"><button type="button" class="vsp" data-act="mute" aria-label="Couper ou remettre les bruitages" title="Bruitages">'+(SFX.muted||SFX.level<=0?'🔇':'🔊')+'</button><input type="range" id="vol" min="0" max="100" step="5" value="'+Math.round(SFX.level*100)+'" aria-label="Volume des bruitages"></label></span>':''}<button class="btn sm" data-act="pause" aria-label="Pause">⏸ Pause</button><button class="btn sm" data-act="fs" aria-label="Plein écran">⤢ Plein écran</button></div>${pg?'<span class="pgr" id="pgr"></span>':''}</div></div><aside class="acinfo"><h3>Gains</h3><ul>${(g.rows||[]).map(r=>`<li><span>${r[0]}</span><b>${r[1]}</b></li>`).join('')}</ul>${sideHtml(id,'r')}<div id="sb" class="sbw">${g.cat==='casino'||id==='plko'?'':g.cat==='farming'?boardTable(id,' st','Top 5 · brevets'):scoreBoard(id)}</div></aside></div></section></div>`;
}
let arcEndAt=0;
const CATS_TH=[
 {n:'Nuit',ic:'🌙',bg:'#0b0d22',fr:'#14102e',x:'rgba(20,16,50,.55)',z:'#fff',body:'#2e2748',hi:'#463b6e',ear:'#ff9fb8',eye:'#ffe066',eye2:'#ffe9a8',nose:'#ff8fb0',acc:'',pal:['#f4da71','#ddf9b4','#97f797','#71f4c0','#b4ebf9','#97aaf7','#a571f4','#f9b4f9','#f797bd','#f48b71']},
 {n:'Tigré',ic:'🧡',bg:'#1d1208',fr:'#3a1f0c',x:'rgba(60,30,10,.65)',z:'#fff',body:'#e08a3c',hi:'#f2b26c',ear:'#ffd0b0',eye:'#58c060',eye2:'#fff1c0',nose:'#d0607a',acc:'stripe',pal:['#c95e5e','#d2af79','#cddb94','#74c95e','#79d29d','#94dbdb','#5e89c9','#8b79d2','#cd94db','#c95e9f']},
 {n:'Neige',ic:'❄️',bg:'#0c1a2e',fr:'#0a1730',x:'rgba(255,255,255,.7)',z:'#fff',body:'#f4f6ff',hi:'#ffffff',ear:'#ffc4d4',eye:'#4aa8ff',eye2:'#4a78c0',nose:'#ff9db4',acc:'scarf',pal:['#b0753b','#c2cc66','#6fc34b','#3bb05e','#66ccc2','#4b87c3','#463bb0','#ad66cc','#c34b9f','#b03b46']},
 {n:'Cosmos',ic:'🌌',bg:'#07041a',fr:'#2a1a5a',x:'rgba(255,255,255,.7)',z:'#fff',body:'#c8d4ff',hi:'#ffffff',ear:'#ff7ad0',eye:'#2fe0c0',eye2:'#2a4a90',nose:'#ff7ad0',acc:'star',pal:['#8c2121','#c68a2f','#8fa928','#368c21','#2fc66b','#28a9a9','#214c8c','#4d2fc6','#8f28a9','#8c2161']},
 {n:'Bonbon',ic:'🍬',bg:'#2a0f24',fr:'#5a1a48',x:'rgba(90,20,70,.6)',z:'#5a1a48',body:'#fff1d6',hi:'#ffffff',ear:'#ff8fb0',eye:'#6a3fa0',eye2:'#6a3fa0',nose:'#ff5a8a',acc:'bow',pal:['#ffb870','#f4ff8f','#86ff52','#70ff9b','#8ffff4','#52a8ff','#7e70ff','#dd8fff','#ff52cb','#ff707e']}];
function catsPicker(){const cur=Math.min(CATS_TH.length-1,state.ctTh||0);return `<div class="gskins" role="group" aria-label="Thème">${CATS_TH.map((t,i)=>`<button type="button" class="gskin" data-act="scat" data-s="${i}" aria-pressed="${i===cur}"><span class="gsp" style="font-size:24px;line-height:1.3">${t.ic}</span><small>${t.n}</small></button>`).join('')}</div>`}
function catsTuto(){const N=4,C=12,Z=[0,0,1,1,0,2,1,1,2,2,3,3,2,3,3,3],ZC=['#ffb3a7','#ffd88a','#c6e7a1','#92c8ff'],NE='#cfd3f5';
const cat=(x,y)=>{const cx=x*C+C/2,cy=y*C+C/2+.6,r=C*.38;return `<path d="M${cx-r*.95} ${cy-r*.1}L${cx-r*.8} ${cy-r*1.1}L${cx-r*.15} ${cy-r*.65}ZM${cx+r*.95} ${cy-r*.1}L${cx+r*.8} ${cy-r*1.1}L${cx+r*.15} ${cy-r*.65}Z" fill="#2e2748"/><ellipse cx="${cx}" cy="${cy+r*.12}" rx="${r}" ry="${r*.82}" fill="#2e2748"/><circle cx="${cx-r*.4}" cy="${cy}" r="${r*.2}" fill="#ffe066"/><circle cx="${cx+r*.4}" cy="${cy}" r="${r*.2}" fill="#ffe066"/>`};
const cross=(x,y)=>`<path d="M${x*C+3} ${y*C+3}L${x*C+C-3} ${y*C+C-3}M${x*C+C-3} ${y*C+3}L${x*C+3} ${y*C+C-3}" stroke="#14102e" stroke-width="1.4" stroke-linecap="round" opacity=".6"/>`;
const grid=f=>{let g='';for(let j=0;j<N;j++)for(let i=0;i<N;i++)g+=`<rect x="${i*C}" y="${j*C}" width="${C}" height="${C}" fill="${f(i,j)}" stroke="#14102e" stroke-opacity=".3" stroke-width=".5"/>`;return g};
const heart=x=>`<path d="M${x} 30C${x-9} 22 ${x-9} 14 ${x-4} 14C${x-1} 14 ${x} 17 ${x} 18C${x} 17 ${x+1} 14 ${x+4} 14C${x+9} 14 ${x+9} 22 ${x} 30Z" fill="#ff5a78"/>`;
const rowX=(r,c)=>[0,1,2,3].filter(i=>i!==c).map(i=>cross(i,r)).join(''),colX=(c,r)=>[0,1,2,3].filter(j=>j!==r).map(j=>cross(c,j)).join('');
const P=[['Une par ligne','#ff9f4a','Un seul chat par ligne',grid((i,j)=>j===1?'#ffe066':NE)+rowX(1,3)+cat(3,1)],
['Une par colonne','#58a8ff','Un seul par colonne',grid((i,j)=>i===2?'#ffe066':NE)+colX(2,3)+cat(2,3)],
['Une par zone','#8af09a','Un seul par couleur',grid((i,j)=>ZC[Z[j*N+i]])+[[2,2],[3,2],[1,3],[3,3]].map(([x,y])=>cross(x,y)).join('')+cat(2,3)],
['Pas de contact','#ff7aa8','Même en diagonale',grid((i,j)=>Math.abs(i-1)<=1&&Math.abs(j-1)<=1&&!(i===1&&j===1)?'#ff9aa8':NE)+cat(1,1)],
['Clics','#ffe066','1er clic : croix, 2e : chat',grid(()=>NE)+cross(0,1)+cat(2,1)+`<path d="M${C+2} ${C+C/2}L${2*C-2} ${C+C/2}M${2*C-5} ${C+C/2-3}L${2*C-2} ${C+C/2}L${2*C-5} ${C+C/2+3}" stroke="#14102e" stroke-width="1.2" fill="none" opacity=".6"/>`],
['Vies','#ff6b6b','3 vies : −1 par erreur',`<rect width="${N*C}" height="${N*C}" fill="#14102e"/>`+heart(10)+heart(24)+heart(38)]];
const card=([n,col,txt,g])=>`<div class="tcard"><svg width="${N*C}" height="${N*C}" viewBox="0 0 ${N*C} ${N*C}" aria-hidden="true">${g}</svg><b style="color:${col}">${n}</b><small>${txt}</small></div>`;
return `<details class="testbox tuto"><summary>Tuto : les règles</summary><div class="tgrid">${P.map(card).join('')}<p class="tnote">Clic droit : enlever une croix ou un chat. Moyen tous les 5 niveaux, difficile tous les 10, extrême tous les 50.</p></div></details>`}
const CATS_T=[['Facile',5,10],['Moyen',7,15],['Difficile',9,20],['Extrême',10,30]];
function catsT(n){return n%50===0?3:n%10===0?2:n%5===0?1:0}
const LK_T=[['Facile',5,5,10],['Moyen',7,7,15],['Difficile',9,9,20],['Extrême',10,10,30]];
function linkLabel(){const n=Math.max(1,state.linkLvl||1),t=LK_T[catsT(n)];return 'Niveau '+n+' · '+t[0]+' ('+t[1]+'×'+t[1]+')'}
function uiRR(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
function uiBtns(c){const L=[];return{clear(){L.length=0},add(x,y,w,h,label,o,fn){o=o||{};uiRR(c,x,y,w,h,o.r==null?6:o.r);c.fillStyle=o.bg||'#1a1f55';c.fill();c.lineWidth=o.bw||1.5;c.strokeStyle=o.bd||'#4a54b0';c.stroke();c.fillStyle=o.fg||'#e8ecff';const f=o.f||12;c.font=(o.nb?'':'bold ')+f+'px monospace';c.textAlign=o.al||'center';c.fillText(label,o.al==='left'?x+7:x+w/2,y+h/2+f*.36);c.textAlign='left';if(fn)L.push({x,y,w,h,fn})},hit(px,py){for(let i=L.length-1;i>=0;i--){const b=L[i];if(px>=b.x&&px<=b.x+b.w&&py>=b.y&&py<=b.y+b.h){b.fn();return true}}return false}}}
function uiWrap(c,t,x,y,mw,lh){const w=t.split(' ');let l='';const out=[];w.forEach(wd=>{const t2=l?l+' '+wd:wd;if(c.measureText(t2).width>mw&&l){out.push(l);l=wd}else l=t2});if(l)out.push(l);out.forEach((s,i)=>c.fillText(s,x,y+i*lh));return out.length}
const STP_L=['Facile','Difficile'];
const STP_TH=[{n:'Nuit',dk:5,ic:'🌙',bg:'#0b0d22',pn:'#161a44',bd:'#4a54b0',tx:'#e8ecff',mu:'#8f96c8',ac:'#9ad4ff',gd:'#ffe066',ok:'#4be07a',wr:'#ffd24a',bad:'#ff8a9a',dg:'#e8ecff',f:'monospace'},
 {n:'Néon',dk:0,ic:'⚡',bg:'#07020f',pn:'#1a0630',bd:'#ff2bd6',tx:'#f4e6ff',mu:'#b07acc',ac:'#2bf3ff',gd:'#ffee33',ok:'#2bffa0',wr:'#ffee33',bad:'#ff4d6d',dg:'#2bf3ff',f:'monospace'},
 {n:'Écran vert',dk:4,ic:'🟩',bg:'#06140a',pn:'#0c2412',bd:'#2f9e4f',tx:'#b8ffc8',mu:'#4f9a62',ac:'#7dff9a',gd:'#d8ff5a',ok:'#7dff9a',wr:'#d8ff5a',bad:'#ff8a6a',dg:'#7dff9a',f:'monospace'},
 {n:'Noël',dk:1,ic:'🎄',bg:'#0a1f14',pn:'#12301f',bd:'#d42b3a',tx:'#fff4f0',mu:'#8fc4a0',ac:'#ffd86b',gd:'#ffe27a',ok:'#5fe08a',wr:'#ffd86b',bad:'#ff6b78',dg:'#fff4f0',f:'monospace'},
 {n:'Halloween',dk:2,ic:'🎃',bg:'#120a05',pn:'#26130a',bd:'#ff7a1a',tx:'#ffe9d2',mu:'#b78a62',ac:'#ff9a3c',gd:'#ffb84a',ok:'#9be04b',wr:'#ffb84a',bad:'#ff5a4a',dg:'#ff9a3c',f:'monospace'},
 {n:'Pâques',dk:3,ic:'🐣',bg:'#1a1830',pn:'#2a2750',bd:'#ffb3e6',tx:'#fff8e0',mu:'#b4a8e0',ac:'#a8f0c8',gd:'#fff08a',ok:'#8af0b4',wr:'#fff08a',bad:'#ff9ac0',dg:'#fff8e0',f:'monospace'},
 {n:'Océan',dk:4,ic:'🌊',bg:'#04161f',pn:'#08303f',bd:'#1fb5c9',tx:'#e2fbff',mu:'#6aa8b8',ac:'#6ff0ff',gd:'#ffe58a',ok:'#5ff0c0',wr:'#ffe58a',bad:'#ff8a8a',dg:'#6ff0ff',f:'monospace'},
 {n:'Bonbon',dk:0,ic:'🍭',bg:'#240c1e',pn:'#3c1634',bd:'#ff7ac8',tx:'#fff0fa',mu:'#d08ab8',ac:'#8af0ff',gd:'#ffe66b',ok:'#7affb0',wr:'#ffe66b',bad:'#ff5a8a',dg:'#fff0fa',f:'monospace'}];
function stpTh(){return STP_TH[Math.min(STP_TH.length-1,state.stTh||0)]}
const DM_TH=[{f:'#e8ecff',p:'#14183f',b:'#4a54b0',l:'#8f96c8',ps:0},{f:'#1a0630',p:'#2bf3ff',b:'#ff2bd6',l:'#ff2bd6',ps:1},{f:'#0c2412',p:'#7dff9a',b:'#2f9e4f',l:'#2f9e4f',ps:1},{f:'#fff4f0',p:'#d42b3a',b:'#2f8f45',l:'#2f8f45',ps:2},{f:'#ff9a3c',p:'#1a0f05',b:'#5a2a00',l:'#5a2a00',ps:0},{f:'#fff8e0',p:'#e060a8',b:'#ffb3e6',l:'#d8a8e8',ps:3},{f:'#e2fbff',p:'#06506a',b:'#1fb5c9',l:'#6ac8d8',ps:3},{f:'#fff0fa',p:'#ff4aa0',b:'#ff7ac8',l:'#ffa8d8',ps:3}];
function dmTh(){return Math.min(STP_TH.length-1,state.dmTh||0)}
function enTh(){return STP_TH[Math.min(STP_TH.length-1,state.enTh||0)]}
function seqTh(){return STP_TH[Math.min(STP_TH.length-1,state.sqTh||0)]}
function stpThPicker(key,act){key=key||'stTh';act=act||'stth';const cur=Math.min(STP_TH.length-1,state[key]||0);return `<div class="gskins" role="group" aria-label="Thème" style="gap:4px;grid-template-columns:repeat(4,1fr);width:100%">${STP_TH.map((t,i)=>`<button type="button" class="gskin" data-act="${act}" data-s="${i}" aria-pressed="${i===cur}" style="padding:2px 2px;min-width:0"><span class="gsp" style="font-size:17px;line-height:1.2">${t.ic}</span><small style="font-size:9px">${t.n}</small></button>`).join('')}</div>`}
function stpPicker(){const cur=state.stpLvl||0;return `<div class="gskins" role="group" aria-label="Difficulté" style="gap:6px">${STP_L.map((t,i)=>`<button type="button" class="gskin" data-act="stplv" data-s="${i}" aria-pressed="${i===cur}" style="padding:3px 14px"><span class="gsp" style="font-size:17px;line-height:1.2">${i?'👁‍🗨':'👁'}</span><small>${t}</small></button>`).join('')}</div><span class="mut small stpd">${(state.stpLvl||0)?'Le compteur disparaît petit à petit, avant le temps demandé':'Tu vois le compteur tourner'}</span>${stpThPicker()}`}
const RIDDLES=[
['Plus on en prend, plus on en laisse derrière soi. Que sont-ils ?',['Des pas','Des miettes','Des ombres','Des mots']],
['Je suis plein de trous, pourtant je retiens l’eau. Que suis-je ?',['Une éponge','Une passoire','Un filet','Un arrosoir']],
['Qu’est-ce qui monte et descend sans jamais bouger ?',['Un escalier','Une balançoire','Un ascenseur','Un yo-yo']],
['Je parle sans bouche et j’entends sans oreilles. Que suis-je ?',['Un écho','Un fantôme','Un miroir','Un livre']],
['Qu’est-ce qui a des dents mais ne mord jamais ?',['Un peigne','Une pierre','Un nuage','Un crayon']],
['Qu’est-ce qui est à toi mais que les autres utilisent plus que toi ?',['Ton prénom','Ton vélo','Ton lit','Ton téléphone']],
['Plus il y en a, moins on voit. Qu’est-ce que c’est ?',['L’obscurité','La lumière','Les lunettes','Le soleil']],
['Je mouille en séchant. Que suis-je ?',['Une serviette','Une éponge','La pluie','Un parapluie']],
['Qu’est-ce qui passe à travers les vitres sans les casser ?',['La lumière','L’eau','Un oiseau','Une pierre']],
['Je suis toujours devant toi, mais tu ne peux jamais me voir. Que suis-je ?',['L’avenir','Un mur','Une porte','Le ciel']],
['Quel mois de l’année a 28 jours ?',['Tous','Février','Aucun','Janvier']],
['Si tu me nommes, je disparais. Que suis-je ?',['Le silence','Un secret','Un fantôme','Un rêve']],
['Qu’est-ce qui court sans jamais avoir de jambes ?',['Un ruisseau','Un arbre','Une pierre','Un mur']],
['Qu’est-ce qui a un cou mais pas de tête ?',['Une bouteille','Un cygne','Une girafe','Un lion']],
['Je suis léger comme une plume, mais même le plus fort ne peut me tenir longtemps. Que suis-je ?',['Le souffle','Une plume','Une bulle','Un nuage']],
['J’ai des villes sans maisons, des forêts sans arbres, de l’eau sans poissons. Que suis-je ?',['Une carte','Une île','Un désert','Un zoo']],
['Plus je suis chaud, plus je suis frais. Que suis-je ?',['Le pain','La glace','Le café','La soupe']],
['Qu’est-ce qui est noir quand il est propre et blanc quand il est sale ?',['Un tableau noir','Une chemise','Un chat','Du charbon']],
['Je vole sans ailes et je pleure sans yeux. Que suis-je ?',['Un nuage','Un avion','Un oiseau','Un fantôme']],
['Combien d’animaux de chaque espèce Moïse a-t-il emmenés dans l’arche ?',['Aucun, c’était Noé','Deux','Sept','Un']],
['Quel animal marche à quatre pattes le matin, deux à midi et trois le soir ?',['L’homme','Le chien','L’oiseau','Le chat']],
['Qu’est-ce qui a des aiguilles mais ne pique pas ?',['Une horloge','Un cactus','Un hérisson','Un oursin']],
['Qu’est-ce qui a un lit mais ne dort jamais ?',['Une rivière','Une montagne','Un nuage','Un arbre']],
['Qu’est-ce qui a des touches mais n’ouvre aucune porte ?',['Un piano','Un coffre','Un cadenas','Une porte']],
['Qu’est-ce qui s’allonge quand le soleil se couche ?',['Ton ombre','Le temps','La route','La rue']],
['Il a un chapeau mais pas de tête, un pied mais pas de souliers. Que suis-je ?',['Un champignon','Un mur','Une fleur','Un nuage']],
['Qu’est-ce qui peut remplir une pièce sans prendre de place ?',['La lumière','Un meuble','Un tapis','Une table']],
['Qu’est-ce qui est plus grand que toi, mais ne pèse rien ?',['Ton ombre','Un ballon','Un immeuble','Une montagne']],
['On peut me tenir sans me toucher. Que suis-je ?',['Une promesse','Un verre','Un ballon','Un ruban']],
['Plus on le partage, plus il grandit. Qu’est-ce que c’est ?',['Le bonheur','Un gâteau','L’argent','Un pain']],
['Je tombe sans jamais me faire mal. Que suis-je ?',['La nuit','Un enfant','Un acrobate','Un cavalier']],
['Je suis un nombre. Si on me double, j’égale 8. Si on me coupe en deux, je vaux 2. Qui suis-je ?',['4','2','8','6']],
['Trois chats attrapent trois souris en trois minutes. Combien de chats attrapent cent souris en cent minutes ?',['Trois','Cent','Un','Trente-trois']],
['Un fermier a 17 moutons. Tous sauf 9 s’enfuient. Combien lui en reste-t-il ?',['9','8','17','0']],
['Qu’est-ce qui pèse le plus lourd : un kilo de plumes ou un kilo de plomb ?',['Pareil','Le plomb','Les plumes','Ça dépend']],
['Le père de Marie a cinq filles : Lala, Lele, Lili, Lolo et… ?',['Marie','Lulu','Lola','Léa']],
['Un coq pond un œuf sur le toit d’une grange. De quel côté tombe-t-il ?',['Un coq ne pond pas','À gauche','À droite','Devant']],
['Combien font 10 + 10 ÷ 2 ?',['15','10','20','5']],
['Quel est le comble pour un électricien ?',['De ne pas être au courant','D’avoir des ampoules','De manquer de jus','D’être mis à la terre']],
['Quel est le comble pour un jardinier ?',['De raconter des salades','D’avoir la main verte','De couper les cheveux en quatre','De planter un clou']],
['Je commence la nuit et je finis le matin, mais je ne suis ni l’un ni l’autre. Que suis-je ?',['La lettre N','Un réveil','Un rêve','L’aube']],
['Combien de fois peut-on soustraire 5 de 25 ?',['Une seule fois','Cinq fois','Vingt fois','Aucune']],
['Un train électrique roule vers le nord. Dans quelle direction va la fumée ?',['Il n’y a pas de fumée','Vers le nord','Vers le sud','Vers l’est']],
['Quel mot s’écrit mal dans tous les dictionnaires ?',['Mal','Dictionnaire','Faute','Erreur']],
['Je suis grand quand je suis jeune et petit quand je suis vieux. Que suis-je ?',['Une bougie','Un arbre','Un enfant','Une rivière']],
['Je vis quand on me nourrit et je meurs quand on me donne à boire. Que suis-je ?',['Le feu','Une plante','Un poisson','Un chat']],
['Qu’est-ce qui a quatre pattes mais ne marche pas ?',['Une table','Un chien','Un lézard','Un bébé']],
['Qu’est-ce qui a un œil mais ne voit rien ?',['Une aiguille','Un caillou','Un livre','Une règle']],
['Si trois pommes sont sur la table et que tu en prends deux, combien en as-tu ?',['Deux','Une','Trois','Cinq']],
['Combien de mois de l’année ont exactement 30 jours ?',['Quatre','Six','Douze','Un']],
['Quelle est la moitié de la moitié de 40 ?',['10','20','5','15']],
['Quel est le plus grand nombre que tu peux écrire avec deux chiffres ?',['99','100','98','90']],
['Un escargot grimpe 3 m le jour et glisse de 2 m la nuit sur un mur de 5 m. En combien de jours atteint-il le sommet ?',['3 jours','5 jours','2 jours','4 jours']],
['Qu’est-ce qui devient plus petit quand on le remplit ?',['Un trou','Un verre','Un sac','Une piscine']],
['Qu’est-ce qui voyage dans le monde entier mais reste dans son coin ?',['Un timbre','Un avion','Une valise','Une carte']],
['Je commence par un E, je finis par un E et je ne contiens qu’une lettre. Que suis-je ?',['Une enveloppe','Une école','Une éponge','Une étoile']]
];
function catsLabel(){const n=Math.max(1,state.catsLvl||1),t=CATS_T[catsT(n)];return 'Niveau '+n+' · '+t[0]+' ('+t[1]+'×'+t[1]+')'}
function arcEnd(id,gain,score,msg){
  gain=Math.floor(gain);if(gain<0&&!['cword','arrow','sudoku','cryp','mahj','soli','cats'].includes(id))gain=0;
  if(gain){const before=state.coins;state.coins=Math.max(0,state.coins+gain);if(gain<0)gain=state.coins-before;save(true);updateHud()}
  const rk=addScore(id,score),sbe=document.getElementById('sb');if(sbe)sbe.innerHTML=scoreBoard(id);
  const ov=document.getElementById('acov');
  if((id==='cats'||id==='link')&&ov){const won=score>0;ov.hidden=false;ov.innerHTML=`<b>${msg}</b><span>Score ${score}</span>${rk===0?'<span class="gold">★ Nouveau record !</span>':''}<span class="gold">${gain>0?`+${gain} pièces`:gain<0?`${gain} pièces (déduites de ta banque)`:'Aucune pièce gagnée'}</span><span class="mut small">${id==='link'?linkLabel():catsLabel()}</span>${won?'<button class="btn pri" data-act="arcstart">Continuer</button><button class="btn" data-act="quit">Quitter</button>':'<button class="btn pri" data-act="arcstart">Rejouer</button><button class="btn" data-act="quit">Quitter</button>'}`;arcEndAt=performance.now();arcRun=null;return}
  if(ov&&(id==='stp'||id==='seq'||id==='dom'||id==='riddle')){ov.hidden=false;ov.innerHTML=`<b>${msg}</b><span>Score ${score}</span>${rk===0?'<span class="gold">★ Nouveau record !</span>':''}<span class="gold">${gain>0?`+${gain} pièces`:gain<0?`${gain} pièces (déduites de ta banque)`:'Aucune pièce gagnée'}</span><button class="btn pri" data-act="arcstart">Rejouer</button><button class="btn" data-act="quit">Quitter</button>`;arcEndAt=performance.now();arcRun=null;return}
  if(ov){ov.hidden=false;ov.innerHTML=`<b>${msg}</b><span>Score ${score}</span>${rk===0?'<span class="gold">★ Nouveau record !</span>':''}<span class="gold">${gain>0?`+${gain} pièces`:gain<0?`${gain} pièces (déduites de ta banque)`:'Aucune pièce gagnée'}</span>${id==='inv'?shipPicker()+testPicker():(id==='pong'||id==='brick')?'<span class="mut small">Couleur de la barre</span>'+pongPicker(id):id==='glide'?'<span class="mut small">Sélection du personnage</span>'+glidePicker():id==='rocks'?'<span class="mut small">Sélection du personnage</span>'+rocksPicker():id==='cross'?'<span class="mut small">Sélection du personnage</span>'+crossPicker():(id==='c4'||id==='ttt')?'<span class="mut small">Choisis ton équipe</span>'+teamPicker(id):id==='maze'?'<span class="mut small">Couleur du personnage</span>'+mazePicker():id==='run'?'<span class="mut small">Sélection du personnage</span>'+runPicker():id==='sok'?'<span class="mut small">Sélection du personnage</span>'+sokPicker():id==='bomb'?'<span class="mut small">Couleur du personnage</span>'+bombPicker():id==='def'?'<span class="mut small">Sélection du lance-missiles</span>'+defPicker():id==='pin'?'<span class="mut small">Choisis ta map</span>'+pinPicker():id==='chef'?'<span class="mut small">Choisis ton plat</span>'+chefPicker():id==='riff'?'<span class="mut small">Difficulté</span>'+riffPicker():id==='plko'?plPicker():id==='bj'?'<span class="mut small">Choisis ton thème</span>'+slotPicker('bjTh'):id==='hilo'?'<span class="mut small">Choisis ton thème</span>'+slotPicker('hlTh'):id==='vpok'?'<span class="mut small">Choisis ton thème</span>'+slotPicker('vpTh')+pokerTuto():id==='keno'?'<span class="mut small">Choisis ton thème</span>'+slotPicker('knTh'):id==='grat'?'<span class="mut small">Choisis ton thème</span>'+slotPicker('grTh'):id==='dice'?'<span class="mut small">Choisis ton thème</span>'+slotPicker('dcTh'):id==='horse'?'<span class="mut small">Choisis ton thème</span>'+slotPicker('hrTh'):id==='coin'?'<span class="mut small">Choisis ton thème</span>'+slotPicker('cnTh'):id==='crash'?'<span class="mut small">Choisis ta fusée</span>'+crPicker():id==='bingo'?'<span class="mut small">Choisis ton thème</span>'+slotPicker('bgTh'):id==='wheel'?'<span class="mut small">Choisis ton thème</span>'+slotPicker('whTh'):id==='pusher'?'<span class="mut small">Choisis ton thème</span>'+slotPicker('puTh'):id==='claw'?'<span class="mut small">Choisis ton thème</span>'+slotPicker('clTh'):id==='slots'?'<span class="mut small">Choisis ton thème</span>'+slotPicker():id==='roul'?'<span class="mut small">Choisis ton thème</span>'+slotPicker('rlTh'):id==='wordle'?'<span class="mut small">Mode de jeu</span>'+wordleMenu():id==='fact'?stpThPicker('fcTh','fcth'):id==='farm'?stpThPicker('fmTh','fmth'):id==='dig'?stpThPicker('dgTh','dgth'):id==='riddle'?stpThPicker('enTh','enth'):id==='dom'?stpThPicker('dmTh','dmth'):id==='seq'?stpThPicker('sqTh','sqth'):id==='stp'?stpPicker():id==='link'?'<span class="mut small">'+linkLabel()+'</span><span class="mut small">Glisse d’un point à l’autre, remplis toute la grille</span>':id==='cats'?'<span class="mut small">'+catsLabel()+'</span><span class="mut small">Choisis ton thème</span>'+catsPicker()+catsTuto():(id==='sudoku'||id==='lock'||id==='checkers'||id==='chess'||id==='slide'||id==='lights'||id==='mahj'||id==='soli'||id==='war')?'<span class="mut small">Niveau</span>'+lvlPicker()+(id==='chess'?chessTuto():id==='checkers'?checkersTuto():(id==='soli'||id==='war')?'':''):(id==='cword'||id==='arrow'||id==='wsearch'||id==='cryp')?'<span class="mut small">Taille de la grille</span>'+wsizePicker():id==='garden'?'<span class="mut small">Choisis ton décor</span>'+gardenPicker()+'<details class="testbox"><summary>Mode test</summary><div class="tbtn"><button class="btn sm" data-act="gardentest">Toutes les plantes et tous les revenants</button></div></details>':''}${gthPick(id)}<button class="btn pri" data-act="arcstart">Rejouer</button><span class="mut small">ou appuie sur Espace</span>`;arcEndAt=performance.now();drawShipPreviews()}
  arcRun=null;
}
const SPR={
  a:[['..####..','.######.','##.##.##','########','.#.##.#.','#......#','.#....#.','#.#..#.#'],['..####..','.######.','##.##.##','########','..#..#..','.#.##.#.','#.#..#.#','.#....#.']],
  b:[['#..##..#','.######.','########','##.##.##','########','.#....#.','#.#..#.#','.#.##.#.'],['#..##..#','.######.','########','##.##.##','########','..#..#..','.#.##.#.','#......#']],
  c:[['...##...','..####..','.######.','##.##.##','########','..#..#..','.#.##.#.','#.#..#.#'],['...##...','..####..','.######.','##.##.##','########','.#.##.#.','#.#..#.#','.#....#.']]
};
function drawSpr(c,spr,x,y,px,col){c.fillStyle=col;spr.forEach((row,j)=>{for(let i=0;i<row.length;i++)if(row[i]==='#')c.fillRect(Math.round(x+i*px),Math.round(y+j*px),px,px)})}
const SFX=(()=>{
  let cardAud=null,cardAudOK=null,ctx=null,master=null,amb=null,mus=null,tw=0,seq=0,mode='calm',level=.4,muted=false,mlevel=.4,mmuted=false,mbus=null,nextT=0,step=0,deathT=0;
  try{const v=localStorage.getItem('kartopia.vol');if(v!==null&&!isNaN(+v))level=Math.max(0,Math.min(1,+v))}catch(e){}
  try{muted=localStorage.getItem('kartopia.muted')==='1'}catch(e){}
  mlevel=level;mmuted=muted;try{const v=localStorage.getItem('kartopia.mvol');if(v!==null&&!isNaN(+v))mlevel=Math.max(0,Math.min(1,+v));const m=localStorage.getItem('kartopia.mmuted');if(m!==null)mmuted=m==='1'}catch(e){}
  const VOL=.8,AMB=.045,vol=()=>muted?0:VOL*level;
  const mvol=()=>mmuted?0:VOL*mlevel,setMbus=()=>{try{const t=ctx.currentTime;mbus.gain.cancelScheduledValues(t);mbus.gain.setTargetAtTime(mvol(),t,.03)}catch(e){}};
  const setMaster=()=>{try{const t=ctx.currentTime;master.gain.cancelScheduledValues(t);master.gain.setTargetAtTime(vol(),t,.03)}catch(e){}};
  const PAT={
    snake:{solo:1,chip:1,vol:.5,bpm:136,bass:[110,0,110,0,164.8,0,110,0,130.8,0,130.8,0,196,0,164.8,0],arp:[440,523.3,659.3,523.3,440,523.3,659.3,880,392,493.9,587.3,493.9,392,493.9,587.3,784],kick:[]},
    brick:{solo:1,chip:1,vol:.5,bpm:124,bass:[98,0,98,0,130.8,0,130.8,0,110,0,110,0,146.8,0,146.8,0],arp:[392,0,523.3,0,659.3,523.3,392,0,440,0,587.3,0,698.5,587.3,440,0],kick:[]},
    brickbig:{solo:1,chip:1,vol:.5,bpm:152,bass:[82.4,82.4,0,82.4,98,0,98,98,87.3,87.3,0,87.3,110,0,123.5,0],arp:[329.6,0,392,329.6,493.9,0,392,0,349.2,0,440,349.2,523.3,0,440,659.3],kick:[]},
    pong:{solo:1,chip:1,vol:.5,bpm:128,bass:[73.4,0,0,73.4,0,73.4,0,0,87.3,0,0,87.3,0,98,0,0],arp:[293.7,0,440,0,349.2,0,440,587.3,261.6,0,392,0,329.6,0,392,523.3],kick:[]},
    glide:{solo:1,chip:1,vol:.5,bpm:112,bass:[130.8,0,0,130.8,0,0,196,0,110,0,0,110,0,0,174.6,0],arp:[523.3,0,659.3,0,784,0,659.3,0,440,0,523.3,0,659.3,0,523.3,0],kick:[]},
    blocks:{solo:1,chip:1,vol:.5,bpm:138,bass:[55,55,0,55,73.4,0,73.4,0,65.4,65.4,0,65.4,82.4,0,73.4,0],arp:[440,0,523.3,659.3,0,523.3,880,0,784,0,659.3,523.3,0,587.3,659.3,0],kick:[]},
    cross:{solo:1,chip:1,vol:.5,bpm:148,bass:[98,98,0,98,110,110,0,110,130.8,130.8,0,130.8,146.8,146.8,0,146.8],arp:[392,0,493.9,587.3,440,0,554.4,659.3,523.3,0,659.3,784,587.3,740,587.3,493.9],kick:[]},
    maze:{solo:1,chip:1,vol:.5,bpm:140,bass:[82.4,82.4,0,82.4,0,98,0,98,87.3,87.3,0,87.3,0,73.4,0,73.4],arp:[659.3,0,622.3,659.3,0,494,0,523.3,587.3,0,523.3,587.3,0,440,0,415.3],kick:[]},
    memo:{solo:1,chip:1,vol:.22,bpm:76,bass:[55,0,0,0,0,0,0,0,65.4,0,0,0,0,0,0,0],arp:[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],kick:[]},
    mine:{solo:1,chip:1,vol:.3,bpm:96,bass:[55,0,0,55,0,0,65.4,0,55,0,0,55,0,73.4,0,0],arp:[0,0,329.6,0,0,0,392,0,0,0,293.7,0,0,0,246.9,0],kick:[]},
    c4:{solo:1,chip:1,vol:.35,bpm:104,bass:[98,0,98,0,123.5,0,123.5,0,110,0,110,0,130.8,0,146.8,0],arp:[392,0,493.9,0,587.3,0,493.9,0,440,0,523.3,0,587.3,0,659.3,0],kick:[]},
    ttt:{solo:1,chip:1,vol:.35,bpm:116,bass:[130.8,0,196,0,130.8,0,196,0,146.8,0,220,0,146.8,0,196,0],arp:[523.3,0,659.3,0,784,0,659.3,0,587.3,0,740,0,880,0,740,0],kick:[]},
    hang:{solo:1,chip:1,vol:.3,bpm:88,bass:[73.4,0,0,73.4,0,0,87.3,0,0,87.3,0,0,65.4,0,0,0],arp:[293.7,0,349.2,0,440,0,349.2,0,311.1,0,370,0,466.2,0,370,0],kick:[]},
    plko:{solo:1,chip:1,vol:.2,bpm:124,bass:[82.4,0,82.4,0,98,0,98,0,110,0,110,0,98,0,82.4,0],arp:[659.3,0,784,0,880,0,784,0,659.3,0,587.3,0,659.3,0,0,0],kick:[]},
    horse:{solo:1,chip:1,vol:.2,bpm:140,bass:[65.4,0,98,65.4,0,98,73.4,0,110,73.4,0,110,65.4,0,98,0],arp:[523.3,0,659.3,784,0,659.3,587.3,0,698.5,880,0,698.5,659.3,0,784,0],kick:[]},
    coin:{solo:1,chip:1,vol:.2,bpm:100,bass:[73.4,0,0,0,110,0,0,0,87.3,0,0,0,110,0,0,0],arp:[587.3,0,0,698.5,0,0,880,0,0,698.5,0,0,587.3,0,0,0],kick:[]},
    crash:{solo:1,chip:1,vol:.2,bpm:132,bass:[65.4,0,65.4,0,73.4,0,73.4,0,82.4,0,82.4,0,98,0,98,0],arp:[523.3,0,659.3,0,784,0,659.3,0,880,0,784,0,1046.5,0,880,0],kick:[]},
    bingo:{solo:1,chip:1,vol:.2,bpm:112,bass:[98,0,0,98,0,0,110,0,0,110,0,0,123.5,0,0,0],arp:[659.3,0,784,0,659.3,0,880,0,784,0,659.3,0,587.3,0,0,0],kick:[]},
    wheel:{solo:1,chip:1,vol:.2,bpm:120,bass:[110,0,110,0,138.6,0,138.6,0,164.8,0,164.8,0,146.8,0,146.8,0],arp:[440,0,554.4,0,659.3,0,554.4,0,880,0,659.3,0,554.4,0,440,0],kick:[]},
    pusher:{solo:1,chip:1,vol:.2,bpm:128,bass:[130.8,0,130.8,164.8,0,164.8,196,0,196,164.8,0,164.8,146.8,0,146.8,0],arp:[523.3,659.3,784,659.3,880,784,659.3,523.3,784,880,1046.5,880,784,659.3,587.3,0],kick:[]},
    claw:{solo:1,chip:1,vol:.2,bpm:116,bass:[98,0,0,123.5,0,0,110,0,0,146.8,0,0,98,0,123.5,0],arp:[784,0,880,0,988,0,1046.5,0,988,0,880,0,784,0,659.3,0],kick:[]},
    riff:{solo:1,chip:1,vol:.3,bpm:120,bass:[110,0,110,110,0,110,0,146.8,130.8,0,130.8,130.8,0,130.8,0,164.8],arp:[0,440,0,523.3,0,659.3,0,523.3,0,392,0,493.9,0,587.3,0,493.9],kick:[]},
    mole:{solo:1,chip:1,vol:.34,bpm:132,bass:[110,0,110,0,146.8,0,110,0,130.8,0,130.8,0,164.8,0,130.8,0],arp:[0,659.3,0,784,0,659.3,0,523.3,0,587.3,0,698.5,0,587.3,0,494],kick:[]},
    run:{solo:1,chip:1,vol:.36,bpm:150,bass:[82.4,82.4,0,82.4,98,98,0,98,110,110,0,110,98,98,0,123.5],arp:[659.3,0,784,0,659.3,0,880,0,784,0,659.3,0,587.3,0,659.3,784],kick:[]},
    shoot:{solo:1,chip:1,vol:.34,bpm:126,bass:[98,0,98,0,130.8,0,130.8,0,110,0,110,0,146.8,0,146.8,0],arp:[392,0,523.3,0,659.3,0,523.3,0,440,0,587.3,0,698.5,0,587.3,0],kick:[]},
    sok:{solo:1,chip:1,vol:.3,bpm:100,bass:[65.4,0,0,65.4,73.4,0,0,73.4,82.4,0,0,82.4,73.4,0,65.4,0],arp:[0,0,261.6,0,0,0,329.6,0,0,0,293.7,0,0,0,246.9,0],kick:[]},
    bomb:{solo:1,chip:1,vol:.34,bpm:140,bass:[110,110,0,110,0,110,130.8,0,98,98,0,98,0,98,123.5,0],arp:[0,523.3,0,659.3,0,523.3,0,784,0,466.2,0,587.3,0,466.2,0,698.5],kick:[]},
    def:{solo:1,chip:1,vol:.32,bpm:132,bass:[110,0,110,0,98,0,98,0,87.3,0,87.3,0,98,0,98,0],arp:[0,440,0,523.3,0,440,0,392,0,349.2,0,392,0,440,0,659.3],kick:[]},
    pin:{solo:1,chip:1,vol:.3,bpm:150,bass:[98,0,147,0,98,0,147,0,110,0,165,0,110,0,165,0],arp:[0,587.3,0,784,0,587.3,0,988,0,659.3,0,880,0,659.3,0,1046.5],kick:[]},
    pipe:{solo:1,chip:1,vol:.3,bpm:112,bass:[110,0,110,0,98,0,98,0,87.3,0,87.3,0,98,0,110,0],arp:[440,0,523.3,0,587.3,0,523.3,0,392,0,466.2,0,523.3,0,466.2,0],kick:[]},
    chef:{solo:1,chip:1,vol:.32,bpm:132,bass:[98,98,0,123.5,0,123.5,0,98,110,110,0,138.6,0,138.6,0,110],arp:[392,0,494,587,0,494,0,392,440,0,554,659,0,554,0,440],kick:[]},
    navy:{solo:1,chip:1,vol:.3,bpm:90,bass:[87.3,0,0,87.3,0,0,98,0,0,98,0,0,82.4,0,0,0],arp:[349,0,0,0,415,0,0,0,392,0,0,0,330,0,0,0],kick:[]},
    sudoku:{solo:1,chip:1,vol:.28,bpm:96,bass:[65.4,0,0,65.4,0,0,82.4,0,0,82.4,0,0,73.4,0,0,0],arp:[261.6,0,329.6,0,392,0,329.6,0,293.7,0,349.2,0,440,0,349.2,0],kick:[]},
    lock:{solo:1,chip:1,vol:.28,bpm:104,bass:[55,0,0,55,0,0,65.4,0,0,65.4,0,0,61.7,0,0,0],arp:[220,0,261.6,0,329.6,0,261.6,0,246.9,0,293.7,0,370,0,293.7,0],kick:[]},
    checkers:{solo:1,chip:1,vol:.28,bpm:92,bass:[73.4,0,0,73.4,0,0,98,0,0,98,0,0,87.3,0,0,0],arp:[293.7,0,370,0,440,0,370,0,329.6,0,392,0,493.9,0,392,0],kick:[]},
    slide:{solo:1,chip:1,vol:.26,bpm:100,bass:[73.4,0,0,73.4,0,0,98,0,0,98,0,0,82.4,0,0,0],arp:[293.7,0,349.2,0,440,0,349.2,0,392,0,466,0,587,0,466,0],kick:[]},
    lights:{solo:1,chip:1,vol:.26,bpm:92,bass:[55,0,0,0,65.4,0,0,0,73.4,0,0,0,65.4,0,0,0],arp:[440,0,0,523,0,0,659,0,0,523,0,0,587,0,0,0],kick:[]},
    link:{solo:1,chip:1,vol:.26,bpm:104,bass:[98,0,0,98,110,0,0,110,123.5,0,0,123.5,110,0,98,0],arp:[392,0,494,0,587,0,494,0,440,0,523,0,659,0,523,0],kick:[]},
    seq:{solo:1,chip:1,vol:.22,bpm:96,bass:[110,0,0,0,130.8,0,0,0,98,0,0,0,110,0,0,0],arp:[440,0,523.3,0,659.3,0,523.3,0,493.9,0,587.3,0,740,0,587.3,0],kick:[]},
    dom:{solo:1,chip:1,vol:.24,bpm:100,bass:[65.4,0,65.4,0,98,0,98,0,73.4,0,73.4,0,110,0,110,0],arp:[261.6,0,329.6,0,392,0,329.6,0,293.7,0,349.2,0,440,0,349.2,0],kick:[]},
    riddle:{solo:1,chip:1,vol:.22,bpm:76,bass:[87.3,0,0,0,110,0,0,0,98,0,0,0,82.4,0,0,0],arp:[349.2,0,440,0,523.3,0,440,0,392,0,493.9,0,587.3,0,493.9,0],kick:[]},
    farm:{solo:1,chip:1,vol:.2,bpm:100,bass:[110,0,0,0,146.8,0,0,0,130.8,0,0,0,98,0,0,0],arp:[440,0,587,0,659,0,587,0,523,0,659,0,784,0,659,0],kick:[]},
    dig:{solo:1,chip:1,vol:.2,bpm:92,bass:[73.4,0,73.4,0,82.4,0,82.4,0,87.3,0,87.3,0,82.4,0,73.4,0],arp:[293.7,0,349.2,0,440,0,349.2,0,329.6,0,392,0,493.9,0,392,0],kick:[]},
    fact:{solo:1,chip:1,vol:.2,bpm:112,bass:[98,0,98,0,123.5,0,123.5,0,110,0,110,0,98,0,123.5,0],arp:[392,0,494,0,587,0,494,0,440,0,554,0,659,0,554,0],kick:[]},
    stp:{solo:1,chip:1,vol:.22,bpm:120,bass:[98,0,0,98,0,0,98,0,110,0,0,110,0,0,110,0],arp:[0,392,0,0,392,0,0,392,0,440,0,0,440,0,0,440],kick:[]},
    cats:{solo:1,chip:1,vol:.24,bpm:78,bass:[65.4,0,0,0,73.4,0,0,0,82.4,0,0,0,73.4,0,0,0],arp:[523,0,659,0,784,0,659,0,587,0,698,0,880,0,698,0],kick:[]},
    mahj:{solo:1,chip:1,vol:.26,bpm:88,bass:[65.4,0,0,0,82.4,0,0,0,98,0,0,0,82.4,0,0,0],arp:[392,0,440,0,523,0,440,0,392,0,330,0,294,0,330,0],kick:[]},
    soli:{solo:1,chip:1,vol:.26,bpm:96,bass:[65.4,0,98,0,55,0,82.4,0,87.3,0,130.8,0,98,0,73.4,0],arp:[329.6,392,523.3,392,440,523.3,659.3,523.3,349.2,440,523.3,440,392,493.9,587.3,493.9],kick:[]},
    war:{solo:1,chip:1,vol:.24,bpm:116,bass:[73.4,0,73.4,0,87.3,0,87.3,0,98,0,98,0,87.3,0,73.4,0],arp:[293.7,0,0,349.2,0,0,440,0,392,0,0,349.2,0,0,293.7,0],kick:[]},
    slots:{solo:1,chip:1,vol:.22,bpm:128,bass:[65.4,0,65.4,0,82.4,0,82.4,0,98,0,98,0,82.4,0,65.4,0],arp:[523,0,659,0,784,0,659,0,587,0,740,0,880,0,740,0],kick:[]},
    roul:{solo:1,chip:1,vol:.2,bpm:76,bass:[55,0,0,0,65.4,0,0,0,73.4,0,0,0,65.4,0,0,0],arp:[440,0,0,523,0,0,659,0,0,587,0,0,523,0,0,0],kick:[]},
    bj:{solo:1,chip:1,vol:.2,bpm:84,bass:[73.4,0,0,0,87.3,0,0,0,98,0,0,0,87.3,0,0,0],arp:[293.7,0,349.2,0,440,0,349.2,0,392,0,329.6,0,261.6,0,329.6,0],kick:[]},
    hilo:{solo:1,chip:1,vol:.22,bpm:100,bass:[82.4,0,0,82.4,0,0,98,0,0,98,0,0,110,0,0,0],arp:[329.6,0,392,0,494,0,392,0,440,0,523,0,659,0,523,0],kick:[]},
    vpok:{solo:1,chip:1,vol:.2,bpm:92,bass:[65.4,0,0,0,82.4,0,0,0,98,0,0,0,82.4,0,0,0],arp:[392,0,0,494,0,0,587,0,0,494,0,0,440,0,0,0],kick:[]},
    keno:{solo:1,chip:1,vol:.2,bpm:108,bass:[73.4,0,73.4,0,87.3,0,87.3,0,98,0,98,0,87.3,0,73.4,0],arp:[587,0,0,659,0,0,784,0,0,659,0,0,587,0,0,0],kick:[]},
    grat:{solo:1,chip:1,vol:.2,bpm:96,bass:[82.4,0,0,0,98,0,0,0,110,0,0,0,98,0,0,0],arp:[659,0,784,0,880,0,784,0,659,0,587,0,523,0,587,0],kick:[]},
    dice:{solo:1,chip:1,vol:.2,bpm:112,bass:[73.4,0,0,73.4,0,0,98,0,0,98,0,0,87.3,0,0,0],arp:[440,0,0,523,0,0,587,0,0,523,0,0,440,0,0,0],kick:[]},
    chess:{solo:1,chip:1,vol:.26,bpm:84,bass:[65.4,0,0,0,82.4,0,0,0,73.4,0,0,0,98,0,0,0],arp:[261.6,0,311.1,0,392,0,311.1,0,293.7,0,349.2,0,466.2,0,349.2,0],kick:[]},
    wordle:{solo:1,chip:1,vol:.28,bpm:100,bass:[98,0,0,98,0,0,110,0,0,110,0,0,123.5,0,0,0],arp:[392,0,494,0,587,0,494,0,440,0,523,0,659,0,523,0],kick:[]},
    anag:{solo:1,chip:1,vol:.3,bpm:124,bass:[82.4,0,82.4,0,98,0,98,0,87.3,0,87.3,0,110,0,110,0],arp:[329.6,0,392,0,494,392,329.6,0,349.2,0,440,0,523,440,349.2,0],kick:[]},
    cryp:{solo:1,chip:1,vol:.28,bpm:98,bass:[73.4,0,0,73.4,0,0,87.3,0,0,87.3,0,0,98,0,0,0],arp:[293.7,0,349.2,0,440,0,349.2,0,329.6,0,392,0,494,0,392,0],kick:[]},
    garden:{solo:1,chip:1,vol:.3,bpm:120,bass:[98,0,98,0,110,0,110,0,123.5,0,123.5,0,110,0,98,0],arp:[392,0,494,0,587,0,494,0,440,0,523,0,659,0,523,0],kick:[]},
    cword:{solo:1,chip:1,vol:.25,bpm:84,bass:[110,0,0,0,130.8,0,0,0,98,0,0,0,123.5,0,0,0],arp:[440,0,523,0,659,0,523,0,392,0,494,0,587,0,494,0],kick:[]},
    arrow:{solo:1,chip:1,vol:.25,bpm:90,bass:[98,0,0,0,123.5,0,0,0,110,0,0,0,130.8,0,0,0],arp:[392,0,494,0,587,0,494,0,440,0,523,0,659,0,523,0],kick:[]},
    wsearch:{solo:1,chip:1,vol:.25,bpm:96,bass:[87.3,0,0,0,110,0,0,0,98,0,0,0,130.8,0,0,0],arp:[349,0,440,0,523,0,440,0,392,0,494,0,587,0,494,0],kick:[]},
    orb:{solo:1,chip:1,vol:.32,bpm:138,bass:[82.4,82.4,0,82.4,0,98,98,0,87.3,87.3,0,87.3,0,73.4,73.4,0],arp:[0,330,0,392,0,330,0,440,0,349.2,0,392,0,349.2,0,294],kick:[]},
    rocks:{solo:1,chip:1,vol:.5,bpm:100,bass:[55,0,55,0,65.4,0,55,0,49,0,49,0,58.3,0,61.7,0],arp:[220,0,261.6,0,329.6,0,261.6,0,196,0,246.9,0,293.7,0,246.9,0],kick:[]},
    dice:{solo:1,soft:1,vol:.4,bpm:116,bass:[65.4,0,98,0,65.4,0,98,0,73.4,0,110,0,73.4,0,110,0],arp:[523.3,0,659.3,784,0,659.3,523.3,0,587.3,0,698.5,880,0,698.5,587.3,784],kick:[]},
    mini:{bpm:132,bass:[55,0,55,55,0,55,65.4,0,55,0,55,55,0,55,73.4,82.4],arp:[220,261.6,329.6,440,329.6,261.6,220,261.6,196,246.9,293.7,392,293.7,246.9,196,246.9],kick:[1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0]},
    big:{bpm:152,bass:[73.4,73.4,0,73.4,87.3,0,73.4,98,65.4,65.4,0,65.4,58.3,0,65.4,73.4],arp:[293.7,349.2,440,587.3,440,349.2,293.7,349.2,261.6,329.6,392,523.3,392,329.6,261.6,329.6],kick:[1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,1]}
  };
  const tone=(type,f,t,dur,g,dest,f2)=>{const o=ctx.createOscillator(),e=ctx.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+dur);e.gain.setValueAtTime(g,t);e.gain.exponentialRampToValueAtTime(.0005,t+dur);o.connect(e);e.connect(dest);o.start(t);o.stop(t+dur+.02)};
  const playStep=(p,i,t)=>{
    if(p.chip){if(p.bass[i])tone('square',p.bass[i],t,.16,.09,mus);if(p.arp[i])tone('square',p.arp[i],t,.09,.035,mus);return}
    if(p.soft){if(p.bass[i])tone('triangle',p.bass[i],t,.3,.14,mus);if(p.arp[i]){tone('triangle',p.arp[i],t,.28,.07,mus);tone('sine',p.arp[i]*2,t,.14,.02,mus)}if(i%4===2)tone('square',3000,t,.02,.012,mus);return}
    if(p.bass[i]){const o=ctx.createOscillator(),f=ctx.createBiquadFilter(),e=ctx.createGain();o.type='sawtooth';o.frequency.value=p.bass[i];f.type='lowpass';f.frequency.value=520;e.gain.setValueAtTime(.16,t);e.gain.exponentialRampToValueAtTime(.001,t+.24);o.connect(f);f.connect(e);e.connect(mus);o.start(t);o.stop(t+.26)}
    tone('square',p.arp[i],t,.16,.028,mus);
    if(p.kick[i])tone('sine',130,t,.14,.32,mus,42);
  };
  const clearSeq=()=>{clearInterval(seq);seq=0};
  const setMode=m=>{
    if(!ctx||m===mode)return;mode=m;const t=ctx.currentTime;
    {const cur=amb.gain.value;amb.gain.cancelScheduledValues(t);amb.gain.setValueAtTime(cur,t);amb.gain.setTargetAtTime(m==='calm'?AMB:0,t,.35)}
    clearSeq();
    if(m==='calm'){mus.gain.setTargetAtTime(0,t,.3);return}
    {const cm=mus.gain.value;mus.gain.cancelScheduledValues(t);mus.gain.setValueAtTime(cm,t);mus.gain.setTargetAtTime(PAT[m].vol||1,t,.2)}
    const p=PAT[m];nextT=t+.08;step=0;
    seq=setInterval(()=>{if(!ctx)return;while(nextT<ctx.currentTime+.18){playStep(p,step,nextT);nextT+=60/p.bpm/2;step=(step+1)%16}},40);
  };
  return{
    get level(){return level},
    get isDice(){return !!ctx&&mode==='dice'},
    ensureDice(){if(!ctx||mode!=='dice')this.start('dice')},
    rattle(){try{if(!ctx||muted||level<=0)return;const t0=ctx.currentTime,n=Math.floor(ctx.sampleRate*.04),buf=ctx.createBuffer(1,n,ctx.sampleRate),d=buf.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n);
      for(let i=0;i<9;i++){const t=t0+i*.05+Math.random()*.025,src=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();src.buffer=buf;f.type='bandpass';f.frequency.value=1400+Math.random()*1800;f.Q.value=1.5;g.gain.setValueAtTime(.16*(1-i/12),t);g.gain.exponentialRampToValueAtTime(.001,t+.04);src.connect(f);f.connect(g);g.connect(master);src.start(t)}
      tone('sine',150,t0+.5,.12,.18,master,70)}catch(e){}},
    bite(){try{if(!ctx||muted||level<=0)return;const t=ctx.currentTime,n=Math.floor(ctx.sampleRate*.05),buf=ctx.createBuffer(1,n,ctx.sampleRate),d=buf.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n);const src=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();src.buffer=buf;f.type='highpass';f.frequency.value=1800;g.gain.setValueAtTime(.22,t);g.gain.exponentialRampToValueAtTime(.001,t+.05);src.connect(f);f.connect(g);g.connect(master);src.start(t);tone('square',520,t+.02,.09,.06,master,880)}catch(e){}},
    blip(f,d){try{if(!ctx||muted||level<=0)return;tone('square',f,ctx.currentTime,d||.07,.06,master,f*1.5)}catch(e){}},
    song(kind){try{if(!ctx||!PAT[kind]||!PAT[kind].solo||mode===kind)return;const p=PAT[kind],t=ctx.currentTime;clearSeq();mode=kind;mus.gain.cancelScheduledValues(t);mus.gain.setValueAtTime(0,t);mus.gain.linearRampToValueAtTime(p.vol,t+.6);nextT=t+.1;step=0;seq=setInterval(()=>{if(!ctx)return;while(nextT<ctx.currentTime+.18){playStep(p,step,nextT);nextT+=60/p.bpm/2;step=(step+1)%16}},40)}catch(e){}},
    hoof(v){try{if(!ctx||muted||level<=0)return;const t=ctx.currentTime,f=170+Math.random()*50;tone('triangle',f,t,.07,.2*v,master,70);tone('square',850+Math.random()*200,t,.014,.05*v,master,380);tone('triangle',f*.85,t+.022,.06,.13*v,master,65);tone('triangle',f*1.1,t+.045,.05,.09*v,master,75)}catch(e){}},
    bounce(){try{if(!ctx||muted||level<=0)return;tone('triangle',420,ctx.currentTime,.06,.09,master,300)}catch(e){}},
    crack(){try{if(!ctx||muted||level<=0)return;const t=ctx.currentTime,n=Math.floor(ctx.sampleRate*.09),buf=ctx.createBuffer(1,n,ctx.sampleRate),d=buf.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,2);const src=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();src.buffer=buf;f.type='bandpass';f.frequency.value=2200;g.gain.value=.3;src.connect(f);f.connect(g);g.connect(master);src.start(t);tone('square',880,t,.07,.05,master,1400)}catch(e){}},
    fire(){try{if(!ctx||muted||level<=0)return;const t=ctx.currentTime,n=Math.floor(ctx.sampleRate*(.02+Math.random()*.05)),buf=ctx.createBuffer(1,n,ctx.sampleRate),d=buf.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,1.5);const src=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();src.buffer=buf;f.type='bandpass';f.frequency.value=1200+Math.random()*2400;f.Q.value=.8;g.gain.value=.04+Math.random()*.05;src.connect(f);f.connect(g);g.connect(master);src.start(t)}catch(e){}},
    flip(){try{if(!ctx||muted||level<=0)return;
      if(cardAudOK!==false){try{if(!cardAud){cardAud=new Audio('sons/carte.mp3');cardAud.preload='auto';cardAud.addEventListener('error',()=>{cardAudOK=false});cardAud.addEventListener('canplaythrough',()=>{cardAudOK=true})}
        if(cardAudOK){const a=cardAud.cloneNode();a.volume=Math.min(1,.9*Math.max(.3,level));a.play().catch(()=>{});return}}catch(e){cardAudOK=false}}
      const t=ctx.currentTime,nb=(dt,dur,f0,f1,gn)=>{const n=Math.floor(ctx.sampleRate*dur),buf=ctx.createBuffer(1,n,ctx.sampleRate),d=buf.getChannelData(0);for(let i=0;i<n;i++){const k=i/n;d[i]=(Math.random()*2-1)*Math.pow(1-k,2.4)*(k<.06?k/.06:1)}const src=ctx.createBufferSource();src.buffer=buf;const f=ctx.createBiquadFilter();f.type='bandpass';f.frequency.setValueAtTime(f0,t+dt);f.frequency.exponentialRampToValueAtTime(f1,t+dt+dur);f.Q.value=.8;const g=ctx.createGain();g.gain.value=gn;src.connect(f);f.connect(g);g.connect(master);src.start(t+dt)};
      nb(0,.07,2600,1400,.5);nb(.05,.05,5200,2800,.35);nb(.085,.03,900,500,.5)}catch(e){}},
    roll(d){try{if(!ctx||muted||level<=0)return;const t=ctx.currentTime,sr=ctx.sampleRate,n=Math.floor(sr*d),buf=ctx.createBuffer(1,n,sr),dd=buf.getChannelData(0);for(let i=0;i<n;i++){const k=i/n,ph=(i/sr*34)%1,pulse=ph<.35?1:.22;dd[i]=(Math.random()*2-1)*pulse*Math.min(1,k*25)*(k>.88?(1-k)/.12:1)}const src=ctx.createBufferSource();src.buffer=buf;const f=ctx.createBiquadFilter();f.type='bandpass';f.frequency.value=850;f.Q.value=.7;const g=ctx.createGain();g.gain.value=.22;src.connect(f);f.connect(g);g.connect(master);src.start(t);tone('sawtooth',70,t,d,.02,master,58)}catch(e){}},
    clack(){try{if(!ctx||muted||level<=0)return;const t=ctx.currentTime;tone('triangle',150,t,.1,.22,master,60);tone('square',1100,t,.025,.07,master,600)}catch(e){}},
    miss(){try{if(!ctx||muted||level<=0)return;const t=ctx.currentTime;tone('sawtooth',360,t,.45,.1,master,70);tone('square',180,t+.05,.4,.05,master,50)}catch(e){}},
    puff(){try{if(!ctx||muted||level<=0)return;const t=ctx.currentTime,n=Math.floor(ctx.sampleRate*.12),buf=ctx.createBuffer(1,n,ctx.sampleRate),d=buf.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n);const src=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();src.buffer=buf;f.type='lowpass';f.frequency.setValueAtTime(900,t);f.frequency.exponentialRampToValueAtTime(250,t+.12);g.gain.value=.16;src.connect(f);f.connect(g);g.connect(master);src.start(t)}catch(e){}},
    tick(){try{if(!ctx||muted||level<=0)return;tone('square',1900,ctx.currentTime,.035,.05,master,1300)}catch(e){}},
    danger(){try{if(!ctx||muted||level<=0)return;tone('sawtooth',170,ctx.currentTime,.35,.07,master,70)}catch(e){}},
    get muted(){return muted},get mlevel(){return mlevel},get mmuted(){return mmuted},
    toggleMusicMute(){mmuted=!mmuted;try{localStorage.setItem('kartopia.mmuted',mmuted?'1':'0')}catch(e){}if(mbus)setMbus();SFX.sync()},
    setMusicLevel(v){mlevel=Math.max(0,Math.min(1,v));if(mmuted&&mlevel>0){mmuted=false;try{localStorage.setItem('kartopia.mmuted','0')}catch(e){}}try{localStorage.setItem('kartopia.mvol',String(mlevel))}catch(e){}if(mbus)setMbus();SFX.sync()},
    toggleMute(){muted=!muted;try{localStorage.setItem('kartopia.muted',muted?'1':'0')}catch(e){}if(master)setMaster();SFX.sync()},
    sync(){document.querySelectorAll('.vsp:not(.msp)').forEach(b=>{b.textContent=muted||level<=0?'🔇':'🔊'});document.querySelectorAll('.msp').forEach(b=>{b.style.opacity=mmuted||mlevel<=0?.4:1})},
    setLevel(v){level=Math.max(0,Math.min(1,v));if(muted&&level>0){muted=false;try{localStorage.setItem('kartopia.muted','0')}catch(e){}}try{localStorage.setItem('kartopia.vol',String(level))}catch(e){}if(master)setMaster();SFX.sync()},
    pause(p){try{if(ctx)p?ctx.suspend():ctx.resume()}catch(e){}},
    start(kind){try{
      this.stop();
      const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
      ctx=new AC();mode='calm';master=ctx.createGain();master.gain.setValueAtTime(0,ctx.currentTime);master.gain.linearRampToValueAtTime(vol(),ctx.currentTime+.9);const comp=ctx.createDynamicsCompressor();comp.threshold.value=-22;comp.knee.value=12;comp.ratio.value=10;comp.attack.value=.003;comp.release.value=.25;master.connect(comp);comp.connect(ctx.destination);mbus=ctx.createGain();mbus.gain.setValueAtTime(0,ctx.currentTime);mbus.gain.linearRampToValueAtTime(mvol(),ctx.currentTime+.9);const mcomp=ctx.createDynamicsCompressor();mcomp.threshold.value=-22;mcomp.knee.value=12;mcomp.ratio.value=10;mcomp.attack.value=.003;mcomp.release.value=.25;mbus.connect(mcomp);mcomp.connect(ctx.destination);
      mus=ctx.createGain();mus.gain.value=0;mus.connect(mbus);
      amb=ctx.createGain();amb.gain.value=0;amb.connect(mbus);
      if(kind&&PAT[kind]&&PAT[kind].solo){mode=kind;const p=PAT[kind];mus.gain.value=0;nextT=ctx.currentTime+.15;step=0;seq=setInterval(()=>{if(!ctx)return;while(nextT<ctx.currentTime+.18){playStep(p,step,nextT);nextT+=60/p.bpm/2;step=(step+1)%16}},40);mus.gain.linearRampToValueAtTime(p.vol,ctx.currentTime+1.2);return}
      amb.gain.linearRampToValueAtTime(AMB,ctx.currentTime+2.5);
      const lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=380;lp.Q.value=4;lp.connect(amb);
      [[55,'sine',0],[82.5,'triangle',4],[110.3,'sine',-5],[164.8,'triangle',7]].forEach(([f,t,d])=>{const o=ctx.createOscillator();o.type=t;o.frequency.value=f;o.detune.value=d;const g=ctx.createGain();g.gain.value=f<100?1:.45;o.connect(g);g.connect(lp);o.start()});
      const lfo=ctx.createOscillator(),lg=ctx.createGain();lfo.frequency.value=.09;lg.gain.value=220;lfo.connect(lg);lg.connect(lp.frequency);lfo.start();
      const twinkle=()=>{if(!ctx)return;if(mode==='calm')tone('sine',[1318,1568,1760,2093,2637][Math.floor(Math.random()*5)],ctx.currentTime,1.6,.02,amb);tw=setTimeout(twinkle,1800+Math.random()*3500)};
      tw=setTimeout(twinkle,1200);
    }catch(e){}},
    mode(m){try{setMode(m)}catch(e){}},
    piou(){try{if(!ctx||muted||level<=0)return;tone('square',1250,ctx.currentTime,.14,.032,master,260)}catch(e){}},
    hurt(){try{if(!ctx||muted||level<=0)return;const t=ctx.currentTime;tone('sawtooth',320,t,.35,.12,master,45);const n=Math.floor(ctx.sampleRate*.25),buf=ctx.createBuffer(1,n,ctx.sampleRate),d=buf.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n);const src=ctx.createBufferSource(),g=ctx.createGain();src.buffer=buf;g.gain.setValueAtTime(.12,t);g.gain.exponentialRampToValueAtTime(.001,t+.25);src.connect(g);g.connect(master);src.start(t)}catch(e){}},
    coin(){try{if(!ctx||muted||level<=0)return;const t=ctx.currentTime;tone('square',988,t,.09,.05,master);tone('square',1319,t+.08,.12,.05,master);tone('triangle',1976,t+.16,.3,.06,master);tone('sine',2637,t+.16,.35,.03,master)}catch(e){}},
    heart(){try{if(!ctx||muted||level<=0)return;const t=ctx.currentTime;[523.3,659.3,784,1046.5].forEach((f,i)=>tone('triangle',f,t+i*.07,.22,.06,master))}catch(e){}},
    death(){try{if(!ctx||muted||level<=0)return;const c0=ctx,t=c0.currentTime;
      try{mus.gain.cancelScheduledValues(t);mus.gain.setTargetAtTime(0,t,.08);amb.gain.cancelScheduledValues(t);amb.gain.setTargetAtTime(0,t,.08)}catch(e){}
      tone('sine',130,t,1,.38,master,28);tone('sawtooth',520,t,1.4,.09,master,55);
      [392,349.2,311.1,261.6].forEach((f,i)=>tone('triangle',f,t+.1+i*.3,.55,.1,master));
      const n=Math.floor(c0.sampleRate*.9),buf=c0.createBuffer(1,n,c0.sampleRate),d=buf.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,2);
      const src=c0.createBufferSource(),lp=c0.createBiquadFilter(),g=c0.createGain();src.buffer=buf;lp.type='lowpass';lp.frequency.value=450;g.gain.value=.3;src.connect(lp);lp.connect(g);g.connect(master);src.start(t);
      deathT=performance.now()+2400;
      setTimeout(()=>{if(ctx===c0){try{const u=c0.currentTime;if(mode==='calm')amb.gain.setTargetAtTime(AMB,u,.4);else mus.gain.setTargetAtTime((PAT[mode]&&PAT[mode].vol)||1,u,.4)}catch(e){}}},2500)}catch(e){}},
    stop(){clearTimeout(tw);clearSeq();if(ctx){const c0=ctx,m0=master;ctx=null;const w=Math.max(0,deathT-performance.now());setTimeout(()=>{try{m0.gain.setTargetAtTime(0,c0.currentTime,.12)}catch(e){}},w);setTimeout(()=>{try{c0.close()}catch(e){}},w+700)}}
  }
})();
document.addEventListener('visibilitychange',()=>{if(SFX.isDice)SFX.pause(document.hidden)});
document.addEventListener('input',e=>{if(e.target.id==='vol')SFX.setLevel(+e.target.value/100);else if(e.target.id==='mvol')SFX.setMusicLevel(+e.target.value/100)});
document.addEventListener('change',e=>{if(e.target.id==='vol')e.target.blur()});
/* ---------- Moteur commun des jeux « Farming » (type usine à pièces) ---------- */
function idleMake(cfg,env){
  const {c,W,H,id,run}=env;
  const TH=STP_TH[Math.min(STP_TH.length-1,state[cfg.thKey]||0)];
  const F=state[cfg.key]=state[cfg.key]||{};
  const fix=(k,v)=>{if(F[k]===undefined)F[k]=v};
  fix('c',0);fix('tot',0);fix('run',0);fix('m',[]);fix('u',[]);fix('b',0);fix('bt',0);fix('t',Date.now());fix('cl',0);fix('gd',0);
  while(F.m.length<8)F.m.push(0);while(F.u.length<5)F.u.push(0);
  if(F.bt>0)brevetScore(id,F.bt);
  const MACH=cfg.mach,UPG=cfg.upg,QTY=['×1','×10','×100','Max'];
  const fmt=n=>{if(!isFinite(n))return '∞';if(n<1000)return n<10&&n%1?(Math.round(n*10)/10).toString().replace('.',','):String(Math.floor(n));const U=['k','M','Md','B','Bd','T'];let i=-1;while(n>=1000&&i<5){n/=1000;i++}return (n<10?n.toFixed(2):n<100?n.toFixed(1):String(Math.floor(n))).replace('.',',')+U[i]};
  let tab=0,so=0,qm=0,pr=0,frz=0,conf=0,gT=30,gold=null,toast=null,ft=[],parts=[],t=0,asv=0,rsv=0;
  const B=uiBtns(c);
  const pm=()=>Math.pow(1.5,F.u[1])*(1+.001*F.b);
  const rate=()=>{let r=0;for(let i=0;i<8;i++)r+=F.m[i]*MACH[i][3];return r*pm()*(frz>0?7:1)};
  const clickV=()=>(Math.pow(2,F.u[0])*(1+.001*F.b)+rate()*.02)*(frz>0?7:1);
  const mcost=(i,n)=>Math.ceil(MACH[i][2]*Math.pow(1.15,F.m[i])*(Math.pow(1.15,n)-1)/.15);
  const mmax=i=>{let n=0;while(n<1000&&mcost(i,n+1)<=F.c)n++;return n};
  const qtyN=i=>{if(qm<3)return [1,10,100][qm];return Math.max(1,mmax(i))};
  const ucost=j=>Math.ceil(UPG[j][2]*Math.pow(UPG[j][3],F.u[j]));
  const gain=g=>{F.c+=g;F.tot+=g;F.run+=g};
  const say=(s,d)=>{toast={s,t:d||2}};
  const fl=(x,y,s,col)=>ft.push({x,y,s,c:col,t:1});
  const G=()=>Math.floor(Math.sqrt(F.run/1e6));
  const offEff=()=>Math.min(1,.5+.1*F.u[3]);
  const gInt=()=>Math.max(60,(120+Math.random()*120)*(1-.12*F.u[2]));
  {const gap=(Date.now()-F.t)/1000;if(gap>60){const g=rate()*Math.min(gap,28800)*offEff();if(g>=1){gain(g);say('Pendant ton absence : +'+fmt(g),6)}}F.t=Date.now()}
  const sv=force=>{F.t=Date.now();save(!!force)};
  {const _stop=run.stop;run.stop=()=>{sv(true);_stop()}}
  const click=(px,py)=>{let v=clickV(),crit=Math.random()<.05*F.u[4];if(crit)v*=7;gain(v);F.cl++;pr=1;SFX.blip(crit?1100:560+Math.random()*160,.03);fl(px,py-6,'+'+fmt(v),crit?TH.gd:TH.tx);for(let i=0;i<3;i++)parts.push({x:px+(Math.random()*30-15),y:py,vx:(Math.random()-.5)*90,vy:-60-Math.random()*70,t:.7})};
  const buyM=i=>{const n=qtyN(i),cs=mcost(i,n);if(n<1||cs>F.c){say('Pas assez de '+cfg.unit,1.2);SFX.miss();return}F.c-=cs;F.m[i]+=n;SFX.coin();sv()};
  const buyU=j=>{if(F.u[j]>=UPG[j][4])return;const cs=ucost(j);if(cs>F.c){say('Pas assez de '+cfg.unit,1.2);SFX.miss();return}F.c-=cs;F.u[j]++;SFX.coin();sv()};
  const sell=()=>{const g=G();if(g<1)return;if(conf<=0){conf=3;return}
    F.b+=g;F.bt+=g;const bonus=Math.min(50,g);state.coins=Math.max(0,state.coins+bonus);F.c=0;F.run=0;F.m=[0,0,0,0,0,0,0,0];F.u=[0,0,0,0,0];frz=0;gold=null;conf=0;tab=0;so=0;brevetScore(id,F.bt);
    updateHud();sv(true);SFX.heart();say(cfg.s.done(g)+' · +'+bonus+' pièces',4)};
  const goldHit=(px,py)=>{if(!gold)return false;const dx=px-gold.x,dy=py-(gold.yy||gold.y);if(dx*dx+dy*dy>26*26)return false;
    state.coins+=5;updateHud();save(true);
    if(Math.random()<.3){frz=15;say('+5 pièces · Frénésie ×7 pendant 15 s !',3.5)}else{const v=Math.max(13,rate()*(30+15*F.u[2]),clickV()*10);gain(v);say('+5 pièces · +'+fmt(v)+' '+cfg.unit,3.5)}
    F.gd++;fl(gold.x,gold.yy||gold.y,'+5 pièces',TH.gd);SFX.heart();gold=null;gT=gInt();return true};
  const puz=k=>{if(k===' '||k==='Enter')click(180,120);else if(k==='1'||k==='2'||k==='3'){tab=+k-1;so=0}else if(k==='4')qm=(qm+1)%4};
  const ptr=(px,py)=>{if(B.hit(px,py))return;if(goldHit(px,py))return;if(py>=30&&py<=174)click(px,py)};
  const step=dt=>{t+=dt;
    const now=Date.now();let gap=(now-F.t)/1000;F.t=now;
    if(gap>2){const g=rate()*Math.min(gap,28800)*offEff();if(g>=1){gain(g);if(gap>10)say('Absence : +'+fmt(g),5)}}else gain(rate()*gap);
    if(frz>0)frz=Math.max(0,frz-dt);if(conf>0)conf-=dt;if(toast){toast.t-=dt;if(toast.t<=0)toast=null}
    pr=Math.max(0,pr-dt*4.5);asv+=dt;rsv+=dt;if(asv>=2){asv=0;sv(rsv>=30);if(rsv>=30)rsv=0}
    gT-=dt;if(gT<=0&&!gold){gold={x:-20,y:70+Math.random()*70,t:0};gT=gInt()}
    if(gold){gold.t+=dt;gold.x+=dt*52;gold.yy=gold.y+Math.sin(gold.t*2.4)*14;if(gold.x>380)gold=null}
    ft.forEach(f=>{f.y-=28*dt;f.t-=dt*.9});ft=ft.filter(f=>f.t>0);parts.forEach(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=260*dt;p.t-=dt});parts=parts.filter(p=>p.t>0);
    c.fillStyle=TH.bg;c.fillRect(0,0,W,H);thDecor(c,TH.dk,t,W,H);c.textAlign='left';
    c.fillStyle=TH.tx;c.font='bold 13px monospace';c.fillText(cfg.title,20,19);
    c.textAlign='right';c.fillStyle=TH.gd;c.fillText('✦ '+F.b,W-20,19);c.textAlign='left';
    const rt=rate();
    c.textAlign='center';c.fillStyle=TH.gd;c.font='bold 26px monospace';c.fillText(fmt(F.c),W/2,62);
    c.fillStyle=TH.mu;c.font='10px monospace';c.fillText(cfg.unit,W/2,75);
    c.fillStyle=frz>0?TH.gd:TH.ac;c.font='bold 11px monospace';
    c.fillText(toast?toast.s:(F.cl===0?cfg.hint:'+'+fmt(rt)+' '+cfg.unit+' / seconde'+(frz>0?'  ·  ×7 '+Math.ceil(frz)+'s':'')),W/2,92);c.textAlign='left';
    B.clear();
    B.add(300,34,50,18,'Achat '+QTY[qm],{bg:TH.pn,bd:TH.bd,f:9,fg:TH.tx,r:5},()=>{qm=(qm+1)%4;SFX.blip(500,.03)});
    cfg.scene(c,{t,pr,rt,TH,F,fmt,W});
    c.fillStyle=TH.mu;c.font='10px monospace';c.fillText('+'+fmt(clickV())+' / clic',20,134);
    parts.forEach(p=>{c.globalAlpha=Math.max(0,p.t/.7);if(cfg.pe){c.font='13px monospace';c.fillText(cfg.pe,p.x-6,p.y)}else{c.fillStyle=TH.gd;c.beginPath();c.arc(p.x,p.y,3,0,6.283);c.fill()}});c.globalAlpha=1;
    if(gold){const gx=gold.x,gy=gold.yy||gold.y,s=1+Math.sin(t*8)*.08;c.save();c.translate(gx,gy);c.scale(s,s);c.fillStyle='rgba(255,226,122,.28)';c.beginPath();c.arc(0,0,22,0,6.283);c.fill();c.fillStyle='#b8860b';c.beginPath();c.arc(0,0,15,0,6.283);c.fill();c.fillStyle='#ffd24a';c.beginPath();c.arc(0,0,13,0,6.283);c.fill();c.font='16px monospace';c.textAlign='center';c.fillStyle='#000';c.fillText(cfg.bonus,0,6);c.restore();c.textAlign='left'}
    cfg.tabs.forEach((n,i)=>B.add(18+i*110,180,105,20,n,{bg:tab===i?TH.bd:TH.bg,bd:tab===i?TH.gd:TH.bd,f:10,fg:tab===i?TH.bg:TH.tx,r:5},()=>{tab=i;so=0;SFX.blip(480,.03)}));
    const rows=tab===0?MACH.length:UPG.length;
    if(tab<2){
      for(let k=0;k<4;k++){const i=so+k;if(i>=rows)break;const y=206+k*38;
        if(tab===0){const n=qtyN(i),cs=mcost(i,n),ok=cs<=F.c;
          B.add(18,y,292,35,'',{bg:TH.pn,bd:ok?TH.ok:TH.bd,bw:ok?2:1.2},()=>buyM(i));
          c.font='18px monospace';c.fillStyle=TH.tx;c.fillText(MACH[i][1],26,y+24);
          c.font='bold 11px monospace';c.fillText(MACH[i][0]+' · '+F.m[i],54,y+15);
          c.font='9px monospace';c.fillStyle=TH.mu;c.fillText('+'+fmt(MACH[i][3]*pm())+' / s chacun',54,y+28);
          c.textAlign='right';c.font='bold 11px monospace';c.fillStyle=ok?TH.ok:TH.bad;c.fillText(fmt(cs),304,y+15);c.font='9px monospace';c.fillStyle=TH.mu;c.fillText('acheter '+n,304,y+28);c.textAlign='left'}
        else{const mx=F.u[i]>=UPG[i][4],cs=ucost(i),ok=!mx&&cs<=F.c;
          B.add(18,y,292,35,'',{bg:TH.pn,bd:ok?TH.ok:TH.bd,bw:ok?2:1.2},()=>buyU(i));
          c.font='bold 11px monospace';c.fillStyle=TH.tx;c.fillText(UPG[i][0]+' · niv '+F.u[i]+'/'+UPG[i][4],26,y+15);
          c.font='9px monospace';c.fillStyle=TH.mu;c.fillText(UPG[i][1],26,y+28);
          c.textAlign='right';c.font='bold 11px monospace';c.fillStyle=mx?TH.gd:ok?TH.ok:TH.bad;c.fillText(mx?'MAX':fmt(cs),304,y+21);c.textAlign='left'}}
      const lm=rows-4;
      B.add(315,206,30,72,'▲',{bg:TH.pn,bd:so>0?TH.ac:TH.bd,f:14,fg:so>0?TH.ac:TH.mu},()=>{if(so>0)so--});
      B.add(315,284,30,72,'▼',{bg:TH.pn,bd:so<lm?TH.ac:TH.bd,f:14,fg:so<lm?TH.ac:TH.mu},()=>{if(so<lm)so++})}
    else{
      const g=G();c.font='bold 12px monospace';c.fillStyle=TH.gd;c.fillText(cfg.s.head+' : '+F.b+'  (+'+(Math.round(F.b)/10).toString().replace('.',',')+' % de production)',22,224);
      c.font='11px monospace';c.fillStyle=TH.tx;c.fillText(cfg.s.stat+' : '+fmt(F.run),22,243);c.fillText('Production totale : '+fmt(F.tot),22,260);c.fillText('Clics : '+F.cl+'  ·  '+cfg.s.bonusName+' : '+F.gd,22,277);
      const can=g>=1,cf=conf>0;
      B.add(18,292,325,56,'',{bg:cf?'#5a1a2a':can?'#14532d':TH.pn,bd:cf?TH.bad:can?TH.ok:TH.bd,bw:2},sell);
      c.textAlign='center';c.font='bold 12px monospace';c.fillStyle=TH.tx;
      c.fillText(cf?cfg.s.conf:can?cfg.s.btn+' : +'+g+' '+cfg.s.unit1+(g>1?'s':''):cfg.s.btn,W/2,314);
      c.font='10px monospace';c.fillStyle=cf?TH.bad:TH.mu;
      c.fillText(cf?cfg.s.warn:can?'+'+Math.min(50,g)+' pièces Kartopia · 10 '+cfg.s.head.toLowerCase()+' = +1 % de production':cfg.s.need+' ('+Math.min(100,Math.floor(F.run/1e4))+' %)',W/2,332);c.textAlign='left'}
    ft.forEach(f=>{c.globalAlpha=Math.max(0,Math.min(1,f.t));c.fillStyle=f.c;c.font='bold 13px monospace';c.textAlign='center';c.fillText(f.s,f.x,f.y);c.globalAlpha=1});c.textAlign='left'};
  return {step,puz,ptr};
}
const UPG_ROLES=(a,b,c2,d,e)=>[[a[0],a[1],75,6,10],[b[0],b[1],400,8,10],[c2[0],c2[1],2000,5,5],[d[0],d[1],5000,4,5],[e[0],e[1],300,5,5]];
const IDLE_FARM={key:'fm',thKey:'fmTh',title:'MA PETITE FERME',unit:'récoltes',hint:'Clique sur le champ pour récolter !',bonus:'🦋',pe:'🌾',tabs:['Cultures','Améliorations','Saison'],
  mach:[['Poulailler','🐔',15,.1],['Potager','🥕',100,1],['Vache','🐄',1100,8],['Verger','🍎',12000,47],['Tracteur','🚜',130000,260],['Serre géante','🌿',1400000,1400],['Moulin à vent','🌬️',20000000,7800],['Marché du village','🏪',330000000,44000]],
  upg:UPG_ROLES(['Râteau solide','Récolte par clic ×2'],['Engrais naturel','Production ×1,5'],['Papillons dorés','Plus fréquents, plus gros'],['Épouvantail de nuit','Gains hors ligne +10 %'],['Main verte','+5 % de chance de clic ×7']),
  s:{head:'Graines d’or',unit1:'graine d’or',stat:'Production de cette saison',bonusName:'Papillons dorés',btn:'Nouvelle saison',conf:'Confirmer la nouvelle saison ?',warn:'Tout repart de zéro, sauf tes graines d’or',need:'Il faut récolter 1M dans cette saison',done:g=>'Nouvelle saison ! +'+g+' graine'+(g>1?'s':'')+' d’or'},
  scene(c,X){const {t,pr,TH,F}=X;
    const g=c.createLinearGradient(0,96,0,172);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(1,'rgba(90,60,30,.55)');c.fillStyle=g;c.fillRect(20,96,320,76);
    c.fillStyle='#5a3a1e';c.fillRect(20,152,320,20);c.fillStyle='#74502a';for(let x=24;x<336;x+=14)c.fillRect(x,156,8,2);c.fillStyle='#46301a';c.fillRect(20,170,320,2);
    const tot=F.m.reduce((a,b)=>a+b,0),n=Math.min(14,4+Math.floor(Math.log2(tot+1)*1.6));
    c.textAlign='center';
    for(let i=0;i<n;i++){const x=36+i*(288/Math.max(1,n-1)),bob=Math.sin(t*2.2+i)*1.5-pr*7*Math.abs(Math.sin(i*1.7+t*9)),e=['🌾','🥕','🌾','🎃'][i%4];c.font=(i%4===3?'17px':'20px')+' monospace';c.fillText(e,x,152+bob)}
    c.font='20px monospace';
    if(F.m[0]>0)c.fillText('🐔',60+((t*18)%200),170);
    if(F.m[2]>0)c.fillText('🐄',300,170);
    if(F.m[3]>0)c.fillText('🍎',250,128);
    if(F.m[4]>0){const tx=((t*26)%360);c.font='22px monospace';c.fillText('🚜',tx,170)}
    if(F.m[6]>0){c.save();c.translate(60,118);c.rotate(t*1.4);c.font='20px monospace';c.fillText('🌬️',0,6);c.restore()}
    c.textAlign='left'}};
const IDLE_DIG={key:'dg',thKey:'dgTh',title:'MINE PROFONDE',unit:'minerai',hint:'Clique pour creuser !',bonus:'💎',pe:'🪨',tabs:['Équipe','Améliorations','Effondrement'],
  mach:[['Mineur','👷',15,.1],['Pioche en acier','⛏️',100,1],['Wagonnet','🛒',1100,8],['Dynamite','🧨',12000,47],['Foreuse','🔩',130000,260],['Excavatrice','🚧',1400000,1400],['Tunnelier géant','🌀',20000000,7800],['Réacteur à cristaux','💠',330000000,44000]],
  upg:UPG_ROLES(['Pioche renforcée','Minerai par clic ×2'],['Galeries optimisées','Production ×1,5'],['Filons de gemmes','Plus fréquentes, plus grosses'],['Mineur de nuit','Gains hors ligne +10 %'],['Coup de maître','+5 % de chance de clic ×7']),
  s:{head:'Diamants',unit1:'diamant',stat:'Production de cette mine',bonusName:'Gemmes trouvées',btn:'Provoquer un effondrement',conf:'Confirmer l’effondrement ?',warn:'Tout repart de zéro, sauf tes diamants',need:'Il faut extraire 1M dans cette mine',done:g=>'Effondrement ! +'+g+' diamant'+(g>1?'s':'')},
  scene(c,X){const {t,pr,TH,F,fmt}=X;
    const depth=Math.floor(Math.sqrt(F.tot)/5),L=Math.min(6,Math.floor(depth/150)),cols=[['#6a5440','#3a2c20'],['#5a5a68','#2c2c3a'],['#4a6a5a','#22362e'],['#6a4a6a','#34223a'],['#3a5a8a','#1a2a48'],['#8a4a3a','#3a1a14'],['#4a3a8a','#1a1448']][L];
    const g=c.createLinearGradient(0,96,0,172);g.addColorStop(0,cols[0]);g.addColorStop(1,cols[1]);c.fillStyle=g;c.fillRect(20,96,320,76);
    for(let i=0;i<26;i++){const x=24+((i*53)%312),y=100+((i*37)%66),s=1+i%3;c.fillStyle=i%5===0?'#ffd24a':i%7===0?'#9ad4ff':'rgba(0,0,0,.25)';c.fillRect(x,y,s*2,s*2)}
    c.fillStyle='rgba(0,0,0,.35)';c.fillRect(20,96,320,3);
    c.textAlign='center';
    const sh=pr*(Math.random()-.5)*6;c.font='44px monospace';c.fillText('🪨',180+sh,150);
    c.save();c.translate(214,110);c.rotate(-.9+pr*1.2);c.font='34px monospace';c.fillText('⛏️',0,0);c.restore();
    if(pr>.6){c.fillStyle='#fff2a0';for(let a=0;a<6;a++){const an=-Math.PI*.9+a*.4;c.fillRect(180+Math.cos(an)*(14+pr*10),138+Math.sin(an)*(10+pr*8),3,3)}}
    c.font='16px monospace';let k=0;for(let i=0;i<8;i++){if(F.m[i]>0){c.fillText(IDLE_DIG.mach[i][1],40+k*34,170+Math.sin(t*3+i)*1.5);k++}}
    c.textAlign='right';c.fillStyle='#fff';c.font='bold 10px monospace';c.fillText('Profondeur : '+fmt(depth)+' m',336,110);c.textAlign='left'}};
function startArcade(id){if(ARCADE[id]&&(ARCADE[id].cat==='casino'||id==='plko'))casNet0=state.coins;
  stopArcade();
  const cv=document.getElementById('arc');if(!cv)return;
  const c=cv.getContext('2d'),W=360,H=id==='inv'?480:360,keys={left:0,right:0,up:0,down:0,fire:0};
  document.getElementById('acov').hidden=true;
  if(id==='inv')SFX.start();else if(id==='snake'||id==='brick'||id==='pong'||id==='glide'||id==='rocks'||id==='blocks'||id==='cross'||id==='maze'||id==='memo'||id==='mine'||id==='c4'||id==='ttt'||id==='hang'||id==='mole'||id==='riff'||id==='run'||id==='shoot'||id==='sok'||id==='bomb'||id==='def'||id==='pin'||id==='orb'||id==='pipe'||id==='chef'||id==='navy'||id==='cword'||id==='arrow'||id==='wsearch'||id==='garden'||id==='sudoku'||id==='lock'||id==='checkers'||id==='chess'||id==='wordle'||id==='anag'||id==='cryp'||id==='slide'||id==='lights'||id==='cats'||id==='link'||id==='seq'||id==='dom'||id==='riddle'||id==='stp'||id==='fact'||id==='farm'||id==='dig'||id==='mahj'||id==='soli'||id==='war'||id==='slots'||id==='roul'||id==='bj'||id==='hilo'||id==='vpok'||id==='keno'||id==='grat'||id==='dice'||id==='plko'||id==='horse'||id==='coin'||id==='crash'||id==='bingo'||id==='wheel'||id==='pusher'||id==='claw')SFX.start(id);
  const setScore=t=>{const e=document.getElementById('acscore');if(e)e.textContent=t};
  const setInfo=t=>{const e=document.getElementById('acinfo');if(e)e.textContent=t};
  let raf=0,last=performance.now(),over=false,swipe=null,paused=false;
  const map={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down',a:'left',d:'right',q:'left',w:'up',z:'up',s:'down',' ':'fire'};
  const kd=e=>{if(id==='riff'){const L={d:0,f:1,j:2,k:3,ArrowLeft:0,ArrowDown:1,ArrowUp:2,ArrowRight:3}[e.key.length===1?e.key.toLowerCase():e.key];if(L!==undefined){e.preventDefault();if(!e.repeat)puzAct(L);return}}if((e.key==='f'||e.key==='F')&&id!=='hang'&&id!=='cword'&&id!=='arrow'&&id!=='wordle'&&id!=='anag'&&id!=='cryp'&&id!=='coin'){toggleFs();return}if(id==='def'&&!paused&&(e.key==='r'||e.key==='R')){e.preventDefault();puzAct('reload');return}if((id==='bomb'||id==='def')&&!paused&&e.key===' '){e.preventDefault();if(!e.repeat)puzAct('fire');return}if(id==='sok'&&!paused){const kk=e.key.toLowerCase(),D={arrowleft:'L',q:'L',a:'L',arrowright:'R',d:'R',arrowup:'U',z:'U',w:'U',arrowdown:'D',s:'D'};if(D[kk]){e.preventDefault();puzAct(D[kk]);return}if(kk==='u'||e.key==='Backspace'){e.preventDefault();puzAct('undo');return}if(kk==='r'){e.preventDefault();puzAct('restart');return}}if(id==='shoot'&&!paused){if(e.key==='r'||e.key==='R'){e.preventDefault();puzAct('reload');return}if(e.key===' '){e.preventDefault();if(!e.repeat)puzAct('fire');return}}if(e.key==='Escape'){e.preventDefault();doPause();return}if(paused)return;if(id==='wordle'||id==='anag'){const kk=e.key;if(/^[a-zA-Z]$/.test(kk)&&!e.ctrlKey&&!e.metaKey){e.preventDefault();puzAct(kk.toUpperCase())}else if(kk==='Backspace'||kk==='Delete'){e.preventDefault();puzAct('back')}else if(kk==='Enter'){e.preventDefault();puzAct('enter')}return}if(id==='sudoku'||id==='lock'){const kk=e.key;if(/^[0-9]$/.test(kk)){e.preventDefault();if(kk!=='0'||id==='lock')puzAct('n'+kk)}else if(kk==='Backspace'||kk==='Delete'){e.preventDefault();puzAct('back')}else if(id==='lock'&&kk===' '){e.preventDefault();puzAct('ok')}else if(kk==='Enter'&&id==='sudoku'){e.preventDefault();puzAct('hint')}else if(kk.startsWith('Arrow')){e.preventDefault();puzAct(kk.slice(5).toLowerCase())}else if(id==='sudoku'&&(kk==='n'||kk==='N'))puzAct('notes');else if(id==='sudoku'&&(kk==='h'||kk==='H'))puzAct('hint');return}if(id==='vpok'||id==='keno'||id==='grat'||id==='dice'||id==='plko'||id==='horse'||id==='coin'||id==='crash'||id==='bingo'||id==='wheel'||id==='pusher'||id==='claw'){const kk=e.key.toLowerCase(),sp=kk===' '||kk==='enter';
  if(sp){e.preventDefault();puzAct('space')}else if(id==='vpok'&&/^[1-5]$/.test(kk)){e.preventDefault();puzAct(+kk-1)}else if(id==='keno'&&kk==='c'){e.preventDefault();puzAct('clear')}else if(id==='dice'&&kk==='arrowleft'){e.preventDefault();puzAct('left')}else if(id==='dice'&&kk==='arrowright'){e.preventDefault();puzAct('right')}else if(id==='plko'&&/^(arrowleft|arrowright|arrowup|arrowdown|q|d|z|s)$/.test(kk)){e.preventDefault();puzAct(kk==='q'||kk==='arrowleft'?'left':kk==='d'||kk==='arrowright'?'right':kk==='z'||kk==='arrowup'?'rup':'rdown')}else if(id==='horse'&&/^[1-5]$/.test(kk)){e.preventDefault();puzAct(+kk-1)}else if((id==='pusher'||id==='claw')&&(kk==='arrowleft'||kk==='arrowright'||kk==='q'||kk==='d')){e.preventDefault();puzAct(kk==='arrowleft'||kk==='q'?'left':'right')}else if(id==='crash'&&(kk==='arrowleft'||kk==='arrowright'||kk==='q'||kk==='d')){e.preventDefault();puzAct(kk==='arrowleft'||kk==='q'?'left':'right')}else if(id==='bingo'&&kk==='r'){e.preventDefault();puzAct('reroll')}else if(id==='coin'&&(kk==='p'||kk==='f'||kk==='e'||kk==='c'||kk==='arrowleft'||kk==='arrowright')){e.preventDefault();puzAct(kk==='p'?'pile':kk==='f'?'face':(kk==='e'||kk==='c')?'cash':kk==='arrowleft'?'left':'right')}return}
if(id==='slots'||id==='roul'||id==='bj'||id==='hilo'){const kk=e.key.toLowerCase(),sp=kk===' '||kk==='enter';
  if(id==='slots'){if(sp){e.preventDefault();puzAct('spin')}else if(kk==='arrowup'){e.preventDefault();puzAct('up')}else if(kk==='arrowdown'){e.preventDefault();puzAct('down')}}
  else if(id==='roul'){if(sp){e.preventDefault();puzAct('spin')}else if(kk==='c'){e.preventDefault();puzAct('clear')}}
  else if(id==='bj'){if(sp){e.preventDefault();puzAct('deal')}else if(kk==='c'){e.preventDefault();puzAct('hit')}else if(kk==='r'){e.preventDefault();puzAct('stand')}else if(kk==='d'){e.preventDefault();puzAct('dbl')}}
  else{if(sp){e.preventDefault();puzAct('space')}else if(kk==='arrowup'){e.preventDefault();puzAct('hi')}else if(kk==='arrowdown'){e.preventDefault();puzAct('lo')}}return}
if(id==='war'){const kk=e.key.toLowerCase();if(kk===' '||kk==='enter'){e.preventDefault();puzAct('flip')}else if(kk==='a'){e.preventDefault();puzAct('auto')}return}if(id==='soli'){const kk=e.key.toLowerCase();if(kk==='u'){e.preventDefault();puzAct('undo')}else if(kk==='h'){e.preventDefault();puzAct('hint')}else if(kk==='d'||kk===' '){e.preventDefault();puzAct('draw')}return}if(id==='seq'||id==='dom'||id==='riddle'||id==='stp'||id==='fact'||id==='farm'||id==='dig'){const kk=e.key;if(kk===' '||kk==='Enter'||/^[1-9]$/.test(kk)){e.preventDefault();puzAct(kk)}return}if(id==='link'){const kk=e.key,lk=kk.toLowerCase();if(kk.startsWith('Arrow')){e.preventDefault();puzAct(kk.slice(5).toLowerCase())}else if(kk===' '||kk==='Enter'){e.preventDefault();puzAct('press')}else if(kk==='Backspace'||kk==='Delete'){e.preventDefault();puzAct('clear')}else if(lk==='r'){e.preventDefault();puzAct('reset')}return}if(id==='cats'){const kk=e.key,lk=kk.toLowerCase();if(kk.startsWith('Arrow')){e.preventDefault();puzAct(kk.slice(5).toLowerCase())}else if(kk===' '||kk==='Enter'){e.preventDefault();puzAct('press')}else if(lk==='x'){e.preventDefault();puzAct('cross')}else if(lk==='c'){e.preventDefault();puzAct('cat')}else if(kk==='Backspace'||kk==='Delete'){e.preventDefault();puzAct('clear')}else if(lk==='m'){e.preventDefault();puzAct('mode')}else if(lk==='r'){e.preventDefault();puzAct('reset')}return}if(id==='slide'||id==='lights'||id==='mahj'){const kk=e.key;if(kk.startsWith('Arrow')&&id!=='mahj'){e.preventDefault();puzAct(kk.slice(5).toLowerCase())}else if(id==='lights'&&(kk===' '||kk==='Enter')){e.preventDefault();puzAct('press')}else if(id==='lights'&&(kk==='r'||kk==='R')){e.preventDefault();puzAct('reset')}else if(id==='mahj'&&(kk==='h'||kk==='H')){e.preventDefault();puzAct('hint')}return}if(id==='checkers'||id==='chess')return;if(id==='garden'){const gi='1234567'.indexOf(e.key);if(gi>=0){e.preventDefault();if(!e.repeat)puzAct(gi)}else if(e.key==='x'||e.key==='X'){e.preventDefault();puzAct(6)}else if(gdTest){const ti='azer'.indexOf(e.key.toLowerCase());if(ti>=0&&!e.repeat){e.preventDefault();puzAct('z'+ti)}}return}if(id==='cword'||id==='arrow'||id==='cryp'){const kk=e.key;if(/^[a-zA-Z]$/.test(kk)&&!e.ctrlKey&&!e.metaKey){e.preventDefault();puzAct(kk.toUpperCase())}else if(kk==='Backspace'||kk==='Delete'){e.preventDefault();puzAct('back')}else if(kk==='Tab'||kk===' '){e.preventDefault();puzAct('tab')}else if(kk==='Enter'){e.preventDefault();puzAct('hint')}else if(kk.startsWith('Arrow')){e.preventDefault();puzAct(kk.slice(5).toLowerCase())}return}if(id==='chef'){const ci='123456'.indexOf(e.key)>=0?'123456'.indexOf(e.key):'azeqsd'.indexOf(e.key.toLowerCase());if(ci>=0){e.preventDefault();if(!e.repeat)puzAct(ci)}else if(e.key==='Backspace'||e.key==='c'||e.key==='C'){e.preventDefault();puzAct('trash')}return}if(id==='pipe'||id==='navy'){if(e.key==='r'||e.key==='R'){e.preventDefault();puzAct(id==='pipe'?'fire':'shuffle');return}if(e.key==='Enter'&&id==='navy'){e.preventDefault();puzAct('go');return}}if(id==='mole'){const MK={a:0,z:1,e:2,q:3,s:4,d:5,w:6,x:7,c:8,7:0,8:1,9:2,4:3,5:4,6:5,1:6,2:7,3:8},mi=MK[e.key.toLowerCase()];if(mi!==undefined&&!e.repeat){e.preventDefault();puzAct(mi)}return}if(id==='hang'){if(/^[a-zA-Z]$/.test(e.key)&&!e.ctrlKey&&!e.metaKey){e.preventDefault();puzAct(e.key.toUpperCase())}return}if((id==='mine'||id==='c4'||id==='ttt')){if((e.key==='x'||e.key==='X')&&id==='mine'){e.preventDefault();puzAct('flag');return}if(e.key==='Enter'){e.preventDefault();puzAct('fire');return}}const k=map[e.key.length===1?e.key.toLowerCase():e.key];if(!k)return;e.preventDefault();keys[k]=1;if(id==='snake')snakeDir(k);if(id==='glide'&&(k==='fire'||k==='up')&&!e.repeat)glideAct();if(id==='blocks')blkAct(k,e.repeat);if(id==='cross')hopAct(k,e.repeat);if(id==='maze')mzAct(k);if(id==='memo')mmAct(k,e.repeat);if(id==='mine'||id==='c4'||id==='ttt'||id==='pipe'||id==='navy')puzAct(k)};
  const ku=e=>{const k=map[e.key.length===1?e.key.toLowerCase():e.key];if(k){e.preventDefault();keys[k]=0}};
  const hold=e=>{const b=e.target.closest('[data-hold]');if(!b)return;e.preventDefault();const k=b.dataset.hold;keys[k]=e.type==='pointerdown'?1:0;if(e.type==='pointerdown'&&id==='snake')snakeDir(k)};
  const tstart=e=>{const t=e.touches[0];swipe=[t.clientX,t.clientY]};
  const tend=e=>{if(!swipe)return;const t=e.changedTouches[0],dx=t.clientX-swipe[0],dy=t.clientY-swipe[1];swipe=null;if(Math.abs(dx)+Math.abs(dy)<24)return;snakeDir(Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up'))};
  const ctl=document.getElementById('actl')||document.createElement('div');
  window.addEventListener('keydown',kd);window.addEventListener('keyup',ku);
  ctl.addEventListener('pointerdown',hold);ctl.addEventListener('pointerup',hold);ctl.addEventListener('pointerleave',hold);ctl.addEventListener('pointercancel',hold);
  if(id==='inv'){cv.addEventListener('pointerdown',e=>{if(e.button===0&&!paused)keys.fire=1});['pointerup','pointerleave','pointercancel'].forEach(ev=>cv.addEventListener(ev,()=>{keys.fire=0}))}
  if(id==='snake'){cv.addEventListener('touchstart',tstart,{passive:true});cv.addEventListener('touchend',tend,{passive:true})}
  let snakeDir=()=>{},glideAct=()=>{},blkAct=()=>{},hopAct=()=>{},mzAct=()=>{},mmAct=()=>{},puzAct=()=>{},ptrAct=null,ptrMove=null,ptrUp=null;
  cv.addEventListener('pointerdown',e=>{if(over||paused||!ptrAct)return;if(id==='soli'||id==='war'||id==='bj'||id==='hilo'||id==='vpok')SFX.flip();const r=cv.getBoundingClientRect();ptrAct((e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height,e.button);e.preventDefault()});
  cv.addEventListener('pointermove',e=>{if(over||paused||!ptrMove)return;const r=cv.getBoundingClientRect();ptrMove((e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height)});
  const pup=e=>{if(over||paused||!ptrUp)return;const r=cv.getBoundingClientRect();ptrUp((e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height)};window.addEventListener('pointerup',pup);
  cv.addEventListener('contextmenu',e=>{if(id==='mine'||id==='roul'||id==='cats'||id==='link')e.preventDefault()});
  const vis=()=>{if(document.hidden&&!paused)doPause(true)};
  const doPause=force=>{if(over||!cv.isConnected)return;paused=force===true?true:!paused;keys.left=keys.right=keys.up=keys.down=keys.fire=0;const po=document.getElementById('acpause');if(po)po.hidden=!paused;const pb=document.querySelector('[data-act=pause]');if(pb)pb.textContent=paused?'▶ Reprendre':'⏸ Pause';const qi=document.getElementById('quitinfo');if(qi){const n=paused?run.pay():0;qi.textContent=n>0?'Quitter ou retour à la sélection = pièces de la partie perdues':''}SFX.pause(paused);last=performance.now()};
  document.addEventListener('visibilitychange',vis);
  const fsc=()=>{if(!document.fullscreenElement){try{if(navigator.keyboard&&navigator.keyboard.unlock)navigator.keyboard.unlock()}catch(x){}if(!fsManual&&!paused)doPause(true);fsManual=false}};
  document.addEventListener('fullscreenchange',fsc);
  const run={pay:()=>0,pause:()=>doPause(),stop(){document.removeEventListener('visibilitychange',vis);document.removeEventListener('fullscreenchange',fsc);cancelAnimationFrame(raf);SFX.stop();window.removeEventListener('keydown',kd);window.removeEventListener('keyup',ku);window.removeEventListener('pointerup',pup);ctl.removeEventListener('pointerdown',hold);ctl.removeEventListener('pointerup',hold);ctl.removeEventListener('pointerleave',hold);ctl.removeEventListener('pointercancel',hold);over=true}};
  arcRun=run;
  const loop=now=>{if(over||!cv.isConnected){run.stop();return}if(paused){last=now;raf=requestAnimationFrame(loop);return}const dt=Math.max(0,Math.min(.05,(now-last)/1000));last=now;const S=Math.max(1,Math.min(4,Math.ceil(cv.clientWidth*(window.devicePixelRatio||1)/W)));if(cv.width!==W*S){cv.width=W*S;cv.height=H*S}c.setTransform(S,0,0,S,0,0);c.imageSmoothingEnabled=false;step(dt);raf=requestAnimationFrame(loop)};
  let step;
  if(id==='inv'){
    const PAT=['Balayage','Serpent','Vagues','Orbites'],SH=SHIPS[state.invShip||0];
    let beams=[],em=[],diveT=7,wave=invTest||1,kills=0,gain=0,big=0,score=0,lives=invTest?5:3,pl={x:W/2,cd:0,inv:0,rapid:0,triple:0},allies=[],bul=[],ebul=[],items=[],boss=null,t=0,ph=0,flash=0,bonus=0,ufo=null,ufoT=22;
    const px=3,AW=8*px,GX=10,GW=8*AW+7*GX,X0=(W-GW)/2,AMP=(W-GW)/2-8;
    let al=[];
    const isBoss=()=>wave%5===0,bossKind=()=>wave%10===0?'big':'mini',MNAME=['Forteresse','Traqueur','Essaim'],MCOL=['#a98bff','#ffa05a','#58d6a0'],BNAME=['Colosse','Hydre','Éclipse'],BCOL=['#ff6a5a','#3fd6c8','#c06bff'];
    const spawn=()=>{
      al=[];ebul=[];bul=[];beams=[];em=[];boss=null;diveT=5+Math.random()*3;
      if(isBoss()){
        if(bossKind()==='big'){const hp=90+18*(wave/10),v=(wave/10-1)%3;boss={kind:'big',v,name:BNAME[v],x:W/2,y:104,hw:86,hh:34,hp,max:hp,cd:1.6,t:0,hit:0,atk:0,spin:0}}
        else{const n=wave/5,v=((wave-5)/10)%3,hp=30+8*n;boss={kind:'mini',v,name:MNAME[v],x:W/2,y:84,hw:56,hh:27,hp,max:hp,cd:1.5,t:0,hit:0,atk:0,spin:0}}
        return}
      const pt=Math.min(.12*(wave-1),.4),ps=Math.min(.08+.06*(wave-1),.3);
      for(let r=0;r<4;r++)for(let q=0;q<8;q++){const u=Math.random();const type=u<pt?'t':u<pt+ps?'s':'n',hp=(type==='t'?2:1)+big;
        al.push({bx:X0+q*(AW+GX),by:56+r*(AW+10),q,r,x:0,y:0,alive:true,type,hp,max:hp,hit:0})}
    };
    spawn();
    run.pay=()=>invTest?0:Math.floor(gain+bonus);
    const info=()=>{setScore('Score '+score);setInfo(`Vague ${wave} · ${isBoss()?(bossKind()==='big'?'GROS BOSS':'MINIBOSS'):PAT[(wave-1)%4]}${big?' · aliens +'+big+' PV':''} · ${'♥'.repeat(lives)}`)};info();
    const finish=m=>{over=true;run.stop();arcEnd(id,invTest?0:gain+bonus,score,m)};
    const AIM=(x,y,sp)=>{const dx=pl.x-x,dy=(H-30)-y,d=Math.hypot(dx,dy)||1;return{vx:dx/d*sp,vy:dy/d*sp}};
    const heart=(x,y,sz,col)=>{c.fillStyle=col;c.beginPath();c.moveTo(x,y+sz*.9);c.bezierCurveTo(x-sz*1.3,y+sz*.1,x-sz*.6,y-sz*.8,x,y-sz*.2);c.bezierCurveTo(x+sz*.6,y-sz*.8,x+sz*1.3,y+sz*.1,x,y+sz*.9);c.fill()};
    const drawHUD=()=>{
      for(let i=0;i<5;i++)heart(16+i*18,14,7,i<lives?'#ff3b5c':'rgba(255,59,92,.18)');
      c.font='700 11px monospace';c.textAlign='center';c.fillStyle='rgba(255,255,255,.45)';
      c.fillText('VAGUE '+wave+(isBoss()?(bossKind()==='big'?' (BOSS)':' (MINIBOSS)'):''),W/2,17);
      c.textAlign='right';c.fillStyle='#fff';c.font='700 15px monospace';c.fillText(String(score),W-10,18);
      c.textAlign='right';c.fillStyle='#f4bf4f';c.font='700 12px monospace';c.fillText('+'+(invTest?0:gain+bonus)+' pièces',W-8,H-4);
      if(invTest){c.textAlign='left';c.fillStyle='#ffa05a';c.font='700 11px monospace';c.fillText('MODE BOSS',8,H-4)}
      c.textAlign='left';
    };
    const drop=(x,y)=>{if(Math.random()>=.1)return;const u=Math.random();items.push({x,y,k:u<.3?'r':u<.6?'t':u<.7?'h':'a'})};
    const hurt=()=>{if(pl.inv>0)return;lives--;pl.inv=1.4;flash=.25;info();if(lives<=0){SFX.death();finish('Vaisseau détruit')}else SFX.hurt()};
    const shoot=()=>{
      const y=H-48;
      if(pl.triple>0){bul.push({x:pl.x,y,vx:0},{x:pl.x-6,y,vx:-110},{x:pl.x+6,y,vx:110})}else bul.push({x:pl.x,y,vx:0});
      SFX.piou();pl.cd=pl.rapid>0?.11:.38;
    };
    const IC={r:'#f4bf4f',t:'#5ad1ff',h:'#ff7d8c',a:'#58d6a0'};
    const drawItem=it=>{
      c.fillStyle='#10132e';c.beginPath();c.arc(it.x,it.y,10,0,7);c.fill();c.lineWidth=2;c.strokeStyle=IC[it.k];c.stroke();c.fillStyle=IC[it.k];
      if(it.k==='r'){c.beginPath();c.moveTo(it.x+2,it.y-7);c.lineTo(it.x-4,it.y+1);c.lineTo(it.x,it.y+1);c.lineTo(it.x-2,it.y+7);c.lineTo(it.x+4,it.y-1);c.lineTo(it.x,it.y-1);c.closePath();c.fill()}
      else if(it.k==='t'){c.strokeStyle=IC.t;c.lineWidth=2;c.beginPath();c.moveTo(it.x,it.y+5);c.lineTo(it.x,it.y-6);c.moveTo(it.x,it.y+5);c.lineTo(it.x-5,it.y-4);c.moveTo(it.x,it.y+5);c.lineTo(it.x+5,it.y-4);c.stroke()}
      else if(it.k==='h'){c.beginPath();c.moveTo(it.x,it.y+5);c.bezierCurveTo(it.x-9,it.y-1,it.x-4,it.y-8,it.x,it.y-3);c.bezierCurveTo(it.x+4,it.y-8,it.x+9,it.y-1,it.x,it.y+5);c.fill()}
      else{c.fillRect(it.x-1,it.y-6,2,5);c.fillRect(it.x-4,it.y-1,8,3);c.fillRect(it.x-6,it.y+2,12,3)}
    };
    step=dt=>{
      t+=dt;pl.cd-=dt;pl.inv-=dt;pl.rapid-=dt;pl.triple-=dt;
      pl.x+=(keys.right-keys.left)*210*dt;pl.x=Math.max(16,Math.min(W-16,pl.x));
      if(keys.fire&&pl.cd<=0)shoot();
      allies.forEach((al2,i)=>{al2.t-=dt;al2.cd-=dt;const side=i===0?-1:1,off=pl.x>W/2?-side:side;al2.x+=((Math.max(10,Math.min(W-10,pl.x+off*38)))-al2.x)*Math.min(1,dt*6);if(al2.cd<=0){bul.push({x:al2.x,y:H-44,vx:0});al2.cd=.45}});
      allies=allies.filter(a2=>a2.t>0);
      bul.forEach(b=>{b.y-=420*dt;b.x+=(b.vx||0)*dt});bul=bul.filter(b=>b.y>-10&&b.x>-10&&b.x<W+10);
      ebul.forEach(b=>{b.y+=(b.vy||(160+wave*10))*dt;b.x+=(b.vx||0)*dt});ebul=ebul.filter(b=>b.y<H+10&&b.x>-12&&b.x<W+12);
      items.forEach(it=>it.y+=95*dt);items=items.filter(it=>it.y<H+14);
      items=items.filter(it=>{if(it.y>H-50&&it.y<H-16&&Math.abs(it.x-pl.x)<22){
        if(it.k==='r'){pl.rapid=5}else if(it.k==='t'){pl.triple=5}
        else if(it.k==='h'){if(lives<5){lives++;info()}SFX.heart()}else{
          if(allies.length<2){const used=allies.map(a2=>a2.s),free=[0,1,2].filter(i=>!used.includes(i)),sI=free[Math.floor(Math.random()*free.length)];allies.push({x:pl.x,t:10,cd:.2,s:sI})}
          else{const w=allies.reduce((m,a2)=>a2.t<m.t?a2:m);w.t=10}}
        return false}return true});
      SFX.mode(boss?boss.kind:'calm');
      const live=al.filter(a=>a.alive);
      ph+=dt*(1.1+wave*.12)*(1+(32-live.length)*.04);
      const pat=(wave-1)%4;
      al.forEach(a=>{
        let ox=0,oy=0;
        if(pat===0)ox=Math.sin(ph)*AMP;
        else if(pat===1)ox=Math.sin(ph+a.r*Math.PI)*AMP;
        else if(pat===2){ox=Math.sin(ph*.8)*AMP*.6;oy=Math.sin(ph*1.6+a.q*.8)*16}
        else{ox=Math.cos(ph+a.q*.55)*Math.min(AMP,20);oy=Math.sin(ph+a.q*.55)*16}
        a.x=a.bx+ox;a.y=a.by+oy;if(a.hit>0)a.hit-=dt;
        const d=a.dv;if(d&&a.alive){d.t+=dt;
          if(d.s===0){if(d.t>=.55){d.s=1;d.t=0}}
          else if(d.s===1){const k=Math.min(1,d.t/1.05),e=k*k*(3-2*k);a.x=d.sx+(d.tx-d.sx)*e;a.y=d.sy+(d.ty-d.sy)*e;if(k>=1){d.s=2;d.t=0;d.ex=a.x;d.ey=a.y}}
          else{const k=Math.min(1,d.t/1.05),e=k*k*(3-2*k),fx=a.bx+ox,fy=a.by+oy;a.x=d.ex+(fx-d.ex)*e;a.y=d.ey+(fy-d.ey)*e;if(k>=1)a.dv=null}
          if(d.s>0&&a.y+AW>H-46&&a.y<H-14&&Math.abs(a.x+AW/2-pl.x)<18&&pl.inv<=0)hurt()}});
      if(!boss&&live.length&&!al.some(a=>a.dv)){diveT-=dt;if(diveT<=0){const a=live[Math.floor(Math.random()*live.length)];a.dv={s:0,t:0,sx:a.x,sy:a.y,tx:pl.x-AW/2,ty:H-44-AW/2+10};diveT=Math.max(5,10-wave*.15)+Math.random()*4}}
      if(live.length){
        if(Math.random()<dt*(.7+wave*.22)){const a=live[Math.floor(Math.random()*live.length)];ebul.push({x:a.x+AW/2,y:a.y+AW})}
        live.forEach(a=>{if(a.type==='s'&&Math.random()<dt*(.35+wave*.05))ebul.push({x:a.x+AW/2,y:a.y+AW})});
      }
      em.forEach(e=>{e.acc+=dt;while(e.acc>=e.every&&e.left>0){e.acc-=e.every;e.fn(e.n++);e.left--}});em=em.filter(e=>e.left>0);
      beams.forEach(b=>{b.t+=dt;if(b.t>b.warn&&b.t<b.warn+b.on&&pl.inv<=0&&Math.abs(pl.x-b.x)<b.w/2+10)hurt()});beams=beams.filter(b=>b.t<b.warn+b.on);
      if(boss){
        boss.t+=dt;boss.hit-=dt;const rage=boss.hp<boss.max/2,bg=boss.kind==='big';
        const spd=boss.kind==='mini'&&boss.v===1?1.6:1;
        boss.x=W/2+Math.sin(boss.t*(rage?1.5:.9)*spd)*(W/2-boss.hw-12);boss.cd-=dt;
        if(boss.cd<=0){
          const spread=n=>{for(let i=0;i<n;i++){const v=(i-(n-1)/2)*38;ebul.push({x:boss.x,y:boss.y+boss.hh,vx:v,vy:150+Math.abs(v)*.2})}};
          const aimed=n=>{for(let i=0;i<n;i++){const a=AIM(boss.x,boss.y+boss.hh,190),k=(i-(n-1)/2)*.25,cs=Math.cos(k),sn=Math.sin(k);ebul.push({x:boss.x,y:boss.y+boss.hh,vx:a.vx*cs-a.vy*sn,vy:a.vx*sn+a.vy*cs})}};
          const curtain=()=>{const gap=Math.floor(Math.random()*13)+1;for(let i=0;i<16;i++)if(Math.abs(i-gap)>1)ebul.push({x:12+i*22,y:boss.y+boss.hh,vx:0,vy:125})};
          const ring=()=>{boss.spin+=.35;for(let i=0;i<9;i++){const a=boss.spin+i*Math.PI*2/9;ebul.push({x:boss.x,y:boss.y+10,vx:Math.cos(a)*120,vy:Math.abs(Math.sin(a))*90+70})}};
          const rain=()=>{for(let i=0;i<(bg?14:11);i++)ebul.push({x:10+Math.random()*(W-20),y:36+Math.random()*14,vx:0,vy:95+Math.random()*70})};
          const sweep=()=>{const fl=Math.random()<.5?-1:1;em.push({left:18,every:.09,acc:.09,n:0,fn:i=>{const ag=fl*(-.95+i/17*1.9);ebul.push({x:boss.x,y:boss.y+boss.hh,vx:Math.sin(ag)*165,vy:Math.cos(ag)*165})}})};
          const spiral=()=>{em.push({left:26,every:.07,acc:.07,n:0,fn:i=>{for(let j=0;j<2;j++){const ag=i*.42+j*Math.PI;ebul.push({x:boss.x,y:boss.y+10,vx:Math.cos(ag)*125,vy:Math.abs(Math.sin(ag))*90+60})}}})};
          const beam=x=>beams.push({x:Math.max(14,Math.min(W-14,x)),w:22,t:0,warn:.9,on:.45});
          const laser=n=>{if(n===1){beam(pl.x);return}
            if(n===3){const xs=[pl.x];while(xs.length<3){const x=20+Math.random()*(W-40);if(xs.every(q=>Math.abs(q-x)>70))xs.push(x)}xs.forEach(beam);return}
            const xs=[0,1,2,3,4].map(i=>36+i*72);xs.splice(Math.floor(Math.random()*5),1);xs.forEach(beam)};
          const SEQ={mini:[['spread','rain'],['aimed','aimed','sweep'],['curtain','laser1']],big:[['spread','curtain','aimed','ring'],['spiral','laser3','rain','aimed'],['sweep','laser5','ring','spread']]};
          const CD={mini:[[1.4,.9],[.95,.65],[2.2,1.6]],big:[[1.2,.85],[1.3,.9],[1.25,.9]]};
          const sq=SEQ[boss.kind][boss.v],k=sq[boss.atk++%sq.length];
          if(k==='spread')spread(bg?(rage?9:7):(rage?7:5));
          else if(k==='aimed')aimed(bg?(rage?7:5):(rage?5:3));
          else if(k==='curtain')curtain();else if(k==='ring')ring();else if(k==='rain')rain();
          else if(k==='sweep')sweep();else if(k==='spiral')spiral();
          else laser(+k.slice(5));
          boss.cd=CD[boss.kind][boss.v][rage?1:0]+(k==='sweep'?1.2:k==='spiral'?1.9:k[0]==='l'?1.4:0);
        }
      }
      ufoT-=dt;if(!boss&&!ufo&&ufoT<=0){ufo={x:-24,dir:1};if(Math.random()<.5){ufo.x=W+24;ufo.dir=-1}ufoT=28+Math.random()*14}
      if(ufo){ufo.x+=ufo.dir*95*dt;if(ufo.x<-40||ufo.x>W+40)ufo=null}
      bul.forEach(b=>{
        if(ufo&&b.x>ufo.x-16&&b.x<ufo.x+16&&b.y>14&&b.y<34){ufo=null;SFX.coin();b.y=-99;bonus+=10;score+=150;info();return}
        if(boss&&b.x>boss.x-boss.hw&&b.x<boss.x+boss.hw&&b.y>boss.y-boss.hh&&b.y<boss.y+boss.hh+2){b.y=-99;boss.hp--;boss.hit=.08;
          if(boss.hp<=0){const bg=boss.kind==='big';bonus+=bg?50:25;score+=bg?1000:500;items.push({x:boss.x,y:boss.y,k:'h'});
            if(bg){big++}
            boss=null;ebul=[];if(invTest){over=true;run.stop();render();return}bonus+=5;wave++;score+=100;info();spawn();return}}
        else for(const a of live){if(a.alive&&b.x>a.x&&b.x<a.x+AW&&b.y>a.y&&b.y<a.y+AW){b.y=-99;a.hp--;a.hit=.12;if(a.hp<=0){a.alive=false;kills++;gain+=1+big;score+=a.type==='t'?30:a.type==='s'?20:10;info();drop(a.x+AW/2,a.y+AW/2)}break}}});
      ebul.forEach(b=>{if(b.y>H-40&&b.y<H-18&&Math.abs(b.x-pl.x)<14&&pl.inv<=0){b.y=H+99;hurt()}});
      if(!over&&!boss&&!al.some(a=>a.alive)){bonus+=5;score+=100;wave++;info();spawn()}
      // draw
      c.fillStyle='#0b0d22';c.fillRect(0,0,W,H);
      c.fillStyle='rgba(255,255,255,.35)';for(let i=0;i<40;i++){c.fillRect((i*97)%W,(i*53+t*12)%H,1.5,1.5)}
      const cols=['#ff7ab8','#a9b8ff','#58d6a0','#f4bf4f'],sk=['a','b','c','a'];
      al.forEach(a=>{if(!a.alive)return;
        const spr=a.type==='t'?'c':a.type==='s'?'b':sk[a.r];
        const col=a.hit>0?'#ffffff':(a.dv&&a.dv.s===0&&Math.floor(t*16)%2)?'#ff2d4a':a.type==='t'?'#e8e2ff':a.type==='s'?'#ff5a6e':cols[a.r];
        drawSpr(c,SPR[spr][Math.floor(t*2)%2],a.x,a.y,px,col);
        if(a.max>1){c.fillStyle=a.hp>a.max/2?'#f4bf4f':'#ff7d8c';c.fillRect(a.x,a.y-4,AW*(a.hp/a.max),2)}
      });
      if(boss){
        const bx=boss.x,by=boss.y,bg=boss.kind==='big',k=bg?1.55:1,rg=boss.hp<boss.max/2;
        const col=boss.hit>0?'#fff':rg?'#ff7d8c':bg?BCOL[boss.v]:MCOL[boss.v];
        const R=(x,y,w,h)=>c.fillRect(bx+x*k,by+y*k,w*k,h*k);
        const DK='#0b0d22',EY='#ffd9a0',E=(x,y,rx,ry)=>{c.beginPath();c.ellipse(bx+x*k,by+y*k,rx*k,ry*k,0,0,7);c.fill()};
        const sk=(bg?3:0)+boss.v;
        c.fillStyle=col;
        if(sk===0){ /* Forteresse */
          R(-56,-6,112,32);R(-62,-24,18,50);R(44,-24,18,50);
          for(let i=0;i<5;i++)R(-36+i*17,-16,10,10);
          R(-62,-30,6,6);R(-50,-30,6,6);R(44,-30,6,6);R(56,-30,6,6);
          c.fillStyle=DK;R(-12,8,24,18);R(-58,-14,10,6);R(48,-14,10,6);
          c.fillStyle=EY;R(-36,0,10,6);R(26,0,10,6);R(-4,14,8,5);R(-56,-13,6,4);R(50,-13,6,4);
        }else if(sk===1){ /* Traqueur */
          R(-14,-26,28,6);R(-30,-20,60,6);R(-46,-14,92,6);R(-58,-8,116,8);R(-44,0,88,6);R(-26,6,52,6);R(-8,12,16,12);
          R(-74,-6,18,4);R(56,-6,18,4);R(-70,-2,8,6);R(62,-2,8,6);
          c.fillStyle=DK;R(-16,-14,32,14);c.fillStyle=EY;E(0,-7,8,6);c.fillStyle=DK;E(0,-7,3,5);
        }else if(sk===2){ /* Essaim */
          E(0,-2,24,20);E(-34,6,18,15);E(34,6,18,15);E(-20,-14,14,12);E(20,-14,14,12);E(0,16,16,10);
          for(let i=0;i<4;i++){const ag=boss.t*2.2+i*Math.PI/2;E(Math.cos(ag)*52,Math.sin(ag)*10-6,4,4)}
          c.fillStyle=DK;[[-8,-4,5],[8,-4,5],[-34,4,4.5],[34,4,4.5],[-20,-14,4],[20,-14,4],[0,16,4]].forEach(([x,y,r])=>E(x,y,r,r));
          c.fillStyle=EY;[[-8,-4,2.2],[8,-4,2.2],[-34,4,2],[34,4,2],[-20,-14,1.8],[20,-14,1.8],[0,16,1.8]].forEach(([x,y,r])=>E(x,y,r,r));
        }else if(sk===3){ /* Colosse */
          R(-20,-36,40,24);R(-50,-10,100,34);R(-66,-14,26,26);R(40,-14,26,26);R(-62,12,16,28);R(46,12,16,28);R(-34,24,22,14);R(12,24,22,14);R(-4,-44,8,8);
          c.fillStyle=DK;R(-15,-28,30,10);R(-14,-2,28,16);R(-62,-10,18,4);R(44,-10,18,4);
          c.fillStyle=EY;R(-12,-26,24,6);R(-8,2,16,8);
        }else if(sk===4){ /* Hydre */
          R(-52,6,104,20);R(-34,26,68,8);R(-14,-38,28,24);R(-6,-16,12,24);
          R(-64,-26,24,18);R(-54,-10,8,18);R(40,-26,24,18);R(46,-10,8,18);
          for(let i=0;i<6;i++)R(-44+i*16,0,8,6);
          c.fillStyle=DK;R(-10,-32,8,6);R(2,-32,8,6);R(-60,-21,7,5);R(-48,-21,7,5);R(41,-21,7,5);R(53,-21,7,5);R(-30,12,60,6);
          c.fillStyle=EY;R(-8,-31,4,4);R(4,-31,4,4);R(-58,-20,3,3);R(-46,-20,3,3);R(43,-20,3,3);R(55,-20,3,3);
        }else{ /* Éclipse */
          c.strokeStyle=col;c.lineWidth=3*k;c.lineCap='round';
          for(let i=0;i<14;i++){const ag=boss.t*.4+i*Math.PI*2/14;c.beginPath();c.moveTo(bx+Math.cos(ag)*60*k,by+Math.sin(ag)*28*k);c.lineTo(bx+Math.cos(ag)*72*k,by+Math.sin(ag)*34*k);c.stroke()}
          E(0,0,58,28);c.fillStyle=DK;E(16,-1,46,24);
          c.fillStyle=EY;E(16,-1,17,13);c.fillStyle=DK;E(16,-1,6,13);
        }
        c.fillStyle='rgba(255,255,255,.15)';c.fillRect(20,26,W-40,6);c.fillStyle=bg?BCOL[boss.v]:'#ff7d8c';c.fillRect(20,26,(W-40)*Math.max(0,boss.hp/boss.max),6);
        c.fillStyle='#fff';c.font='10px monospace';c.textAlign='left';c.fillText(boss.name.toUpperCase(),20,44);
      }
      if(ufo){c.fillStyle='#f4bf4f';c.beginPath();c.ellipse(ufo.x,28,16,6,0,0,7);c.fill();c.fillStyle='#ffe9a8';c.beginPath();c.ellipse(ufo.x,24,7,5,0,Math.PI,0);c.fill()}
      items.forEach(drawItem);
      c.fillStyle='#fff';bul.forEach(b=>c.fillRect(b.x-1.5,b.y,3,10));
      beams.forEach(b=>{const y0=boss?boss.y+boss.hh:40;if(b.t<b.warn){c.fillStyle='rgba(255,90,110,'+(.25+.35*Math.abs(Math.sin(b.t*18)))+')';c.fillRect(b.x-1,y0,2,H-18-y0)}else{c.fillStyle='rgba(255,70,100,.35)';c.fillRect(b.x-b.w/2-3,y0,b.w+6,H-18-y0);c.fillStyle='#ffe3e8';c.fillRect(b.x-b.w/2,y0,b.w,H-18-y0)}});
      c.fillStyle='#ff7d8c';ebul.forEach(b=>c.fillRect(b.x-2,b.y,4,9));
      allies.forEach(a2=>drawSpr(c,ALLIES[a2.s].rows,a2.x-10.5,H-40,3,ALLIES[a2.s].col));
      if(pl.inv<=0||Math.floor(t*14)%2)drawSpr(c,SH.rows,pl.x-16.5,H-44,3,SH.col);
      c.fillStyle='rgba(88,214,160,.6)';c.fillRect(0,H-18,W,2);
      // HUD
      drawHUD();
      let yy=boss?50:30;[['rapid','#f4bf4f',5],['triple','#5ad1ff',5]].forEach(([k,col,d])=>{if(pl[k]>0){c.fillStyle='rgba(255,255,255,.12)';c.fillRect(8,yy,36,4);c.fillStyle=col;c.fillRect(8,yy,36*pl[k]/d,4);yy+=7}});
      allies.forEach(a2=>{c.fillStyle='rgba(255,255,255,.12)';c.fillRect(8,yy,36,4);c.fillStyle=ALLIES[a2.s].col;c.fillRect(8,yy,36*a2.t/10,4);yy+=7});
      if(flash>0){flash-=dt;c.fillStyle='rgba(255,125,140,.2)';c.fillRect(0,0,W,H)}
    };
  }else if(id==='snake'){
    const N=18,cs=W/N;let sn=[[9,9],[8,9],[7,9]],dir=[1,0],nd=[1,0],apples=[],acc=0,eaten=0,t=0;
    const place=()=>{let a;do{a=[Math.floor(Math.random()*N),Math.floor(Math.random()*N)]}while(sn.some(p=>p[0]===a[0]&&p[1]===a[1])||apples.some(p=>p[0]===a[0]&&p[1]===a[1]));apples.push(a)};for(let i=0;i<5;i++)place();
    const D={left:[-1,0],right:[1,0],up:[0,-1],down:[0,1]};
    snakeDir=k=>{const d=D[k];if(!d)return;if(d[0]===-dir[0]&&d[1]===-dir[1])return;nd=d};
    run.pay=()=>eaten;
    const info=()=>{setScore('Score '+eaten*10);setInfo(`${eaten} pomme${eaten>1?'s':''}`)};info();
    step=dt=>{
      t+=dt;acc+=dt;const every=Math.max(.10,.20-eaten*.0015);
      while(acc>=every&&!over){acc-=every;dir=nd;const h=[sn[0][0]+dir[0],sn[0][1]+dir[1]];
        if(h[0]<0||h[1]<0||h[0]>=N||h[1]>=N||sn.some(p=>p[0]===h[0]&&p[1]===h[1])){over=true;SFX.death();run.stop();arcEnd(id,eaten,eaten*10,'Perdu !');return}
        sn.unshift(h);const ai=apples.findIndex(p=>p[0]===h[0]&&p[1]===h[1]);if(ai>=0){apples.splice(ai,1);eaten++;SFX.bite();info();place()}else sn.pop()}
      c.fillStyle='#0b0d22';c.fillRect(0,0,W,H);
      c.strokeStyle='rgba(255,255,255,.05)';c.lineWidth=1;for(let i=1;i<N;i++){c.beginPath();c.moveTo(i*cs,0);c.lineTo(i*cs,H);c.moveTo(0,i*cs);c.lineTo(W,i*cs);c.stroke()}
      c.fillStyle='#ff7d8c';apples.forEach(a=>{c.beginPath();c.arc((a[0]+.5)*cs,(a[1]+.5)*cs,cs*.36,0,7);c.fill()});
      sn.forEach((p,i)=>{c.fillStyle=i?'#58d6a0':'#a8ffd9';c.fillRect(p[0]*cs+1.5,p[1]*cs+1.5,cs-3,cs-3)});
    };
  }else if(id==='brick'){
    let COLS=9,BW=W/COLS,BH=15;let PW=62,BR=5;const TOP=44,PH=8,PY=H-24,RC=['#ff6a7a','#ffa05a','#f4d35e','#58d6a0','#5ad1ff','#a98bff','#ff8fd1','#8fe3ff'];
    const DR=[{l:'×3',c:'#5ad1ff'},{l:'+1',c:'#58d6a0'},{l:'⚡',c:'#ff5a6a'},{l:'+2●',c:'#f4bf4f'},{l:'↔',c:'#c06bff'}];
    let lives=3,lvl=1,gain=0,pts=0,px=W/2,balls=[],stuck=true,bricks=[],parts=[],drops=[],fast=0,wide=0,flash=0,t=0;
    let big=false,song='brick';
    const build=()=>{
      big=lvl%5===0;BR=big?3.5:5;COLS=big?18:9;BW=W/COLS;BH=big?9:15;bricks=[];
      const rows=big?16:Math.min(4+Math.floor(Math.random()*3)+Math.floor(lvl/3),9),dens=big?.82:.6+Math.random()*.25,h2=Math.min(.5,.14+lvl*.04)+(big?.08:0);
      const half=Math.ceil(COLS/2),mirror=big||Math.random()<.7,style=big?Math.floor(Math.random()*3):Math.floor(Math.random()*4);
      const ci=r=>big?Math.floor(r/2)%8:r%8;
      for(let r=0;r<rows;r++){const row=[];for(let q=0;q<half;q++){let on=Math.random()<dens;if(style===1&&(q+r)%2)on=Math.random()<.35;if(style===2&&r%3===2)on=false;if(style===3&&q>=half-1-(r%3)&&r>1)on=Math.random()<.3;row.push(on?(Math.random()<h2?2:1):0)}
        for(let q=0;q<COLS;q++){let v=q<half?row[q]:(mirror?row[COLS-1-q]:(Math.random()<dens?(Math.random()<h2?2:1):0));if(v)bricks.push({x:q*BW,y:TOP+r*BH,r:ci(r),hp:v})}}
      if(bricks.length<14){for(let q=0;q<COLS;q++)bricks.push({x:q*BW,y:TOP,r:0,hp:1})}
      balls=[];drops=[];stuck=true;
      const want=big?'brickbig':'brick';if(song!==want){song=want;SFX.song(want)}};
    const spd=()=>Math.min(400,230+lvl*14);
    const launch=()=>{if(!stuck)return;stuck=false;const a=Math.random()*.6-.3;balls=[{x:px,y:PY-BR-1,vx:Math.sin(a)*spd(),vy:-Math.cos(a)*spd()}];SFX.blip(520,.08)};
    run.pay=()=>gain;
    build();
    cv.addEventListener('pointerdown',e=>{if(e.button===0&&!paused)launch()});
    const lose=()=>{lives--;if(lives<=0){over=true;SFX.death();run.stop();arcEnd(id,gain,pts,'Perdu !');return}SFX.miss();flash=.4;stuck=true;balls=[];drops=[];fast=0;wide=0};
    const burst=(x,y,col)=>{for(let q=0;q<6;q++)parts.push({x,y,vx:(Math.random()-.5)*140,vy:(Math.random()-.5)*140,l:.4,c:col})};
    const hit=b=>{b.hp--;if(b.hp>0){SFX.bounce();return}bricks.splice(bricks.indexOf(b),1);gain++;pts+=10;SFX.crack();burst(b.x+BW/2,b.y+BH/2,RC[b.r]);
      if(Math.random()<.10)drops.push({x:b.x+BW/2,y:b.y+BH/2,k:Math.floor(Math.random()*5)})};
    const bonus=k=>{
      if(k===0){const src=balls[Math.floor(Math.random()*balls.length)];if(src&&balls.length<14){const sp=Math.hypot(src.vx,src.vy),an=Math.atan2(src.vx,-src.vy);[-.45,.45].forEach(d=>balls.push({x:src.x,y:src.y,vx:Math.sin(an+d)*sp,vy:-Math.cos(an+d)*sp}))}SFX.heart()}
      else if(k===1){if(balls.length<14){const a=Math.random()*.6-.3;balls.push({x:px,y:PY-BR-1,vx:Math.sin(a)*spd(),vy:-Math.cos(a)*spd()})}SFX.heart()}
      else if(k===2){fast=5;SFX.blip(130,.4)}
      else if(k===3){gain+=2;SFX.coin()}
      else{wide=5;SFX.heart()}};
    step=dt=>{
      t+=dt;if(flash>0)flash-=dt;if(fast>0)fast=Math.max(0,fast-dt);if(wide>0)wide=Math.max(0,wide-dt);PW=wide>0?104:62;
      const sp=360*dt;if(keys.left)px-=sp;if(keys.right)px+=sp;
      px=Math.max(PW/2,Math.min(W-PW/2,px));
      if(keys.fire)launch();
      const m=fast>0?1.55:1;
      for(let bi=balls.length-1;bi>=0&&!over;bi--){const B=balls[bi];
        const dist=Math.hypot(B.vx,B.vy)*dt*m,n=Math.max(1,Math.ceil(dist/3));let gone=false;
        for(let i=0;i<n;i++){
          B.x+=B.vx*dt*m/n;B.y+=B.vy*dt*m/n;
          if(B.x<BR){B.x=BR;B.vx=Math.abs(B.vx);SFX.bounce()}
          if(B.x>W-BR){B.x=W-BR;B.vx=-Math.abs(B.vx);SFX.bounce()}
          if(B.y<BR){B.y=BR;B.vy=Math.abs(B.vy);SFX.bounce()}
          if(B.vy>0&&B.y+BR>=PY&&B.y-BR<=PY+PH&&B.x>=px-PW/2-BR&&B.x<=px+PW/2+BR){
            const o=Math.max(-1,Math.min(1,(B.x-px)/(PW/2))),a=o*1.0,s2=Math.min(420,Math.hypot(B.vx,B.vy)+3);
            B.vx=Math.sin(a)*s2;B.vy=-Math.cos(a)*s2;B.y=PY-BR;SFX.bounce()}
          const b=bricks.find(b=>B.x+BR>b.x&&B.x-BR<b.x+BW&&B.y+BR>b.y&&B.y-BR<b.y+BH);
          if(b){const ox=Math.min(B.x+BR-b.x,b.x+BW-(B.x-BR)),oy=Math.min(B.y+BR-b.y,b.y+BH-(B.y-BR));
            if(ox<oy)B.vx=(B.x<b.x+BW/2?-1:1)*Math.abs(B.vx);else B.vy=(B.y<b.y+BH/2?-1:1)*Math.abs(B.vy);hit(b)}
          if(B.y>H+BR){gone=true;break}
        }
        if(gone)balls.splice(bi,1);
      }
      if(over)return;
      if(!stuck&&!balls.length){lose();if(over)return}
      if(!stuck&&!bricks.length){const wasBig=big;lvl++;gain+=wasBig?20:5;pts+=wasBig?200:50;SFX.coin();if(wasBig&&lives<3){lives++;SFX.heart()}build()}
      drops=drops.filter(d=>{d.y+=110*dt;if(d.y>=PY-6&&d.y<=PY+PH+6&&d.x>=px-PW/2-8&&d.x<=px+PW/2+8){bonus(d.k);return false}return d.y<H+10});
      c.fillStyle=flash>0?'#1d1230':'#0b0d22';c.fillRect(0,0,W,H);
      bricks.forEach(b=>{c.fillStyle=RC[b.r];c.fillRect(b.x+1,b.y+1,BW-2,BH-2);c.fillStyle='rgba(255,255,255,.28)';c.fillRect(b.x+1,b.y+1,BW-2,3);if(b.hp>1){c.strokeStyle='#fff';c.lineWidth=1.5;c.strokeRect(b.x+2.5,b.y+2.5,BW-5,BH-5)}});
      parts=parts.filter(p=>(p.l-=dt)>0);parts.forEach(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;c.globalAlpha=Math.max(0,p.l/.4);c.fillStyle=p.c;c.fillRect(p.x-1.5,p.y-1.5,3,3)});c.globalAlpha=1;
      drops.forEach(d=>{const o=DR[d.k];c.fillStyle=o.c;c.fillRect(d.x-12,d.y-7,24,14);c.fillStyle='#0b0d22';c.font='bold 11px monospace';c.textAlign='center';c.fillText(o.l,d.x,d.y+4)});
      c.fillStyle=(PONGC[state.brickCol||0]||PONGC[0])[1];c.fillRect(px-PW/2,PY,PW,PH);
      c.fillStyle=fast>0?'#ff7d8c':'#fff';balls.forEach(B=>c.fillRect(B.x-BR,B.y-BR,BR*2,BR*2));
      if(stuck){c.fillStyle='#fff';c.fillRect(px-BR,PY-BR*2-1,BR*2,BR*2)}
      c.font='bold 13px monospace';c.fillStyle='#ff7d8c';c.textAlign='left';c.fillText('♥'.repeat(lives),10,24);c.fillStyle='#e8ecff';c.fillText('Score '+pts,52,24);c.textAlign='center';c.fillText('NIVEAU '+lvl,W/2+16,24);c.textAlign='right';c.fillStyle='#f4bf4f';c.fillText('+'+gain+' pièces',W-10,24);c.textAlign='left';
      if(fast>0){c.fillStyle='#ff7d8c';c.fillText('⚡ BALLE RAPIDE '+Math.ceil(fast)+'s',10,H-6)}
      if(wide>0){c.fillStyle='#c06bff';c.textAlign='right';c.fillText('↔ GRANDE BARRE '+Math.ceil(wide)+'s',W-10,H-6);c.textAlign='left'}
      if(stuck){c.fillStyle='rgba(255,255,255,.55)';c.textAlign='center';c.fillText('Espace ou clic pour lancer',W/2,H-48);c.textAlign='left'}
    };
  }else if(id==='pong'){
    const PW=64,PH=8,PY=H-24,AY=16,BR=5;
    let lives=3,lvl=1,pts=0,gain=0,px=W/2,ax=W/2,aerr=0,bx=W/2,by=H/2,vx=0,vy=0,sv=1.2,dirDown=true,hits=0,flash=0;
    let ais=0,hl='',hr='',hs='';
    const hud=()=>{const l='NIVEAU '+lvl,r=`<b class="gold">+${gain} pièces</b><span class="hrt">${'♥'.repeat(lives)}</span>`,sc=`<span>${ais}</span><i>:</i><span>${pts}</span>`;
      if(l!==hl){hl=l;const e=document.getElementById('pgl');if(e)e.textContent=l}
      if(r!==hr){hr=r;const e=document.getElementById('pgr');if(e)e.innerHTML=r}
      if(sc!==hs){hs=sc;const e=document.getElementById('pgs');if(e)e.innerHTML=sc}};
    const bs=()=>Math.min(380,210+lvl*14),asp=()=>Math.min(300,115+lvl*18);
    run.pay=()=>gain;
    const serve=()=>{bx=W/2;by=H/2;vx=vy=0;sv=1.2;hits=0;aerr=(Math.random()-.5)*60};
    const launch=()=>{const a=(Math.random()*.9-.45);vx=Math.sin(a)*bs();vy=(dirDown?1:-1)*Math.cos(a)*bs();dirDown=!dirDown;SFX.blip(520,.08)};
    serve();
    const lose=()=>{lives--;ais++;hud();if(lives<=0){over=true;SFX.death();run.stop();arcEnd(id,gain,pts,'Perdu !');return}SFX.miss();flash=.4;serve()};
    step=dt=>{
      if(flash>0)flash-=dt;
      const sp=340*dt;if(keys.left)px-=sp;if(keys.right)px+=sp;px=Math.max(PW/2,Math.min(W-PW/2,px));
      if(sv>0){sv-=dt;if(sv<=0)launch()}
      else{
        const tx=vy<0?bx+aerr:W/2,d=tx-ax,mx=asp()*dt;ax+=Math.abs(d)<mx?d:Math.sign(d)*mx;ax=Math.max(PW/2,Math.min(W-PW/2,ax));
        const dist=Math.hypot(vx,vy)*dt,n=Math.max(1,Math.ceil(dist/3));
        for(let i=0;i<n&&!over&&sv<=0;i++){
          bx+=vx*dt/n;by+=vy*dt/n;
          if(bx<BR){bx=BR;vx=Math.abs(vx);SFX.bounce()}
          if(bx>W-BR){bx=W-BR;vx=-Math.abs(vx);SFX.bounce()}
          if(vy>0&&by+BR>=PY&&by-BR<=PY+PH&&bx>=px-PW/2-BR&&bx<=px+PW/2+BR){
            const o=Math.max(-1,Math.min(1,(bx-px)/(PW/2))),a=o*1.0,s2=Math.min(420,Math.hypot(vx,vy)*1.03);
            vx=Math.sin(a)*s2;vy=-Math.cos(a)*s2;by=PY-BR;SFX.bounce();aerr=(Math.random()-.5)*Math.max(20,110-lvl*10)}
          if(vy<0&&by-BR<=AY+PH&&by+BR>=AY&&bx>=ax-PW/2-BR&&bx<=ax+PW/2+BR){
            const o=Math.max(-1,Math.min(1,(bx-ax)/(PW/2))),a=o*.9,s2=Math.min(420,Math.hypot(vx,vy)*1.03);
            vx=Math.sin(a)*s2;if(Math.abs(vx)<40)vx=(Math.random()<.5?-1:1)*40;vy=Math.cos(a)*s2;by=AY+PH+BR;SFX.bounce()}
          if(by<-BR){gain++;pts++;SFX.coin();if(pts%5===0){lvl++;gain+=5;SFX.heart()}serve();break}
          if(by>H+BR){lose();break}
        }
      }
      if(over)return;
      c.fillStyle=flash>0?'#1d1230':'#0b0d22';c.fillRect(0,0,W,H);
      c.fillStyle='rgba(255,255,255,.14)';for(let x=6;x<W;x+=24)c.fillRect(x,H/2-1,12,2);
      c.fillStyle='#ff7d8c';c.fillRect(ax-PW/2,AY,PW,PH);
      c.fillStyle=(PONGC[state.pongCol||0]||PONGC[0])[1];c.fillRect(px-PW/2,PY,PW,PH);
      if(sv<=0||Math.floor(sv*6)%2===0){c.fillStyle='#fff';c.fillRect(bx-BR,by-BR,BR*2,BR*2)}
      hud();
    };
  }else if(id==='glide'){
    const PX=90,PW=52,SPC=190,SPR_=['.....##..','.#######.','#########','.#######.','.....##..'];
    let y=H/2,vy=0,started=false,pipes=[],coins=[],passed=0,gain=0,pts=0,t=0,prev=0,lastGap=H/2,bg=[];
    for(let i=0;i<30;i++)bg.push([Math.random()*W,Math.random()*H,Math.random()<.3?2:1]);
    const gap=()=>Math.max(92,118-Math.floor(passed/5)*3),spd=()=>Math.min(190,120+passed*1.6);
    const addPipe=x=>{const g=gap(),lo=g/2+36,hi=H-g/2-36;let c=lastGap+(Math.random()-.5)*190;c=Math.max(lo,Math.min(hi,c));lastGap=c;pipes.push({x,c,g,ok:false});if(Math.random()<.35)coins.push({x:x+PW/2+SPC/2,y:Math.max(40,Math.min(H-40,c+(Math.random()-.5)*60)),got:false})};
    addPipe(W+30);
    run.pay=()=>gain;
    const flap=()=>{started=true;vy=-290;SFX.blip(640,.07)};
    glideAct=()=>{if(!paused&&!over)flap()};
    const die=()=>{over=true;SFX.death();run.stop();arcEnd(id,gain,pts,'Perdu !')};
    step=dt=>{
      t+=dt;
      if(started){vy+=900*dt;y+=vy*dt;
        const v=spd()*dt;pipes.forEach(p=>p.x-=v);coins.forEach(q=>q.x-=v);
        if(pipes[pipes.length-1].x<W-SPC)addPipe(pipes[pipes.length-1].x+SPC);
        pipes=pipes.filter(p=>p.x>-PW-10);coins=coins.filter(q=>q.x>-20&&!q.got);
        pipes.forEach(p=>{if(!p.ok&&p.x+PW<PX-8){p.ok=true;passed++;gain++;pts++;SFX.blip(880,.08);if(passed%10===0){gain+=5;SFX.heart()}}});
        coins.forEach(q=>{if(Math.hypot(q.x-PX,q.y-y)<18){q.got=true;gain+=2;SFX.coin()}});
        if(y<8){y=8;if(vy<0)vy=0}
        if(y>H-8){die();return}
        for(const p of pipes){if(PX+9>p.x&&PX-9<p.x+PW&&(y-6<p.c-p.g/2||y+6>p.c+p.g/2)){die();return}}
      }else{y=H/2+Math.sin(t*4)*6}
      c.fillStyle='#0b0d22';c.fillRect(0,0,W,H);
      c.fillStyle='rgba(255,255,255,.35)';bg.forEach(s2=>{if(started){s2[0]-=dt*10*s2[2];if(s2[0]<0)s2[0]=W}c.fillRect(s2[0],s2[1],s2[2],s2[2])});
      pipes.forEach(p=>{const top=p.c-p.g/2,bot=p.c+p.g/2;c.fillStyle='#2fbf9a';c.fillRect(p.x,0,PW,top);c.fillRect(p.x,bot,PW,H-bot);c.fillStyle='#8af0d3';c.fillRect(p.x-4,top-10,PW+8,10);c.fillRect(p.x-4,bot,PW+8,10);c.fillStyle='rgba(0,0,0,.18)';c.fillRect(p.x+PW-10,0,10,top-10);c.fillRect(p.x+PW-10,bot+10,10,H-bot-10)});
      coins.forEach(q=>{c.fillStyle='#f4bf4f';c.beginPath();c.arc(q.x,q.y,7,0,7);c.fill();c.fillStyle='#b8860b';c.fillRect(q.x-1,q.y-4,2,8)});
      const GS=GSKINS[state.glideSkin||0]||GSKINS[0],GC=(GLIDEC[state.glideCol||0]||GLIDEC[0])[1];c.save();c.translate(PX,y);c.rotate(Math.max(-.5,Math.min(.6,vy/520)));GS.rows.forEach((r,j)=>{for(let i=0;i<r.length;i++)if(r[i]==='#'){c.fillStyle=(i===GS.eye[0]&&j===GS.eye[1])?'#fff':GC;c.fillRect(Math.round((i-5)*3.4),Math.round((j-2.5)*3.4),4,4)}});c.restore();
      c.font='bold 26px monospace';c.textAlign='center';c.fillStyle='#e8ecff';c.fillText(String(pts),W/2,36);
      c.font='bold 13px monospace';c.textAlign='right';c.fillStyle='#f4bf4f';c.fillText('+'+gain+' pièces',W-10,22);c.textAlign='left';
      if(!started){c.fillStyle='rgba(255,255,255,.6)';c.textAlign='center';c.fillText('Espace pour décoller',W/2,H-30);c.textAlign='left'}
    };
  }else if(id==='rocks'){
    const SH=SHIPS[state.rocksSkin||0]||SHIPS[0],RC=SH.col,SR=[0,8,15,26],SPD=[0,70,50,34];
    let sx=W/2,sy=H/2,sa=-Math.PI/2,svx=0,svy=0,wave=0,gain=0,pts=0,cd=0,puff=0,inv=2,dead=0,t=0,rocks=[],bl=[],pt=[],flash=0,clr=0;
    const mkRock=(x,y,size,sp)=>{const n=10,vs=[];for(let i=0;i<n;i++)vs.push(.78+Math.random()*.4);const a=Math.random()*6.28,s2=SPD[size]*(.6+Math.random()*.8)*sp;return{x,y,size,vx:Math.cos(a)*s2,vy:Math.sin(a)*s2,vs,rot:Math.random()*6.28,rv:(Math.random()-.5)*1.4}};
    const spawnWave=()=>{wave++;rocks=[];const k=Math.min(8,3+wave);for(let i=0;i<k;i++){let x,y;do{x=Math.random()*W;y=Math.random()*H}while(Math.hypot(x-sx,y-sy)<110);rocks.push(mkRock(x,y,3,1+Math.min(.5,wave*.05)))}};
    spawnWave();run.pay=()=>gain;
    const boom=(x,y,n,col)=>{for(let i=0;i<n;i++){const a=Math.random()*6.28,v=40+Math.random()*100;pt.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:.5,c:col})}};
    const die=()=>{over=true;SFX.death();run.stop();arcEnd(id,gain,pts,'Perdu !')};
    const wrap=o=>{if(o.x<-30)o.x=W+30;if(o.x>W+30)o.x=-30;if(o.y<-30)o.y=H+30;if(o.y>H+30)o.y=-30};
    step=dt=>{
      t+=dt;if(flash>0)flash-=dt;
      if(dead>0){dead-=dt;if(dead<=0){sx=W/2;sy=H/2;svx=svy=0;sa=-Math.PI/2;inv=2.2}}
      else{
        if(keys.left)sa-=4*dt;if(keys.right)sa+=4*dt;
        if(keys.up){puff-=dt;if(puff<=0){puff=.11;SFX.puff()}svx+=Math.cos(sa)*190*dt;svy+=Math.sin(sa)*190*dt}
        const dr=Math.exp(-.5*dt);svx*=dr;svy*=dr;const sp2=Math.hypot(svx,svy);if(sp2>230){svx*=230/sp2;svy*=230/sp2}
        sx+=svx*dt;sy+=svy*dt;wrap2(1);
        cd-=dt;if(keys.fire&&cd<=0&&bl.length<6){cd=.22;bl.push({x:sx+Math.cos(sa)*12,y:sy+Math.sin(sa)*12,vx:Math.cos(sa)*340+svx*.4,vy:Math.sin(sa)*340+svy*.4,l:1});SFX.piou()}
        if(inv>0)inv-=dt;
      }
      function wrap2(){if(sx<0)sx=W;if(sx>W)sx=0;if(sy<0)sy=H;if(sy>H)sy=0}
      bl.forEach(b=>{b.x+=b.vx*dt;b.y+=b.vy*dt;b.l-=dt;if(b.x<0)b.x=W;if(b.x>W)b.x=0;if(b.y<0)b.y=H;if(b.y>H)b.y=0});bl=bl.filter(b=>b.l>0);
      rocks.forEach(r=>{r.x+=r.vx*dt;r.y+=r.vy*dt;r.rot+=r.rv*dt;wrap(r)});
      // bullets vs rocks
      for(const b of bl){for(let i=rocks.length-1;i>=0;i--){const r=rocks[i];if(Math.hypot(b.x-r.x,b.y-r.y)<SR[r.size]*.95){b.l=0;rocks.splice(i,1);gain++;pts+=r.size*10;SFX.crack();boom(r.x,r.y,8+r.size*3,'#b9a4ff');
        if(r.size>1){for(let k=0;k<2;k++){const n=mkRock(r.x,r.y,r.size-1,1+Math.min(.5,wave*.05));rocks.push(n)}}break}}}
      bl=bl.filter(b=>b.l>0);
      if(!rocks.length&&clr<=0){clr=1.2;gain+=5;pts+=50;SFX.coin()}
      if(clr>0){clr-=dt;if(clr<=0)spawnWave()}
      // ship vs rocks
      if(inv<=0){for(const r of rocks){if(Math.hypot(sx-r.x,sy-r.y)<SR[r.size]*.9+6){boom(sx,sy,20,RC);die();return}}}
      pt=pt.filter(p=>(p.l-=dt)>0);pt.forEach(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt});
      // draw
      c.fillStyle=flash>0?'#1d1230':'#0b0d22';c.fillRect(0,0,W,H);
      c.fillStyle='rgba(255,255,255,.3)';for(let i=0;i<40;i++)c.fillRect((i*97)%W,(i*53)%H,1.5,1.5);
      c.strokeStyle='#b9a4ff';c.lineWidth=2;
      rocks.forEach(r=>{c.beginPath();r.vs.forEach((v,i)=>{const a=r.rot+i/r.vs.length*6.283,rr=SR[r.size]*v;const px2=r.x+Math.cos(a)*rr,py2=r.y+Math.sin(a)*rr;i?c.lineTo(px2,py2):c.moveTo(px2,py2)});c.closePath();c.stroke()});
      c.fillStyle='#fff';bl.forEach(b=>c.fillRect(b.x-1.5,b.y-1.5,3,3));
      pt.forEach(p=>{c.globalAlpha=Math.max(0,p.l*2);c.fillStyle=p.c;c.fillRect(p.x-1.5,p.y-1.5,3,3)});c.globalAlpha=1;
      if(dead<=0&&(inv<=0||Math.floor(t*10)%2===0)){c.save();c.translate(sx,sy);c.rotate(sa+Math.PI/2);drawSpr(c,SH.rows,-11,-7,2,RC);if(keys.up&&Math.random()<.8){c.fillStyle='#ff7d8c';c.fillRect(-3,7,2,3+Math.random()*5);c.fillRect(1,7,2,3+Math.random()*5)}c.restore()}
      c.font='bold 13px monospace';c.textAlign='left';c.fillStyle='#e8ecff';c.fillText('VAGUE '+wave,10,22);c.textAlign='center';c.fillStyle='#fff';c.font='700 15px monospace';c.fillText('Score '+pts,W/2,22);c.font='bold 13px monospace';c.textAlign='right';c.fillStyle='#f4bf4f';c.fillText('+'+gain+' pièces',W-10,22);c.textAlign='left';
    };
  }else if(id==='blocks'){
    const COLS=10,ROWS=16,CS=22,BX=8,BY=4;
    const SHP=[{m:[[0,0,0,0],[1,1,1,1],[0,0,0,0],[0,0,0,0]],c:'#5ad1ff'},{m:[[1,1],[1,1]],c:'#ffe066'},{m:[[0,1,0],[1,1,1],[0,0,0]],c:'#c79bff'},{m:[[0,1,1],[1,1,0],[0,0,0]],c:'#7dffb0'},{m:[[1,1,0],[0,1,1],[0,0,0]],c:'#ff7d8c'},{m:[[1,0,0],[1,1,1],[0,0,0]],c:'#6a8dff'},{m:[[0,0,1],[1,1,1],[0,0,0]],c:'#ffa05a'}];
    let grid=Array.from({length:ROWS},()=>Array(COLS).fill(0)),bag=[],cur=null,nxt=null,gain=0,pts=0,lines=0,lvl=1,acc=0,flash=0,pt=[];
    run.pay=()=>gain;
    const rnd=()=>{if(!bag.length)bag=SHP.map((x,i)=>i).sort(()=>Math.random()-.5);return bag.pop()};
    const mk=i=>({i,m:SHP[i].m.map(r=>r.slice()),x:0,y:0});
    const lose=()=>{over=true;SFX.death();run.stop();arcEnd(id,gain,pts,'Perdu !')};
    const fits=(m,x,y)=>{for(let j=0;j<m.length;j++)for(let i=0;i<m[j].length;i++)if(m[j][i]){const gx=x+i,gy=y+j;if(gx<0||gx>=COLS||gy>=ROWS)return false;if(gy>=0&&grid[gy][gx])return false}return true};
    const spawn=()=>{cur=nxt||mk(rnd());nxt=mk(rnd());cur.x=Math.floor((COLS-cur.m[0].length)/2);cur.y=cur.m.length===4?-1:0;acc=0;if(!fits(cur.m,cur.x,cur.y)){lose();return false}return true};
    const lock=()=>{cur.m.forEach((r,j)=>r.forEach((v,i)=>{if(v&&cur.y+j>=0)grid[cur.y+j][cur.x+i]=cur.i+1}));
      let n=0;for(let j=ROWS-1;j>=0;j--){if(grid[j].every(v=>v)){for(let i=0;i<COLS;i++)pt.push({x:BX+i*CS+CS/2,y:BY+j*CS+CS/2,vx:(Math.random()-.5)*140,vy:(Math.random()-.5)*140,l:.5,c:SHP[grid[j][i]-1].c});grid.splice(j,1);n++}}
      for(let k=0;k<n;k++)grid.unshift(Array(COLS).fill(0));
      if(n){lines+=n;gain+=[0,1,3,5,8][n];pts+=[0,100,300,500,800][n]*lvl;lvl=1+Math.floor(lines/10);n>=4?SFX.coin():SFX.crack();flash=.25}else SFX.bounce();
      spawn()};
    const tryMove=(dx,dy)=>{if(fits(cur.m,cur.x+dx,cur.y+dy)){cur.x+=dx;cur.y+=dy;return true}return false};
    const rotate=()=>{const n=cur.m.length,m2=cur.m.map((r,j)=>r.map((v,i)=>cur.m[n-1-i][j]));for(const dx of [0,-1,1,-2,2])if(fits(m2,cur.x+dx,cur.y)){cur.m=m2;cur.x+=dx;SFX.blip();return}};
    blkAct=(k,rep)=>{if(over||paused||!cur)return;
      if(k==='left')tryMove(-1,0);else if(k==='right')tryMove(1,0);
      else if(k==='up'){if(!rep)rotate()}
      else if(k==='down'){if(!tryMove(0,1))lock();else acc=0}
      else if(k==='fire'&&!rep){while(tryMove(0,1));lock()}};
    spawn();
    step=dt=>{
      if(!over){acc+=dt;const iv=Math.max(.08,.8-(lvl-1)*.07);if(acc>=iv){acc=0;if(!tryMove(0,1))lock()}}
      if(over)return;
      pt=pt.filter(p=>(p.l-=dt)>0);pt.forEach(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt});if(flash>0)flash-=dt;
      c.fillStyle='#0b0d22';c.fillRect(0,0,W,H);
      c.fillStyle='#10132e';c.fillRect(BX,BY,COLS*CS,ROWS*CS);
      c.strokeStyle='rgba(255,255,255,.05)';c.lineWidth=1;for(let i=1;i<COLS;i++){c.beginPath();c.moveTo(BX+i*CS+.5,BY);c.lineTo(BX+i*CS+.5,BY+ROWS*CS);c.stroke()}for(let j=1;j<ROWS;j++){c.beginPath();c.moveTo(BX,BY+j*CS+.5);c.lineTo(BX+COLS*CS,BY+j*CS+.5);c.stroke()}
      const cell=(x,y,col,a)=>{c.globalAlpha=a||1;c.fillStyle=col;c.fillRect(x+1,y+1,CS-2,CS-2);c.fillStyle='rgba(255,255,255,.3)';c.fillRect(x+1,y+1,CS-2,3);c.fillStyle='rgba(0,0,0,.25)';c.fillRect(x+1,y+CS-4,CS-2,3);c.globalAlpha=1};
      for(let j=0;j<ROWS;j++)for(let i=0;i<COLS;i++)if(grid[j][i])cell(BX+i*CS,BY+j*CS,SHP[grid[j][i]-1].c);
      if(cur){let gy=cur.y;while(fits(cur.m,cur.x,gy+1))gy++;
        cur.m.forEach((r,j)=>r.forEach((v,i)=>{if(v&&gy+j>=0)cell(BX+(cur.x+i)*CS,BY+(gy+j)*CS,SHP[cur.i].c,.22)}));
        cur.m.forEach((r,j)=>r.forEach((v,i)=>{if(v&&cur.y+j>=0)cell(BX+(cur.x+i)*CS,BY+(cur.y+j)*CS,SHP[cur.i].c)}))}
      c.strokeStyle=flash>0?'#fff':'#3a3f78';c.lineWidth=2;c.strokeRect(BX-1,BY-1,COLS*CS+2,ROWS*CS+2);
      pt.forEach(p=>{c.globalAlpha=Math.max(0,p.l*2);c.fillStyle=p.c;c.fillRect(p.x-2,p.y-2,4,4)});c.globalAlpha=1;
      const PX=BX+COLS*CS+14;c.textAlign='left';c.font='bold 11px monospace';c.fillStyle='#8f96c8';c.fillText('SUIVANT',PX,22);
      if(nxt){const m=nxt.m,off=(4-m.length)*5;m.forEach((r,j)=>r.forEach((v,i)=>{if(v){c.fillStyle=SHP[nxt.i].c;c.fillRect(PX+off+i*12,32+off+j*12,11,11)}}))}
      c.fillStyle='#8f96c8';c.fillText('NIVEAU',PX,118);c.fillStyle='#e8ecff';c.font='bold 20px monospace';c.fillText(String(lvl),PX,140);
      c.font='bold 11px monospace';c.fillStyle='#8f96c8';c.fillText('LIGNES',PX,172);c.fillStyle='#e8ecff';c.font='bold 20px monospace';c.fillText(String(lines),PX,194);
      c.font='bold 11px monospace';c.fillStyle='#8f96c8';c.fillText('PIÈCES',PX,226);c.fillStyle='#f4bf4f';c.font='bold 20px monospace';c.fillText('+'+gain,PX,248);
      c.font='bold 11px monospace';c.fillStyle='#8f96c8';c.fillText('POINTS',PX,280);c.fillStyle='#e8ecff';c.font='bold 20px monospace';c.fillText(String(pts),PX,302);
    };
  }else if(id==='cross'){
    const CS=28,CO=12,X0=12,Y0=24,ROW=12,SPAN=W+120,SK=CSKINS[state.crossSkin||0]||CSKINS[0];
    let lvl=1,gain=0,pts=0,col=5,row=11,best=11,lanes=[],moved=false,t=0,pt=[];
    run.pay=()=>gain;
    const sp=()=>Math.min(2.2,1+.12*(lvl-1));
    const CC=['#ff7d8c','#ffa05a','#5ad1ff','#c79bff','#ffe066','#7dffb0'];
    const build=()=>{lanes=[];for(let r=0;r<ROW;r++){if(r===0||r===5||r===11){lanes.push(null);continue}
      const dir=Math.random()<.5?-1:1,speed=(34+Math.random()*46)*sp(),n=3,cars=[];
      for(let i=0;i<n;i++){const truck=Math.random()<.3;cars.push({x:i*SPAN/n+Math.random()*SPAN/n*.35-60,len:truck?2.2:1.4,c:CC[Math.floor(Math.random()*CC.length)]})}
      lanes.push({dir,speed,cars})}};
    build();
    const road=r=>!!lanes[r];
    const die=()=>{over=true;SFX.death();run.stop();arcEnd(id,gain,pts,'Écrasé !')};
    hopAct=(k,rep)=>{if(over||paused||(rep&&k!=='left'&&k!=='right'))return;let moveOk=true;
      if(k==='left'&&col>0)col=Math.max(0,col-.5);else if(k==='right'&&col<CO-1)col=Math.min(CO-1,col+.5);else if(k==='up'&&row>0)row--;else if(k==='down'&&row<ROW-1)row++;else moveOk=false;
      if(!moveOk)return;moved=true;SFX.blip();
      if(row<best){best=row;pts+=10;if(road(row)){gain++;SFX.coin()}
        if(row===0){gain+=5;pts+=100;lvl++;col=5;row=11;best=11;build();SFX.heart()}}};
    step=dt=>{
      t+=dt;
      lanes.forEach((L,r)=>{if(!L)return;L.cars.forEach(cr=>{cr.x+=L.dir*L.speed*dt;if(cr.x>W+60)cr.x-=SPAN;if(cr.x<-60-cr.len*CS)cr.x+=SPAN})});
      if(!over&&road(row)){const px=X0+col*CS+5,pw=CS-10;for(const cr of lanes[row].cars){if(px<cr.x+cr.len*CS-3&&px+pw>cr.x+3){die();return}}}
      pt=pt.filter(p=>(p.l-=dt)>0);
      c.fillStyle='#0b0d22';c.fillRect(0,0,W,H);
      for(let r=0;r<ROW;r++){const y=Y0+r*CS;
        if(r===0){c.fillStyle='#4a3d12';c.fillRect(0,y,W,CS);for(let i=0;i<W/14;i++){c.fillStyle=i%2?'#f4bf4f':'#2a2208';c.fillRect(i*14,y+CS-8,14,8)}}
        else if(lanes[r]){c.fillStyle='#262a52';c.fillRect(0,y,W,CS);c.fillStyle='rgba(255,255,255,.14)';for(let i=0;i<W;i+=28)c.fillRect(i+6,y+CS-1,14,1.5)}
        else{c.fillStyle='#1c3b2c';c.fillRect(0,y,W,CS);c.fillStyle='#255039';for(let i=0;i<W;i+=14)c.fillRect(i+((r*7)%11),y+6+((i/14*5)%12),3,3)}}
      lanes.forEach((L,r)=>{if(!L)return;const y=Y0+r*CS;L.cars.forEach(cr=>{const w=cr.len*CS-4,x=cr.x+2;c.fillStyle=cr.c;c.fillRect(x,y+5,w,CS-10);c.fillStyle='rgba(255,255,255,.3)';c.fillRect(x,y+5,w,3);c.fillStyle='#0b0d22';const fx=L.dir>0?x+w-9:x+3;c.fillRect(fx,y+8,6,CS-16);c.fillStyle='#ffe9a8';c.fillRect(L.dir>0?x+w-2:x,y+8,2,3);c.fillRect(L.dir>0?x+w-2:x,y+CS-15,2,3)})});
      const pxx=X0+col*CS,pyy=Y0+row*CS;
      drawSk(c,SK,pxx+5,pyy+5,2);
      c.fillStyle='#0b0d22';c.fillRect(0,0,W,Y0);
      c.font='bold 13px monospace';c.textAlign='left';c.fillStyle='#e8ecff';c.fillText('NIVEAU '+lvl,10,17);c.textAlign='center';c.font='700 15px monospace';c.fillText('Score '+pts,W/2,17);c.font='bold 13px monospace';c.textAlign='right';c.fillStyle='#f4bf4f';c.fillText('+'+gain+' pièces',W-10,17);c.textAlign='left';
      if(!moved){c.fillStyle='rgba(255,255,255,.7)';c.textAlign='center';c.fillText('Flèches ou Z Q S D pour avancer',W/2,Y0+(ROW-1)*CS-6);c.textAlign='left'}
    };
  }else if(id==='maze'){
    const N=15,CS=22,X0=15,Y0=24,DR={left:[-1,0],right:[1,0],up:[0,-1],down:[0,1]};
    let g=[],d=[],remaining=0,dots=0,lvl=1,gain=0,pts=0,lives=3,inv=0,fright=0,t=0,want=null,pl=null,en=[];
    run.pay=()=>gain;
    const free=(x,y)=>x>=0&&y>=0&&x<N&&y<N&&!g[y][x];
    const gen=()=>{g=Array.from({length:N},()=>Array(N).fill(1));const st=[[1,1]];g[1][1]=0;
      while(st.length){const [x,y]=st[st.length-1];const o=[[2,0],[-2,0],[0,2],[0,-2]].filter(([dx,dy])=>{const nx=x+dx,ny=y+dy;return nx>0&&ny>0&&nx<N-1&&ny<N-1&&g[ny][nx]}).sort(()=>Math.random()-.5);
        if(!o.length){st.pop();continue}const [dx,dy]=o[0];g[y+dy/2][x+dx/2]=0;g[y+dy][x+dx]=0;st.push([x+dx,y+dy])}
      for(let k=0;k<26;k++){const x=1+Math.floor(Math.random()*(N-2)),y=1+Math.floor(Math.random()*(N-2));if(g[y][x]&&((g[y][x-1]===0&&g[y][x+1]===0)||(g[y-1][x]===0&&g[y+1][x]===0)))g[y][x]=0}
      d=g.map(r=>r.map(v=>v?0:1));remaining=0;[[1,1],[N-2,1],[1,N-2],[N-2,N-2]].forEach(([x,y])=>d[y][x]=2);d[13][7]=0;
      d.forEach(r=>r.forEach(v=>{if(v)remaining++}))};
    const mkE=(x,y,extra)=>Object.assign({cx:x,cy:y,nx:x,ny:y,p:0,dir:[0,0]},extra||{});
    const CCOL=['#ff7d8c','#ffa05a','#c79bff','#5ad1ff'];
    const reset=()=>{pl=mkE(7,13);want=null;en=[];const n=Math.min(4,2+Math.floor((lvl-1)/2));for(let i=0;i<n;i++)en.push(mkE(7,7,{c:CCOL[i],wait:i*1.2}))};
    const newLevel=()=>{gen();fright=0;reset();inv=1.5};
    gen();reset();inv=1.5;
    const die=()=>{over=true;SFX.death();run.stop();arcEnd(id,gain,pts,'Attrapé !')};
    const eatCell=()=>{const v=d[pl.cy][pl.cx];if(!v)return;d[pl.cy][pl.cx]=0;remaining--;
      if(v===2){fright=6;pts+=50;SFX.heart()}else{dots++;pts+=10;if(dots%5===0){gain++;SFX.coin()}else SFX.blip()}
      if(remaining<=0){gain+=5;pts+=500;lvl++;SFX.coin();newLevel()}};
    const pickP=e=>{if(want&&free(e.cx+want[0],e.cy+want[1])){e.dir=want;e.nx=e.cx+want[0];e.ny=e.cy+want[1]}else if(free(e.cx+e.dir[0],e.cy+e.dir[1])&&(e.dir[0]||e.dir[1])){e.nx=e.cx+e.dir[0];e.ny=e.cy+e.dir[1]}};
    const pickE=e=>{const ds=Object.values(DR).filter(v=>free(e.cx+v[0],e.cy+v[1]));if(!ds.length)return;
      let o=ds.filter(v=>!(v[0]===-e.dir[0]&&v[1]===-e.dir[1]));if(!o.length)o=ds;
      const dist=v=>Math.abs(e.cx+v[0]-pl.cx)+Math.abs(e.cy+v[1]-pl.cy);let ch;
      if(fright>0)ch=o.slice().sort((a,b)=>dist(b)-dist(a))[0];
      else if(Math.random()<.6+Math.min(.25,lvl*.03))ch=o.slice().sort((a,b)=>dist(a)-dist(b))[0];else ch=o[Math.floor(Math.random()*o.length)];
      e.dir=ch;e.nx=e.cx+ch[0];e.ny=e.cy+ch[1]};
    const adv=(e,dt,sp,pick,arr)=>{let rem=dt*sp;while(rem>1e-6){if(e.nx===e.cx&&e.ny===e.cy){pick(e);if(e.nx===e.cx&&e.ny===e.cy)return}
      const st=Math.min(rem,1-e.p);e.p+=st;rem-=st;if(e.p>=1-1e-9){e.cx=e.nx;e.cy=e.ny;e.p=0;e.nx=e.cx;e.ny=e.cy;if(arr)arr()}}};
    const pos=e=>[X0+(e.cx+(e.nx-e.cx)*e.p)*CS+CS/2,Y0+(e.cy+(e.ny-e.cy)*e.p)*CS+CS/2];
    mzAct=k=>{if(over||paused||!DR[k])return;const w=DR[k];want=w;
      if((pl.nx!==pl.cx||pl.ny!==pl.cy)&&w[0]===-pl.dir[0]&&w[1]===-pl.dir[1]&&(w[0]||w[1])){const a=pl.cx,b=pl.cy;pl.cx=pl.nx;pl.cy=pl.ny;pl.nx=a;pl.ny=b;pl.p=1-pl.p;pl.dir=w}};
    step=dt=>{
      t+=dt;if(inv>0)inv-=dt;if(fright>0)fright-=dt;
      adv(pl,dt,5.6,pickP,eatCell);
      const csp=Math.min(5.2,3.6+lvl*.25);
      en.forEach(e=>{if(e.wait>0){e.wait-=dt;return}adv(e,dt,fright>0?2.8:csp,pickE)});
      const [ppx,ppy]=pos(pl);
      for(const e of en){if(e.wait>0)continue;const [ex,ey]=pos(e);if(Math.hypot(ex-ppx,ey-ppy)<CS*.6){
        if(fright>0){gain+=2;pts+=200;SFX.crack();e.cx=e.nx=7;e.cy=e.ny=7;e.p=0;e.dir=[0,0];e.wait=1.5}
        else if(inv<=0){lives--;SFX.hurt();if(lives<=0){die();return}inv=1.8;pl=mkE(7,13);want=null;en.forEach((q,i)=>{q.cx=q.nx=7;q.cy=q.ny=7;q.p=0;q.dir=[0,0];q.wait=i*1.2});break}}}
      c.fillStyle='#0b0d22';c.fillRect(0,0,W,H);
      for(let y=0;y<N;y++)for(let x=0;x<N;x++){const px=X0+x*CS,py=Y0+y*CS;
        if(g[y][x]){c.fillStyle='#232a63';c.fillRect(px,py,CS,CS);c.fillStyle='#3a4390';c.fillRect(px,py,CS,2);c.fillStyle='#161a45';c.fillRect(px,py+CS-2,CS,2)}
        else{c.fillStyle='#0f1230';c.fillRect(px,py,CS,CS);const v=d[y][x];
          if(v===1){c.fillStyle='#f4bf4f';c.fillRect(px+CS/2-2,py+CS/2-2,4,4)}
          else if(v===2){const r=4+Math.sin(t*6)*1.2;c.fillStyle='#ffe9a8';c.beginPath();c.arc(px+CS/2,py+CS/2,r,0,6.283);c.fill()}}}
      en.forEach(e=>{const [ex,ey]=pos(e);const fr=fright>0,bl=fr&&(fright>2||Math.floor(t*8)%2);c.globalAlpha=e.wait>0?.35:1;
        c.fillStyle=fr?(bl?'#4a6aff':'#e8ecff'):e.c;c.beginPath();c.moveTo(ex,ey-9);c.lineTo(ex+9,ey);c.lineTo(ex,ey+9);c.lineTo(ex-9,ey);c.closePath();c.fill();
        c.fillStyle='#0b0d22';c.fillRect(ex-5,ey-3,3,4);c.fillRect(ex+2,ey-3,3,4);c.globalAlpha=1});
      if(inv<=0||Math.floor(t*10)%2===0){const MC=(MAZEC[state.mazeCol||0]||MAZEC[0])[1];c.fillStyle=MC;c.fillRect(ppx-8,ppy-8,16,16);c.fillStyle=mixHex(MC,.55);c.fillRect(ppx-8,ppy-8,16,3);c.fillStyle='#0b0d22';const ox=pl.dir[0]*2,oy=pl.dir[1]*2;c.fillRect(ppx-5+ox,ppy-3+oy,3,4);c.fillRect(ppx+2+ox,ppy-3+oy,3,4)}
      c.fillStyle='#0b0d22';c.fillRect(0,0,W,Y0);
      c.font='bold 13px monospace';c.textAlign='left';c.fillStyle='#ff7d8c';c.fillText('♥'.repeat(lives),10,17);c.fillStyle='#e8ecff';c.fillText('N'+lvl,60,17);c.textAlign='center';c.font='700 15px monospace';c.fillText('Score '+pts,W/2+20,17);c.font='bold 13px monospace';c.textAlign='right';c.fillStyle='#f4bf4f';c.fillText('+'+gain+' pièces',W-10,17);c.textAlign='left';
    };
  }else if(id==='memo'){
    const CX=180,CY=192,RO=148,RI=54,PADS=[{k:'up',c:'#3ddc84',f:392,a0:-2.356,a1:-.785,h:'↑'},{k:'right',c:'#ff5a6e',f:330,a0:-.785,a1:.785,h:'→'},{k:'down',c:'#ffd23f',f:262,a0:.785,a1:2.356,h:'↓'},{k:'left',c:'#4a8bff',f:523,a0:2.356,a1:3.927,h:'←'}];
    let seq=[],idx=0,phase='intro',tm=.9,si=0,lit=-1,litT=0,round=0,gain=0,pts=0;
    run.pay=()=>gain;
    const light=(i,d)=>{lit=i;litT=d;SFX.blip(PADS[i].f,d+.05)};
    const nextRound=()=>{round++;seq.push(Math.floor(Math.random()*4));idx=0;si=0;phase='show';tm=.5};
    const lose=()=>{over=true;SFX.death();run.stop();arcEnd(id,gain,pts,'Raté !')};
    mmAct=k=>{if(over||paused||phase!=='input')return;const i=PADS.findIndex(p=>p.k===k);if(i<0)return;
      light(i,.22);
      if(seq[idx]!==i){phase='dead';tm=.5;SFX.death();return}
      idx++;
      if(idx>=seq.length){gain+=1;pts+=10*round;if(round%5===0){gain+=5;pts+=50*round;SFX.coin()}phase='gap';tm=.9}};
    step=dt=>{
      if(litT>0){litT-=dt;if(litT<=0)lit=-1}
      if(tm>0)tm-=dt;
      const on=Math.max(.24,.52-round*.025),off=Math.max(.1,.2-round*.01);
      if(phase==='intro'&&tm<=0)nextRound();
      else if(phase==='gap'&&tm<=0)nextRound();
      else if(phase==='show'&&tm<=0){if(si>=seq.length){phase='input'}else{light(seq[si],on);si++;tm=on+off}}
      else if(phase==='dead'&&tm<=0){over=true;run.stop();arcEnd(id,gain,pts,'Raté !');return}
      c.fillStyle='#0b0d22';c.fillRect(0,0,W,H);
      PADS.forEach((p,i)=>{const on2=lit===i;c.beginPath();c.arc(CX,CY,RO,p.a0+.04,p.a1-.04);c.arc(CX,CY,RI,p.a1-.04,p.a0+.04,true);c.closePath();
        if(on2){c.shadowColor=p.c;c.shadowBlur=22}
        c.fillStyle=p.c;c.globalAlpha=on2?1:.45;c.fill();c.globalAlpha=1;c.shadowBlur=0;
        const am=(p.a0+p.a1)/2,rm=(RO+RI)/2;c.fillStyle=on2?'#fff':'rgba(255,255,255,.5)';c.font='bold 20px monospace';c.textAlign='center';c.fillText(p.h,CX+Math.cos(am)*rm,CY+Math.sin(am)*rm+7)});
      c.fillStyle='#10132e';c.beginPath();c.arc(CX,CY,RI-6,0,6.283);c.fill();
      c.fillStyle='#e8ecff';c.font='bold 13px monospace';c.textAlign='center';c.fillText('TOUR',CX,CY-10);c.font='bold 24px monospace';c.fillText(String(Math.max(round,1)),CX,CY+16);
      c.font='bold 13px monospace';c.textAlign='left';c.fillStyle='#e8ecff';c.fillText(phase==='input'?'À toi !':phase==='show'||phase==='intro'?'Regarde…':phase==='gap'?'Bravo !':'',10,17);
      c.textAlign='center';c.font='700 15px monospace';c.fillText('Score '+pts,W/2,17);c.font='bold 13px monospace';c.textAlign='right';c.fillStyle='#f4bf4f';c.fillText('+'+gain+' pièces',W-10,17);c.textAlign='left';
    };
  }else if(id==='riff'){
    const LC=['#4be07a','#ff5a6e','#ffd23f','#58a8ff'],LD=['#145a30','#7a1020','#8a6a10','#1a3a90'],LK=['D','F','J','K'],LF=[329.6,392,440,523.3];
    const DF=[{n:'FACILE',g10:1,g25:7,e0:70,f0:2,fmin:1.1,fr:.005,b0:90,bm:50,bs:.35,d0:.32,dmax:.6,dd:400,dt:60,dm:.12,dq:600,run:.1,w:.2,pf:.09,ms:8,wr:2,rp:2.5,rg:1.5},{n:'MOYEN',g10:2,g25:15,e0:60,f0:1.7,fmin:.85,fr:.006,b0:100,bm:75,bs:.45,d0:.42,dmax:.8,dd:300,dt:20,dm:.22,dq:400,run:.16,w:.17,pf:.075,ms:10,wr:3,rp:2,rg:1},{n:'DIFFICILE',g10:3,g25:20,e0:50,f0:1.45,fmin:.65,fr:.007,b0:115,bm:85,bs:.55,d0:.55,dmax:.92,dd:220,dt:10,dm:.35,dq:250,run:.22,w:.14,pf:.06,ms:14,wr:5,rp:1.5,rg:.5}][Math.min(2,state.rfLvl??1)];
    const HY=56,HL=288,CX=180,LT=22,LB=68;
    let gt=0,t=0,energy=DF.e0,combo=0,best=0,hits=0,perf=0,pts=0,notes=[],nextT=2,runLeft=0,runLane=0,runDir=1,lastLane=-1,rep=0,pr=[0,0,0,0],fx=[],jt='',jc='#fff',jT=0,shake=0,gain=0,flash=0;
    run.pay=()=>gain;
    const lw=d=>LT+(LB-LT)*d,lx=(l,d)=>CX+(l-1.5)*lw(d),dy=d=>HY+(HL-HY)*d;
    const fall=()=>Math.max(DF.fmin,DF.f0-gt*DF.fr),bpm=()=>DF.b0+Math.min(DF.bm,gt*DF.bs);
    const fmt=s=>{s=Math.floor(s);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
    const addNote=(l,h)=>notes.push({l,h,s:0});
    const spawn=()=>{while(nextT<gt+fall()+.05){const st=60/bpm()/2;let l;const dens=Math.min(DF.dmax,DF.d0+gt/DF.dd);
        if(runLeft>0){runLane+=runDir;if(runLane<0||runLane>3){runDir*=-1;runLane+=runDir*2}runLeft--;addNote(runLane,nextT)}
        else if(Math.random()<dens){if(Math.random()<DF.run){runLeft=3;runLane=Math.floor(Math.random()*4);runDir=Math.random()<.5?-1:1;addNote(runLane,nextT)}
          else{do{l=Math.floor(Math.random()*4)}while(l===lastLane&&rep>=1&&Math.random()<.7);rep=l===lastLane?rep+1:0;lastLane=l;addNote(l,nextT);
            if(gt>DF.dt&&Math.random()<Math.min(DF.dm,(gt-DF.dt)/DF.dq)){let l2;do{l2=Math.floor(Math.random()*4)}while(l2===l);addNote(l2,nextT)}}}
        nextT+=st}};
    const die=()=>{if(over)return;over=true;SFX.death();run.stop();arcEnd(id,gain,Math.floor(gt),'Tu as tenu '+fmt(gt)+' !')};
    const burst=(l,pf)=>{const x=lx(l,1),y=HL;for(let i=0;i<(pf?14:8);i++){const a=-Math.PI*(.1+Math.random()*.8),v=60+Math.random()*120;fx.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:0,c:i%3?LC[l]:'#fff'})}fx.push({x,y,ring:1,t:0,c:LC[l]})};
    const press=l=>{if(over||paused)return;pr[l]=.14;let n=null;for(const q of notes)if(q.l===l&&!q.s&&Math.abs(q.h-gt)<=DF.w&&(!n||q.h<n.h))n=q;
      if(!n){energy=Math.max(0,energy-DF.wr);combo=0;SFX.blip(110,.05);jt='RATÉ';jc='#ff7a8a';jT=.5;if(energy<=0)die();return}
      const pf=Math.abs(n.h-gt)<=DF.pf;n.s=pf?2:1;hits++;combo++;best=Math.max(best,combo);const mult=1+Math.min(3,Math.floor(combo/10));pts+=(pf?10:5)*mult;if(pf)perf++;energy=Math.min(100,energy+(pf?DF.rp:DF.rg));
      SFX.blip(LF[l],.09);jt=pf?'PARFAIT':'BIEN';jc=pf?'#ffe066':'#9ad4ff';jT=.5;burst(l,pf);if(combo>0&&combo%10===0){SFX.heart();flash=.4}};
    window.__riffDbg=()=>({notes,gt,energy,combo});
    puzAct=k=>{if(typeof k==='number')press(k)};
    ptrAct=(px,py)=>{if(py<HY)return;const d=Math.min(1.2,(py-HY)/(HL-HY)),l=Math.floor((px-CX)/lw(d)+2);if(l>=0&&l<4)press(l)};
    const circ=(x,y,r)=>{c.beginPath();c.arc(x,y,r,0,6.283);c.fill()};
    const note=n=>{const d=1-(n.h-gt)/fall();if(d<0)return;const x=lx(n.l,d),y=dy(d),r=lw(d)*.4;c.save();c.globalAlpha=Math.min(1,d*5);
      c.fillStyle='rgba(0,0,0,.4)';c.beginPath();c.ellipse(x,y+r*.55,r,r*.45,0,0,6.283);c.fill();
      c.fillStyle='#fff';circ(x,y,r);const g=c.createRadialGradient(x-r*.3,y-r*.35,r*.1,x,y,r*.85);g.addColorStop(0,'#fff');g.addColorStop(.3,LC[n.l]);g.addColorStop(1,LD[n.l]);c.fillStyle=g;circ(x,y,r*.84);
      c.fillStyle='rgba(255,255,255,.75)';c.beginPath();c.ellipse(x-r*.3,y-r*.4,r*.26,r*.14,-.5,0,6.283);c.fill();c.restore()};
    step=dt=>{
      gt+=dt;t+=dt;spawn();gain=Math.floor(gt/10)*DF.g10+Math.floor(hits/25)*DF.g25;
      for(const q of notes)if(!q.s&&gt-q.h>DF.w){q.s=-1;energy=Math.max(0,energy-DF.ms);combo=0;SFX.miss();jt='MANQUÉ';jc='#ff5a6e';jT=.6;shake=.18;if(energy<=0){die();return}}
      notes=notes.filter(q=>q.s<=0&&gt-q.h<.55);
      for(let i=0;i<4;i++)pr[i]=Math.max(0,pr[i]-dt);jT=Math.max(0,jT-dt);shake=Math.max(0,shake-dt);flash=Math.max(0,flash-dt);
      fx.forEach(f=>{f.t+=dt;if(!f.ring){f.x+=f.vx*dt;f.y+=f.vy*dt;f.vy+=260*dt}});fx=fx.filter(f=>f.t<(f.ring?.35:.6));
      const bp=60/bpm(),pulse=Math.max(0,1-((gt%bp)/(bp*.5)));
      c.save();if(shake>0)c.translate((Math.random()-.5)*5,(Math.random()-.5)*5);
      const bg=c.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#1c1050');bg.addColorStop(1,'#0a0720');c.fillStyle=bg;c.fillRect(-6,-6,W+12,H+12);
      for(let i=0;i<26;i++){const sx=(i*53)%W,sy=(i*37)%140;c.fillStyle='rgba(255,255,255,'+(.25+.25*Math.sin(t*2+i))+')';c.fillRect(sx,sy,2,2)}
      for(let i=0;i<2;i++){const ox=i?W-30:30,a=Math.sin(t*.8+i*2.2)*.4+(i?.35:-.35);c.fillStyle=i?'rgba(255,120,200,.09)':'rgba(120,200,255,.09)';c.beginPath();c.moveTo(ox-4,0);c.lineTo(ox+4,0);c.lineTo(ox+4+Math.sin(a)*300+60*(i?-1:1)*0,330);c.lineTo(ox-4+Math.sin(a)*300-90,330);c.closePath();c.fill()}
      [[0,1],[W-36,-1]].forEach(([ax])=>{c.fillStyle='#161628';c.fillRect(ax,150,36,150);c.fillStyle='#2a2a46';c.fillRect(ax,150,36,3);c.strokeStyle='#3a3a5e';c.strokeRect(ax+.5,150.5,35,149);[[200,11],[262,9]].forEach(([cy,rr])=>{const R2=rr+pulse*2.2;c.fillStyle='#0a0a16';circ(ax+18,cy,R2+3);c.fillStyle='#34345a';circ(ax+18,cy,R2);c.fillStyle='#1a1a30';circ(ax+18,cy,R2*.45)});c.fillStyle='#ffd23f';c.fillRect(ax+4,156,28,2)});
      const yB=H+6,dB=(yB-HY)/(HL-HY);
      c.fillStyle='#0d1030';c.beginPath();c.moveTo(CX-lw(0)*2,HY);c.lineTo(CX+lw(0)*2,HY);c.lineTo(CX+lw(dB)*2,yB);c.lineTo(CX-lw(dB)*2,yB);c.closePath();c.fill();
      for(let l=0;l<4;l++){const a=(l-2),b=(l-1);c.fillStyle=l%2?'rgba(255,255,255,.035)':'rgba(255,255,255,.07)';if(pr[l]>0){c.fillStyle='rgba(255,255,255,'+(pr[l]/.14*.16)+')'}c.beginPath();c.moveTo(CX+a*lw(0),HY);c.lineTo(CX+b*lw(0),HY);c.lineTo(CX+b*lw(dB),yB);c.lineTo(CX+a*lw(dB),yB);c.closePath();c.fill();
        if(pr[l]>0){const g2=c.createLinearGradient(0,HL-90,0,HL);g2.addColorStop(0,'rgba(255,255,255,0)');g2.addColorStop(1,LC[l]);c.globalAlpha=pr[l]/.14*.5;c.fillStyle=g2;c.beginPath();c.moveTo(lx(l,.6)-lw(.6)/2,dy(.6));c.lineTo(lx(l,.6)+lw(.6)/2,dy(.6));c.lineTo(lx(l,1)+lw(1)/2,HL);c.lineTo(lx(l,1)-lw(1)/2,HL);c.closePath();c.fill();c.globalAlpha=1}}
      c.strokeStyle='#3a4aa8';c.lineWidth=1.5;for(let l=0;l<=4;l++){c.beginPath();c.moveTo(CX+(l-2)*lw(0),HY);c.lineTo(CX+(l-2)*lw(dB),yB);c.stroke()}
      c.strokeStyle='rgba(120,140,255,.35)';c.lineWidth=1;for(let b=Math.ceil(gt/bp);b*bp<gt+fall()+.1;b++){const d=1-(b*bp-gt)/fall();if(d<0||d>dB)continue;const y=dy(d);c.beginPath();c.moveTo(CX-lw(d)*2,y);c.lineTo(CX+lw(d)*2,y);c.stroke()}
      const hz=c.createLinearGradient(0,HY,0,HY+50);hz.addColorStop(0,'#14093a');hz.addColorStop(1,'rgba(20,9,58,0)');c.fillStyle=hz;c.fillRect(CX-lw(0)*2-4,HY-1,lw(0)*4+8,52);
      for(let l=0;l<4;l++){const x=lx(l,1),on=pr[l]>0;c.fillStyle=on?LC[l]:'rgba(8,10,34,.85)';if(on)c.globalAlpha=.35+pr[l]/.14*.4;circ(x,HL,lw(1)*.44);c.globalAlpha=1;c.strokeStyle=LC[l];c.lineWidth=on?4:2.5;c.globalAlpha=on?1:.75;c.beginPath();c.arc(x,HL,lw(1)*.4,0,6.283);c.stroke();c.globalAlpha=1;c.fillStyle=on?'#fff':LC[l];c.font='bold 15px monospace';c.textAlign='center';c.fillText(LK[l],x,HL+40)}
      notes.slice().sort((a,b)=>a.h-b.h).reverse().forEach(note);
      fx.forEach(f=>{if(f.ring){const k=f.t/.35;c.strokeStyle=f.c;c.globalAlpha=1-k;c.lineWidth=3;c.beginPath();c.arc(f.x,f.y,24+k*26,0,6.283);c.stroke();c.globalAlpha=1}else{c.globalAlpha=1-f.t/.6;c.fillStyle=f.c;c.fillRect(f.x-2,f.y-2,4,4);c.globalAlpha=1}});
      if(flash>0){c.fillStyle='rgba(255,224,102,'+flash*.35+')';c.fillRect(0,0,W,H)}
      if(energy<25){c.fillStyle='rgba(255,40,70,'+(.1+.1*Math.sin(t*8))+')';c.fillRect(0,0,W,H)}
      c.restore();
      c.textAlign='left';c.fillStyle='#e8ecff';c.font='bold 13px monospace';c.fillText(fmt(gt),12,20);c.font='9px monospace';c.fillStyle='#8f96c8';c.fillText('TEMPS · '+DF.n,12,31);
      c.fillStyle='#8f96c8';c.textAlign='center';c.fillText('ÉNERGIE',W/2,10);c.fillStyle='#0b0d22';c.fillRect(W/2-62,13,124,9);c.fillStyle=energy>55?'#4be07a':energy>25?'#ffd23f':'#ff5a6e';c.fillRect(W/2-61,14,122*energy/100,7);c.strokeStyle='#3a4aa8';c.strokeRect(W/2-62.5,12.5,125,10);
      c.textAlign='right';c.fillStyle='#ffe066';c.font='bold 13px monospace';c.fillText(combo>1?'COMBO '+combo:'',W-12,20);c.fillStyle='#e8ecff';c.font='10px monospace';c.fillText(pts+' pts · ×'+(1+Math.min(3,Math.floor(combo/10))),W-12,32);
      c.textAlign='center';if(jT>0){c.globalAlpha=Math.min(1,jT*3);c.fillStyle=jc;c.font='bold 18px monospace';c.fillText(jt,W/2,HL-100-(.5-jT)*20);c.globalAlpha=1}
      if(gt<1.8){c.fillStyle='#fff';c.font='bold 16px monospace';c.fillText('PRÊT ?',W/2,150);c.font='11px monospace';c.fillStyle='#cfd8ff';c.fillText('D F J K  ou  ← ↓ ↑ →',W/2,170)}
      setScore(fmt(gt));c.textAlign='left'};
  }else if(id==='mole'){
    const CW=100,X0=30,Y0=50,KL=['A · 7','Z · 8','E · 9','Q · 4','S · 5','D · 6','W · 1','X · 2','C · 3'];
    let lvl=1,gain=0,pts=0,lives=3,hits=0,t=0,spawnT=.8,ms=[],fl=[],streak=0;
    run.pay=()=>gain;
    const upT=()=>Math.max(.55,1.6-lvl*.1),gapT=()=>Math.max(.42,1.05-lvl*.06),maxM=()=>Math.min(4,1+Math.floor(lvl/3));
    const cellC=i=>[X0+(i%3)*CW+CW/2,Y0+Math.floor(i/3)*CW+CW/2];
    const hit=i=>{const m=ms.find(q=>q.i===i&&q.s==='up');if(!m){SFX.blip(180,.05);return}
      m.s='hit';m.h=0;const [cx0,cy0]=cellC(i);
      if(m.sp){const lost=Math.min(2,state.coins);state.coins-=lost;save(true);updateHud();pts=Math.max(0,pts-20);lives--;SFX.hurt();fl.push({x:cx0,y:cy0-30,t:0,tx:'−20 · −2 · ♥',c:'#ff5a6e'});if(lives<=0)die();return}
      hits++;if(m.g){pts+=50;gain+=3;SFX.coin();fl.push({x:cx0,y:cy0-30,t:0,tx:'+50 · +3',c:'#ffe066'})}else{pts+=10;gain+=1;SFX.bounce();fl.push({x:cx0,y:cy0-30,t:0,tx:'+10 · +1',c:'#e8ecff'})}
      if(hits%12===0){lvl++;gain+=5;SFX.heart();fl.push({x:W/2,y:H/2,t:0,tx:'NIVEAU '+lvl,c:'#7dffb0',big:1});if(lvl%5===0&&lives<3){lives++;fl.push({x:W/2,y:H/2+30,t:0,tx:'+1 ♥',c:'#ff7d8c',big:1})}}};
    puzAct=k=>{if(over||paused||typeof k!=='number')return;hit(k)};
    ptrAct=(px,py)=>{const cx=Math.floor((px-X0)/CW),cy=Math.floor((py-Y0)/CW);if(cx<0||cx>2||cy<0||cy>2)return;hit(cy*3+cx)};
    const die=()=>{over=true;SFX.death();run.stop();arcEnd(id,gain,pts,'Perdu !')};
    const mole=(x,yb,p,g,face,sp)=>{ // yb: ligne de sol, p: 0..1 sortie
      const h=46*p,top=yb-h,B=g?'#f4bf4f':'#8a5a34',L=g?'#ffe9a0':'#b07a4a',D=g?'#c98f1d':'#5e3a1e';
      c.fillStyle=D;c.beginPath();c.ellipse(x,yb+2,26,10,0,0,6.283);c.fill();
      c.fillStyle=B;c.beginPath();c.ellipse(x,top+22,24,26,0,Math.PI,0);c.rect(x-24,top+22,48,Math.max(0,yb-top-22+6));c.fill();
      c.fillStyle=L;c.fillRect(x-17,top+10,5,14);c.fillStyle=D;c.fillRect(x+16,top+14,5,18);
      if(face==='hit'){c.strokeStyle='#0b0d22';c.lineWidth=3;[[-10],[10]].forEach(([dx])=>{c.beginPath();c.moveTo(x+dx-4,top+14);c.lineTo(x+dx+4,top+22);c.moveTo(x+dx+4,top+14);c.lineTo(x+dx-4,top+22);c.stroke()})}
      else{c.fillStyle='#fff';c.fillRect(x-14,top+14,8,8);c.fillRect(x+6,top+14,8,8);c.fillStyle='#0b0d22';c.fillRect(x-11,top+17,4,5);c.fillRect(x+9,top+17,4,5)}
      c.fillStyle='#ff9fb0';c.beginPath();c.ellipse(x,top+30,9,7,0,0,6.283);c.fill();c.fillStyle='#7a2a3a';c.fillRect(x-6,top+28,3,3);c.fillRect(x+3,top+28,3,3);
      if(face!=='hit'){c.fillStyle='#fff';c.fillRect(x-5,top+37,4,6);c.fillRect(x+1,top+37,4,6)}
      if(sp){c.fillStyle='#6f7aa8';c.beginPath();c.moveTo(x-24,top+13);c.lineTo(x-14,top-8);c.lineTo(x-7,top+3);c.lineTo(x,top-12);c.lineTo(x+7,top+3);c.lineTo(x+14,top-8);c.lineTo(x+24,top+13);c.closePath();c.fill();
        c.fillStyle='#b9c1ec';[[-14,-8],[0,-12],[14,-8]].forEach(([dx,dy])=>{c.beginPath();c.moveTo(x+dx-4,top+dy+10);c.lineTo(x+dx,top+dy);c.lineTo(x+dx+4,top+dy+10);c.fill()});
        c.fillStyle='#8f9bd8';c.fillRect(x-27,top+9,54,6);c.fillStyle='#d6dcff';c.fillRect(x-27,top+9,54,2);c.fillStyle='#ff5a6e';c.fillRect(x-14,top+15,10,3);c.fillRect(x+4,top+15,10,3)}};
    step=dt=>{
      t+=dt;spawnT-=dt;
      if(spawnT<=0&&ms.filter(q=>q.s!=='gone').length<maxM()){const fr=[0,1,2,3,4,5,6,7,8].filter(i=>!ms.some(q=>q.i===i));if(fr.length){const i=fr[Math.floor(Math.random()*fr.length)];{const rn=Math.random(),ps=.14+Math.min(.1,lvl*.01),pg2=.08+Math.min(.07,lvl*.008);ms.push({i,s:'up',a:0,sp:rn<ps,g:rn>=ps&&rn<ps+pg2,h:0})};spawnT=gapT()*(.8+Math.random()*.5)}else spawnT=.2}
      for(const m of ms){m.a+=dt;if(m.s==='hit'){m.h+=dt;if(m.h>.3)m.s='gone'}else if(m.s==='up'&&m.a>upT()+.3){m.s='gone';if(m.sp){gain++;pts+=20;SFX.coin();fl.push({x:cellC(m.i)[0],y:cellC(m.i)[1]-20,t:0,tx:'+20 · +1',c:'#7dffb0'})}else{lives--;SFX.hurt();fl.push({x:cellC(m.i)[0],y:cellC(m.i)[1]-20,t:0,tx:'✗',c:'#ff5a6e'});if(lives<=0){die();return}}}}
      ms=ms.filter(m=>m.s!=='gone');fl.forEach(f=>f.t+=dt);fl=fl.filter(f=>f.t<.9);
      c.fillStyle='#16301f';c.fillRect(0,0,W,H);c.fillStyle='#1c3b27';for(let i=0;i<14;i++)c.fillRect((i*83)%W,((i*47)%H),22,3);
      c.fillStyle='#0b0d22';c.fillRect(0,0,W,28);
      for(let i=0;i<9;i++){const [x,y]=cellC(i),yb=y+24,m=ms.find(q=>q.i===i);
        c.fillStyle='#2a1a10';c.beginPath();c.ellipse(x,yb,38,14,0,0,6.283);c.fill();
        if(m){const p=m.s==='hit'?1:Math.min(1,m.a/.15,Math.max(0,(upT()+.3-m.a)/.15+0));
          c.save();c.beginPath();c.rect(x-50,y-60,100,yb-(y-60)+0);c.clip();mole(x,yb,Math.max(0,p),m.g,m.s==='hit'?'hit':'',m.sp);c.restore()}
        c.fillStyle='#5e3a1e';c.beginPath();c.ellipse(x,yb+2,38,12,0,0,Math.PI);c.fill();c.fillStyle='#7a4e2a';c.beginPath();c.ellipse(x,yb+2,38,5,0,Math.PI,0);c.fill();
        c.font='bold 10px monospace';c.textAlign='center';c.fillStyle='rgba(232,236,255,.35)';c.fillText(KL[i],x,yb+22)}
      fl.forEach(f=>{c.globalAlpha=1-f.t/.9;c.fillStyle=f.c;c.font=(f.big?'bold 22px':'bold 15px')+' monospace';c.textAlign='center';c.fillText(f.tx,f.x,f.y-f.t*40);c.globalAlpha=1});
      c.font='bold 13px monospace';c.textAlign='left';c.fillStyle='#ff7d8c';c.fillText('♥'.repeat(lives),10,18);c.fillStyle='#e8ecff';c.fillText('N'+lvl,60,18);c.textAlign='center';c.font='700 15px monospace';c.fillText('Score '+pts,W/2,18);c.font='bold 13px monospace';c.textAlign='right';c.fillStyle='#f4bf4f';c.fillText('+'+gain+' pièces',W-10,18);c.textAlign='left'
    };
  }else if(id==='run'){
    const GY=292;
    let dist=0,gain=0,pts=0,bonus=0,t=0,py=0,vy=0,duck=false,onG=true,obs=[],cns=[],nextObs=380,coinsGot=0,passed=0,lastHundred=0,want=false,bg=[],cl2=[];
    for(let i=0;i<26;i++)bg.push([Math.random()*W,Math.random()*190,Math.random()<.3?2:1]);
    for(let i=0;i<4;i++)cl2.push([Math.random()*W,30+Math.random()*80,30+Math.random()*30]);
    const spd=()=>200+Math.min(190,dist/40);
    run.pay=()=>gain;
    ptrAct=()=>{want=true};
    const die=()=>{over=true;SFX.death();run.stop();arcEnd(id,gain,pts,'Perdu !')};
    const spawn=()=>{const r0=Math.random(),x=W+30;
      if(r0<.4)obs.push({k:'crate',x,w:24,h:28,y:GY-28,ok:0});
      else if(r0<.62)obs.push({k:'tall',x,w:24,h:44,y:GY-44,ok:0});
      else if(r0<.8)obs.push({k:'twin',x,w:50,h:28,y:GY-28,ok:0});
      else obs.push({k:'drone',x,w:34,h:20,y:GY-38,ok:0});
      if(Math.random()<.5)cns.push({x:x+90+Math.random()*60,y:GY-30-Math.random()*70,got:0});
      nextObs=dist+240+Math.random()*200+spd()*.25};
    step=dt=>{
      t+=dt;const v=spd();dist+=v*dt;
      const jumpKey=keys.fire||keys.up;
      if(onG&&(jumpKey||want)){vy=-470;onG=false;duck=false;SFX.blip(560,.08)}
      want=false;
      if(!onG){vy+=(jumpKey&&vy<0?1100:2300)*dt;py+=vy*dt;if(py>=0){py=0;vy=0;onG=true}}
      duck=onG&&!!keys.down;
      if(dist>=nextObs)spawn();
      obs.forEach(o=>o.x-=v*dt);cns.forEach(q=>q.x-=v*dt);
      obs=obs.filter(o=>o.x>-70);cns=cns.filter(q=>q.x>-20&&!q.got);
      const PX=60,PW=duck?24:18,PH=duck?16:28,pyT=GY+py-PH,pxL=PX+(duck?-2:0);
      for(const o of obs){if(!o.ok&&o.x+o.w<PX){o.ok=1;passed++;bonus+=5}
        if(pxL+PW-2>o.x+2&&pxL+2<o.x+o.w-2&&pyT+PH-2>o.y+2&&pyT+2<o.y+o.h-2){die();return}}
      for(const q of cns){if(!q.got&&Math.hypot(q.x-(PX+9),q.y-(pyT+PH/2))<20){q.got=1;gain++;bonus+=10;SFX.coin()}}
      const m=Math.floor(dist/40);pts=bonus+m;
      const hund=Math.floor(m/100);if(hund>lastHundred){lastHundred=hund;gain+=3;SFX.heart()}
      // rendu
      const g=c.createLinearGradient(0,0,0,GY);g.addColorStop(0,'#0b0d22');g.addColorStop(1,'#2a2f6a');c.fillStyle=g;c.fillRect(0,0,W,GY);
      c.fillStyle='rgba(255,255,255,.5)';bg.forEach(s2=>{s2[0]-=v*dt*.05*s2[2];if(s2[0]<0)s2[0]+=W;c.fillRect(s2[0],s2[1],s2[2],s2[2])});
      c.fillStyle='rgba(143,150,200,.18)';cl2.forEach(q=>{q[0]-=v*dt*.12;if(q[0]<-80)q[0]=W+40;c.fillRect(q[0],q[1],q[2]*2,8);c.fillRect(q[0]+8,q[1]-6,q[2],6)});
      c.fillStyle='#1c2150';for(let i=0;i<5;i++){const hx=((i*130-(dist*.2)%650)+650)%650-120;c.beginPath();c.moveTo(hx,GY);c.lineTo(hx+70,GY-60-i%2*20);c.lineTo(hx+140,GY);c.fill()}
      c.fillStyle='#3a4392';c.fillRect(0,GY,W,H-GY);c.fillStyle='#5560c8';c.fillRect(0,GY,W,3);c.fillStyle='#2a3270';for(let i=0;i<12;i++){const gx=((i*40-dist)%480+480)%480-40;c.fillRect(gx,GY+12+(i%3)*10,18,3)}
      cns.forEach(q=>{c.fillStyle='#f4bf4f';c.beginPath();c.arc(q.x,q.y,7,0,7);c.fill();c.fillStyle='#fff3a8';c.fillRect(q.x-4,q.y-4,3,3);c.fillStyle='#b8860b';c.fillRect(q.x-1,q.y-4,2,8)});
      obs.forEach(o=>{
        if(o.k==='drone'){const bob=Math.sin(t*10+o.x*.05)*2;c.fillStyle='#ff5a6e';c.fillRect(o.x+4,o.y+4+bob,26,12);c.fillStyle='#ff9aa8';c.fillRect(o.x+4,o.y+4+bob,26,3);c.fillStyle='#0b0d22';c.fillRect(o.x+8,o.y+8+bob,6,4);c.fillStyle='#ffe066';c.fillRect(o.x+9,o.y+9+bob,3,2);c.fillStyle='#8f96c8';c.fillRect(o.x,o.y+1+bob,34,2);c.fillRect(o.x+14,o.y-2+bob,6,3)}
        else{const n=o.k==='twin'?2:1,cw=o.w/n;for(let k2=0;k2<n;k2++){const bx=o.x+k2*cw,bh=o.k==='tall'?o.h:o.h;c.fillStyle='#8a5a34';c.fillRect(bx,o.y,cw,bh);c.fillStyle='#b07a4a';c.fillRect(bx,o.y,cw,3);c.fillRect(bx,o.y,3,bh);c.fillStyle='#5e3a1e';c.fillRect(bx+cw-3,o.y,3,bh);c.fillRect(bx,o.y+bh-3,cw,3);c.strokeStyle='#5e3a1e';c.lineWidth=2;c.beginPath();for(let yy=o.y+14;yy<o.y+bh-2;yy+=22){c.moveTo(bx+3,yy-12);c.lineTo(bx+cw-3,yy+8);c.moveTo(bx+cw-3,yy-12);c.lineTo(bx+3,yy+8)}c.stroke()}}});
      // joueur
      const X=PX,Y=GY+py,run1=Math.sin(t*22)>0,S=RUNSK[state.runSkin||0]||RUNSK[0];
      const acc=(hx,ht,hw)=>{if(S.acc==='ant'){c.fillStyle='#e8ecff';c.fillRect(hx+6,ht-3,2,3);c.fillStyle='#ff5a6e';c.fillRect(hx+5,ht-5,4,2)}
        else if(S.acc==='band'){c.fillStyle='#ff5a6e';c.fillRect(hx,ht+3,hw,3);c.fillRect(hx-6,ht+4+(run1?0:2),7,2)}
        else if(S.acc==='helm'){c.strokeStyle='rgba(255,255,255,.75)';c.lineWidth=2;c.strokeRect(hx-1,ht-2,hw+2,13);c.fillStyle='#ffd23f';c.fillRect(hx+hw-3,ht-5,2,3)}
        else if(S.acc==='dino'){c.fillStyle=S.s;[3,7,11].forEach(o=>{c.beginPath();c.moveTo(hx+o,ht);c.lineTo(hx+o+2,ht-5);c.lineTo(hx+o+4,ht);c.fill()});c.fillRect(hx-6,ht+14,7,4)}
        else if(S.acc==='bunny'){c.fillStyle=S.h;c.fillRect(hx+2,ht-12,4,12);c.fillRect(hx+hw-6,ht-12,4,12);c.fillStyle='#ff8fb8';c.fillRect(hx+3,ht-10,2,8);c.fillRect(hx+hw-5,ht-10,2,8);c.fillStyle='#fff';c.fillRect(hx-5,ht+17,6,6)}
        else{c.fillStyle=S.h;c.beginPath();c.moveTo(hx,ht);c.lineTo(hx+1,ht-6);c.lineTo(hx+6,ht);c.fill();c.beginPath();c.moveTo(hx+hw-6,ht);c.lineTo(hx+hw-1,ht-6);c.lineTo(hx+hw,ht);c.fill();c.fillStyle=S.b;c.fillRect(hx-5,ht+12,3,10);c.fillRect(hx-5,ht+10,5,3)}};
      if(duck){c.fillStyle=S.b;c.fillRect(X-2,Y-14,26,12);c.fillStyle=S.l;c.fillRect(X-2,Y-14,26,3);c.fillStyle=S.h;c.fillRect(X+8,Y-16,16,10);c.fillStyle=S.v;c.fillRect(X+14,Y-14,9,5);c.fillStyle=S.e;c.fillRect(X+19,Y-13,3,3);c.fillStyle=S.s;c.fillRect(X,Y-4,8,4);c.fillRect(X+12,Y-4,8,4);acc(X+8,Y-16,16)}
      else{c.fillStyle=S.s;if(onG){c.fillRect(X+4,Y-6+(run1?0:-3),6,6);c.fillRect(X+12,Y-6+(run1?-3:0),6,6)}else{c.fillRect(X+3,Y-8,6,7);c.fillRect(X+13,Y-5,6,5)}
        c.fillStyle=S.b;c.fillRect(X+2,Y-20,16,14);c.fillStyle=S.l;c.fillRect(X+2,Y-20,16,3);c.fillStyle=S.h;c.fillRect(X+3,Y-30,14,11);c.fillStyle=S.v;c.fillRect(X+8,Y-27,9,5);c.fillStyle=S.e;c.fillRect(X+13,Y-26,3,3);acc(X+3,Y-30,14)}
      c.font='bold 13px monospace';c.textAlign='left';c.fillStyle='#e8ecff';c.fillText(m+' m',10,20);c.textAlign='center';c.font='700 15px monospace';c.fillText('Score '+pts,W/2,20);c.font='bold 13px monospace';c.textAlign='right';c.fillStyle='#f4bf4f';c.fillText('+'+gain+' pièces',W-10,20);c.textAlign='left'
    };
  }else if(id==='def'){
    const GY=326,CX=[30,80,130,230,280,330],CAN=180,DSK=DEFSK[state.defSk||0];
    let lvl=1,gain=0,pts=0,kills=0,lives=3,cap=12,wt=15,bn=0,fireT=0,rel=0,relT=0,hf=0,cx=W/2,cy=160,cities=CX.map(x=>({x,alive:1,sm:0})),em=[],pm=[],ex=[],fx=[],spawnLeft=0,spT=0,amm=0,mode='play',tm=0,t=0,msg='',stars=[],dead=0;
    cv.style.cursor='none';run.pay=()=>gain;
    for(let i=0;i<60;i++)stars.push([Math.random()*W,30+Math.random()*250,Math.random()<.2?2:1,Math.random()*6]);
    const wave=()=>{spawnLeft=1e9;wt=15+(lvl-1)*5;spT=.8;cap=12;if(lvl===1)amm=cap;else if(amm<cap)rel=2;em=[];pm=[];mode='play'};
    wave();
    const spawn=(x0,y0,v,kind)=>{const T=cities.map(q=>q.x);T.push(CAN);const tx=T[Math.floor(Math.random()*T.length)],d=Math.hypot(tx-x0,GY-y0);
      let k=kind||'n';if(!kind){const r=Math.random();if(lvl>=4&&r<.17)k='z';else if(lvl>=3&&r<.34)k='b';else if(lvl>=2&&r<.54)k='f'}
      const vv=k==='f'?v*1.9:k==='b'?v*.72:v;
      return {sx:x0,sy:y0,x:x0,y:y0,vx:x0,vy:y0,tx,ty:GY,dx:(tx-x0)/d,dy:(GY-y0)/d,v:vv,k,hp:k==='b'?2:1,ph:Math.random()*6,tr:[],sp:(k==='n'&&lvl>=3&&y0<60&&Math.random()<.3)?y0+70+Math.random()*80:0}};
    const fire=()=>{if(over||paused||mode!=='play')return;if(amm<=0){SFX.blip(150,.05);return}rel=0;amm--;const sx=CAN,sy=GY-14,d=Math.hypot(cx-sx,cy-sy)||1;pm.push({sx,sy,x:sx,y:sy,tx:cx,ty:cy,dx:(cx-sx)/d,dy:(cy-sy)/d,v:310});SFX.piou&&SFX.piou()};
    puzAct=k=>{if(k==='fire')fire();else if(k==='reload'&&!over&&!paused&&mode==='play'&&amm<cap&&!rel){rel=1;relT=.25;SFX.blip(300,.05)}};
    ptrMove=(x,y)=>{cx=Math.max(8,Math.min(W-8,x));cy=Math.max(34,Math.min(GY-24,y))};
    ptrAct=(x,y)=>{ptrMove(x,y);fire()};
    const rad=e=>e.t<.35?e.m*e.t/.35:e.m*(1-(e.t-.35)/.5);
    step=dt=>{
      t+=dt;
      const sp=210*dt;if(keys.left)cx-=sp;if(keys.right)cx+=sp;if(keys.up)cy-=sp;if(keys.down)cy+=sp;cx=Math.max(8,Math.min(W-8,cx));cy=Math.max(34,Math.min(GY-24,cy));
      if(hf>0)hf-=dt;
      if(mode==='clear'&&amm<cap&&!rel){rel=2;relT=.1}
      if(rel){if(amm>=cap){rel=0}else{relT-=dt;if(relT<=0){amm++;SFX.blip(rel===2?520:380,.04);relT=rel===2?.1:.3;if(amm>=cap)rel=0}}}
      if(mode==='play'){
        spT-=dt;wt-=dt;if(spawnLeft>0&&spT<=0){const n=lvl>=2&&Math.random()<.3?2:1;for(let i=0;i<n&&spawnLeft>0;i++){em.push(spawn(10+Math.random()*(W-20),28,Math.min(85,24+lvl*4)*(.85+Math.random()*.3)));spawnLeft--}spT=Math.max(.45,1.5-lvl*.08)*(.6+Math.random()*.8)}
        pm.forEach(m=>{m.x+=m.dx*m.v*dt;m.y+=m.dy*m.v*dt;if(Math.hypot(m.x-m.sx,m.y-m.sy)>=Math.hypot(m.tx-m.sx,m.ty-m.sy)){m.done=1;ex.push({x:m.tx,y:m.ty,t:0,m:36});SFX.crack&&SFX.crack()}});pm=pm.filter(m=>!m.done);
        em.forEach(m=>{m.x+=m.dx*m.v*dt;m.y+=m.dy*m.v*dt;{const o=m.k==='z'?Math.sin(t*2.8+m.ph)*20*Math.min(1,Math.max(0,m.ty-m.y)/90)*Math.min(1,(m.y-m.sy)/40):0;m.vx=m.x-m.dy*o;m.vy=m.y+m.dx*o;if(m.k==='z'){m.tr.push([m.vx,m.vy]);if(m.tr.length>45)m.tr.shift()}}
          if(m.sp&&m.y>=m.sp){m.sp=0;for(let i=0;i<2;i++)em.push(spawn(m.x,m.y,m.v,'n'));SFX.blip(500,.05)}
          if(m.y>=m.ty){m.hit=1;ex.push({x:m.tx,y:GY-4,t:0,m:28,bad:1});const q=cities.find(q=>q.x===m.tx);if(q){q.sm=2.5;q.fl=1.2;q.dm=Math.min(3,(q.dm||0)+1)}lives--;hf=.45;SFX.hurt();fx.push({x:m.tx,y:GY-30,t:0,tx:'−1 vie',c:'#ff7d8c'})}});
        em.forEach(m=>{if(m.hit)return;for(const e of ex){if(e.bad)continue;if(Math.hypot(m.vx-e.x,m.vy-e.y)<rad(e)+2+(m.k==='b'?4:0)){
          if(!m.seen)m.seen=new Set();if(m.seen.has(e))continue;m.seen.add(e);m.hp--;
          if(m.hp>0){SFX.hurt&&SFX.hurt();fx.push({x:m.vx,y:m.vy,t:0,tx:'1/2',c:'#ffb347'});continue}
          m.hit=1;kills++;const pv=m.k==='b'?25:m.k==='n'?10:15;pts+=pv;fx.push({x:m.vx,y:m.vy,t:0,tx:'+'+pv});ex.push({x:m.vx,y:m.vy,t:0,m:m.k==='b'?30:22});if(kills%10===0){gain++;SFX.coin();fx.push({x:m.vx,y:m.vy-14,t:0,tx:'+1 pièce',c:'#ffe066'})}else SFX.crack&&SFX.crack();break}}});
        em=em.filter(m=>!m.hit);
        if(lives<=0){mode='over';tm=1.4;msg='Plus de vies !';SFX.death&&SFX.death()}
        else if(wt<=0){em.forEach(m=>ex.push({x:m.x,y:m.y,t:0,m:20,bad:1}));em=[];pm=[];mode='clear';tm=Math.max(2.4,(cap-amm)*.1+.8);bn=3+lives+3*Math.floor(lvl/5);gain+=bn;pts+=lives*100+amm*5;msg='Vague '+lvl+' terminée !';SFX.heart()}
      }else if(mode==='clear'){tm-=dt;if(tm<=0){lvl++;wave()}}
      else if(mode==='over'){tm-=dt;if(tm<=0){over=true;run.stop();arcEnd(id,gain,pts,msg);return}}
      ex.forEach(e=>e.t+=dt);ex=ex.filter(e=>e.t<.85);fx.forEach(f=>f.t+=dt);fx=fx.filter(f=>f.t<.8);cities.forEach(q=>{if(q.sm>0)q.sm-=dt*.4;if(q.fl>0)q.fl-=dt});
      // décor
      const gr=c.createLinearGradient(0,0,0,GY);gr.addColorStop(0,'#070820');gr.addColorStop(1,'#2a1a4a');c.fillStyle=gr;c.fillRect(0,0,W,H);
      stars.forEach(s=>{c.fillStyle=Math.sin(t*2+s[3])>.3?'#fff':'#8f96c8';c.fillRect(s[0],s[1],s[2],s[2])});
      c.fillStyle='#161230';c.beginPath();c.moveTo(0,GY);for(let x=0;x<=W;x+=20)c.lineTo(x,GY-8-Math.abs(Math.sin(x*.05))*10);c.lineTo(W,GY);c.fill();
      c.fillStyle='#1d1a3a';c.fillRect(0,GY,W,H-GY);c.fillStyle='#3a2f66';c.fillRect(0,GY,W,3);
      const flame=(fx0,fy0,sz)=>{const f=1+Math.sin(t*14+fx0*1.7)*.25;c.fillStyle='#ff5a1f';c.beginPath();c.moveTo(fx0-sz,fy0);c.lineTo(fx0+Math.sin(t*9+fx0)*1.2,fy0-sz*2.3*f);c.lineTo(fx0+sz,fy0);c.fill();c.fillStyle='#ffb347';c.beginPath();c.moveTo(fx0-sz*.6,fy0);c.lineTo(fx0,fy0-sz*1.6*f);c.lineTo(fx0+sz*.6,fy0);c.fill();c.fillStyle='#fff3a8';c.fillRect(fx0-1,fy0-sz*.7,2,sz*.7)};
      const smoke=(sx,sy,n,h,a)=>{for(let k=0;k<n;k++){const ph=((t*14+k*h/n)%h)/h;c.globalAlpha=Math.max(0,a*(1-ph));c.fillStyle=ph<.3?'#3a3648':'#6a667a';const sz=3+ph*8;c.fillRect(sx+Math.sin(t*1.6+k*2.3)*5*ph*3-sz/2,sy-ph*h,sz,sz)}c.globalAlpha=1};
      cities.forEach((q,i)=>{const x=q.x,L=Math.min(3,3-Math.max(0,lives)+((q.dm||0)>0?1:0)),hs=[[-12,12,14],[-4,10,22],[4,9,16]];
        if(L<3){hs.forEach(([ox,w,h],j)=>{const hh=L===0?h:L===1?h-(j===1?4:1):h-(j===1?10:j===0?5:6),bx=x+ox,dk=[.12,.3,.55][L];
          c.fillStyle='#4aa8d8';c.fillRect(bx,GY-hh,w,hh);c.fillStyle='#8fe1ff';c.fillRect(bx,GY-hh,w,2);c.fillStyle='#2a6a98';c.fillRect(bx+w-2,GY-hh,2,hh);
          for(let wy=GY-hh+5;wy<GY-3;wy+=5)for(let wx=bx+2;wx<bx+w-3;wx+=4){c.fillStyle=((wx*7+wy*13+i*5)%100)/100>dk?'#ffe066':'#2a6a98';c.fillRect(wx,wy,2,2)}
          if(L>=1){c.fillStyle='#10304a';c.fillRect(bx+3,GY-hh+4,1,4);c.fillRect(bx+4,GY-hh+8,1,3);c.fillRect(bx+2,GY-hh+11,1,2)}
          if(L===2){c.fillStyle='#14102a';c.fillRect(bx+1+j*2,GY-hh,4,3);c.fillRect(bx+w-4,GY-hh,3,2);c.fillStyle='rgba(20,16,30,.55)';c.fillRect(bx,GY-hh+3,w,5);c.fillStyle='#10304a';c.fillRect(bx+w-6,GY-hh+9,4,5)}})}
        else{c.fillStyle='#14102a';c.fillRect(x-13,GY-4,27,4);c.fillStyle='#2a2838';c.fillRect(x-12,GY-7,25,3);c.fillRect(x-10,GY-10,9,3);c.fillRect(x+2,GY-9,8,2);c.fillRect(x-5,GY-13,4,3);
          c.fillStyle='#4a4658';c.fillRect(x-12,GY-7,25,1);c.fillRect(x-10,GY-10,9,1);c.fillStyle='#6a4a3a';c.fillRect(x+7,GY-15,1,7);c.fillRect(x+7,GY-15,4,1);c.fillStyle='#10304a';c.fillRect(x-8,GY-6,4,2);c.fillRect(x+4,GY-8,3,2)}
        if(L===1)smoke(x-2,GY-14,2,26,.5);
        if(L===2){flame(x-6,GY-9,3);flame(x+7,GY-13,2.4);smoke(x,GY-12,4,40,.65)}
        if(L===3){flame(x-8,GY-6,4);flame(x+1,GY-10,5);flame(x+9,GY-4,3.5);smoke(x-6,GY-12,5,64,.85);smoke(x+6,GY-10,5,74,.85);
          for(let k=0;k<4;k++){const ph=((t*22+k*11)%44)/44;c.globalAlpha=1-ph;c.fillStyle=k%2?'#ffb347':'#ff5a1f';c.fillRect(x-9+k*6+Math.sin(t*3+k)*3,GY-10-ph*34,2,2)}c.globalAlpha=1}
        if(q.sm>0&&L<2)smoke(x,GY-16,3,30,Math.min(1,q.sm));
        if(q.fl>0){c.globalAlpha=Math.min(1,q.fl);c.fillStyle='#ffb347';c.beginPath();c.arc(x,GY-10,6+16*q.fl/1.2,0,7);c.fill();c.fillStyle='#fff3a8';c.beginPath();c.arc(x,GY-10,3+8*q.fl/1.2,0,7);c.fill();c.globalAlpha=1}});
      // canon
      {const ang=Math.atan2(cy-(GY-14),cx-CAN),S=DSK;
        c.fillStyle=S.b;c.beginPath();c.moveTo(CAN-17,GY);c.lineTo(CAN-10,GY-12);c.lineTo(CAN+10,GY-12);c.lineTo(CAN+17,GY);c.fill();c.fillStyle=S.b2;c.fillRect(CAN-10,GY-12,20,2);c.fillRect(CAN-13,GY-6,26,1);
        c.save();c.translate(CAN,GY-14);c.rotate(ang);const bars=S.twin?[-3.5,3.5]:[0],bw=S.twin?S.w/2:S.w;
        bars.forEach(o=>{c.fillStyle=S.bar;c.fillRect(0,o-bw/2,S.len,bw);c.fillStyle=S.bar2;c.fillRect(0,o+bw/2-1.5,S.len,1.5);c.fillStyle=S.tip;c.fillRect(S.len-3,o-bw/2,3,bw)});
        if(S.glow){c.globalAlpha=.35+.2*Math.sin(t*8);c.fillStyle=S.tip;c.beginPath();c.arc(S.len+2,0,6,0,7);c.fill();c.globalAlpha=1}
        c.restore();c.fillStyle=S.t;c.beginPath();c.arc(CAN,GY-14,6,0,7);c.fill();c.fillStyle='rgba(255,255,255,.7)';c.fillRect(CAN-3,GY-18,3,3)}
      // missiles ennemis
      em.forEach(m=>{const k=m.k;let col='rgba(255,90,70,.75)',lw=2;if(k==='f'){col='rgba(255,210,80,.85)';lw=1.5}else if(k==='b'){col='rgba(200,40,40,.85)';lw=4}else if(k==='z'){col='rgba(210,110,255,.8)'}
        c.strokeStyle=col;c.lineWidth=lw;c.beginPath();if(k==='z'){m.tr.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]))}else{c.moveTo(m.sx,m.sy);c.lineTo(m.vx,m.vy)}c.stroke();
        const r=k==='b'?5:2;c.fillStyle=k==='f'?'#fff3a8':k==='z'?'#e8b0ff':k==='b'?(m.hp>1?'#ff7a3a':'#ffd23f'):'#ffe066';c.fillRect(m.vx-r,m.vy-r,r*2,r*2);c.fillStyle='#fff';c.fillRect(m.vx-r/2,m.vy-r/2,r,r);
        if(k==='b'){c.strokeStyle='#ffd23f';c.lineWidth=1;c.strokeRect(m.vx-r-2,m.vy-r-2,r*2+4,r*2+4)}});
      // missiles du joueur
      pm.forEach(m=>{c.strokeStyle='rgba(90,209,255,.8)';c.lineWidth=2;c.beginPath();c.moveTo(m.sx,m.sy);c.lineTo(m.x,m.y);c.stroke();c.fillStyle='#fff';c.fillRect(m.x-2,m.y-2,4,4);c.strokeStyle='#5ad1ff';c.lineWidth=1;c.strokeRect(m.tx-3,m.ty-3,6,6)});
      // explosions
      ex.forEach(e=>{const r=Math.max(1,rad(e));c.globalAlpha=.9;c.fillStyle=e.bad?'#ff5a1f':'#ff9f3a';c.beginPath();c.arc(e.x,e.y,r,0,7);c.fill();c.fillStyle=e.bad?'#ffb347':'#ffe066';c.beginPath();c.arc(e.x,e.y,r*.68,0,7);c.fill();c.fillStyle='#fff3a8';c.beginPath();c.arc(e.x,e.y,r*.34,0,7);c.fill();c.globalAlpha=1});
      fx.forEach(f=>{c.globalAlpha=1-f.t/.8;c.fillStyle=f.c||'#e8ecff';c.font='bold 12px monospace';c.textAlign='center';c.fillText(f.tx,f.x,f.y-10-f.t*24);c.globalAlpha=1;c.textAlign='left'});
      // viseur
      c.strokeStyle='#ffe066';c.lineWidth=2;c.beginPath();c.arc(cx,cy,10,0,7);c.moveTo(cx-17,cy);c.lineTo(cx-5,cy);c.moveTo(cx+5,cy);c.lineTo(cx+17,cy);c.moveTo(cx,cy-17);c.lineTo(cx,cy-5);c.moveTo(cx,cy+5);c.lineTo(cx,cy+17);c.stroke();c.fillStyle='#ff5a6e';c.fillRect(cx-1,cy-1,3,3);
      // HUD
      c.fillStyle='#0b0d22';c.fillRect(0,0,W,26);c.font='bold 13px monospace';c.textAlign='left';c.fillStyle='#e8ecff';c.fillText('Vague '+lvl,10,18);c.textAlign='center';c.font='700 15px monospace';c.fillText('Score '+pts,W/2+8,18);c.font='bold 13px monospace';c.textAlign='right';c.fillStyle='#f4bf4f';c.fillText('+'+gain+' pièces',W-10,18);c.textAlign='left';
      if(mode==='play'){c.globalAlpha=.85;c.font='bold 34px monospace';c.textAlign='center';c.fillStyle=wt<4?'#ff7d8c':'#ffe066';c.fillText(Math.max(0,Math.ceil(wt)),W/2,66);c.globalAlpha=1;c.font='11px monospace';c.fillStyle='#8f96c8';c.fillText('à survivre',W/2,80);c.textAlign='left'}
      if(hf>0){c.fillStyle='rgba(255,60,80,'+(hf/.45*.28)+')';c.fillRect(0,26,W,H-26)}
      for(let i=0;i<cap;i++){const on=i<amm;c.fillStyle=on?'#5ad1ff':'#2a2a4a';c.fillRect(12+i*13,GY+13,7,12);if(on){c.fillStyle='#cfeeff';c.fillRect(12+i*13,GY+13,2,12)}}
      c.fillStyle='#8f96c8';c.font='11px monospace';if(rel&&mode==='play'){c.fillStyle='#8f96c8';c.font='11px monospace';c.fillText('Rechargement…',176,H-8)}
      c.font='bold 18px monospace';c.textAlign='right';c.fillStyle='#ff7d8c';c.fillText('♥'.repeat(Math.max(0,lives)),W-12,H-8);c.textAlign='left';
      if(mode==='clear'||mode==='over'){c.fillStyle='rgba(11,13,34,.75)';c.fillRect(0,H/2-34,W,68);c.textAlign='center';c.fillStyle=mode==='over'?'#ff7d8c':'#7dffb0';c.font='bold 22px monospace';c.fillText(msg,W/2,H/2-6);if(mode==='clear'){c.fillStyle='#ffe066';c.font='bold 14px monospace';c.fillText('Vies restantes : '+lives+'   +'+bn+' pièces',W/2,H/2+18)}c.textAlign='left'}
    };
  }else if(id==='pin'){
    const BR=6,GRAV=560;
    let gate=false,tb=0,pts=0,balls=3,mult=1,t=0,pw=0,lp=0,rp=0,stuck=0,msg='',msgT=0,fx=[],reset=0,hold=0;
    let ball={x:329,y:326,vx:0,vy:0,s:'pl'};
    const fl=[{px:118,py:318,L:46,th:.56,w:0,d:1},{px:222,py:318,L:46,th:.56,w:0,d:-1}];
    const MP=PINMAPS[state.pinMap||0]||PINMAPS[0];
    const tg=MP.t.map(x=>({x,hit:0}));
    const bmp=MP.b.map((q,j)=>({x:q[0],y:q[1],r:q[2],l:0,c:PINCOL[j%PINCOL.length]}));
    const SEG=[];const seg=(a,b,c2,d,rs,k)=>SEG.push({a,b,c:c2,d,rs:rs||.5,k:k||0});
    let pv=null;for(let i=0;i<=24;i++){const x=22+316*i/24,u=(x-180)/158,y=144-100*Math.sqrt(Math.max(0,1-u*u));if(pv)seg(pv[0],pv[1],x,y,.45);pv=[x,y]}
    seg(22,144,22,262);seg(338,144,338,338);seg(318,176,318,336);seg(318,338,338,338);
    MP.s.forEach(q=>seg(q[0],q[1],q[2],q[3],q[4]));
    seg(22,256.8,120.3,314.1,.3);seg(318,256.8,219.7,314.1,.3);
    seg(58,228,104,278,1.25,1);seg(282,228,236,278,1.25,1);
    run.pay=()=>Math.floor(pts/500)+tb*5;
    const GATE={a:318,b:176,c:338,d:150,rs:.4,k:0};
    const launchBall=()=>{gate=false;ball={x:329,y:326,vx:0,vy:0,s:'pl'};pw=0};
    const say=m=>{msg=m;msgT=1.6};
    const hitSeg=(S,vsx,vsy)=>{const dx=S.c-S.a,dy=S.d-S.b,l2=dx*dx+dy*dy;let u=((ball.x-S.a)*dx+(ball.y-S.b)*dy)/l2;u=Math.max(0,Math.min(1,u));const px=S.a+dx*u,py=S.b+dy*u;let nx=ball.x-px,ny=ball.y-py,d=Math.hypot(nx,ny);const rr=BR+(S.th||1);if(d>=rr||d===0)return false;nx/=d;ny/=d;ball.x=px+nx*rr;ball.y=py+ny*rr;
      const vx=ball.vx-(vsx||0),vy=ball.vy-(vsy||0),vn=vx*nx+vy*ny;if(vn<0){ball.vx-=(1+S.rs)*vn*nx;ball.vy-=(1+S.rs)*vn*ny}return true};
    const kick=(sp)=>{const v=Math.hypot(ball.vx,ball.vy);if(v<sp&&v>0){ball.vx*=sp/v;ball.vy*=sp/v}};
    const addP=(n)=>{pts+=n*mult;};
    puzAct=k=>{};
    const pset={};let mb=0;
    const pd=e=>{if(paused||over)return;if(e.pointerType==='mouse'){mb=e.buttons&3;e.preventDefault();return}const r=cv.getBoundingClientRect();pset[e.pointerId]=(e.clientX-r.left)<r.width/2?0:1;e.preventDefault()};
    const pm=e=>{if(e.pointerType==='mouse')mb=e.buttons&3};
    const pu=e=>{if(e.pointerType==='mouse')mb=e.buttons&3;else delete pset[e.pointerId]};
    const pl2=e=>{if(e.pointerType==='mouse')mb=0;else delete pset[e.pointerId]};
    cv.addEventListener('pointerdown',pd);cv.addEventListener('pointermove',pm);cv.addEventListener('pointerup',pu);cv.addEventListener('pointercancel',pl2);cv.addEventListener('pointerleave',pl2);
    cv.addEventListener('contextmenu',e=>e.preventDefault());
    step=dt=>{
      t+=dt;if(msgT>0)msgT-=dt;
      const pv=Object.values(pset),lk=keys.left||(mb&1)>0||pv.includes(0),rk=keys.right||(mb&2)>0||pv.includes(1),fk=keys.fire||(ball.s==='pl'&&pv.length>0);
      if(reset>0){reset-=dt;if(reset<=0){tg.forEach(q=>q.hit=0)}}
      const N=6,h=dt/N;
      for(let s=0;s<N;s++){
        fl.forEach((f,i)=>{const on=i?rk:lk,tgt=on?-.5:.56,sp=17*h;f.w=0;if(f.th>tgt){f.th=Math.max(tgt,f.th-sp);f.w=-17}else if(f.th<tgt){f.th=Math.min(tgt,f.th+sp);f.w=17}});
        if(ball.s==='pl'){
          if(fk){pw=Math.min(1,pw+dt/N/1.0)}
          else if(pw>0){ball.s='play';ball.vy=-(560+pw*520);ball.vx=0;pw=0;SFX.blip(160,.1)}
          ball.y=326+(ball.s==='pl'?pw*10:0);continue}
        ball.vy+=GRAV*h;const sp0=Math.hypot(ball.vx,ball.vy);if(sp0>950){ball.vx*=950/sp0;ball.vy*=950/sp0}
        ball.x+=ball.vx*h;ball.y+=ball.vy*h;
        SEG.forEach(S=>{if(hitSeg(S)){if(S.k){kick(330);addP(10);SFX.blip(620,.04);S.l=.15}}});
        if(!gate&&ball.x<312&&ball.y<190)gate=true;
        if(gate)hitSeg(GATE);
        fl.forEach(f=>{const tx=f.px+f.d*Math.cos(f.th)*f.L,ty=f.py+Math.sin(f.th)*f.L;
          const S={a:f.px,b:f.py,c:tx,d:ty,rs:.42,th:5};const dx=tx-f.px,dy=ty-f.py,l2=dx*dx+dy*dy;let u=((ball.x-f.px)*dx+(ball.y-f.py)*dy)/l2;u=Math.max(0,Math.min(1,u));const cx2=f.px+dx*u,cy2=f.py+dy*u,rx=cx2-f.px,ry=cy2-f.py;
          const vsx=f.d>0?-f.w*ry:f.w*ry,vsy=f.d>0?f.w*rx:-f.w*rx;if(hitSeg(S,vsx,vsy)&&Math.abs(f.w)>0)SFX.blip(300,.04)});
        bmp.forEach(b=>{const dx=ball.x-b.x,dy=ball.y-b.y,d=Math.hypot(dx,dy),rr=BR+b.r;if(d<rr&&d>0){const nx=dx/d,ny=dy/d;ball.x=b.x+nx*rr;ball.y=b.y+ny*rr;const vn=ball.vx*nx+ball.vy*ny;if(vn<0){ball.vx-=1.9*vn*nx;ball.vy-=1.9*vn*ny}kick(300);b.l=.22;addP(100);SFX.blip(760+Math.random()*200,.05);fx.push({x:b.x,y:b.y-b.r-4,t:0,tx:'+'+(100*mult)})}});
        tg.forEach(q=>{if(q.hit)return;const S={a:q.x-13,b:76,c:q.x+13,d:76,rs:.55,th:4};if(hitSeg(S)){q.hit=1;addP(200);SFX.coin();fx.push({x:q.x,y:62,t:0,tx:'+'+(200*mult)});if(tg.every(z=>z.hit)){addP(1000);tb++;mult=Math.min(5,mult+1);say('3 cibles ! +5 pièces');reset=1.2;SFX.heart()}}});
        // retour dans le couloir
        if(ball.x>318&&ball.y>322&&Math.hypot(ball.vx,ball.vy)<60){ball.s='pl';ball.vx=ball.vy=0;pw=0}
        if(ball.y<30){ball.y=30;ball.vy=Math.abs(ball.vy)}
        if(ball.y>358){balls--;SFX.hurt();if(balls<=0){over=true;run.stop();arcEnd(id,Math.floor(pts/500)+tb*5,pts,'Partie terminée !');return}mult=1;tg.forEach(q=>q.hit=0);launchBall();say('Bille perdue');break}
      }
      if(over)return;
      const spd=Math.hypot(ball.vx,ball.vy);if(ball.s==='play'&&spd<12&&ball.y<335){stuck+=dt;if(stuck>2){ball.vx=(Math.random()<.5?-1:1)*90;ball.vy=-120;stuck=0}}else stuck=0;
      bmp.forEach(b=>{if(b.l>0)b.l-=dt});SEG.forEach(S=>{if(S.l>0)S.l-=dt});fx.forEach(f=>f.t+=dt);fx=fx.filter(f=>f.t<.8);
      // rendu
      c.fillStyle='#0a0920';c.fillRect(0,0,W,H);
      c.fillStyle='#14123a';c.beginPath();c.moveTo(22,262);c.lineTo(22,144);for(let i=0;i<=24;i++){const x=22+316*i/24,u=(x-180)/158;c.lineTo(x,144-100*Math.sqrt(Math.max(0,1-u*u)))}c.lineTo(338,338);c.lineTo(318,338);c.lineTo(318,262);c.lineTo(222,318);c.lineTo(118,318);c.closePath();c.fill();
      for(let i=0;i<14;i++){c.fillStyle='rgba(120,100,255,.05)';c.fillRect(30+i*22,40,10,300)}
      c.strokeStyle='#7a6bff';c.lineWidth=3;c.beginPath();SEG.forEach(S=>{if(S.k)return;c.moveTo(S.a,S.b);c.lineTo(S.c,S.d)});c.stroke();
      c.strokeStyle='#2a2670';c.lineWidth=1;c.strokeRect(318,176,20,162);
      if(gate){c.strokeStyle='#ffd23f';c.lineWidth=3;c.beginPath();c.moveTo(318,176);c.lineTo(338,150);c.stroke()}
      [[58,228,104,278,0],[282,228,236,278,1]].forEach(([a,b,c2,d,i])=>{const l=SEG[i?SEG.length-1:SEG.length-2].l>0;c.strokeStyle=l?'#fff':'#ff5a6e';c.lineWidth=l?6:5;c.lineCap='round';c.beginPath();c.moveTo(a,b);c.lineTo(c2,d);c.stroke();c.lineCap='butt'});
      tg.forEach(q=>{c.fillStyle=q.hit?'#2a2670':'#ffd23f';c.fillRect(q.x-13,72,26,8);if(!q.hit){c.fillStyle='#fff3a8';c.fillRect(q.x-13,72,26,2)}});
      bmp.forEach(b=>{const r=b.r+(b.l>0?3:0);c.fillStyle='#0b0d22';c.beginPath();c.arc(b.x,b.y,r+3,0,7);c.fill();c.fillStyle=b.l>0?'#fff':b.c;c.beginPath();c.arc(b.x,b.y,r,0,7);c.fill();c.fillStyle='rgba(255,255,255,.55)';c.beginPath();c.arc(b.x-r*.3,b.y-r*.35,r*.28,0,7);c.fill();c.strokeStyle='#0b0d22';c.lineWidth=2;c.beginPath();c.arc(b.x,b.y,r*.55,0,7);c.stroke()});
      fl.forEach(f=>{const tx=f.px+f.d*Math.cos(f.th)*f.L,ty=f.py+Math.sin(f.th)*f.L,a=Math.atan2(ty-f.py,tx-f.px),nx=-Math.sin(a),ny=Math.cos(a);c.fillStyle='#ffd23f';c.beginPath();c.moveTo(f.px+nx*7,f.py+ny*7);c.lineTo(tx+nx*3.5,ty+ny*3.5);c.lineTo(tx-nx*3.5,ty-ny*3.5);c.lineTo(f.px-nx*7,f.py-ny*7);c.fill();c.fillStyle='#ff5a6e';c.beginPath();c.arc(f.px,f.py,5,0,7);c.fill();c.fillStyle='#fff3a8';c.beginPath();c.arc(tx,ty,3.5,0,7);c.fill()});
      // plunger
      c.fillStyle='#8f96c8';c.fillRect(324,334+(ball.s==='pl'?pw*10:0),10,4);c.fillStyle='#4a4f7a';c.fillRect(327,338+(ball.s==='pl'?pw*10:0),4,12);
      // bille
      c.fillStyle='#0b0d22';c.beginPath();c.arc(ball.x+1,ball.y+1,BR,0,7);c.fill();c.fillStyle='#d8dcf0';c.beginPath();c.arc(ball.x,ball.y,BR,0,7);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(ball.x-2,ball.y-2,2,0,7);c.fill();
      fx.forEach(f=>{c.globalAlpha=1-f.t/.8;c.fillStyle='#ffe066';c.font='bold 12px monospace';c.textAlign='center';c.fillText(f.tx,f.x,f.y-f.t*20);c.globalAlpha=1;c.textAlign='left'});
      // HUD
      c.fillStyle='#0b0d22';c.fillRect(0,0,W,26);for(let i=0;i<3;i++){c.fillStyle=i<balls?'#d8dcf0':'#2a2a4a';c.beginPath();c.arc(16+i*16,13,5,0,7);c.fill()}
      c.font='700 15px monospace';c.textAlign='center';c.fillStyle='#e8ecff';c.fillText('Score '+pts,W/2,18);c.font='bold 13px monospace';c.textAlign='right';c.fillStyle='#f4bf4f';c.fillText('+'+(Math.floor(pts/500)+tb*5)+' pièces',W-10,18);c.textAlign='left';
      if(mult>1){c.fillStyle='#ffe066';c.font='bold 13px monospace';c.fillText('×'+mult,70,18)}
      if(ball.s==='pl'){c.fillStyle='#8f96c8';c.font='11px monospace';c.textAlign='center';c.fillText('Maintiens Espace puis relâche',180,346);c.textAlign='left'}
      if(msgT>0){c.globalAlpha=Math.min(1,msgT);c.fillStyle='#ffb347';c.font='bold 16px monospace';c.textAlign='center';c.fillText(msg,170,250);c.textAlign='left';c.globalAlpha=1}
    };
  }else if(id==='orb'){
    const BR=9,D=18,CX=180;
    const COLS=['#ff4d5e','#4aa8ff','#4be07a','#ffd23f','#b56bff','#3fe0d0'];
    let lvl=1,pts=0,kills=0,gain=0,t=0,combo=0,fireT=0,fx=[],shots=[],chain=[],feed=0,ncol=4,ang=-Math.PI/2,cur=0,nxt=0,slow=0,warn=0,msg='',msgT=0,lvT=0,CY=215,hole=[0,0],PL=0,P=[];
    run.pay=()=>gain+Math.floor(kills/12);
    /* chemins */
    const chaikin=(a,n)=>{for(let k=0;k<n;k++){const b=[a[0]];for(let i=0;i<a.length-1;i++){const p=a[i],q=a[i+1];b.push([p[0]*.75+q[0]*.25,p[1]*.75+q[1]*.25],[p[0]*.25+q[0]*.75,p[1]*.25+q[1]*.75])}b.push(a[a.length-1]);a=b}return a};
    const resample=a=>{const o=[a[0]];let acc=0;for(let i=1;i<a.length;i++){let [x0,y0]=a[i-1];const [x1,y1]=a[i];let d=Math.hypot(x1-x0,y1-y0);while(acc+d>=1){const f=(1-acc)/d;x0+=(x1-x0)*f;y0+=(y1-y0)*f;o.push([x0,y0]);d=Math.hypot(x1-x0,y1-y0);acc=0}acc+=d}return o};
    const buildPath=l=>{const k=(l-1)%3;let raw;
      if(k===0){raw=chaikin([[-30,36],[324,36],[330,324],[36,330],[34,96],[286,96],[290,270],[92,270],[92,156],[250,156]],4);CY=213}
      else if(k===1){raw=[];for(let i=0;i<=420;i++){const f=i/420,th=-Math.PI/2+f*Math.PI*4.1,rx=164-f*92,ry=150-f*84;raw.push([180+Math.cos(th)*rx*(f<.02?1:1),188+Math.sin(th)*ry])}raw.unshift([-30,38],[110,38]);CY=188}
      else{raw=chaikin([[-30,40],[326,40],[330,98],[34,100],[30,160],[326,162],[330,222],[34,224],[34,268],[236,268]],4);CY=318}
      P=resample(raw);PL=P.length-1;hole=P[PL]};
    const pos=s=>{if(s<=0){const a=P[0],b=P[Math.min(6,PL)],d=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return [a[0]+(b[0]-a[0])/d*s,a[1]+(b[1]-a[1])/d*s]}if(s>=PL)return P[PL];const i=Math.floor(s),f=s-i,a=P[i],b=P[i+1];return [a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f]};
    const rcol=()=>{const pres=[...new Set(chain.map(b=>b.c))];return pres.length&&Math.random()<.85?pres[Math.floor(Math.random()*pres.length)]:Math.floor(Math.random()*ncol)};
    const startLevel=()=>{buildPath(lvl);ncol=Math.min(5,3+Math.floor((lvl-1)/2));feed=18+lvl*5;chain=[];shots=[];combo=0;slow=0;cur=Math.floor(Math.random()*ncol);nxt=Math.floor(Math.random()*ncol);lvT=2;msg='Niveau '+lvl;msgT=1.8};
    const addFx=(x,y,tx,col,big)=>fx.push({x,y,t:0,tx,c:col||'#ffe066',big});
    const parts=[];
    const burst=(x,y,col)=>{for(let i=0;i<9;i++){const a=Math.random()*6.28,v=40+Math.random()*90;parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:0,c:col})}};
    const run3=i=>{let a=i,b=i;while(a>0&&chain[a-1].c===chain[i].c&&chain[a-1].s-chain[a].s<=D+1.5)a--;while(b<chain.length-1&&chain[b+1].c===chain[i].c&&chain[b].s-chain[b+1].s<=D+1.5)b++;return [a,b]};
    const pop=(a,b,fromShot)=>{const n=b-a+1;combo=fromShot?1:combo+1;const gained=n*10*combo+(n>3?(n-3)*15:0);pts+=gained;kills+=n;
      const mid=chain[Math.floor((a+b)/2)],pp=pos(mid.s);addFx(pp[0],pp[1]-8,'+'+gained+(combo>1?' ×'+combo:''),combo>1?'#ff9f6b':'#ffe066',combo>1);
      for(let i=a;i<=b;i++){const q=pos(chain[i].s);burst(q[0],q[1],COLS[chain[i].c])}
      chain.splice(a,n);SFX.coin();if(n>=5){slow=2.5;SFX.heart()}};
    const settle=(i)=>{/* contrôle une jonction après un rattrapage */
      if(i<=0||i>=chain.length)return false;const A=chain[i-1],B=chain[i];if(A.c!==B.c)return false;const [a,b]=run3(i);if(b-a+1>=3){pop(a,b,false);return true}return false};
    puzAct=k=>{};
    const swap=()=>{const q=cur;cur=nxt;nxt=q;SFX.blip(480,.04)};
    const shoot=()=>{if(fireT>0||lvT>0)return;fireT=.28;shots.push({x:CX+Math.cos(ang)*30,y:CY+Math.sin(ang)*30,vx:Math.cos(ang)*560,vy:Math.sin(ang)*560,c:cur});cur=nxt;nxt=rcol();SFX.piou&&SFX.piou()};
    ptrMove=(x,y)=>{ang=Math.atan2(y-CY,x-CX)};
    ptrAct=(x,y,btn)=>{ptrMove(x,y);if(btn===2)swap();else shoot()};
    cv.addEventListener('contextmenu',e=>e.preventDefault());
    let ku=0,kf=0;
    startLevel();
    step=dt=>{
      t+=dt;fireT=Math.max(0,fireT-dt);if(msgT>0)msgT-=dt;if(lvT>0)lvT-=dt;if(slow>0)slow-=dt;
      if(keys.left)ang-=3.4*dt;if(keys.right)ang+=3.4*dt;
      if((keys.up||keys.down)&&!ku){ku=1;swap()}if(!keys.up&&!keys.down)ku=0;
      if(keys.fire&&!kf){kf=1;shoot()}if(!keys.fire)kf=0;
      if(!nxt&&nxt!==0)nxt=0;
      /* spawn */
      const v0=Math.min(40,15+lvl*2)*(slow>0?.35:1);
      if(feed>0&&lvT<=0){const tail=chain[chain.length-1];if(!tail){chain.push({s:0,c:rcol0()});feed--}else if(tail.s-D>=0){chain.push({s:tail.s-D,c:rcol0()});feed--}}
      function rcol0(){return Math.floor(Math.random()*ncol)}
      /* mouvement : groupes contigus */
      if(chain.length){
        const rush=chain[0].s<120&&lvT<=0?5.5:1;
        let gi=0;const groups=[];let st=0;for(let i=1;i<=chain.length;i++){if(i===chain.length||chain[i-1].s-chain[i].s>D+.01){groups.push([st,i-1]);st=i}}
        groups.forEach((g,gidx)=>{const [a,b]=g;if(gidx===0){const dv=v0*rush*dt;for(let i=a;i<=b;i++)chain[i].s+=dv}else{const front=groups[gidx-1],fb=chain[front[1]];const sp=300*dt;let dmin=chain[a].s+sp;if(dmin>fb.s-D)dmin=fb.s-D;const dv=dmin-chain[a].s;for(let i=a;i<=b;i++)chain[i].s+=dv;if(Math.abs(chain[a].s-(fb.s-D))<.001){chain[a].s=fb.s-D;for(let i=a+1;i<=b;i++)chain[i].s=chain[i-1].s-D;g.joined=true}}});
        for(let gi2=1;gi2<groups.length;gi2++)if(groups[gi2].joined){/* jonction après mouvement */const idx=groups[gi2][0];if(settle(idx)){break}}
        if(chain.length&&chain[0].s>=PL-4){over=true;SFX.death();run.stop();arcEnd(id,gain+Math.floor(kills/12),pts,'La chaîne a atteint le trou !');return}
        warn=chain.length&&chain[0].s>PL-110?1:0;
      }else warn=0;
      /* tirs */
      for(let k=shots.length-1;k>=0;k--){const S=shots[k];S.x+=S.vx*dt;S.y+=S.vy*dt;
        if(S.x<-20||S.x>380||S.y<-20||S.y>380){shots.splice(k,1);continue}
        let hit=-1,bd=1e9;for(let i=0;i<chain.length;i++){const q=pos(chain[i].s);if(q[0]<-8||q[0]>368||q[1]<-8||q[1]>368)continue;const d=Math.hypot(q[0]-S.x,q[1]-S.y);if(d<D*.92&&d<bd){bd=d;hit=i}}
        if(hit>=0){const j=hit,bj=chain[j],pf=pos(bj.s+D/2),pb=pos(bj.s-D/2);const front=Math.hypot(pf[0]-S.x,pf[1]-S.y)<Math.hypot(pb[0]-S.x,pb[1]-S.y);
          const k2=front?j:j+1;const ns=front?bj.s+D:bj.s-D;
          chain.splice(k2,0,{s:ns,c:S.c});
          /* repousser les billes devant, ou celles derrière si on insère après */
          if(front){for(let i=k2-1;i>=0;i--){if(chain[i].s-chain[i+1].s<D){chain[i].s=chain[i+1].s+D}else break}}
          else{for(let i=k2+1;i<chain.length;i++){if(chain[i-1].s-chain[i].s<D){chain[i].s=chain[i-1].s-D}else break}}
          shots.splice(k,1);SFX.blip(300,.04);
          const [a,b]=run3(k2);if(b-a+1>=3)pop(a,b,true);else combo=0;
          if(!chain.length&&feed<=0)break}}
      /* niveau terminé */
      if(!chain.length&&feed<=0&&lvT<=0&&!over){gain+=3;pts+=lvl*100;msg='Niveau '+lvl+' terminé ! +3 pièces';msgT=2;lvl++;SFX.heart();startLevel();msg='Niveau '+lvl;msgT=1.8}
      fx.forEach(f=>f.t+=dt);fx=fx.filter(f=>f.t<1.1);parts.forEach(p=>{p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=120*dt});for(let i=parts.length-1;i>=0;i--)if(parts[i].t>.6)parts.splice(i,1);
      /* rendu */
      const bg=c.createLinearGradient(0,0,0,360);bg.addColorStop(0,'#10243a');bg.addColorStop(1,'#0a1830');c.fillStyle=bg;c.fillRect(0,0,360,360);
      c.strokeStyle='rgba(120,170,220,.07)';c.lineWidth=1;for(let i=-360;i<360;i+=36){c.beginPath();c.moveTo(i,0);c.lineTo(i+360,360);c.stroke();c.beginPath();c.moveTo(i+360,0);c.lineTo(i,360);c.stroke()}
      /* rainure */
      c.lineCap='round';c.lineJoin='round';
      const strokePath=(w,col)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();for(let i=0;i<=PL;i+=3){const q=P[i];if(i===0)c.moveTo(q[0],q[1]);else c.lineTo(q[0],q[1])}c.lineTo(hole[0],hole[1]);c.stroke()};
      strokePath(26,'#2a4a6a');strokePath(22,'#07101e');strokePath(18,'#0c1a30');c.lineCap='butt';
      /* trou */
      const hp=warn?.5+.5*Math.sin(t*12):0;const hg=c.createRadialGradient(hole[0],hole[1],2,hole[0],hole[1],24);hg.addColorStop(0,'#000');hg.addColorStop(.6,warn?'rgba(255,70,90,'+(.45+.4*hp)+')':'rgba(150,90,255,.5)');hg.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=hg;c.beginPath();c.arc(hole[0],hole[1],24,0,7);c.fill();
      c.fillStyle='#000';c.beginPath();c.arc(hole[0],hole[1],12,0,7);c.fill();c.strokeStyle=warn?'#ff5a6e':'#8a5be0';c.lineWidth=2;c.beginPath();c.arc(hole[0],hole[1],12,t*3,t*3+4.4);c.stroke();c.beginPath();c.arc(hole[0],hole[1],7,-t*4,-t*4+3.6);c.stroke();
      /* billes de la chaîne */
      const ball=(x,y,ci,r)=>{r=r||BR;const g=c.createRadialGradient(x-r*.35,y-r*.4,1,x,y,r);g.addColorStop(0,'#fff');g.addColorStop(.25,COLS[ci]);g.addColorStop(1,'#00000066');c.fillStyle='#050a14';c.beginPath();c.arc(x+1,y+2,r,0,7);c.fill();c.fillStyle=COLS[ci];c.beginPath();c.arc(x,y,r,0,7);c.fill();c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,7);c.fill();c.fillStyle='rgba(255,255,255,.75)';c.beginPath();c.arc(x-r*.35,y-r*.4,r*.22,0,7);c.fill()};
      for(let i=chain.length-1;i>=0;i--){const q=pos(chain[i].s);if(q[0]<-12||q[0]>372||q[1]<-12||q[1]>372)continue;ball(q[0],q[1],chain[i].c)}
      /* tourelle */
      c.fillStyle='#050a14';c.beginPath();c.arc(CX,CY+2,19,0,7);c.fill();const tg=c.createRadialGradient(CX-5,CY-6,2,CX,CY,19);tg.addColorStop(0,'#9fb4d0');tg.addColorStop(1,'#3a4e6a');c.fillStyle=tg;c.beginPath();c.arc(CX,CY,17,0,7);c.fill();c.strokeStyle='#1a2a42';c.lineWidth=2;c.stroke();
      c.save();c.translate(CX,CY);c.rotate(ang);c.fillStyle='#24344e';c.fillRect(6,-7,26,14);c.fillStyle='#4a6488';c.fillRect(6,-7,26,4);c.fillStyle='#16233a';c.fillRect(28,-8,5,16);c.restore();
      ball(CX+Math.cos(ang)*22,CY+Math.sin(ang)*22,cur,7);
      c.fillStyle='#16233a';c.beginPath();c.arc(CX,CY,7,0,7);c.fill();ball(CX,CY,nxt,5);
      /* visée */
      c.strokeStyle='rgba(255,255,255,.18)';c.setLineDash([3,6]);c.lineWidth=1.5;c.beginPath();c.moveTo(CX+Math.cos(ang)*36,CY+Math.sin(ang)*36);c.lineTo(CX+Math.cos(ang)*400,CY+Math.sin(ang)*400);c.stroke();c.setLineDash([]);
      shots.forEach(S=>ball(S.x,S.y,S.c));
      parts.forEach(p=>{c.globalAlpha=Math.max(0,1-p.t/.6);c.fillStyle=p.c;c.beginPath();c.arc(p.x,p.y,2.4,0,7);c.fill();c.globalAlpha=1});
      fx.forEach(f=>{const a=f.big?Math.min(1,(1.1-f.t)*2):1-f.t/1.1;c.globalAlpha=Math.max(0,a);c.fillStyle=f.c;c.font=(f.big?'bold 15px':'bold 12px')+' monospace';c.textAlign='center';c.fillText(f.tx,f.x,f.y-f.t*26);c.globalAlpha=1;c.textAlign='left'});
      if(msgT>0){c.globalAlpha=Math.min(1,msgT);c.fillStyle='#ffe066';c.font='bold 18px monospace';c.textAlign='center';c.fillText(msg,180,CY>250?170:262);c.textAlign='left';c.globalAlpha=1}
      if(slow>0){c.fillStyle='rgba(120,200,255,.9)';c.font='bold 11px monospace';c.textAlign='center';c.fillText('Chaîne ralentie',180,CY>250?190:282);c.textAlign='left'}
      /* HUD */
      c.fillStyle='#0b0d22';c.fillRect(0,0,360,26);c.font='bold 13px monospace';c.textAlign='left';c.fillStyle='#e8ecff';c.fillText('N'+lvl,10,18);c.textAlign='center';c.font='700 15px monospace';c.fillText('Score '+pts,180,18);c.font='bold 13px monospace';c.textAlign='right';c.fillStyle='#f4bf4f';c.fillText('+'+(gain+Math.floor(kills/12))+' pièces',350,18);c.textAlign='left';
      const rest=feed+chain.length;c.fillStyle='#1a2540';c.fillRect(70,6,60,6);c.fillStyle='#4be07a';c.fillRect(70,6,60*Math.max(0,1-rest/(18+lvl*5)),6);
    };
  }else if(id==='shoot'){
    const RY=[112,196,280];
    let tl=45,gain=0,pts=0,hits=0,ammo=6,rel=0,cx=W/2,cy=170,tg=[],rt=[.3,.8,1.2],fx=[],t=0,prevFire=0,shots=0;
    cv.style.cursor='none';
    run.pay=()=>gain;
    const shoot=()=>{if(over||paused)return;if(rel>0||ammo<=0)return;ammo--;shots++;SFX.piou&&SFX.piou();
      let best=null,bd=1e9;for(const q of tg){const d=Math.hypot(q.x-cx,q.y-cy);if(d<q.r+3&&d<bd){best=q;bd=d}}
      if(best){tg=tg.filter(q=>q!==best);
        if(best.k==='bomb'){const lost=Math.min(2,state.coins);state.coins-=lost;save(true);updateHud();pts=Math.max(0,pts-20);SFX.hurt();fx.push({x:best.x,y:best.y,t:0,tx:'−20 · −2',c:'#ff5a6e',b:1})}
        else if(best.k==='gold'){hits++;pts+=50;gain+=3;SFX.coin();fx.push({x:best.x,y:best.y,t:0,tx:'+50 · +3',c:'#ffe066'})}
        else{hits++;pts+=10;gain+=1;SFX.crack&&SFX.crack();fx.push({x:best.x,y:best.y,t:0,tx:'+10 · +1',c:'#e8ecff'})}}
      else fx.push({x:cx,y:cy,t:0,tx:'',c:'#8f96c8',m:1});
      if(ammo<=0){rel=1}};
    puzAct=k=>{if(k==='fire')shoot();else if(k==='reload'&&!over&&!paused&&rel<=0&&ammo<6){rel=1;SFX.blip(300,.08)}};
    ptrMove=(x,y)=>{cx=Math.max(8,Math.min(W-8,x));cy=Math.max(34,Math.min(H-8,y))};
    ptrAct=(x,y)=>{ptrMove(x,y);shoot()};
    step=dt=>{
      t+=dt;tl-=dt;if(tl<=0){over=true;run.stop();arcEnd(id,gain,pts,'Temps écoulé !');return}
      const sp=220*dt;if(keys.left)cx-=sp;if(keys.right)cx+=sp;if(keys.up)cy-=sp;if(keys.down)cy+=sp;cx=Math.max(8,Math.min(W-8,cx));cy=Math.max(34,Math.min(H-8,cy));
      if(rel>0){rel-=dt;if(rel<=0){ammo=6;rel=0}}
      const sc=1+(45-tl)/45*.7;
      RY.forEach((y,i)=>{rt[i]-=dt;if(rt[i]<=0){const dir=i%2?-1:1,rn=Math.random();let k='t',r0=20,v=75+Math.random()*45;if(rn<.12){k='gold';r0=13;v=170}else if(rn<.3){k='bomb';r0=17;v=95}
        tg.push({k,r:r0,x:dir>0?-30:W+30,y,dir,v});rt[i]=(.7+Math.random()*1.1)/sc}});
      tg.forEach(q=>q.x+=q.dir*q.v*sc*dt);tg=tg.filter(q=>q.x>-50&&q.x<W+50);
      fx.forEach(f=>f.t+=dt);fx=fx.filter(f=>f.t<.7);
      // décor
      c.fillStyle='#1b1030';c.fillRect(0,0,W,H);
      c.fillStyle='#5a1830';c.fillRect(0,28,W,34);for(let i=0;i<W;i+=30){c.fillStyle=i%60?'#7a2040':'#5a1830';c.fillRect(i,28,30,34)}
      c.fillStyle='#ffd23f';for(let i=6;i<W;i+=24)c.fillRect(i,60,6,4);
      RY.forEach(y=>{c.fillStyle='#2a1a3a';c.fillRect(0,y+22,W,5);c.fillStyle='#4a2a5a';c.fillRect(0,y+22,W,2)});
      c.fillStyle='#4a2a14';c.fillRect(0,H-28,W,28);c.fillStyle='#7a4a24';c.fillRect(0,H-28,W,4);
      tg.forEach(q=>{c.fillStyle='#6a6f9a';c.fillRect(q.x-2,q.y+q.r-2,4,22-q.r+2);
        if(q.k==='bomb'){c.fillStyle='#14162e';c.beginPath();c.arc(q.x,q.y,q.r,0,7);c.fill();c.fillStyle='#3a3f66';c.beginPath();c.arc(q.x-5,q.y-5,5,0,7);c.fill();c.fillStyle='#ff5a6e';c.fillRect(q.x-4,q.y-3,3,5);c.fillRect(q.x+2,q.y-3,3,5);c.fillRect(q.x-4,q.y+5,9,2);c.fillStyle='#ffe066';c.fillRect(q.x-1,q.y-q.r-6,3,7);c.fillStyle='#ff9f6b';c.fillRect(q.x-2,q.y-q.r-9,5,4)}
        else if(q.k==='gold'){c.fillStyle='#c98f1d';c.beginPath();c.arc(q.x,q.y,q.r,0,7);c.fill();c.fillStyle='#ffd23f';c.beginPath();c.arc(q.x,q.y,q.r-3,0,7);c.fill();c.fillStyle='#fff3a8';c.beginPath();c.arc(q.x-3,q.y-3,4,0,7);c.fill();c.fillStyle='#c98f1d';c.fillRect(q.x-1,q.y-1,3,3)}
        else{c.fillStyle='#e8ecff';c.beginPath();c.arc(q.x,q.y,q.r,0,7);c.fill();c.fillStyle='#ff5a6e';c.beginPath();c.arc(q.x,q.y,q.r*.72,0,7);c.fill();c.fillStyle='#e8ecff';c.beginPath();c.arc(q.x,q.y,q.r*.45,0,7);c.fill();c.fillStyle='#ff5a6e';c.beginPath();c.arc(q.x,q.y,q.r*.2,0,7);c.fill()}});
      fx.forEach(f=>{if(f.m){c.strokeStyle='rgba(200,206,240,'+(1-f.t/.7)+')';c.lineWidth=2;c.beginPath();c.arc(f.x,f.y,4+f.t*20,0,7);c.stroke();return}c.globalAlpha=1-f.t/.7;c.fillStyle=f.c;c.font='bold 15px monospace';c.textAlign='center';c.fillText(f.tx,f.x,f.y-14-f.t*34);c.globalAlpha=1});
      // viseur
      c.strokeStyle='#ffe066';c.lineWidth=2;c.beginPath();c.arc(cx,cy,13,0,7);c.moveTo(cx-20,cy);c.lineTo(cx-6,cy);c.moveTo(cx+6,cy);c.lineTo(cx+20,cy);c.moveTo(cx,cy-20);c.lineTo(cx,cy-6);c.moveTo(cx,cy+6);c.lineTo(cx,cy+20);c.stroke();c.fillStyle='#ff5a6e';c.fillRect(cx-1,cy-1,3,3);
      // HUD
      c.fillStyle='#0b0d22';c.fillRect(0,0,W,26);
      c.font='bold 13px monospace';c.textAlign='left';c.fillStyle=tl<10?'#ff7d8c':'#e8ecff';c.fillText(Math.ceil(tl)+' s',10,18);c.textAlign='center';c.fillStyle='#e8ecff';c.font='700 15px monospace';c.fillText('Score '+pts,W/2,18);c.font='bold 13px monospace';c.textAlign='right';c.fillStyle='#f4bf4f';c.fillText('+'+gain+' pièces',W-10,18);c.textAlign='left';
      for(let i=0;i<6;i++){c.fillStyle=i<ammo?'#ffd23f':'#4a3a2a';c.fillRect(12+i*14,H-20,8,14);c.fillStyle=i<ammo?'#c98f1d':'#3a2a1a';c.fillRect(12+i*14,H-10,8,4)}
      if(rel>0){c.fillStyle='#e8ecff';c.font='bold 13px monospace';c.fillText('Rechargement…',108,H-9)}else if(ammo<6){c.fillStyle='#8f96c8';c.font='bold 11px monospace';c.fillText('R : recharger',108,H-9)}
    };
  }else if(id==='sok'){
    let lvl=1,gain=0,pts=0,tl=60,w=7,h=6,g=[],bx=[],pl={x:1,y:1},hist=[],mv=0,used=0,mode='play',tm=0,t=0,CZ=40,OX=0,OY=0,start=null,walk=0;
    run.pay=()=>gain;
    const DIR={L:[-1,0],R:[1,0],U:[0,-1],D:[0,1]};
    const gen=()=>{w=Math.min(10,6+Math.floor(lvl/3));h=Math.min(9,6+Math.floor(lvl/4));const nb=Math.min(6,1+Math.floor((lvl-1)/2));
      for(let tries=0;tries<200;tries++){
        g=Array.from({length:h},(_,y)=>Array.from({length:w},(_,x)=>(x===0||y===0||x===w-1||y===h-1)?'#':' '));
        const walls=Math.floor(w*h*.09);for(let i=0;i<walls;i++){const x=1+Math.floor(Math.random()*(w-2)),y=1+Math.floor(Math.random()*(h-2));g[y][x]='#'}
        const fl=[];for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++)if(g[y][x]===' ')fl.push([x,y]);
        if(fl.length<nb+4)continue;
        fl.sort(()=>Math.random()-.5);const goals=fl.slice(0,nb);goals.forEach(([x,y])=>g[y][x]='.');
        bx=goals.map(([x,y])=>[x,y]);const pp=fl[nb];pl={x:pp[0],y:pp[1]};
        const bAt=(x,y)=>bx.findIndex(b=>b[0]===x&&b[1]===y);
        const free=(x,y)=>g[y][x]!=='#'&&bAt(x,y)<0;
        const steps=60+lvl*25;
        for(let k=0;k<steps;k++){const dd=Object.values(DIR)[Math.floor(Math.random()*4)],nx=pl.x+dd[0],ny=pl.y+dd[1];if(!free(nx,ny))continue;
          const bi=bAt(pl.x-dd[0],pl.y-dd[1]);if(bi>=0&&Math.random()<.75){bx[bi]=[pl.x,pl.y]}
          pl={x:nx,y:ny}}
        const onG=bx.filter(b=>g[b[1]][b[0]]==='.').length;if(onG>Math.max(0,nb-1))continue;
        if(onG===0||nb===1||true){return}
      }
      // secours : niveau trivial
      w=7;h=5;g=Array.from({length:h},(_,y)=>Array.from({length:w},(_,x)=>(x===0||y===0||x===w-1||y===h-1)?'#':' '));g[2][5]='.';bx=[[3,2]];pl={x:1,y:2}};
    const layout=()=>{CZ=Math.floor(Math.min(330/w,300/h));OX=Math.floor((W-w*CZ)/2);OY=28+Math.floor((H-28-24-h*CZ)/2)};
    const init=()=>{gen();layout();hist=[];mv=0;used=0;mode='play';start={g:g.map(r=>r.slice()),bx:bx.map(b=>b.slice()),pl:{...pl}}};
    init();
    const bAt=(x,y)=>bx.findIndex(b=>b[0]===x&&b[1]===y);
    const solved=()=>bx.every(b=>g[b[1]][b[0]]==='.');
    const move=k=>{if(mode!=='play')return;const d=DIR[k];if(!d)return;const nx=pl.x+d[0],ny=pl.y+d[1];if(g[ny][nx]==='#')return;
      const bi=bAt(nx,ny);let pushed=false;
      if(bi>=0){const bx2=nx+d[0],by2=ny+d[1];if(g[by2][bx2]==='#'||bAt(bx2,by2)>=0){SFX.blip(150,.05);return}
        hist.push({pl:{...pl},bx:bx.map(b=>b.slice())});bx[bi]=[bx2,by2];pushed=true}
      else hist.push({pl:{...pl},bx:bx.map(b=>b.slice())});
      pl={x:nx,y:ny};mv++;pushed?SFX.bounce():SFX.blip(420,.03);
      if(solved()){const bonus=used?0:2;gain+=3+bonus;pts+=100*lvl+Math.max(0,150-mv)+Math.floor(tl*5);mode='won';tm=1.3;if(lvl%5===0)tl+=10;lvl++;SFX.heart()}};
    puzAct=k=>{if(over||paused)return;if(k==='undo'){if(mode==='play'&&hist.length){const s2=hist.pop();pl=s2.pl;bx=s2.bx;mv=Math.max(0,mv-1);used=1}}else if(k==='restart'){if(mode==='play'&&(hist.length)){pl={...start.pl};bx=start.bx.map(b=>b.slice());hist=[];mv=0;used=1;tl-=15;SFX.hurt()}}else move(k)};
    step=dt=>{
      t+=dt;if(mode==='play')tl-=dt;
      if(tl<=0){over=true;run.stop();arcEnd(id,gain,pts,'Temps écoulé !');return}
      if(mode==='won'){tm-=dt;if(tm<=0)init()}
      c.fillStyle='#14102a';c.fillRect(0,0,W,H);
      for(let y=0;y<h;y++)for(let x=0;x<w;x++){const px=OX+x*CZ,py=OY+y*CZ,ch=g[y][x];
        if(ch==='#'){c.fillStyle='#3a4392';c.fillRect(px,py,CZ,CZ);c.fillStyle='#5560c8';c.fillRect(px,py,CZ,3);c.fillRect(px,py,3,CZ);c.fillStyle='#222a66';c.fillRect(px,py+CZ-3,CZ,3);c.fillRect(px+CZ-3,py,3,CZ);c.fillStyle='#2a3270';c.fillRect(px+CZ/2-1,py+3,2,CZ-6);c.fillRect(px+3,py+CZ/2-1,CZ-6,2)}
        else{c.fillStyle=(x+y)%2?'#1c1a3a':'#201e42';c.fillRect(px,py,CZ,CZ);
          if(ch==='.'){c.fillStyle='#ffd23f';c.beginPath();c.moveTo(px+CZ/2,py+CZ*.25);c.lineTo(px+CZ*.75,py+CZ/2);c.lineTo(px+CZ/2,py+CZ*.75);c.lineTo(px+CZ*.25,py+CZ/2);c.fill();c.fillStyle='#fff3a8';c.fillRect(px+CZ/2-2,py+CZ/2-6,4,4)}}}
      bx.forEach(b=>{const px=OX+b[0]*CZ,py=OY+b[1]*CZ,on=g[b[1]][b[0]]==='.',A=on?'#58d68d':'#b07a4a',B=on?'#8ff0b5':'#d9a06a',C=on?'#2f9a5e':'#7a5030';
        c.fillStyle=C;c.fillRect(px+3,py+3,CZ-6,CZ-6);c.fillStyle=A;c.fillRect(px+5,py+5,CZ-10,CZ-10);c.fillStyle=B;c.fillRect(px+5,py+5,CZ-10,3);c.fillRect(px+5,py+5,3,CZ-10);c.strokeStyle=C;c.lineWidth=2;c.beginPath();c.moveTo(px+8,py+8);c.lineTo(px+CZ-8,py+CZ-8);c.moveTo(px+CZ-8,py+8);c.lineTo(px+8,py+CZ-8);c.stroke()});
      {const px=OX+pl.x*CZ,py=OY+pl.y*CZ,u=CZ/40,sk=state.sokSkin||0,F=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(px+x*u,py+y*u,w*u,h*u)};
        if(sk===0){F(10,8,20,16,'#ff9f6b');F(9,6,22,6,'#ffd23f');F(15,3,10,5,'#ffd23f');F(15,17,4,5,'#0b0d22');F(23,17,4,5,'#0b0d22');F(11,26,18,10,'#5ad1ff');F(11,26,18,3,'#8fe1ff');F(11,36,6,3,'#2a8fb8');F(23,36,6,3,'#2a8fb8')}
        else if(sk===1){F(7,6,26,26,'#e6a93a');F(7,6,5,26,'#f4bf4f');F(12,9,16,13,'#ffd6b8');F(12,9,16,4,'#f4bf4f');F(11,5,18,5,'#ffd23f');F(11,2,4,4,'#ffd23f');F(18,0,4,6,'#ffd23f');F(25,2,4,4,'#ffd23f');F(19,6,2,2,'#ff5a6e');F(15,14,3,5,'#0b0d22');F(22,14,3,5,'#0b0d22');F(15,14,1,2,'#ffffff');F(22,14,1,2,'#ffffff');F(13,19,3,2,'#ff9fb0');F(24,19,3,2,'#ff9fb0');F(18,21,4,1,'#c0505a');F(12,22,16,9,'#ff8fc8');F(12,22,16,3,'#ffb8dc');F(12,28,16,2,'#c04a8a');F(8,30,24,8,'#ff8fc8');F(8,30,24,2,'#ffb8dc');F(8,37,24,2,'#c04a8a');F(8,34,3,3,'#ff6fb0');F(29,34,3,3,'#ff6fb0')}
        else{F(13,3,14,3,'#f4f1ff');F(9,6,22,4,'#f4f1ff');F(7,10,26,24,'#f4f1ff');F(29,10,4,24,'#d9d4f5');F(9,8,3,18,'#ffffff');F(7,34,6,5,'#f4f1ff');F(17,34,6,5,'#f4f1ff');F(27,34,6,5,'#f4f1ff');F(13,34,4,2,'#f4f1ff');F(23,34,4,2,'#f4f1ff');F(3,20,5,8,'#f4f1ff');F(32,20,5,8,'#d9d4f5');F(13,15,5,8,'#14102a');F(22,15,5,8,'#14102a');F(14,16,2,3,'#ffffff');F(23,16,2,3,'#ffffff');F(10,24,4,3,'#ffb8d6');F(26,24,4,3,'#ffb8d6');F(18,26,4,3,'#14102a')}}
      c.fillStyle='#0b0d22';c.fillRect(0,0,W,26);c.font='bold 13px monospace';c.textAlign='left';c.fillStyle=tl<20?'#ff7d8c':'#e8ecff';c.fillText(Math.ceil(tl)+' s',10,18);c.fillStyle='#e8ecff';c.fillText('N'+lvl,64,18);c.textAlign='center';c.font='700 15px monospace';c.fillText('Score '+pts,W/2+12,18);c.font='bold 13px monospace';c.textAlign='right';c.fillStyle='#f4bf4f';c.fillText('+'+gain+' pièces',W-10,18);
      c.textAlign='center';c.fillStyle='#8f96c8';c.font='12px monospace';c.fillText('Pas : '+mv+'   ·   U : annuler  ·  R : recommencer (−15 s)',W/2,H-10);c.textAlign='left';
      if(mode==='won'){c.fillStyle='rgba(11,13,34,.72)';c.fillRect(0,H/2-34,W,64);c.fillStyle='#7dffb0';c.font='bold 22px monospace';c.textAlign='center';c.fillText('Niveau terminé !',W/2,H/2+6);c.textAlign='left'}
    };
  }else if(id==='bomb'){
    let C=15,R=13,big=false,camx=0,camy=0,ban=0,tg=null,cel=0,fxs=[];const CZ=24,OX=0,OY=26,HB=.38,VH=312;
    let lvl=1,gain=0,pts=0,lives=3,g=[],bombs=[],flames=[],pups=[],en=[],px=1,py=1,inv=2,maxB=1,rng=2,spd=4.3,mode='play',tm=0,t=0,prevAx=0,msg='';
    const SUIT=()=>(BOMBC[state.bombCol||0]||BOMBC[0])[1];
    run.pay=()=>gain;
    const bombAt=(x,y)=>bombs.find(b=>b.x===x&&b.y===y);
    const solid=(x,y)=>{if(x<0||y<0||x>=C||y>=R)return true;if(g[y][x]!==0)return true;const b=bombAt(x,y);return !!(b&&!b.pass)};
    const hit=(x,y)=>{for(const dx of[-HB,HB])for(const dy of[-HB,HB])if(solid(Math.round(x+dx),Math.round(y+dy)))return true;return false};
    const gen=()=>{big=lvl%5===0;C=big?30:15;R=big?26:13;ban=big?3:0;
      g=Array.from({length:R},(_,y)=>Array.from({length:C},(_,x)=>{if(x===0||y===0||x===C-1||y===R-1)return 1;if(x<=3&&y<=3)return 0;const r=Math.random();return r<.2?1:r<.62?2:0}));
      const seen=Array.from({length:R},()=>Array(C).fill(0));const st=[[1,1]];seen[1][1]=1;
      while(st.length){const [x,y]=st.pop();[[1,0],[-1,0],[0,1],[0,-1]].forEach(([a,b])=>{const X=x+a,Y=y+b;if(g[Y][X]!==1&&!seen[Y][X]){seen[Y][X]=1;st.push([X,Y])}})}
      for(let y=0;y<R;y++)for(let x=0;x<C;x++)if(g[y][x]!==1&&!seen[y][x])g[y][x]=1;
      bombs=[];flames=[];pups=[];en=[];px=1;py=1;tg=null;fxs=[];cel=0;inv=2;const n=big?Math.min(20,8+lvl):Math.min(8,2+lvl);
      const free=[];for(let y=1;y<R-1;y++)for(let x=1;x<C-1;x++)if(g[y][x]===0&&x+y>9)free.push([x,y]);free.sort(()=>Math.random()-.5);
      for(let i=0;i<n&&i<free.length;i++){const [x,y]=free[i];en.push({x,y,fx:x,fy:y,tx:x,ty:y,k:lvl>=3&&i%3===2?1:0,t:Math.random()*6,cd:2+Math.random()*4,path:[]})}};
    gen();
    const kill=(e,mine)=>{e.dead=1;gain+=1;pts+=100;SFX.coin();fxs.push({x:e.fx,y:e.fy,t:0});if(mine){cel=.7;SFX.heart&&SFX.heart()}};
    const explode=(b)=>{if(b.done)return;b.done=1;SFX.crack&&SFX.crack();const cells=[[b.x,b.y]];
      [[1,0],[-1,0],[0,1],[0,-1]].forEach(([dx,dy])=>{for(let k=1;k<=b.r;k++){const x=b.x+dx*k,y=b.y+dy*k;if(g[y][x]===1)break;cells.push([x,y]);if(g[y][x]===2){g[y][x]=0;pts+=10;if(Math.random()<.25){const rn=Math.random();pups.push({x,y,k:rn<.4?'r':rn<.8?'b':'s'})}break}}});
      cells.forEach(([x,y])=>{flames.push({x,y,t:.45,e:b.e});const o=bombAt(x,y);if(o&&!o.done)o.f=0;pups=pups.filter(q=>!(q.x===x&&q.y===y&&q.old))});
      bombs.forEach(o=>{if(!o.done&&cells.some(([x,y])=>x===o.x&&y===o.y))o.f=0})};
    const hurt=()=>{if(inv>0||mode!=='play')return;lives--;SFX.hurt();if(lives<=0){over=true;SFX.death();run.stop();arcEnd(id,gain,pts,'Perdu !');return}px=1;py=1;tg=null;inv=2.2};
    puzAct=k=>{if(k!=='fire'||over||paused||mode!=='play')return;const cx=Math.round(px),cy=Math.round(py);if(bombAt(cx,cy)||bombs.filter(b=>!b.done).length>=maxB)return;bombs.push({x:cx,y:cy,f:2.3,r:rng,pass:true,e:0});SFX.blip(200,.08)};
    const blastCells=(bx,by,r)=>{const cs=[[bx,by]];[[1,0],[-1,0],[0,1],[0,-1]].forEach(([dx,dy])=>{for(let k=1;k<=r;k++){const x=bx+dx*k,y=by+dy*k;if(g[y][x]===1)break;cs.push([x,y]);if(g[y][x]===2)break}});return cs};
    const canE=(x,y)=>!(x<0||y<0||x>=C||y>=R)&&g[y][x]===0&&!bombAt(x,y);
    const dzone=()=>{const set=new Set(),inC=new Set();const q=bombs.filter(b=>!b.done);q.forEach(b=>inC.add(b));
      for(let i=0;i<q.length;i++){const b=q[i];blastCells(b.x,b.y,b.r).forEach(([x,y])=>{set.add(x+','+y);bombs.forEach(o=>{if(!o.done&&!inC.has(o)&&o.x===x&&o.y===y){inC.add(o);q.push(o)}})})}
      flames.forEach(f=>set.add(f.x+','+f.y));return set};
    let dz=null;const inDz=(x,y)=>!!dz&&dz.has(x+','+y);
    const flee=(sx,sy,maxd)=>{const q=[[sx,sy,[]]],seen={};seen[sx+','+sy]=1;
      while(q.length){const [x,y,pa]=q.shift();if(pa.length&&!inDz(x,y))return pa;if(pa.length>=maxd)continue;
        for(const [a,c] of [[1,0],[-1,0],[0,1],[0,-1]]){const X=x+a,Y=y+c;if(seen[X+','+Y])continue;if(!canE(X,Y))continue;seen[X+','+Y]=1;q.push([X,Y,pa.concat([[X,Y]])])}}return null};
    step=dt=>{
      t+=dt;if(inv>0)inv-=dt;if(cel>0)cel-=dt;fxs.forEach(f=>f.t+=dt);fxs=fxs.filter(f=>f.t<.8);
      if(mode==='play'){
        // déplacement
        const h=(keys.left?-1:0)+(keys.right?1:0),v=(keys.up?-1:0)+(keys.down?1:0);        const HW=.4,sol=(x,y)=>{if(x<0||y<0||x>=C||y>=R||g[y][x]!==0)return true;const b=bombAt(x,y);return !!(b&&!b.pass)};
        const ov=(x,y)=>{const x0=Math.floor(x-HW+.5),x1=Math.floor(x+HW+.5-1e-9),y0=Math.floor(y-HW+.5),y1=Math.floor(y+HW+.5-1e-9);for(let ty=y0;ty<=y1;ty++)for(let tx=x0;tx<=x1;tx++)if(sol(tx,ty))return true;return false};
        const mvA=(mx,my)=>{const d=spd*dt;let moved=false;
          if(mx){const nx=px+mx*d;if(!ov(nx,py)){px=nx;moved=true}
            else{const c=Math.floor(px+.5)+mx,tg2=c-mx*(.5+HW);const np=mx>0?Math.min(nx,Math.max(px,tg2)):Math.max(nx,Math.min(px,tg2));if(!ov(np,py)){if(np!==px)moved=true;px=np}
              const r0=Math.floor(py),r1=r0+1,f0=!sol(c,r0),f1=!sol(c,r1);
              let row=-1;if(f0&&!f1)row=r0;else if(f1&&!f0)row=r1;
              if(row>=0&&Math.abs(py-row)<.62){const sv=Math.sign(row-py)*Math.min(Math.abs(row-py),d*1.5);if(!ov(px,py+sv)){py+=sv;moved=true}}}}
          else{const ny=py+my*d;if(!ov(px,ny)){py=ny;moved=true}
            else{const c=Math.floor(py+.5)+my,tg2=c-my*(.5+HW);const np=my>0?Math.min(ny,Math.max(py,tg2)):Math.max(ny,Math.min(py,tg2));if(!ov(px,np)){if(np!==py)moved=true;py=np}
              const r0=Math.floor(px),r1=r0+1,f0=!sol(r0,c),f1=!sol(r1,c);
              let col=-1;if(f0&&!f1)col=r0;else if(f1&&!f0)col=r1;
              if(col>=0&&Math.abs(px-col)<.62){const sv=Math.sign(col-px)*Math.min(Math.abs(col-px),d*1.5);if(!ov(px+sv,py)){px+=sv;moved=true}}}}
          return moved};
        if(ov(px,py)){const rx=Math.round(px),ry=Math.round(py);if(!sol(rx,ry)){px=rx;py=ry}else{px=1;py=1}}
        if(h&&v){const f1=prevAx===0?[0,v]:[h,0],f2=prevAx===0?[h,0]:[0,v];if(mvA(f1[0],f1[1]))prevAx=f1[0]?0:1;else if(mvA(f2[0],f2[1]))prevAx=f2[0]?0:1}
        else if(h||v){mvA(h,v);prevAx=h?0:1}
        bombs.forEach(b=>{if(b.pass&&(Math.abs(px-b.x)>=.5+HW||Math.abs(py-b.y)>=.5+HW))b.pass=false});
        // bonus
        pups=pups.filter(q=>{if(Math.round(px)===q.x&&Math.round(py)===q.y){if(q.k==='r')rng++;else if(q.k==='b')maxB++;else spd=Math.min(6.5,spd+.5);pts+=50;SFX.heart();return false}return true});
        // bombes
        bombs.forEach(b=>{b.f-=dt;if(b.f<=0&&!b.done)explode(b)});bombs=bombs.filter(b=>!b.done);
        flames.forEach(f=>f.t-=dt);flames=flames.filter(f=>f.t>0);
        // flammes : dégâts
        const onF=(x,y)=>flames.some(f=>f.x===x&&f.y===y);
        if(onF(Math.round(px),Math.round(py)))hurt();
        pups=pups.filter(q=>!onF(q.x,q.y)||!q.old);
        en.forEach(e=>{if(e.dead)return;{const fl=flames.find(f=>f.x===Math.round(e.fx)&&f.y===Math.round(e.fy));if(fl)kill(e,!fl.e)}});
        // ennemis
        const es=(1.7+lvl*.18)*dt;dz=big?dzone():null;
        en.forEach(e=>{if(e.dead)return;const sp=es*(e.k?1.6:1)*(e.fl?1.5:1);e.cd-=dt;
          let dxx=e.tx-e.fx,dyy=e.ty-e.fy,dist=Math.hypot(dxx,dyy);
          if(bombAt(e.tx,e.ty)&&(e.tx!==Math.round(e.fx)||e.ty!==Math.round(e.fy))){const ox=Math.round(e.fx),oy=Math.round(e.fy);e.tx=ox;e.ty=oy;dist=Math.hypot(e.tx-e.fx,e.ty-e.fy)}
          if(dist<=sp){e.fx=e.tx;e.fy=e.ty;e.x=e.tx;e.y=e.ty;
            e.fl=0;
            if(big){if(!dz)dz=dzone();
              if(e.cd<=0&&bombs.length<10&&Math.random()<(Math.hypot(e.x-px,e.y-py)<7?.5:.1)){
                const nb={x:e.x,y:e.y,f:2.4,r:2,pass:true,e:1};bombs.push(nb);dz=dzone();
                const es2=flee(e.x,e.y,8),espd=(1.7+lvl*.18)*(e.k?1.6:1)*1.5;
                if(es2&&es2.length/espd<1.7){e.path=es2;e.cd=5+Math.random()*5;SFX.blip(150,.06)}else{bombs.pop();dz=dzone()}}
              if(inDz(e.x,e.y)&&!(e.path&&e.path.length)){const pf=flee(e.x,e.y,10);if(pf)e.path=pf}}
            if(e.path&&e.path.length&&canE(e.path[0][0],e.path[0][1])){const nx=e.path.shift();e.dx=nx[0]-e.x;e.dy=nx[1]-e.y;e.tx=nx[0];e.ty=nx[1];e.fl=1}
            else{e.path=[];
            let D=[[1,0],[-1,0],[0,1],[0,-1]].filter(([a,b])=>canE(e.x+a,e.y+b));
            if(big){D=D.filter(([a,b])=>!inDz(e.x+a,e.y+b))}
            if(D.length){let c2;if(e.dx!==undefined&&Math.random()<.7&&D.some(([a,b])=>a===e.dx&&b===e.dy))c2=[e.dx,e.dy];else{const nb=D.filter(([a,b])=>!(a===-e.dx&&b===-e.dy));c2=(nb.length?nb:D)[Math.floor(Math.random()*(nb.length?nb.length:D.length))]}
              e.dx=c2[0];e.dy=c2[1];e.tx=e.x+c2[0];e.ty=e.y+c2[1]}}}
          else{e.fx+=dxx/dist*sp;e.fy+=dyy/dist*sp}
          if(Math.hypot(e.fx-px,e.fy-py)<.62)hurt()});
        en=en.filter(e=>!e.dead);
        if(!en.length&&mode==='play'){mode='clear';tm=1.6;gain+=big?15:5;pts+=big?1500:500;SFX.heart();msg='Niveau '+lvl+' terminé !'}
      }else if(mode==='clear'){tm-=dt;flames.forEach(f=>f.t-=dt);flames=flames.filter(f=>f.t>0);if(tm<=0){lvl++;mode='play';gen()}}
      // rendu
      c.fillStyle='#0f1a14';c.fillRect(0,0,W,H);
      camx=big?Math.max(0,Math.min(C*CZ-W,px*CZ+CZ/2-W/2)):0;camy=big?Math.max(0,Math.min(R*CZ-VH,py*CZ+CZ/2-VH/2)):0;if(ban>0)ban-=dt;
      c.save();c.beginPath();c.rect(0,OY,W,VH);c.clip();c.translate(-camx,-camy);
      for(let y=0;y<R;y++)for(let x=0;x<C;x++){const X=OX+x*CZ,Y=OY+y*CZ,v=g[y][x];if(X-camx>W||X+CZ<camx||Y-camy>H||Y+CZ-camy<OY)continue;
        c.fillStyle=(x+y)%2?'#1d3a2c':'#21412f';c.fillRect(X,Y,CZ,CZ);
        if(v===1){c.fillStyle='#4a557f';c.fillRect(X,Y,CZ,CZ);c.fillStyle='#8f9bd8';c.fillRect(X,Y,CZ,3);c.fillRect(X,Y,3,CZ);c.fillStyle='#2a3270';c.fillRect(X,Y+CZ-3,CZ,3);c.fillRect(X+CZ-3,Y,3,CZ);c.fillStyle='#5a669a';c.fillRect(X+6,Y+6,CZ-12,CZ-12)}
        else if(v===2){c.fillStyle='#8a5a34';c.fillRect(X+1,Y+1,CZ-2,CZ-2);c.fillStyle='#c08a52';c.fillRect(X+1,Y+1,CZ-2,3);c.fillRect(X+1,Y+1,3,CZ-2);c.fillStyle='#5e3a1e';c.fillRect(X+1,Y+CZ-4,CZ-2,3);c.fillRect(X+CZ-4,Y+1,3,CZ-2);c.fillStyle='#6a4326';c.fillRect(X+5,Y+CZ/2-1,CZ-10,2);c.fillRect(X+CZ/2-1,Y+5,2,CZ-10)}}
      pups.forEach(q=>{const X=OX+q.x*CZ,Y=OY+q.y*CZ,col=q.k==='r'?'#ff7d3a':q.k==='b'?'#7dffb0':'#5ad1ff';c.fillStyle='#0b0d22';c.fillRect(X+3,Y+3,CZ-6,CZ-6);c.fillStyle=col;c.fillRect(X+5,Y+5,CZ-10,CZ-10);c.fillStyle='#0b0d22';c.font='bold 12px monospace';c.textAlign='center';c.fillText(q.k==='r'?'+':q.k==='b'?'●':'»',X+CZ/2,Y+CZ/2+4)});
      bombs.forEach(b=>{const X=OX+b.x*CZ+CZ/2,Y=OY+b.y*CZ+CZ/2,pl2=1+.12*Math.sin(t*14);c.fillStyle=b.e?'#4a0b1c':'#0b0d22';c.beginPath();c.arc(X,Y+1,9*pl2,0,7);c.fill();c.fillStyle=b.e?'#a02a44':'#3a3f66';c.beginPath();c.arc(X-3,Y-2,3,0,7);c.fill();c.fillStyle='#8a5a34';c.fillRect(X+3,Y-12,3,5);c.fillStyle=Math.floor(t*12)%2?'#ffe066':'#ff5a6e';c.fillRect(X+3,Y-15,4,4)});
      flames.forEach(f=>{const X=OX+f.x*CZ,Y=OY+f.y*CZ,a=Math.min(1,f.t/.2);c.globalAlpha=a;c.fillStyle='#ff5a1f';c.fillRect(X+1,Y+1,CZ-2,CZ-2);c.fillStyle='#ffb347';c.fillRect(X+4,Y+4,CZ-8,CZ-8);c.fillStyle='#fff3a8';c.fillRect(X+8,Y+8,CZ-16,CZ-16);c.globalAlpha=1});
      en.forEach(e=>{const X=OX+e.fx*CZ+CZ/2,Y=OY+e.fy*CZ+CZ/2,wb=Math.sin(t*8+e.t)*1.5,col=e.k?'#ff7d8c':'#c79bff',hi=e.k?'#ffc2cb':'#e6d2ff';c.fillStyle=col;c.beginPath();c.ellipse(X,Y+wb*.4,10,9+wb*.5,0,0,7);c.fill();c.fillStyle=hi;c.beginPath();c.ellipse(X-3,Y-4,3,2,0,0,7);c.fill();c.fillStyle='#fff';c.fillRect(X-6,Y-3,5,6);c.fillRect(X+1,Y-3,5,6);c.fillStyle='#0b0d22';c.fillRect(X-4,Y-1,3,4);c.fillRect(X+2,Y-1,3,4);c.fillRect(X-4,Y+6,8,2)});
      fxs.forEach(f=>{const X=OX+f.x*CZ+CZ/2,Y=OY+f.y*CZ+CZ/2,k=f.t/.8,r=4+k*18;c.globalAlpha=1-k;
        for(let i=0;i<8;i++){const a=i*Math.PI/4+k*.8;c.fillStyle=i%2?'#ffe066':'#ff7d3a';c.fillRect(X+Math.cos(a)*r-2,Y+Math.sin(a)*r-2,4,4)}
        c.fillStyle='#fff';c.fillRect(X-1,Y-8-k*8,2,6);c.fillRect(X-4,Y-6-k*8,8,2);
        c.font='bold 14px monospace';c.textAlign='center';c.fillStyle='#ffe066';c.fillText('+1',X,Y-12-k*16);c.textAlign='left';c.globalAlpha=1});
      if(mode==='play'&&(inv<=0||Math.floor(t*12)%2)){const X=OX+px*CZ+CZ/2,Y=OY+py*CZ+CZ/2-(cel>0?Math.sin(Math.PI*(1-cel/.7))*8:0),sc=SUIT();c.fillStyle=sc;c.beginPath();c.ellipse(X,Y+4,8,8,0,0,7);c.fill();c.fillStyle=mixHex(sc,.5);c.fillRect(X-6,Y-1,12,3);c.fillStyle='#ffd6b8';c.beginPath();c.arc(X,Y-5,7,0,7);c.fill();c.fillStyle=sc;c.beginPath();c.arc(X,Y-8,7,Math.PI,0);c.fill();c.fillRect(X-7,Y-9,14,3);c.fillStyle='#0b0d22';c.fillRect(X-4,Y-6,2,3);c.fillRect(X+2,Y-6,2,3);c.fillStyle='#ff5a6e';c.fillRect(X-1,Y-16,2,4);c.fillStyle=mixHex(sc,-.4);c.fillRect(X-6,Y+10,5,3);c.fillRect(X+1,Y+10,5,3);
        if(cel>0){c.fillStyle='#ffd6b8';c.fillRect(X-10,Y-9,3,9);c.fillRect(X+7,Y-9,3,9);c.fillStyle=sc;c.fillRect(X-10,Y-1,3,3);c.fillRect(X+7,Y-1,3,3);
          c.fillStyle='#ff5a6e';c.fillRect(X-4,Y-4,2,2);c.fillRect(X+2,Y-4,2,2);c.fillRect(X-3,Y-2,6,1);
          for(let i=0;i<4;i++){const a=t*9+i*1.57,rr=15+Math.sin(t*14+i)*2,sx=X+Math.cos(a)*rr,sy=Y-4+Math.sin(a)*rr*.8;c.fillStyle=i%2?'#ffe066':'#fff';c.fillRect(sx-1,sy-3,2,6);c.fillRect(sx-3,sy-1,6,2)}}}
      c.restore();
      c.fillStyle='#0b0d22';c.fillRect(0,0,W,26);c.font='bold 13px monospace';c.textAlign='left';c.fillStyle='#ff7d8c';c.fillText('♥'.repeat(lives),10,18);c.fillStyle='#e8ecff';c.fillText('N'+lvl,60,18);c.textAlign='center';c.font='700 15px monospace';c.fillText('Score '+pts,W/2+10,18);c.font='bold 13px monospace';c.textAlign='right';c.fillStyle='#f4bf4f';c.fillText('+'+gain+' pièces',W-10,18);
      c.textAlign='left';c.fillStyle='#8f96c8';c.font='11px monospace';c.fillText('Bombes '+maxB+'  ·  Portée '+rng+'  ·  Monstres '+en.length,8,H-6);
      if(ban>0&&mode==='play'){c.fillStyle='rgba(11,13,34,.78)';c.fillRect(0,H/2-34,W,68);c.textAlign='center';c.fillStyle='#ffb347';c.font='bold 20px monospace';c.fillText('Niveau '+lvl+' · Grande carte !',W/2,H/2-6);c.fillStyle='#ff7d8c';c.font='bold 13px monospace';c.fillText('Les monstres posent des bombes',W/2,H/2+16);c.textAlign='left'}
      if(mode==='clear'){c.fillStyle='rgba(11,13,34,.72)';c.fillRect(0,H/2-30,W,60);c.fillStyle='#7dffb0';c.font='bold 22px monospace';c.textAlign='center';c.fillText(msg,W/2,H/2+7);c.textAlign='left'}
    };
  }else if(id==='mine'){
    const LV=[[9,10],[10,15],[12,24],[12,30]],NC=['','#5ad1ff','#7dffb0','#ff7d8c','#c79bff','#ffa05a','#5ad1ff','#fff','#aaa'];
    let lvl=1,gain=0,pts=0,n=9,mines=10,CSZ=36,X0=0,Y0=0,grid=[],cx=4,cy=4,first=true,safeLeft=0,opened=0,mode='play',tm=0,t=0,flags=0;
    run.pay=()=>gain;
    const init=()=>{const L=LV[Math.min(lvl-1,LV.length-1)];n=L[0];mines=L[1];CSZ=Math.floor(330/n);X0=Math.floor((W-n*CSZ)/2);Y0=24+Math.floor((H-24-n*CSZ)/2);grid=Array.from({length:n},()=>Array.from({length:n},()=>({m:0,o:0,f:0,c:0})));cx=cy=Math.floor(n/2);first=true;safeLeft=n*n-mines;flags=0;mode='play'};
    init();
    const nb=(x,y,f)=>{for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){if(!i&&!j)continue;const a=x+i,b=y+j;if(a>=0&&b>=0&&a<n&&b<n)f(a,b)}};
    const place=(sx,sy)=>{let k=0;while(k<mines){const x=Math.floor(Math.random()*n),y=Math.floor(Math.random()*n);if(grid[y][x].m||(Math.abs(x-sx)<=1&&Math.abs(y-sy)<=1))continue;grid[y][x].m=1;k++}
      for(let y=0;y<n;y++)for(let x=0;x<n;x++){let q=0;nb(x,y,(a,b)=>{q+=grid[b][a].m});grid[y][x].c=q}};
    const open=(x,y)=>{const q=grid[y][x];if(q.o||q.f)return;q.o=1;if(q.m)return;safeLeft--;pts+=10;opened++;if(opened%10===0){gain++;SFX.coin()}if(q.c===0)nb(x,y,open)};
    const reveal=(x,y)=>{if(mode!=='play')return;const q=grid[y][x];if(q.f||q.o)return;if(first){place(x,y);first=false}
      if(q.m){mode='lost';tm=1.1;SFX.death();grid.forEach(r=>r.forEach(z=>{if(z.m)z.o=1}));return}
      open(x,y);SFX.blip(440+Math.min(8,q.c)*40,.05);
      if(safeLeft<=0){gain+=10;pts+=200*lvl;lvl++;mode='won';tm=1.3;SFX.heart()}};
    const flag=(x,y)=>{if(mode!=='play')return;const q=grid[y][x];if(q.o)return;q.f^=1;flags+=q.f?1:-1;SFX.blip(300,.05)};
    puzAct=k=>{if(over||paused||mode!=='play')return;if(k==='left')cx=Math.max(0,cx-1);else if(k==='right')cx=Math.min(n-1,cx+1);else if(k==='up')cy=Math.max(0,cy-1);else if(k==='down')cy=Math.min(n-1,cy+1);else if(k==='fire')reveal(cx,cy);else if(k==='flag')flag(cx,cy)};
    const cellAt=(px,py)=>{const x=Math.floor((px-X0)/CSZ),y=Math.floor((py-Y0)/CSZ);return x>=0&&y>=0&&x<n&&y<n?[x,y]:null};
    ptrAct=(px,py,btn)=>{const q=cellAt(px,py);if(!q)return;cx=q[0];cy=q[1];if(btn===2)flag(cx,cy);else reveal(cx,cy)};
    ptrMove=(px,py)=>{const q=cellAt(px,py);if(q){cx=q[0];cy=q[1]}};
    step=dt=>{t+=dt;
      if(tm>0){tm-=dt;if(tm<=0){if(mode==='lost'){over=true;run.stop();arcEnd(id,gain,pts,'Boum !');return}if(mode==='won')init()}}
      c.fillStyle='#0b0d22';c.fillRect(0,0,W,H);
      for(let y=0;y<n;y++)for(let x=0;x<n;x++){const q=grid[y][x],px=X0+x*CSZ,py=Y0+y*CSZ;
        if(!q.o){c.fillStyle='#2f3891';c.fillRect(px+1,py+1,CSZ-2,CSZ-2);c.fillStyle='#4a54b0';c.fillRect(px+1,py+1,CSZ-2,3);c.fillRect(px+1,py+1,3,CSZ-2);c.fillStyle='#232a63';c.fillRect(px+1,py+CSZ-4,CSZ-2,3);
          if(q.f){c.fillStyle='#e8ecff';c.fillRect(px+CSZ/2-1,py+CSZ*.2,2,CSZ*.6);c.fillStyle='#ff5a6e';c.beginPath();c.moveTo(px+CSZ/2+1,py+CSZ*.2);c.lineTo(px+CSZ*.78,py+CSZ*.35);c.lineTo(px+CSZ/2+1,py+CSZ*.5);c.fill()}}
        else{c.fillStyle='#10132e';c.fillRect(px+1,py+1,CSZ-2,CSZ-2);
          if(q.m){c.fillStyle='#ff5a6e';c.beginPath();c.arc(px+CSZ/2,py+CSZ/2,CSZ*.24,0,6.283);c.fill();c.fillRect(px+CSZ/2-1,py+CSZ*.15,2,CSZ*.7);c.fillRect(px+CSZ*.15,py+CSZ/2-1,CSZ*.7,2)}
          else if(q.c){c.fillStyle=NC[q.c];c.font='bold '+Math.floor(CSZ*.55)+'px monospace';c.textAlign='center';c.fillText(String(q.c),px+CSZ/2,py+CSZ*.7)}}}
      if(mode==='play'){c.strokeStyle='#ffe066';c.lineWidth=2;c.strokeRect(X0+cx*CSZ+1,Y0+cy*CSZ+1,CSZ-2,CSZ-2)}
      c.fillStyle='#0b0d22';c.fillRect(0,0,W,24);
      c.font='bold 13px monospace';c.textAlign='left';c.fillStyle='#ff7d8c';c.fillText('MINES '+(mines-flags),10,17);c.fillStyle='#e8ecff';c.textAlign='center';c.font='700 15px monospace';c.fillText('Score '+pts,W/2,17);c.font='bold 13px monospace';c.textAlign='right';c.fillStyle='#f4bf4f';c.fillText('+'+gain+' pièces',W-10,17);c.textAlign='left';
      if(mode==='won'){c.fillStyle='rgba(11,13,34,.7)';c.fillRect(0,150,W,60);c.fillStyle='#7dffb0';c.font='bold 22px monospace';c.textAlign='center';c.fillText('Grille terminée !',W/2,188);c.textAlign='left'}
    };
  }else if(id==='c4'){
    const COLS=7,ROWS=6,CS=46,X0=19,Y0=70,ORD=[3,2,4,1,5,0,6],T4=state.c4Team?1:0,PC=T4?'#ffd23f':'#ff5a6e',AC=T4?'#ff5a6e':'#ffd23f';
    let b=[],lvl=1,gain=0,pts=0,col=3,turn=1,mode='play',tm=0,t=0,win=[],aiT=0;
    run.pay=()=>gain;
    const rowOf=(bd,c0)=>{for(let r=ROWS-1;r>=0;r--)if(!bd[r][c0])return r;return -1};
    const fresh=()=>{b=Array.from({length:ROWS},()=>Array(COLS).fill(0));turn=(lvl%2)?1:2;mode='play';win=[];if(turn===2)aiT=.7};
    fresh();
    const four=(bd,p)=>{const D=[[0,1],[1,0],[1,1],[1,-1]];for(let r=0;r<ROWS;r++)for(let c0=0;c0<COLS;c0++){if(bd[r][c0]!==p)continue;for(const [dr,dc] of D){const cells=[];for(let k=0;k<4;k++){const rr=r+dr*k,cc=c0+dc*k;if(rr<0||rr>=ROWS||cc<0||cc>=COLS||bd[rr][cc]!==p)break;cells.push([rr,cc])}if(cells.length===4)return cells}}return null};
    const full=bd=>bd[0].every(v=>v);
    const evalB=bd=>{let s2=0;const D=[[0,1],[1,0],[1,1],[1,-1]];
      for(let r=0;r<ROWS;r++){if(bd[r][3]===2)s2+=3;else if(bd[r][3]===1)s2-=3;
        for(let c0=0;c0<COLS;c0++)for(const [dr,dc] of D){const er=r+dr*3,ec=c0+dc*3;if(er<0||er>=ROWS||ec<0||ec>=COLS)continue;let a=0,h=0,e=0;for(let k=0;k<4;k++){const v=bd[r+dr*k][c0+dc*k];v===2?a++:v===1?h++:e++}
          if(a&&h)continue;if(a===3)s2+=12;else if(a===2)s2+=4;else if(h===3)s2-=14;else if(h===2)s2-=4}}
      return s2};
    const mm=(bd,d,al,be,max)=>{if(four(bd,2))return 100000+d;if(four(bd,1))return -100000-d;if(full(bd))return 0;if(d===0)return evalB(bd);
      if(max){let v=-1e9;for(const c0 of ORD){const r=rowOf(bd,c0);if(r<0)continue;bd[r][c0]=2;v=Math.max(v,mm(bd,d-1,al,be,false));bd[r][c0]=0;al=Math.max(al,v);if(al>=be)break}return v}
      let v=1e9;for(const c0 of ORD){const r=rowOf(bd,c0);if(r<0)continue;bd[r][c0]=1;v=Math.min(v,mm(bd,d-1,al,be,true));bd[r][c0]=0;be=Math.min(be,v);if(al>=be)break}return v};
    const aiMove=()=>{const ok=[0,1,2,3,4,5,6].filter(c0=>rowOf(b,c0)>=0);if(lvl===1&&Math.random()<.3)return ok[Math.floor(Math.random()*ok.length)];
      const dep=Math.min(6,1+lvl);let best=-1e9,bc=ok[0];for(const c0 of ORD){const r=rowOf(b,c0);if(r<0)continue;b[r][c0]=2;const v=mm(b,dep-1,-1e9,1e9,false);b[r][c0]=0;if(v>best){best=v;bc=c0}}return bc};
    const play=(c0,p)=>{const r=rowOf(b,c0);if(r<0||mode!=='play')return false;b[r][c0]=p;SFX.bounce();const w=four(b,p);
      if(w){win=w;tm=1.6;if(p===1){gain+=10;pts+=100*lvl;mode='won';SFX.heart()}else{mode='lost';SFX.death()}}
      else if(full(b)){mode='draw';gain+=5;pts+=20;tm=1.2}
      else{turn=3-p;if(turn===2)aiT=.5}return true};
    puzAct=k=>{if(over||paused||mode!=='play'||turn!==1)return;if(k==='left')col=Math.max(0,col-1);else if(k==='right')col=Math.min(COLS-1,col+1);else if(k==='fire')play(col,1)};
    const colAt=px=>{const c0=Math.floor((px-X0)/CS);return c0>=0&&c0<COLS?c0:-1};
    ptrAct=(px,py)=>{const c0=colAt(px);if(c0<0)return;col=c0;if(turn===1&&mode==='play')play(col,1)};
    ptrMove=px=>{const c0=colAt(px);if(c0>=0)col=c0};
    step=dt=>{t+=dt;
      if(mode==='play'&&turn===2){aiT-=dt;if(aiT<=0)play(aiMove(),2)}
      if(tm>0){tm-=dt;if(tm<=0){if(mode==='lost'){over=true;run.stop();const lost=Math.min(10,state.coins);state.coins-=lost;save(true);updateHud();arcEnd(id,gain,pts,'Perdu ! −'+lost+' pièces');return}lvl++;fresh()}}
      c.fillStyle='#0b0d22';c.fillRect(0,0,W,H);
      c.fillStyle='#233f9e';c.beginPath();c.roundRect?c.roundRect(X0-6,Y0-6,COLS*CS+12,ROWS*CS+12,12):c.rect(X0-6,Y0-6,COLS*CS+12,ROWS*CS+12);c.fill();
      for(let r=0;r<ROWS;r++)for(let c0=0;c0<COLS;c0++){const v=b[r][c0],x=X0+c0*CS+CS/2,y=Y0+r*CS+CS/2;c.fillStyle=v===1?PC:v===2?AC:'#0b0d22';c.beginPath();c.arc(x,y,CS*.4,0,6.283);c.fill();
        if(v){c.fillStyle='rgba(255,255,255,.28)';c.beginPath();c.arc(x-5,y-6,CS*.14,0,6.283);c.fill()}}
      win.forEach(([r,c0])=>{c.strokeStyle='#fff';c.lineWidth=3;c.beginPath();c.arc(X0+c0*CS+CS/2,Y0+r*CS+CS/2,CS*.42,0,6.283);c.stroke()});
      if(mode==='play'&&turn===1){c.globalAlpha=.65;c.fillStyle=PC;c.beginPath();c.arc(X0+col*CS+CS/2,Y0-34,CS*.36,0,6.283);c.fill();c.globalAlpha=1}
      c.font='bold 13px monospace';c.textAlign='left';c.fillStyle='#e8ecff';c.fillText('MANCHE '+lvl,10,17);c.textAlign='center';c.font='700 15px monospace';c.fillText('Score '+pts,W/2,17);c.font='bold 13px monospace';c.textAlign='right';c.fillStyle='#f4bf4f';c.fillText('+'+gain+' pièces',W-10,17);
      c.textAlign='center';c.fillStyle='#8f96c8';c.fillText(mode==='won'?'Manche gagnée !':mode==='lost'?'L’ordinateur gagne…':mode==='draw'?'Match nul':turn===1?'À toi !':'L’ordinateur réfléchit…',W/2,H-14);c.textAlign='left';
    };
  }else if(id==='ttt'){
    const TT=state.tttTeam?1:0,CS=100,X0=30,Y0=56,L=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
    let b=Array(9).fill(0),lvl=1,gain=0,pts=0,cur=4,turn=1,mode='play',tm=0,aiT=0,line=null,t=0;
    run.pay=()=>gain;
    const fresh=()=>{b=Array(9).fill(0);turn=(lvl%2)?1:2;mode='play';line=null;if(turn===2)aiT=.6};
    fresh();
    const winner=bd=>{for(const l of L)if(bd[l[0]]&&bd[l[0]]===bd[l[1]]&&bd[l[1]]===bd[l[2]])return l;return null};
    const mm=(bd,p)=>{const w=winner(bd);if(w)return bd[w[0]]===2?1:-1;if(bd.every(v=>v))return 0;let best=p===2?-2:2;for(let i=0;i<9;i++){if(bd[i])continue;bd[i]=p;const v=mm(bd,3-p);bd[i]=0;best=p===2?Math.max(best,v):Math.min(best,v)}return best};
    const aiMove=()=>{const e=b.map((v,i)=>v?-1:i).filter(i=>i>=0);if(Math.random()<Math.max(.05,.6-.13*(lvl-1)))return e[Math.floor(Math.random()*e.length)];
      let bs=-2,bm=[];for(const i of e){b[i]=2;const v=mm(b,1);b[i]=0;if(v>bs){bs=v;bm=[i]}else if(v===bs)bm.push(i)}return bm[Math.floor(Math.random()*bm.length)]};
    const put=(i,p)=>{if(b[i]||mode!=='play')return;b[i]=p;SFX.blip(p===1?523:392,.08);const w=winner(b);
      if(w){line=w;tm=1.4;if(p===1){gain+=10;pts+=100*lvl;mode='won';SFX.heart()}else{mode='lost';SFX.death()}}
      else if(b.every(v=>v)){mode='draw';gain+=5;pts+=30;tm=1.1}
      else{turn=3-p;if(turn===2)aiT=.5}};
    puzAct=k=>{if(over||paused||mode!=='play'||turn!==1)return;let x=cur%3,y=Math.floor(cur/3);if(k==='left')x=Math.max(0,x-1);else if(k==='right')x=Math.min(2,x+1);else if(k==='up')y=Math.max(0,y-1);else if(k==='down')y=Math.min(2,y+1);else if(k==='fire'){put(cur,1);return}cur=y*3+x};
    const cellAt=(px,py)=>{const x=Math.floor((px-X0)/CS),y=Math.floor((py-Y0)/CS);return x>=0&&y>=0&&x<3&&y<3?y*3+x:-1};
    ptrAct=(px,py)=>{const i=cellAt(px,py);if(i<0)return;cur=i;if(turn===1)put(i,1)};
    ptrMove=(px,py)=>{const i=cellAt(px,py);if(i>=0)cur=i};
    step=dt=>{t+=dt;
      if(mode==='play'&&turn===2){aiT-=dt;if(aiT<=0)put(aiMove(),2)}
      if(tm>0){tm-=dt;if(tm<=0){if(mode==='lost'){over=true;run.stop();const lost=Math.min(5,state.coins);state.coins-=lost;save(true);updateHud();arcEnd(id,gain,pts,'Perdu ! −'+lost+' pièces');return}lvl++;fresh()}}
      c.fillStyle='#0b0d22';c.fillRect(0,0,W,H);
      c.strokeStyle='#4a54b0';c.lineWidth=4;c.lineCap='round';for(let i=1;i<3;i++){c.beginPath();c.moveTo(X0+i*CS,Y0+8);c.lineTo(X0+i*CS,Y0+3*CS-8);c.stroke();c.beginPath();c.moveTo(X0+8,Y0+i*CS);c.lineTo(X0+3*CS-8,Y0+i*CS);c.stroke()}
      if(mode==='play'&&turn===1){c.fillStyle='rgba(255,224,102,.12)';c.fillRect(X0+(cur%3)*CS+4,Y0+Math.floor(cur/3)*CS+4,CS-8,CS-8)}
      b.forEach((v,i)=>{if(!v)return;const x=X0+(i%3)*CS+CS/2,y=Y0+Math.floor(i/3)*CS+CS/2;c.lineWidth=9;
        if(v===(TT?2:1)){c.strokeStyle='#5ad1ff';c.beginPath();c.moveTo(x-24,y-24);c.lineTo(x+24,y+24);c.moveTo(x+24,y-24);c.lineTo(x-24,y+24);c.stroke()}
        else{c.strokeStyle='#ff5a6e';c.beginPath();c.arc(x,y,27,0,6.283);c.stroke()}});
      if(line){const a=line[0],z=line[2];c.strokeStyle='#fff';c.lineWidth=5;c.beginPath();c.moveTo(X0+(a%3)*CS+CS/2,Y0+Math.floor(a/3)*CS+CS/2);c.lineTo(X0+(z%3)*CS+CS/2,Y0+Math.floor(z/3)*CS+CS/2);c.stroke()}
      c.lineCap='butt';
      c.font='bold 13px monospace';c.textAlign='left';c.fillStyle='#e8ecff';c.fillText('PARTIE '+lvl,10,17);c.textAlign='center';c.font='700 15px monospace';c.fillText('Score '+pts,W/2,17);c.font='bold 13px monospace';c.textAlign='right';c.fillStyle='#f4bf4f';c.fillText('+'+gain+' pièces',W-10,17);
      c.textAlign='center';c.fillStyle='#8f96c8';c.fillText(mode==='won'?'Gagné !':mode==='lost'?'L’ordinateur gagne…':mode==='draw'?'Match nul':turn===1?(TT?'À toi (O)':'À toi (X)'):'L’ordinateur réfléchit…',W/2,H-14);c.textAlign='left';
    };
  }else if(id==='pipe'){
    const DIRS=[[0,-1],[1,0],[0,1],[-1,0]];
    let lvl=1,lives=3,gain=0,pts=0,n=5,cs=57,X0=37,Y0=36,grid=[],sr=0,er=0,cur=0,tleft=0,tmax=40,mode='play',fl=0,dist=[],maxd=0,tm=0,t=0,msg='',msgT=0,early=false,ok=false;
    run.pay=()=>gain;
    const rot=m=>((m<<1)|(m>>3))&15;
    const calc=()=>{dist=Array(n*n).fill(-1);const q=[];if(grid[sr*n].m&8){dist[sr*n]=0;q.push(sr*n)}
      while(q.length){const i=q.shift(),x=i%n,y=(i/n)|0;for(let d=0;d<4;d++){if(!(grid[i].m&(1<<d)))continue;const nx=x+DIRS[d][0],ny=y+DIRS[d][1];if(nx<0||ny<0||nx>=n||ny>=n)continue;const j=ny*n+nx;if(dist[j]>=0)continue;if(grid[j].m&(1<<((d+2)&3))){dist[j]=dist[i]+1;q.push(j)}}}
      maxd=Math.max(...dist);const s=er*n+n-1;return dist[s]>=0&&!!(grid[s].m&2)};
    const gen=()=>{
      n=Math.min(7,4+Math.ceil(lvl/2));cs=Math.floor(288/n);X0=Math.round((W-n*cs)/2);Y0=36;
      sr=Math.floor(Math.random()*n);er=Math.floor(Math.random()*n);
      let p=null;for(let tr=0;tr<60&&!p;tr++){const seen=new Set(),pp=[];let cnt=0;
        const dfs=(x,y)=>{if(++cnt>6000)return false;pp.push([x,y]);seen.add(y*n+x);if(x===n-1&&y===er)return true;
          const ds=[0,1,1,1,2,3].sort(()=>Math.random()-.5).filter((v,i,a)=>a.indexOf(v)===i);
          for(const d of ds){const nx=x+DIRS[d][0],ny=y+DIRS[d][1];if(nx<0||ny<0||nx>=n||ny>=n||seen.has(ny*n+nx))continue;if(dfs(nx,ny))return true}
          pp.pop();seen.delete(y*n+x);return false};
        if(dfs(0,sr))p=pp}
      if(!p){p=[];for(let x=0;x<n;x++)p.push([x,sr]);let y=sr;while(y!==er){y+=y<er?1:-1;p.push([n-1,y])}}
      const ms=[[5,.3],[3,.4],[7,.2],[15,.1]];
      grid=Array.from({length:n*n},()=>{let r=Math.random(),m=3;for(const [mm,w] of ms){if(r<w){m=mm;break}r-=w}return {m}});
      p.forEach(([x,y],i)=>{let m=0;if(i===0)m|=8;else{const [px,py]=p[i-1];for(let d=0;d<4;d++)if(x+DIRS[d][0]===px&&y+DIRS[d][1]===py)m|=1<<d}
        if(i===p.length-1)m|=2;else{const [qx,qy]=p[i+1];for(let d=0;d<4;d++)if(x+DIRS[d][0]===qx&&y+DIRS[d][1]===qy)m|=1<<d}
        grid[y*n+x].m=m});
      grid.forEach(g=>{for(let k=Math.floor(Math.random()*4);k>0;k--)g.m=rot(g.m)});
      let guard=0;while(calc()&&guard++<4)grid[sr*n].m=rot(grid[sr*n].m);
      cur=sr*n;tmax=Math.max(18,42-lvl*3);tleft=tmax;mode='play';fl=0;early=false;calc()};
    gen();
    const launch=()=>{if(mode!=='play')return;early=tleft>2;ok=calc();mode='flow';fl=0;SFX.blip(330,.12)};
    const rotAt=i=>{if(mode!=='play')return;grid[i].m=rot(grid[i].m);SFX.blip(420+((i*37)%5)*40,.04)};
    puzAct=k=>{if(over||paused||mode!=='play')return;let x=cur%n,y=(cur/n)|0;if(k==='left')x=Math.max(0,x-1);else if(k==='right')x=Math.min(n-1,x+1);else if(k==='up')y=Math.max(0,y-1);else if(k==='down')y=Math.min(n-1,y+1);else if(k==='fire'){rotAt(cur);return}else if(k==='go'){launch();return}cur=y*n+x};
    const cellAt=(px,py)=>{const x=Math.floor((px-X0)/cs),y=Math.floor((py-Y0)/cs);return x>=0&&y>=0&&x<n&&y<n?y*n+x:-1};
    ptrAct=(px,py)=>{if(mode!=='play')return;if(px<X0&&py>=Y0+sr*cs&&py<Y0+(sr+1)*cs){launch();return}const i=cellAt(px,py);if(i<0)return;cur=i;rotAt(i)};
    ptrMove=(px,py)=>{const i=cellAt(px,py);if(i>=0)cur=i};
    const pipeCol=(wet)=>wet?['#2f8fe0','#6fd0ff','#c8f0ff']:['#5a639e','#8f9bd6','#c4cbf0'];
    const drawTile=(x,y,m,wet)=>{const [dk,md,hi]=pipeCol(wet),w=cs*.3,cx=x+cs/2,cy=y+cs/2;
      c.fillStyle='#141941';c.fillRect(x+1,y+1,cs-2,cs-2);c.fillStyle='#10143a';c.fillRect(x+3,y+3,cs-6,cs-6);
      for(let d=0;d<4;d++){if(!(m&(1<<d)))continue;const ex=cx+DIRS[d][0]*cs/2,ey=cy+DIRS[d][1]*cs/2;
        const rx=Math.min(cx,ex)-(DIRS[d][0]?0:w/2),ry=Math.min(cy,ey)-(DIRS[d][1]?0:w/2),rw=DIRS[d][0]?Math.abs(ex-cx):w,rh=DIRS[d][1]?Math.abs(ey-cy):w;
        c.fillStyle=dk;c.fillRect(rx,ry,rw,rh);
        c.fillStyle=md;if(DIRS[d][0])c.fillRect(rx,ry+w*.2,rw,w*.6);else c.fillRect(rx+w*.2,ry,w*.6,rh);
        c.fillStyle=hi;if(DIRS[d][0])c.fillRect(rx,ry+w*.28,rw,w*.14);else c.fillRect(rx+w*.28,ry,w*.14,rh)}
      c.fillStyle=dk;c.beginPath();c.arc(cx,cy,w*.72,0,6.283);c.fill();c.fillStyle=md;c.beginPath();c.arc(cx,cy,w*.52,0,6.283);c.fill();c.fillStyle=hi;c.beginPath();c.arc(cx-w*.14,cy-w*.14,w*.16,0,6.283);c.fill();
      for(let d=0;d<4;d++)if(m&(1<<d)){const ex=cx+DIRS[d][0]*(cs/2-2),ey=cy+DIRS[d][1]*(cs/2-2);c.fillStyle=dk;c.fillRect(ex-(DIRS[d][0]?2:w*.62),ey-(DIRS[d][1]?2:w*.62),DIRS[d][0]?4:w*1.24,DIRS[d][1]?4:w*1.24)}};
    step=dt=>{t+=dt;
      if(mode==='play'){tleft-=dt;if(tleft<=0){tleft=0;launch()}}
      else if(mode==='flow'){fl+=dt*5;if(fl>maxd+1.2){if(ok){const bonus=early?Math.floor(tleft/6):0;gain+=5+bonus;pts+=100*lvl+Math.round(tleft)*5;msg='Réseau relié ! +'+(5+bonus)+' pièces';SFX.coin();mode='res';tm=1.5;lvl++}else{lives--;msg='Fuite !';SFX.miss();mode='res';tm=1.5;ok=false}msgT=tm}}
      else if(mode==='res'){tm-=dt;if(tm<=0){if(!ok&&lives<=0){over=true;run.stop();SFX.death();arcEnd(id,gain,pts,'Inondation ! Niveau '+lvl);return}gen()}}
      c.fillStyle='#0b0d22';c.fillRect(0,0,W,H);
      c.font='bold 13px monospace';c.textAlign='left';c.fillStyle='#e8ecff';c.fillText('NIVEAU '+lvl,10,17);c.textAlign='center';c.font='700 15px monospace';c.fillText('Score '+pts,W/2,17);c.font='bold 13px monospace';c.textAlign='right';c.fillStyle='#f4bf4f';c.fillText('+'+gain+' pièces',W-10,17);
      c.fillStyle='#1a1f55';c.fillRect(10,24,W-20,6);c.fillStyle=tleft<6?'#ff5a6e':'#4be07a';c.fillRect(10,24,(W-20)*tleft/tmax,6);
      for(let i=0;i<n*n;i++){const x=X0+(i%n)*cs,y=Y0+((i/n)|0)*cs;drawTile(x,y,grid[i].m,mode!=='play'&&dist[i]>=0&&dist[i]<=fl)}
      if(mode==='play'){c.strokeStyle='#ffe066';c.lineWidth=3;c.strokeRect(X0+(cur%n)*cs+2,Y0+((cur/n)|0)*cs+2,cs-4,cs-4)}
      /* réservoir (source) */
      const sy=Y0+sr*cs+cs/2,wetS=mode!=='play';
      c.fillStyle='#3a4392';c.fillRect(X0-28,sy-cs*.4,24,cs*.8);c.fillStyle='#5a68b8';c.fillRect(X0-28,sy-cs*.4,24,3);c.fillStyle=wetS?'#2f8fe0':'#232a60';c.fillRect(X0-25,sy-cs*.4+6,18,cs*.8-12);c.fillStyle='#8a98e0';c.fillRect(X0-4,sy-cs*.15,5,cs*.3);
      c.fillStyle='#e8ecff';c.font='bold 9px monospace';c.textAlign='center';c.fillText('EAU',X0-16,sy-cs*.4-3);
      /* évacuation (sortie) */
      const ey=Y0+er*cs+cs/2,sw=mode!=='play'&&ok&&fl>maxd;
      c.fillStyle='#3a4392';c.fillRect(X0+n*cs+4,ey-cs*.4,24,cs*.8);c.fillStyle='#5a68b8';c.fillRect(X0+n*cs+4,ey-cs*.4,24,3);c.fillStyle=sw?'#2f8fe0':'#232a60';c.fillRect(X0+n*cs+7,ey-cs*.4+6,18,cs*.8-12);c.fillStyle='#8a98e0';c.fillRect(X0+n*cs-1,ey-cs*.15,5,cs*.3);
      c.fillStyle='#e8ecff';c.fillText('FIN',X0+n*cs+16,ey-cs*.4-3);
      c.textAlign='center';c.font='bold 13px monospace';
      if(mode==='res'){c.fillStyle=ok?'#7dffb0':'#ff7d8c';c.fillText(msg,W/2,H-12)}
      else{c.fillStyle='#8f96c8';c.fillText(mode==='play'?'Clique le réservoir : l’eau coule':'L’eau coule…',W/2,H-12)}
      c.fillStyle='#ff5a6e';c.font='bold 15px monospace';c.textAlign='left';c.fillText('♥'.repeat(Math.max(0,lives)),8,H-8);
    };
  }else if(id==='chef'){
    const PZ=state.chefMode===1,SU=state.chefMode===2,CH=PZ||SU,CL=CH?5:0,MINL=PZ?4:3,CAP=PZ?9:8,NAMES=SU?['Riz','Saumon','Thon','Concomb.','Avocat','Nori']:PZ?['Pâte','Sauce','Fromage','Jambon','Champi.','Four']:['Pain','Steak','Salade','Tomate','Fromage','Oignon'];
    let plate=[],dish=null,drag=null,custs=[null,null,null],lives=3,served=0,gain=0,pts=0,spawnT=.3,msg='',msgT=0,flash=0,t=0,first=true,wave=1,toSpawn=2,brk=0;
    const FACE=['#f2c9a0','#d9a273','#a8744a','#f7d6b8','#c98f64'],HAIR=['#3a2a1a','#c0392b','#e8c040','#222','#7a4a2a'];
    run.pay=()=>gain;
    const lvl=()=>wave;
    const say=(m,s)=>{msg=m;msgT=1.3;if(s)s()};
    const newOrd=()=>{const mx=Math.min(PZ?5:6,1+Math.floor((lvl()+1)/2)),mn=Math.max(1,Math.ceil(mx/2)),nf=mn+Math.floor(Math.random()*(mx-mn+1)),o=[0];if(SU){for(let i=0;i<nf;i++)o.push(1+Math.floor(Math.random()*4));o.push(5);return o}if(PZ){o.push(1);for(let i=0;i<nf;i++)o.push(2+Math.floor(Math.random()*3));o.push(5);return o}for(let i=0;i<nf;i++)o.push(1+Math.floor(Math.random()*5));o.push(0);return o};
    const eq=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
    const mkCust=()=>{const o=newOrd(),pm=(8+o.length*3.6)*Math.max(.68,1-lvl()*.03);return {ord:o,pat:pm,pmax:pm,face:Math.floor(Math.random()*5),hair:Math.floor(Math.random()*5)}};
    const add=i=>{if(over||paused)return;
      if(!plate.length&&i!==0){say(SU?'Commence par le riz !':PZ?'Commence par la pâte !':'Commence par le pain !',SFX.miss);flash=.25;return}
      if(plate.length>=CAP){say(PZ?'Plateau plein !':SU?'Natte pleine !':'Assiette pleine !',SFX.miss);return}
      plate.push(i);SFX.blip(300+i*70,.05);
      if(i===CL&&plate.length>=MINL){const k=custs.findIndex(q=>q&&eq(q.ord,plate));
        if(k>=0){const q=custs[k],cn=Math.ceil(q.ord.length/2);gain+=cn;pts+=10*q.ord.length+Math.round(q.pat);served++;custs[k]=null;say('Servi ! +'+cn+' pièces',SFX.coin)}
        else say('Personne n’a commandé ça !',SFX.miss);plate=[]}
      else if(i===CL&&(CH||plate.length===2)){say(PZ?'Il manque des ingrédients !':'Il faut une garniture !',SFX.miss);plate=[]}};
    puzAct=k=>{if(typeof k==='number')add(k);else if(k==='trash'){if(plate.length||dish)SFX.blip(180,.08);plate=[];dish=null;drag=null}};
    const cardAt=(px,py)=>{for(let i=0;i<3;i++){const x=6+i*118;if(px>=x&&px<=x+112&&py>=29&&py<=151)return i}return -1};
    const BX=i=>8+i*58,BY=290,BW=54,BH=56;
    ptrAct=(px,py)=>{      if(py>=BY&&py<=BY+BH)for(let i=0;i<6;i++)if(px>=BX(i)&&px<=BX(i)+BW){add(i);return}if(px>=296&&px<=350&&py>=196&&py<=250)puzAct('trash')};
    ptrMove=(px,py)=>{if(drag){drag.x=px;drag.y=py}};
    ptrUp=(px,py)=>{if(!drag)return;const k=cardAt(px,py);drag=null;if(k<0||!custs[k]||!dish)return;const q=custs[k];
      if(eq(q.ord,dish)){const bon=q.pat/q.pmax>.5?1:0;gain+=2+bon;pts+=10*q.ord.length+Math.round(q.pat);served++;custs[k]=null;dish=null;say('Servi ! +'+(2+bon)+' pièces',SFX.coin)}
      else{q.pat-=6;dish=null;say('Ce n’est pas sa commande !',SFX.miss)}};
    const rr=(x,y,w,h,r,col)=>{c.fillStyle=col;c.beginPath();c.moveTo(x+r,y);c.lineTo(x+w-r,y);c.quadraticCurveTo(x+w,y,x+w,y+r);c.lineTo(x+w,y+h-r);c.quadraticCurveTo(x+w,y+h,x+w-r,y+h);c.lineTo(x+r,y+h);c.quadraticCurveTo(x,y+h,x,y+h-r);c.lineTo(x,y+r);c.quadraticCurveTo(x,y,x+r,y);c.fill()};
    const ing=(k,x,y,w,h,top)=>{const big=h>=10,m=w/2;
      if(k===0){if(top){const hh=h*1.15;c.fillStyle='#8a4a14';c.beginPath();c.moveTo(x-1,y+h);c.bezierCurveTo(x-1,y+h-hh*1.5,x+w+1,y+h-hh*1.5,x+w+1,y+h);c.closePath();c.fill();
          c.fillStyle='#c4802c';c.beginPath();c.moveTo(x+1,y+h-1);c.bezierCurveTo(x+1,y+h-hh*1.4,x+w-1,y+h-hh*1.4,x+w-1,y+h-1);c.closePath();c.fill();
          c.fillStyle='#e8a850';c.beginPath();c.ellipse(x+w*.36,y+h-hh*.7,w*.26,hh*.28,-.25,0,6.283);c.fill();
          c.fillStyle='#fff3c8';[[.25,.62],[.42,.82],[.58,.66],[.72,.8],[.5,.5],[.33,.78],[.66,.52]].forEach(([a2,b2])=>{c.save();c.translate(x+w*a2,y+h-hh*b2*.95);c.rotate(a2*5);c.fillRect(-1.5,-.6,3,1.3);c.restore()})}
        else{c.fillStyle='#8a4a14';c.fillRect(x,y+h*.28,w,h*.72);c.beginPath();c.arc(x+h*.4,y+h*.64,h*.36,0,6.283);c.arc(x+w-h*.4,y+h*.64,h*.36,0,6.283);c.fill();c.fillStyle='#c4802c';c.fillRect(x+1,y+h*.28,w-2,h*.5);c.fillStyle='#e0a050';c.fillRect(x+2,y+h*.28,w-4,Math.max(1,h*.14))}}
      else if(k===1){const e=big?2:1;c.fillStyle='#2a1208';c.beginPath();c.ellipse(x+m,y+h*.55,m+e,h*.5,0,0,6.283);c.fill();c.fillStyle='#5a2e18';c.beginPath();c.ellipse(x+m,y+h*.5,m+e-1,h*.44,0,0,6.283);c.fill();c.fillStyle='#7a4228';c.beginPath();c.ellipse(x+m,y+h*.4,m-2,h*.3,0,0,6.283);c.fill();
        if(big){c.strokeStyle='#2a1208';c.lineWidth=1.4;for(let i=-2;i<=2;i++){c.beginPath();c.moveTo(x+m+i*w*.16-3,y+h*.2);c.lineTo(x+m+i*w*.16+3,y+h*.8);c.stroke()}c.fillStyle='#a8683e';c.fillRect(x+w*.18,y+h*.28,w*.2,1.2)}else{c.fillStyle='#a8683e';c.fillRect(x+w*.2,y+h*.25,w*.25,1)}}
      else if(k===2){const n=big?9:6;c.fillStyle='#1d7a46';c.beginPath();c.moveTo(x-3,y+h*.7);for(let i=0;i<=n;i++)c.quadraticCurveTo(x-3+(w+6)*(i+.5)/n,y+(i%2?h*1.05:h*.55),x-3+(w+6)*(i+1)/n,y+h*.7);c.lineTo(x+w+3,y+h*.35);for(let i=n;i>=0;i--)c.quadraticCurveTo(x-3+(w+6)*(i-.5)/n,y+(i%2?-h*.1:h*.4),x-3+(w+6)*i/n,y+h*.35);c.closePath();c.fill();
        c.fillStyle='#3fb060';c.fillRect(x-1,y+h*.3,w+2,h*.45);c.fillStyle='#7ae08a';c.fillRect(x+1,y+h*.3,w-2,Math.max(1,h*.14));if(big){c.fillStyle='#1d7a46';for(let i=1;i<5;i++)c.fillRect(x+w*i/5,y+h*.45,1,h*.3)}}
      else if(k===3){c.fillStyle='#8a1c30';c.beginPath();c.ellipse(x+m,y+h*.52,m,h*.5,0,0,6.283);c.fill();c.fillStyle='#d82a44';c.beginPath();c.ellipse(x+m,y+h*.48,m-1,h*.42,0,0,6.283);c.fill();c.fillStyle='#ff6a7a';c.beginPath();c.ellipse(x+m,y+h*.36,m-3,h*.18,0,0,6.283);c.fill();
        if(big){c.fillStyle='#ffd0a8';[[.25,.5],[.42,.62],[.58,.5],[.74,.62]].forEach(([a2,b2])=>c.fillRect(x+w*a2,y+h*b2,2,2))}else{c.fillStyle='#ffd0a8';c.fillRect(x+w*.3,y+h*.5,1.5,1.5);c.fillRect(x+w*.62,y+h*.5,1.5,1.5)}}
      else if(k===4){c.fillStyle='#e0a21a';c.fillRect(x-3,y+h*.12,w+6,h*.5);c.fillStyle='#ffc82a';c.fillRect(x-3,y+h*.08,w+6,h*.46);c.fillStyle='#fff3a8';c.fillRect(x-3,y+h*.08,w+6,Math.max(1,h*.12));
        c.fillStyle='#ffc82a';c.beginPath();c.moveTo(x+w*.08,y+h*.5);c.lineTo(x+w*.16,y+h*1.05);c.lineTo(x+w*.26,y+h*.5);c.fill();c.beginPath();c.moveTo(x+w*.66,y+h*.5);c.lineTo(x+w*.76,y+h*.95);c.lineTo(x+w*.86,y+h*.5);c.fill();c.fillStyle='#e0a21a';c.fillRect(x-3,y+h*.5,w+6,Math.max(1,h*.1))}
      else{c.fillStyle='#b88ad0';c.beginPath();c.ellipse(x+m,y+h*.5,m-1,h*.5,0,0,6.283);c.fill();c.fillStyle='#ecd8f4';c.beginPath();c.ellipse(x+m,y+h*.46,m-2,h*.4,0,0,6.283);c.fill();c.strokeStyle='#b88ad0';c.lineWidth=1.3;for(let i=-2;i<=2;i++){c.beginPath();c.arc(x+m+i*w*.18,y+h*.5,h*.3,Math.PI*1.1,Math.PI*1.9);c.stroke()}c.fillStyle='#fff';c.fillRect(x+w*.22,y+h*.2,w*.18,1.2)}};
    const PC=['#e8c890','#e0354a','#ffd23f','#ff9aa8','#d8ccb8','#ff7a2a'];
    const pz=(k,cx,cy,r)=>{if(k===0){c.fillStyle='#b8742c';c.beginPath();c.arc(cx,cy,r,0,6.283);c.fill();c.fillStyle='#f0d090';c.beginPath();c.arc(cx,cy,r*.8,0,6.283);c.fill();c.fillStyle='#fff3c8';c.beginPath();c.arc(cx-r*.25,cy-r*.25,r*.25,0,6.283);c.fill()}
      else if(k===1){c.fillStyle='#8a1c30';c.beginPath();c.arc(cx,cy,r,0,6.283);c.fill();c.fillStyle='#e0354a';c.beginPath();c.arc(cx,cy,r*.82,0,6.283);c.fill();c.fillStyle='#ff8a9a';c.beginPath();c.arc(cx-r*.25,cy-r*.3,r*.28,0,6.283);c.fill()}
      else if(k===2){c.fillStyle='#e0a21a';c.beginPath();c.arc(cx,cy,r,0,6.283);c.fill();c.fillStyle='#ffd23f';c.beginPath();c.arc(cx,cy,r*.85,0,6.283);c.fill();c.fillStyle='#e0a21a';[[-.3,-.2],[.3,.1],[-.1,.4]].forEach(([a,b])=>{c.beginPath();c.arc(cx+a*r,cy+b*r,r*.14,0,6.283);c.fill()});c.fillStyle='#fff3a8';c.fillRect(cx-r*.5,cy-r*.55,r*.4,r*.12)}
      else if(k===3){c.fillStyle='#c0506a';c.beginPath();c.arc(cx,cy,r,0,6.283);c.fill();c.fillStyle='#ff9aa8';c.beginPath();c.arc(cx,cy,r*.8,0,6.283);c.fill();c.fillStyle='#ffd0da';c.fillRect(cx-r*.4,cy-r*.3,r*.5,r*.14);c.fillRect(cx-r*.1,cy+r*.15,r*.45,r*.14)}
      else if(k===4){c.fillStyle='#8a7a68';c.beginPath();c.ellipse(cx,cy-r*.1,r,r*.75,0,Math.PI,0);c.fill();c.fillStyle='#d8ccb8';c.beginPath();c.ellipse(cx,cy-r*.1,r*.85,r*.6,0,Math.PI,0);c.fill();c.fillStyle='#f0e8d8';c.fillRect(cx-r*.3,cy-r*.1,r*.6,r*.8);c.fillStyle='#b8a890';c.fillRect(cx-r*.3,cy+r*.55,r*.6,r*.15)}
      else{c.fillStyle='#232a68';c.fillRect(cx-r,cy-r*.8,r*2,r*1.6);c.fillStyle='#5a68b8';c.fillRect(cx-r,cy-r*.8,r*2,r*.2);c.fillStyle='#10143a';c.fillRect(cx-r*.7,cy-r*.4,r*1.4,r*1);c.fillStyle='#ff7a2a';c.fillRect(cx-r*.6,cy-r*.1,r*1.2,r*.6);c.fillStyle='#ffd23f';c.fillRect(cx-r*.3,cy+r*.1,r*.6,r*.4)}};
    const su=(k,cx,cy,r)=>{if(k===0){c.fillStyle='#c8c0a8';c.beginPath();c.arc(cx,cy,r,0,6.283);c.fill();c.fillStyle='#f4f1e8';c.beginPath();c.arc(cx,cy-r*.05,r*.88,0,6.283);c.fill();c.fillStyle='#d8d0b8';[[-.4,-.2],[.2,-.4],[.35,.2],[-.1,.35],[-.45,.3]].forEach(([a,b])=>c.fillRect(cx+a*r,cy+b*r,Math.max(1.5,r*.18),Math.max(1,r*.12)))}
      else if(k===1){c.fillStyle='#d8602a';c.beginPath();c.ellipse(cx,cy,r,r*.72,0,0,6.283);c.fill();c.fillStyle='#ff8a4a';c.beginPath();c.ellipse(cx,cy-r*.05,r*.88,r*.6,0,0,6.283);c.fill();c.strokeStyle='#ffd0a8';c.lineWidth=Math.max(1,r*.14);c.beginPath();c.moveTo(cx-r*.6,cy-r*.1);c.quadraticCurveTo(cx-r*.1,cy-r*.45,cx+r*.5,cy-r*.15);c.moveTo(cx-r*.5,cy+r*.25);c.quadraticCurveTo(cx,cy,cx+r*.55,cy+r*.2);c.stroke()}
      else if(k===2){c.fillStyle='#8a1c30';c.beginPath();c.ellipse(cx,cy,r,r*.72,0,0,6.283);c.fill();c.fillStyle='#c0354a';c.beginPath();c.ellipse(cx,cy-r*.05,r*.88,r*.6,0,0,6.283);c.fill();c.fillStyle='#ff7a8a';c.beginPath();c.ellipse(cx-r*.25,cy-r*.25,r*.35,r*.14,0,0,6.283);c.fill()}
      else if(k===3){c.fillStyle='#1d7a46';c.beginPath();c.arc(cx,cy,r,0,6.283);c.fill();c.fillStyle='#3fb060';c.beginPath();c.arc(cx,cy,r*.84,0,6.283);c.fill();c.fillStyle='#cfeeb0';c.beginPath();c.arc(cx,cy,r*.6,0,6.283);c.fill();c.fillStyle='#8fc850';[[-.2,-.1],[.2,.1],[0,.3]].forEach(([a,b])=>c.fillRect(cx+a*r,cy+b*r,Math.max(1.5,r*.16),Math.max(1.5,r*.16)))}
      else if(k===4){c.fillStyle='#4a7a2a';c.beginPath();c.ellipse(cx,cy,r,r*.85,0,0,6.283);c.fill();c.fillStyle='#8fc850';c.beginPath();c.ellipse(cx,cy,r*.84,r*.7,0,0,6.283);c.fill();c.fillStyle='#d8f0a0';c.beginPath();c.ellipse(cx,cy,r*.6,r*.5,0,0,6.283);c.fill();c.fillStyle='#6a4a2a';c.beginPath();c.arc(cx,cy+r*.05,r*.28,0,6.283);c.fill()}
      else{c.fillStyle='#0a1612';c.fillRect(cx-r,cy-r*.8,r*2,r*1.6);c.fillStyle='#1a2a24';c.fillRect(cx-r+1,cy-r*.8+1,r*2-2,r*1.6-2);c.fillStyle='#2f4a3c';for(let i=0;i<3;i++)c.fillRect(cx-r*.8,cy-r*.5+i*r*.5,r*1.6,Math.max(1,r*.1))}};
    const ico=(k,cx,cy,r)=>SU?su(k,cx,cy,r):pz(k,cx,cy,r);
    const chips=(ord,x0,y0,per,sp,r)=>ord.forEach((k,i)=>{const cx=x0+(i%per)*sp+sp/2,cy=y0+Math.floor(i/per)*sp+sp/2;c.fillStyle='#10143a';c.fillRect(cx-sp/2+.5,cy-sp/2+.5,sp-1,sp-1);ico(k,cx,cy,r)});
    const sushi=(ord,cx,cy)=>{c.fillStyle='#3a2a14';c.fillRect(cx-60,cy-38,120,80);c.fillStyle='#d8bc70';c.fillRect(cx-59,cy-40,118,80);c.fillStyle='#b89848';for(let x=-56;x<58;x+=7)c.fillRect(cx+x,cy-40,2,80);c.fillStyle='#ecd890';c.fillRect(cx-59,cy-40,118,2);c.fillStyle='#8a6a30';c.fillRect(cx-59,cy+36,118,4);c.fillStyle='#6a5020';for(let y=-34;y<36;y+=24){c.fillRect(cx-59,cy+y,118,2)}
      c.fillStyle='#0a1612';c.fillRect(cx-50,cy-32,100,64);c.fillStyle='#16241e';c.fillRect(cx-49,cy-31,98,62);c.fillStyle='#233a2e';for(let i=0;i<8;i++)c.fillRect(cx-47,cy-28+i*8,94,1);
      if(!ord.length)return;
      /* riz */
      c.fillStyle='#d8d0b8';c.beginPath();c.moveTo(cx-46,cy-26);c.lineTo(cx+43,cy-27);c.lineTo(cx+46,cy+26);c.lineTo(cx-45,cy+28);c.closePath();c.fill();c.fillStyle='#f6f3ea';c.beginPath();c.moveTo(cx-46,cy-28);c.lineTo(cx+43,cy-29);c.lineTo(cx+46,cy+24);c.lineTo(cx-45,cy+26);c.closePath();c.fill();
      const rr2=rng(11);c.fillStyle='#ddd6c0';for(let i=0;i<60;i++){c.fillRect(cx-44+rr2()*88,cy-26+rr2()*52,3,1.6)}c.fillStyle='#fff';for(let i=0;i<26;i++){c.fillRect(cx-44+rr2()*88,cy-26+rr2()*52,2,1.2)}
      /* garnitures en bandes horizontales */
      const f=ord.filter(k=>k>=1&&k<=4),n=f.length;if(!n)return;const H2=Math.min(11,48/n),gap=Math.min(2,H2*.2),tot=n*H2+(n-1)*gap,y0=cy-tot/2-1;
      f.forEach((k,j)=>{const y=y0+j*(H2+gap),x=cx-42,w=84,rn=rng(j*37+k);
        if(k===1){c.fillStyle='#c8501a';c.fillRect(x,y+1,w,H2);c.fillStyle='#ff8a4a';c.fillRect(x,y,w,H2-1);c.fillStyle='#ffb888';c.fillRect(x,y,w,1.5);c.strokeStyle='#ffe0c8';c.lineWidth=1.4;for(let i=0;i<6;i++){const xx=x+6+i*14;c.beginPath();c.moveTo(xx,y+H2-1);c.quadraticCurveTo(xx+4,y+H2*.5,xx+9,y+1);c.stroke()}}
        else if(k===2){c.fillStyle='#7a1428';c.fillRect(x,y+1,w,H2);c.fillStyle='#c0354a';c.fillRect(x,y,w,H2-1);c.fillStyle='#e0546a';c.fillRect(x,y,w,H2*.35);c.fillStyle='#ff9aa8';c.fillRect(x+8,y+1,28,1.6);c.fillRect(x+50,y+2,22,1.4);c.fillStyle='#a02038';c.fillRect(x,y+H2*.7,w,1)}
        else if(k===3){c.fillStyle='#1d7a46';c.fillRect(x+4,y+1,w-8,H2);c.fillStyle='#3fb060';c.fillRect(x+4,y,w-8,H2-1);c.fillStyle='#cfeeb0';c.fillRect(x+7,y+1.5,w-14,H2-4);c.fillStyle='#8fc850';for(let i=0;i<9;i++)c.fillRect(x+10+i*8,y+H2*.35,2,2);c.fillStyle='#fff';c.fillRect(x+8,y+1.5,30,1)}
        else{c.fillStyle='#4a7a2a';for(let i=0;i<6;i++){c.beginPath();c.ellipse(x+8+i*13.5,y+H2/2+.5,8,H2*.52,0,0,6.283);c.fill()}for(let i=0;i<6;i++){c.fillStyle='#8fc850';c.beginPath();c.ellipse(x+8+i*13.5,y+H2/2,7,H2*.46,0,0,6.283);c.fill();c.fillStyle='#d8f0a0';c.beginPath();c.ellipse(x+8+i*13.5,y+H2/2-.3,5,H2*.3,0,0,6.283);c.fill()}}
      })};
    const rng=sd=>()=>{sd=(sd*9301+49297)%233280;return sd/233280};
    const pizza=(ord,cx,cy,R)=>{c.fillStyle='#6a4424';c.beginPath();c.arc(cx,cy+3,R+6,0,6.283);c.fill();c.fillStyle='#8a5a34';c.beginPath();c.arc(cx,cy,R+6,0,6.283);c.fill();c.fillStyle='#a87444';c.beginPath();c.arc(cx-2,cy-2,R+3,0,6.283);c.fill();
      ord.forEach((k,idx)=>{const rn=rng(idx*131+k*17+7),pos=(m)=>{const an=rn()*6.283,d=Math.sqrt(rn())*R*m;return [cx+Math.cos(an)*d,cy+Math.sin(an)*d]};
        if(k===0){c.fillStyle='#a8601c';c.beginPath();c.arc(cx,cy,R,0,6.283);c.fill();c.fillStyle='#d8a050';c.beginPath();c.arc(cx,cy,R*.95,0,6.283);c.fill();c.fillStyle='#f0d090';c.beginPath();c.arc(cx,cy,R*.84,0,6.283);c.fill();c.fillStyle='#fff3c8';for(let i=0;i<14;i++){const an=i*.449+.3;c.fillRect(cx+Math.cos(an)*R*.9-1,cy+Math.sin(an)*R*.9-1,2,2)}c.fillStyle='#d8b878';for(let i=0;i<10;i++){const [x,y]=pos(.8);c.fillRect(x,y,2,1.5)}}
        else if(k===1){c.fillStyle='#a81c30';c.beginPath();c.arc(cx,cy,R*.8,0,6.283);c.fill();c.fillStyle='#e0354a';c.beginPath();c.arc(cx,cy,R*.76,0,6.283);c.fill();c.strokeStyle='#ff7a8a';c.lineWidth=2;c.lineCap='round';c.beginPath();c.arc(cx,cy,R*.5,.4,2.6);c.stroke();c.beginPath();c.arc(cx,cy,R*.25,3.6,5.6);c.stroke();c.strokeStyle='#b8203a';c.beginPath();c.arc(cx,cy,R*.62,3.4,5.2);c.stroke();c.lineCap='butt';c.fillStyle='#ff9aa8';for(let i=0;i<7;i++){const [x,y]=pos(.68);c.fillRect(x,y,2,2)}}
        else if(k===2){const N=30,ph=rn()*6;c.fillStyle='#d8981a';c.beginPath();for(let i=0;i<=N;i++){const an=i/N*6.283,r=R*(.76+.05*Math.sin(an*5+ph)+.03*Math.sin(an*9+ph));i?c.lineTo(cx+Math.cos(an)*r,cy+Math.sin(an)*r):c.moveTo(cx+Math.cos(an)*r,cy+Math.sin(an)*r)}c.fill();
          c.fillStyle='#ffd23f';c.beginPath();for(let i=0;i<=N;i++){const an=i/N*6.283,r=R*(.72+.05*Math.sin(an*5+ph)+.03*Math.sin(an*9+ph));i?c.lineTo(cx+Math.cos(an)*r,cy+Math.sin(an)*r):c.moveTo(cx+Math.cos(an)*r,cy+Math.sin(an)*r)}c.fill();
          c.strokeStyle='#fff3a8';c.lineWidth=1.6;c.lineCap='round';for(let i=0;i<20;i++){const [x,y]=pos(.64),an=rn()*6.283,l=R*.13;c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(an)*l,y+Math.sin(an)*l);c.stroke()}c.lineCap='butt';
          c.fillStyle='#e0a21a';for(let i=0;i<9;i++){const [x,y]=pos(.62);c.beginPath();c.arc(x,y,R*.05,0,6.283);c.fill()}c.fillStyle='#fffbd0';for(let i=0;i<4;i++){const [x,y]=pos(.55);c.fillRect(x,y,3,1.5)}}
        else if(k===3){for(let i=0;i<5;i++){const [x,y]=pos(.58),r2=R*.2;c.fillStyle='#b8506a';c.beginPath();c.arc(x,y+1,r2,0,6.283);c.fill();c.fillStyle='#d9607a';c.beginPath();c.arc(x,y,r2,0,6.283);c.fill();c.fillStyle='#ff9aa8';c.beginPath();c.arc(x,y,r2*.82,0,6.283);c.fill();c.strokeStyle='#ffe0e6';c.lineWidth=1.2;c.beginPath();c.arc(x-r2*.2,y,r2*.45,3.6,5.6);c.stroke();c.fillStyle='#ffd0da';c.fillRect(x-r2*.5,y-r2*.55,r2*.5,1.5)}}
        else{for(let i=0;i<6;i++){const [x,y]=pos(.6),r2=R*.17;c.fillStyle='#7a6a58';c.beginPath();c.ellipse(x,y,r2,r2*.78,0,Math.PI,0);c.fill();c.fillStyle='#e8dcc8';c.beginPath();c.ellipse(x,y,r2*.86,r2*.62,0,Math.PI,0);c.fill();c.fillStyle='#f4ecdc';c.fillRect(x-r2*.34,y,r2*.68,r2*.75);c.fillStyle='#b8a890';c.fillRect(x-r2*.34,y+r2*.55,r2*.68,1.3);c.fillStyle='#fff';c.fillRect(x-r2*.5,y-r2*.45,r2*.35,1.3)}}})};
    const stack=(ord,cx,by,w,lh)=>{ord.forEach((k,i)=>ing(k,cx-w/2,by-(i+1)*lh,w,lh,k===0&&i>0))};
    const cust=(x,y,q,i)=>{rr(x,y,112,122,8,'#1a1f55');rr(x+1,y+1,110,120,8,'#232a68');
      const fc=FACE[q.face],hc=HAIR[q.hair];c.fillStyle=hc;c.beginPath();c.arc(x+30,y+34,17,Math.PI,0);c.fill();c.fillStyle=fc;c.beginPath();c.arc(x+30,y+40,15,0,6.283);c.fill();c.fillStyle=hc;c.fillRect(x+14,y+22,32,7);
      const pr=q.pat/q.pmax,mood=pr>.5?0:pr>.25?1:2;c.fillStyle='#1a1030';c.fillRect(x+24,y+37,3,3);c.fillRect(x+34,y+37,3,3);
      c.strokeStyle='#5a2a1a';c.lineWidth=1.6;c.beginPath();if(mood===0)c.arc(x+30,y+44,5,.15*Math.PI,.85*Math.PI);else if(mood===1){c.moveTo(x+25,y+48);c.lineTo(x+35,y+48)}else c.arc(x+30,y+52,5,1.15*Math.PI,1.85*Math.PI);c.stroke();
      c.fillStyle=['#4a64e0','#e0354a','#3fb060','#ff9f4a','#8a6bff'][q.face];c.fillRect(x+12,y+58,36,16);
      if(CH)chips(q.ord,x+54,y+36,4,14,6);else stack(q.ord,x+80,y+104,44,9);
      c.fillStyle='#10143a';c.fillRect(x+6,y+112,100,6);c.fillStyle=pr>.5?'#4be07a':pr>.25?'#ffd23f':'#ff5a6e';c.fillRect(x+6,y+112,100*pr,6)};
    step=dt=>{t+=dt;if(msgT>0)msgT-=dt;if(flash>0)flash-=dt;
      if(brk>0){brk-=dt;if(brk<=0){wave++;toSpawn=2*wave;first=true;spawnT=.3}}
      else{spawnT-=dt;const fr=custs.map((q,i)=>q?-1:i).filter(i=>i>=0);
        if(spawnT<=0&&toSpawn>0&&fr.length){let k=first?2:1+(Math.random()<Math.min(.7,.3+wave*.06)?1:0);k=Math.min(k,fr.length,toSpawn);first=false;for(let j=0;j<k;j++)custs[fr[j]]=mkCust();toSpawn-=k;spawnT=Math.max(1.2,3-wave*.2);SFX.blip(660,.06)}
        else if(spawnT<=0)spawnT=.8}
      custs.forEach((q,i)=>{if(!q)return;q.pat-=dt;if(q.pat<=0){custs[i]=null;lives--;say('Un client est parti !',SFX.death);if(lives<=0&&!over){over=true;run.stop();arcEnd(id,gain,pts,'Fermé à la vague '+wave+' ! '+served+' clients servis')}}});
      if(over)return;
      if(brk<=0&&toSpawn===0&&custs.every(q=>!q)){brk=2.6;say('Vague '+wave+' terminée !',SFX.heart);msgT=2.6}
      c.fillStyle='#0b0d22';c.fillRect(0,0,W,H);
      c.fillStyle='#161b48';c.fillRect(0,26,W,128);c.fillStyle='#10143a';c.fillRect(0,154,W,206);c.fillStyle='#2a3170';c.fillRect(0,154,W,3);
      c.font='bold 13px monospace';c.textAlign='left';c.fillStyle='#e8ecff';c.fillText('VAGUE '+wave,10,17);c.textAlign='center';c.font='700 15px monospace';c.fillText('Score '+pts,W/2,17);c.font='bold 13px monospace';c.textAlign='right';c.fillStyle='#f4bf4f';c.fillText('+'+gain+' pièces',W-10,17);
      const hov=drag?cardAt(drag.x,drag.y):-1;
      for(let i=0;i<3;i++){const x=6+i*118,y=29;if(custs[i]){cust(x,y,custs[i],i);if(i===hov){c.strokeStyle='#ffe066';c.lineWidth=3;c.strokeRect(x+1,y+1,110,120)}}else{rr(x,y,112,122,8,'#141941');c.fillStyle='#2a3170';c.textAlign='center';c.font='bold 12px monospace';c.fillText('…',x+56,y+64)}}
      /* assiette */
      const px=W/2;if(!CH){c.fillStyle='#e8ecff';c.beginPath();c.ellipse(px,266,58,9,0,0,6.283);c.fill();c.fillStyle='#b8c0e8';c.beginPath();c.ellipse(px,268,58,9,0,0,Math.PI);c.fill();c.fillStyle='#fff';c.beginPath();c.ellipse(px,265,46,6,0,0,6.283);c.fill()}
      if(CH){if(SU)sushi(plate,px,224);else pizza(plate,px,224,40);chips(plate,px-plate.length*7.5,272,CAP,15,6.5)}else stack(plate,px,264,70,11);
      if(dish){const dx=drag?drag.x:px,dy=drag?drag.y+30:264;c.save();if(drag)c.globalAlpha=.95;c.fillStyle='#e8ecff';c.beginPath();c.ellipse(dx,dy+2,58,9,0,0,6.283);c.fill();stack(dish,dx,dy,70,11);c.restore();if(!drag){c.fillStyle='#ffe066';c.font='bold 11px monospace';c.textAlign='center';c.fillText('⇧ glisse-moi sur le client',px,283)}}
      /* poubelle */
      rr(296,200,54,50,6,flash>0?'#8a1c30':'#2a3170');rr(298,202,50,46,5,'#1a1f55');{const bx=323,lit=flash>0,m1=lit?'#ff8a9a':'#9aa6d6',m2=lit?'#e0354a':'#6a74a8',m3=lit?'#8a1c30':'#3a4286';
        c.fillStyle=m3;c.fillRect(bx-9,213,18,2);c.fillRect(bx-3,210,6,3);c.fillStyle=m2;c.fillRect(bx-11,214,22,4);c.fillStyle=m1;c.fillRect(bx-11,214,22,1);
        c.beginPath();c.moveTo(bx-9,219);c.lineTo(bx+9,219);c.lineTo(bx+7,236);c.lineTo(bx-7,236);c.closePath();c.fillStyle=m2;c.fill();
        c.fillStyle=m1;c.fillRect(bx-8,219,2,16);c.fillStyle=m3;for(let i=-4;i<=4;i+=4)c.fillRect(bx+i-1,221,2,12);
        c.fillStyle='#8f96c8';c.textAlign='center';c.font='bold 10px monospace';c.fillText('(C)',bx,244)}
      c.textAlign='center';c.font='bold 13px monospace';c.fillStyle=msgT>0?'#ffe066':'#8f96c8';c.fillText(msgT>0?msg:'Clients restants : '+(toSpawn+custs.filter(Boolean).length),W/2,170);
      for(let i=0;i<6;i++){const x=BX(i);rr(x,BY,BW,BH,8,'#2a3170');rr(x+1,BY+1,BW-2,BH-2,8,'#1a1f55');if(CH)ico(i,x+BW/2,BY+22,i===5?13:12);else ing(i,x+8,BY+(i===0?18:14),BW-16,i===0?14:12,i===0);c.fillStyle='#8f96c8';c.font='bold 9px monospace';c.textAlign='center';c.fillText(NAMES[i],x+BW/2,BY+BH-6);c.fillStyle='#ffe066';c.textAlign='left';c.fillText((i+1)+' / '+'AZEQSD'[i],x+5,BY+10)}
      c.fillStyle='#ff5a6e';c.font='bold 15px monospace';c.textAlign='right';c.fillText('♥'.repeat(Math.max(0,lives)),W-10,H-4);c.textAlign='left';
    };
  }else if(id==='navy'){
    const N=8,LENS=[4,3,3,2,2],CS=34,X0=8,Y0=36;
    let lvl=1,gain=0,lossC=0,pts=0,mode='place',tm=0,aiT=0,cur=27,shots=0,msg='',msgT=0,t=0,me,foe,aiU=[];
    run.pay=()=>Math.max(0,gain-lossC);
    const mkBoard=()=>{const b={s:Array(N*N).fill(-1),shot:Array(N*N).fill(0),ships:[]};
      LENS.forEach((len,si)=>{for(let tr=0;tr<200;tr++){const hz=Math.random()<.5,x=Math.floor(Math.random()*(N-(hz?len-1:0))),y=Math.floor(Math.random()*(N-(hz?0:len-1))),cells=[];let okp=true;for(let k=0;k<len;k++){const cx=x+(hz?k:0),cy=y+(hz?0:k),i=cy*N+cx;if(b.s[i]>=0){okp=false;break}cells.push(i)}
        if(okp){cells.forEach(i=>b.s[i]=si);b.ships.push({len,cells,hits:0,hz});return}}});return b};
    const fresh=()=>{me=mkBoard();foe=mkBoard();mode='place';shots=0;aiU=[];msg='';cur=27};
    fresh();
    const alive=b=>b.ships.filter(s=>s.hits<s.len).length;
    const shoot=(b,i)=>{b.shot[i]=1;const si=b.s[i];if(si<0)return 0;const s=b.ships[si];s.hits++;return s.hits>=s.len?2:1};
    const say=m=>{msg=m;msgT=1.4};
    const fire=i=>{if(over||paused||mode!=='play'||foe.shot[i])return;shots++;const r=shoot(foe,i);
      if(r===0){say('À l’eau…');SFX.blip(200,.1)}else if(r===1){say('Touché !');SFX.blip(740,.1)}else{const L2=foe.ships[foe.s[i]].len;gain+=L2;say('Coulé ! +'+L2+' pièces');SFX.coin()}
      if(!alive(foe)){gain+=10;pts+=200*lvl+(64-shots)*5;mode='won';tm=1.8;say('Victoire ! +10 pièces');SFX.heart();return}
      mode='ai';aiT=.8};
    const aiShot=()=>{const free=[];for(let i=0;i<N*N;i++)if(!me.shot[i])free.push(i);let pick=-1;
      const U=aiU.filter(i=>{const s=me.ships[me.s[i]];return s&&s.hits<s.len});aiU=U;
      if(U.length){let cand=[];const dirs=[[1,0],[-1,0],[0,1],[0,-1]];
        if(U.length>=2){const xs=U.map(i=>i%N),ys=U.map(i=>(i/N)|0),hz=ys.every(y=>y===ys[0]);const line=hz?U.map(i=>i%N):U.map(i=>(i/N)|0),mn=Math.min(...line),mx=Math.max(...line),base=U[0];
          [mn-1,mx+1].forEach(v=>{const x=hz?v:xs[0],y=hz?ys[0]:v;if(x>=0&&y>=0&&x<N&&y<N&&!me.shot[y*N+x])cand.push(y*N+x)});}
        if(!cand.length)U.forEach(i=>dirs.forEach(([dx,dy])=>{const x=i%N+dx,y=((i/N)|0)+dy;if(x>=0&&y>=0&&x<N&&y<N&&!me.shot[y*N+x])cand.push(y*N+x)}));
        if(cand.length)pick=cand[Math.floor(Math.random()*cand.length)]}
      if(pick<0){let pool=free;if(lvl>=2){const par=free.filter(i=>((i%N)+((i/N)|0))%2===0);if(par.length)pool=par}pick=pool[Math.floor(Math.random()*pool.length)]}
      const r=shoot(me,pick);if(r>=1)aiU.push(pick);
      if(r===0)say('L’ennemi tire… à l’eau');else if(r===1){say('L’ennemi t’a touché !');SFX.miss()}else{const L2=me.ships[me.s[pick]].len;lossC+=L2;say('Navire de '+L2+' cases coulé ! −'+L2+' pièces');SFX.miss()}
      if(!alive(me)){mode='lost';tm=1.6;SFX.death();return}
      mode='play'};
    puzAct=k=>{if(over||paused)return;
      if(mode==='place'){if(k==='shuffle'){me=mkBoard();SFX.blip(300,.06)}else if(k==='go'||k==='fire'){mode='play';say('À toi de tirer !');SFX.blip(520,.08)}return}
      if(mode!=='play')return;let x=cur%N,y=(cur/N)|0;if(k==='left')x=Math.max(0,x-1);else if(k==='right')x=Math.min(N-1,x+1);else if(k==='up')y=Math.max(0,y-1);else if(k==='down')y=Math.min(N-1,y+1);else if(k==='fire'||k==='go'){fire(cur);return}cur=y*N+x};
    const BTN=[[8,314,130,30,'Mélanger (R)'],[150,314,132,30,'Commencer']];
    ptrAct=(px,py)=>{if(mode==='place'){if(py>=314&&py<=344){if(px>=8&&px<=138)puzAct('shuffle');else if(px>=150&&px<=282)puzAct('go')}return}
      const x=Math.floor((px-X0)/CS),y=Math.floor((py-Y0)/CS);if(x>=0&&y>=0&&x<N&&y<N){cur=y*N+x;fire(cur)}};
    ptrMove=(px,py)=>{const x=Math.floor((px-X0)/CS),y=Math.floor((py-Y0)/CS);if(x>=0&&y>=0&&x<N&&y<N)cur=y*N+x};
    const hull=(s,x0,y0,cs,col,dk,hi)=>{const c0=s.cells[0]%N,r0=(s.cells[0]/N)|0,w=(s.hz?s.len:1)*cs-4,h=(s.hz?1:s.len)*cs-4,x=x0+c0*cs+2,y=y0+r0*cs+2,r=Math.min(w,h)/2;
      c.fillStyle=dk;c.beginPath();if(s.hz){c.moveTo(x+r,y);c.lineTo(x+w-r*.2,y);c.lineTo(x+w,y+h/2);c.lineTo(x+w-r*.2,y+h);c.lineTo(x+r,y+h);c.quadraticCurveTo(x,y+h,x,y+h/2);c.quadraticCurveTo(x,y,x+r,y)}else{c.moveTo(x,y+r);c.quadraticCurveTo(x,y,x+w/2,y);c.lineTo(x+w,y+r);c.lineTo(x+w,y+h-r*.2);c.lineTo(x+w/2,y+h);c.lineTo(x,y+h-r*.2)}c.closePath();c.fill();
      c.fillStyle=col;if(s.hz)c.fillRect(x+r*.5,y+h*.15,w-r*1.1,h*.7);else c.fillRect(x+w*.15,y+r*.5,w*.7,h-r*1.1);
      c.fillStyle=hi;for(let k=0;k<s.len;k++){const cx=x+(s.hz?(k+.5)*cs-2:w/2),cy=y+(s.hz?h/2:(k+.5)*cs-2);if(k%2===0){c.fillRect(cx-4,cy-3,8,6)}else{c.beginPath();c.arc(cx,cy,2.5,0,6.283);c.fill()}}};
    const board=(b,x0,y0,cs,showShips,mini)=>{c.fillStyle='#0c2250';c.fillRect(x0,y0,N*cs,N*cs);
      for(let i=0;i<N*N;i++){const x=x0+(i%N)*cs,y=y0+((i/N)|0)*cs;c.fillStyle=((i%N)+((i/N)|0))%2?'#10306a':'#0e2a5e';c.fillRect(x,y,cs,cs)}
      if(!mini){c.strokeStyle='#1d4a96';c.lineWidth=1;for(let i=0;i<=N;i++){c.beginPath();c.moveTo(x0+i*cs+.5,y0);c.lineTo(x0+i*cs+.5,y0+N*cs);c.moveTo(x0,y0+i*cs+.5);c.lineTo(x0+N*cs,y0+i*cs+.5);c.stroke()}}
      b.ships.forEach(s=>{const sunk=s.hits>=s.len;if(showShips||sunk)hull(s,x0,y0,cs,sunk&&!showShips?'#7a3a4a':'#9aa6d6',sunk&&!showShips?'#3a1822':'#4a5490',sunk&&!showShips?'#e8a0a8':'#e8ecff')});
      for(let i=0;i<N*N;i++){if(!b.shot[i])continue;const x=x0+(i%N)*cs+cs/2,y=y0+((i/N)|0)*cs+cs/2,hit=b.s[i]>=0;
        if(hit){c.fillStyle='#ff5a2a';c.beginPath();c.arc(x,y,cs*.3,0,6.283);c.fill();c.fillStyle='#ffd23f';c.beginPath();c.arc(x,y,cs*.17,0,6.283);c.fill();if(!mini){c.fillStyle='#fff';c.fillRect(x-1,y-1,3,3)}}
        else{c.fillStyle='#cfeeff';c.beginPath();c.arc(x,y,cs*.12+(mini?0:1),0,6.283);c.fill();if(!mini){c.strokeStyle='#6fa8e0';c.lineWidth=1;c.beginPath();c.arc(x,y,cs*.26,0,6.283);c.stroke()}}}};
    step=dt=>{t+=dt;if(msgT>0)msgT-=dt;
      if(mode==='ai'){aiT-=dt;if(aiT<=0)aiShot()}
      if(mode==='won'||mode==='lost'){tm-=dt;if(tm<=0){if(mode==='lost'){over=true;run.stop();const net=gain-lossC-5;let lost=0;if(net<0){lost=Math.min(-net,state.coins);state.coins-=lost;save(true);updateHud()}arcEnd(id,Math.max(0,net),pts,'Ta flotte est coulée ! '+(net<0?'−'+lost+' pièces':'Bilan : +'+net+' pièces'));return}lvl++;fresh()}}
      c.fillStyle='#07102e';c.fillRect(0,0,W,H);
      c.font='bold 13px monospace';c.textAlign='left';c.fillStyle='#e8ecff';c.fillText('BATAILLE '+lvl,10,17);c.textAlign='center';c.font='700 15px monospace';c.fillText('Score '+pts,W/2,17);c.font='bold 13px monospace';c.textAlign='right';c.fillStyle='#f4bf4f';c.fillText((gain-lossC>=0?'+':'−')+Math.abs(gain-lossC)+' pièces',W-10,17);
      if(mode==='place'){board(me,X0,Y0,CS,true,false);
        c.textAlign='left';c.fillStyle='#8f96c8';c.font='bold 11px monospace';c.fillText('TA FLOTTE',286,52);c.font='10px monospace';['Place-la','au hasard.','Mélange','jusqu’à','être','satisfait.'].forEach((s,i)=>c.fillText(s,286,70+i*13));
        BTN.forEach(([x,y,w,h,l],i)=>{c.fillStyle=i?'#1f6b4a':'#2a3170';c.fillRect(x,y,w,h);c.fillStyle=i?'#4be07a':'#5a68b8';c.fillRect(x,y,w,2);c.fillStyle='#e8ecff';c.textAlign='center';c.font='bold 13px monospace';c.fillText(l,x+w/2,y+20)});
      }else{
        board(foe,X0,Y0,CS,false,false);
        if(mode==='play'){c.strokeStyle='#ffe066';c.lineWidth=3;c.strokeRect(X0+(cur%N)*CS+2,Y0+((cur/N)|0)*CS+2,CS-4,CS-4)}
        c.textAlign='left';c.font='bold 10px monospace';c.fillStyle='#8f96c8';c.fillText('TA FLOTTE',286,31);
        board(me,286,36,9,true,true);
        c.fillStyle='#8f96c8';c.fillText('ENNEMI',286,124);
        foe.ships.slice().sort((a,b)=>b.len-a.len).forEach((s,i)=>{const y=130+i*12,sunk=s.hits>=s.len;for(let k=0;k<s.len;k++){c.fillStyle=sunk?'#ff5a6e':'#9aa6d6';c.fillRect(286+k*9,y,8,8)}});
        c.fillStyle='#8f96c8';c.fillText('TA FLOTTE',286,206);
        me.ships.slice().sort((a,b)=>b.len-a.len).forEach((s,i)=>{const y=212+i*12,sunk=s.hits>=s.len;for(let k=0;k<s.len;k++){c.fillStyle=sunk?'#ff5a6e':'#4be07a';c.fillRect(286+k*9,y,8,8)}});
        c.fillStyle='#8f96c8';c.fillText('TIRS '+shots,286,290);
        c.textAlign='center';c.font='bold 13px monospace';c.fillStyle=msgT>0?'#ffe066':'#8f96c8';c.fillText(msgT>0?msg:mode==='ai'?'L’ennemi vise…':'À toi : choisis une case',W/2,H-14)}
      c.textAlign='left';
    };
  }else if(id==='cword'||id==='arrow'){
    const AR=id==='arrow',SZ=Math.min(2,state.wSize||0),NN=AR?[7,9,11][SZ]:[9,11,13][SZ],TARGET=AR?[7,11,15][SZ]:[7,11,15][SZ],BASE=[10,15,20][SZ];
    let words=[],GW=0,GH=0,cells=[],cur=-1,dir=0,t=0,hints=0,msg='',msgT=0,wrong=0,chkT=0,done=false;
    run.pay=()=>0;
    const gen=()=>{let best=null;
      for(let att=0;att<80;att++){
        const pool=WORDLIST.filter(x=>x.w.length>=3&&x.w.length<=Math.min(NN-(AR?1:0),9)&&(!AR||x.c.length<=15)).sort(()=>Math.random()-.5);
        const g=Array(NN*NN).fill(''),dm=Array(NN*NN).fill(0),cl=Array(NN*NN).fill(0),placed=[];
        const ok=(w,r,c,d)=>{const dr=d?1:0,dc=d?0:1,L=w.length;if(r<0||c<0||r+dr*(L-1)>=NN||c+dc*(L-1)>=NN)return -1;
          if(AR&&((d===0&&c<1)||(d===1&&r<1)))return -1;
          const br=r-dr,bc=c-dc,ar=r+dr*L,ac=c+dc*L;
          if(br>=0&&bc>=0&&g[br*NN+bc])return -1;if(ar<NN&&ac<NN&&g[ar*NN+ac])return -1;
          if(AR){const ci=br*NN+bc;if(g[ci]||cl[ci]>=2)return -1}
          let cross=0;
          for(let k=0;k<L;k++){const rr=r+dr*k,cc=c+dc*k,i=rr*NN+cc,ch=g[i];
            if(AR&&cl[i])return -1;
            if(ch){if(ch!==w[k]||(dm[i]&(1<<d)))return -1;cross++}
            else{const r1=rr+dc,c1=cc+dr,r2=rr-dc,c2=cc-dr;if((r1<NN&&c1<NN&&g[r1*NN+c1])||(r2>=0&&c2>=0&&g[r2*NN+c2]))return -1}}
          return cross};
        const put=(o,r,c,d)=>{const dr=d?1:0,dc=d?0:1;for(let k=0;k<o.w.length;k++){const i=(r+dr*k)*NN+c+dc*k;g[i]=o.w[k];dm[i]|=1<<d}if(AR)cl[(r-dr)*NN+c-dc]++;placed.push({w:o.w,c:o.c,r,col:c,d})};
        const first=pool.find(x=>x.w.length>=Math.min(6,NN-2))||pool[0];pool.splice(pool.indexOf(first),1);
        if(AR){const r0=1+Math.floor(Math.random()*(NN-2));put(first,r0,1,0)}else put(first,Math.floor(NN/2),Math.floor((NN-first.w.length)/2),0);
        for(const o of pool){if(placed.length>=TARGET)break;let bestP=null,bs=0;const tries=[];
          for(let r=0;r<NN;r++)for(let c=0;c<NN;c++)for(let d=0;d<2;d++){const s=ok(o.w,r,c,d);if(s>=1)tries.push([s,r,c,d])}
          if(tries.length){tries.sort((a,b)=>b[0]-a[0]+(Math.random()-.5)*1.2);const [,r,c,d]=tries[0];put(o,r,c,d)}}
        if(!best||placed.length>best.placed.length)best={placed,g};
        if(placed.length>=TARGET)break}
      /* mise en forme */
      let r0=NN,r1=-1,c0=NN,c1=-1;
      best.placed.forEach(p=>{const dr=p.d?1:0,dc=p.d?0:1,L=p.w.length;let a=p.r,b=p.col;if(AR){a-=dr;b-=dc}r0=Math.min(r0,a);c0=Math.min(c0,b);r1=Math.max(r1,p.r+dr*(L-1));c1=Math.max(c1,p.col+dc*(L-1))});
      GW=c1-c0+1;GH=r1-r0+1;cells=Array.from({length:GW*GH},()=>({a:'',u:'',n:0,clues:[]}));
      words=best.placed.map(p=>({w:p.w,clue:p.c,r:p.r-r0,c:p.col-c0,d:p.d,n:0,idx:[]}));
      words.forEach((p,wi)=>{const dr=p.d?1:0,dc=p.d?0:1;for(let k=0;k<p.w.length;k++){const i=(p.r+dr*k)*GW+p.c+dc*k;cells[i].a=p.w[k];p.idx.push(i)}
        if(AR){const ci=(p.r-dr)*GW+p.c-dc;cells[ci].clues.push(wi)}});
      if(!AR){let n=0;const starts=[...words].sort((x,y)=>x.r-y.r||x.c-y.c);starts.forEach(p=>{const i=p.r*GW+p.c;if(!cells[i].n)cells[i].n=++n;p.n=cells[i].n})}
    };
    gen();
    const cs=Math.floor(Math.min(340/GW,262/GH)),gx=Math.round((W-cs*GW)/2),gy=26+Math.round((262-cs*GH)/2);
    const wordsAt=i=>words.map((p,wi)=>p.idx.includes(i)?wi:-1).filter(x=>x>=0);
    const act=()=>{if(cur<0)return -1;const ws=wordsAt(cur);if(!ws.length)return -1;const m=ws.find(wi=>words[wi].d===dir);return m!==undefined?m:ws[0]};
    const first=words[0].idx[0];cur=first;dir=words[0].d;
    const setCur=i=>{if(!cells[i].a)return;if(i===cur){const ws=wordsAt(i);if(ws.length>1)dir=1-dir}else{cur=i;const ws=wordsAt(i);if(!ws.some(wi=>words[wi].d===dir))dir=words[ws[0]].d}};
    const nextIn=(i,s)=>{const wi=act();if(wi<0)return i;const p=words[wi],k=p.idx.indexOf(i)+s;return k>=0&&k<p.idx.length?p.idx[k]:i};
    const moveDir=(dx,dy)=>{let x=cur%GW,y=Math.floor(cur/GW);for(let n=0;n<GW+GH;n++){x+=dx;y+=dy;if(x<0||y<0||x>=GW||y>=GH)return;if(cells[y*GW+x].a){cur=y*GW+x;const ws=wordsAt(cur);if(!ws.some(wi=>words[wi].d===dir))dir=words[ws[0]].d;return}}};
    const check=()=>{if(cells.every(q=>!q.a||q.u===q.a)){done=true;const gain=BASE-hints,pts=Math.max(100,1000-Math.floor(t)*2-hints*60+SZ*200);SFX.heart();over=true;run.stop();arcEnd(id,gain,pts,(AR?'Grille fléchée':'Grille')+' terminée en '+Math.floor(t/60)+' min '+Math.floor(t%60)+' s !');return true}return false};
    puzAct=k=>{if(over||paused||done)return;
      if(/^[A-Z]$/.test(k)){if(cur<0)return;cells[cur].u=k;SFX.blip(500+k.charCodeAt(0)*6%200,.04);const n=nextIn(cur,1);check()||(cur=n)}
      else if(k==='back'){if(cells[cur].u)cells[cur].u='';else cur=nextIn(cur,-1),cells[cur].u=''}
      else if(k==='left')moveDir(-1,0);else if(k==='right')moveDir(1,0);else if(k==='up')moveDir(0,-1);else if(k==='down')moveDir(0,1);
      else if(k==='tab'){const ws=wordsAt(cur);if(ws.length>1)dir=1-dir}
      else if(k==='hint'){if(cells[cur]&&cells[cur].u!==cells[cur].a){cells[cur].u=cells[cur].a;cells[cur].h=1;hints++;msg='Indice : −1 pièce';msgT=1.2;SFX.coin();check()}}
      else if(k==='check'){wrong=cells.filter(q=>q.a&&q.u&&q.u!==q.a).length;chkT=2;msg=wrong?wrong+' lettre'+(wrong>1?'s':'')+' fausse'+(wrong>1?'s':''):'Aucune erreur !';msgT=2}};
    const BT=[[W-132,H-28,60,22,'Indice','hint'],[W-68,H-28,60,22,'Vérifier','check']];
    ptrAct=(px,py)=>{if(over||done)return;for(const [x,y,w,h,,k] of BT)if(px>=x&&px<=x+w&&py>=y&&py<=y+h){puzAct(k);return}
      const x=Math.floor((px-gx)/cs),y=Math.floor((py-gy)/cs);if(x<0||y<0||x>=GW||y>=GH)return;const i=y*GW+x;
      if(cells[i].a)setCur(i);else if(AR&&cells[i].clues.length){const wi=cells[i].clues.length>1&&py-gy-y*cs>cs/2?cells[i].clues[1]:cells[i].clues[0];cur=words[wi].idx[0];dir=words[wi].d}};
    const wrapT=(txt,maxC)=>{const out=[];let line='';txt.split(' ').forEach(w=>{if((line+' '+w).trim().length<=maxC)line=(line+' '+w).trim();else{if(line)out.push(line);line=w}});if(line)out.push(line);return out};
    step=dt=>{t+=dt;if(msgT>0)msgT-=dt;if(chkT>0)chkT-=dt;
      c.fillStyle='#0b0d22';c.fillRect(0,0,W,H);
      c.font='bold 13px monospace';c.textAlign='left';c.fillStyle='#e8ecff';c.fillText(AR?'MOTS FLÉCHÉS':'MOTS CROISÉS',10,17);c.textAlign='right';c.fillStyle='#8f96c8';c.fillText(Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0'),W-10,17);
      const wi=act(),aw=wi>=0?words[wi]:null,sel=new Set(aw?aw.idx:[]);
      for(let i=0;i<GW*GH;i++){const q=cells[i],x=gx+(i%GW)*cs,y=gy+Math.floor(i/GW)*cs;
        if(q.a){c.fillStyle=i===cur?'#ffe066':sel.has(i)?'#cfe0ff':'#f4f6ff';c.fillRect(x,y,cs-1,cs-1);
          if(chkT>0&&q.u&&q.u!==q.a){c.fillStyle='rgba(255,70,90,.55)';c.fillRect(x,y,cs-1,cs-1)}
          if(q.n&&!AR){c.fillStyle='#4a54b0';c.font='bold '+Math.max(6,Math.floor(cs*.28))+'px monospace';c.textAlign='left';c.fillText(q.n,x+2,y+Math.max(7,cs*.3))}
          if(q.u){c.fillStyle=q.u===q.a&&hints&&false?'#1f6b4a':'#10143a';c.font='bold '+Math.floor(cs*.62)+'px monospace';c.textAlign='center';c.fillText(q.u,x+cs/2-.5,y+cs*.72)}}
        else if(AR&&q.clues.length){c.fillStyle='#2a3a98';c.fillRect(x,y,cs-1,cs-1);c.fillStyle='#4a5ac8';c.fillRect(x,y,cs-1,1);
          const n=q.clues.length,fs=Math.max(5.5,Math.floor(cs*.2));c.font='bold '+fs+'px monospace';c.textAlign='center';c.fillStyle='#fff';
          q.clues.forEach((cw,j)=>{const p=words[cw],h=(cs-1)/n,lines=wrapT(p.clue,Math.max(5,Math.floor((cs-8)/(fs*.6)))).slice(0,3),y0=y+j*h+(h-lines.length*(fs+1))/2+fs-1;lines.forEach((ln,li)=>c.fillText(ln,x+cs/2-(p.d?0:2),y0+li*(fs+1)));
            c.fillStyle='#ffe066';if(p.d===0){c.beginPath();c.moveTo(x+cs-1,y+j*h+h/2-3);c.lineTo(x+cs-1,y+j*h+h/2+3);c.lineTo(x+cs+2-1,y+j*h+h/2);c.fill();c.fillRect(x+cs-4,y+j*h+h/2-1,3,2)}else{c.beginPath();c.moveTo(x+cs/2-3,y+cs-1);c.lineTo(x+cs/2+3,y+cs-1);c.lineTo(x+cs/2,y+cs+1);c.fill()}c.fillStyle='#fff'})}
        else{c.fillStyle=AR?'#141941':'#0b0d22';c.fillRect(x,y,cs-1,cs-1)}}
      /* indices */
      c.fillStyle='#10143a';c.fillRect(0,gy+cs*GH+4,W,H-(gy+cs*GH+4));c.textAlign='left';c.font='bold 11px monospace';
      const ws=cur>=0?wordsAt(cur):[];let ly=gy+cs*GH+19;
      if(AR){if(aw){c.fillStyle='#ffe066';c.fillText((aw.d?'↓ ':'→ ')+aw.clue+' ('+aw.w.length+')',10,ly)}}
      else ws.sort((a,b)=>words[a].d-words[b].d).forEach(w2=>{const p=words[w2];c.fillStyle=w2===wi?'#ffe066':'#8f96c8';c.fillText(p.n+(p.d?' ↓ ':' → ')+p.clue+' ('+p.w.length+')',10,ly);ly+=15});
      c.font='bold 11px monospace';c.textAlign='center';c.fillStyle=msgT>0?'#ffe066':'#5a68b8';c.fillText(msgT>0?msg:'',W/2-40,H-12);
      BT.forEach(([x,y,w,h,l])=>{c.fillStyle='#2a3170';c.fillRect(x,y,w,h);c.fillStyle='#5a68b8';c.fillRect(x,y,w,2);c.fillStyle='#e8ecff';c.font='bold 11px monospace';c.textAlign='center';c.fillText(l,x+w/2,y+15)});{const cl=cells.filter(q=>q.a),ok=cl.filter(q=>q.u===q.a&&!q.h).length,pc=Math.floor(BASE*ok/Math.max(1,cl.length))-hints;c.fillStyle='#10143a';c.fillRect(W-132,H-52,124,20);c.fillStyle='#f4bf4f';c.fillRect(W-132,H-52,124,2);c.font='bold 11px monospace';c.textAlign='center';c.fillStyle=pc<0?'#ff7a7a':'#f4bf4f';c.fillText('🪙 '+pc+' pièce'+(Math.abs(pc)>1?'s':''),W-70,H-37)}
      c.textAlign='left'};
  }else if(id==='wsearch'){
    const SZ=Math.min(2,state.wSize||0),N=[8,10,12][SZ],NW=[6,8,10][SZ],CS=[30,26,22][SZ],GX=Math.round((W-N*CS)/2),GY=24;
    let g=Array(N*N).fill(''),words=[],found=[],t=0,drag=null,gain=0,msg='',msgT=0,flashC=null,colIdx=0;
    run.pay=()=>gain;
    const DIRS8=[[1,0],[0,1],[1,1],[-1,1],[-1,0],[0,-1],[-1,-1],[1,-1]];
    const build=()=>{g=Array(N*N).fill('');words=[];const pool=WORDLIST.filter(x=>x.w.length>=4&&x.w.length<=Math.min(N,8)).sort(()=>Math.random()-.5);
      for(const o of pool){if(words.length>=NW)break;const w=o.w;let ok=false;for(let tr=0;tr<80&&!ok;tr++){const [dx,dy]=DIRS8[Math.floor(Math.random()*(SZ?8:3))],L=w.length,x0=Math.floor(Math.random()*N),y0=Math.floor(Math.random()*N),x1=x0+dx*(L-1),y1=y0+dy*(L-1);if(x1<0||y1<0||x1>=N||y1>=N)continue;let fit=true;for(let k=0;k<L;k++){const ch=g[(y0+dy*k)*N+x0+dx*k];if(ch&&ch!==w[k]){fit=false;break}}if(!fit)continue;for(let k=0;k<L;k++)g[(y0+dy*k)*N+x0+dx*k]=w[k];words.push({w,x0,y0,dx,dy,done:false});ok=true}}
      const AL='ABCDEFGHIJKLMNOPRSTUVE';for(let i=0;i<N*N;i++)if(!g[i])g[i]=AL[Math.floor(Math.random()*AL.length)]};
    build();
    const COLS=['#ffb347','#7ae0ff','#ff9aa8','#9aff9a','#d8a8ff','#fff3a8','#ffa0e0','#a8ffd8','#ffc890','#b8c8ff'];
    const cellAt=(px,py)=>{const x=Math.floor((px-GX)/CS),y=Math.floor((py-GY)/CS);return x>=0&&y>=0&&x<N&&y<N?[x,y]:null};
    const snap=(a,b)=>{let dx=b[0]-a[0],dy=b[1]-a[1];if(!dx&&!dy)return [a];const ang=Math.round(Math.atan2(dy,dx)/(Math.PI/4)),sx=Math.round(Math.cos(ang*Math.PI/4)),sy=Math.round(Math.sin(ang*Math.PI/4)),L=Math.max(Math.abs(dx),Math.abs(dy))+1,out=[];for(let k=0;k<L;k++){const x=a[0]+sx*k,y=a[1]+sy*k;if(x<0||y<0||x>=N||y>=N)break;out.push([x,y])}return out};
    ptrAct=(px,py)=>{if(over)return;const c0=cellAt(px,py);if(c0)drag={a:c0,b:c0}};
    ptrMove=(px,py)=>{if(!drag)return;const c0=cellAt(px,py);if(c0)drag.b=c0};
    ptrUp=(px,py)=>{if(!drag)return;const path=snap(drag.a,drag.b);drag=null;if(path.length<2)return;const s=path.map(([x,y])=>g[y*N+x]).join(''),r=[...s].reverse().join('');
      const w=words.find(o=>!o.done&&(o.w===s||o.w===r));
      if(w){w.done=true;w.col=COLS[colIdx++%COLS.length];found.push({path,col:w.col});gain+=1;msg=w.w+' trouvé ! +1 pièce';msgT=1.4;SFX.coin();
        if(words.every(o=>o.done)){over=true;run.stop();SFX.heart();arcEnd(id,gain,Math.max(100,900-Math.floor(t)*2+SZ*150),'Tous les mots sont trouvés en '+Math.floor(t/60)+' min '+Math.floor(t%60)+' s !')}}
      else{SFX.miss()}};
    puzAct=k=>{};
    step=dt=>{t+=dt;if(msgT>0)msgT-=dt;
      c.fillStyle='#0b0d22';c.fillRect(0,0,W,H);
      c.font='bold 13px monospace';c.textAlign='left';c.fillStyle='#e8ecff';c.fillText('MOTS MÊLÉS',10,17);c.textAlign='center';c.fillStyle='#f4bf4f';c.fillText('+'+gain+' pièces',W/2,17);c.textAlign='right';c.fillStyle='#8f96c8';c.fillText(Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0'),W-10,17);
      c.fillStyle='#161b48';c.fillRect(GX-3,GY-3,N*CS+6,N*CS+6);
      const pill=(path,col,al)=>{const a=path[0],b=path[path.length-1],ax=GX+a[0]*CS+CS/2,ay=GY+a[1]*CS+CS/2,bx=GX+b[0]*CS+CS/2,by=GY+b[1]*CS+CS/2;c.save();c.globalAlpha=al;c.strokeStyle=col;c.lineWidth=CS*.78;c.lineCap='round';c.beginPath();c.moveTo(ax,ay);c.lineTo(bx,by);c.stroke();c.restore()};
      found.forEach(f=>pill(f.path,f.col,.6));
      if(drag)pill(snap(drag.a,drag.b),'#ffffff',.35);
      c.font='bold '+Math.floor(CS*.6)+'px monospace';c.textAlign='center';c.fillStyle='#e8ecff';
      for(let i=0;i<N*N;i++)c.fillText(g[i],GX+(i%N)*CS+CS/2,GY+Math.floor(i/N)*CS+CS*.68);
      const ly=GY+N*CS+14,cols=SZ===2?4:3,cw=(W-20)/cols;c.font='bold 10px monospace';c.textAlign='left';
      words.forEach((o,i)=>{const x=10+(i%cols)*cw,y=ly+Math.floor(i/cols)*14;c.fillStyle=o.done?o.col:'#8f96c8';c.fillText(o.w,x,y);if(o.done)c.fillRect(x,y-4,o.w.length*6,1.5)});
      c.textAlign='center';c.fillStyle='#ffe066';c.font='bold 11px monospace';if(msgT>0)c.fillText(msg,W/2,H-6);c.textAlign='left'};
  }else if(id==='garden'){
    const SK=state.gardenSk||0,PAL=[{sky:'#7ac0f0',g1:'#5cb85c',g2:'#4fa84f',edge:'#2f7a3a'},{sky:'#2a2050',g1:'#2f6a5a',g2:'#295c4e',edge:'#183a34'},{sky:'#b8d8f0',g1:'#e4f0f8',g2:'#d4e4f0',edge:'#8aa8c0'}][SK];
    const GX=20,GY=50,CW=40,CH=56,NR=5,NC=8,DUR=150,TEST=!!gdTest;
    const PL=[{n:'Fleur d’or',cost:50,cd:5,hp:100},{n:'Tireur',cost:100,cd:5,hp:100},{n:'Double',cost:150,cd:7,hp:100},{n:'Citrouille',cost:50,cd:12,hp:800},{n:'Givre',cost:125,cd:7,hp:100},{n:'Piment',cost:125,cd:25,hp:100}];
    let sun=TEST?9999:175,lives=3,sel=-1,shovel=false,t=0,kills=0,pts=0,sunT=5,spawnT=22,msg='',msgT=0,hoverC=-1,hoverR=-1,collected=0,horde1=false,horde2=false,ending=false,flash=0;
    const grid=Array.from({length:NR},()=>Array(NC).fill(null)),zs=[],bs=[],suns=[],fx=[],cdT=Array(6).fill(0),mow=Array(NR).fill(1),mowRun=Array(NR).fill(null);
    run.pay=()=>0;
    const say=(m,s)=>{msg=m;msgT=2.2;if(s)s()};
    const cx=c0=>GX+c0*CW+CW/2,cy=r0=>GY+r0*CH+CH/2+4;
    const addSun=(x,y,ty,val)=>suns.push({x,y,ty,val:val||25,life:9,bob:Math.random()*6});
    const addZ=(row,type)=>{const T={0:{hp:150,sp:6.5,dps:16,sc:1},1:{hp:400,sp:6.5,dps:16,sc:1},2:{hp:110,sp:11,dps:16,sc:.95},3:{hp:1000,sp:4.2,dps:60,sc:1.4}}[type];zs.push({row,x:GX+NC*CW+16+Math.random()*10,type,hp:T.hp,max:T.hp,sp:T.sp,dps:T.dps,sc:T.sc,slow:0,eat:false,ph:Math.random()*6,hit:0})};
    const spawnWave=n=>{for(let i=0;i<n;i++){const r=Math.floor(Math.random()*NR),p=Math.random();let ty=0;if(t>50&&p<.28)ty=1;if(t>75&&p>.7)ty=2;if(t>110&&p<.1)ty=3;addZ(r,ty)}};
    const plantAt=(r,c0)=>grid[r]&&grid[r][c0];
    const tryPlant=(r,c0)=>{if(sel<0||plantAt(r,c0))return;const P=PL[sel];if(sun<P.cost){say('Pas assez de soleils !',SFX.miss);return}if(cdT[sel]>0&&!TEST){say('Pas encore prêt…',SFX.miss);return}
      if(!TEST){sun-=P.cost;cdT[sel]=P.cd}grid[r][c0]={k:sel,hp:P.hp,max:P.hp,cd:sel===0?3:(sel===5?.7:.6),sh:0,r,c:c0,sq:0};SFX.blip(330+sel*50,.06);sel=-1};
    const act=k=>{if(over||paused)return;if(typeof k==='string'){if(TEST&&k[0]==='z')addZ(Math.floor(Math.random()*NR),+k[1]);return}if(typeof k==='number'){if(k>=0&&k<6){sel=sel===k?-1:k;shovel=false}else if(k===6){shovel=!shovel;sel=-1}}};
    puzAct=act;
    const pkX=i=>50+i*43;
    ptrMove=(px,py)=>{hoverC=Math.floor((px-GX)/CW);hoverR=Math.floor((py-GY)/CH);if(hoverC<0||hoverC>=NC||hoverR<0||hoverR>=NR){hoverC=-1;hoverR=-1}};
    ptrAct=(px,py)=>{if(over)return;
      if(TEST&&py>=335&&py<=350){const i=Math.floor((px-10)/86);if(i>=0&&i<4&&px-10-i*86<80)act('z'+i);return}
      for(let i=suns.length-1;i>=0;i--){const s=suns[i];if(Math.hypot(px-s.x,py-s.y)<19){sun+=s.val;collected++;SFX.coin();suns.splice(i,1);return}}
      if(py<46){for(let i=0;i<6;i++)if(px>=pkX(i)&&px<=pkX(i)+40){act(i);return}if(px>=312&&px<=354){act(6)}return}
      ptrMove(px,py);if(hoverC<0)return;
      if(shovel){const p=plantAt(hoverR,hoverC);if(p){grid[hoverR][hoverC]=null;SFX.blip(200,.08)}shovel=false;return}
      tryPlant(hoverR,hoverC)};
    /* ---------- dessin ---------- */
    const R_=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
    const E_=(x,y,rx,ry,col,rot)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,rot||0,0,6.283);c.fill()};
    const drawPlant=(k,x,y,tt,s)=>{c.save();c.translate(x,y);c.scale(s||1,s||1);const bob=Math.sin(tt*3)*1.2;
      if(k===0){c.fillStyle='#2f7a3a';c.fillRect(-2,2,4,16);E_(6,12,7,3,'#3fb060',-.5);E_(-6,9,6,2.6,'#3fb060',.5);
        for(let i=0;i<12;i++){const a=i/12*6.283+tt*.4;E_(Math.cos(a)*10,-4+bob+Math.sin(a)*10,5,3,i%2?'#ffd23f':'#ffb81a',a)}E_(0,-4+bob,8,8,'#a8641c');E_(0,-4+bob,6.5,6.5,'#c4802c');R_(-3,-6+bob,2,3,'#3a2210');R_(2,-6+bob,2,3,'#3a2210');c.strokeStyle='#3a2210';c.lineWidth=1.2;c.beginPath();c.arc(0,-2+bob,3,.2,2.9);c.stroke()}
      else if(k===1||k===2||k===4){const ice=k===4,c1=ice?'#9ad4ff':'#5ad06a',c2=ice?'#d8f0ff':'#8af09a',c3=ice?'#3a78b8':'#2f7a3a';
        c.fillStyle='#2f7a3a';c.fillRect(-2,4,4,14);E_(-8,12,8,3,'#3fb060',.5);E_(7,13,6,2.6,'#3fb060',-.4);
        if(k===2){E_(-4,-3+bob,11,10,c3);E_(-4,-4+bob,9.5,9,c1);R_(6,-8+bob,9,6,c3);R_(6,-7+bob,9,4,c1);R_(13,-9+bob,3,8,c3);R_(6,1+bob,9,6,c3);R_(6,2+bob,9,4,c1);R_(13,0+bob,3,8,c3)}
        else{E_(-3,-3+bob,11,10,c3);E_(-3,-4+bob,9.5,9,c1);E_(-5,-7+bob,4,2.6,c2);R_(7,-6+bob,9,7,c3);R_(7,-5+bob,9,5,c1);E_(16,-2.5+bob,3,4.5,c3);E_(16,-2.5+bob,1.8,3.4,'#0a1a10')}
        R_(-6,-6+bob,3,4,'#fff');R_(0,-6+bob,3,4,'#fff');R_(-5,-5+bob,2,3,'#10143a');R_(1,-5+bob,2,3,'#10143a');
        if(ice){c.strokeStyle='#e8f8ff';c.lineWidth=1.4;[[-8,-12],[-2,-14],[4,-12]].forEach(([a,b])=>{c.beginPath();c.moveTo(a,b+bob);c.lineTo(a,b+5+bob);c.moveTo(a-2,b+2+bob);c.lineTo(a+2,b+2+bob);c.stroke()})}}
      else if(k===3){E_(0,6,17,14,'#8a3a08');E_(-8,6,10,13,'#c85a10');E_(8,6,10,13,'#c85a10');E_(0,6,10,14,'#ff8a2a');E_(-4,0,5,8,'#ffb050');R_(-2,-9,4,5,'#3a7a2a');R_(-6,0,4,4,'#4a2008');R_(3,0,4,4,'#4a2008');c.fillStyle='#4a2008';c.fillRect(-6,9,13,2);c.fillRect(-4,11,2,2);c.fillRect(0,11,2,2);c.fillRect(4,11,2,2)}
      else{const pulse=1+Math.sin(tt*9)*.06;c.scale(pulse,pulse);E_(0,5,10,15,'#8a1c1c');E_(0,4,9,14,'#e0354a');E_(-3,-2,3,8,'#ff8a8a');c.fillStyle='#2f7a3a';c.beginPath();c.moveTo(-6,-10);c.lineTo(6,-10);c.lineTo(2,-15);c.lineTo(-2,-15);c.fill();R_(-1,-18,2,5,'#2f7a3a');R_(-5,0,3,3,'#fff');R_(2,0,3,3,'#fff');R_(-4,1,2,2,'#10143a');R_(3,1,2,2,'#10143a');R_(-4,-4,8,1.6,'#2a0a0a')}
      c.restore()};
    const drawZ=(z)=>{c.save();c.translate(z.x,cy(z.row)+10);c.scale(z.sc,z.sc);const w=Math.sin(z.ph*(z.type===2?2:1))*(z.eat?0:1.4),ar=z.eat?Math.sin(t*10)*2:0;
      if(z.hit>0)c.globalAlpha=.75;
      /* jambes */
      R_(-5,6,4,12+w,'#3a3a5a');R_(1,6,4,12-w,'#2a2a48');R_(-7,17+w,7,3,'#1a1a28');R_(0,17-w,7,3,'#1a1a28');
      /* corps */
      const sh=z.type===3?'#6a3a3a':z.type===2?'#2a6ac0':'#4a64a0';R_(-8,-8,16,16,sh);{const ga=c.globalAlpha;c.globalAlpha=.25;R_(-8,-8,16,3,'#fff');R_(-8,5,16,3,'#000');c.globalAlpha=ga}if(z.type===3){R_(-6,-3,3,8,'#2a1818');R_(3,0,4,6,'#2a1818')}else{R_(-1,-6,2,12,'#e8ecff');R_(-3,-6,6,2,'#c03a4a')}
      /* bras tendus vers la gauche */
      R_(-18,-5+ar,12,4,'#7aa86a');R_(-18,0-ar,12,4,'#6a984a');R_(-20,-5+ar,3,4,'#8ac47a');R_(-20,0-ar,3,4,'#7ab45a');
      /* tête */
      E_(0,-15,8,9,'#8ab87a');E_(-1,-17,6,6,'#a8d49a');R_(-5,-17,3,3,'#fff');R_(1,-17,3,3,'#fff');R_(-4,-16,2,2,'#c02030');R_(2,-16,2,2,'#c02030');R_(-3,-10,6,2,'#3a1018');R_(-2,-10,1,1,'#fff');R_(1,-10,1,1,'#fff');
      R_(-3,-23,6,2,'#4a3a2a');
      if(z.type===1){R_(-8,-30,16,10,'#8a90a8');R_(-8,-30,16,2,'#c8d0e8');R_(-10,-21,20,3,'#6a7088');R_(-8,-30,3,10,'#aab2cc');R_(7,-30,1,10,'#5a6078')}
      if(z.type===2){R_(-9,-21,18,3,'#e0354a');R_(8,-21,5,2,'#e0354a');R_(8,-18,4,2,'#c02a3a')}
      if(z.type===3){R_(-9,-24,18,3,'#3a2a1a');R_(14,-14,5,22,'#6a4424');R_(12,-18,9,8,'#8a5a30')}
      if(z.slow>0){c.fillStyle='rgba(154,212,255,.45)';c.fillRect(-12,-26,24,46)}
      c.restore();
      if(z.hp<z.max){R_(z.x-9,cy(z.row)-20*z.sc-14,18,2,'#10143a');R_(z.x-9,cy(z.row)-20*z.sc-14,18*Math.max(0,z.hp/z.max),2,z.hp/z.max>.5?'#4be07a':'#ff9f3a')}};
    const drawSun=(s)=>{const b=Math.sin(t*4+s.bob)*1.5;c.save();c.translate(s.x,s.y+b);c.globalAlpha=s.life<2?(Math.floor(t*8)%2?.4:1):1;c.fillStyle='#ffb81a';for(let i=0;i<10;i++){const a=i/10*6.283+t;c.beginPath();c.ellipse(Math.cos(a)*11,Math.sin(a)*11,4,2,a,0,6.283);c.fill()}E_(0,0,9,9,'#ffd23f');E_(-2,-2,6,6,'#fff3a8');E_(-3,-3,2,2,'#fff');c.restore()};
    const end=(win)=>{if(over)return;over=true;run.stop();const g=Math.floor(kills/5)+(win?15:0);if(win){SFX.heart()}else SFX.death();arcEnd(id,g,kills*10+(win?500:0)+collected*2,win?'Jardin sauvé ! '+kills+' revenants repoussés':'Les revenants ont envahi la maison…')};
    step=dt=>{if(dt>.1)dt=.1;t+=dt;if(msgT>0)msgT-=dt;if(flash>0)flash-=dt;
      for(let i=0;i<6;i++)if(cdT[i]>0)cdT[i]-=dt;
      /* soleils du ciel */
      sunT-=dt;if(sunT<=0){sunT=7+Math.random()*3;addSun(GX+20+Math.random()*(NC*CW-40),GY-6,GY+30+Math.random()*(NR*CH-60),25)}
      /* vagues */
      if(TEST){}else if(t<DUR){spawnT-=dt;if(spawnT<=0){const lv=Math.min(1,t/DUR);spawnWave(1+(Math.random()<lv*.5?1:0));spawnT=Math.max(4.5,14-lv*9)*(.8+Math.random()*.4)}
        if(!horde1&&t>=62){horde1=true;say('Une horde approche !',SFX.death);spawnWave(4)}
        if(!horde2&&t>=122){horde2=true;say('Dernière horde !',SFX.death);spawnWave(7);addZ(2,3)}}
      else if(!ending&&!zs.length){ending=true;end(true);return}
      /* plantes */
      for(let r=0;r<NR;r++)for(let c0=0;c0<NC;c0++){const p=grid[r][c0];if(!p)continue;p.cd-=dt;p.sh=Math.max(0,p.sh-dt);
        if(p.k===0&&p.cd<=0){p.cd=8;addSun(cx(c0)+(Math.random()*16-8),cy(r)-4,cy(r)+16,25)}
        else if((p.k===1||p.k===2||p.k===4)&&p.cd<=0){const tgt=zs.some(z=>z.row===r&&z.x>cx(c0)-4&&z.x<GX+NC*CW+20);if(tgt){p.cd=1.45;bs.push({row:r,x:cx(c0)+14,ice:p.k===4,dmg:22});if(p.k===2)bs.push({row:r,x:cx(c0)+14-14,ice:false,dmg:22});SFX.blip(p.k===4?900:700,.03)}else p.cd=.2}
        else if(p.k===5&&p.cd<=0){fx.push({x:cx(c0),y:cy(r),t:0,k:'boom'});flash=.25;SFX.death();zs.forEach(z=>{if(Math.abs(z.row-r)<=1&&Math.abs(z.x-cx(c0))<CW*1.6){z.hp-=1800;z.hit=.2}});grid[r][c0]=null}}
      /* projectiles */
      for(let i=bs.length-1;i>=0;i--){const b=bs[i];b.x+=170*dt;let hit=null;for(const z of zs)if(z.row===b.row&&z.hp>0&&Math.abs(z.x-b.x)<10){hit=z;break}
        if(hit){hit.hp-=b.dmg;hit.hit=.08;if(b.ice)hit.slow=4;bs.splice(i,1);fx.push({x:b.x,y:cy(b.row)-4,t:0,k:b.ice?'ice':'hit'})}else if(b.x>GX+NC*CW+30)bs.splice(i,1)}
      /* revenants */
      for(let i=zs.length-1;i>=0;i--){const z=zs[i];z.ph+=dt*(z.eat?1:6);z.hit=Math.max(0,z.hit-dt);if(z.slow>0)z.slow-=dt;
        if(z.hp<=0){kills++;pts+=10;fx.push({x:z.x,y:cy(z.row),t:0,k:'poof'});zs.splice(i,1);SFX.blip(160,.08);continue}
        let tgt=null;for(let c0=0;c0<NC;c0++){const p=grid[z.row][c0];if(p&&Math.abs(z.x-14*z.sc-cx(c0))<14){tgt=p;break}}
        z.eat=!!tgt;
        if(tgt){tgt.hp-=z.dps*dt*(z.slow>0?.5:1);tgt.sh=.1;if(tgt.hp<=0){grid[tgt.r][tgt.c]=null}}
        else z.x-=z.sp*(z.slow>0?.5:1)*dt;
        if(z.x<GX-6){if(mow[z.row]){mow[z.row]=0;mowRun[z.row]={x:6};SFX.death()}else if(z.x<GX-20){zs.splice(i,1);if(!TEST){lives--;flash=.35;SFX.death();say(lives>0?'Une vie perdue !':'Plus de vies…');if(lives<=0){end(false);return}}}}}
      for(let r=0;r<NR;r++){const m=mowRun[r];if(!m)continue;m.x+=230*dt;zs.forEach(z=>{if(z.row===r&&Math.abs(z.x-m.x)<14)z.hp=-1});if(m.x>GX+NC*CW+40)mowRun[r]=null}
      for(let i=suns.length-1;i>=0;i--){const s=suns[i];if(s.y<s.ty)s.y=Math.min(s.ty,s.y+36*dt);else s.life-=dt;if(s.life<=0)suns.splice(i,1)}
      for(let i=fx.length-1;i>=0;i--){fx[i].t+=dt;if(fx[i].t>.5)fx.splice(i,1)}
      /* ---------- rendu ---------- */
      c.fillStyle=PAL.sky;c.fillRect(0,0,W,H);
      c.fillStyle='#1f2a5a';c.fillRect(0,0,W,46);c.fillStyle='#2a3a8a';c.fillRect(0,44,W,2);
      /* soleils compteur */
      c.fillStyle='#10143a';c.fillRect(4,4,42,38);{const hr=(x,y,s,f)=>{c.fillStyle=f;c.beginPath();c.arc(x-s*.5,y,s*.55,0,6.283);c.arc(x+s*.5,y,s*.55,0,6.283);c.fill();c.beginPath();c.moveTo(x-s*1.02,y+s*.25);c.lineTo(x+s*1.02,y+s*.25);c.lineTo(x,y+s*1.5);c.fill()};for(let i=0;i<3;i++){const on=TEST||i<lives;hr(12+i*13,8,4,on?'#e0354a':'#3a3f78');if(on)hr(11+i*13,7.4,1.2,'#ff9aa8')}}c.fillStyle='#ffd23f';c.beginPath();c.arc(12,26,6,0,6.283);c.fill();c.fillStyle='#fff3a8';c.beginPath();c.arc(10,24,2.5,0,6.283);c.fill();c.fillStyle='#fff';c.font='bold 11px monospace';c.textAlign='center';c.fillText(TEST?'∞':String(sun),31,30);
      for(let i=0;i<6;i++){const x=pkX(i),aff=sun>=PL[i].cost&&cdT[i]<=0;c.fillStyle=sel===i?'#ffe066':'#10143a';c.fillRect(x-1,3,42,40);c.fillStyle=aff?'#3a4a98':'#232a60';c.fillRect(x,4,40,38);
        c.save();c.beginPath();c.rect(x,4,40,38);c.clip();drawPlant(i,x+20,23,0,.9);c.restore();
        if(cdT[i]>0){c.fillStyle='rgba(10,12,34,.7)';c.fillRect(x,4,40,38*Math.min(1,cdT[i]/PL[i].cd))}else if(!aff){c.fillStyle='rgba(10,12,34,.55)';c.fillRect(x,4,40,38)}
        c.fillStyle='#10143a';c.fillRect(x,32,40,10);c.fillStyle=sun>=PL[i].cost?'#ffd23f':'#8f96c8';c.font='bold 9px monospace';c.textAlign='left';c.fillText(PL[i].cost,x+14,41);c.fillStyle='#fff';c.fillText(i+1,x+2,12)}
      c.fillStyle=shovel?'#ffe066':'#10143a';c.fillRect(311,3,44,40);c.fillStyle='#232a60';c.fillRect(312,4,42,38);c.fillStyle='#c4cbe6';c.fillRect(331,8,3,20);c.fillStyle='#8f96c8';c.fillRect(327,7,11,3);c.fillStyle='#d8dcf0';c.beginPath();c.moveTo(323,28);c.lineTo(342,28);c.lineTo(338,38);c.lineTo(327,38);c.fill();c.fillStyle='#8f96c8';c.font='bold 8px monospace';c.textAlign='center';c.fillText('7 pelle',333,41);
      /* pelouse */
      for(let r=0;r<NR;r++)for(let c0=0;c0<NC;c0++){c.fillStyle=(r+c0)%2?PAL.g1:PAL.g2;c.fillRect(GX+c0*CW,GY+r*CH,CW,CH)}
      c.fillStyle=PAL.edge;c.fillRect(0,GY-2,W,2);c.fillRect(0,GY+NR*CH,W,3);c.fillStyle=SK===1?'#1a1a3a':SK===2?'#a0b8d0':'#8a5a34';c.fillRect(0,GY,GX-4,NR*CH);
      if(hoverC>=0&&(sel>=0||shovel)){c.fillStyle='rgba(255,255,255,.2)';c.fillRect(GX+hoverC*CW,GY+hoverR*CH,CW,CH);if(sel>=0&&!plantAt(hoverR,hoverC)){c.globalAlpha=.55;drawPlant(sel,cx(hoverC),cy(hoverR),t,1);c.globalAlpha=1}}
      /* tondeuses */
      for(let r=0;r<NR;r++){const x=mowRun[r]?mowRun[r].x:(mow[r]?8:-99);if(x>-50){c.fillStyle='#8a1c30';c.fillRect(x-7,cy(r)+2,14,8);c.fillStyle='#e0354a';c.fillRect(x-7,cy(r)+2,14,3);c.fillStyle='#c4cbe6';c.fillRect(x-8,cy(r)-6,2,10);c.fillRect(x-8,cy(r)-6,5,2);c.fillStyle='#10143a';c.beginPath();c.arc(x-3,cy(r)+11,3,0,6.283);c.arc(x+5,cy(r)+11,3,0,6.283);c.fill()}}
      /* entités par rangée */
      for(let r=0;r<NR;r++){
        for(let c0=0;c0<NC;c0++){const p=grid[r][c0];if(!p)continue;c.save();if(p.sh>0)c.translate(1,0);if(p.hp<p.max*.4)c.globalAlpha=.8;drawPlant(p.k,cx(c0),cy(r),t+c0,1);c.restore();
          if(p.k===3&&p.hp<p.max*.66){c.fillStyle='#4a2008';c.fillRect(cx(c0)-3,cy(r)+4,6,1.5);if(p.hp<p.max*.33){c.fillRect(cx(c0)+3,cy(r)-2,5,1.5);c.fillRect(cx(c0)-9,cy(r)+1,5,1.5)}}}
        zs.filter(z=>z.row===r).forEach(drawZ);
        bs.filter(b=>b.row===r).forEach(b=>{c.fillStyle=b.ice?'#9ad4ff':'#8af09a';c.beginPath();c.arc(b.x,cy(r)-4,3.6,0,6.283);c.fill();c.fillStyle=b.ice?'#e8f8ff':'#d8ffe0';c.beginPath();c.arc(b.x-1,cy(r)-5,1.4,0,6.283);c.fill()})}
      fx.forEach(f=>{const a=1-f.t/.5;c.globalAlpha=Math.max(0,a);if(f.k==='boom'){c.fillStyle='#ff9f3a';c.beginPath();c.arc(f.x,f.y,CW*1.5*(.3+f.t*1.8),0,6.283);c.fill();c.fillStyle='#ffe066';c.beginPath();c.arc(f.x,f.y,CW*.9*(.3+f.t*1.5),0,6.283);c.fill()}
        else if(f.k==='poof'){c.fillStyle='#cfd8e8';for(let i=0;i<5;i++){c.beginPath();c.arc(f.x+Math.cos(i*1.3)*f.t*30,f.y-f.t*20+Math.sin(i*1.3)*f.t*16,5-f.t*5,0,6.283);c.fill()}}
        else{c.fillStyle=f.k==='ice'?'#e8f8ff':'#d8ffe0';c.fillRect(f.x-2+f.t*10,f.y-2-f.t*10,3,3);c.fillRect(f.x-2+f.t*10,f.y-2+f.t*10,3,3)}c.globalAlpha=1});
      suns.forEach(drawSun);
      if(flash>0){c.fillStyle='rgba(255,230,160,'+flash*1.4+')';c.fillRect(0,0,W,H)}
      /* barre de progression */
      c.fillStyle='#10143a';c.fillRect(0,GY+NR*CH+3,W,H);if(TEST){['Normal (A)','Casque (Z)','Coureur (E)','Géant (R)'].forEach((l,i)=>{c.fillStyle='#2a3170';c.fillRect(10+i*86,335,80,15);c.fillStyle='#5a68b8';c.fillRect(10+i*86,335,80,2);c.fillStyle='#e8ecff';c.font='bold 10px monospace';c.textAlign='center';c.fillText(l,50+i*86,347)});c.fillStyle='#ffa05a';c.font='bold 10px monospace';c.textAlign='left';c.fillText('MODE TEST · '+kills+' revenants',10,H-3)}else{c.fillStyle='#232a60';c.fillRect(10,GY+NR*CH+12,W-20,8);c.fillStyle='#e0354a';c.fillRect(10,GY+NR*CH+12,(W-20)*Math.min(1,t/DUR),8);c.fillStyle='#ffe066';[62,122].forEach(tt=>c.fillRect(10+(W-20)*tt/DUR-1,GY+NR*CH+9,2,14));c.fillStyle='#8f96c8';c.font='bold 10px monospace';c.textAlign='left';c.fillText('Revenants : '+kills,10,H-3);c.textAlign='right';c.fillText(t<DUR?'Tiens bon : '+Math.ceil(DUR-t)+' s':'Dernier assaut !',W-10,H-3);}
      if(msgT>0){c.textAlign='center';c.font='bold 16px monospace';c.fillStyle='rgba(10,12,34,.7)';c.fillRect(40,GY+NR*CH/2-18,W-80,30);c.fillStyle='#ffe066';c.fillText(msg,W/2,GY+NR*CH/2+3)}
      c.textAlign='left'};
  }else if(id==='wordle'){
    const dkey=wDay(),daily=!state.wMode,blocked=daily&&state.wordleDay===dkey,LI=Math.min(2,state.wLen||0),LEN=daily?5:[4,5,6][LI],MULT=daily?1:[.7,1,1.5][LI];
    let hs=0;for(const ch of String(dkey))hs=(hs*31+ch.charCodeAt(0)*7+hs%97)>>>0;
    const POOL=LEN===4?WORDS4:LEN===6?WORDS6:WORDS5,word=daily?WORDS5[hs%WORDS5.length]:POOL[Math.floor(Math.random()*POOL.length)];
    if(daily&&!blocked){state.wordleDay=dkey;state.wordleLast={day:dkey,won:false,tries:0,word};save(true)}
    const CS=34,GP=3,GX=Math.round((W-LEN*(CS+GP)+GP)/2),GY=26;
    const KB=['AZERTYUIOP','QSDFGHJKLM','WXCVBN'],KW=31,KG=3,KY=[258,290,322];
    let rows=[],cur='',kst={},t=0,msg='',msgT=0,shake=0,mode='play',tm=0,gain=0;
    run.pay=()=>0;
    const grade=g=>{const res=Array(LEN).fill(0),left={};for(let i=0;i<LEN;i++){if(g[i]===word[i])res[i]=2;else left[word[i]]=(left[word[i]]||0)+1}for(let i=0;i<LEN;i++)if(!res[i]&&left[g[i]]>0){res[i]=1;left[g[i]]--}return res};
    const submit=()=>{if(cur.length<LEN){msg='Il faut '+LEN+' lettres';msgT=1.3;shake=.3;SFX.miss();return}
      const res=grade(cur);rows.push({w:cur,r:res});res.forEach((v,i)=>{const L=cur[i];if((kst[L]||-1)<v)kst[L]=v});
      if(cur===word){mode='won';tm=1.3;gain=Math.max(1,Math.round([12,10,8,6,4,2][rows.length-1]*MULT))+(daily?5:0);if(daily){state.wordleLast={day:dkey,won:true,tries:rows.length,word};save(true)};SFX.heart()}
      else if(rows.length>=6){mode='lost';tm=1.6;SFX.death()}else SFX.blip(520,.05);cur=''};
    puzAct=k=>{if(over||paused||mode!=='play')return;if(/^[A-Z]$/.test(k)){if(cur.length<LEN){cur+=k;SFX.blip(420+k.charCodeAt(0)*5%160,.03)}}else if(k==='back')cur=cur.slice(0,-1);else if(k==='enter')submit()};
    const KR=[];KB.forEach((row,ri)=>{const n=row.length,ex=ri===2?49:0,tw=n*(KW+KG)-KG+(ri===2?2*(ex+KG):0),x0=Math.round((W-tw)/2);let x=x0;if(ri===2){KR.push([x,KY[ri],ex,26,'ENTRÉE','enter']);x+=ex+KG}for(const L of row){KR.push([x,KY[ri],KW,26,L,L]);x+=KW+KG}if(ri===2)KR.push([x,KY[ri],ex,26,'⌫','back'])});
    ptrAct=(px,py)=>{for(const [x,y,w,h,,k] of KR)if(px>=x&&px<=x+w&&py>=y&&py<=y+h){puzAct(k);return}};
    const COL=['#3a3f68','#d9a640','#3fa05a'];
    step=dt=>{t+=dt;if(msgT>0)msgT-=dt;if(shake>0)shake-=dt;
      if(tm>0){tm-=dt;if(tm<=0){over=true;run.stop();if(mode==='won'){arcEnd(id,gain,Math.max(100,1000-(rows.length-1)*150),(daily?'Mot du jour trouvé : ':'Bravo ! Le mot était ')+word+(daily?' (+5 bonus du jour). Reviens demain !':''))}else arcEnd(id,0,0,'Perdu ! Le mot était '+word+(daily?'. Reviens demain !':''))}}
      c.fillStyle='#0b0d22';c.fillRect(0,0,W,H);
      c.font='bold 13px monospace';c.textAlign='left';c.fillStyle='#e8ecff';c.fillText(daily?'MOT DU JOUR':'MOT MYSTÈRE · '+LEN+' LETTRES',10,17);c.textAlign='right';c.fillStyle='#f4bf4f';c.fillText(daily?'bonus du jour +5':'',W-10,17);
      for(let r=0;r<6;r++){const sx=(r===rows.length&&shake>0)?Math.sin(t*60)*4:0;for(let i=0;i<LEN;i++){const x=GX+i*(CS+GP)+sx,y=GY+r*(CS+GP);let L='',col='#1a1f55',bd='#2a3170';
        if(r<rows.length){L=rows[r].w[i];col=COL[rows[r].r[i]];bd=col}else if(r===rows.length&&mode==='play'){L=cur[i]||'';bd=L?'#8f96c8':'#2a3170'}
        c.fillStyle=bd;c.fillRect(x,y,CS,CS);c.fillStyle=col;c.fillRect(x+2,y+2,CS-4,CS-4);if(L){c.fillStyle='#fff';c.font='bold 20px monospace';c.textAlign='center';c.fillText(L,x+CS/2,y+CS/2+7)}}}
      KR.forEach(([x,y,w,h,l,k])=>{const st=kst[k];c.fillStyle=st===undefined||k.length>1?'#2a3170':COL[st];c.fillRect(x,y,w,h);c.fillStyle='#5a68b8';if(st===undefined||k.length>1)c.fillRect(x,y,w,2);c.fillStyle='#e8ecff';c.font='bold '+(l.length>1?9:12)+'px monospace';c.textAlign='center';c.fillText(l,x+w/2,y+17)});
      if(msgT>0){c.textAlign='center';c.font='bold 13px monospace';c.fillStyle='rgba(10,12,34,.85)';c.fillRect(70,H/2-70,W-140,24);c.fillStyle='#ffe066';c.fillText(msg,W/2,H/2-53)}
      c.textAlign='left'};
    if(blocked){let bt=0;step=dt=>{bt+=dt;c.fillStyle='#0b0d22';c.fillRect(0,0,W,H);c.textAlign='center';c.fillStyle='#ffe066';c.font='bold 16px monospace';c.fillText('Mot du jour déjà joué',W/2,H/2-10);c.fillStyle='#8f96c8';c.font='13px monospace';c.fillText('Reviens demain !',W/2,H/2+14);c.textAlign='left';if(bt>1.6){over=true;run.stop();arcEnd(id,0,0,'Reviens demain pour le prochain mot du jour !')}}}
  }else if(id==='anag'){
    const TOT=90;let left=TOT,pool=[],word='',tiles=[],ans=[],clue='',found=0,gain=0,pts=0,t=0,wrongT=0,flash=0,msg='',msgT=0,streakShown=false;
    run.pay=()=>gain;
    const norm=s=>s.split('').sort().join('');
    const LIST=WORDLIST.filter(x=>x.w.length>=5&&x.w.length<=8),SAME={};LIST.forEach(x=>{(SAME[norm(x.w)]=SAME[norm(x.w)]||[]).push(x.w)});
    const next=()=>{if(!pool.length)pool=[...LIST].sort(()=>Math.random()-.5);const o=pool.pop();word=o.w;clue=o.c;let a;let g=0;do{a=word.split('').sort(()=>Math.random()-.5);g++}while(a.join('')===word&&g<20);tiles=a.map(ch=>({ch,used:false}));ans=[]};
    next();
    const tw=()=>Math.min(36,Math.floor(330/(word.length))-4),tx0=()=>Math.round((W-word.length*(tw()+4)+4)/2);
    const push=i=>{if(tiles[i].used||ans.length>=word.length)return;tiles[i].used=true;ans.push(i);SFX.blip(380+i*30,.03);if(ans.length===word.length)verify()};
    const pop=idx=>{if(idx===undefined)idx=ans.length-1;if(idx<0||idx>=ans.length)return;ans.splice(idx).forEach(i=>{tiles[i].used=false})};
    const verify=()=>{const s=ans.map(i=>tiles[i].ch).join('');if(SAME[norm(word)].includes(s)){found++;const gw=Math.ceil(word.length/2);gain+=gw;pts+=50+word.length*10+Math.floor(left);flash=.6;msg=s+' ! +'+gw+' pièce'+(gw>1?'s':'');msgT=1;SFX.coin();next()}else{wrongT=.5;SFX.miss()}};
    puzAct=k=>{if(over||paused)return;if(wrongT>0)return;if(/^[A-Z]$/.test(k)){const i=tiles.findIndex(o=>!o.used&&o.ch===k);if(i>=0)push(i)}else if(k==='back')pop();else if(k==='skip'){left=Math.max(0,left-5);next();SFX.miss()}else if(k==='mix'){pop(0);tiles.sort(()=>Math.random()-.5)}};
    const BT=[[W-196,H-30,90,22,'Mélanger','mix'],[W-100,H-30,90,22,'Passer −5 s','skip']];
    ptrAct=(px,py)=>{if(wrongT>0)return;for(const [x,y,w,h,,k] of BT)if(px>=x&&px<=x+w&&py>=y&&py<=y+h){puzAct(k);return}
      const s=tw(),x0=tx0();for(let i=0;i<tiles.length;i++){const x=x0+i*(s+4),y=220;if(px>=x&&px<=x+s&&py>=y&&py<=y+s){push(i);return}}
      for(let j=0;j<word.length;j++){const x=x0+j*(s+4),y=140;if(px>=x&&px<=x+s&&py>=y&&py<=y+s){pop(j);return}}};
    step=dt=>{t+=dt;left-=dt;if(wrongT>0){wrongT-=dt;if(wrongT<=0)pop(0)}if(flash>0)flash-=dt;if(msgT>0)msgT-=dt;
      if(left<=0){over=true;run.stop();SFX.death();arcEnd(id,gain,pts,found?found+' mot'+(found>1?'s':'')+' trouvé'+(found>1?'s':'')+' !':'Temps écoulé !');return}
      c.fillStyle='#0b0d22';c.fillRect(0,0,W,H);
      c.font='bold 13px monospace';c.textAlign='left';c.fillStyle='#e8ecff';c.fillText('ANAGRAMMES',10,17);c.textAlign='center';c.fillText('Mots : '+found,W/2,17);c.textAlign='right';c.fillStyle='#f4bf4f';c.fillText('+'+gain+' pièces',W-10,17);
      c.fillStyle='#232a60';c.fillRect(10,26,W-20,10);c.fillStyle=left<15?'#ff5a6e':'#4be07a';c.fillRect(10,26,(W-20)*Math.max(0,left/TOT),10);c.fillStyle='#8f96c8';c.font='bold 11px monospace';c.textAlign='center';c.fillText(Math.ceil(left)+' s',W/2,56);
      c.fillStyle='#ffe066';c.font='bold 13px monospace';c.fillText('Indice : '+clue,W/2,92);c.fillStyle='#8f96c8';c.font='11px monospace';c.fillText(word.length+' lettres',W/2,110);
      const s=tw(),x0=tx0(),shk=wrongT>0?Math.sin(t*70)*4:0;
      for(let j=0;j<word.length;j++){const x=x0+j*(s+4)+shk,y=140,L=ans[j]!==undefined?tiles[ans[j]].ch:'';c.fillStyle=flash>0?'#3fa05a':wrongT>0?'#ff5a6e':'#2a3170';c.fillRect(x,y,s,s);c.fillStyle='#10143a';c.fillRect(x+2,y+2,s-4,s-4);if(L){c.fillStyle='#fff';c.font='bold '+Math.floor(s*.62)+'px monospace';c.textAlign='center';c.fillText(L,x+s/2,y+s*.7)}}
      for(let i=0;i<tiles.length;i++){const x=x0+i*(s+4),y=220,o=tiles[i];c.fillStyle=o.used?'#1a1f55':'#f4bf4f';c.fillRect(x,y,s,s);c.fillStyle=o.used?'#10143a':'#ffe066';c.fillRect(x+2,y+2,s-4,s-5);if(!o.used){c.fillStyle='#10143a';c.font='bold '+Math.floor(s*.62)+'px monospace';c.textAlign='center';c.fillText(o.ch,x+s/2,y+s*.7)}}
      BT.forEach(([x,y,w,h,l])=>{c.fillStyle='#2a3170';c.fillRect(x,y,w,h);c.fillStyle='#5a68b8';c.fillRect(x,y,w,2);c.fillStyle='#e8ecff';c.font='bold 11px monospace';c.textAlign='center';c.fillText(l,x+w/2,y+15)});
      c.fillStyle='#8f96c8';c.font='11px monospace';c.textAlign='left';c.fillText('Tape ou clique les lettres',10,H-14);
      if(msgT>0){c.textAlign='center';c.font='bold 15px monospace';c.fillStyle='#4be07a';c.fillText(msg,W/2,190)}
      c.textAlign='left'};
  }else if(id==='cryp'){
    const SZ=Math.min(2,state.wSize||0),NN=[9,11,13][SZ],TARGET=[9,14,20][SZ],BASE=[10,15,20][SZ],PRE=[3,3,4][SZ];
    let GW=0,GH=0,cells=[],codes=[],map={},lock={},hinted={},cur=0,t=0,hints=0,msg='',msgT=0,chkT=0,wrongC=new Set(),done=false;
    run.pay=()=>0;
    const gen=()=>{let best=null;
      for(let att=0;att<80;att++){
        const pool=WORDLIST.filter(x=>x.w.length>=3&&x.w.length<=Math.min(NN,8)).sort(()=>Math.random()-.5);
        const g=Array(NN*NN).fill(''),dm=Array(NN*NN).fill(0),placed=[];
        const ok=(w,r,c0,d)=>{const dr=d?1:0,dc=d?0:1,L=w.length;if(r<0||c0<0||r+dr*(L-1)>=NN||c0+dc*(L-1)>=NN)return -1;const br=r-dr,bc=c0-dc,ar=r+dr*L,ac=c0+dc*L;if(br>=0&&bc>=0&&g[br*NN+bc])return -1;if(ar<NN&&ac<NN&&g[ar*NN+ac])return -1;let cross=0;
          for(let k=0;k<L;k++){const rr=r+dr*k,cc=c0+dc*k,i=rr*NN+cc,ch=g[i];if(ch){if(ch!==w[k]||(dm[i]&(1<<d)))return -1;cross++}else{const r1=rr+dc,c1=cc+dr,r2=rr-dc,c2=cc-dr;if((r1<NN&&c1<NN&&g[r1*NN+c1])||(r2>=0&&c2>=0&&g[r2*NN+c2]))return -1}}return cross};
        const put=(o,r,c0,d)=>{const dr=d?1:0,dc=d?0:1;for(let k=0;k<o.w.length;k++){const i=(r+dr*k)*NN+c0+dc*k;g[i]=o.w[k];dm[i]|=1<<d}placed.push(o)};
        const first=pool.find(x=>x.w.length>=Math.min(6,NN-2))||pool[0];pool.splice(pool.indexOf(first),1);put(first,Math.floor(NN/2),Math.floor((NN-first.w.length)/2),0);
        for(const o of pool){if(placed.length>=TARGET)break;const tries=[];for(let r=0;r<NN;r++)for(let c0=0;c0<NN;c0++)for(let d=0;d<2;d++){const s=ok(o.w,r,c0,d);if(s>=1)tries.push([s,r,c0,d])}
          if(tries.length){tries.sort((a,b)=>b[0]-a[0]+(Math.random()-.5)*1.2);const [,r,c0,d]=tries[0];put(o,r,c0,d)}}
        if(!best||placed.length>best.placed.length)best={placed,g};if(placed.length>=TARGET)break}
      const g=best.g;let r0=NN,r1=-1,c0=NN,c1=-1;for(let i=0;i<NN*NN;i++)if(g[i]){const r=Math.floor(i/NN),cc=i%NN;r0=Math.min(r0,r);r1=Math.max(r1,r);c0=Math.min(c0,cc);c1=Math.max(c1,cc)}
      GW=c1-c0+1;GH=r1-r0+1;cells=[];for(let r=0;r<GH;r++)for(let cc=0;cc<GW;cc++)cells.push({a:g[(r+r0)*NN+cc+c0]});
      const letters=[...new Set(cells.filter(q=>q.a).map(q=>q.a))].sort(()=>Math.random()-.5);codes=letters;cells.forEach(q=>{q.n=q.a?letters.indexOf(q.a)+1:0});
      const freq={};cells.forEach(q=>{if(q.a)freq[q.n]=(freq[q.n]||0)+1});const byF=Object.keys(freq).map(Number).sort((a,b)=>freq[b]-freq[a]||Math.random()-.5);
      byF.slice(0,PRE).forEach(n=>{map[n]=codes[n-1];lock[n]=1})};
    gen();
    const cs=Math.floor(Math.min(340/GW,250/GH)),gx=Math.round((W-cs*GW)/2),gy=26+Math.round((250-cs*GH)/2);
    const total=codes.length-Object.keys(lock).length;
    const moveDir=(dx,dy)=>{let x=cur%GW,y=Math.floor(cur/GW);for(let n=0;n<GW+GH;n++){x+=dx;y+=dy;if(x<0||y<0||x>=GW||y>=GH)return;if(cells[y*GW+x].a){cur=y*GW+x;return}}};
    const okCnt=()=>codes.reduce((s,L,i)=>s+((!lock[i+1]&&!hinted[i+1]&&map[i+1]===L)?1:0),0);
    const finish=()=>{if(codes.every((L,i)=>map[i+1]===L)){done=true;over=true;run.stop();SFX.heart();arcEnd(id,BASE-hints,Math.max(100,1000-Math.floor(t)*2-hints*60+SZ*200),'Grille décodée en '+Math.floor(t/60)+' min '+Math.floor(t%60)+' s !');return true}return false};
    puzAct=k=>{if(over||paused||done)return;const q=cells[cur];
      if(/^[A-Z]$/.test(k)){if(!q||!q.a||lock[q.n]||hinted[q.n])return;map[q.n]=k;SFX.blip(500+k.charCodeAt(0)*6%200,.04);finish()}
      else if(k==='back'){if(q&&q.a&&!lock[q.n]&&!hinted[q.n])delete map[q.n]}
      else if(k==='left')moveDir(-1,0);else if(k==='right'||k==='tab')moveDir(1,0);else if(k==='up')moveDir(0,-1);else if(k==='down')moveDir(0,1);
      else if(k==='hint'){if(q&&q.a&&!lock[q.n]&&!hinted[q.n]){map[q.n]=q.a;hinted[q.n]=1;hints++;msg='Indice : −1 pièce';msgT=1.2;SFX.coin();finish()}}
      else if(k==='check'){wrongC=new Set(Object.keys(map).filter(n=>map[n]!==codes[n-1]).map(Number));chkT=2;msg=wrongC.size?wrongC.size+' code'+(wrongC.size>1?'s':'')+' faux':'Aucune erreur !';msgT=2}};
    const BT=[[W-132,H-28,60,22,'Indice','hint'],[W-68,H-28,60,22,'Vérifier','check']];
    ptrAct=(px,py)=>{if(over||done)return;for(const [x,y,w,h,,k] of BT)if(px>=x&&px<=x+w&&py>=y&&py<=y+h){puzAct(k);return}
      const cx=Math.floor((px-gx)/cs),cy=Math.floor((py-gy)/cs);if(cx>=0&&cy>=0&&cx<GW&&cy<GH&&cells[cy*GW+cx].a)cur=cy*GW+cx};
    step=dt=>{t+=dt;if(msgT>0)msgT-=dt;if(chkT>0){chkT-=dt;if(chkT<=0)wrongC=new Set()}
      c.fillStyle='#0b0d22';c.fillRect(0,0,W,H);
      c.font='bold 13px monospace';c.textAlign='left';c.fillStyle='#e8ecff';c.fillText('MOTS CODÉS',10,17);c.textAlign='right';c.fillStyle='#8f96c8';c.fillText(Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0'),W-10,17);
      const cq=cells[cur];
      for(let r=0;r<GH;r++)for(let cc=0;cc<GW;cc++){const q=cells[r*GW+cc];if(!q.a)continue;const x=gx+cc*cs,y=gy+r*cs,sel=r*GW+cc===cur,same=cq&&cq.a&&q.n===cq.n;
        c.fillStyle=sel?'#ffe066':same?'#cfe0ff':'#f4f6ff';c.fillRect(x,y,cs-1,cs-1);c.fillStyle='#fff';c.fillRect(x,y,cs-1,1);
        c.fillStyle='#4a54b0';c.font='bold '+Math.max(7,Math.floor(cs*.3))+'px monospace';c.textAlign='left';c.fillText(q.n,x+2,y+Math.max(8,Math.floor(cs*.3)));
        const L=map[q.n];if(L){c.fillStyle=wrongC.has(q.n)?'#d02040':(lock[q.n]||hinted[q.n])?'#1f6b4a':'#10143a';c.font='bold '+Math.floor(cs*.55)+'px monospace';c.textAlign='center';c.fillText(L,x+cs/2+(cs>20?2:0),y+cs*.82)}}
      /* légende */
      const lw=15;for(let i=0;i<codes.length;i++){const x=8+(i%14)*lw,y=gy+GH*cs+6+Math.floor(i/14)*27,n=i+1,sel=cq&&cq.n===n;c.fillStyle=sel?'#ffe066':'#232a60';c.fillRect(x,y,lw-1,25);c.fillStyle=sel?'#10143a':'#8f96c8';c.font='bold 8px monospace';c.textAlign='center';c.fillText(n,x+(lw-1)/2,y+9);const L=map[n];if(L){c.fillStyle=wrongC.has(n)?'#ff7a8a':sel?'#10143a':lock[n]||hinted[n]?'#6aff9a':'#fff';c.font='bold 12px monospace';c.fillText(L,x+(lw-1)/2,y+21)}}
      BT.forEach(([x,y,w,h,l])=>{c.fillStyle='#2a3170';c.fillRect(x,y,w,h);c.fillStyle='#5a68b8';c.fillRect(x,y,w,2);c.fillStyle='#e8ecff';c.font='bold 11px monospace';c.textAlign='center';c.fillText(l,x+w/2,y+15)});
      {const pc=Math.floor(BASE*okCnt()/Math.max(1,total))-hints;c.fillStyle='#10143a';c.fillRect(W-132,H-52,124,20);c.fillStyle='#f4bf4f';c.fillRect(W-132,H-52,124,2);c.font='bold 11px monospace';c.textAlign='center';c.fillStyle=pc<0?'#ff7a7a':'#f4bf4f';c.fillText('🪙 '+pc+' pièce'+(Math.abs(pc)>1?'s':''),W-70,H-37)}
      if(msgT>0){c.fillStyle='#ffe066';c.font='bold 11px monospace';c.textAlign='left';c.fillText(msg,10,H-8)}
      c.textAlign='left'};
  }else if(id==='sudoku'){
    const LV=Math.min(2,state.bdLvl||0),GIV=[40,32,26][LV],BASE=[10,15,20][LV],CS=32,X0=36,Y0=22;
    let sol=[],given=[],u=[],nt=[],hintd=[],sel=-1,pencil=false,t=0,hints=0,msg='',msgT=0,chkT=0,bad=new Set(),done=false,total=0;
    run.pay=()=>0;
    const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
    const mask=(bd,i)=>{const r=Math.floor(i/9),cc=i%9,br=r-r%3,bc=cc-cc%3;let m=0;for(let k=0;k<9;k++){m|=1<<bd[r*9+k];m|=1<<bd[k*9+cc];m|=1<<bd[(br+Math.floor(k/3))*9+bc+k%3]}return m};
    const pick=bd=>{let bi=-1,bm=0,bn=10;for(let i=0;i<81;i++)if(!bd[i]){const m=mask(bd,i);let n=0;for(let d=1;d<=9;d++)if(!(m>>d&1))n++;if(n<bn){bn=n;bi=i;bm=m;if(n<2)break}}return [bi,bm,bn]};
    const fill=bd=>{const [bi,bm,bn]=pick(bd);if(bi<0)return true;if(!bn)return false;const ds=[];for(let d=1;d<=9;d++)if(!(bm>>d&1))ds.push(d);shuffle(ds);for(const d of ds){bd[bi]=d;if(fill(bd))return true}bd[bi]=0;return false};
    const count=(bd,lim)=>{let n=0;const rec=()=>{const [bi,bm,bn]=pick(bd);if(bi<0){n++;return n>=lim}if(!bn)return false;for(let d=1;d<=9;d++)if(!(bm>>d&1)){bd[bi]=d;const s=rec();bd[bi]=0;if(s)return true}return false};rec();return n};
    const gen=()=>{const b=Array(81).fill(0);fill(b);sol=b.slice();const p=b.slice();let left=81;for(const i of shuffle([...Array(81).keys()])){if(left<=GIV)break;const v=p[i];p[i]=0;if(count(p.slice(),2)!==1)p[i]=v;else left--}
      given=p.map(v=>v>0);u=p.slice();nt=Array(81).fill(0);hintd=Array(81).fill(false);total=given.filter(g=>!g).length;sel=given.findIndex(g=>!g)};
    gen();
    const peers=(i,j)=>{const r=Math.floor(i/9),cc=i%9,r2=Math.floor(j/9),c2=j%9;return r===r2||cc===c2||(Math.floor(r/3)===Math.floor(r2/3)&&Math.floor(cc/3)===Math.floor(c2/3))};
    const conflict=i=>{const v=u[i];if(!v)return false;for(let j=0;j<81;j++)if(j!==i&&u[j]===v&&peers(i,j))return true;return false};
    const okCnt=()=>{let n=0;for(let i=0;i<81;i++)if(!given[i]&&!hintd[i]&&u[i]===sol[i])n++;return n};
    const finish=()=>{if(u.every((v,i)=>v===sol[i])){done=true;over=true;run.stop();SFX.heart();arcEnd(id,BASE-hints,Math.max(100,1500-Math.floor(t)*2-hints*80+LV*300),'Sudoku résolu en '+Math.floor(t/60)+' min '+Math.floor(t%60)+' s !');return true}return false};
    const setD=d=>{if(sel<0||given[sel]||hintd[sel])return;if(pencil){if(!u[sel])nt[sel]^=1<<d}else{u[sel]=u[sel]===d?0:d;nt[sel]=0;if(u[sel])for(let j=0;j<81;j++)if(peers(sel,j))nt[j]&=~(1<<d);SFX.blip(300+d*40,.04);finish()}};
    puzAct=k=>{if(over||paused||done)return;
      if(k.length===2&&k[0]==='n')setD(+k[1]);
      else if(k==='back'){if(sel>=0&&!given[sel]&&!hintd[sel]){u[sel]=0;nt[sel]=0}}
      else if(k==='notes')pencil=!pencil;
      else if(k==='left'&&sel%9>0)sel--;else if(k==='right'&&sel%9<8)sel++;else if(k==='up'&&sel>=9)sel-=9;else if(k==='down'&&sel<72)sel+=9;
      else if(k==='hint'){if(sel>=0&&!given[sel]&&!hintd[sel]){u[sel]=sol[sel];hintd[sel]=true;nt[sel]=0;hints++;msg='Indice : −1 pièce';msgT=1.2;SFX.coin();finish()}}
      else if(k==='check'){bad=new Set();for(let i=0;i<81;i++)if(u[i]&&u[i]!==sol[i])bad.add(i);chkT=2;msg=bad.size?bad.size+' case'+(bad.size>1?'s':'')+' fausse'+(bad.size>1?'s':''):'Aucune erreur !';msgT=2}};
    const PAD=[];for(let d=1;d<=9;d++)PAD.push([11+(d-1)*34,314,31,20,String(d),'n'+d]);PAD.push([11+9*34,314,31,20,'⌫','back']);
    const BT=[[12,338,66,18,'✎ Notes','notes'],[84,338,66,18,'Indice','hint'],[156,338,66,18,'Vérifier','check']];
    ptrAct=(px,py)=>{if(over||done)return;for(const [x,y,w,h,,k] of PAD.concat(BT))if(px>=x&&px<=x+w&&py>=y&&py<=y+h){puzAct(k);return}
      const cx=Math.floor((px-X0)/CS),cy=Math.floor((py-Y0)/CS);if(cx>=0&&cy>=0&&cx<9&&cy<9)sel=cy*9+cx};
    step=dt=>{t+=dt;if(msgT>0)msgT-=dt;if(chkT>0){chkT-=dt;if(chkT<=0)bad=new Set()}
      c.fillStyle='#0b0d22';c.fillRect(0,0,W,H);
      c.font='bold 13px monospace';c.textAlign='left';c.fillStyle='#e8ecff';c.fillText('SUDOKU · '+['Facile','Moyen','Difficile'][LV],10,15);c.textAlign='right';c.fillStyle='#8f96c8';c.fillText(Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0'),W-10,15);
      const sv=sel>=0?u[sel]:0;
      for(let i=0;i<81;i++){const r=Math.floor(i/9),cc=i%9,x=X0+cc*CS,y=Y0+r*CS;let bg='#f4f6ff';if(sel>=0&&peers(sel,i))bg='#dfe8ff';if(sv&&u[i]===sv)bg='#c3d4ff';if(i===sel)bg='#ffe066';if(bad.has(i))bg='#ffb0b8';
        c.fillStyle=bg;c.fillRect(x,y,CS,CS);
        if(u[i]){c.fillStyle=conflict(i)?'#d02040':given[i]?'#10143a':hintd[i]?'#1f6b4a':'#2a5ad8';c.font=(given[i]?'bold ':'')+'20px monospace';c.textAlign='center';c.fillText(u[i],x+CS/2,y+CS*.72)}
        else if(nt[i]){c.fillStyle='#5a68b8';c.font='8px monospace';c.textAlign='center';for(let d=1;d<=9;d++)if(nt[i]>>d&1)c.fillText(d,x+5+((d-1)%3)*11+1,y+9+Math.floor((d-1)/3)*10)}}
      c.fillStyle='#8f96c8';for(let k=0;k<=9;k++){const w=k%3===0?3:1;c.fillStyle=k%3===0?'#10143a':'#9aa2d0';c.fillRect(X0+k*CS-(w>1?1:0),Y0,w,9*CS+(w>1?1:0));c.fillRect(X0,Y0+k*CS-(w>1?1:0),9*CS+(w>1?1:0),w)}
      PAD.forEach(([x,y,w,h,l,k])=>{const cnt=k[0]==='n'?u.filter(v=>v===+l).length:0;c.fillStyle=cnt>=9?'#1a1f55':'#2a3170';c.fillRect(x,y,w,h);c.fillStyle='#5a68b8';c.fillRect(x,y,w,2);c.fillStyle=cnt>=9?'#4a54a0':'#e8ecff';c.font='bold 13px monospace';c.textAlign='center';c.fillText(l,x+w/2,y+15)});
      BT.forEach(([x,y,w,h,l,k])=>{c.fillStyle=k==='notes'&&pencil?'#ffe066':'#2a3170';c.fillRect(x,y,w,h);c.fillStyle='#5a68b8';c.fillRect(x,y,w,2);c.fillStyle=k==='notes'&&pencil?'#10143a':'#e8ecff';c.font='bold 11px monospace';c.textAlign='center';c.fillText(l,x+w/2,y+13)});
      {const pc=Math.floor(BASE*okCnt()/Math.max(1,total))-hints;c.fillStyle='#10143a';c.fillRect(W-132,338,124,18);c.fillStyle='#f4bf4f';c.fillRect(W-132,338,124,2);c.font='bold 11px monospace';c.textAlign='center';c.fillStyle=pc<0?'#ff7a7a':'#f4bf4f';c.fillText('🪙 '+pc+' pièce'+(Math.abs(pc)>1?'s':''),W-70,351)}
      if(msgT>0){c.fillStyle='rgba(10,12,34,.9)';c.fillRect(70,H/2-14,W-140,26);c.fillStyle='#ffe066';c.font='bold 12px monospace';c.textAlign='center';c.fillText(msg,W/2,H/2+4)}
      c.textAlign='left'};
  }else if(id==='lock'){
    const LV=Math.min(2,state.bdLvl||0),ND=[3,4,5][LV],MAX=[10,10,12][LV],BASE=[9,12,15][LV];
    const digs=[0,1,2,3,4,5,6,7,8,9].sort(()=>Math.random()-.5),code=digs.slice(0,ND);
    let dial=Array.from({length:ND},(_,i)=>i),sd=0,hist=[],mode='play',tm=0,t=0,gain=0,msg='',msgT=0,open=0;
    run.pay=()=>0;
    const DW=44,DX=Math.round((W-ND*DW+6)/2);
    const fb=g=>{let good=0,mis=0;g.forEach((d,i)=>{if(d===code[i])good++;else if(code.includes(d))mis++});return [good,mis]};
    const submit=()=>{if(mode!=='play')return;if(new Set(dial).size<ND){msg='Chiffres tous différents !';msgT=1.4;SFX.miss();return}
      const g=dial.slice(),[good,mis]=fb(g);hist.push({g,good,mis});
      if(good===ND){mode='won';tm=1.6;gain=Math.max(2,BASE-Math.floor((hist.length-1)/2));SFX.heart()}
      else if(hist.length>=MAX){mode='lost';tm=1.8;SFX.death()}else SFX.blip(300+good*120,.07)};
    puzAct=k=>{if(over||paused||mode!=='play')return;
      if(k.length===2&&k[0]==='n'){dial[sd]=+k[1];SFX.blip(400+k[1]*40,.03);if(sd<ND-1)sd++}
      else if(k==='left')sd=Math.max(0,sd-1);else if(k==='right')sd=Math.min(ND-1,sd+1);
      else if(k==='up')dial[sd]=(dial[sd]+1)%10;else if(k==='down')dial[sd]=(dial[sd]+9)%10;
      else if(k==='back'){dial[sd]=0;if(sd>0)sd--}else if(k==='ok')submit()};
    const OKB=[Math.round(W/2-60),122,120,22];
    ptrAct=(px,py)=>{if(mode!=='play')return;for(let i=0;i<ND;i++){const x=DX+i*DW;if(px>=x&&px<=x+38){sd=i;if(py>=50&&py<70){dial[i]=(dial[i]+1)%10;SFX.blip(500,.03)}else if(py>=108&&py<=126){dial[i]=(dial[i]+9)%10;SFX.blip(400,.03)}return}}
      if(px>=OKB[0]&&px<=OKB[0]+OKB[2]&&py>=OKB[1]&&py<=OKB[1]+OKB[3])submit()};
    step=dt=>{t+=dt;if(msgT>0)msgT-=dt;if(mode==='won')open=Math.min(1,open+dt*2.5);
      if(tm>0){tm-=dt;if(tm<=0){over=true;run.stop();if(mode==='won')arcEnd(id,gain,Math.max(100,900-hist.length*60+LV*200),'Cadenas ouvert en '+hist.length+' essai'+(hist.length>1?'s':'')+' !');else arcEnd(id,0,0,'Raté ! Le code était '+code.join(' '))}}
      c.fillStyle='#0b0d22';c.fillRect(0,0,W,H);
      c.font='bold 13px monospace';c.textAlign='left';c.fillStyle='#e8ecff';c.fillText('CADENAS · '+ND+' chiffres',10,17);c.textAlign='right';c.fillStyle='#8f96c8';c.fillText('Essai '+Math.min(MAX,hist.length+(mode==='play'?1:0))+' / '+MAX,W-10,17);
      /* cadenas */
      const cxm=W/2,bw=ND*DW+16;c.strokeStyle='#c4cbe6';c.lineWidth=7;c.beginPath();c.arc(cxm,40-open*8,22,Math.PI,0);c.lineTo(cxm+22,48);c.moveTo(cxm-22,40-open*8);c.lineTo(cxm-22,48);c.stroke();
      c.fillStyle='#8a6a1c';c.fillRect(cxm-bw/2,46,bw,80);c.fillStyle='#d4a62c';c.fillRect(cxm-bw/2,46,bw,76);c.fillStyle='#f4cc5c';c.fillRect(cxm-bw/2,46,bw,6);
      for(let i=0;i<ND;i++){const x=DX+i*DW;c.fillStyle='#10143a';c.fillRect(x-1,69,40,38);c.fillStyle=i===sd&&mode==='play'?'#ffe066':'#f4f6ff';c.fillRect(x,70,38,36);c.fillStyle='rgba(0,0,0,.12)';c.fillRect(x,70,38,6);c.fillRect(x,100,38,6);c.fillStyle='#10143a';c.font='bold 26px monospace';c.textAlign='center';c.fillText(dial[i],x+19,97);
        c.fillStyle='#10143a';c.beginPath();c.moveTo(x+19,54);c.lineTo(x+27,66);c.lineTo(x+11,66);c.fill();c.beginPath();c.moveTo(x+19,122);c.lineTo(x+27,110);c.lineTo(x+11,110);c.fill()}
      c.fillStyle='#4be07a';c.fillRect(OKB[0],OKB[1]+8,OKB[2],OKB[3]);c.fillStyle='#10143a';c.font='bold 12px monospace';c.textAlign='center';c.fillText('Valider (Entrée)',W/2,OKB[1]+23);
      /* historique */
      const rh=Math.min(17,Math.floor(172/MAX)),y0=176;
      c.fillStyle='#8f96c8';c.font='bold 10px monospace';c.textAlign='left';c.fillText('Essais',14,y0-6);c.fillText('● bien placé  ○ mal placé',130,y0-6);
      hist.forEach((h,i)=>{const y=y0+i*rh;c.fillStyle=i%2?'#10143a':'#151a48';c.fillRect(10,y,W-20,rh-1);c.fillStyle='#e8ecff';c.font='bold 12px monospace';c.textAlign='left';c.fillText((i+1)+'.',14,y+rh-5);h.g.forEach((d,k)=>{c.fillStyle=d===code[k]?'#6aff9a':code.includes(d)?'#ffd23f':'#8f96c8';c.fillText(d,40+k*16,y+rh-5)});
        let px=40+ND*16+16;for(let k=0;k<h.good;k++){c.fillStyle='#4be07a';c.beginPath();c.arc(px,y+rh/2-.5,4,0,6.283);c.fill();px+=11}for(let k=0;k<h.mis;k++){c.strokeStyle='#ffd23f';c.lineWidth=2;c.beginPath();c.arc(px,y+rh/2-.5,3.5,0,6.283);c.stroke();px+=11}
        c.fillStyle='#8f96c8';c.font='10px monospace';c.textAlign='right';c.fillText(h.good+h.mis===0?'aucun chiffre juste':h.good+' bien placé'+(h.good>1?'s':'')+(h.mis?' · '+h.mis+' mal placé'+(h.mis>1?'s':''):''),W-14,y+rh-5)});
      if(msgT>0){c.textAlign='center';c.fillStyle='#ffe066';c.font='bold 12px monospace';c.fillText(msg,W/2,H-8)}
      c.textAlign='left'};
  }else if(id==='slide'){
    const LV=Math.min(2,state.bdLvl||0),N=[3,4,5][LV],BASE=[10,15,20][LV],NN=N*N;
    let b=Array.from({length:NN},(_,i)=>(i+1)%NN),blank=NN-1,moves=0,t=0,tm=0,mode='play',msg='',msgT=0;
    run.pay=()=>0;
    const solved=()=>b.every((v,i)=>v===(i+1)%NN);
    do{let prev=-1;for(let k=0;k<NN*40;k++){const r=(blank/N)|0,cc=blank%N,nb=[];if(r>0)nb.push(blank-N);if(r<N-1)nb.push(blank+N);if(cc>0)nb.push(blank-1);if(cc<N-1)nb.push(blank+1);const f=nb.filter(x=>x!==prev),m=f[Math.floor(Math.random()*f.length)];b[blank]=b[m];b[m]=0;prev=blank;blank=m}}while(solved());
    const S=Math.floor(284/N),X0=Math.round((W-N*S)/2),Y0=42;
    const ap={};for(let i=0;i<NN;i++)if(b[i])ap[b[i]]={x:i%N,y:(i/N)|0};
    const slide=(r,cc)=>{if(mode!=='play')return;const br=(blank/N)|0,bc=blank%N;if(r<0||r>=N||cc<0||cc>=N)return;
      if(r===br&&cc!==bc){const d=Math.sign(cc-bc);for(let x=bc;x!==cc;x+=d)b[br*N+x]=b[br*N+x+d];b[r*N+cc]=0;blank=r*N+cc;moves++;SFX.blip(300+moves%8*20,.04)}
      else if(cc===bc&&r!==br){const d=Math.sign(r-br);for(let y=br;y!==r;y+=d)b[y*N+bc]=b[(y+d)*N+bc];b[r*N+cc]=0;blank=r*N+cc;moves++;SFX.blip(300+moves%8*20,.04)}
      else return;
      if(solved()){mode='won';tm=1.5;SFX.heart()}};
    puzAct=k=>{if(over||paused)return;const br=(blank/N)|0,bc=blank%N;if(k==='left')slide(br,bc+1);else if(k==='right')slide(br,bc-1);else if(k==='up')slide(br+1,bc);else if(k==='down')slide(br-1,bc)};
    ptrAct=(px,py)=>{const cc=Math.floor((px-X0)/S),r=Math.floor((py-Y0)/S);if(cc<0||r<0||cc>=N||r>=N)return;slide(r,cc)};
    step=dt=>{t+=dt;if(mode==='play'&&msgT>0)msgT-=dt;
      if(tm>0){tm-=dt;if(tm<=0){over=true;run.stop();arcEnd(id,BASE,Math.max(100,3000-moves*10-Math.floor(t)*5),'Taquin résolu en '+moves+' coups !');return}}
      for(const v in ap){const i=b.indexOf(+v),tx=i%N,ty=(i/N)|0,o=ap[v],k=Math.min(1,dt*16);o.x+=(tx-o.x)*k;o.y+=(ty-o.y)*k}
      c.fillStyle='#0b0d22';c.fillRect(0,0,W,H);
      c.font='bold 13px monospace';c.textAlign='left';c.fillStyle='#e8ecff';c.fillText('TAQUIN · '+N+'×'+N,10,17);c.textAlign='right';c.fillStyle='#8f96c8';c.fillText('Coups '+moves+' · '+Math.floor(t)+' s',W-10,17);
      c.fillStyle='#10143a';c.fillRect(X0-6,Y0-6,N*S+12,N*S+12);c.fillStyle='#1a1f55';c.fillRect(X0-3,Y0-3,N*S+6,N*S+6);
      for(let i=0;i<NN;i++){c.fillStyle='#0f1342';c.fillRect(X0+(i%N)*S+2,Y0+((i/N)|0)*S+2,S-4,S-4)}
      for(const v in ap){const o=ap[v],n=+v,x=X0+o.x*S,y=Y0+o.y*S,ok=b[n-1]===n,h=(n-1)*300/NN+190;
        c.fillStyle='hsl('+h+',45%,22%)';c.fillRect(x+2,y+3,S-4,S-4);c.fillStyle='hsl('+h+',62%,'+(ok?'58%':'46%')+')';c.fillRect(x+2,y+2,S-4,S-5);c.fillStyle='rgba(255,255,255,.22)';c.fillRect(x+2,y+2,S-4,3);
        if(ok){c.strokeStyle='#6aff9a';c.lineWidth=2;c.strokeRect(x+3,y+3,S-6,S-7)}
        c.fillStyle='#fff';c.font='bold '+Math.floor(S*.45)+'px monospace';c.textAlign='center';c.fillText(n,x+S/2,y+S/2+S*.16)}
      c.textAlign='center';c.fillStyle='#8f96c8';c.font='11px monospace';c.fillText('Clique une tuile ou utilise les flèches',W/2,H-8);c.textAlign='left'};
  }else if(id==='lights'){
    const LV=Math.min(2,state.bdLvl||0),N=[4,5,6][LV],BASE=[10,15,20][LV],NN=N*N,K=[5,8,12][LV];
    let g=Array(NN).fill(0),init=[],par=0,cur=0,moves=0,t=0,tm=0,mode='play',glow=Array(NN).fill(0);
    run.pay=()=>0;
    const press=(i,arr)=>{const r=(i/N)|0,cc=i%N;arr[i]^=1;if(r>0)arr[i-N]^=1;if(r<N-1)arr[i+N]^=1;if(cc>0)arr[i-1]^=1;if(cc<N-1)arr[i+1]^=1};
    do{g=Array(NN).fill(0);const sel=new Set();for(let k=0;k<K;k++){const i=Math.floor(Math.random()*NN);press(i,g);if(sel.has(i))sel.delete(i);else sel.add(i)}par=sel.size}while(!g.some(x=>x)||par===0);
    init=g.slice();
    const S=Math.floor(280/N),X0=Math.round((W-N*S)/2),Y0=48;
    const act=i=>{if(mode!=='play')return;press(i,g);moves++;SFX.blip(g[i]?520:340,.05);if(!g.some(x=>x)){mode='won';tm=1.5;SFX.heart()}};
    puzAct=k=>{if(over||paused)return;if(k==='left')cur=cur%N?cur-1:cur;else if(k==='right')cur=cur%N<N-1?cur+1:cur;else if(k==='up')cur=cur>=N?cur-N:cur;else if(k==='down')cur=cur<NN-N?cur+N:cur;else if(k==='press')act(cur);else if(k==='reset'&&mode==='play'){g=init.slice();moves=0;SFX.blip(250,.06)}};
    ptrAct=(px,py)=>{const cc=Math.floor((px-X0)/S),r=Math.floor((py-Y0)/S);if(cc<0||r<0||cc>=N||r>=N)return;cur=r*N+cc;act(cur)};
    step=dt=>{t+=dt;
      if(tm>0){tm-=dt;if(tm<=0){over=true;run.stop();arcEnd(id,BASE,Math.max(100,2500-Math.max(0,moves-par)*60-Math.floor(t)*4),'Toutes les lumières sont éteintes en '+moves+' coups !');return}}
      c.fillStyle='#0b0d22';c.fillRect(0,0,W,H);
      const lit=g.reduce((a,x)=>a+x,0);
      c.font='bold 13px monospace';c.textAlign='left';c.fillStyle='#e8ecff';c.fillText('LUMIÈRES ÉTEINTES · '+N+'×'+N,10,17);c.textAlign='right';c.fillStyle='#8f96c8';c.fillText('Coups '+moves,W-10,17);
      c.textAlign='left';c.font='11px monospace';c.fillStyle='#ffd23f';c.fillText('Allumées : '+lit,10,36);c.textAlign='right';c.fillStyle='#8f96c8';c.fillText('Possible en '+par+' coups ou moins',W-10,36);
      c.fillStyle='#10143a';c.fillRect(X0-6,Y0-6,N*S+12,N*S+12);
      for(let i=0;i<NN;i++){glow[i]+=((g[i]?1:0)-glow[i])*Math.min(1,dt*14);const x=X0+(i%N)*S,y=Y0+((i/N)|0)*S,m=glow[i],cx=x+S/2,cy=y+S/2;
        c.fillStyle='#151a48';c.fillRect(x+2,y+2,S-4,S-4);c.fillStyle='#1d2260';c.fillRect(x+2,y+2,S-4,3);
        if(m>.02){const gr=c.createRadialGradient(cx,cy,2,cx,cy,S*.7);gr.addColorStop(0,'rgba(255,220,90,'+(.55*m)+')');gr.addColorStop(1,'rgba(255,220,90,0)');c.fillStyle=gr;c.fillRect(x-S*.2,y-S*.2,S*1.4,S*1.4)}
        const R=S*.3;c.fillStyle=m>.5?'#ffe066':'#2a3170';c.beginPath();c.arc(cx,cy,R,0,6.283);c.fill();c.fillStyle=m>.5?'#fff6c0':'#363d86';c.beginPath();c.arc(cx-R*.3,cy-R*.3,R*.4,0,6.283);c.fill();
        c.fillStyle=m>.5?'#c8942a':'#1a1f55';c.fillRect(cx-R*.45,cy+R*.85,R*.9,R*.3);
        if(i===cur&&mode==='play'){c.strokeStyle='#4be0c8';c.lineWidth=2;c.strokeRect(x+3,y+3,S-6,S-6)}}
      c.textAlign='center';c.fillStyle='#8f96c8';c.font='11px monospace';c.fillText('Espace : change la case · R : recommencer',W/2,H-8);c.textAlign='left'};
  }else if(id==='cats'){
    const LVN=Math.max(1,state.catsLvl||1),TY=catsT(LVN),N=CATS_T[TY][1],NN=N*N,BASE=CATS_T[TY][2];
    run.pay=()=>0;
    const TH=CATS_TH[Math.min(CATS_TH.length-1,state.ctTh||0)],PAL=TH.pal;
    const shuf=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
    const nbr=i=>{const r=(i/N)|0,cl=i%N,o=[];if(r>0)o.push(i-N);if(r<N-1)o.push(i+N);if(cl>0)o.push(i-1);if(cl<N-1)o.push(i+1);return o};
    const countSol=(reg,cap)=>{let n=0,uc=0,ur=0;const col=Array(N).fill(-1);
      const rec=r=>{if(n>=cap)return;if(r===N){n++;return}
        for(let cl=0;cl<N;cl++){if(uc>>cl&1)continue;if(r>0&&Math.abs(col[r-1]-cl)<2)continue;const g=reg[r*N+cl];if(ur>>g&1)continue;uc|=1<<cl;ur|=1<<g;col[r]=cl;rec(r+1);uc&=~(1<<cl);ur&=~(1<<g)}};
      rec(0);return n};
    const linked=(reg,g,skip)=>{let s=-1,tot=0;for(let i=0;i<NN;i++)if(reg[i]===g&&i!==skip){tot++;if(s<0)s=i}if(s<0)return false;
      const seen=new Set([s]),q=[s];while(q.length){const x=q.pop();for(const y of nbr(x))if(y!==skip&&reg[y]===g&&!seen.has(y)){seen.add(y);q.push(y)}}return seen.size===tot};
    const gen=()=>{const t0=Date.now();let last=null;
      while(Date.now()-t0<2500){
        const col=Array(N).fill(-1),used=Array(N).fill(0);
        const put=r=>{if(r===N)return true;for(const cl of shuf([...Array(N).keys()])){if(used[cl])continue;if(r>0&&Math.abs(col[r-1]-cl)<2)continue;col[r]=cl;used[cl]=1;if(put(r+1))return true;used[cl]=0;col[r]=-1}return false};
        put(0);
        const reg=Array(NN).fill(-1),seed=new Set();col.forEach((cl,r)=>{reg[r*N+cl]=r;seed.add(r*N+cl)});
        let left=NN-N;
        while(left>0){const fr=[];for(let i=0;i<NN;i++){if(reg[i]<0)continue;for(const j of nbr(i))if(reg[j]<0)fr.push([j,reg[i]])}
          const f=fr[Math.floor(Math.random()*fr.length)];reg[f[0]]=f[1];left--}
        let cur=countSol(reg,12);
        for(let it=0;it<1500&&cur>1;it++){
          const i=Math.floor(Math.random()*NN);if(seed.has(i))continue;
          const opts=nbr(i).filter(j=>reg[j]!==reg[i]);if(!opts.length)continue;
          const g0=reg[i],g1=reg[opts[Math.floor(Math.random()*opts.length)]];
          if(!linked(reg,g0,i))continue;
          reg[i]=g1;const n=countSol(reg,12);if(n<=cur)cur=n;else reg[i]=g0}
        const ids=shuf([...Array(N).keys()]);last={reg:reg.map(g=>ids[g]),sol:col,uniq:cur===1};
        if(cur===1)return last}
      return last};
    const PZ=gen(),reg=PZ.reg,sol=PZ.sol,UNIQ=PZ.uniq;
    const mk=Array(NN).fill(0),pop=Array(NN).fill(1);
    let cur=0,t=0,tm=0,mode='play',tap=0,lives=3,flash=-1,flT=0;
    const S=Math.floor(284/N),X0=Math.round((W-N*S)/2),Y0=46;
    const conf=()=>{const bad=new Set(),cats=[];for(let i=0;i<NN;i++)if(mk[i]===2)cats.push(i);
      for(let a=0;a<cats.length;a++)for(let b=a+1;b<cats.length;b++){const i=cats[a],j=cats[b],r1=(i/N)|0,c1=i%N,r2=(j/N)|0,c2=j%N;
        if(r1===r2||c1===c2||reg[i]===reg[j]||(Math.abs(r1-r2)<=1&&Math.abs(c1-c2)<=1)){bad.add(i);bad.add(j)}}
      return {bad,n:cats.length}};
    const after=()=>{const q=conf();if(q.n===N&&!q.bad.size){mode='won';tm=1.8;SFX.heart()}};
    const setMk=(i,v)=>{if(mode!=='play')return;
      if(v===2){const r=(i/N)|0;let wrong;if(UNIQ)wrong=sol[r]!==i%N;else{mk[i]=2;wrong=conf().bad.has(i);mk[i]=0}
        if(wrong){lives--;flash=i;flT=.7;SFX.miss();mk[i]=0;if(lives<=0){mode='lost';tm=1.5}return}}
      mk[i]=v;if(v===2){pop[i]=0;SFX.blip(660,.06)}else SFX.blip(v===1?300:220,.04);after()};
    puzAct=k=>{if(over||paused||mode!=='play')return;
      if(k==='left')cur=cur%N?cur-1:cur;else if(k==='right')cur=cur%N<N-1?cur+1:cur;else if(k==='up')cur=cur>=N?cur-N:cur;else if(k==='down')cur=cur<NN-N?cur+N:cur;
      else if(k==='press')setMk(cur,(mk[cur]+1)%3);else if(k==='cat')setMk(cur,mk[cur]===2?0:2);else if(k==='cross')setMk(cur,mk[cur]===1?0:1);else if(k==='clear')setMk(cur,0);
      else if(k==='mode')tap^=1;else if(k==='reset'){mk.fill(0);SFX.blip(200,.05)}};
    let drag=-1;const cellAt=(px,py)=>{const cc=Math.floor((px-X0)/S),r=Math.floor((py-Y0)/S);return cc<0||r<0||cc>=N||r>=N?-1:r*N+cc};
    ptrAct=(px,py,btn)=>{if(mode!=='play')return;
      if(py>=338&&py<=356){if(px>=8&&px<=128){tap^=1;SFX.blip(500,.04);return}if(px>=W-132&&px<=W-8){puzAct('reset');return}}
      const i=cellAt(px,py);if(i<0)return;cur=i;drag=-1;
      if(btn===2||tap===1){drag=1;if(mk[i]!==0)setMk(i,0)}else if(mk[i]===0){drag=2;setMk(i,1)}else if(mk[i]===1)setMk(i,2)};
    ptrMove=(px,py)=>{if(drag<0||mode!=='play')return;const i=cellAt(px,py);if(i<0||i===cur)return;cur=i;if(drag===1&&mk[i]===1)setMk(i,0);else if(drag===2&&mk[i]===0)setMk(i,1)};
    ptrUp=()=>{drag=-1};
    const cat=(cx,cy,r,bad,sleep)=>{
      if(bad){c.fillStyle='rgba(255,60,80,.6)';c.beginPath();c.arc(cx,cy,r*1.3,0,6.283);c.fill()}
      c.fillStyle=TH.body;
      c.beginPath();c.moveTo(cx-r*.95,cy-r*.1);c.lineTo(cx-r*.8,cy-r*1.1);c.lineTo(cx-r*.15,cy-r*.65);c.closePath();c.fill();
      c.beginPath();c.moveTo(cx+r*.95,cy-r*.1);c.lineTo(cx+r*.8,cy-r*1.1);c.lineTo(cx+r*.15,cy-r*.65);c.closePath();c.fill();
      c.fillStyle=TH.ear;
      c.beginPath();c.moveTo(cx-r*.78,cy-r*.3);c.lineTo(cx-r*.72,cy-r*.85);c.lineTo(cx-r*.34,cy-r*.58);c.closePath();c.fill();
      c.beginPath();c.moveTo(cx+r*.78,cy-r*.3);c.lineTo(cx+r*.72,cy-r*.85);c.lineTo(cx+r*.34,cy-r*.58);c.closePath();c.fill();
      c.fillStyle=TH.body;c.beginPath();c.ellipse(cx,cy+r*.12,r,r*.82,0,0,6.283);c.fill();
      c.fillStyle=TH.hi;c.beginPath();c.ellipse(cx-r*.28,cy-r*.2,r*.42,r*.22,-.4,0,6.283);c.fill();
      if(sleep){c.strokeStyle=TH.eye2;c.lineWidth=Math.max(1.5,r*.12);c.lineCap='round';
        for(const sx of[-1,1]){c.beginPath();c.arc(cx+sx*r*.4,cy+r*.02,r*.2,Math.PI*.1,Math.PI*.9);c.stroke()}c.lineCap='butt'}
      else{const er=bad?r*.27:r*.21;for(const sx of[-1,1]){c.fillStyle=bad?'#fff':TH.eye;c.beginPath();c.arc(cx+sx*r*.4,cy,er,0,6.283);c.fill();
        c.fillStyle='#1a1530';c.beginPath();c.ellipse(cx+sx*r*.4,cy,er*(bad?.4:.3),er*.85,0,0,6.283);c.fill()}}
      c.fillStyle=TH.nose;c.beginPath();c.moveTo(cx-r*.13,cy+r*.34);c.lineTo(cx+r*.13,cy+r*.34);c.lineTo(cx,cy+r*.48);c.closePath();c.fill();
      if(TH.acc==='stripe'){c.strokeStyle='rgba(90,40,10,.55)';c.lineWidth=Math.max(1,r*.09);c.beginPath();for(const dx of[-.22,0,.22]){c.moveTo(cx+dx*r,cy-r*.72);c.lineTo(cx+dx*r*1.1,cy-r*.4)}c.stroke()}
      else if(TH.acc==='star'){c.fillStyle='#ffe066';c.beginPath();for(let k=0;k<8;k++){const a=k*Math.PI/4-Math.PI/2,rr=k%2?r*.08:r*.2;c[k?'lineTo':'moveTo'](cx+Math.cos(a)*rr,cy-r*.52+Math.sin(a)*rr)}c.closePath();c.fill()}
      else if(TH.acc==='scarf'){c.fillStyle='#e0455a';c.beginPath();c.ellipse(cx,cy+r*.78,r*.78,r*.2,0,0,6.283);c.fill();c.fillRect(cx+r*.35,cy+r*.8,r*.22,r*.38)}
      else if(TH.acc==='bow'){c.fillStyle='#ff4a8a';c.beginPath();c.moveTo(cx-r*.7,cy-r*.78);c.lineTo(cx-r*1.05,cy-r*.98);c.lineTo(cx-r*1.05,cy-r*.58);c.closePath();c.moveTo(cx-r*.7,cy-r*.78);c.lineTo(cx-r*.35,cy-r*.98);c.lineTo(cx-r*.35,cy-r*.58);c.closePath();c.fill();c.fillStyle='#fff';c.beginPath();c.arc(cx-r*.7,cy-r*.78,r*.1,0,6.283);c.fill()}
      c.strokeStyle='rgba(255,255,255,.65)';c.lineWidth=1;c.beginPath();
      for(const sx of[-1,1]){c.moveTo(cx+sx*r*.5,cy+r*.4);c.lineTo(cx+sx*r*1.25,cy+r*.28);c.moveTo(cx+sx*r*.5,cy+r*.52);c.lineTo(cx+sx*r*1.2,cy+r*.62)}c.stroke()};
    step=dt=>{t+=dt;if(flT>0)flT-=dt;
      if(tm>0){tm-=dt;if(tm<=0){over=true;run.stop();
        if(mode==='lost')arcEnd(id,0,0,'Plus de vies ! Tu restes au niveau '+LVN+'.');
        else{state.catsLvl=LVN+1;save(true);arcEnd(id,BASE,LVN,'Niveau '+LVN+' réussi !')}return}}
      for(let i=0;i<NN;i++)pop[i]+=(1-pop[i])*Math.min(1,dt*12);
      c.fillStyle=TH.bg;c.fillRect(0,0,W,H);
      const q=conf(),won=mode==='won';
      c.font='bold 13px monospace';c.textAlign='left';c.fillStyle='#e8ecff';c.fillText('NIVEAU '+LVN+' · '+CATS_T[TY][0].toUpperCase()+' · '+N+'×'+N,10,17);c.textAlign='right';c.fillStyle='#8f96c8';c.fillText(Math.floor(t)+' s',W-10,17);
      c.textAlign='left';c.font='11px monospace';c.fillStyle='#ffb36b';c.fillText('Chats : '+q.n+' / '+N,10,36);c.textAlign='right';for(let h=0;h<3;h++){c.fillStyle=h<lives?'#ff5a78':'#3a3f70';c.fillText('♥',W-10-h*16,36)}
      c.fillStyle=TH.fr;c.fillRect(X0-4,Y0-4,N*S+8,N*S+8);
      for(let i=0;i<NN;i++){const x=X0+(i%N)*S,y=Y0+((i/N)|0)*S;c.fillStyle=PAL[reg[i]];c.fillRect(x,y,S,S);
        c.strokeStyle='rgba(20,16,50,.25)';c.lineWidth=1;c.strokeRect(x+.5,y+.5,S-1,S-1)}
      c.fillStyle=TH.fr;
      for(let i=0;i<NN;i++){const cl=i%N,r=(i/N)|0,x=X0+cl*S,y=Y0+r*S;
        if(cl===N-1||reg[i+1]!==reg[i])c.fillRect(x+S-1.5,y-1.5,3,S+3);
        if(r===N-1||reg[i+N]!==reg[i])c.fillRect(x-1.5,y+S-1.5,S+3,3);
        if(cl===0)c.fillRect(x-1.5,y-1.5,3,S+3);if(r===0)c.fillRect(x-1.5,y-1.5,S+3,3)}
      for(let i=0;i<NN;i++){const x=X0+(i%N)*S,y=Y0+((i/N)|0)*S,cx=x+S/2,cy=y+S/2;
        if(i===flash&&flT>0){c.fillStyle='rgba(255,50,70,'+(.65*flT/.7)+')';c.fillRect(x+1,y+1,S-2,S-2);c.strokeStyle='#fff';c.lineWidth=3;c.lineCap='round';const d=S*.22;c.beginPath();c.moveTo(cx-d,cy-d);c.lineTo(cx+d,cy+d);c.moveTo(cx+d,cy-d);c.lineTo(cx-d,cy+d);c.stroke();c.lineCap='butt'}
                if(mk[i]===1){c.strokeStyle=TH.x;c.lineWidth=2;c.lineCap='round';const d=S*.24;c.beginPath();c.moveTo(cx-d,cy-d);c.lineTo(cx+d,cy+d);c.moveTo(cx+d,cy-d);c.lineTo(cx-d,cy+d);c.stroke();c.lineCap='butt'}
        else if(mk[i]===2){const p=pop[i],sc=p<1?(1+.35*Math.sin(Math.min(1,p)*3.14))*Math.min(1,p*1.6+.2):1;cat(cx,cy+S*.03,S*.34*sc,q.bad.has(i),won);
          if(won){c.fillStyle=TH.z;c.font='bold '+Math.round(S*.3)+'px monospace';c.textAlign='center';c.fillText('z',cx+S*.32,cy-S*.3-Math.abs(Math.sin(t*2+i))*3);c.font='11px monospace'}}
        if(i===cur&&mode==='play'){c.strokeStyle='#14d0b0';c.lineWidth=2.5;c.strokeRect(x+2,y+2,S-4,S-4)}}
      c.textAlign='center';c.font='bold 11px monospace';
      c.fillStyle='#10143a';c.fillRect(8,338,120,18);c.fillStyle='#f4bf4f';c.fillRect(8,338,120,2);c.fillText(tap?'Tape : effacer':'Tape : poser',68,351);
      c.fillStyle='#10143a';c.fillRect(W-132,338,124,18);c.fillStyle='#9ad4ff';c.fillRect(W-132,338,124,2);c.fillText('Tout effacer (R)',W-70,351);
      c.textAlign='left'};
  }else if(id==='link'){
    const LVN=Math.max(1,state.linkLvl||1),TY=catsT(LVN),N=LK_T[TY][1],NN=N*N,K=LK_T[TY][2],BASE=LK_T[TY][3];
    run.pay=()=>0;
    const COL=['#ff5a5a','#4a8dff','#ffd24a','#4be07a','#ff8ad8','#ff9f4a','#5ee7ff','#b58cff','#c8ff5a','#d2a679'];
    const shuf=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
    const nb=i=>{const r=(i/N)|0,cl=i%N,o=[];if(r>0)o.push(i-N);if(r<N-1)o.push(i+N);if(cl>0)o.push(i-1);if(cl<N-1)o.push(i+1);return o};
    const gen=()=>{let p=[];for(let r=0;r<N;r++)for(let k=0;k<N;k++)p.push(r*N+(r%2?N-1-k:k));
      for(let it=0;it<NN*40;it++){const L=p.length,front=Math.random()<.5,e=front?p[0]:p[L-1],o=nb(e),n=o[Math.floor(Math.random()*o.length)],idx=p.indexOf(n);
        if(front){if(idx>1)p=p.slice(0,idx).reverse().concat(p.slice(idx))}else if(idx<L-2)p=p.slice(0,idx+1).concat(p.slice(idx+1).reverse())}
      if(Math.random()<.5)p.reverse();
      const len=Array(K).fill(3);for(let r=NN-3*K;r>0;r--)len[Math.floor(Math.random()*K)]++;
      const cols=shuf([...Array(COL.length).keys()]).slice(0,K),dots=Array(NN).fill(-1),ends=[],segs=[];let s=0;
      for(let k=0;k<K;k++){const a=p[s],b=p[s+len[k]-1];dots[a]=cols[k];dots[b]=cols[k];ends[cols[k]]=[a,b];segs.push(p.slice(s,s+len[k]));s+=len[k]}
      return {dots,ends,cols,segs}};
    const PZ=gen(),dots=PZ.dots,ends=PZ.ends,cols=PZ.cols;
    const own=Array(NN).fill(-1),paths={};cols.forEach(k=>paths[k]=[]);
    let act=-1,cur=0,kb=0,t=0,tm=0,mode='play',pulse=0;
    const S=Math.floor(284/N),X0=Math.round((W-N*S)/2),Y0=46;
    if(window.__KT)window.__KT={segs:PZ.segs,N,S,X0,Y0};
    const done=k=>{const q=paths[k];return q.length>1&&q[q.length-1]!==q[0]&&dots[q[q.length-1]]===k};
    const nDone=()=>cols.filter(done).length,nFill=()=>own.filter(v=>v>=0).length;
    const clearPath=k=>{paths[k].forEach(i=>{own[i]=-1});paths[k]=[]};
    const trunc=(k,len)=>{const q=paths[k];for(let j=len;j<q.length;j++)own[q[j]]=-1;paths[k]=q.slice(0,len)};
    const begin=i=>{let k=dots[i];if(k>=0){clearPath(k);paths[k]=[i];own[i]=k;act=k;SFX.blip(520,.05);return}
      k=own[i];if(k>=0){trunc(k,paths[k].indexOf(i)+1);act=k;SFX.blip(420,.04)}};
    const check=()=>{if(nDone()===K&&nFill()===NN&&mode==='play'){mode='won';tm=1.8;act=-1;SFX.heart()}};
    const ext=n=>{if(act<0)return;const q=paths[act],h=q[q.length-1];if(!nb(h).includes(n))return;
      if(q.length>1&&n===q[q.length-2]){own[h]=-1;q.pop();return}
      if(done(act))return;
      if(own[n]===act){trunc(act,q.indexOf(n)+1);return}
      const d=dots[n];if(d>=0&&d!==act)return;
      if(d===act&&n===q[0])return;
      if(own[n]>=0&&own[n]!==act){const o=own[n],idx=paths[o].indexOf(n);if(idx<=0)return;trunc(o,idx)}
      q.push(n);own[n]=act;SFX.blip(380+q.length*14,.03);if(done(act)){SFX.blip(880,.08);act=-1}check()};
    const stepTo=j=>{if(act<0||mode!=='play')return;let guard=0;while(guard++<30){const q=paths[act],h=q[q.length-1];if(h===j)return;
        const hr=(h/N)|0,hc=h%N,jr=(j/N)|0,jc=j%N;let n;
        if(Math.abs(jr-hr)>=Math.abs(jc-hc))n=h+(jr>hr?N:-N);else n=h+(jc>hc?1:-1);
        const before=q.length,lastH=h;ext(n);if(act<0)return;const q2=paths[act];if(q2[q2.length-1]===lastH&&q2.length===before)return}};
    const cellAt=(px,py)=>{const cc=Math.floor((px-X0)/S),r=Math.floor((py-Y0)/S);return cc<0||r<0||cc>=N||r>=N?-1:r*N+cc};
    puzAct=k=>{if(over||paused||mode!=='play')return;
      if(k==='reset'){cols.forEach(clearPath);act=-1;SFX.blip(200,.05);return}
      if(k==='press'){kb=1;if(act>=0){act=-1}else begin(cur);return}
      if(k==='clear'){const o=dots[cur]>=0?dots[cur]:own[cur];if(o>=0){clearPath(o);if(act===o)act=-1}return}
      let n=cur;if(k==='left'&&cur%N)n=cur-1;else if(k==='right'&&cur%N<N-1)n=cur+1;else if(k==='up'&&cur>=N)n=cur-N;else if(k==='down'&&cur<NN-N)n=cur+N;
      kb=1;if(n!==cur){cur=n;if(act>=0)ext(n)}};
    ptrAct=(px,py,btn)=>{if(mode!=='play')return;
      if(py>=338&&py<=356&&px>=W-132&&px<=W-8){puzAct('reset');return}
      const i=cellAt(px,py);if(i<0)return;cur=i;kb=0;
      if(btn===2){const o=dots[i]>=0?dots[i]:own[i];if(o>=0){clearPath(o);SFX.blip(240,.05)}return}
      begin(i)};
    ptrMove=(px,py)=>{if(act<0||mode!=='play')return;const i=cellAt(px,py);if(i<0||i===cur)return;cur=i;stepTo(i)};
    ptrUp=()=>{if(!kb)act=-1};
    step=dt=>{t+=dt;pulse+=dt;
      if(tm>0){tm-=dt;if(tm<=0){over=true;run.stop();state.linkLvl=LVN+1;save(true);arcEnd(id,BASE,LVN,'Niveau '+LVN+' réussi !');return}}
      c.fillStyle='#0b0d22';c.fillRect(0,0,W,H);
      const won=mode==='won',nd=nDone(),nf=nFill();
      c.font='bold 13px monospace';c.textAlign='left';c.fillStyle='#e8ecff';c.fillText('NIVEAU '+LVN+' · '+LK_T[TY][0].toUpperCase()+' · '+N+'×'+N,10,17);c.textAlign='right';c.fillStyle='#8f96c8';c.fillText(Math.floor(t)+' s',W-10,17);
      c.textAlign='left';c.font='11px monospace';c.fillStyle='#9ad4ff';c.fillText('Reliés : '+nd+' / '+K,10,36);c.textAlign='right';c.fillStyle=nf===NN?'#4be07a':'#8f96c8';c.fillText('Remplies : '+Math.round(100*nf/NN)+' %',W-10,36);
      c.fillStyle='#14102e';c.fillRect(X0-4,Y0-4,N*S+8,N*S+8);
      for(let i=0;i<NN;i++){const x=X0+(i%N)*S,y=Y0+((i/N)|0)*S;c.fillStyle=((i%N)+((i/N)|0))%2?'#12153a':'#161a44';c.fillRect(x,y,S,S);
        if(own[i]>=0){c.fillStyle=COL[own[i]];c.globalAlpha=.2;c.fillRect(x,y,S,S);c.globalAlpha=1}}
      c.strokeStyle='rgba(120,130,200,.22)';c.lineWidth=1;for(let k=0;k<=N;k++){c.beginPath();c.moveTo(X0+k*S+.5,Y0);c.lineTo(X0+k*S+.5,Y0+N*S);c.moveTo(X0,Y0+k*S+.5);c.lineTo(X0+N*S,Y0+k*S+.5);c.stroke()}
      c.lineCap='round';c.lineJoin='round';
      cols.forEach(k=>{const q=paths[k];if(q.length<2)return;c.strokeStyle=COL[k];c.lineWidth=S*.4;if(done(k)||won){c.shadowColor=COL[k];c.shadowBlur=won?10+6*Math.sin(t*6):6}c.beginPath();q.forEach((i,j)=>{const x=X0+(i%N)*S+S/2,y=Y0+((i/N)|0)*S+S/2;j?c.lineTo(x,y):c.moveTo(x,y)});c.stroke();c.shadowBlur=0});
      c.lineCap='butt';
      cols.forEach(k=>ends[k].forEach(i=>{const x=X0+(i%N)*S+S/2,y=Y0+((i/N)|0)*S+S/2,r=S*(act===k?.4:.33)*(won?1+.08*Math.sin(t*8+i):1);
        c.fillStyle=COL[k];c.beginPath();c.arc(x,y,r,0,6.283);c.fill();c.fillStyle='rgba(255,255,255,.35)';c.beginPath();c.arc(x-r*.28,y-r*.3,r*.3,0,6.283);c.fill();
        if(done(k)){c.strokeStyle='#fff';c.lineWidth=2;c.beginPath();c.arc(x,y,r+2,0,6.283);c.stroke()}}));
      if(act>=0){const q=paths[act],h=q[q.length-1],x=X0+(h%N)*S+S/2,y=Y0+((h/N)|0)*S+S/2;c.strokeStyle='#fff';c.globalAlpha=.6+.3*Math.sin(pulse*9);c.lineWidth=2;c.beginPath();c.arc(x,y,S*.28,0,6.283);c.stroke();c.globalAlpha=1}
      if(kb&&mode==='play'){const x=X0+(cur%N)*S,y=Y0+((cur/N)|0)*S;c.strokeStyle='#14d0b0';c.lineWidth=2.5;c.strokeRect(x+2,y+2,S-4,S-4)}
      c.textAlign='center';c.font='bold 11px monospace';
      c.fillStyle='#10143a';c.fillRect(W-132,338,124,18);c.fillStyle='#9ad4ff';c.fillRect(W-132,338,124,2);c.fillText('Tout effacer (R)',W-70,351);
      c.textAlign='left'};
  }else if(id==='seq'){
    run.pay=()=>0;
    const rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1)),pick=a=>a[Math.floor(Math.random()*a.length)];
    const shuf=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
    const it=(s,f)=>{const o=[s];for(let i=1;i<6;i++)o.push(f(o[i-1],i));return o};
    const PR=[2,3,5,7,11,13,17,19,23,29,31,37];
    const GEN=[
     [()=>{const d=rnd(2,9),s=rnd(1,15);return it(s,x=>x+d)},()=>{const d=rnd(2,7),s=rnd(40,60);return it(s,x=>x-d)},()=>{const r=pick([2,3]),s=rnd(1,3);return it(s,x=>x*r)}],
     [()=>{const a=rnd(4,9),b=rnd(1,3),s=rnd(5,20);return it(s,(x,i)=>i%2?x+a:x-b)},()=>{const k=pick([0,0,1,-1,2]);return Array.from({length:6},(_,i)=>(i+1)*(i+1)+k)},()=>it(rnd(1,3),x=>x*2+1)],
     [()=>{const a=rnd(1,4),b=rnd(1,5),o=[a,b];for(let i=2;i<6;i++)o.push(o[i-1]+o[i-2]);return o},()=>{const d=rnd(1,3),e=rnd(1,3);let df=d;const o=[rnd(1,10)];for(let i=1;i<6;i++){o.push(o[i-1]+df);df+=e}return o},()=>Array.from({length:6},(_,i)=>(i+1)**3)],
     [()=>{const s1=rnd(1,9),s2=rnd(20,40),a=rnd(2,5),b=rnd(2,6);return Array.from({length:6},(_,i)=>i%2?s2+b*((i-1)/2):s1+a*(i/2))},()=>it(rnd(3,5),x=>x*2-1),()=>it(rnd(1,3),x=>x*3+1)],
     [()=>{const s=rnd(0,5);return PR.slice(s,s+6)},()=>{const k=rnd(1,4);return Array.from({length:6},(_,i)=>(i+k)*(i+k+1)/2)},()=>Array.from({length:6},(_,i)=>(i+2)*(i+2)-1)],
     [()=>it(rnd(1,4),(x,i)=>i%2?x*2:x+3),()=>{const o=[rnd(1,5)];for(let i=1;i<6;i++)o.push(o[i-1]+i*i);return o},()=>{const o=[rnd(1,4),rnd(2,6)];for(let i=2;i<6;i++)o.push(o[i-1]+o[i-2]+1);return o}]];
    const TH=seqTh();let n=1,lives=3,ok=0,ph='q',sel=-1,fb=0,sq=[],ch=[],ci=0,t=0;
    const B=uiBtns(c);
    const mk=()=>{const lv=Math.min(5,Math.floor((n-1)/3)),pool=GEN[lv].concat(lv>0?GEN[lv-1]:[]);sq=pick(pool)();
      const ans=sq[5],lin=sq[4]+(sq[4]-sq[3]),cs=new Set([ans+1,ans-1,ans+2,ans-2,ans+rnd(3,6),ans-rnd(3,6),lin,ans*2,Math.round(ans/2)]);cs.delete(ans);
      let arr=shuf([...cs]);if(cs.has(lin)&&!arr.slice(0,3).includes(lin)&&Math.random()<.6)arr[0]=lin;
      ch=shuf([ans].concat(arr.slice(0,3)));ci=ch.indexOf(ans);ph='q';sel=-1};
    mk();
    const answer=i=>{if(ph!=='q'||over||paused)return;sel=i;ph='fb';fb=1.1;if(i===ci){ok++;SFX.blip(700,.08)}else{lives--;SFX.miss()}};
    puzAct=k=>{if(/^[1-4]$/.test(k))answer(+k-1)};
    ptrAct=(px,py)=>{B.hit(px,py)};
    step=dt=>{t+=dt;
      if(ph==='fb'){fb-=dt;if(fb<=0){if(lives<=0){over=true;run.stop();arcEnd(id,Math.min(60,ok*2),ok,'Plus de vies ! '+ok+' bonne'+(ok>1?'s':'')+' réponse'+(ok>1?'s':''));return}n++;mk()}}
      c.fillStyle=TH.bg;c.fillRect(0,0,W,H);thDecor(c,TH.dk,t,W,H);c.textAlign='left';
      c.font='bold 13px monospace';c.fillStyle=TH.tx;c.fillText('SUITE LOGIQUE · Série '+n,10,18);
      for(let h=0;h<3;h++){c.fillStyle=h<lives?'#ff5a78':'#3a3f70';c.fillText('♥',W-58+h*16,18)}
      c.font='11px monospace';c.fillStyle=TH.mu;c.fillText('Bonnes réponses : '+ok,10,36);
      c.textAlign='center';c.fillStyle=TH.ac;c.font='bold 13px monospace';c.fillText('Quel nombre continue la suite ?',W/2,82);
      B.clear();
      for(let i=0;i<6;i++){const x=21+i*54,y=100,last=i===5;uiRR(c,x,y,48,56,8);
        c.fillStyle=last?(ph==='fb'?(sel===ci?'#14532d':'#5a1a2a'):'#3a2f10'):TH.pn;c.fill();c.lineWidth=2;c.strokeStyle=last?TH.gd:TH.bd;if(last)c.setLineDash([4,3]);c.stroke();c.setLineDash([]);
        c.fillStyle=last?TH.gd:TH.tx;c.font='bold '+(String(sq[i]).length>3?15:20)+'px monospace';c.fillText(last&&ph==='q'?'?':String(sq[i]),x+24,y+34)}
      for(let i=0;i<4;i++){const x=20+(i%2)*170,y=190+((i/2)|0)*62;let o={bg:TH.pn,bd:TH.bd,f:22};
        if(ph==='fb'){if(i===ci)o={bg:'#14532d',bd:TH.ok,f:22};else if(i===sel)o={bg:'#5a1a2a',bd:'#ff5a78',f:22};else o={bg:'#12153a',bd:'#2a2f66',f:22,fg:'#6b73a8'}}
        B.add(x,y,150,50,(i+1)+'   '+ch[i],o,()=>answer(i))}
      c.textAlign='center';c.font='11px monospace';c.fillStyle=ph==='fb'?(sel===ci?TH.ok:TH.bad):TH.mu;c.fillText(ph==='fb'?(sel===ci?'Bravo !':'Raté ! La réponse était '+ch[ci]):'Clique ou touche 1 · 2 · 3 · 4',W/2,328);c.textAlign='left'};
  }else if(id==='riddle'){
    run.pay=()=>0;
    const shuf=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
    let Q=shuf(RIDDLES.slice());const TH=enTh();
    let qi=0,nq=1,lives=3,pts=0,solved=0,ph='q',sel=-1,fb=0,hint=false,hid=[],opts=[],ci=0,t=0;
    const B=uiBtns(c);
    const load=()=>{const r=Q[qi];opts=shuf(r[1].map((s,i)=>({s,ok:i===0})));ci=opts.findIndex(o=>o.ok);ph='q';sel=-1;hint=false;hid=[]};
    load();
    const answer=i=>{if(ph!=='q'||over||paused||hid.includes(i))return;sel=i;ph='fb';fb=1.4;if(i===ci){pts+=hint?1:2;solved++;SFX.blip(700,.08)}else{lives--;SFX.miss()}};
    const useHint=()=>{if(ph!=='q'||hint)return;hint=true;hid=shuf([0,1,2,3].filter(i=>i!==ci)).slice(0,2);SFX.blip(440,.05)};
    puzAct=k=>{if(/^[1-4]$/.test(k))answer(+k-1);else if(k===' '||k==='Enter')useHint()};
    ptrAct=(px,py)=>{B.hit(px,py)};
    step=dt=>{t+=dt;
      if(ph==='fb'){fb-=dt;if(fb<=0){if(lives<=0){over=true;run.stop();arcEnd(id,Math.min(60,pts*2),pts,'Plus de vies ! '+solved+' énigme'+(solved>1?'s':'')+' résolue'+(solved>1?'s':''));return}nq++;qi++;if(qi>=Q.length){const last=Q[Q.length-1];Q=shuf(RIDDLES.slice());if(Q[0]===last)Q.push(Q.shift());qi=0}load()}}
      c.fillStyle=TH.bg;c.fillRect(0,0,W,H);thDecor(c,TH.dk,t,W,H);c.textAlign='left';
      c.font='bold 13px monospace';c.fillStyle=TH.tx;c.fillText('ÉNIGME '+nq,10,18);
      for(let h=0;h<3;h++){c.fillStyle=h<lives?'#ff5a78':'#3a3f70';c.fillText('♥',W-58+h*16,18)}
      c.font='11px monospace';c.fillStyle=TH.gd;c.fillText('Points : '+pts,10,36);
      uiRR(c,10,44,340,134,10);c.fillStyle=TH.pn;c.fill();c.strokeStyle=TH.bd;c.lineWidth=1.5;c.stroke();
      c.fillStyle=TH.tx;c.font='bold 14px monospace';uiWrap(c,Q[qi][0],22,70,316,20);
      B.clear();
      for(let i=0;i<4;i++){const y=188+i*34;let o={bg:TH.pn,bd:TH.bd,f:12};
        if(hid.includes(i))o={bg:'#0f1230',bd:'#1f2458',f:12,fg:'#3a3f70'};
        if(ph==='fb'){if(i===ci)o={bg:'#14532d',bd:TH.ok,f:12};else if(i===sel)o={bg:'#5a1a2a',bd:'#ff5a78',f:12}}
        B.add(10,y,340,30,(i+1)+'  '+(hid.includes(i)?'—':opts[i].s),Object.assign(o,{al:'left'}),()=>answer(i))}
      B.add(80,326,200,22,hint?'Indice utilisé (1 pt)':'Indice (Espace) · 1 pt au lieu de 2',{bg:hint?'#12153a':'#2a2410',bd:hint?'#2a2f66':'#a8841a',f:10,fg:hint?'#6b73a8':TH.gd},useHint);
      c.textAlign='left'};
  }else if(id==='stp'){
    run.pay=()=>0;
    const HARD=(state.stpLvl||0)===1,TH=stpTh();
    let r=0,T=0,ph='wait',t0=0,el=0,total=0,last=0,e0=0,rs=[],prevT=0,t=0;
    const newRound=()=>{r++;let x;do{x=2+Math.floor(Math.random()*9)}while(x===prevT);prevT=x;T=x;ph='wait';el=0};
    newRound();
    const stopNow=()=>{el=(performance.now()-t0)/1000;e0=el-T;const e=Math.abs(e0),w=Math.max(1,T*.4);last=e<=.03?100:Math.max(0,Math.round(100*(1-e/w)));total+=last;rs.push(last);ph='res';SFX.blip(last>=80?880:last>=40?600:300,.1)};
    const press=()=>{if(over||paused)return;
      if(ph==='wait'){ph='run';t0=performance.now();SFX.blip(520,.05)}
      else if(ph==='run')stopNow();
      else if(ph==='res'){if(r>=5){over=true;run.stop();arcEnd(id,HARD?Math.floor(total/25):Math.floor(total/50),total,'Partie terminée ! '+total+' / 500');return}newRound()}};
    puzAct=k=>{if(k===' '||k==='Enter')press()};
    ptrAct=()=>{press()};
    step=dt=>{t+=dt;
      if(ph==='run')el=(performance.now()-t0)/1000;
      c.fillStyle=TH.bg;c.fillRect(0,0,W,H);thDecor(c,TH.dk,t,W,H);c.textAlign='left';
      c.font='bold 13px '+TH.f;c.fillStyle=TH.tx;c.fillText('PILE À L’HEURE · Manche '+r+' / 5',10,18);
      c.textAlign='right';c.fillStyle=HARD?TH.wr:TH.ok;c.fillText(HARD?'DIFFICILE':'FACILE',W-10,18);c.textAlign='left';
      c.font='11px '+TH.f;c.fillStyle=TH.gd;c.fillText('Total : '+total+' pts',10,36);
      c.textAlign='center';c.fillStyle=TH.ac;c.font='bold 13px '+TH.f;c.fillText('Arrête le chrono à',W/2,70);
      c.fillStyle=TH.tx;c.font='bold 40px '+TH.f;c.fillText(T+' s',W/2,114);
      uiRR(c,50,138,260,100,14);c.fillStyle=TH.pn;c.fill();c.lineWidth=2;c.strokeStyle=TH.bd;c.stroke();
      let a=1;if(HARD&&ph==='run')a=Math.max(0,Math.min(1,1-(el-.2*T)/(.3*T)));
      const perfect=ph==='res'&&Math.abs(e0)<=.03;
      c.globalAlpha=ph==='res'?1:a;
      c.fillStyle=ph==='res'?(perfect?TH.ok:TH.dg):TH.dg;c.font='bold 58px '+TH.f;c.fillText(el.toFixed(2),W/2,205);
      c.globalAlpha=1;
      c.font='11px '+TH.f;c.fillStyle=TH.mu;
      if(ph==='wait')c.fillText('Clique ou Espace pour lancer',W/2,258);
      if(ph==='run')c.fillText(HARD&&a<.15?'Le compteur a disparu… fie-toi à ton instinct':'Clique ou Espace pour arrêter',W/2,258);
      if(ph==='res'){c.fillStyle=perfect?TH.ok:TH.wr;c.font='bold 14px '+TH.f;c.fillText((perfect?'PILE ! ':'')+(e0>=0?'+':'')+e0.toFixed(2)+' s · +'+last+' pts',W/2,258)}
      for(let i=0;i<5;i++){const x=70+i*46,y=284;uiRR(c,x,y,40,26,6);c.fillStyle=i<rs.length?TH.pn:TH.bg;c.fill();c.strokeStyle=i<rs.length?TH.bd:TH.mu;c.globalAlpha=i<rs.length?1:.35;c.lineWidth=1.5;c.stroke();c.globalAlpha=1;c.fillStyle=i<rs.length?(rs[i]>=80?TH.ok:rs[i]>=40?TH.wr:TH.bad):TH.mu;c.font='bold 12px '+TH.f;c.fillText(i<rs.length?String(rs[i]):'—',x+20,y+17)}
      c.fillStyle=TH.mu;c.font='10px '+TH.f;c.fillText(ph==='res'?(r>=5?'Clique pour voir le résultat':'Clique pour la manche suivante'):'',W/2,336);
      c.textAlign='left'};
  }else if(id==='fact'){
    run.pay=()=>0;
    const TH=STP_TH[Math.min(STP_TH.length-1,state.fcTh||0)];
    const F=state.fac=state.fac||{};
    const fix=(k,v)=>{if(F[k]===undefined)F[k]=v};
    fix('c',0);fix('tot',0);fix('run',0);fix('m',[]);fix('u',[]);fix('b',0);fix('bt',0);fix('t',Date.now());fix('cl',0);fix('gd',0);
    while(F.m.length<8)F.m.push(0);while(F.u.length<5)F.u.push(0);
    if(F.bt>0)brevetScore('fact',F.bt);
    const MACH=[['Ouvrier','👷',15,.1],['Presse à main','🔨',100,1],['Tour automatique','⚙️',1100,8],['Fonderie','🔥',12000,47],['Chaîne robotisée','🤖',130000,260],['Mine de métal','⛏️',1400000,1400],['Usine lunaire','🌙',20000000,7800],['Réacteur à pièces','⚛️',330000000,44000]];
    const UPG=[['Presse renforcée','Pièces par clic ×2',75,6,10],['Chaîne optimisée','Production ×1,5',400,8,10],['Pièces dorées','Plus fréquentes, plus grosses',2000,5,5],['Gardien de nuit','Gains hors ligne +10 %',5000,4,5],['Frappe critique','+5 % de chance de clic ×7',300,5,5]];
    const QTY=['×1','×10','×100','Max'];
    const fmt=n=>{if(!isFinite(n))return '∞';if(n<1000)return n<10&&n%1?(Math.round(n*10)/10).toString().replace('.',','):String(Math.floor(n));const U=['k','M','Md','B','Bd','T'];let i=-1;while(n>=1000&&i<5){n/=1000;i++}return (n<10?n.toFixed(2):n<100?n.toFixed(1):String(Math.floor(n))).replace('.',',')+U[i]};
    let tab=0,so=0,qm=0,pr=0,frz=0,conf=0,gT=30,gold=null,toast=null,ft=[],parts=[],t=0,asv=0,rsv=0,beltX=0;
    const B=uiBtns(c);
    const pm=()=>Math.pow(1.5,F.u[1])*(1+.001*F.b);
    const rate=()=>{let r=0;for(let i=0;i<8;i++)r+=F.m[i]*MACH[i][3];return r*pm()*(frz>0?7:1)};
    const clickV=()=>(Math.pow(2,F.u[0])*(1+.001*F.b)+rate()*.02)*(frz>0?7:1);
    const mcost=(i,n)=>Math.ceil(MACH[i][2]*Math.pow(1.15,F.m[i])*(Math.pow(1.15,n)-1)/.15);
    const mmax=i=>{let n=0;while(n<1000&&mcost(i,n+1)<=F.c)n++;return n};
    const qtyN=i=>{if(qm<3)return [1,10,100][qm];return Math.max(1,mmax(i))};
    const ucost=j=>Math.ceil(UPG[j][2]*Math.pow(UPG[j][3],F.u[j]));
    const gain=g=>{F.c+=g;F.tot+=g;F.run+=g};
    const say=(s,d)=>{toast={s,t:d||2}};
    const fl=(x,y,s,col)=>ft.push({x,y,s,c:col,t:1});
    const G=()=>Math.floor(Math.sqrt(F.run/1e6));
    const offEff=()=>Math.min(1,.5+.1*F.u[3]);
    {const gap=(Date.now()-F.t)/1000;if(gap>60){const g=rate()*Math.min(gap,28800)*offEff();if(g>=1){gain(g);say('Pendant ton absence : +'+fmt(g),6)}}F.t=Date.now()}
    const sv=force=>{F.t=Date.now();save(!!force)};
    {const _stop=run.stop;run.stop=()=>{sv(true);_stop()}}
    const click=(px,py)=>{let v=clickV(),crit=Math.random()<.05*F.u[4];if(crit)v*=7;gain(v);F.cl++;pr=1;SFX.blip(crit?1100:560+Math.random()*160,.03);fl(px,py-6,'+'+fmt(v),crit?TH.gd:TH.tx);for(let i=0;i<3;i++)parts.push({x:180+(Math.random()*20-10),y:140,vx:(Math.random()-.5)*90,vy:-60-Math.random()*70,t:.7})};
    const buyM=i=>{const n=qtyN(i),cs=mcost(i,n);if(n<1||cs>F.c){say('Pas assez de pièces',1.2);SFX.miss();return}F.c-=cs;F.m[i]+=n;SFX.coin();sv()};
    const buyU=j=>{if(F.u[j]>=UPG[j][4])return;const cs=ucost(j);if(cs>F.c){say('Pas assez de pièces',1.2);SFX.miss();return}F.c-=cs;F.u[j]++;SFX.coin();sv()};
    const sell=()=>{const g=G();if(g<1)return;if(conf<=0){conf=3;return}
      F.b+=g;F.bt+=g;const bonus=Math.min(50,g);state.coins=Math.max(0,state.coins+bonus);F.c=0;F.run=0;F.m=[0,0,0,0,0,0,0,0];F.u=[0,0,0,0,0];frz=0;gold=null;conf=0;tab=0;so=0;brevetScore('fact',F.bt);
      updateHud();sv(true);SFX.heart();say('Usine vendue ! +'+g+' brevet'+(g>1?'s':'')+' · +'+bonus+' pièces',4)};
    const goldHit=(px,py)=>{if(!gold)return false;const dx=px-gold.x,dy=py-gold.y;if(dx*dx+dy*dy>26*26)return false;
      state.coins+=5;updateHud();save(true);if(Math.random()<.3){frz=15;say('+5 pièces · Frénésie ×7 pendant 15 s !',3.5)}else{const v=Math.max(13,rate()*(30+15*F.u[2]),clickV()*10);gain(v);say('+5 pièces · +'+fmt(v)+' à l’usine',3.5)}
      F.gd++;fl(gold.x,gold.y,'+5 pièces',TH.gd);SFX.heart();gold=null;gT=Math.max(60,(120+Math.random()*120)*(1-.12*F.u[2]));return true};
    const nTabs=3,lim=()=>tab===0?MACH.length-4:tab===1?UPG.length-4:0;
    puzAct=k=>{if(k===' '||k==='Enter')click(180,120);else if(k==='1'||k==='2'||k==='3'){tab=+k-1;so=0}else if(k==='4')qm=(qm+1)%4};
    ptrAct=(px,py)=>{if(B.hit(px,py))return;if(goldHit(px,py))return;if(py>=30&&py<=174)click(px,py)};
    step=dt=>{t+=dt;
      const now=Date.now();let gap=(now-F.t)/1000;F.t=now;
      if(gap>2){const g=rate()*Math.min(gap,28800)*offEff();if(g>=1){gain(g);if(gap>10)say('Absence : +'+fmt(g),5)}}else gain(rate()*gap);
      if(frz>0)frz=Math.max(0,frz-dt);if(conf>0)conf-=dt;if(toast){toast.t-=dt;if(toast.t<=0)toast=null}
      pr=Math.max(0,pr-dt*4.5);asv+=dt;rsv+=dt;if(asv>=2){asv=0;sv(rsv>=30);if(rsv>=30)rsv=0}
      gT-=dt;if(gT<=0&&!gold){gold={x:-20,y:70+Math.random()*70,t:0};gT=Math.max(60,(120+Math.random()*120)*(1-.12*F.u[2]))}
      if(gold){gold.t+=dt;gold.x+=dt*52;gold.yy=gold.y+Math.sin(gold.t*2.4)*14;if(gold.x>380)gold=null}
      ft.forEach(f=>{f.y-=28*dt;f.t-=dt*.9});ft=ft.filter(f=>f.t>0);parts.forEach(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=260*dt;p.t-=dt});parts=parts.filter(p=>p.t>0);
      c.fillStyle=TH.bg;c.fillRect(0,0,W,H);thDecor(c,TH.dk,t,W,H);c.textAlign='left';
      c.fillStyle=TH.tx;c.font='bold 13px monospace';c.fillText('USINE À PIÈCES',20,19);
      c.textAlign='right';c.fillStyle=TH.gd;c.fillText('✦ '+F.b,W-20,19);c.textAlign='left';
      const rt=rate();
      c.textAlign='center';c.fillStyle=TH.gd;c.font='bold 26px monospace';c.fillText(fmt(F.c),W/2,62);
      c.fillStyle=TH.mu;c.font='10px monospace';c.fillText('pièces',W/2,75);
      c.fillStyle=frz>0?TH.gd:TH.ac;c.font='bold 11px monospace';
      c.fillText(toast?toast.s:(F.cl===0?'Clique sur la presse !':'+'+fmt(rt)+' pièces / seconde'+(frz>0?'  ·  ×7 '+Math.ceil(frz)+'s':'')),W/2,92);c.textAlign='left';
      B.clear();
      B.add(300,34,50,18,'Achat '+QTY[qm],{bg:TH.pn,bd:TH.bd,f:9,fg:TH.tx,r:5},()=>{qm=(qm+1)%4;SFX.blip(500,.03)});
      // presse
      const off=4+pr*18;
      uiRR(c,118,150,124,16,4);c.fillStyle='#3a4064';c.fill();c.fillStyle='#5a6288';c.fillRect(122,151,116,2);
      c.fillStyle='#4a5078';c.fillRect(128,108,10,44);c.fillRect(222,108,10,44);c.fillStyle='#6a72a0';c.fillRect(128,108,3,44);c.fillRect(222,108,3,44);
      c.fillStyle='#5a6288';c.fillRect(122,98,116,12);c.fillStyle='#7a82b0';c.fillRect(122,98,116,3);
      c.fillStyle='#8a90b0';c.fillRect(176,110,8,off+2);c.fillStyle='#a8aed0';c.fillRect(176,110,2,off+2);
      uiRR(c,156,108+off,48,14,3);c.fillStyle='#707898';c.fill();c.fillStyle='#9aa2c8';c.fillRect(158,109+off,44,3);
      c.fillStyle='#6a7090';c.fillRect(150,144,60,8);
      c.fillStyle=pr>.5?'#fff2a0':TH.gd;c.beginPath();c.ellipse(180,142,14,5,0,0,6.283);c.fill();c.fillStyle='rgba(0,0,0,.25)';c.fillRect(166,142,28,1);
      if(pr>.8){c.strokeStyle=TH.gd;c.lineWidth=1.5;for(let a=0;a<6;a++){const an=Math.PI+a*Math.PI/5,r1=12,r2=18+pr*6;c.beginPath();c.moveTo(180+Math.cos(an)*r1*1.6,144+Math.sin(an)*r1*.6);c.lineTo(180+Math.cos(an)*r2*1.8,144+Math.sin(an)*r2*.7);c.stroke()}}
      c.fillStyle=TH.mu;c.font='10px monospace';c.fillText('+'+fmt(clickV())+' / clic',20,134);
      // tapis
      const sp=rt>0?20+Math.min(80,Math.log10(rt+1)*22):0;beltX=(beltX+sp*dt)%22;c.fillStyle=TH.bd;c.fillRect(20,171,320,3);
      if(rt>0){c.fillStyle=TH.gd;for(let x=-22+beltX;x<340;x+=22){if(x>18){c.beginPath();c.arc(x,168,2.6,0,6.283);c.fill()}}}
      parts.forEach(p=>{c.globalAlpha=Math.max(0,p.t/.7);c.fillStyle=TH.gd;c.beginPath();c.arc(p.x,p.y,3,0,6.283);c.fill()});c.globalAlpha=1;
      if(gold){const gx=gold.x,gy=gold.yy||gold.y,s=1+Math.sin(t*8)*.08;c.save();c.translate(gx,gy);c.scale(s,s);c.fillStyle='rgba(255,226,122,.25)';c.beginPath();c.arc(0,0,22,0,6.283);c.fill();c.fillStyle='#b8860b';c.beginPath();c.arc(0,0,15,0,6.283);c.fill();c.fillStyle='#ffd24a';c.beginPath();c.arc(0,0,13,0,6.283);c.fill();c.fillStyle='#fff2a0';c.beginPath();c.arc(-4,-4,4,0,6.283);c.fill();c.fillStyle='#b8860b';c.font='bold 15px monospace';c.textAlign='center';c.fillText('★',0,5);c.restore();c.textAlign='left'}
      // onglets
      ['Machines','Améliorations','Usine'].forEach((n,i)=>B.add(18+i*110,180,105,20,n,{bg:tab===i?TH.bd:TH.bg,bd:tab===i?TH.gd:TH.bd,f:10,fg:tab===i?TH.bg:TH.tx,r:5},()=>{tab=i;so=0;SFX.blip(480,.03)}));
      const rows=tab===0?MACH.length:UPG.length;
      if(tab<2){
        for(let k=0;k<4;k++){const i=so+k;if(i>=rows)break;const y=206+k*38;
          if(tab===0){const n=qtyN(i),cs=mcost(i,n),ok=cs<=F.c;
            B.add(18,y,292,35,'',{bg:TH.pn,bd:ok?TH.ok:TH.bd,bw:ok?2:1.2},()=>buyM(i));
            c.font='18px monospace';c.fillStyle=TH.tx;c.fillText(MACH[i][1],26,y+24);
            c.font='bold 11px monospace';c.fillStyle=TH.tx;c.fillText(MACH[i][0]+' · '+F.m[i],54,y+15);
            c.font='9px monospace';c.fillStyle=TH.mu;c.fillText('+'+fmt(MACH[i][3]*pm())+' / s chacun',54,y+28);
            c.textAlign='right';c.font='bold 11px monospace';c.fillStyle=ok?TH.ok:TH.bad;c.fillText(fmt(cs),304,y+15);c.font='9px monospace';c.fillStyle=TH.mu;c.fillText('acheter '+n,304,y+28);c.textAlign='left'}
          else{const mx=F.u[i]>=UPG[i][4],cs=ucost(i),ok=!mx&&cs<=F.c;
            B.add(18,y,292,35,'',{bg:TH.pn,bd:ok?TH.ok:TH.bd,bw:ok?2:1.2},()=>buyU(i));
            c.font='bold 11px monospace';c.fillStyle=TH.tx;c.fillText(UPG[i][0]+' · niv '+F.u[i]+'/'+UPG[i][4],26,y+15);
            c.font='9px monospace';c.fillStyle=TH.mu;c.fillText(UPG[i][1],26,y+28);
            c.textAlign='right';c.font='bold 11px monospace';c.fillStyle=mx?TH.gd:ok?TH.ok:TH.bad;c.fillText(mx?'MAX':fmt(cs),304,y+21);c.textAlign='left'}}
        const lm=rows-4;
        B.add(315,206,30,72,'▲',{bg:TH.pn,bd:so>0?TH.ac:TH.bd,f:14,fg:so>0?TH.ac:TH.mu},()=>{if(so>0)so--});
        B.add(315,284,30,72,'▼',{bg:TH.pn,bd:so<lm?TH.ac:TH.bd,f:14,fg:so<lm?TH.ac:TH.mu},()=>{if(so<lm)so++})}
      else{
        const g=G();c.font='bold 12px monospace';c.fillStyle=TH.gd;c.fillText('Brevets : '+F.b+'  (+'+(Math.round(F.b)/10).toString().replace('.',',')+' % de production)',22,224);
        c.font='11px monospace';c.fillStyle=TH.tx;c.fillText('Production de cette usine : '+fmt(F.run),22,243);c.fillText('Production totale : '+fmt(F.tot),22,260);c.fillText('Clics : '+F.cl+'  ·  Pièces dorées : '+F.gd,22,277);
        const can=g>=1,cf=conf>0;
        B.add(18,292,325,56,'',{bg:cf?'#5a1a2a':can?'#14532d':TH.pn,bd:cf?TH.bad:can?TH.ok:TH.bd,bw:2},sell);
        c.textAlign='center';c.font='bold 12px monospace';c.fillStyle=TH.tx;
        c.fillText(cf?'Confirmer la vente ?':can?'Vendre l’usine : +'+g+' brevet'+(g>1?'s':''):'Vendre l’usine',W/2+0,314);
        c.font='10px monospace';c.fillStyle=cf?TH.bad:TH.mu;
        c.fillText(cf?'Tout repart de zéro, sauf tes brevets':can?'+'+Math.min(50,g)+' pièces Kartopia · 10 brevets = +1 % de production':'Il faut produire 1M dans cette usine ('+Math.min(100,Math.floor(F.run/1e4))+' %)',W/2,332);c.textAlign='left'}
      ft.forEach(f=>{c.globalAlpha=Math.max(0,Math.min(1,f.t));c.fillStyle=f.c;c.font='bold 13px monospace';c.textAlign='center';c.fillText(f.s,f.x,f.y);c.globalAlpha=1});c.textAlign='left'};
  }else if(id==='farm'||id==='dig'){
    run.pay=()=>0;const E=idleMake(id==='farm'?IDLE_FARM:IDLE_DIG,{c,W,H,id,run});step=E.step;puzAct=E.puz;ptrAct=E.ptr;
  }else if(id==='dom'){
    run.pay=()=>0;
    const shuf=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
    const all=[];for(let a=0;a<=6;a++)for(let b=a;b<=6;b++)all.push([a,b]);shuf(all);
    const hand={p:all.slice(0,7),a:all.slice(7,14)},stock=all.slice(14);
    const TI=dmTh(),TH=STP_TH[TI],DT=DM_TH[TI];let chain=[],turn='p',sel=-1,msg='',passes=0,t=0,aiT=0,mode='play',tm=0,res=null,pT=0;
    const B=uiBtns(c);
    const PIP=[[],[4],[0,8],[0,4,8],[0,2,6,8],[0,2,4,6,8],[0,2,3,5,6,8]];
    const psum=h=>h.reduce((s,x)=>s+x[0]+x[1],0);
    const ends=()=>[chain[0][0],chain[chain.length-1][1]];
    const sides=tl=>{if(!chain.length)return['R'];const[e0,e1]=ends(),o=[];if(tl[0]===e0||tl[1]===e0)o.push('L');if(tl[0]===e1||tl[1]===e1)o.push('R');return o};
    const place=(tl,sd)=>{if(!chain.length){chain.push([tl[0],tl[1]]);return}
      if(sd==='L'){const e0=chain[0][0];chain.unshift(tl[1]===e0?[tl[0],tl[1]]:[tl[1],tl[0]])}
      else{const e1=chain[chain.length-1][1];chain.push(tl[0]===e1?[tl[0],tl[1]]:[tl[1],tl[0]])}};
    const best=h=>{let b=-1,bi=-1;h.forEach((x,i)=>{const k=x[0]===x[1]?100+x[0]:x[0]+x[1];if(k>b){b=k;bi=i}});return[b,bi]};
    {const[bp,ip]=best(hand.p),[ba,ia]=best(hand.a);
      if(bp>=ba){place(hand.p.splice(ip,1)[0]);turn='a';aiT=1;msg='Tu as posé ta plus forte tuile.'}else{place(hand.a.splice(ia,1)[0]);turn='p';msg='L’ordinateur a commencé.'}}
    const finish=w=>{mode='end';tm=2;let who=w,pts=0;if(w==='b'){const sp=psum(hand.p),sa=psum(hand.a);who=sp<sa?'p':sa<sp?'a':'d';pts=Math.abs(sp-sa)}else pts=w==='p'?psum(hand.a):psum(hand.p);res={who,pts};if(who==='p')SFX.heart();else if(who==='a')SFX.miss()};
    const endCheck=()=>{if(!hand.p.length)finish('p');else if(!hand.a.length)finish('a');else if(passes>=2)finish('b')};
    const canPlay=h=>h.some(x=>sides(x).length);
    const doPlay=(i,sd)=>{const tl=hand.p.splice(i,1)[0];place(tl,sd);sel=-1;passes=0;SFX.blip(520,.05);msg='';endCheck();if(mode==='play'){turn='a';aiT=.8}};
    const tileClick=i=>{if(turn!=='p'||mode!=='play')return;const tl=hand.p[i],sd=sides(tl);
      if(!sd.length){msg='Cette tuile ne va pas.';SFX.miss();sel=-1;return}
      if(sd.length===2){sel=i;msg='Choisis de quel côté la poser';return}
      doPlay(i,sd[0])};
    const draw=()=>{if(turn==='p'&&mode==='play'&&!canPlay(hand.p)&&stock.length){hand.p.push(stock.pop());sel=-1;msg='Tu piques une tuile.';SFX.blip(300,.05)}};
    ptrAct=(px,py)=>{if(mode!=='play')return;if(B.hit(px,py))return;
      for(let i=0;i<hand.p.length;i++){const x=12+(i%14)*24,y=236+((i/14)|0)*46;if(px>=x&&px<=x+20&&py>=y-6&&py<=y+40){tileClick(i);return}}};
    puzAct=k=>{if(k==='1'&&sel>=0)doPlay(sel,'L');else if(k==='2'&&sel>=0)doPlay(sel,'R')};
    const dpips=(x,y,s,n,col)=>{c.fillStyle=col;c.strokeStyle=col;for(const p of PIP[n]){const px=x+s*(.22+.28*(p%3)),py=y+s*(.22+.28*((p/3)|0)),r=s*.085;
      if(DT.ps===1){c.save();c.shadowColor=col;c.shadowBlur=4;c.beginPath();c.arc(px,py,r,0,6.283);c.fill();c.restore()}
      else if(DT.ps===2){const q=r*1.9;c.beginPath();c.moveTo(px,py-q);c.lineTo(px+q*.32,py-q*.32);c.lineTo(px+q,py);c.lineTo(px+q*.32,py+q*.32);c.lineTo(px,py+q);c.lineTo(px-q*.32,py+q*.32);c.lineTo(px-q,py);c.lineTo(px-q*.32,py-q*.32);c.closePath();c.fill()}
      else if(DT.ps===3){c.lineWidth=1.1;c.beginPath();c.arc(px,py,r*1.15,0,6.283);c.stroke();c.fillStyle='rgba(255,255,255,.7)';c.fillRect(px-r*.6,py-r*.6,1,1);c.fillStyle=col}
      else{c.beginPath();c.arc(px,py,r,0,6.283);c.fill()}}};
    const dtile=(x,y,vert,a,b,s,o)=>{o=o||{};const w=vert?s:2*s,h=vert?2*s:s;if(o.dim)c.globalAlpha=.45;uiRR(c,x,y,w,h,s*.2);c.fillStyle=DT.f;c.fill();c.strokeStyle=o.bd||DT.b;c.lineWidth=o.bw||1.2;c.stroke();
      c.strokeStyle=DT.l;c.lineWidth=1;c.beginPath();if(vert){c.moveTo(x+s*.15,y+s);c.lineTo(x+s*.85,y+s)}else{c.moveTo(x+s,y+s*.15);c.lineTo(x+s,y+s*.85)}c.stroke();
      dpips(x,y,s,a,DT.p);dpips(vert?x:x+s,vert?y+s:y,s,b,DT.p);c.globalAlpha=1};
    step=dt=>{t+=dt;
      if(mode==='end'){tm-=dt;if(tm<=0){over=true;run.stop();
        if(res.who==='p')arcEnd(id,15,Math.max(1,res.pts),'Tu gagnes ! +'+res.pts+' points');
        else if(res.who==='d')arcEnd(id,5,0,'Égalité !');
        else arcEnd(id,0,0,'L’ordinateur gagne cette manche');return}}
      if(mode==='play'){
        if(turn==='a'){aiT-=dt;if(aiT<=0){
          const L=hand.a.map((x,i)=>({x,i})).filter(o=>sides(o.x).length);
          if(L.length){L.sort((u,v)=>((v.x[0]===v.x[1]?20:0)+v.x[0]+v.x[1])-((u.x[0]===u.x[1]?20:0)+u.x[0]+u.x[1]));const o=L[0],sd=sides(o.x),s=sd[Math.floor(Math.random()*sd.length)];hand.a.splice(o.i,1);place(o.x,s);passes=0;SFX.blip(420,.05);msg='L’ordinateur pose une tuile.';endCheck();if(mode==='play')turn='p'}
          else if(stock.length){hand.a.push(stock.pop());aiT=.6;msg='L’ordinateur pioche.'}
          else{passes++;msg='L’ordinateur passe.';endCheck();if(mode==='play')turn='p'}}}
        else if(turn==='p'&&!canPlay(hand.p)&&!stock.length){pT+=dt;if(pT>1){pT=0;passes++;msg='Tu passes ton tour.';endCheck();if(mode==='play'){turn='a';aiT=.8}}}else pT=0}
      c.fillStyle=TH.bg;c.fillRect(0,0,W,H);thDecor(c,TH.dk,t,W,H);uiRR(c,22,40,316,136,12);c.fillStyle=TH.pn;c.globalAlpha=.55;c.fill();c.globalAlpha=1;c.textAlign='left';
      c.font='bold 13px monospace';c.fillStyle=TH.tx;c.fillText('DOMINOS',10,18);
      c.font='11px monospace';c.fillStyle=TH.mu;c.fillText('Ordinateur : '+hand.a.length+' tuile'+(hand.a.length>1?'s':''),10,36);c.textAlign='right';c.fillText('Pioche : '+stock.length,W-10,18);
      if(chain.length){const[e0,e1]=ends();c.fillStyle=TH.gd;c.fillText('Bouts : '+e0+' … '+e1,W-10,36)}c.textAlign='left';
      for(let i=0;i<chain.length;i++){const x=18+(i%9)*36,y=46+((i/9)|0)*23;dtile(x,y,false,chain[i][0],chain[i][1],18,{bd:i===0||i===chain.length-1?TH.gd:DT.b,bw:i===0||i===chain.length-1?2:1.2})}
      B.clear();
      const myTurn=turn==='p'&&mode==='play';
      c.textAlign='center';c.font='11px monospace';c.fillStyle=myTurn?TH.gd:TH.mu;
      c.fillText(msg||(myTurn?'À toi de jouer : choisis une tuile verte':'Tour de l’ordinateur…'),W/2,170);c.textAlign='left';
      if(myTurn&&sel>=0){B.add(40,180,130,24,'◀ Côté gauche (1)',{bg:'#14532d',bd:TH.ok,f:11},()=>doPlay(sel,'L'));B.add(190,180,130,24,'Côté droit (2) ▶',{bg:'#14532d',bd:TH.ok,f:11},()=>doPlay(sel,'R'))}
      else if(myTurn&&!canPlay(hand.p)&&stock.length)B.add(110,180,140,24,'Piocher une tuile',{bg:'#2a2410',bd:'#a8841a',fg:'#ffd24a',f:12},draw);
      else if(myTurn&&!canPlay(hand.p)&&!stock.length){c.textAlign='center';c.fillStyle=TH.bad;c.fillText('Aucune tuile jouable : tu passes…',W/2,196);c.textAlign='left'}
      for(let i=0;i<hand.p.length;i++){const x=12+(i%14)*24,y=236+((i/14)|0)*46,pl=myTurn&&sides(hand.p[i]).length>0;
        dtile(x,pl?y-4:y,true,hand.p[i][0],hand.p[i][1],20,{dim:myTurn&&!pl,bd:sel===i?TH.gd:pl?TH.ok:DT.b,bw:sel===i?3:pl?2.5:1.2})}
      c.font='11px monospace';c.fillStyle=TH.mu;c.fillText('Ta main : '+hand.p.length+' tuile'+(hand.p.length>1?'s':'')+' · '+psum(hand.p)+' points',10,228);
      c.textAlign='left'};
  }else if(id==='mahj'){
    const LV=Math.min(2,state.bdLvl||0),BASE=[10,15,20][LV],NT=[12,15,18][LV];
    const LAY=[[[0,0,6,4],[3,1,4,3]],[[0,0,8,5],[3,1,5,4]],[[0,0,8,6],[3,2,6,4],[6,3,3,4]]][LV];
    const T=[];LAY.forEach(([x0,y0,cw,rh],l)=>{for(let j=0;j<rh;j++)for(let i=0;i<cw;i++)T.push({x:x0+2*i,y:y0+2*j,l,f:0,gone:false})});
    const shuf=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
    const free=(t,A)=>{if(A.some(u=>!u.gone&&u.l>t.l&&Math.abs(u.x-t.x)<2&&Math.abs(u.y-t.y)<2))return false;
      const L=!A.some(u=>!u.gone&&u.l===t.l&&u.x===t.x-2&&Math.abs(u.y-t.y)<2),Rr=!A.some(u=>!u.gone&&u.l===t.l&&u.x===t.x+2&&Math.abs(u.y-t.y)<2);return L||Rr};
    const assign=al=>{for(let tr=0;tr<300;tr++){const cp=al.map(o=>({x:o.x,y:o.y,l:o.l,gone:false,o}));const deck=shuf(Array.from({length:al.length/2},(_,i)=>i%NT));let ok=true;
      for(const ty of deck){const fr=shuf(cp.filter(p=>!p.gone&&free(p,cp)));if(fr.length<2){ok=false;break}fr[0].o.f=ty;fr[1].o.f=ty;fr[0].gone=fr[1].gone=true}if(ok)return true}return false};
    assign(T);
    let sel=null,hints=0,pairs=T.length/2,t=0,tm=0,mode='play',msg='',msgT=0,hint=null,hintT=0,shk=0;
    run.pay=()=>0;
    const UX=19,UY=22,TW=2*UX-2,TH=2*UY-2,mx=Math.max(...T.map(o=>o.x+2)),my=Math.max(...T.map(o=>o.y+2)),OX=Math.round((W-mx*UX)/2)+3,OY=Math.round(34+(300-my*UY)/2);
    const pxy=o=>[OX+o.x*UX-o.l*3,OY+o.y*UY-o.l*3];
    const alive=()=>T.filter(o=>!o.gone);
    const findPair=()=>{const fr=alive().filter(o=>free(o,T));for(let i=0;i<fr.length;i++)for(let j=i+1;j<fr.length;j++)if(fr[i].f===fr[j].f)return [fr[i],fr[j]];return null};
    const check=()=>{if(!alive().length){mode='won';tm=1.6;SFX.heart();return}if(!findPair()){assign(alive());msg='Plus de paires : on mélange !';msgT=2;sel=null;SFX.miss()}};
    const click=(px,py)=>{if(mode!=='play')return;const ord=T.filter(o=>!o.gone).sort((a,b)=>a.l-b.l||a.y-b.y||a.x-b.x);
      for(let i=ord.length-1;i>=0;i--){const o=ord[i],[x,y]=pxy(o);if(px>=x&&px<=x+TW+3&&py>=y&&py<=y+TH+3){
        if(!free(o,T)){shk=.25;SFX.miss();return}
        if(!sel)sel=o;else if(sel===o)sel=null;else if(sel.f===o.f){sel.gone=o.gone=true;sel=null;pairs--;hint=null;SFX.coin();check()}else sel=o;
        return}}sel=null};
    puzAct=k=>{if(over||paused||mode!=='play')return;if(k==='hint'){const p=findPair();if(p){hint=p;hintT=2;hints++}}};
    ptrAct=(px,py)=>{if(mode==='play'&&px>=8&&px<=128&&py>=338&&py<=356){puzAct('hint');return}click(px,py)};
    const shape=(k,cx,cy,r,col)=>{c.fillStyle=col;c.strokeStyle=col;c.lineWidth=3;c.beginPath();
      if(k===0)c.arc(cx,cy,r,0,6.283);else if(k===1)c.rect(cx-r*.85,cy-r*.85,r*1.7,r*1.7);
      else if(k===2){c.moveTo(cx,cy-r);c.lineTo(cx+r,cy+r*.8);c.lineTo(cx-r,cy+r*.8);c.closePath()}
      else if(k===3){c.moveTo(cx,cy-r);c.lineTo(cx+r*.8,cy);c.lineTo(cx,cy+r);c.lineTo(cx-r*.8,cy);c.closePath()}
      else if(k===4){for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rr=i%2?r*.45:r;c[i?'lineTo':'moveTo'](cx+Math.cos(a)*rr,cy+Math.sin(a)*rr)}c.closePath()}
      else if(k===5){const w=r*.38;c.moveTo(cx-w,cy-r);c.lineTo(cx+w,cy-r);c.lineTo(cx+w,cy-w);c.lineTo(cx+r,cy-w);c.lineTo(cx+r,cy+w);c.lineTo(cx+w,cy+w);c.lineTo(cx+w,cy+r);c.lineTo(cx-w,cy+r);c.lineTo(cx-w,cy+w);c.lineTo(cx-r,cy+w);c.lineTo(cx-r,cy-w);c.lineTo(cx-w,cy-w);c.closePath()}
      else if(k===6){for(let i=0;i<6;i++){const a=i*Math.PI/3;c[i?'lineTo':'moveTo'](cx+Math.cos(a)*r,cy+Math.sin(a)*r)}c.closePath()}
      else if(k===7){c.arc(cx,cy,r*.75,0,6.283);c.fill('nonzero');c.beginPath();c.arc(cx,cy,r*.75,0,6.283);c.stroke();c.beginPath();c.fillStyle='#f4efd8';c.arc(cx,cy,r*.3,0,6.283);c.fill();return}
      else{c.moveTo(cx,cy+r);c.bezierCurveTo(cx-r*1.5,cy-r*.2,cx-r*.5,cy-r*1.2,cx,cy-r*.3);c.bezierCurveTo(cx+r*.5,cy-r*1.2,cx+r*1.5,cy-r*.2,cx,cy+r)}
      if(k===7)return;c.fill()};
    step=dt=>{t+=dt;if(msgT>0)msgT-=dt;if(hintT>0){hintT-=dt;if(hintT<=0)hint=null}if(shk>0)shk-=dt;
      if(tm>0){tm-=dt;if(tm<=0){over=true;run.stop();arcEnd(id,BASE-hints,Math.max(100,3000+LV*500-Math.floor(t)*5-hints*100),'Plateau vidé !');return}}
      c.fillStyle='#0b0d22';c.fillRect(0,0,W,H);
      c.font='bold 13px monospace';c.textAlign='left';c.fillStyle='#e8ecff';c.fillText('MAH-JONG',10,17);c.textAlign='center';c.fillStyle='#8f96c8';c.fillText(pairs+' paires restantes',W/2+10,17);c.textAlign='right';c.fillText(Math.floor(t)+' s',W-10,17);
      const ord=T.filter(o=>!o.gone).sort((a,b)=>a.l-b.l||a.y-b.y||a.x-b.x),sx=shk>0?Math.sin(t*60)*2:0;
      for(const o of ord){const [x0,y0]=pxy(o),x=x0+sx,y=y0,fr=free(o,T),isH=hint&&(hint[0]===o||hint[1]===o),isS=sel===o;
        c.fillStyle='#6a5a2a';c.fillRect(x+3,y+3,TW,TH);c.fillStyle='#8a7436';c.fillRect(x+2,y+2,TW,TH);
        c.fillStyle=isS?'#ffe9a0':isH&&Math.floor(t*6)%2?'#b8f0c0':'#f4efd8';c.fillRect(x,y,TW,TH);c.fillStyle='rgba(255,255,255,.55)';c.fillRect(x,y,TW,2);
        shape(o.f%9,x+TW/2,y+TH/2,11,o.f<9?'#d93a4e':'#1f6fd0');
        if(!fr){c.fillStyle='rgba(20,24,70,.38)';c.fillRect(x,y,TW,TH)}
        c.strokeStyle=isS?'#ff9f4a':'#3a3f78';c.lineWidth=isS?3:1;c.strokeRect(x+.5,y+.5,TW-1,TH-1)}
      c.fillStyle='#10143a';c.fillRect(8,338,120,18);c.fillStyle='#f4bf4f';c.fillRect(8,338,120,2);c.font='bold 11px monospace';c.textAlign='center';c.fillText('Indice (H) −1 pièce',68,351);
      c.fillStyle='#10143a';c.fillRect(W-132,338,124,18);c.fillStyle='#f4bf4f';c.fillRect(W-132,338,124,2);const pc=Math.floor(BASE*(T.length/2-pairs)/(T.length/2))-hints;c.fillStyle=pc<0?'#ff7a7a':'#f4bf4f';c.fillText('Pièces : '+pc,W-70,351);
      if(msgT>0){c.fillStyle='rgba(11,13,34,.85)';c.fillRect(W/2-120,H/2-14,240,28);c.fillStyle='#ffe066';c.font='bold 13px monospace';c.fillText(msg,W/2,H/2+5)}
      c.textAlign='left'};
  }else if(id==='soli'){
    const LV=Math.min(2,state.bdLvl||0),DRAW=1,MAXP=[99,5,3][LV],BASE=[10,15,20][LV];
    const DK=Math.min(DECKS.length-1,state.deck||0),TH=DECKS[DK],CW=44,CH=60,GP=6,X0=Math.round((W-(7*CW+6*GP))/2),YT=26,YB=100,DD=5;
    const rank=c=>c%13,suit=c=>(c/13)|0,isRed=c=>{const s=suit(c);return s===1||s===2};
    const RL=['A','2','3','4','5','6','7','8','9','10','J','Q','K'];
    const deck=Array.from({length:52},(_,i)=>i);for(let i=51;i>0;i--){const j=Math.floor(Math.random()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]]}
    let tab=[],stock,waste=[],fnd=[[],[],[],[]],moves=0,hints=0,hint=null,hintT=0,passes=1,t=0,tm=0,mode='play',drag=null,msg='',msgT=0,undo=[],autoT=0,shk=0;
    run.pay=()=>0;
    for(let i=0;i<7;i++){tab.push([]);for(let j=0;j<=i;j++)tab[i].push({c:deck.pop(),up:j===i})}
    stock=deck.map(c=>({c,up:false}));
    const xCol=i=>X0+i*(CW+GP);
    const snap=()=>{hint=null;undo.push(JSON.stringify({tab,stock,waste,fnd,moves,passes}));if(undo.length>300)undo.shift()};
    const doUndo=()=>{if(!undo.length||mode!=='play')return;const o=JSON.parse(undo.pop());tab=o.tab;stock=o.stock;waste=o.waste;fnd=o.fnd;moves=o.moves;passes=o.passes;SFX.blip(260,.05)};
    const canTab=(cd,col)=>{const T=tab[col];if(!T.length)return rank(cd)===12;const tp=T[T.length-1];return tp.up&&isRed(tp.c)!==isRed(cd)&&rank(tp.c)===rank(cd)+1};
    const canF=cd=>fnd[suit(cd)].length===rank(cd);
    const lay=()=>tab.map(T=>{const dn=T.filter(x=>!x.up).length,upc=T.length-dn,du=upc>1?Math.min(17,Math.max(11,(340-YB-CH-dn*DD)/(upc-1))):17;const ys=[];let y=YB;T.forEach(x=>{ys.push(y);y+=x.up?du:DD});return ys});
    const wasteV=()=>Math.min(DRAW,waste.length),wasteX=()=>xCol(5);
    const drawStock=()=>{if(mode!=='play')return;
      if(stock.length){snap();const n=Math.min(DRAW,stock.length);for(let i=0;i<n;i++){const x=stock.pop();x.up=true;waste.push(x)}moves++;SFX.blip(420,.03)}
      else if(waste.length&&passes<MAXP){snap();stock=waste.slice().reverse().map(x=>({c:x.c,up:false}));waste=[];passes++;SFX.blip(300,.04)}
      else{msg=waste.length?'Plus de passes dans la pioche':'';msgT=1.4;if(msg)SFX.miss()}};
    const checkWin=()=>{if(fnd.every(f=>f.length===13)){mode='won';tm=1.6;SFX.heart()}};
    const pick=(px,py)=>{
      if(px>=xCol(6)&&px<=xCol(6)+CW&&py>=YT&&py<=YT+CH)return {k:'stock'};
      if(waste.length&&px>=wasteX()&&px<=wasteX()+CW&&py>=YT&&py<=YT+CH)return {k:'waste'};
      for(let f=0;f<4;f++)if(fnd[f].length&&px>=xCol(f)&&px<=xCol(f)+CW&&py>=YT&&py<=YT+CH)return {k:'fnd',f};
      const ys=lay();for(let col=0;col<7;col++){const T=tab[col],x=xCol(col);if(px<x||px>x+CW)continue;
        for(let i=T.length-1;i>=0;i--){if(!T[i].up)break;const h=i===T.length-1?CH:ys[col][i+1]-ys[col][i];if(py>=ys[col][i]&&py<=ys[col][i]+h)return {k:'tab',col,idx:i}}}
      return null};
    const cardsOf=s=>s.k==='waste'?[waste[waste.length-1]]:s.k==='fnd'?[fnd[s.f][fnd[s.f].length-1]]:tab[s.col].slice(s.idx);
    const take=s=>{if(s.k==='waste')return [waste.pop()];if(s.k==='fnd')return [fnd[s.f].pop()];const r=tab[s.col].splice(s.idx);const T=tab[s.col];if(T.length&&!T[T.length-1].up)T[T.length-1].up=true;return r};
    const move=(s,d)=>{const cs=cardsOf(s);if(d.k==='fnd'){if(cs.length!==1||suit(cs[0].c)!==d.f||!canF(cs[0].c))return false}else{if(!canTab(cs[0].c,d.col)||(s.k==='tab'&&s.col===d.col))return false}
      snap();const m=take(s);if(d.k==='fnd')fnd[d.f].push(m[0]);else m.forEach(x=>tab[d.col].push(x));moves++;SFX.coin();checkWin();return true};
    const smart=s=>{const cs=cardsOf(s);if(cs.length===1&&s.k!=='fnd'&&canF(cs[0].c))return move(s,{k:'fnd',f:suit(cs[0].c)});
      for(const empty of [false,true])for(let col=0;col<7;col++){if(s.k==='tab'&&s.col===col)continue;if(!!tab[col].length===empty)continue;
        if(empty&&rank(cs[0].c)===12&&s.k==='tab'&&s.idx===0)continue;if(move(s,{k:'tab',col}))return true}
      return false};
    const findHint=()=>{const srcs=[];if(waste.length)srcs.push({k:'waste'});tab.forEach((T,col)=>{T.forEach((x,idx)=>{if(x.up)srcs.push({k:'tab',col,idx})})});
      for(const s of srcs){const cs=cardsOf(s);if(cs.length===1&&(s.k==='waste'||s.idx===tab[s.col].length-1)&&canF(cs[0].c))return {s,d:{k:'fnd',f:suit(cs[0].c)}}}
      for(const s of srcs){if(s.k!=='tab')continue;const cs=cardsOf(s);if(!(s.idx>0&&!tab[s.col][s.idx-1].up))continue;for(let col=0;col<7;col++){if(col!==s.col&&canTab(cs[0].c,col))return {s,d:{k:'tab',col}}}}
      if(waste.length){const s={k:'waste'};for(let col=0;col<7;col++)if(canTab(waste[waste.length-1].c,col))return {s,d:{k:'tab',col}}}
      if(stock.length||(waste.length&&passes<MAXP))return {stock:true};
      return null};
    const giveHint=()=>{if(mode!=='play'||drag)return;const h=findHint();if(!h){msg='Aucun coup possible : annule ou continue';msgT=1.6;SFX.miss();return}hints++;hint=h;hintT=3;SFX.blip(600,.05)};
    ptrAct=(px,py)=>{if(mode!=='play'||drag)return;if(px>=8&&px<=104&&py>=340&&py<=358){doUndo();return}if(px>=110&&px<=226&&py>=340&&py<=358){giveHint();return}
      const s=pick(px,py);if(!s)return;if(s.k==='stock'){drawStock();return}
      const ys=lay(),cs=cardsOf(s),ox=s.k==='tab'?xCol(s.col):s.k==='waste'?wasteX():xCol(s.f),oy=s.k==='tab'?ys[s.col][s.idx]:YT;
      drag={s,cs,dx:px-ox,dy:py-oy,x:ox,y:oy,sx:px,sy:py,moved:false}};
    ptrMove=(px,py)=>{if(!drag)return;drag.x=px-drag.dx;drag.y=py-drag.dy;if(Math.abs(px-drag.sx)+Math.abs(py-drag.sy)>6)drag.moved=true};
    ptrUp=(px,py)=>{if(!drag)return;const d=drag;drag=null;if(mode!=='play')return;
      if(!d.moved){if(!smart(d.s)){shk=.2;SFX.miss()}return}
      let ok=false;
      if(py<YT+CH+8){for(let f=0;f<4;f++)if(px>=xCol(f)-3&&px<=xCol(f)+CW+3){ok=move(d.s,{k:'fnd',f});break}}
      else{const ccx=d.x+CW/2;for(let col=0;col<7;col++)if(ccx>=xCol(col)-GP/2&&ccx<=xCol(col)+CW+GP/2){ok=move(d.s,{k:'tab',col});break}}
      if(!ok&&d.moved){shk=.2;SFX.miss()}};
    puzAct=k=>{if(over||paused)return;if(k==='hint')giveHint();else if(k==='undo')doUndo();else if(k==='draw')drawStock()};
    const {drawCard,suitDraw}=cardKit(c,DK,CW,CH);
    step=dt=>{t+=dt;if(msgT>0)msgT-=dt;if(hintT>0){hintT-=dt;if(hintT<=0)hint=null}if(shk>0)shk-=dt;
      if(mode==='play'&&!drag&&!tab.some(T=>T.some(x=>!x.up))&&!stock.length&&!waste.length){autoT-=dt;if(autoT<=0){autoT=.09;for(let col=0;col<7;col++){const T=tab[col];if(T.length&&canF(T[T.length-1].c)){snap();const x=T.pop();fnd[suit(x.c)].push(x);moves++;SFX.coin();checkWin();break}}}}
      if(tm>0){tm-=dt;if(tm<=0){over=true;run.stop();arcEnd(id,BASE-hints,Math.max(100,3500+LV*500-Math.floor(t)*4-moves*5-hints*100),'Solitaire gagné en '+moves+' coups !');return}}
      c.fillStyle=TH.felt2;c.fillRect(0,0,W,H);c.fillStyle=TH.felt;c.fillRect(0,22,W,H-22);
      c.font='bold 13px monospace';c.textAlign='left';c.fillStyle='#e8ecff';c.fillText('SOLITAIRE'+(MAXP<99?' · passe '+passes+'/'+MAXP:''),10,16);c.textAlign='right';c.fillStyle=TH.txt;c.fillText('Coups '+moves+' · '+Math.floor(t)+' s',W-10,16);
      /* pioche */
      if(stock.length)drawCard(xCol(6),YT,{up:false});else{c.strokeStyle=TH.line;c.lineWidth=2;c.strokeRect(xCol(6)+1,YT+1,CW-2,CH-2);c.fillStyle=TH.line;c.font='bold 20px monospace';c.textAlign='center';c.fillText(waste.length&&passes<MAXP?'↻':'×',xCol(6)+CW/2,YT+CH/2+7)}
      const wv=wasteV();for(let i=0;i<wv;i++){const cd=waste[waste.length-wv+i];if(drag&&drag.s.k==='waste'&&i===wv-1)continue;drawCard(xCol(5)-(wv-1-i)*11,YT,cd)}
      for(let f=0;f<4;f++){const x=xCol(f);c.strokeStyle=TH.line;c.lineWidth=1;c.strokeRect(x+.5,YT+.5,CW-1,CH-1);suitDraw(f,x+CW/2,YT+CH/2,10,TH.line2);
        const F=fnd[f],n=F.length-(drag&&drag.s.k==='fnd'&&drag.s.f===f?1:0);if(n>0)drawCard(x,YT,{c:F[n-1].c,up:true})}
      const ys=lay();c.textAlign='left';
      for(let col=0;col<7;col++){const T=tab[col],x=xCol(col);if(!T.length){c.strokeStyle=TH.line;c.lineWidth=1;c.strokeRect(x+.5,YB+.5,CW-1,CH-1);continue}
        T.forEach((cd,i)=>{if(drag&&drag.s.k==='tab'&&drag.s.col===col&&i>=drag.s.idx)return;drawCard(x+(shk>0?Math.sin(t*70)*1.5:0),ys[col][i],cd)})}
      if(drag&&drag.moved){drag.cs.forEach((cd,i)=>drawCard(drag.x,drag.y+i*17,{c:cd.c,up:true}))}
      if(hint&&mode==='play'&&Math.floor(t*5)%2===0){c.strokeStyle='#ffe066';c.lineWidth=3;const ys2=lay(),box=(x,y,h)=>c.strokeRect(x-1.5,y-1.5,CW+3,h+3);
        if(hint.stock)box(xCol(6),YT,CH);else{const s=hint.s;if(s.k==='waste')box(wasteX(),YT,CH);else{const yy=ys2[s.col][s.idx],last=ys2[s.col][tab[s.col].length-1]+CH;box(xCol(s.col),yy,last-yy)}
          const d=hint.d;if(d.k==='fnd')box(xCol(d.f),YT,CH);else{const T=tab[d.col];box(xCol(d.col),T.length?ys2[d.col][T.length-1]:YB,CH)}}}
      c.fillStyle='#10143a';c.fillRect(8,340,96,18);c.fillStyle='#f4bf4f';c.fillRect(8,340,96,2);c.font='bold 11px monospace';c.textAlign='center';c.fillText('Annuler (U)',56,353);
      c.fillStyle='#10143a';c.fillRect(110,340,116,18);c.fillStyle='#f4bf4f';c.fillRect(110,340,116,2);c.fillText('Indice (H) −1',168,353);
      const fc=fnd.reduce((a,f)=>a+f.length,0),pc=Math.floor(BASE*fc/52)-hints;c.fillStyle='#10143a';c.fillRect(W-120,340,112,18);c.fillStyle='#f4bf4f';c.fillRect(W-120,340,112,2);c.fillStyle=pc<0?'#ff7a7a':'#f4bf4f';c.fillText('Pièces : '+pc,W-64,353);
      if(msgT>0&&msg){c.fillStyle='rgba(11,13,34,.85)';c.fillRect(W/2-120,H/2-14,240,28);c.fillStyle='#ffe066';c.font='bold 13px monospace';c.textAlign='center';c.fillText(msg,W/2,H/2+5)}
      c.textAlign='left'};
  }else if(id==='war'){
    const LV=Math.min(2,state.bdLvl||0),BASE=[10,15,20][LV],HAND=[30,26,22][LV],MAXR=100;
    const K=cardKit(c,Math.min(DECKS.length-1,state.deck||0),44,60),{drawCard,rank,suit}=K;
    const pw=x=>{const r=rank(x);return r===0?13:r};
    const deck=Array.from({length:52},(_,i)=>i);for(let i=51;i>0;i--){const j=Math.floor(Math.random()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]]}
    let me=deck.slice(0,HAND),op=deck.slice(HAND),rounds=0,t=0,tm=0,mode='play',phase='ready',pt=0,pc=null,oc=null,pot=[],downs=0,msg='À toi de jouer',msgC='#e8ecff',auto=false,autoT=0,wars=0,endMsg='';
    run.pay=()=>0;
    const shuf=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
    const finish=()=>{const d=me.length-op.length;let g,m;if(me.length&&!op.length||(rounds>=MAXR&&d>0)){g=BASE;m='Victoire ! Tu as '+me.length+' cartes'}else if(me.length===op.length){g=5;m='Égalité parfaite !'}else{g=0;m='Défaite… l’adversaire a '+op.length+' cartes'}mode='end';tm=1.6;endMsg=m;endG=g;SFX[g>5?'heart':g?'coin':'death']()};let endG=0;
    const flip=()=>{if(mode!=='play'||phase!=='ready')return;if(!me.length||!op.length){finish();return}
      pc=me.shift();oc=op.shift();pot=[pc,oc];downs=0;phase='show';pt=.85*(auto?.2:1);rounds++;msg='';SFX.blip(420,.04)};
    const resolve=()=>{const a=pw(pc),b=pw(oc);
      if(a===b){wars++;msg='BATAILLE !';msgC='#ffe066';SFX.miss();phase='war';pt=.9*(auto?.25:1);return}
      const win=a>b;(win?me:op).push(...shuf(pot.slice()));msg=win?'Tu gagnes '+pot.length+' cartes':'L’adversaire gagne '+pot.length+' cartes';msgC=win?'#4be07a':'#ff7a8a';SFX[win?'coin':'miss']();pot=[];phase='take';pt=.8*(auto?.2:1)};
    const warDraw=()=>{if(!me.length||!op.length){const w=me.length?me:op;w.push(...shuf(pot.slice()));finish();phase='over';return}
      for(const H of [me,op]){if(H.length>1){pot.push(H.shift());downs++}}
      pc=me.shift();oc=op.shift();pot.push(pc,oc);phase='show';pt=.85*(auto?.2:1)};
    puzAct=k=>{if(over||paused)return;if(k==='flip')flip();else if(k==='auto')auto=!auto};
    ptrAct=(px,py)=>{if(px>=W-96&&px<=W-8&&py>=338&&py<=356){auto=!auto;return}flip()};
    step=dt=>{t+=dt;
      if(tm>0){tm-=dt;if(tm<=0){over=true;run.stop();arcEnd(id,endG,Math.max(100,me.length*60+(endG?500:0)-rounds*3),endMsg);return}}
      if(pt>0){pt-=dt;if(pt<=0){if(phase==='show')resolve();else if(phase==='war')warDraw();else if(phase==='take'){phase='ready';pc=oc=null;if(!me.length||!op.length||rounds>=MAXR)finish()}}}
      if(auto&&phase==='ready'&&mode==='play'){autoT-=dt;if(autoT<=0){autoT=.05;flip()}}
      c.fillStyle=K.TH.felt2;c.fillRect(0,0,W,H);c.fillStyle=K.TH.felt;c.fillRect(0,22,W,H-22);
      c.font='bold 13px monospace';c.textAlign='left';c.fillStyle='#e8ecff';c.fillText('BATAILLE',10,16);c.textAlign='right';c.fillStyle=K.TH.txt;c.fillText('Manche '+rounds+' / '+MAXR,W-10,16);
      const pile=(x,y,n,lab)=>{if(n>0){drawCard(x+3,y+3,{up:false});drawCard(x,y,{up:false})}else{c.strokeStyle=K.TH.line;c.strokeRect(x+.5,y+.5,43,59)}c.fillStyle='#e8ecff';c.font='bold 12px monospace';c.textAlign='left';c.fillText(lab,x+54,y+24);c.fillStyle=K.TH.txt;c.font='11px monospace';c.fillText(n+' cartes',x+54,y+40)};
      pile(18,34,op.length,'Adversaire');pile(18,262,me.length,'Toi');
      const big=(x,y,cd,k)=>{c.save();c.translate(x,y);c.scale(k,k);drawCard(0,0,cd);c.restore()};
      const cx=Math.round(W/2-31);
      if(phase!=='ready'&&pc!=null){const flipk=phase==='show'?Math.min(1,(.85-pt)/.25):1;
        big(cx,78,{c:oc,up:true},1.4);big(cx,178,{c:pc,up:true},1.4);
        if(downs>0){for(let i=0;i<Math.min(downs,6);i++){big(cx-78+i*5,110+i*3,{up:false},.8);big(cx+93+i*5,210+i*3,{up:false},.8)}c.fillStyle='#ffe066';c.font='bold 11px monospace';c.textAlign='center';c.fillText('+'+downs*2+' cartes cachées',W/2,168)}}
      else{big(cx,78,{up:false},1.4);big(cx,178,{up:false},1.4);c.fillStyle='rgba(11,13,34,.55)';c.fillRect(cx-40,258,142,22);c.fillStyle='#e8ecff';c.font='bold 11px monospace';c.textAlign='center';c.fillText(mode==='play'?'Clique ou Espace : retourner':'',W/2,273)}
      c.textAlign='center';c.fillStyle=msgC;c.font='bold 14px monospace';c.fillText(msg,W/2,H/2-7);
      c.fillStyle='#10143a';c.fillRect(W-96,338,88,18);c.fillStyle=auto?'#4be07a':'#f4bf4f';c.fillRect(W-96,338,88,2);c.font='bold 11px monospace';c.fillText('Auto (A) '+(auto?'ON':'OFF'),W-52,351);
      c.fillStyle=K.TH.txt;c.font='10px monospace';c.textAlign='left';c.fillText('Batailles : '+wars,10,351);c.textAlign='left'};
  }else if(id==='slots'){
    const SYM=[{w:28,m:8},{w:24,m:12},{w:20,m:20},{w:14,m:30},{w:9,m:60},{w:5,m:150}];
    const pick=()=>{let r=Math.random()*100,i=0;for(;i<5;i++){r-=SYM[i].w;if(r<0)break}return i};
    let bi=Math.min(4,state.cbet||0),res=[[0,1,2],[1,2,3],[2,3,4]],spin=false,st=[1,1,1],tt=0,t=0,msg='Tire la poignée !',msgC='#e8ecff',lastWin=0,fl=0,la=0,drag=false,pull=0;
    const LPX=324,LPY=142,LL=56,lball=()=>[LPX+14*Math.sin(la),LPY-LL*Math.cos(la)];
    const startPull=()=>{if(spin||pull||drag)return;if(state.coins<bet()){msg='Pas assez de pièces';msgC='#ff7a8a';SFX.miss();return}pull=1};
    run.pay=()=>0;
    const bet=()=>BETS[bi];
    const doSpin=()=>{if(spin)return;if(state.coins<bet()){msg='Pas assez de pièces';msgC='#ff7a8a';SFX.miss();return}casPay(-bet());spin=true;tt=0;st=[0,0,0];res=res.map(()=>[pick(),pick(),pick()]);lastWin=0;msg='';SFX.clack();SFX.roll(1.85)};
    const symC=(i,cx,cy)=>{c.lineWidth=2;
      if(i===0){c.strokeStyle='#3a7a2a';c.beginPath();c.moveTo(cx-7,cy+4);c.quadraticCurveTo(cx-4,cy-10,cx+3,cy-14);c.moveTo(cx+7,cy+6);c.quadraticCurveTo(cx+6,cy-8,cx+3,cy-14);c.stroke();c.fillStyle='#4be07a';c.beginPath();c.ellipse(cx+8,cy-12,7,3,-.3,0,6.283);c.fill();c.fillStyle='#d93a4e';c.beginPath();c.arc(cx-8,cy+8,8,0,6.283);c.fill();c.beginPath();c.arc(cx+8,cy+10,8,0,6.283);c.fill();c.fillStyle='rgba(255,255,255,.5)';c.fillRect(cx-11,cy+4,3,3);c.fillRect(cx+5,cy+6,3,3)}
      else if(i===1){c.fillStyle='#ffd23f';c.beginPath();c.moveTo(cx-17,cy);c.quadraticCurveTo(cx-8,cy-14,cx+8,cy-11);c.lineTo(cx+17,cy-3);c.lineTo(cx+9,cy+11);c.quadraticCurveTo(cx-8,cy+14,cx-17,cy);c.fill();c.fillStyle='#fff3a0';c.fillRect(cx-8,cy-7,9,3);c.strokeStyle='#c89a10';c.stroke()}
      else if(i===2){c.fillStyle='#f4bf4f';c.beginPath();c.moveTo(cx-15,cy+11);c.quadraticCurveTo(cx-14,cy-2,cx-10,cy-8);c.quadraticCurveTo(cx,cy-18,cx+10,cy-8);c.quadraticCurveTo(cx+14,cy-2,cx+15,cy+11);c.closePath();c.fill();c.fillStyle='#ffe9a0';c.fillRect(cx-8,cy-8,4,14);c.fillStyle='#c8942a';c.fillRect(cx-16,cy+9,32,4);c.fillStyle='#7a5a10';c.beginPath();c.arc(cx,cy+15,3.5,0,6.283);c.fill()}
      else if(i===3){c.fillStyle='#ffd23f';c.fillRect(cx-21,cy-11,42,22);c.fillStyle='#10143a';c.fillRect(cx-19,cy-9,38,18);c.fillStyle='#ffd23f';c.font='bold 15px monospace';c.textAlign='center';c.fillText('BAR',cx,cy+5)}
      else if(i===4){c.fillStyle='#58d8ff';c.beginPath();c.moveTo(cx-15,cy-4);c.lineTo(cx-8,cy-13);c.lineTo(cx+8,cy-13);c.lineTo(cx+15,cy-4);c.lineTo(cx,cy+14);c.closePath();c.fill();c.strokeStyle='#e6fbff';c.lineWidth=1.3;c.beginPath();c.moveTo(cx-15,cy-4);c.lineTo(cx+15,cy-4);c.moveTo(cx-8,cy-13);c.lineTo(cx-4,cy-4);c.lineTo(cx,cy+14);c.moveTo(cx+8,cy-13);c.lineTo(cx+4,cy-4);c.lineTo(cx,cy+14);c.stroke()}
      else{c.font='bold 38px monospace';c.textAlign='center';c.lineWidth=4;c.strokeStyle='#fff';c.strokeText('7',cx,cy+13);c.fillStyle='#e0354a';c.fillText('7',cx,cy+13)}};

    const TH=SLOT_TH[Math.min(SLOT_TH.length-1,state.slotTh||0)],THI=SLOT_TH.indexOf(TH);
    const DR=slotSyms(c);
    const sym=(i,cx,cy)=>{c.textAlign='center';if(THI===0)symC(i,cx,cy);else{DR[THI][i](cx,cy);c.lineWidth=1}};
    puzAct=k=>{if(over||paused)return;if(k==='spin')startPull();else if(k==='up'&&!spin){bi=Math.min(4,bi+1);state.cbet=bi;SFX.blip(500,.03)}else if(k==='down'&&!spin){bi=Math.max(0,bi-1);state.cbet=bi;SFX.blip(400,.03)}};
    ptrMove=(px,py)=>{if(!drag)return;la=Math.acos(Math.max(-.72,Math.min(1,(LPY-py)/LL)))};
    ptrUp=()=>{if(!drag)return;drag=false;if(la>1.9&&!spin){doSpin();pull=2}else if(la<.35)startPull()};
    ptrAct=(px,py)=>{const [bx,by]=lball();if(!spin&&!pull&&(px-bx)*(px-bx)+(py-by)*(py-by)<=400){drag=true;SFX.blip(200,.03);return}if(casIn(px,py,W/2-60,276,120,24)){startPull();return}if(!spin){const k=casChipHit(px,py,326);if(k>=0){bi=k;state.cbet=k;save(true);SFX.blip(500,.03)}}};
    step=dt=>{t+=dt;if(fl>0)fl-=dt;
      if(pull===1){la+=9*dt;if(la>=2.4){la=2.4;doSpin();pull=2}}else if(pull===2||(!drag&&la>0)){la-=5*dt;if(la<=0){la=0;pull=0}}
      if(spin){tt+=dt;const ST=[.8,1.3,1.8];for(let r=0;r<3;r++)if(!st[r]&&tt>=ST[r]){st[r]=1;SFX.clack()}
        if(st.every(x=>x)){spin=false;const m=[res[0][1],res[1][1],res[2][1]];let mult=0;if(m[0]===m[1]&&m[1]===m[2])mult=SYM[m[0]].m;else if(m.filter(x=>x===0).length===2)mult=1.5;
          const pay=Math.round(bet()*mult);if(pay>0){casPay(pay);lastWin=pay;fl=1.4;msg='Gagné ! +'+pay+' pièces (×'+mult+')';msgC='#4be07a';SFX[mult>=30?'heart':'coin']()}else{msg='Perdu… −'+bet()+' pièces';msgC='#ff7a8a';SFX.miss()}}}
      c.fillStyle=TH.bg;c.fillRect(0,0,W,H);c.fillStyle=TH.bg2;c.fillRect(0,22,W,H-22);casHead(c,W,'MACHINE À SOUS');thDecor(c,THI,t,W,H);
      c.save();c.translate(-20,0);c.fillStyle=TH.cab;c.fillRect(34,50,292,176);c.fillStyle=TH.trim;c.fillRect(34,50,292,3);c.fillStyle=TH.inner;c.fillRect(44,62,272,152);
      for(let r=0;r<3;r++){const x=52+r*86;c.fillStyle=TH.paper;c.fillRect(x,66,76,144);c.fillStyle=TH.dark?'rgba(0,0,0,.3)':'rgba(0,0,0,.12)';c.fillRect(x,66,76,10);c.fillRect(x,200,76,10);
        c.save();c.beginPath();c.rect(x,66,76,144);c.clip();
        if(st[r]){for(let k=0;k<3;k++)sym(res[r][k],x+38,66+24+k*48)}
        else{const sc=tt*900,o=sc%48,base=Math.floor(sc/48);for(let k=-1;k<3;k++){const q=base-k;sym(((q*7+r*3)%6+6)%6,x+38,66+24+k*48+o)}}
        c.restore()}
      c.strokeStyle=fl>0&&Math.floor(t*8)%2?'#ffd23f':'#e0354a';c.lineWidth=3;c.beginPath();c.moveTo(44,138);c.lineTo(316,138);c.stroke();c.restore();
      {c.fillStyle='#5a1020';c.fillRect(LPX-14,LPY-26,26,52);c.fillStyle='#ffd23f';c.fillRect(LPX-14,LPY-26,26,3);c.fillStyle='#10143a';c.fillRect(LPX-4,LPY-18,8,36);c.fillStyle='#c4cbe6';c.beginPath();c.arc(LPX,LPY,7,0,6.283);c.fill();c.fillStyle='#8f96c8';c.beginPath();c.arc(LPX,LPY,3,0,6.283);c.fill();
       const [bx,by]=lball(),rr=9+3*Math.sin(la/2.4*Math.PI/2);c.strokeStyle='#6a7090';c.lineWidth=7;c.lineCap='round';c.beginPath();c.moveTo(LPX,LPY);c.lineTo(bx,by);c.stroke();c.strokeStyle='#d9deef';c.lineWidth=4;c.beginPath();c.moveTo(LPX,LPY);c.lineTo(bx,by);c.stroke();c.lineCap='butt';
       c.fillStyle='#a8182c';c.beginPath();c.arc(bx,by,rr+1.5,0,6.283);c.fill();c.fillStyle='#e0354a';c.beginPath();c.arc(bx,by,rr,0,6.283);c.fill();c.fillStyle='rgba(255,255,255,.55)';c.beginPath();c.arc(bx-rr*.3,by-rr*.3,rr*.28,0,6.283);c.fill();
       if(!spin&&!pull&&!drag&&la===0){c.fillStyle='#8f96c8';c.font='9px monospace';c.textAlign='center';c.fillText('tire ↓',LPX+6,LPY+44)}}
      c.textAlign='center';c.font='bold 13px monospace';c.fillStyle=msgC;c.fillText(msg,W/2,242);
      c.fillStyle='#8f96c8';c.font='9px monospace';{const N=TH.nm;c.fillText(N[0]+' ×8 · '+N[1]+' ×12 · '+N[2]+' ×20 · '+N[3]+' ×30',W/2,258);c.fillText(N[4]+' ×60 · '+N[5]+' ×150 · 2 '+N[0].toLowerCase()+' ×1,5',W/2,269)}
      casBtn(c,W/2-60,276,120,24,spin||pull?'…':'LANCER (Espace)','#4be07a',spin||pull);
      c.fillStyle='#e8ecff';c.font='bold 11px monospace';c.fillText('Mise : '+bet()+' pièces',W/2,316);casChips(c,336,bi,spin);c.textAlign='left'};
  }else if(id==='roul'){
    const TH=SLOT_TH[Math.min(SLOT_TH.length-1,state.rlTh||0)],THI=SLOT_TH.indexOf(TH),DR=slotSyms(c);
    const med=(i,x,y,sc)=>{c.save();c.translate(x,y);c.scale(sc,sc);c.fillStyle=TH.trim;c.beginPath();c.arc(0,0,23,0,6.283);c.fill();c.fillStyle=TH.paper;c.beginPath();c.arc(0,0,21,0,6.283);c.fill();c.beginPath();c.arc(0,0,21,0,6.283);c.clip();if(THI===0){c.fillStyle=i%2?'#10143a':'#d93a4e';c.font='bold 26px monospace';c.textAlign='center';c.fillText(['♥','♠','♦','♣','♥','♠'][i],0,9)}else DR[THI][i](0,0);c.restore()};
    const RED=new Set([1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36]);
    let bi=Math.min(4,state.cbet||0),bets={},hist=[],cur=null,spin=false,tt=0,t=0,msg='Place tes mises',msgC='#e8ecff',shown=0,sp=0,wBase=0,wLast=0,landed=false,clk=0,lastB=0;
    const SEQ=[0,32,15,19,4,21,2,25,17,34,6,27,13,36,11,30,8,23,10,5,24,16,33,1,20,14,31,9,22,18,29,7,28,12,35,3,26],AL=Math.PI*2/37,T2=4.6,TS=6.3,CX=180,CY=172;
    run.pay=()=>0;
    const TX=24,TY=70,CWd=24,CHd=26;
    const tot=()=>Object.values(bets).reduce((a,b)=>a+b,0);
    const clr=n=>n===0?'#2aa860':RED.has(n)?'#d93a4e':'#1b1f4a';
    const cells=[];cells.push({k:'n0',x:TX,y:TY,w:CWd,h:CHd*3,l:'0',col:'#2aa860'});
    for(let col=0;col<12;col++)for(let r=0;r<3;r++){const n=3*col+(3-r);cells.push({k:'n'+n,x:TX+CWd+col*CWd,y:TY+r*CHd,w:CWd,h:CHd,l:String(n),col:clr(n)})}
    ['1re douzaine','2e douzaine','3e douzaine'].forEach((l,i)=>cells.push({k:'d'+i,x:TX+CWd+i*96,y:TY+CHd*3+3,w:96,h:22,l,col:TH.inner}));
    [['1-18','h0'],['PAIR','e0'],['ROUGE','r0'],['NOIR','r1'],['IMPAIR','e1'],['19-36','h1']].forEach(([l,k],i)=>cells.push({k,x:TX+CWd+i*48,y:TY+CHd*3+28,w:48,h:22,l,col:k==='r0'?'#d93a4e':k==='r1'?'#1b1f4a':TH.inner}));
    const win=(k,n)=>{if(k[0]==='n')return +k.slice(1)===n?(n===0?50:36):0;if(n===0)return 0;if(k[0]==='d')return Math.floor((n-1)/12)===+k[1]?5:0;if(k[0]==='h')return (n<=18?0:1)===+k[1]?2.5:0;if(k[0]==='e')return (n%2===0?0:1)===+k[1]?2.5:0;if(k[0]==='r')return (RED.has(n)?0:1)===+k[1]?2.5:0;return 0};
    const doSpin=()=>{if(spin)return;if(!tot()){msg='Pose au moins une mise';msgC='#ffe066';SFX.miss();return}casPay(-tot());spin=true;tt=0;cur=Math.floor(Math.random()*37);sp=0;msg='';landed=false;clk=0;lastB=0;wBase=wLast;SFX.clack();SFX.roll(3.6)};
    puzAct=k=>{if(over||paused)return;if(k==='spin')doSpin();else if(k==='clear'&&!spin){bets={};SFX.blip(250,.04)}};
    ptrAct=(px,py,btn)=>{if(spin)return;if(btn===2){for(const ce of cells)if(casIn(px,py,ce.x,ce.y,ce.w,ce.h)){if(!bets[ce.k])return;bets[ce.k]=Math.max(0,bets[ce.k]-BETS[bi]);if(!bets[ce.k])delete bets[ce.k];SFX.blip(380,.03);return}return}if(casIn(px,py,W-100,324,90,22)){doSpin();return}if(casIn(px,py,10,324,90,22)){bets={};SFX.blip(250,.04);return}
      const k=casChipHit(px,py,300);if(k>=0){bi=k;state.cbet=k;save(true);SFX.blip(500,.03);return}
      for(const ce of cells)if(casIn(px,py,ce.x,ce.y,ce.w,ce.h)){if(tot()+BETS[bi]>state.coins){msg='Pas assez de pièces';msgC='#ff7a8a';SFX.miss();return}bets[ce.k]=(bets[ce.k]||0)+BETS[bi];SFX.blip(560,.03);return}};
    step=dt=>{t+=dt;
      if(spin){tt+=dt;{const u=tt/T2;if(u>.72&&u<1&&tt-lastB>.2&&clk<5){clk++;lastB=tt;SFX.clack()}}
        if(tt>=TS){spin=false;wLast=wBase+2.2*6*(1-Math.exp(-TS/6))}
        else if(!landed&&tt>=T2){landed=true;SFX.clack();shown=cur;hist.unshift(cur);if(hist.length>10)hist.pop();let ret=0;for(const k in bets)ret+=bets[k]*win(k,cur);ret=Math.round(ret);const stake=tot();
          if(ret>0){casPay(ret);msg='Le '+cur+' ! Gain '+ret+' (net '+(ret-stake>=0?'+':'')+(ret-stake)+')';msgC=ret>=stake?'#4be07a':'#ffe066';SFX.coin()}else{msg='Le '+cur+'… perdu −'+stake;msgC='#ff7a8a';SFX.miss()}bets={}}}
      c.fillStyle=TH.bg;c.fillRect(0,0,W,H);c.fillStyle=TH.bg2;c.fillRect(0,22,W,H-22);casHead(c,W,'ROULETTE');thDecor(c,THI,t,W,H);
      if(spin){const w=wBase+2.2*6*(1-Math.exp(-tt/6)),idx=SEQ.indexOf(cur),pa=idx*AL-Math.PI/2,u=Math.min(1,tt/T2),rel=pa+3*Math.PI*2*Math.pow(1-u,3),s2=Math.max(0,Math.min(1,(u-.72)/.28)),ss=s2*s2*(3-2*s2),rr=104-18*ss+(s2>0&&s2<1?4*(1-s2)*Math.abs(Math.sin(s2*9)):0),ba=w+rel;
        c.fillStyle=TH.trim;c.beginPath();c.arc(CX,CY,129,0,6.283);c.fill();c.fillStyle=TH.cab;c.beginPath();c.arc(CX,CY,125,0,6.283);c.fill();c.fillStyle='rgba(0,0,0,.28)';c.beginPath();c.arc(CX,CY,118,0,6.283);c.fill();c.fillStyle=TH.inner;c.beginPath();c.arc(CX,CY,112,0,6.283);c.fill();[[34,58],[326,58],[34,300],[326,300]].forEach(([x,y],q)=>med(THI===0?[0,1,2,3][q]:[1,5,4,3][q],x,y,.8));
        for(let i=0;i<37;i++){const n=SEQ[i],a0=w+i*AL-AL/2-Math.PI/2;c.fillStyle=n===0?'#2aa860':RED.has(n)?'#d93a4e':'#15162e';c.beginPath();c.arc(CX,CY,96,a0,a0+AL);c.arc(CX,CY,70,a0+AL,a0,true);c.closePath();c.fill();c.strokeStyle='#d8c080';c.lineWidth=.7;c.stroke();const a=w+i*AL-Math.PI/2;c.save();c.translate(CX+Math.cos(a)*83,CY+Math.sin(a)*83);c.rotate(a+Math.PI/2);c.fillStyle='#fff';c.font='bold 8px monospace';c.textAlign='center';c.fillText(n,0,3);c.restore()}
        c.fillStyle=TH.trim;c.beginPath();c.arc(CX,CY,68,0,6.283);c.fill();c.fillStyle=TH.inner;c.beginPath();c.arc(CX,CY,62,0,6.283);c.fill();c.fillStyle=TH.cab;c.beginPath();c.arc(CX,CY,50,0,6.283);c.fill();c.fillStyle='rgba(0,0,0,.35)';c.beginPath();c.arc(CX,CY,50,0,6.283);c.fill();
        for(let k=0;k<4;k++){const a=w+k*Math.PI/2;c.strokeStyle=TH.trim;c.lineWidth=4;c.lineCap='round';c.beginPath();c.moveTo(CX,CY);c.lineTo(CX+Math.cos(a)*44,CY+Math.sin(a)*44);c.stroke();c.fillStyle=TH.trim;c.beginPath();c.arc(CX+Math.cos(a)*44,CY+Math.sin(a)*44,4,0,6.283);c.fill()}c.lineCap='butt';c.fillStyle='#e8c860';c.beginPath();c.arc(CX,CY,9,0,6.283);c.fill();c.fillStyle='#fff3a0';c.beginPath();c.arc(CX-2,CY-2,3,0,6.283);c.fill();
        const bx=CX+Math.cos(ba)*rr,by=CY+Math.sin(ba)*rr;c.fillStyle='rgba(0,0,0,.4)';c.beginPath();c.arc(bx+1.5,by+2,4.5,0,6.283);c.fill();c.fillStyle='#f4f4f4';c.beginPath();c.arc(bx,by,4.5,0,6.283);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(bx-1.4,by-1.4,1.5,0,6.283);c.fill();
        c.textAlign='center';if(landed){c.fillStyle=cur===0?'#4be07a':RED.has(cur)?'#ff6a7a':'#e8ecff';c.font='bold 16px monospace';c.fillText(cur+' · '+(cur===0?'VERT':RED.has(cur)?'ROUGE':'NOIR'),W/2,322);c.fillStyle=msgC;c.font='bold 11px monospace';c.fillText(msg,W/2,342)}else{c.fillStyle='#ffe066';c.font='bold 13px monospace';c.fillText(tt<1.2?'Les jeux sont faits…':'Rien ne va plus…',W/2,326)}c.textAlign='left';return}
      c.fillStyle='#10143a';c.beginPath();c.arc(40,44,19,0,6.283);c.fill();c.fillStyle=cur===null?'#1f2a60':clr(spin?shown:cur);c.beginPath();c.arc(40,44,16,0,6.283);c.fill();c.fillStyle='#fff';c.font='bold 17px monospace';c.textAlign='center';c.fillText(cur===null?'?':String(spin?shown:cur),40,50);
      hist.forEach((n,i)=>{c.fillStyle=clr(n);c.fillRect(74+i*18,34,16,16);c.fillStyle='#fff';c.font='bold 9px monospace';c.textAlign='center';c.fillText(n,82+i*18,45)});
      c.textAlign='left';c.fillStyle=msgC;c.font='bold 11px monospace';c.fillText(msg,74,28+0);
      for(const ce of cells){c.fillStyle=ce.col;c.fillRect(ce.x+1,ce.y+1,ce.w-2,ce.h-2);c.strokeStyle=TH.trim;c.lineWidth=1;c.strokeRect(ce.x+.5,ce.y+.5,ce.w,ce.h);c.fillStyle='#fff';c.font=(ce.w>30?'bold 10px':'bold 10px')+' monospace';c.textAlign='center';c.fillText(ce.l,ce.x+ce.w/2,ce.y+ce.h/2+4)
        if(bets[ce.k]){c.fillStyle=BETS.includes(bets[ce.k])?CHIPC[bets[ce.k]]:'#ffd23f';c.beginPath();c.arc(ce.x+ce.w/2,ce.y+ce.h/2,9,0,6.283);c.fill();c.strokeStyle='#fff';c.lineWidth=1.5;c.beginPath();c.arc(ce.x+ce.w/2,ce.y+ce.h/2,7,0,6.283);c.stroke();c.fillStyle='#10143a';c.font='bold 8px monospace';c.fillText(bets[ce.k],ce.x+ce.w/2,ce.y+ce.h/2+3)}}
      c.fillStyle='#8fc8b0';c.font='10px monospace';c.textAlign='center';c.fillText('Numéro ×36 · 0 ×50 · douzaine ×5 · autres ×2,5',W/2,TY+CHd*3+66);
      c.fillStyle='#e8ecff';c.font='bold 11px monospace';c.fillText('Mise totale : '+tot()+' · chip : '+BETS[bi],W/2,TY+CHd*3+84);c.fillStyle='#8fc8b0';c.font='9px monospace';c.fillText('Clic droit sur une case : retire le jeton choisi',W/2,TY+CHd*3+98);for(let q=0;q<6;q++)med(q,40+q*56,270,.6);
      casChips(c,300,bi,spin);casBtn(c,10,324,90,22,'EFFACER (C)','#ff7a8a',spin);casBtn(c,W-100,324,90,22,'LANCER (Espace)','#4be07a',spin);c.textAlign='left'};
  }else if(id==='bj'){
    const K=cardKit(c,Math.min(DECKS.length-1,state.deck||0),44,60),{drawCard,rank}=K;
    let shoe=[],bi=Math.min(4,state.cbet||0),ph='bet',P=[],D=[],betT=0,msg='Fais ta mise',msgC='#e8ecff',dT=0,t=0,canDbl=false;
    run.pay=()=>0;
    const TH=SLOT_TH[Math.min(SLOT_TH.length-1,state.bjTh||0)],THI=SLOT_TH.indexOf(TH),DR=slotSyms(c);
    const med=(i,x,y,sc)=>{c.save();c.translate(x,y);c.scale(sc,sc);c.fillStyle=TH.trim;c.beginPath();c.arc(0,0,23,0,6.283);c.fill();c.fillStyle=TH.paper;c.beginPath();c.arc(0,0,21,0,6.283);c.fill();c.beginPath();c.arc(0,0,21,0,6.283);c.clip();if(THI===0){c.fillStyle=i%2?'#10143a':'#d93a4e';c.font='bold 26px monospace';c.textAlign='center';c.fillText(['♥','♠','♦','♣','♥','♠'][i],0,9)}else DR[THI][i](0,0);c.restore()};
    const newShoe=()=>{shoe=[];for(let d=0;d<4;d++)for(let i=0;i<52;i++)shoe.push(i);for(let i=shoe.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[shoe[i],shoe[j]]=[shoe[j],shoe[i]]}};newShoe();
    const draw=up=>{if(shoe.length<20)newShoe();return {c:shoe.pop(),up:up!==false}};
    const val=cs=>{let v=0,a=0;cs.forEach(x=>{const r=rank(x.c);if(r===0){a++;v+=11}else v+=Math.min(10,r+1)});while(v>21&&a>0){v-=10;a--}return v};
    const end=(ret,m,col)=>{ph='done';D.forEach(x=>x.up=true);if(ret>0)casPay(ret);msg=m;msgC=col;SFX[ret>betT?'heart':ret>0?'coin':'miss']()};
    const deal=()=>{if(ph!=='bet'&&ph!=='done')return;if(state.coins<BETS[bi]){msg='Pas assez de pièces';msgC='#ff7a8a';SFX.miss();return}
      betT=BETS[bi];casPay(-betT);P=[draw(),draw()];D=[draw(),draw(false)];canDbl=true;msg='';SFX.blip(420,.04);
      const pv=val(P),dv=val(D.map(x=>({c:x.c})));
      if(pv===21){if(dv===21)end(betT,'Égalité, deux blackjacks','#ffe066');else end(Math.round(betT*2.5),'BLACKJACK ! +'+(Math.round(betT*2.5)-betT),'#4be07a')}else ph='play'};
    const stand=()=>{ph='dealer';D.forEach(x=>x.up=true);dT=.5};
    const hit=()=>{if(ph!=='play')return;canDbl=false;P.push(draw());SFX.blip(480,.04);const v=val(P);if(v>21)end(0,'Tu dépasses 21 ! −'+betT,'#ff7a8a');else if(v===21)stand()};
    const dbl=()=>{if(ph!=='play'||!canDbl||state.coins<betT)return;casPay(-betT);betT*=2;P.push(draw());SFX.blip(480,.04);if(val(P)>21)end(0,'Tu dépasses 21 ! −'+betT,'#ff7a8a');else stand()};
    puzAct=k=>{if(over||paused)return;if(k==='deal')deal();else if(k==='hit')hit();else if(k==='stand'&&ph==='play')stand();else if(k==='dbl')dbl()};
    ptrAct=(px,py)=>{if(ph==='bet'||ph==='done'){const k=casChipHit(px,py,326);if(k>=0){bi=k;state.cbet=k;save(true);SFX.blip(500,.03);return}if(casIn(px,py,W/2-70,274,140,28))deal();return}
      if(ph==='play'){if(casIn(px,py,10,300,110,28))hit();else if(casIn(px,py,125,300,110,28))stand();else if(casIn(px,py,240,300,110,28))dbl()}};
    step=dt=>{t+=dt;
      if(ph==='dealer'){dT-=dt;if(dT<=0){const dv=val(D);if(dv<17){D.push(draw());SFX.blip(440,.04);dT=.55}else{const pv=val(P);if(dv>21)end(betT*2,'La banque dépasse ! +'+betT,'#4be07a');else if(pv>dv)end(betT*2,'Tu gagnes ! +'+betT,'#4be07a');else if(pv===dv)end(betT,'Égalité, mise rendue','#ffe066');else end(0,'La banque gagne −'+betT,'#ff7a8a')}}}
      c.fillStyle=TH.bg;c.fillRect(0,0,W,H);c.fillStyle=TH.bg2;c.fillRect(0,22,W,H-22);casHead(c,W,'BLACKJACK');thDecor(c,THI,t,W,H);c.strokeStyle=TH.trim;c.globalAlpha=.5;c.lineWidth=1;c.beginPath();c.moveTo(24,141);c.lineTo(W-24,141);c.stroke();c.globalAlpha=1;for(let q=0;q<6;q++)med(q,50+q*52,141,.5);
      const hand=(cs,y)=>{const x0=Math.round(W/2-(cs.length*28+16)/2);cs.forEach((x,i)=>drawCard(x0+i*28,y,x))};
      c.fillStyle=K.TH.txt;c.font='bold 11px monospace';c.textAlign='left';c.fillText('Banque'+(D.length&&D.every(x=>x.up)?' : '+val(D):''),14,46);c.fillText('Toi'+(P.length?' : '+val(P):''),14,172);
      hand(D,52);hand(P,178);
      c.textAlign='center';c.fillStyle=msgC;c.font='bold 14px monospace';c.fillText(msg,W/2,262);
      if(ph==='bet'||ph==='done'){casBtn(c,W/2-70,274,140,28,ph==='bet'?'DISTRIBUER (Espace)':'REJOUER (Espace)','#4be07a');c.fillStyle='#e8ecff';c.font='bold 11px monospace';c.textAlign='center';c.fillText('Mise : '+BETS[bi]+' pièces',W/2,316);casChips(c,336,bi,false)}
      else if(ph==='play'){casBtn(c,10,300,110,28,'CARTE (C)');casBtn(c,125,300,110,28,'RESTER (R)');casBtn(c,240,300,110,28,'DOUBLER (D)','#a07aff',!canDbl||state.coins<betT);c.fillStyle='#e8ecff';c.font='11px monospace';c.textAlign='center';c.fillText('Mise en jeu : '+betT,W/2,346)}
      c.textAlign='left'};
  }else if(id==='hilo'){
    const RN=['A','2','3','4','5','6','7','8','9','10','J','Q','K'];
    const K=cardKit(c,0,44,60),{drawCard}=K;
    let bi=Math.min(4,state.cbet||0),ph='bet',card=0,prev=null,pot=0,betT=0,streak=0,msg='Fais ta mise',msgC='#e8ecff',t=0,fl=0;
    run.pay=()=>0;
    const TH=SLOT_TH[Math.min(SLOT_TH.length-1,state.hlTh||0)],THI=SLOT_TH.indexOf(TH),DR=slotSyms(c);
    const med=(i,x,y,sc)=>{c.save();c.translate(x,y);c.scale(sc,sc);c.fillStyle=TH.trim;c.beginPath();c.arc(0,0,23,0,6.283);c.fill();c.fillStyle=TH.paper;c.beginPath();c.arc(0,0,21,0,6.283);c.fill();c.beginPath();c.arc(0,0,21,0,6.283);c.clip();if(THI===0){c.fillStyle=i%2?'#10143a':'#d93a4e';c.font='bold 26px monospace';c.textAlign='center';c.fillText(['♥','♠','♦','♣','♥','♠'][i],0,9)}else DR[THI][i](0,0);c.restore()};
    const rk=x=>x%13,rnd=()=>Math.floor(Math.random()*52);
    const pH=()=>(12-rk(card))/13,pL=()=>rk(card)/13,mul=p=>p>0?Math.round(.95/p*100)/100:0;
    const start=()=>{if(ph==='play')return;if(state.coins<BETS[bi]){msg='Pas assez de pièces';msgC='#ff7a8a';SFX.miss();return}betT=BETS[bi];casPay(-betT);pot=betT;streak=0;card=rnd();prev=null;ph='play';msg='Plus haut ou plus bas ?';msgC='#e8ecff';SFX.blip(420,.04)};
    const guess=hi=>{if(ph!=='play')return;const p=hi?pH():pL();if(p<=0)return;const nx=rnd(),a=rk(card),b=rk(nx),ok=hi?b>a:b<a;prev=card;card=nx;
      if(ok){pot=Math.round(pot*mul(p));streak++;msg='Bonne réponse ! Pot : '+pot;msgC='#4be07a';SFX.coin()}else{ph='lost';msg=(b===a?'Égalité = perdu':'Raté')+'… −'+betT;msgC='#ff7a8a';pot=0;SFX.miss()}};
    const cash=()=>{if(ph!=='play'||!streak)return;casPay(pot);ph='won';msg='Encaissé : +'+(pot-betT)+' pièces';msgC='#4be07a';SFX.heart()};
    puzAct=k=>{if(over||paused)return;if(k==='space'){if(ph==='play')cash();else start()}else if(k==='start')start();else if(k==='hi')guess(true);else if(k==='lo')guess(false);else if(k==='cash')cash()};
    ptrAct=(px,py)=>{if(ph!=='play'){const k=casChipHit(px,py,326);if(k>=0){bi=k;state.cbet=k;save(true);SFX.blip(500,.03);return}if(casIn(px,py,W/2-70,274,140,28))start();return}
      if(casIn(px,py,20,250,150,30))guess(true);else if(casIn(px,py,190,250,150,30))guess(false);else if(casIn(px,py,W/2-70,292,140,28))cash()};
    step=dt=>{t+=dt;c.fillStyle=TH.bg;c.fillRect(0,0,W,H);c.fillStyle=TH.bg2;c.fillRect(0,22,W,H-22);casHead(c,W,'PLUS OU MOINS');thDecor(c,THI,t,W,H);c.strokeStyle=TH.trim;c.globalAlpha=.5;c.lineWidth=1;c.beginPath();c.moveTo(24,227);c.lineTo(W-24,227);c.stroke();c.globalAlpha=1;for(let q=0;q<6;q++)med(q,50+q*52,227,.5);
      if(prev!==null&&ph!=='bet'){c.save();c.globalAlpha=.55;c.translate(70,60);c.scale(1.1,1.1);drawCard(0,0,{c:prev,up:true});c.restore();c.fillStyle=K.TH.txt;c.font='10px monospace';c.textAlign='center';c.fillText('précédente',92,140)}
      c.save();c.translate(W/2-46,50);c.scale(1.9,1.9);drawCard(0,0,{c:card,up:ph!=='bet'});c.restore();
      c.textAlign='center';c.fillStyle=msgC;c.font='bold 13px monospace';c.fillText(msg,W/2,184);
      if(ph==='play'){c.fillStyle='#e8ecff';c.font='bold 12px monospace';c.fillText('Pot : '+pot+' · série : '+streak,W/2,206);
        const ph_=pH(),pl_=pL();casBtn(c,20,250,150,30,'PLUS HAUT ×'+(ph_>0?mul(ph_):'—'),'#4be07a',ph_<=0);casBtn(c,190,250,150,30,'PLUS BAS ×'+(pl_>0?mul(pl_):'—'),'#58a8ff',pl_<=0);casBtn(c,W/2-70,292,140,28,'ENCAISSER (Espace)','#ffd23f',!streak);
        c.fillStyle='#8fc8b0';c.font='10px monospace';c.fillText('↑ plus haut · ↓ plus bas · égalité = perdu',W/2,342)}
      else{casBtn(c,W/2-70,274,140,28,ph==='bet'?'COMMENCER (Espace)':'REJOUER (Espace)','#4be07a');c.fillStyle='#e8ecff';c.font='bold 11px monospace';c.textAlign='center';c.fillText('Mise : '+BETS[bi]+' pièces',W/2,316);casChips(c,336,bi,false)}
      c.textAlign='left'};
  }else if(id==='vpok'){
    const K=cardKit(c,Math.min(DECKS.length-1,state.deck||0),44,60),{drawCard}=K;
    const PT=[['Paire de valets ou mieux',1],['Double paire',2],['Brelan',3],['Quinte',4],['Couleur',6],['Full',9],['Carré',25],['Quinte flush',50],['Quinte flush royale',250]];
    let bi=Math.min(4,state.cbet||0),ph='bet',hand=[],hold=[0,0,0,0,0],deck=[],betT=0,msg='Fais ta mise',msgC='#e8ecff',hit=-1,t=0;
    run.pay=()=>0;
    const TH=SLOT_TH[Math.min(SLOT_TH.length-1,state.vpTh||0)],THI=SLOT_TH.indexOf(TH),DR=slotSyms(c);
    const med=(i,x,y,sc)=>{c.save();c.translate(x,y);c.scale(sc,sc);c.fillStyle=TH.trim;c.beginPath();c.arc(0,0,23,0,6.283);c.fill();c.fillStyle=TH.paper;c.beginPath();c.arc(0,0,21,0,6.283);c.fill();c.beginPath();c.arc(0,0,21,0,6.283);c.clip();if(THI===0){c.fillStyle=i%2?'#10143a':'#d93a4e';c.font='bold 26px monospace';c.textAlign='center';c.fillText(['♥','♠','♦','♣','♥','♠'][i],0,9)}else DR[THI][i](0,0);c.restore()};
    const sh=()=>{deck=Array.from({length:52},(_,i)=>i);for(let i=51;i>0;i--){const j=Math.floor(Math.random()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]]}};
    const ev=h=>{const r=h.map(x=>x%13).sort((a,b)=>a-b),s=h.map(x=>(x/13)|0),fl=s.every(x=>x===s[0]);const cnt={};r.forEach(x=>cnt[x]=(cnt[x]||0)+1);const cv=Object.values(cnt).sort((a,b)=>b-a);
      const uniq=new Set(r).size===5,st=uniq&&(r[4]-r[0]===4||(r[0]===0&&r[1]===9&&r[4]===12));
      if(st&&fl)return r[0]===0&&r[1]===9?8:7;if(cv[0]===4)return 6;if(cv[0]===3&&cv[1]===2)return 5;if(fl)return 4;if(st)return 3;if(cv[0]===3)return 2;if(cv[0]===2&&cv[1]===2)return 1;
      if(cv[0]===2){const pr=+Object.keys(cnt).find(k=>cnt[k]===2);if(pr===0||pr>=10)return 0}return -1};
    const deal=()=>{if(ph==='draw')return;if(state.coins<BETS[bi]){msg='Pas assez de pièces';msgC='#ff7a8a';SFX.miss();return}betT=BETS[bi];casPay(-betT);sh();hand=deck.splice(0,5);hold=[0,0,0,0,0];ph='draw';hit=-1;msg='Choisis les cartes à garder';msgC='#e8ecff';SFX.blip(420,.04)};
    const drawC=()=>{if(ph!=='draw')return;for(let i=0;i<5;i++)if(!hold[i])hand[i]=deck.pop();hit=ev(hand);ph='done';if(hit>=0){const p=betT*PT[hit][1];casPay(p);msg=PT[hit][0]+' ! +'+(p-betT>=0?'+':'')+(p)+' pièces';msgC='#4be07a';SFX[hit>=5?'heart':'coin']()}else{msg='Rien… −'+betT;msgC='#ff7a8a';SFX.miss()}};
    puzAct=k=>{if(over||paused)return;if(k==='space'){if(ph==='draw')drawC();else deal()}else if(typeof k==='number'&&ph==='draw'){hold[k]^=1;SFX.blip(500,.03)}};
    ptrAct=(px,py)=>{if(ph==='draw'){for(let i=0;i<5;i++)if(casIn(px,py,12+i*67,118,60,84)){hold[i]^=1;SFX.blip(500,.03);return}if(casIn(px,py,W/2-70,262,140,28))drawC();return}
      const k=casChipHit(px,py,326);if(k>=0){bi=k;state.cbet=k;save(true);SFX.blip(500,.03);return}if(casIn(px,py,W/2-70,262,140,28))deal()};
    step=dt=>{t+=dt;c.fillStyle=TH.bg;c.fillRect(0,0,W,H);c.fillStyle=TH.bg2;c.fillRect(0,22,W,H-22);casHead(c,W,'VIDÉO POKER');thDecor(c,THI,t,W,H);c.strokeStyle=TH.trim;c.globalAlpha=.5;c.lineWidth=1;c.beginPath();c.moveTo(24,100);c.lineTo(W-24,100);c.stroke();c.globalAlpha=1;for(let q=0;q<6;q++)med(q,50+q*52,100,.38);
      c.font='9px monospace';PT.forEach((p,i)=>{const col=i<5?0:1,row=i<5?i:i-5,x=col?200:12,y=36+row*11,on=hit===i;if(on){c.fillStyle='rgba(255,210,63,.25)';c.fillRect(x-2,y-9,170,11)}c.fillStyle=on?'#ffe066':K.TH.txt;c.textAlign='left';c.fillText(p[0],x,y);c.textAlign='right';c.fillText('×'+p[1],x+160,y)});
      for(let i=0;i<5;i++){const x=12+i*67,y=118;c.save();c.translate(x,y);c.scale(1.36,1.36);drawCard(0,0,{c:hand[i]===undefined?0:hand[i],up:ph!=='bet'});c.restore();
        if(ph==='draw'&&hold[i]){c.fillStyle='#ffe066';c.font='bold 10px monospace';c.textAlign='center';c.fillText('GARDÉE',x+30,y+98);c.strokeStyle='#ffe066';c.lineWidth=2;c.strokeRect(x-2,y-2,64,86)}
        if(ph==='draw'){c.fillStyle='#8f96c8';c.font='9px monospace';c.textAlign='center';c.fillText(i+1,x+30,y+110)}}
      c.textAlign='center';c.fillStyle=msgC;c.font='bold 13px monospace';c.fillText(msg,W/2,254);
      if(ph==='draw'){casBtn(c,W/2-70,262,140,28,'TIRER (Espace)','#4be07a');c.fillStyle='#8f96c8';c.font='10px monospace';c.fillText('Clique les cartes (ou 1 à 5) pour les garder',W/2,312)}
      else{casBtn(c,W/2-70,262,140,28,ph==='bet'?'DISTRIBUER (Espace)':'REJOUER (Espace)','#4be07a');c.fillStyle='#e8ecff';c.font='bold 11px monospace';c.fillText('Mise : '+BETS[bi]+' pièces',W/2,312);casChips(c,336,bi,false)}
      c.textAlign='left'};
  }else if(id==='keno'){
    const NN=40,DR=10,MAXK=6;
    let bi=Math.min(4,state.cbet||0),pick=new Set(),draw=[],shown=0,ph='bet',msg='Choisis de 1 à 6 numéros',msgC='#e8ecff',t=0,dT=0,betT=0,pays=[];
    run.pay=()=>0;
    const TH=SLOT_TH[Math.min(SLOT_TH.length-1,state.knTh||0)],THI=SLOT_TH.indexOf(TH),SY=slotSyms(c);
    const med=(i,x,y,sc)=>{c.save();c.translate(x,y);c.scale(sc,sc);c.fillStyle=TH.trim;c.beginPath();c.arc(0,0,23,0,6.283);c.fill();c.fillStyle=TH.paper;c.beginPath();c.arc(0,0,21,0,6.283);c.fill();c.beginPath();c.arc(0,0,21,0,6.283);c.clip();if(THI===0){c.fillStyle=i%2?'#10143a':'#d93a4e';c.font='bold 26px monospace';c.textAlign='center';c.fillText(['♥','♠','♦','♣','♥','♠'][i],0,9)}else SY[THI][i](0,0);c.restore()};
    const C=(n,k)=>{if(k<0||k>n)return 0;let r=1;for(let i=1;i<=k;i++)r=r*(n-k+i)/i;return r};
    const table=k=>{const hmin=Math.max(1,Math.ceil(k/2)),n=k-hmin+1,out=[];for(let h=0;h<=k;h++){if(h<hmin){out.push(0);continue}const p=C(k,h)*C(NN-k,DR-h)/C(NN,DR);out.push(Math.min(500,Math.max(1,Math.round(.92/(n*p)*2)/2)))}return out};
    const cw=36,ch=26,gx=Math.round((W-8*cw)/2),gy=34;
    const cell=n=>[gx+((n-1)%8)*cw,gy+Math.floor((n-1)/8)*ch];
    const go=()=>{if(ph==='draw')return;if(!pick.size){msg='Choisis au moins un numéro';msgC='#ffe066';SFX.miss();return}if(state.coins<BETS[bi]){msg='Pas assez de pièces';msgC='#ff7a8a';SFX.miss();return}betT=BETS[bi];casPay(-betT);pays=table(pick.size);const a=Array.from({length:NN},(_,i)=>i+1);for(let i=NN-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}draw=a.slice(0,DR);shown=0;ph='draw';dT=0;msg='';SFX.blip(400,.04)};
    puzAct=k=>{if(over||paused)return;if(k==='space')go();else if(k==='clear'&&ph!=='draw'){pick.clear();SFX.blip(250,.04)}};
    ptrAct=(px,py)=>{if(ph==='draw')return;const k=casChipHit(px,py,326);if(k>=0){bi=k;state.cbet=k;save(true);SFX.blip(500,.03);return}
      if(casIn(px,py,W-110,262,100,24)){go();return}if(casIn(px,py,10,262,80,24)){pick.clear();return}
      if(ph==='done'){ph='bet';draw=[];shown=0}
      for(let n=1;n<=NN;n++){const [x,y]=cell(n);if(casIn(px,py,x,y,cw,ch)){if(pick.has(n))pick.delete(n);else if(pick.size<MAXK)pick.add(n);else{msg='6 numéros maximum';msgC='#ffe066';SFX.miss();return}msg='';SFX.blip(500,.02);return}}};
    step=dt=>{t+=dt;
      if(ph==='draw'){dT-=dt;if(dT<=0&&shown<DR){shown++;dT=.22;const n=draw[shown-1];SFX.blip(pick.has(n)?700:300,.04)}
        if(shown>=DR&&dT<=0){ph='done';const h=draw.filter(n=>pick.has(n)).length,m=pays[h]||0,p=Math.round(betT*m);if(p>0){casPay(p);msg=h+' bon'+(h>1?'s':'')+' numéro'+(h>1?'s':'')+' ! '+(p-betT>=0?'+':'')+(p-betT)+' pièces net (×'+m+')';msgC='#4be07a';SFX[m>=10?'heart':'coin']()}else{msg=h+' bon'+(h>1?'s':'')+'… −'+betT;msgC='#ff7a8a';SFX.miss()}}}
      c.fillStyle=TH.bg;c.fillRect(0,0,W,H);c.fillStyle=TH.bg2;c.fillRect(0,22,W,H-22);casHead(c,W,'KENO');thDecor(c,THI,t,W,H);c.strokeStyle=TH.trim;c.globalAlpha=.5;c.lineWidth=1;c.beginPath();c.moveTo(24,204);c.lineTo(W-24,204);c.stroke();c.globalAlpha=1;for(let q=0;q<6;q++)med(q,50+q*52,204,.5);
      const dr=new Set(draw.slice(0,shown));
      for(let n=1;n<=NN;n++){const [x,y]=cell(n),p=pick.has(n),d=dr.has(n);c.fillStyle=d&&p?'#2aa860':d?'#c0392b':p?'#3a4aa8':'rgba(0,0,0,.32)';c.fillRect(x+1,y+1,cw-2,ch-2);c.strokeStyle=p?'#ffe066':TH.trim;c.lineWidth=p?2:1;c.strokeRect(x+1.5,y+1.5,cw-3,ch-3);c.fillStyle='#fff';c.font='bold 11px monospace';c.textAlign='center';c.fillText(n,x+cw/2,y+ch/2+4);
        if(d&&p){c.fillStyle='#ffe066';c.beginPath();c.arc(x+cw-7,y+7,3.5,0,6.283);c.fill()}}
      c.textAlign='center';c.fillStyle=msgC;c.font='bold 12px monospace';c.fillText(msg,W/2,254);
      const k=pick.size;if(k){const tb=table(k),hmin=Math.max(1,Math.ceil(k/2));c.fillStyle='#8f96c8';c.font='10px monospace';c.fillText('Gains pour '+k+' numéro'+(k>1?'s':'')+' : '+tb.map((m,h)=>m?h+'→×'+m:'').filter(Boolean).join('  '),W/2,302)}
      casBtn(c,10,262,80,24,'EFFACER','#ff7a8a',ph==='draw');casBtn(c,W-110,262,100,24,ph==='draw'?'…':'TIRER (Espace)','#4be07a',ph==='draw');
      c.fillStyle='#e8ecff';c.font='bold 11px monospace';c.fillText('Mise : '+BETS[bi]+' pièces · 10 numéros tirés sur 40',W/2,316);casChips(c,336,bi,ph==='draw');c.textAlign='left'};
  }else if(id==='grat'){
    const SYMS=[2,3,5,10,50,200],PW=[.18,.08,.04,.01,.0005,.0001];
    let bi=Math.min(4,state.cbet||0),ph='bet',cells=[],prize=0,betT=0,msg='Achète un ticket',msgC='#e8ecff',t=0,down=false,mask=null,mc=null,cnt=[],revealed=false;
    run.pay=()=>0;
    const TH=SLOT_TH[Math.min(SLOT_TH.length-1,state.grTh||0)],THI=SLOT_TH.indexOf(TH),SY=slotSyms(c);
    const lum=h=>{if(!/^#[0-9a-f]{6}$/i.test(h))return 255;const n=parseInt(h.slice(1),16);return (n>>16)*.3+((n>>8)&255)*.59+(n&255)*.11},TX=lum(TH.paper)<110?'#f4efe2':'#10143a';
    let auto=0,at=0,lx=null,ly=0,snd=0,pat=0,lastPat=-1;
    const MKC=[['#b8bcc8','#9aa0b4'],['#cfa84a','#a8832e'],['#e08a30','#b4601c'],['#eab0cc','#c98aae'],['#86c8dc','#5aa4b8'],['#9a8ae0','#6a5ab8']][THI],TTL=['GRATTE & GAGNE','GRATTE NOËL','GRATTE FRISSONS','GRATTE PÂQUES','GRATTE OCÉAN','GRATTE GALAXIE'][THI];
    const med=(i,x,y,sc)=>{c.save();c.translate(x,y);c.scale(sc,sc);c.fillStyle=TH.trim;c.beginPath();c.arc(0,0,23,0,6.283);c.fill();c.fillStyle=TH.paper;c.beginPath();c.arc(0,0,21,0,6.283);c.fill();c.beginPath();c.arc(0,0,21,0,6.283);c.clip();if(THI===0){c.fillStyle=i%2?'#10143a':'#d93a4e';c.font='bold 26px monospace';c.textAlign='center';c.fillText(['♥','♠','♦','♣','♥','♠'][i],0,9)}else SY[THI][i](0,0);c.restore()};
    const GX=40,GY=50,CWd=88,CHd=62,GPd=6;
    const make=()=>{const r=Math.random();let acc=0,w=-1;for(let i=0;i<6;i++){acc+=PW[i];if(r<acc){w=i;break}}
      const used={};const a=[];if(w>=0){for(let i=0;i<3;i++)a.push(w);used[w]=3}
      while(a.length<9){const s=Math.floor(Math.random()*6);if((used[s]||0)>=2||(s===w))continue;used[s]=(used[s]||0)+1;a.push(s)}
      for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}cells=a;prize=w>=0?SYMS[w]:0};
    const buy=()=>{if(ph==='play')return;if(state.coins<BETS[bi]){msg='Pas assez de pièces';msgC='#ff7a8a';SFX.miss();return}betT=BETS[bi];casPay(-betT);make();ph='play';revealed=false;cnt=Array(9).fill(0);mask=document.createElement('canvas');mask.width=W;mask.height=H;mc=mask.getContext('2d');
      mc.fillStyle=MKC[0];mc.fillRect(GX-3,GY-3,3*CWd+2*GPd+6,3*CHd+2*GPd+6);mc.fillStyle=MKC[1];for(let i=0;i<260;i++)mc.fillRect(GX-3+Math.random()*(3*CWd+2*GPd+3),GY-3+Math.random()*(3*CHd+2*GPd+3),3,1.5);auto=0;msg='Gratte les cases avec la souris';msgC='#e8ecff';SFX.blip(420,.04)};
    const finish=()=>{if(revealed)return;revealed=true;ph='done';if(mc)mc.clearRect(0,0,W,H);if(prize>0){const p=betT*prize;casPay(p);msg='TROIS ×'+prize+' ! +'+(p-betT)+' pièces';msgC='#4be07a';SFX.heart()}else{msg='Perdu… −'+betT;msgC='#ff7a8a';SFX.miss()}};
    const scratch=(px,py)=>{if(ph!=='play')return;mc.globalCompositeOperation='destination-out';mc.beginPath();mc.arc(px,py,13,0,6.283);mc.fill();mc.globalCompositeOperation='source-over';
      for(let i=0;i<9;i++){const x=GX+(i%3)*(CWd+GPd),y=GY+Math.floor(i/3)*(CHd+GPd);if(px>x-12&&px<x+CWd+12&&py>y-12&&py<y+CHd+12){cnt[i]+=1}}
      if(cnt.filter(n=>n>=22).length===9)finish()};
    puzAct=k=>{if(over||paused)return;if(k==='space'){if(ph==='play')reveal();else buy()}};
    const reveal=()=>{if(ph!=='play'||auto)return;auto=1;at=0;lx=null;snd=0;do{pat=window.__pat!==undefined?window.__pat:Math.floor(Math.random()*5)}while(pat===lastPat&&window.__pat===undefined);lastPat=pat};
    ptrAct=(px,py)=>{if(ph==='play'){if(casIn(px,py,W-190,282,180,24)){reveal();return}if(auto)return;down=true;scratch(px,py);return}
      const k=casChipHit(px,py,326);if(k>=0){bi=k;state.cbet=k;save(true);SFX.blip(500,.03);return}if(casIn(px,py,W/2-90,282,180,24))buy()};
    ptrMove=(px,py)=>{if(down)scratch(px,py)};ptrUp=()=>{down=false};
    const sym=(s,cx,cy)=>{const v=SYMS[s];med(s,cx,cy-8,.82);c.fillStyle=TX;c.font='bold 13px monospace';c.textAlign='center';c.fillText('×'+v,cx,cy+25)};
    step=dt=>{t+=dt;
      if(auto){if(ph!=='play')auto=0;else{at+=dt;const D=pat===3?1.8:1.5,u=Math.min(1,at/D),tri=p=>{p=p%1;return p<.5?p*2:2-p*2},x0=GX-14,x1=GX+3*CWd+2*GPd+14,y0=GY-12,y1=GY+3*CHd+2*GPd+12,Wt=x1-x0,Ht=y1-y0;let nx,ny;
        if(pat===0){nx=x0+Wt*tri(u*5);ny=y0+Ht*u}
        else if(pat===1){ny=y0+Ht*tri(u*6);nx=x0+Wt*u}
        else if(pat===2){const r=1-u,an=u*8*6.283;nx=(x0+x1)/2+Wt/2*r*Math.cos(an);ny=(y0+y1)/2+Ht/2*r*Math.sin(an)}
        else if(pat===3){nx=x0+Wt*tri(u*4);ny=y0+Ht*u+18*Math.sin(u*70)}
        else{const sh=(Wt+Ht)*u,v=tri(u*18);nx=Math.min(x1,Math.max(x0,x0+sh-v*Ht));ny=y0+v*Ht}
        if(lx===null){lx=nx;ly=ny}const dd=Math.hypot(nx-lx,ny-ly),n=Math.max(1,Math.ceil(dd/6));for(let i=1;i<=n&&ph==='play';i++)scratch(lx+(nx-lx)*i/n,ly+(ny-ly)*i/n);lx=nx;ly=ny;snd-=dt;if(snd<=0){snd=.07;SFX.blip(170+Math.random()*70,.02)}
        if(u>=1&&ph==='play'){mc.clearRect(0,0,W,H);finish()}if(ph!=='play')auto=0}}c.fillStyle=TH.bg;c.fillRect(0,0,W,H);c.fillStyle=TH.bg2;c.fillRect(0,22,W,H-22);casHead(c,W,'CARTE À GRATTER');thDecor(c,THI,t,W,H);
      c.fillStyle=TH.trim;c.fillRect(GX-6,GY-6,3*CWd+2*GPd+12,3*CHd+2*GPd+12);c.fillStyle=TH.paper;c.fillRect(GX-3,GY-3,3*CWd+2*GPd+6,3*CHd+2*GPd+6);
      for(let i=0;i<9;i++){const x=GX+(i%3)*(CWd+GPd),y=GY+Math.floor(i/3)*(CHd+GPd);c.fillStyle='rgba(0,0,0,.08)';c.fillRect(x,y,CWd,CHd);if(ph!=='bet')sym(cells[i],x+CWd/2,y+CHd/2)}
      if(ph!=='bet'&&mask)c.drawImage(mask,0,0);
      if(ph==='bet'){c.fillStyle=MKC[0];c.fillRect(GX-3,GY-3,3*CWd+2*GPd+6,3*CHd+2*GPd+6);for(let q=0;q<6;q++)med(q,GX+30+q*45,GY+42,.7);c.fillStyle='#10143a';c.font='bold 20px monospace';c.textAlign='center';c.fillText(TTL,W/2,GY+88);c.font='11px monospace';c.fillText('3 symboles identiques = le gain',W/2,GY+108)}
      c.textAlign='center';c.fillStyle=msgC;c.font='bold 12px monospace';c.fillText(msg,W/2,274);
      if(ph==='play'){casBtn(c,W-190,282,180,24,'TOUT GRATTER (Espace)','#ffd23f')}else{casBtn(c,W/2-90,282,180,24,ph==='bet'?'ACHETER (Espace)':'NOUVEAU TICKET (Espace)','#4be07a');c.fillStyle='#e8ecff';c.font='bold 11px monospace';c.fillText('Prix du ticket : '+BETS[bi]+' pièces',W/2,316);casChips(c,336,bi,false)}
      c.fillStyle='#8f96c8';c.font='9px monospace';c.fillText('×2 ×3 ×5 ×10 ×50 ×200',W/2,36+0);c.textAlign='left'};
  }else if(id==='dice'){
    let bi=Math.min(4,state.cbet||0),choice=1,rolling=false,tt=0,d1=3,d2=4,msg='Choisis ton pari',msgC='#e8ecff',t=0,f=[1,1],lastTot=null;
    run.pay=()=>0;
    const TH=SLOT_TH[Math.min(SLOT_TH.length-1,state.dcTh||0)],THI=SLOT_TH.indexOf(TH),SY=slotSyms(c);
    const lum=h=>{if(!/^#[0-9a-f]{6}$/i.test(h))return 255;const n=parseInt(h.slice(1),16);return (n>>16)*.3+((n>>8)&255)*.59+(n&255)*.11},TX=lum(TH.paper)<110?'#f4efe2':'#10143a';
    const med=(i,x,y,sc)=>{c.save();c.translate(x,y);c.scale(sc,sc);c.fillStyle=TH.trim;c.beginPath();c.arc(0,0,23,0,6.283);c.fill();c.fillStyle=TH.paper;c.beginPath();c.arc(0,0,21,0,6.283);c.fill();c.beginPath();c.arc(0,0,21,0,6.283);c.clip();if(THI===0){c.fillStyle=i%2?'#10143a':'#d93a4e';c.font='bold 26px monospace';c.textAlign='center';c.fillText(['♥','♠','♦','♣','♥','♠'][i],0,9)}else SY[THI][i](0,0);c.restore()};
    const OPT=[['MOINS DE 7',2.2],['EXACTEMENT 7',5.4],['PLUS DE 7',2.2]];
    const roll=()=>{if(rolling)return;if(state.coins<BETS[bi]){msg='Pas assez de pièces';msgC='#ff7a8a';SFX.miss();return}casPay(-BETS[bi]);rolling=true;tt=0;d1=1+Math.floor(Math.random()*6);d2=1+Math.floor(Math.random()*6);msg='';SFX.blip(300,.05)};
    puzAct=k=>{if(over||paused)return;if(k==='space')roll();else if(k==='left'&&!rolling)choice=Math.max(0,choice-1);else if(k==='right'&&!rolling)choice=Math.min(2,choice+1)};
    ptrAct=(px,py)=>{if(rolling)return;const k=casChipHit(px,py,326);if(k>=0){bi=k;state.cbet=k;save(true);SFX.blip(500,.03);return}
      for(let i=0;i<3;i++)if(casIn(px,py,14+i*113,220,106,34)){choice=i;SFX.blip(500,.03);return}if(casIn(px,py,W/2-70,266,140,28))roll()};
    const die=(cx,cy,v,rot)=>{c.save();c.translate(cx,cy);c.rotate(rot);c.fillStyle='rgba(0,0,0,.35)';c.fillRect(-26,-24,52,52);c.fillStyle=TH.paper;c.fillRect(-26,-26,52,52);c.strokeStyle=TH.trim;c.lineWidth=2;c.strokeRect(-25,-25,50,50);c.fillStyle=TX;const P={1:[[0,0]],2:[[-1,-1],[1,1]],3:[[-1,-1],[0,0],[1,1]],4:[[-1,-1],[1,-1],[-1,1],[1,1]],5:[[-1,-1],[1,-1],[0,0],[-1,1],[1,1]],6:[[-1,-1],[1,-1],[-1,0],[1,0],[-1,1],[1,1]]};P[v].forEach(([a,b])=>{c.beginPath();c.arc(a*14,b*14,4.2,0,6.283);c.fill()});c.restore()};
    step=dt=>{t+=dt;
      if(rolling){tt+=dt;if(tt<1.3){f=[1+Math.floor(t*37)%6,1+Math.floor(t*53+2)%6]}else{rolling=false;f=[d1,d2];const tot=d1+d2;lastTot=tot;const w=tot<7?0:tot===7?1:2,win=w===choice,pay=win?Math.round(BETS[bi]*OPT[choice][1]):0;
        if(pay>0){casPay(pay);msg=tot+' ! Gagné +'+(pay-BETS[bi])+' pièces';msgC='#4be07a';SFX.heart()}else{msg=tot+'… perdu −'+BETS[bi];msgC='#ff7a8a';SFX.miss()}}}
      c.fillStyle=TH.bg;c.fillRect(0,0,W,H);c.fillStyle=TH.bg2;c.fillRect(0,22,W,H-22);casHead(c,W,'DEUX DÉS');thDecor(c,THI,t,W,H);c.strokeStyle=TH.trim;c.globalAlpha=.5;c.lineWidth=1;c.beginPath();c.moveTo(24,166);c.lineTo(W-24,166);c.stroke();c.globalAlpha=1;for(let q=0;q<6;q++)med(q,50+q*52,166,.5);
      const sh=rolling?Math.sin(tt*30)*6:0;die(110,110+sh,f[0],rolling?tt*6:.08);die(250,110-sh,f[1],rolling?-tt*6:-.1);
      c.textAlign='center';c.fillStyle='#e8ecff';c.font='bold 22px monospace';if(!rolling&&lastTot!==null)c.fillText(String(lastTot),W/2,118);
      c.fillStyle=msgC;c.font='bold 13px monospace';c.fillText(msg,W/2,196);
      for(let i=0;i<3;i++){const x=14+i*113,sel=i===choice;c.fillStyle=sel?'rgba(255,255,255,.16)':'rgba(0,0,0,.38)';c.fillRect(x,220,106,34);c.strokeStyle=sel?'#ffd23f':TH.trim;c.lineWidth=sel?2:1;c.strokeRect(x+.5,220.5,105,33);c.fillStyle='#e8ecff';c.font='bold 10px monospace';c.fillText(OPT[i][0],x+53,235);c.fillStyle='#ffd23f';c.fillText('×'+OPT[i][1],x+53,248)}
      casBtn(c,W/2-70,266,140,28,rolling?'…':'LANCER (Espace)','#4be07a',rolling);c.fillStyle='#e8ecff';c.font='bold 11px monospace';c.fillText('Mise : '+BETS[bi]+' pièces · ← → pour le pari',W/2,312);casChips(c,336,bi,rolling);c.textAlign='left'};
  }else if(id==='plko'){
    const MP=PLMAPS[Math.min(4,state.plMap||0)],NR=MP.r,SQ=!!state.plMode,RR=SQ?NR*2:NR,SQD=SQ?[0,1,2].map(r=>plSq(NR+1,RR,r)):null,MT=SQ?SQD.map(o=>o.m):[0,1,2].map(r=>plMult(NR,r));
    const RN=['FAIBLE','MOYEN','ÉLEVÉ'];
    let bi=Math.min(4,state.cbet||0),rk=Math.min(2,state.plRk??1),balls=[],fx=[],pegT={},msg='Lâche une bille',msgC='#e8ecff',t=0,slotF=-1,slotT=-9,col=Math.min(NR,state.plCol??NR/2);
    run.pay=()=>0;
    const SP=Math.min(26,Math.floor(330/(NR+1))),CX=W/2,Y0=56,DY=Math.min(17.5,166/(RR-1)),SY=232,BR=Math.min(6.2,SP*.27),PR=Math.min(2.8,SP*.11,DY*.3);
    const pxk=(i,k)=>CX+(k-i/2)*SP,pyk=i=>Y0+i*DY,pk=(i,x)=>i+'_'+Math.round(x*2);
    const mcol=m=>m>=10?'#ff5a6e':m>=3?'#ff9f2a':m>=1.5?'#ffd23f':m>=1?'#9ad46a':'#4a62c8';
    const mtx=m=>'×'+(m>=10?Math.round(m):m);
    const drop=()=>{if(over||paused)return;if(balls.length>=5)return;if(state.coins<BETS[bi]){msg='Pas assez de pièces';msgC='#ff7a8a';SFX.miss();return}
      casPay(-BETS[bi]);const xs=[];let k=0;
      if(SQ){let h=col*2;const NN=2*NR+1;xs.push(h/2-NR/2);for(let i=0;i<RR;i++){h=h===0?1:h===NN-1?NN-2:h+(Math.random()<.5?-1:1);xs.push(h/2-NR/2)}k=h/2}
      else{xs.push(0);for(let i=0;i<NR;i++){const r=Math.random()<.5?1:0;k+=r;xs.push(k-(i+1)/2)}}
      balls.push({xs,k,i:-1,T:0,bet:BETS[bi],rk,done:false});SFX.blip(420,.04)};
    const rsk=d=>{if(balls.length){msg='Risque bloqué pendant la chute';msgC='#ffb36a';SFX.miss();return}rk=(rk+d+3)%3;state.plRk=rk;save(true);SFX.blip(500,.03)};
    const mvc=d=>{col=Math.max(0,Math.min(NR,col+d));state.plCol=col;save(true);SFX.blip(560,.03)};
    puzAct=k=>{if(over||paused)return;if(k==='space')drop();else if(k==='left'){if(SQ)mvc(-1)}else if(k==='right'){if(SQ)mvc(1)}else if(k==='rup'){if(rk<2)rsk(1)}else if(k==='rdown'){if(rk>0)rsk(-1)}};
    ptrAct=(px,py)=>{const k=casChipHit(px,py,338);if(k>=0){bi=k;state.cbet=k;save(true);SFX.blip(500,.03);return}
      if(casIn(px,py,10,274,130,22)){rsk(1);return}if(casIn(px,py,W-150,274,140,22)){drop();return}if(SQ&&py>24&&py<Y0-12){col=Math.max(0,Math.min(NR,Math.round((px-CX)/SP+NR/2)));state.plCol=col;save(true);SFX.blip(560,.03);return}if(py>30&&py<270)drop()};
    const P=(b,i)=>i>=RR?[CX+b.xs[RR]*SP,SY+10]:[CX+b.xs[i]*SP,pyk(i)-8];
    const dur=i=>i<0?.28:RR>16?.085:NR>11?.15:.19;
    step=dt=>{t+=dt;
      for(const b of balls){b.T+=dt;while(!b.done&&b.T>=dur(b.i)){b.T-=dur(b.i);b.i++;
        if(b.i<RR){pegT[pk(b.i,b.xs[b.i])]=t;if(RR<=16||b.i%2===0)SFX.blip(260+b.i*30+Math.random()*20,.02)}
        else{b.done=true;const m=MT[b.rk][b.k],ret=Math.round(b.bet*m);casPay(ret);slotF=b.k;slotT=t;
          if(ret>=b.bet){msg=mtx(m)+' !  +'+(ret-b.bet)+' pièces';msgC=m>=1.5?'#4be07a':'#e8ecff'}else{msg=mtx(m)+'  −'+(b.bet-ret)+' pièces';msgC='#ff9a8a'}
          if(m>=3)SFX.heart();else if(m>=1)SFX.coin();else SFX.miss();
          for(let q=0;q<(m>=3?16:6);q++)fx.push({x:pxk(NR,b.k),y:SY+8,vx:(Math.random()-.5)*140,vy:-60-Math.random()*110,t:0,c:mcol(m)})}}}
      balls=balls.filter(b=>!b.done);fx.forEach(f=>{f.t+=dt;f.x+=f.vx*dt;f.y+=f.vy*dt;f.vy+=300*dt});fx=fx.filter(f=>f.t<.7);
      const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,MP.bg[0]);g.addColorStop(1,MP.bg[1]);c.fillStyle=g;c.fillRect(0,0,W,H);c.fillStyle='rgba(0,0,0,.18)';c.fillRect(0,0,W,22);casHead(c,W,'PLINKO '+(SQ?'▦ ':'· ')+MP.n.toUpperCase());
      c.strokeStyle=MP.ln;c.lineWidth=1;c.beginPath();if(SQ){const wx=(NR+1)*SP/2;c.moveTo(CX-wx,Y0-10);c.lineTo(CX-wx,SY);c.moveTo(CX+wx,Y0-10);c.lineTo(CX+wx,SY)}else{c.moveTo(CX,Y0-34);c.lineTo(pxk(NR,0)-SP/2,SY);c.moveTo(CX,Y0-34);c.lineTo(pxk(NR,NR)+SP/2,SY)}c.stroke();if(SQ){const mx=CX+(col-NR/2)*SP;c.fillStyle='#ffd23f';c.beginPath();c.moveTo(mx,Y0-24);c.lineTo(mx-6,Y0-34);c.lineTo(mx+6,Y0-34);c.closePath();c.fill();c.strokeStyle='rgba(255,210,63,.25)';c.beginPath();c.moveTo(mx,Y0-22);c.lineTo(mx,Y0-10);c.stroke()}
      for(let i=0;i<RR;i++)for(let k=0;k<(SQ?(i%2?NR:NR+1):i+1);k++){const x=SQ?CX+(k-NR/2+(i%2?.5:0))*SP:pxk(i,k),y=pyk(i),fl=Math.max(0,1-(t-(pegT[pk(i,(x-CX)/SP)]||-9))/.3);c.fillStyle='#0b0d22';c.beginPath();c.arc(x,y+1,PR+.6,0,6.283);c.fill();c.fillStyle=fl>0?'#fff3a0':MP.peg;c.beginPath();c.arc(x,y,PR+fl*1.6,0,6.283);c.fill();if(fl>0){c.fillStyle='rgba(255,243,160,'+fl*.35+')';c.beginPath();c.arc(x,y,9,0,6.283);c.fill()}}
      const M=MT[rk];for(let k=0;k<=NR;k++){const x=pxk(NR,k)-SP/2,on=Math.max(0,1-(t-slotT)/.5)*(slotF===k?1:0);c.fillStyle=mcol(M[k]);c.globalAlpha=.78+on*.22;c.fillRect(x+1,SY+(on?-2:0),SP-2,22);c.globalAlpha=1;c.fillStyle='rgba(255,255,255,.28)';c.fillRect(x+1,SY+(on?-2:0),SP-2,2);c.fillStyle='#10143a';c.font='bold '+(SP<20?(M[k]>=10?6:7):(M[k]>=10?8:9))+'px monospace';c.textAlign='center';c.fillText(mtx(M[k]),x+SP/2,SY+(on?-2:0)+15)}
      for(const b of balls){const a=b.i<0?[CX,Y0-36]:P(b,b.i),z=P(b,b.i+1),u=Math.min(1,b.T/dur(b.i));let x=a[0]+(z[0]-a[0])*u,y;if(b.i<0)y=a[1]+(z[1]-a[1])*u*u;else y=a[1]+(z[1]-a[1])*u-Math.min(7,DY*.4)*4*u*(1-u);
        c.fillStyle='rgba(0,0,0,.35)';c.beginPath();c.ellipse(x+1,y+3,BR,BR/2,0,0,6.283);c.fill();const gr=c.createRadialGradient(x-2,y-2,1,x,y,BR+1);gr.addColorStop(0,MP.ball[0]);gr.addColorStop(.45,MP.ball[1]);gr.addColorStop(1,MP.ball[2]);c.fillStyle=gr;c.beginPath();c.arc(x,y,BR,0,6.283);c.fill()}
      fx.forEach(f=>{c.globalAlpha=1-f.t/.7;c.fillStyle=f.c;c.fillRect(f.x-2,f.y-2,4,4);c.globalAlpha=1});
      c.textAlign='center';c.fillStyle=msgC;c.font='bold 12px monospace';c.fillText(msg,W/2,266);
      casBtn(c,10,274,130,22,'RISQUE : '+RN[rk]+' (↑↓)',balls.length?'#6a70a8':'#58a8ff',balls.length>0);casBtn(c,W-150,274,140,22,balls.length>=5?'…':'LÂCHER (Espace)','#4be07a',balls.length>=5);
      c.fillStyle='#e8ecff';c.font='bold 11px monospace';if(SQ){c.fillStyle='#ffd23f';c.font='10px monospace';c.fillText('Colonne '+(col+1)+' (Q/D) · rendement ≈ '+Math.round(SQD[rk].rt[col]*100)+' %',W/2,305);c.fillStyle='#e8ecff';c.font='bold 11px monospace'}c.fillText('Mise : '+BETS[bi]+' pièces · '+balls.length+'/5 billes en jeu',W/2,318);casChips(c,338,bi,false);c.textAlign='left'};
  }else if(id==='horse'){
    const NAMES=['Éclair','Tornade','Zéphyr','Comète','Mistral'],JC=['#e0354a','#3a8cf0','#2fbf62','#f2c230','#a060e8'],HC=['#8a5430','#cfc2b0','#3a3a46','#b8743a','#6a4228'],PRB=[.34,.26,.18,.13,.09];
    let hoofT=0,hoofI=0,bi=Math.min(4,state.cbet||0),sel=Math.min(4,state.hrSel||0),ph='bet',cote=[],pr=[],TF=[],WB=[],tR=0,msg='Choisis ton cheval',msgC='#e8ecff',t=0,order=[],dust=[],bet=0,winI=0,paid=false,flash=0,fin=[],conf=[],lastF=0;
    run.pay=()=>0;
    const L0=44,LH=36,XS=94,XF=314,BW=62;
    const THI=Math.min(5,state.hrTh||0);
    const HTB=[{sky:['#3a2a5e','#241840'],ln:['#c49660','#b88a52'],lb:['#a67a46','#b4884e'],sp:['rgba(255,240,200,.14)','rgba(70,40,10,.16)'],gr:['#1d6a44','#14482e'],fl:['#e0354a','#ffd23f','#58a8ff'],du:'#e0cc9c',rl:'rgba(255,255,255,.7)',cr:['#e0354a','#58a8ff','#ffd23f','#fbf8ee','#c08aff','#4be07a','#ff9f2a']},
      {sky:['#12361f','#0a2314'],ln:['#e4eef8','#d6e4f2'],lb:['#c4d6ea','#b8cce2'],sp:['rgba(255,255,255,.55)','rgba(110,140,185,.28)'],gr:['#24506a','#173549'],fl:['#d42a3a','#ffffff','#2f9f50'],du:'#ffffff',rl:'rgba(255,255,255,.9)',cr:['#d42a3a','#2f9f50','#fbf8ee','#ffd23f','#58a8ff','#fbf8ee','#d42a3a']},
      {sky:['#2a1040','#14081f'],ln:['#5a3a2a','#4e3024'],lb:['#483020','#3e281c'],sp:['rgba(255,160,60,.2)','rgba(0,0,0,.3)'],gr:['#2a1a3a','#180e24'],fl:['#ff7a18','#8a4ae8','#4be07a'],du:'#8a7aa0',rl:'rgba(255,160,60,.75)',cr:['#ff7a18','#8a4ae8','#4be07a','#e8e0f0','#ff7a18','#8a4ae8','#fbf8ee']},
      {sky:['#5a3a78','#3e2858'],ln:['#f0d4a8','#e8c898'],lb:['#e0bd8a','#d8b27c'],sp:['rgba(255,255,255,.35)','rgba(150,90,60,.18)'],gr:['#2f8a58','#1f6a42'],fl:['#ff9ec8','#ffe27a','#9ed8ff'],du:'#f4e2c0',rl:'rgba(255,255,255,.85)',cr:['#ff9ec8','#ffe27a','#9ed8ff','#c8f0b8','#e8c0ff','#fff4e0','#ffb0a0']},
      {sky:['#0a5a98','#063a68'],ln:['#e8d49a','#dcc588'],lb:['#d2b878','#c8ac6c'],sp:['rgba(255,255,255,.35)','rgba(150,110,50,.22)'],gr:['#0a5a80','#06405e'],fl:['#ffffff','#ff7a59','#7fe8ff'],du:'#f4e8c0',rl:'rgba(255,255,255,.85)',cr:['#7fe8ff','#ff7a59','#ffd23f','#fbf8ee','#4be0c0','#ff9ec8','#58a8ff']},
      {sky:['#0a0a2e','#04041a'],ln:['#3a3a78','#32326c'],lb:['#2a2a60','#242458'],sp:['rgba(160,200,255,.28)','rgba(0,0,0,.32)'],gr:['#12123e','#0a0a28'],fl:['#c58aff','#7fe8ff','#ffd23f'],du:'#a0a8ff',rl:'rgba(127,232,255,.85)',cr:['#4be07a','#7fe8ff','#c58aff','#ffd23f','#4be07a','#ff7aa8','#fbf8ee']}];
    const HT=HTB[THI];
    const flakes=[];for(let i=0;i<70;i++)flakes.push({x:Math.random()*W,y:Math.random()*H,v:14+Math.random()*26,r:.8+Math.random()*1.3,p:Math.random()*6});
    const starsF=[];for(let i=0;i<46;i++)starsF.push({x:Math.random()*W,y:24+Math.random()*20,p:Math.random()*6});
    const gdc=(k,x,y,sc)=>{c.save();c.translate(x,y);c.scale(sc,sc);
      if(k===1){c.fillStyle='#0e2c16';c.beginPath();c.moveTo(0,-14);c.lineTo(-8,-1);c.lineTo(8,-1);c.closePath();c.fill();c.beginPath();c.moveTo(0,-9);c.lineTo(-10,6);c.lineTo(10,6);c.closePath();c.fill();c.fillStyle='#fff';c.beginPath();c.moveTo(0,-14);c.lineTo(-3.5,-9);c.lineTo(3.5,-9);c.closePath();c.fill();c.fillStyle='#4a2c14';c.fillRect(-1.5,6,3,3);c.fillStyle='#ffd23f';c.fillRect(-3,-3,1.6,1.6);c.fillStyle='#ff5a6e';c.fillRect(2,1,1.6,1.6)}
      else if(k===2){c.fillStyle='#ff7a18';c.beginPath();c.ellipse(0,0,9,7,0,0,6.283);c.fill();c.fillStyle='#d85a08';c.beginPath();c.ellipse(-4,0,3.4,6.6,0,0,6.283);c.ellipse(4,0,3.4,6.6,0,0,6.283);c.fill();c.fillStyle='#3a8a2a';c.fillRect(-1,-9,2,4);c.fillStyle='#1a0820';c.beginPath();c.moveTo(-5,-2);c.lineTo(-2,-2);c.lineTo(-3.5,-5);c.closePath();c.moveTo(5,-2);c.lineTo(2,-2);c.lineTo(3.5,-5);c.closePath();c.fill();c.fillRect(-4,2,8,1.6)}
      else if(k===3){const gl=['#ff9ec8','#9ed8ff','#ffe27a'];c.fillStyle=gl[(Math.abs(x)|0)%3];c.beginPath();c.ellipse(0,0,6,8,0,0,6.283);c.fill();c.fillStyle='#fff';c.fillRect(-6,-1,12,1.6);c.fillStyle='#ff5a8a';c.fillRect(-4,3,8,1.4)}
      else if(k===4){c.fillStyle='#ff7a59';c.beginPath();for(let a=0;a<10;a++){const r=a%2?3:8,t2=a*Math.PI/5-Math.PI/2;c.lineTo(Math.cos(t2)*r,Math.sin(t2)*r)}c.closePath();c.fill();c.fillStyle='#ffc0a8';c.beginPath();c.arc(0,0,2,0,6.283);c.fill()}
      else if(k===5){c.fillStyle='#7a5ae0';c.beginPath();c.arc(0,0,7,0,6.283);c.fill();c.fillStyle='#a890ff';c.beginPath();c.arc(-2,-2,3.4,0,6.283);c.fill();c.strokeStyle='#ffd23f';c.lineWidth=1.4;c.beginPath();c.ellipse(0,0,11,3,-.4,0,6.283);c.stroke()}
      c.restore()};
    const shd=(h,a)=>{const n=parseInt(h.slice(1),16);let r=n>>16&255,g=n>>8&255,b=n&255;const T=a>0?255:0,k=Math.abs(a);r=Math.round(r+(T-r)*k);g=Math.round(g+(T-g)*k);b=Math.round(b+(T-b)*k);return 'rgb('+r+','+g+','+b+')'};
    const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
    const crowd=[];for(let i=0;i<78;i++)crowd.push({x:(i*23)%W+((i*7)%5),r:i%3,k:(i*5)%7,p:i*1.7});
    const newOdds=()=>{pr=shuf(PRB);cote=pr.map(p=>Math.round(.94/p*10)/10)};newOdds();
    const go=()=>{if(ph==='done'){newOdds();ph='bet';msg='Choisis ton cheval';msgC='#e8ecff';fin=[];conf=[];return}if(ph!=='bet')return;if(state.coins<BETS[bi]){msg='Pas assez de pièces';msgC='#ff7a8a';SFX.miss();return}
      bet=BETS[bi];casPay(-bet);let r=Math.random(),acc=0;winI=0;for(let i=0;i<5;i++){acc+=pr[i];if(r<acc){winI=i;break}}
      const Tw=6.2+Math.random()*.8;TF=[];let gap=0;const others=shuf([0,1,2,3,4].filter(i=>i!==winI));TF[winI]=Tw;others.forEach(i=>{gap+=.22+Math.random()*.5;TF[i]=Tw+gap});
      WB=[0,1,2,3,4].map(()=>({A:.03+Math.random()*.025,m:2+Math.floor(Math.random()*2),f:Math.random()*6.283}));
      tR=-1.6;ph='race';paid=false;fin=[];lastF=0;order=[0,1,2,3,4].sort((a,b)=>TF[a]-TF[b]);msg='';SFX.blip(500,.06)};
    puzAct=k=>{if(over||paused)return;if(k==='space')go();else if(typeof k==='number'&&ph==='bet'){sel=k;state.hrSel=k;save(true);SFX.blip(500,.03)}};
    ptrAct=(px,py)=>{if(ph==='race')return;const k=casChipHit(px,py,338);if(k>=0&&ph==='bet'){bi=k;state.cbet=k;save(true);SFX.blip(500,.03);return}
      if(casIn(px,py,W/2-80,262,160,24)){go();return}if(ph==='bet'&&py>=L0&&py<L0+5*LH){sel=Math.floor((py-L0)/LH);state.hrSel=sel;save(true);SFX.blip(500,.03)}};
    const prog=i=>{const u=Math.max(0,Math.min(1,tR/TF[i]));return u+WB[i].A*Math.sin(Math.PI*u)*Math.sin(2*Math.PI*WB[i].m*u+WB[i].f)};
    const leg=(hx,hy,p,fr,col,sc)=>{const a=Math.sin(p)*.9,bend=Math.max(0,fr?-Math.sin(p):Math.sin(p))*1.1,kx=hx+Math.sin(a)*6.2,ky=hy+Math.cos(a)*6.2,a2=a+(fr?-bend:bend)*.9,fx=kx+Math.sin(a2)*6,fy=ky+Math.cos(a2)*6;
      c.strokeStyle=col;c.lineWidth=2.6;c.beginPath();c.moveTo(hx,hy);c.lineTo(kx,ky);c.stroke();c.lineWidth=1.8;c.beginPath();c.moveTo(kx,ky);c.lineTo(fx,fy);c.stroke();c.fillStyle='#1a1008';c.fillRect(fx-1.4,fy-.6,3,2)};
    const horse=(x,y,i,pf,run)=>{c.save();c.translate(x,y);c.scale(1.12,1.12);c.lineCap='round';c.lineJoin='round';const bc=HC[i],dk=shd(bc,-.38),lt=shd(bc,.22),bob=run?Math.sin(pf*2)*.9:0;
      c.fillStyle='rgba(0,0,0,.28)';c.beginPath();c.ellipse(1,13,13,2.4,0,0,6.283);c.fill();
      const lc=shd(bc,-.5);leg(-7,3,pf+3.7,false,lc);leg(8,3,pf+.6,true,lc);
      c.translate(0,bob);
      // tail
      c.strokeStyle=dk;c.lineWidth=3;c.beginPath();c.moveTo(-10,-2);c.quadraticCurveTo(-17,-3+Math.sin(pf*1.3)*2,-21,2+Math.sin(pf*1.1)*3);c.stroke();c.lineWidth=1.4;c.strokeStyle=shd(bc,-.15);c.beginPath();c.moveTo(-10,-2);c.quadraticCurveTo(-16,-1+Math.sin(pf*1.3)*2,-20,4+Math.sin(pf*1.1)*3);c.stroke();
      // body
      const g=c.createLinearGradient(0,-7,0,7);g.addColorStop(0,lt);g.addColorStop(.5,bc);g.addColorStop(1,dk);c.fillStyle=g;c.beginPath();c.ellipse(0,0,12,6,0,0,6.283);c.fill();
      c.fillStyle=shd(bc,-.2);c.beginPath();c.ellipse(-7,1.5,5.2,4.6,0,0,6.283);c.fill();
      // neck + head
      c.fillStyle=bc;c.beginPath();c.moveTo(6,-4);c.lineTo(11,-13);c.lineTo(16,-12);c.lineTo(12,0);c.closePath();c.fill();
      const hg=c.createLinearGradient(0,-16,0,-6);hg.addColorStop(0,lt);hg.addColorStop(1,bc);c.fillStyle=hg;c.beginPath();c.ellipse(17.5,-11,5.6,2.9,.55,0,6.283);c.fill();c.fillStyle=shd(bc,-.45);c.beginPath();c.ellipse(21.5,-8.6,2.2,1.9,.55,0,6.283);c.fill();
      c.fillStyle=bc;c.beginPath();c.moveTo(13,-14);c.lineTo(14.2,-18);c.lineTo(16,-14);c.closePath();c.fill();c.fillStyle='#10080a';c.fillRect(18,-12.2,1.6,1.6);c.fillStyle='#fff';c.fillRect(18,-12.2,.7,.7);
      c.strokeStyle='#c0392b';c.lineWidth=.8;c.beginPath();c.moveTo(21,-9);c.lineTo(15,-10.5);c.stroke();
      // mane
      c.strokeStyle=dk;c.lineWidth=2;c.beginPath();c.moveTo(11,-14);for(let q=0;q<5;q++){c.lineTo(10-q*1.1,-12+q*2.2+Math.sin(pf+q)*.7);c.moveTo(11-q*.4,-13+q*2.3)}c.stroke();
      // cloth + number
      c.fillStyle=JC[i];c.fillRect(-4.5,-6.2,8,6);c.fillStyle='#fff';c.font='bold 5px monospace';c.textAlign='center';c.fillText(i+1,-.5,-1.4);
      // front legs over body, hind
      leg(-7,3,pf+3.1,false,shd(bc,-.2));leg(8,3,pf,true,shd(bc,-.2));
      // jockey
      const jb=run?Math.sin(pf*2+.5)*.7:0;
      c.fillStyle='#f4f0e0';c.beginPath();c.moveTo(-1,-5);c.lineTo(4,-5);c.lineTo(5,-1);c.lineTo(2,0);c.closePath();c.fill();
      c.fillStyle='#2a1a10';c.fillRect(3,-1,2.4,5);
      c.fillStyle=JC[i];c.beginPath();c.moveTo(-3,-6.5+jb);c.lineTo(1,-12+jb);c.lineTo(8,-13+jb);c.lineTo(9,-9+jb);c.lineTo(3,-5.5);c.closePath();c.fill();
      c.fillStyle=shd(JC[i],-.3);c.fillRect(0,-9+jb,6,1.1);
      c.strokeStyle=JC[i];c.lineWidth=1.8;c.beginPath();c.moveTo(6,-11+jb);c.lineTo(13,-11);c.stroke();c.strokeStyle='#8a5a34';c.lineWidth=.7;c.beginPath();c.moveTo(13,-11);c.lineTo(15,-9.5);c.stroke();
      c.fillStyle='#f0c8a0';c.beginPath();c.arc(8.4,-15+jb,2.5,0,6.283);c.fill();c.fillStyle=shd(JC[i],-.15);c.beginPath();c.arc(8.4,-15.6+jb,2.7,Math.PI,0);c.fill();c.fillRect(10,-15.6+jb,2.4,.9);
      c.fillStyle='#10143a';c.fillRect(9.6,-15+jb,1.4,.9);
      if(run&&ph==='race'&&tR>0){c.strokeStyle='#f4f0e0';c.lineWidth=.7;c.beginPath();c.moveTo(11,-12);c.lineTo(9+Math.sin(pf*2)*3,-19);c.stroke()}
      c.restore()};
    step=dt=>{t+=dt;flash=Math.max(0,flash-dt*2.2);
      if(ph==='race'){tR+=dt;
        if(tR>0&&tR<TF[order[4]]+.3){hoofT-=dt;if(hoofT<=0){const PT=[.085,.085,.09,.17];SFX.hoof(hoofI%4===0?1:.75);hoofT=PT[hoofI%4];hoofI++}}else hoofI=0;
        for(const i of order)if(!fin.includes(i)&&tR>=TF[i]){fin.push(i);if(fin.length===1){flash=1;SFX.blip(880,.08)}}
        if(tR>TF[order[0]]+.2&&!paid){paid=true;if(sel===winI){const ret=Math.round(bet*cote[winI]);casPay(ret);msg=NAMES[winI]+' gagne ! +'+(ret-bet)+' pièces (×'+cote[winI]+')';msgC='#4be07a';SFX.heart();for(let q=0;q<46;q++)conf.push({x:XF-30+Math.random()*60,y:L0+10,vx:(Math.random()-.5)*170,vy:-70-Math.random()*120,t:0,c:['#ffd23f','#ff5a6e','#58a8ff','#4be07a','#fff'][q%5]})}else{msg=NAMES[winI]+' gagne… −'+bet;msgC='#ff7a8a';SFX.miss()}}
        if(tR>TF[order[4]]+.8)ph='done'}
      dust.forEach(d=>{d.t+=dt;d.x-=34*dt;d.y-=14*dt});dust=dust.filter(d=>d.t<.55);conf.forEach(f=>{f.t+=dt;f.x+=f.vx*dt;f.y+=f.vy*dt;f.vy+=260*dt});conf=conf.filter(f=>f.t<1.6);
      // décor
      const sg=c.createLinearGradient(0,0,0,H);sg.addColorStop(0,HT.gr[0]);sg.addColorStop(1,HT.gr[1]);c.fillStyle=sg;c.fillRect(0,0,W,H);
      for(let y=226;y<H;y+=10){c.fillStyle=(y/10)%2?'rgba(255,255,255,.035)':'rgba(0,0,0,.05)';c.fillRect(0,y,W,10)}
      casHead(c,W,'COURSE DE CHEVAUX');
      // tribune
      const tg=c.createLinearGradient(0,22,0,L0);tg.addColorStop(0,HT.sky[0]);tg.addColorStop(1,HT.sky[1]);c.fillStyle=tg;c.fillRect(0,22,W,L0-22);
      if(THI===5)starsF.forEach(q=>{c.globalAlpha=.4+.6*Math.abs(Math.sin(t*1.6+q.p));c.fillStyle='#fff';c.fillRect(q.x,q.y,1.4,1.4);c.globalAlpha=1});
      if(THI===5){c.fillStyle='#7a5ae0';c.beginPath();c.arc(W-46,34,6,0,6.283);c.fill();c.fillStyle='#a890ff';c.beginPath();c.arc(W-48,32,3,0,6.283);c.fill();c.fillStyle='#e8a0ff';c.beginPath();c.arc(30,30,3.4,0,6.283);c.fill()}
      if(THI===4){c.strokeStyle='rgba(255,255,255,.35)';c.lineWidth=1;c.beginPath();for(let x=0;x<=W;x+=4){const y=40+Math.sin(x/9+t*2)*1.6;x?c.lineTo(x,y):c.moveTo(x,y)}c.stroke()}
      if(THI===2){c.fillStyle='#f4e8c0';c.beginPath();c.arc(W-34,32,6.5,0,6.283);c.fill();c.fillStyle=HT.sky[0];c.beginPath();c.arc(W-31,30,5.6,0,6.283);c.fill()}
      crowd.forEach(q=>{const bob=ph==='race'&&tR>0?Math.abs(Math.sin(t*7+q.p))*2:Math.sin(t*1.4+q.p)*.5,yy=27+q.r*5.4-bob;c.fillStyle=HT.cr[q.k];c.fillRect(q.x-1.5,yy,3,3);c.fillStyle=THI===5?'#6ae88a':THI===2&&q.k%2?'#f4f0ff':'#f0c8a0';c.fillRect(q.x-1,yy-2.2,2,2);if(THI===1&&q.k%2===0){c.fillStyle='#d42a3a';c.fillRect(q.x-1,yy-3.4,2,1.3);c.fillStyle='#fff';c.fillRect(q.x-1,yy-3.6,.8,.8)}});
      c.fillStyle='#e8e0c8';c.fillRect(0,L0-3,W,3);c.fillStyle='#b8aa88';c.fillRect(0,L0-1,W,1);
      for(let x=2;x<W;x+=18){c.fillStyle=HT.fl[(x/18|0)%3];c.beginPath();c.moveTo(x,23);c.lineTo(x+8,23);c.lineTo(x+4,29);c.closePath();c.fill()}
      // pistes
      for(let i=0;i<5;i++){const y=L0+i*LH,s=i===sel&&ph==='bet';const lg=c.createLinearGradient(0,y,0,y+LH);lg.addColorStop(0,i%2?HT.ln[1]:HT.ln[0]);lg.addColorStop(1,i%2?HT.lb[0]:HT.lb[1]);c.fillStyle=lg;c.fillRect(0,y,W,LH);
        for(let q=0;q<26;q++){c.fillStyle=q%2?HT.sp[0]:HT.sp[1];c.fillRect((q*53+i*17)%W,y+4+(q*11)%(LH-8),2,1)}
        c.fillStyle=HT.rl;c.fillRect(0,y,W,1.5);
        if(s){c.strokeStyle='#ffd23f';c.lineWidth=2;c.strokeRect(1,y+1,W-2,LH-2)}}
      c.fillStyle='#fff';c.fillRect(0,L0+5*LH,W,2);for(let x=6;x<W;x+=22){c.fillStyle='#e8e8e8';c.fillRect(x,L0+5*LH,2,6)}
      // panneau gauche
      for(let i=0;i<5;i++){const y=L0+i*LH,s=i===sel&&ph==='bet';c.fillStyle=s?'#2a2060':'#10143a';c.fillRect(0,y+1,BW,LH-1);c.fillStyle=JC[i];c.fillRect(0,y+1,3,LH-1);
        c.fillStyle=JC[i];c.beginPath();c.arc(13,y+LH/2,7.5,0,6.283);c.fill();c.fillStyle='#fff';c.font='bold 10px monospace';c.textAlign='center';c.fillText(i+1,13,y+LH/2+3.6);
        c.textAlign='left';c.fillStyle='#e8ecff';c.font='bold 8px monospace';c.fillText(NAMES[i],24,y+LH/2-2);c.fillStyle='#ffd23f';c.font='bold 10px monospace';c.fillText('×'+cote[i],24,y+LH/2+9)}
      // départ / arrivée
      if(ph==='bet'||tR<0){c.fillStyle='#d8d8e0';c.fillRect(XS-22,L0,3,5*LH);for(let i=0;i<5;i++){c.fillStyle='#8a8a98';c.fillRect(XS-22,L0+i*LH+5,10,LH-10);c.fillStyle='#b0b0bc';c.fillRect(XS-22,L0+i*LH+5,10,2)}}
      for(let j=0;j<5*LH;j+=6){const o=(j/6)%2;c.fillStyle=o?'#10143a':'#fff';c.fillRect(XF+8,L0+j,3,6);c.fillStyle=o?'#fff':'#10143a';c.fillRect(XF+11,L0+j,3,6)}
      c.fillStyle='#10143a';c.fillRect(XF+3,24,26,8);c.fillStyle='#ffd23f';c.font='bold 7px monospace';c.textAlign='center';c.fillText('ARRIVÉE',XF+16,30.5);
      // chevaux (ordre pour la profondeur)
      const hs=[];for(let i=0;i<5;i++){const y=L0+i*LH+LH/2+3;let x,pf,run=true;if(ph==='bet'||tR<0){x=XS;pf=ph==='bet'?t*2+i:Math.sin(t*30+i)*.4;run=false}else{const u=tR/TF[i];if(u<1)x=XS+(XF-XS)*prog(i);else x=Math.min(W-26,XF+(tR-TF[i])*48);pf=tR*(u<1?17:7)+i*1.3}
        if(ph==='race'&&tR>0&&Math.random()<.55)dust.push({x:x-14,y:y+9,t:0});hs.push([x,y,i,pf,run])}
      hs.forEach(([x,y,i,pf,run])=>horse(x,y,i,pf,run));
      dust.forEach(d=>{c.globalAlpha=.5*(1-d.t/.55);c.fillStyle=HT.du;c.beginPath();c.arc(d.x,d.y,2+d.t*6,0,6.283);c.fill();c.globalAlpha=1});
      // décor du thème
      if(THI>0){[[14,238],[346,238],[16,316],[344,316],[18,346],[342,346]].forEach(([x,y],q)=>{if(THI===3||THI===4||THI===5||THI===1||THI===2)gdc(THI,x,y,q<2?.9:q<4?1.1:1)})}
      if(THI===2)for(let k2=0;k2<3;k2++){const bx=((t*46+k2*130)%(W+50))-20,by=32+Math.sin(t*5+k2*2)*4,fl2=Math.sin(t*20+k2)*2.4;c.fillStyle='#10061a';c.beginPath();c.moveTo(bx,by);c.lineTo(bx-5,by-fl2);c.lineTo(bx-3,by+1.6);c.lineTo(bx,by+.6);c.lineTo(bx+3,by+1.6);c.lineTo(bx+5,by-fl2);c.closePath();c.fill()}
      if(THI===1)flakes.forEach(f=>{f.y+=f.v*dt;f.x+=Math.sin(t+f.p)*.3;if(f.y>H){f.y=-3;f.x=Math.random()*W}c.fillStyle='rgba(255,255,255,.85)';c.beginPath();c.arc(f.x,f.y,f.r,0,6.283);c.fill()});
      if(THI===4)for(let q=0;q<7;q++){const bx=(q*53+20)%W,by=H-((t*22+q*47)%(H-230))-6;c.strokeStyle='rgba(200,240,255,.55)';c.lineWidth=1;c.beginPath();c.arc(bx,by,2+q%3,0,6.283);c.stroke()}
      if(THI===3)for(let q=0;q<3;q++){const bx=((t*26+q*130)%(W+30))-10,by=60+q*40+Math.sin(t*4+q)*8,w2=Math.abs(Math.sin(t*14+q))*3+1;c.fillStyle=['#ff9ec8','#ffe27a','#9ed8ff'][q];c.fillRect(bx-w2,by-1.5,w2,3);c.fillRect(bx,by-1.5,w2,3)}
      // ton cheval
      if(ph==='bet'){const y=L0+sel*LH+LH/2;c.fillStyle='#ffd23f';c.beginPath();c.moveTo(BW+1,y);c.lineTo(BW-7,y-6);c.lineTo(BW-7,y+6);c.closePath();c.fill()}
      // ordre d'arrivée
      fin.forEach((i,r)=>{const x=W/2-56+r*24,y=L0+5*LH+10;c.fillStyle='#10143a';c.beginPath();c.arc(x,y+6,9.5,0,6.283);c.fill();c.fillStyle=JC[i];c.beginPath();c.arc(x,y+6,8,0,6.283);c.fill();c.fillStyle='#fff';c.font='bold 8px monospace';c.textAlign='center';c.fillText(i+1,x,y+9);c.fillStyle=r===0?'#ffd23f':'#cfd8ff';c.font='bold 7px monospace';c.fillText(r+1+(r?'e':'er'),x,y-1)});
      conf.forEach(f=>{c.globalAlpha=Math.max(0,1-f.t/1.6);c.fillStyle=f.c;c.fillRect(f.x,f.y,3,2);c.globalAlpha=1});
      if(flash>0){c.fillStyle='rgba(255,255,255,'+flash*.55+')';c.fillRect(0,L0,W,5*LH)}
      if(ph==='race'&&tR<0){c.fillStyle='rgba(0,0,0,.35)';c.fillRect(0,L0,W,5*LH);c.fillStyle='#ffd23f';c.font='bold 40px monospace';c.textAlign='center';c.fillText(tR<-1.07?'3':tR<-.53?'2':'1',W/2,L0+5*LH/2+14)}
      else if(ph==='race'&&tR<.5){c.fillStyle='#4be07a';c.font='bold 26px monospace';c.textAlign='center';c.fillText('PARTEZ !',W/2,L0+5*LH/2+8)}
      c.textAlign='center';c.fillStyle=msgC;c.font='bold 12px monospace';c.fillText(msg,W/2,254);
      casBtn(c,W/2-80,262,160,24,ph==='race'?'…':ph==='done'?'NOUVELLE COURSE (Espace)':'PARTIR (Espace)','#4be07a',ph==='race');
      c.fillStyle='#e8ecff';c.font='bold 11px monospace';c.fillText('Mise : '+BETS[bi]+' sur '+(sel+1)+' · '+NAMES[sel]+' (×'+cote[sel]+' = '+Math.round(BETS[bi]*cote[sel])+')',W/2,304);c.fillStyle='#9fd8b8';c.font='10px monospace';c.fillText('Touches 1 à 5 · clique une ligne pour choisir',W/2,319);casChips(c,338,bi,ph!=='bet');c.textAlign='left'};
  }else if(id==='coin'){
    let bi=Math.min(4,state.cbet||0),side='pile',ph='bet',pot=0,bet0=0,streak=0,res='pile',tt=0,hist=[],msg='Choisis pile ou face',msgC='#e8ecff',t=0;
    const MUL=1.9,MAXS=12;
    run.pay=()=>0;
    const flip=()=>{ph='flip';tt=0;res=Math.random()<.5?'pile':'face';msg='';SFX.blip(500,.05)};
    const start=()=>{if(state.coins<BETS[bi]){msg='Pas assez de pièces';msgC='#ff7a8a';SFX.miss();return}bet0=BETS[bi];casPay(-bet0);pot=bet0;streak=0;hist=[];flip()};
    const cash=()=>{if(ph!=='win')return;casPay(pot);msg='Encaissé : +'+(pot-bet0)+' pièces !';msgC='#4be07a';SFX.heart();ph='cashed';pot=0};
    const main=()=>{if(over||paused)return;if(ph==='bet'||ph==='lost'||ph==='cashed')start();else if(ph==='win')flip()};
    puzAct=k=>{if(over||paused)return;if(k==='space')main();else if(k==='pile'||k==='face'){if(ph!=='flip'){side=k;SFX.blip(500,.03)}}else if(k==='cash')cash();else if(k==='left'||k==='right'){if(ph!=='flip'){side=side==='pile'?'face':'pile';SFX.blip(500,.03)}}};
    ptrAct=(px,py)=>{const k=casChipHit(px,py,338);if(k>=0&&(ph==='bet'||ph==='lost'||ph==='cashed')){bi=k;state.cbet=k;save(true);SFX.blip(500,.03);return}
      if(ph!=='flip'){if(casIn(px,py,W/2-130,206,120,24)){side='pile';SFX.blip(500,.03);return}if(casIn(px,py,W/2+10,206,120,24)){side='face';SFX.blip(500,.03);return}}
      if(casIn(px,py,W/2-135,238,130,24)){main();return}if(casIn(px,py,W/2+5,238,130,24))cash()};
    const THI=Math.min(5,state.cnTh||0),TH=SLOT_TH[THI];
    const CP=[{e:'#a8781a',g:['#fff3a0','#ffd23f','#c8901a'],k:'#8a5a10',l:'#ffe9a0',em:['one','crown']},{e:'#7a1020',g:['#ff9aa6','#e03040','#8a1220'],k:'#ffe9a0',l:'#fff4c8',em:['flake','tree']},{e:'#8a3a08',g:['#ffd090','#ff9a30','#c85a08'],k:'#2a0a30',l:'#ffe27a',em:['bat','pumpkin']},{e:'#a04a88',g:['#fff0f8','#ffc0e0','#e07ab8'],k:'#7a3a78',l:'#fff4a0',em:['egg','bunny']},{e:'#0a6a8a',g:['#d8fbff','#7fe0f8','#2a9ac0'],k:'#06324a',l:'#d8fbff',em:['starfish','fish']},{e:'#4a2ab0',g:['#f0e0ff','#b890ff','#6a4ad0'],k:'#14194a',l:'#e8d8ff',em:['star','planet']}];
    const PL=CP[THI];
    const emb=(kind,r)=>{c.fillStyle=PL.k;c.strokeStyle=PL.k;c.lineCap='round';c.lineJoin='round';
      if(kind==='one'){c.font='bold '+Math.round(r*1.15)+'px monospace';c.textAlign='center';c.fillText('1',0,r*.38)}
      else if(kind==='crown'){c.fillStyle=PL.k;c.beginPath();c.arc(0,r*.08,r*.34,0,6.283);c.fill();c.fillStyle=PL.l;c.fillRect(-r*.13,-r*.02,r*.07,r*.07);c.fillRect(r*.07,-r*.02,r*.07,r*.07);c.fillRect(-r*.12,r*.22,r*.24,r*.04);c.fillStyle=PL.k;c.beginPath();c.moveTo(-r*.36,-r*.18);c.lineTo(-r*.36,-r*.52);c.lineTo(-r*.18,-r*.36);c.lineTo(0,-r*.58);c.lineTo(r*.18,-r*.36);c.lineTo(r*.36,-r*.52);c.lineTo(r*.36,-r*.18);c.closePath();c.fill()}
      else if(kind==='flake'){c.lineWidth=r*.07;for(let q=0;q<6;q++){c.save();c.rotate(q*Math.PI/3);c.beginPath();c.moveTo(0,0);c.lineTo(0,-r*.55);c.moveTo(0,-r*.3);c.lineTo(-r*.14,-r*.44);c.moveTo(0,-r*.3);c.lineTo(r*.14,-r*.44);c.stroke();c.restore()}}
      else if(kind==='tree'){const lv=[[-.1,.32],[ .1,.42],[.3,.5]];lv.forEach(([y,w])=>{c.beginPath();c.moveTo(0,y*r-r*.34);c.lineTo(-w*r,y*r+r*.2);c.lineTo(w*r,y*r+r*.2);c.closePath();c.fill()});c.fillRect(-r*.06,r*.46,r*.12,r*.14);c.fillStyle=PL.l;c.beginPath();for(let a=0;a<10;a++){const rr=a%2?r*.05:r*.12,t2=a*Math.PI/5-Math.PI/2;c.lineTo(Math.cos(t2)*rr,-r*.46+Math.sin(t2)*rr)}c.closePath();c.fill()}
      else if(kind==='bat'){c.beginPath();c.ellipse(0,r*.05,r*.1,r*.16,0,0,6.283);c.fill();c.beginPath();c.moveTo(-r*.08,-r*.04);c.lineTo(-r*.52,-r*.2);c.lineTo(-r*.4,r*.02);c.lineTo(-r*.3,r*.06);c.lineTo(-r*.2,r*.14);c.lineTo(-r*.1,r*.1);c.closePath();c.fill();c.beginPath();c.moveTo(r*.08,-r*.04);c.lineTo(r*.52,-r*.2);c.lineTo(r*.4,r*.02);c.lineTo(r*.3,r*.06);c.lineTo(r*.2,r*.14);c.lineTo(r*.1,r*.1);c.closePath();c.fill();c.beginPath();c.moveTo(-r*.08,-r*.1);c.lineTo(-r*.05,-r*.25);c.lineTo(0,-r*.12);c.lineTo(r*.05,-r*.25);c.lineTo(r*.08,-r*.1);c.closePath();c.fill()}
      else if(kind==='pumpkin'){c.beginPath();c.ellipse(0,r*.05,r*.4,r*.32,0,0,6.283);c.fill();c.fillRect(-r*.04,-r*.4,r*.08,r*.12);c.fillStyle=PL.l;c.beginPath();c.moveTo(-r*.2,-r*.02);c.lineTo(-r*.08,-r*.02);c.lineTo(-r*.14,-r*.14);c.closePath();c.moveTo(r*.2,-r*.02);c.lineTo(r*.08,-r*.02);c.lineTo(r*.14,-r*.14);c.closePath();c.fill();c.beginPath();c.moveTo(-r*.24,r*.12);c.lineTo(-r*.12,r*.2);c.lineTo(0,r*.12);c.lineTo(r*.12,r*.2);c.lineTo(r*.24,r*.12);c.lineTo(r*.12,r*.26);c.lineTo(-r*.12,r*.26);c.closePath();c.fill()}
      else if(kind==='egg'){c.beginPath();c.ellipse(0,r*.04,r*.3,r*.4,0,0,6.283);c.fill();c.strokeStyle=PL.l;c.lineWidth=r*.06;c.beginPath();c.moveTo(-r*.3,0);for(let q=0;q<6;q++)c.lineTo(-r*.3+q*r*.12+r*.06,q%2?-r*.06:r*.08);c.stroke();c.beginPath();c.moveTo(-r*.28,r*.22);c.lineTo(r*.28,r*.22);c.stroke()}
      else if(kind==='bunny'){c.beginPath();c.ellipse(0,r*.12,r*.28,r*.26,0,0,6.283);c.fill();c.beginPath();c.ellipse(-r*.14,-r*.3,r*.07,r*.26,-.12,0,6.283);c.ellipse(r*.14,-r*.3,r*.07,r*.26,.12,0,6.283);c.fill();c.fillStyle=PL.l;c.fillRect(-r*.14,r*.06,r*.07,r*.07);c.fillRect(r*.07,r*.06,r*.07,r*.07);c.fillRect(-r*.04,r*.18,r*.08,r*.06)}
      else if(kind==='starfish'||kind==='star'){c.beginPath();for(let a=0;a<10;a++){const rr=a%2?r*.17:r*.46,t2=a*Math.PI/5-Math.PI/2;c.lineTo(Math.cos(t2)*rr,Math.sin(t2)*rr+r*.03)}c.closePath();c.fill();if(kind==='starfish'){c.fillStyle=PL.l;for(let a=0;a<5;a++){const t2=a*Math.PI*2/5-Math.PI/2;c.fillRect(Math.cos(t2)*r*.22-1,Math.sin(t2)*r*.22+r*.03-1,2,2)}}}
      else if(kind==='fish'){c.beginPath();c.ellipse(-r*.04,0,r*.34,r*.2,0,0,6.283);c.fill();c.beginPath();c.moveTo(r*.26,0);c.lineTo(r*.5,-r*.2);c.lineTo(r*.5,r*.2);c.closePath();c.fill();c.fillStyle=PL.l;c.beginPath();c.arc(-r*.2,-r*.04,r*.05,0,6.283);c.fill();c.fillRect(r*.02,-r*.12,r*.04,r*.24)}
      else if(kind==='planet'){c.beginPath();c.arc(0,0,r*.28,0,6.283);c.fill();c.strokeStyle=PL.k;c.lineWidth=r*.07;c.beginPath();c.ellipse(0,0,r*.5,r*.14,-.4,0,6.283);c.stroke();c.fillStyle=PL.l;c.beginPath();c.arc(-r*.08,-r*.08,r*.08,0,6.283);c.fill()}};
    const coin=(cx,cy,r,sd,sx)=>{c.save();c.translate(cx,cy);const a=Math.abs(sx);
      if(a<.14){c.fillStyle=PL.e;c.fillRect(-4,-r,8,r*2);c.fillStyle=PL.g[1];c.fillRect(-2,-r,2,r*2)}else{c.scale(sx,1);
      c.fillStyle='rgba(0,0,0,.25)';c.beginPath();c.ellipse(5,6,r,r,0,0,6.283);c.fill();
      c.fillStyle=PL.e;c.beginPath();c.arc(0,0,r,0,6.283);c.fill();const g=c.createRadialGradient(-r*.35,-r*.4,r*.1,0,0,r);g.addColorStop(0,PL.g[0]);g.addColorStop(.5,PL.g[1]);g.addColorStop(1,PL.g[2]);c.fillStyle=g;c.beginPath();c.arc(0,0,r-3,0,6.283);c.fill();c.strokeStyle=PL.e;c.lineWidth=2;c.beginPath();c.arc(0,0,r-9,0,6.283);c.stroke();
      for(let i=0;i<20;i++){const q=i*.314;c.fillStyle=PL.g[2];c.fillRect(Math.cos(q)*(r-6)-1,Math.sin(q)*(r-6)-1,2,2)}
      emb(PL.em[sd==='pile'?0:1],r);c.fillStyle=PL.k;c.font='bold 9px monospace';c.textAlign='center';c.fillText(sd==='pile'?'PILE':'FACE',0,r-14)}
      c.restore()};
    step=dt=>{t+=dt;
      if(ph==='flip'){tt+=dt;if(tt>=1.5){hist.push(res);if(res===side){streak++;pot=Math.round(pot*MUL);if(streak>=MAXS){msg='Série maximale ! Encaissement…';msgC='#ffe066';ph='win';cash();}else{ph='win';msg=(res==='pile'?'PILE':'FACE')+' ! Tu as gagné : cagnotte '+pot;msgC='#4be07a';SFX.coin()}}else{ph='lost';msg=(res==='pile'?'PILE':'FACE')+'… perdu −'+bet0;msgC='#ff7a8a';SFX.miss();pot=0}}}
      const g=c.createLinearGradient(0,0,0,H);if(THI===0){g.addColorStop(0,'#2a1a5a');g.addColorStop(1,'#140c30')}else{g.addColorStop(0,TH.bg2);g.addColorStop(1,TH.bg)}c.fillStyle=g;c.fillRect(0,0,W,H);c.fillStyle='rgba(255,224,102,.06)';c.beginPath();c.arc(W/2,100,120,0,6.283);c.fill();casHead(c,W,'PILE OU FACE');thDecor(c,THI,t,W,H);
      let cx=W/2,cy=100,sx=1,sd=ph==='flip'?res:ph==='bet'?side:res;
      if(ph==='flip'){const u=Math.min(1,tt/1.5),ang=u*Math.PI*8+(res==='pile'?0:Math.PI);sx=Math.cos(ang);sd=sx>=0?'pile':'face';if(sx<0)sx=-sx;cy=100-80*Math.sin(u*Math.PI)*(1-u*.2);const sh=1-Math.sin(u*Math.PI);c.fillStyle='rgba(0,0,0,'+(.15+.2*sh)+')';c.beginPath();c.ellipse(W/2,160,34+sh*10,7,0,0,6.283);c.fill()}
      else{c.fillStyle='rgba(0,0,0,.3)';c.beginPath();c.ellipse(W/2,160,42,7,0,0,6.283);c.fill()}
      coin(cx,cy,50,sd,ph==='flip'?(Math.cos(Math.min(1,tt/1.5)*Math.PI*8+(res==='pile'?0:Math.PI))>=0?sx:-sx):1);
      hist.slice(-12).forEach((h,i,a)=>{const x=W/2-(a.length-1)*9+i*18;c.fillStyle=h==='pile'?'#ffd23f':'#c8a0ff';c.beginPath();c.arc(x,180,6,0,6.283);c.fill();c.fillStyle='#10143a';c.font='bold 8px monospace';c.textAlign='center';c.fillText(h==='pile'?'P':'F',x,183)});
      c.textAlign='center';c.fillStyle=msgC;c.font='bold 12px monospace';c.fillText(msg,W/2,198);
      const dis=ph==='flip';casBtn(c,W/2-130,206,120,24,'PILE (P)',side==='pile'?'#ffd23f':'#6a70a8',dis);casBtn(c,W/2+10,206,120,24,'FACE (F)',side==='face'?'#ffd23f':'#6a70a8',dis);
      if(side==='pile'&&!dis){c.strokeStyle='#ffd23f';c.lineWidth=2;c.strokeRect(W/2-129,207,118,22)}else if(!dis){c.strokeStyle='#ffd23f';c.lineWidth=2;c.strokeRect(W/2+11,207,118,22)}
      casBtn(c,W/2-135,238,130,24,dis?'…':ph==='win'?'RELANCER (Espace)':'LANCER (Espace)','#4be07a',dis);casBtn(c,W/2+5,238,130,24,ph==='win'?'ENCAISSER '+pot+' (E)':'ENCAISSER','#ffd23f',ph!=='win');
      c.fillStyle='#e8ecff';c.font='bold 11px monospace';c.textAlign='center';c.fillText(ph==='win'||ph==='flip'?'Cagnotte : '+pot+' · si tu gagnes : '+Math.round(pot*MUL):'Mise : '+BETS[bi]+' pièces · ×'+MUL+' à chaque victoire',W/2,284);
      c.fillStyle='#9a90d0';c.font='10px monospace';c.fillText('Série : '+streak+' · une défaite fait perdre la cagnotte',W/2,302);c.fillText('P / F : choisir · E : encaisser',W/2,316);
      casChips(c,338,bi,ph==='flip'||ph==='win');c.textAlign='left'};
  }else if(id==='crash'){
    const AUTO=[0,1.5,2,3,5,10];
    let bi=Math.min(4,state.cbet||0),ai=Math.min(5,state.crAu??2),ph='bet',tt=0,m=1,mc=1,cp=2,bet=0,cashed=0,hist=(state.crH||[]).slice(-10),msg='Mise puis décolle',msgC='#e8ecff',t=0,pts=[],boom=0,fx=[],tmax=8,ymax=2;
    const stars=[];for(let i=0;i<50;i++)stars.push({x:Math.random()*W,y:22+Math.random()*190,p:Math.random()*6});
    run.pay=()=>0;
    const CX0=36,CX1=336,CY0=40,CY1=208;
    const go=()=>{if(over||paused)return;if(ph==='run')return;if(state.coins<BETS[bi]){msg='Pas assez de pièces';msgC='#ff7a8a';SFX.miss();return}
      bet=BETS[bi];casPay(-bet);const r=Math.random(),raw=.96/(1-r);cp=Math.min(1000,Math.max(1,Math.floor(raw*100)/100));ph='run';tt=0;m=1;mc=1;cashed=0;pts=[[0,1]];fx=[];boom=0;msg='';SFX.blip(300,.1)};
    const cash=()=>{if(ph!=='run'||cashed)return;cashed=Math.floor(m*100)/100;const ret=Math.round(bet*cashed);casPay(ret);msg='Encaissé à ×'+cashed.toFixed(2)+' !  +'+(ret-bet)+' pièces';msgC='#4be07a';SFX.heart()};
    const main=()=>{if(ph==='run')cash();else go()};
    puzAct=k=>{if(over||paused)return;if(k==='space')main();else if((k==='left'||k==='right')&&ph!=='run'){ai=(ai+(k==='left'?5:1))%6;state.crAu=ai;save(true);SFX.blip(500,.03)}};
    ptrAct=(px,py)=>{if(ph!=='run'){const k=casChipHit(px,py,338);if(k>=0){bi=k;state.cbet=k;save(true);SFX.blip(500,.03);return}}
      if(casIn(px,py,W/2-90,252,180,26)){main();return}if(ph!=='run'&&casIn(px,py,W/2-80,284,160,18)){puzAct('right');return}};
    const mapX=x=>CX0+(x/tmax)*(CX1-CX0),mapY=y=>CY1-((y-1)/(ymax-1))*(CY1-CY0);
    step=dt=>{t+=dt;boom=Math.max(0,boom-dt*1.6);
      if(ph==='run'){tt+=dt;mc=Math.min(cp,Math.exp(.11*tt));m=Math.floor(mc*100)/100;pts.push([tt,mc]);if(pts.length>900){const h=pts.length>>1;pts=pts.filter((_,i)=>i>=h||i%2===0)}
        if(!cashed&&AUTO[ai]&&m>=AUTO[ai])cash();
        if(mc>=cp){ph='crash';boom=1;hist.push(cp);hist=hist.slice(-10);state.crH=hist;save(true);for(let q=0;q<46;q++){const a=Math.random()*6.283,v=40+Math.random()*130;fx.push({x:0,y:0,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:0,c:['#ffd23f','#ff9f2a','#ff5a6e','#fff'][q%4]})}
          if(!cashed){msg='CRASH à ×'+cp.toFixed(2)+'  −'+bet+' pièces';msgC='#ff7a8a';SFX.death()}else{msg+='  (crash à ×'+cp.toFixed(2)+')';SFX.miss()}}}
      if(ph==='bet'){tmax=8;ymax=2}else{tmax=Math.max(8,tt*1.15);ymax=Math.max(2,mc*1.2)}
      fx.forEach(f=>{f.t+=dt;f.x+=f.vx*dt;f.y+=f.vy*dt;f.vy+=80*dt});fx=fx.filter(f=>f.t<1);
      const bg=c.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#0e1038');bg.addColorStop(1,'#07081e');c.fillStyle=bg;c.fillRect(0,0,W,H);casHead(c,W,'CRASH');
      stars.forEach(q=>{c.globalAlpha=.25+.5*Math.abs(Math.sin(t*1.3+q.p));c.fillStyle='#cfd8ff';c.fillRect(q.x,q.y,1.2,1.2);c.globalAlpha=1});
      c.fillStyle='rgba(20,26,80,.55)';c.fillRect(CX0,CY0,CX1-CX0,CY1-CY0);c.strokeStyle='rgba(140,160,255,.22)';c.lineWidth=1;
      const gl=[1,1.5,2,3,5,10,20,50,100,200,500,1000];c.font='9px monospace';c.textAlign='left';gl.forEach(v=>{if(v>ymax)return;const y=mapY(v);if(y<CY0||y>CY1)return;c.beginPath();c.moveTo(CX0,y);c.lineTo(CX1,y);c.stroke();c.fillStyle='#8f96c8';c.fillText('×'+v,CX1+2,y+3)});
      c.strokeStyle='#8f96c8';c.beginPath();c.moveTo(CX0,CY0);c.lineTo(CX0,CY1);c.lineTo(CX1,CY1);c.stroke();
      // courbe
      const crashed=ph==='crash',col=crashed?'#ff5a6e':cashed?'#4be07a':'#ffb347';
      if(pts.length>1){c.beginPath();pts.forEach(([x,y],i)=>{const px=mapX(x),py=mapY(y);i?c.lineTo(px,py):c.moveTo(px,py)});c.lineTo(mapX(pts[pts.length-1][0]),CY1);c.lineTo(CX0,CY1);c.closePath();const ag=c.createLinearGradient(0,CY0,0,CY1);ag.addColorStop(0,crashed?'rgba(255,90,110,.35)':'rgba(255,179,71,.35)');ag.addColorStop(1,'rgba(255,179,71,0)');c.fillStyle=ag;c.fill();
        c.strokeStyle=col;c.lineWidth=3;c.lineJoin='round';c.beginPath();pts.forEach(([x,y],i)=>{const px=mapX(x),py=mapY(y);i?c.lineTo(px,py):c.moveTo(px,py)});c.stroke()}
      const L=pts.length?[tt,mc]:[0,1],ex=mapX(L[0]),ey=mapY(L[1]);
      if(ph==='run'||ph==='bet'){const ang=-Math.atan2(.11*mc/(ymax-1)*(CY1-CY0),(CX1-CX0)/tmax);drawRk(c,ex,ey,ang,ph==='run',CRSK[Math.min(CRSK.length-1,state.crSk||0)])}
      if(crashed||boom>0){fx.forEach(f=>{c.globalAlpha=Math.max(0,1-f.t);c.fillStyle=f.c;c.fillRect(ex+f.x-2,ey+f.y-2,4,4)});c.globalAlpha=1;if(crashed){c.fillStyle='rgba(255,90,60,'+boom*.5+')';c.beginPath();c.arc(ex,ey,10+30*(1-boom),0,6.283);c.fill()}}
      c.textAlign='center';c.font='bold 40px monospace';c.fillStyle=crashed?'#ff5a6e':cashed?'#4be07a':'#ffffff';c.fillText('×'+m.toFixed(2),CX0+95,CY0+52);
      if(ph==='bet'){c.font='11px monospace';c.fillStyle='#8f96c8';c.fillText(AUTO[ai]?'Encaissement auto à ×'+AUTO[ai]:'Encaisse avant le crash',CX0+95,CY0+70)}
      else if(ph==='run'){c.font='11px monospace';c.fillStyle=cashed?'#4be07a':'#ffd23f';c.fillText(cashed?'Encaissé : '+Math.round(bet*cashed)+' pièces':'Gain actuel : '+Math.round(bet*m)+' pièces',CX0+95,CY0+70)}
      // historique
      c.font='bold 9px monospace';hist.slice().reverse().forEach((h,i)=>{const x=CX0+i*31,y=216;c.fillStyle=h>=2?'#1f8a4a':h>=1.2?'#a8781a':'#a8283c';c.fillRect(x,y,29,13);c.fillStyle='#fff';c.fillText(h.toFixed(2),x+14.5,y+10)});
      c.textAlign='center';c.fillStyle=msgC;c.font='bold 12px monospace';c.fillText(msg,W/2,246);
      const lbl=ph==='run'?(cashed?'EN VOL…':'ENCAISSER ×'+m.toFixed(2)+' (Espace)'):ph==='crash'?'REJOUER (Espace)':'DÉCOLLER (Espace)';casBtn(c,W/2-90,252,180,26,lbl,ph==='run'&&!cashed?'#ffd23f':'#4be07a',ph==='run'&&!!cashed);
      casBtn(c,W/2-80,284,160,18,'AUTO : '+(AUTO[ai]?'×'+AUTO[ai]:'NON')+' (← →)','#58a8ff',ph==='run');
      c.fillStyle='#e8ecff';c.font='bold 11px monospace';c.fillText('Mise : '+(ph==='run'||ph==='crash'?bet:BETS[bi])+' pièces',W/2,317);casChips(c,338,bi,ph==='run');c.textAlign='left'};
  }else if(id==='bingo'){
    const NB=40,PAY=[0,1.2,3,7,18,45,100,250],LNS=[];for(let r=0;r<5;r++)LNS.push([0,1,2,3,4].map(q=>[r,q]));for(let q=0;q<5;q++)LNS.push([0,1,2,3,4].map(r=>[r,q]));LNS.push([0,1,2,3,4].map(i=>[i,i]));LNS.push([0,1,2,3,4].map(i=>[i,4-i]));
    const LET='BINGO',LC=['#3a8cf0','#e0354a','#e8e0d0','#2fbf62','#f2c230'];
    const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
    const newCard=()=>{const cols=[0,1,2,3,4].map(q=>shuf(Array.from({length:15},(_,i)=>q*15+i+1)).slice(0,5));return [0,1,2,3,4].map(r=>[0,1,2,3,4].map(q=>cols[q][r]))};
    let bi=Math.min(4,state.cbet||0),card=newCard(),drawn=[],order=[],ph='bet',tq=0,fast=false,msg='Choisis ta mise',msgC='#e8ecff',t=0,bet=0,nl=0,fx=[],ballT=0;
    const THI=Math.min(5,state.bgTh||0),TH=SLOT_TH[THI],dk=TH.dark;
    run.pay=()=>0;
    const CXc=10,CYc=58,CS=33;
    const has=n=>drawn.includes(n),mk=(r,q)=>(r===2&&q===2)||has(card[r][q]);
    const doneLines=()=>LNS.filter(l=>l.every(([r,q])=>mk(r,q)));
    const full=()=>card.every((row,r)=>row.every((_,q)=>mk(r,q)));
    const go=()=>{if(over||paused)return;if(ph==='draw'){fast=!fast;return}if(state.coins<BETS[bi]){msg='Pas assez de pièces';msgC='#ff7a8a';SFX.miss();return}
      bet=BETS[bi];casPay(-bet);order=shuf(Array.from({length:75},(_,i)=>i+1)).slice(0,NB);drawn=[];ph='draw';tq=.4;fast=false;nl=0;msg='';fx=[];SFX.blip(400,.06)};
    const reroll=()=>{if(ph==='draw')return;card=newCard();drawn=[];ph='bet';nl=0;msg='Nouvelle carte';msgC='#e8ecff';SFX.flip()};
    puzAct=k=>{if(over||paused)return;if(k==='space')go();else if(k==='reroll')reroll()};
    ptrAct=(px,py)=>{if(ph!=='draw'){const k=casChipHit(px,py,338);if(k>=0){bi=k;state.cbet=k;save(true);SFX.blip(500,.03);return}}
      if(casIn(px,py,W/2+10,252,150,26)){go();return}if(ph!=='draw'&&casIn(px,py,10,252,150,26)){reroll();return}};
    const ball=(x,y,r,n)=>{const L=n?'BINGO'[Math.floor((n-1)/15)]:'',cl=n?LC[Math.floor((n-1)/15)]:'#555';const g=c.createRadialGradient(x-r*.35,y-r*.4,r*.1,x,y,r);g.addColorStop(0,'#ffffff');g.addColorStop(.35,cl);g.addColorStop(1,'#10143a');c.fillStyle='rgba(0,0,0,.35)';c.beginPath();c.ellipse(x+1,y+r*.9,r*.9,r*.25,0,0,6.283);c.fill();c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,6.283);c.fill();
      if(n){c.fillStyle='#fbf8ee';c.beginPath();c.arc(x,y,r*.58,0,6.283);c.fill();c.fillStyle='#10143a';c.textAlign='center';c.font='bold '+Math.round(r*.42)+'px monospace';c.fillText(L,x,y-r*.1);c.font='bold '+Math.round(r*.62)+'px monospace';c.fillText(n,x,y+r*.42)}};
    step=dt=>{t+=dt;
      if(ph==='draw'){tq-=dt*(fast?4:1);if(tq<=0&&drawn.length<NB){const n=order[drawn.length],before=doneLines().length;drawn.push(n);ballT=1;tq=.62;SFX.blip(420+n*4,.05);const after=doneLines().length;
          const onCard=card.some(row=>row.includes(n));if(onCard)SFX.coin();
          if(after>before){nl=after;msg=after===1?'LIGNE !':after+' lignes !';msgC='#ffd23f';SFX.heart();for(let q=0;q<26;q++)fx.push({x:100,y:140,vx:(Math.random()-.5)*190,vy:-60-Math.random()*130,t:0,c:['#ffd23f','#ff5a6e','#58a8ff','#4be07a','#fff'][q%5]})}
          if(drawn.length>=NB){ph='done';const L=doneLines().length,f=full(),mu=f?1000:PAY[Math.min(L,7)],ret=Math.round(bet*mu);if(ret>0)casPay(ret);
            if(f){msg='CARTON PLEIN ! ×1000  +'+(ret-bet)+' pièces';msgC='#ffd23f'}else if(ret>0){msg=L+' ligne'+(L>1?'s':'')+' : ×'+mu+'  +'+(ret-bet)+' pièces';msgC='#4be07a';SFX.heart()}else{msg='Aucune ligne… −'+bet+' pièces';msgC='#ff7a8a';SFX.miss()}}}}
      ballT=Math.max(0,ballT-dt*2.2);fx.forEach(f=>{f.t+=dt;f.x+=f.vx*dt;f.y+=f.vy*dt;f.vy+=260*dt});fx=fx.filter(f=>f.t<1.2);
      const bg=c.createLinearGradient(0,0,0,H);if(THI===0){bg.addColorStop(0,'#0f2a5a');bg.addColorStop(1,'#08142e')}else{bg.addColorStop(0,TH.bg2);bg.addColorStop(1,TH.bg)}c.fillStyle=bg;c.fillRect(0,0,W,H);casHead(c,W,'BINGO');thDecor(c,THI,t,W,H);
      for(let i=0;i<5;i++){c.fillStyle=LC[i];c.beginPath();c.arc(CXc+CS/2+i*CS,46,9,0,6.283);c.fill();c.fillStyle=i===2?'#10143a':'#fff';c.font='bold 11px monospace';c.textAlign='center';c.fillText(LET[i],CXc+CS/2+i*CS,50)}
      c.fillStyle=TH.trim;c.fillRect(CXc-3,CYc-3,CS*5+6,CS*5+6);c.fillStyle=TH.inner;c.fillRect(CXc-1,CYc-1,CS*5+2,CS*5+2);
      const DL=doneLines();
      for(let r=0;r<5;r++)for(let q=0;q<5;q++){const x=CXc+q*CS,y=CYc+r*CS,on=mk(r,q),fr=r===2&&q===2;c.fillStyle=TH.paper;c.fillRect(x+1,y+1,CS-2,CS-2);if((r+q)%2){c.fillStyle='rgba(120,120,140,.14)';c.fillRect(x+1,y+1,CS-2,CS-2)}
        if(on){c.fillStyle=fr?TH.trim:(THI?TH.cab:'#e0354a');c.globalAlpha=.9;c.beginPath();c.arc(x+CS/2,y+CS/2,CS*.38,0,6.283);c.fill();c.globalAlpha=1;c.fillStyle='rgba(255,255,255,.45)';c.beginPath();c.arc(x+CS/2-4,y+CS/2-5,CS*.12,0,6.283);c.fill()}
        c.fillStyle=on?'#fff':(dk?'#f0e8ff':'#10143a');c.font='bold '+(fr?8:13)+'px monospace';c.textAlign='center';c.fillText(fr?'LIBRE':card[r][q],x+CS/2,y+CS/2+(fr?3:4.5))}
      DL.forEach(l=>{const a=l[0],b=l[4];c.strokeStyle=TH.trim;c.lineWidth=3;c.globalAlpha=.9;c.beginPath();c.moveTo(CXc+a[1]*CS+CS/2,CYc+a[0]*CS+CS/2);c.lineTo(CXc+b[1]*CS+CS/2,CYc+b[0]*CS+CS/2);c.stroke();c.globalAlpha=1});
      // boule courante
      const cb=drawn.length?drawn[drawn.length-1]:0;ball(268,86+(-ballT*ballT*22),30*(1+ballT*.12),cb);
      c.textAlign='center';c.fillStyle='#cfd8ff';c.font='bold 11px monospace';c.fillText('Boule '+drawn.length+' / '+NB,268,132);
      const lastN=drawn.slice(-11,-1).reverse();lastN.forEach((n,i)=>ball(200+(i%5)*35,152+Math.floor(i/5)*28,10.5,n));
      c.fillStyle='#e8ecff';c.font='bold 11px monospace';c.fillText(DL.length?DL.length+' ligne'+(DL.length>1?'s':'')+' → ×'+PAY[Math.min(DL.length,7)]:'Aucune ligne',268,216);
      c.fillStyle='#8f96c8';c.font='9px monospace';c.fillText('1:×1,2 2:×3 3:×7 4:×18 5:×45',268,229);
      fx.forEach(f=>{c.globalAlpha=Math.max(0,1-f.t/1.2);c.fillStyle=f.c;c.fillRect(f.x,f.y,3,3);c.globalAlpha=1});
      c.textAlign='center';c.fillStyle=msgC;c.font='bold 12px monospace';c.fillText(msg,W/2,244);
      casBtn(c,10,252,150,26,'AUTRE CARTE (R)','#58a8ff',ph==='draw');casBtn(c,W/2+10,252,150,26,ph==='draw'?(fast?'NORMAL (Espace)':'ACCÉLÉRER (Espace)'):ph==='done'?'REJOUER (Espace)':'JOUER (Espace)','#4be07a');
      c.fillStyle='#e8ecff';c.font='bold 11px monospace';c.fillText('Mise : '+(ph==='draw'||ph==='done'?bet:BETS[bi])+' pièces · 40 boules',W/2,305);c.fillStyle='#8f96c8';c.font='10px monospace';c.fillText('Remplis des lignes, colonnes ou diagonales',W/2,320);casChips(c,338,bi,ph==='draw');c.textAlign='left'};
  }else if(id==='wheel'){
    const SEG=[10,0,.5,0,1,0,.5,2,0,.5,0,3,.5,0,1,.5,0,2,.5,0,.5,0,.5,0],N=24,SA=Math.PI*2/N;
    const WC={0:['#262a4c','#3c4272'],.5:['#2a5cb8','#5a92f0'],1:['#1c9048','#44d078'],2:['#d88418','#ffc050'],3:['#c4306a','#ff70a0'],10:['#7a2ad8','#d08aff']};
    const THI=Math.min(5,state.whTh||0),TH=SLOT_TH[THI];
    let bi=Math.min(4,state.cbet||0),ang=0,w=0,ph='bet',bet=0,hist=(state.whH||[]).slice(-9),msg='Mise puis lance la roue',msgC='#e8ecff',t=0,tick=0,flick=0,win=-1,wt=0,fx=[];
    const CXw=W/2,CYw=124,RW=84;
    run.pay=()=>0;
    const go=()=>{if(over||paused||ph==='spin')return;if(state.coins<BETS[bi]){msg='Pas assez de pièces';msgC='#ff7a8a';SFX.miss();return}
      bet=BETS[bi];casPay(-bet);w=12+Math.random()*9;ph='spin';msg='';win=-1;fx=[];SFX.blip(300,.06)};
    puzAct=k=>{if(k==='space')go()};
    ptrAct=(px,py)=>{if(ph!=='spin'){const k=casChipHit(px,py,338);if(k>=0){bi=k;state.cbet=k;save(true);SFX.blip(500,.03);return}}
      if(casIn(px,py,W/2-90,252,180,26))go()};
    step=dt=>{t+=dt;flick=Math.max(0,flick-dt*8);wt+=dt;
      if(ph==='spin'){w*=Math.exp(-.8*dt);ang+=w*dt;const k=Math.floor(-ang/SA+.5);if(k!==tick){tick=k;flick=1;SFX.blip(640+(k%3)*60,.02)}
        if(w<.08){w=0;ph='done';const idx=((Math.round(-ang/SA)%N)+N)%N,m=SEG[idx],ret=Math.round(bet*m);win=idx;wt=0;if(ret>0)casPay(ret);hist.push(m);hist=hist.slice(-9);state.whH=hist;save(true);
          if(m>=10){msg='JACKPOT ×10 !  +'+(ret-bet)+' pièces';msgC='#ffd23f';SFX.heart()}else if(m>=2){msg='×'+m+' !  +'+(ret-bet)+' pièces';msgC='#4be07a';SFX.heart()}else if(m===1){msg='×1 : mise remboursée';msgC='#e8ecff';SFX.coin()}else if(m>0){msg='×0,5 : la moitié remboursée  ('+(ret-bet)+')';msgC='#ffb347';SFX.coin()}else{msg='Perdu… −'+bet+' pièces';msgC='#ff7a8a';SFX.miss()}
          if(m>=2)for(let q=0;q<(m>=10?60:30);q++)fx.push({x:CXw,y:CYw,vx:(Math.random()-.5)*260,vy:-80-Math.random()*200,t:0,c:['#ffd23f','#ff5a6e','#58a8ff','#4be07a','#fff'][q%5]})}}
      fx.forEach(f=>{f.t+=dt;f.x+=f.vx*dt;f.y+=f.vy*dt;f.vy+=300*dt});fx=fx.filter(f=>f.t<1.4);
      const g=c.createLinearGradient(0,0,0,H);if(THI===0){g.addColorStop(0,'#2a1a5a');g.addColorStop(1,'#140c30')}else{g.addColorStop(0,TH.bg2);g.addColorStop(1,TH.bg)}c.fillStyle=g;c.fillRect(0,0,W,H);casHead(c,W,'ROUE DE LA FORTUNE');thDecor(c,THI,t,W,H);
      // roue
      c.fillStyle='rgba(0,0,0,.35)';c.beginPath();c.ellipse(CXw,CYw+RW+10,RW*.85,7,0,0,6.283);c.fill();
      c.fillStyle=TH.cab;c.beginPath();c.arc(CXw,CYw,RW+9,0,6.283);c.fill();c.strokeStyle=TH.trim;c.lineWidth=2;c.beginPath();c.arc(CXw,CYw,RW+9,0,6.283);c.stroke();
      for(let i=0;i<N;i++){const a0=-Math.PI/2+ang+i*SA-SA/2,a1=a0+SA,col=WC[SEG[i]];const gr=c.createRadialGradient(CXw,CYw,6,CXw,CYw,RW);gr.addColorStop(0,col[0]);gr.addColorStop(1,col[1]);c.fillStyle=gr;c.beginPath();c.moveTo(CXw,CYw);c.arc(CXw,CYw,RW,a0,a1);c.closePath();c.fill();
        c.strokeStyle='rgba(255,255,255,.28)';c.lineWidth=1;c.beginPath();c.moveTo(CXw,CYw);c.lineTo(CXw+Math.cos(a0)*RW,CYw+Math.sin(a0)*RW);c.stroke()}
      for(let i=0;i<N;i++){const ac=-Math.PI/2+ang+i*SA,m=SEG[i];c.save();c.translate(CXw,CYw);c.rotate(ac);c.translate(RW-8,0);c.rotate(Math.PI/2);c.textAlign='center';c.fillStyle='#fff';c.strokeStyle='rgba(0,0,0,.55)';c.lineWidth=2.5;c.font='bold '+(m>=10?13:m>=2?11:9)+'px monospace';const tx=m===0?'0':'×'+String(m).replace('.',',');if(m>0)c.strokeText(tx,0,0);c.globalAlpha=m===0?.5:1;c.fillText(tx,0,0);c.globalAlpha=1;c.restore()}
      if(win>=0){const a0=-Math.PI/2+ang+win*SA-SA/2;c.globalAlpha=.35+.35*Math.sin(wt*8);c.fillStyle='#fff';c.beginPath();c.moveTo(CXw,CYw);c.arc(CXw,CYw,RW,a0,a0+SA);c.closePath();c.fill();c.globalAlpha=1}
      c.strokeStyle=TH.trim;c.lineWidth=3;c.beginPath();c.arc(CXw,CYw,RW,0,6.283);c.stroke();
      for(let i=0;i<N;i++){const a=-Math.PI/2+ang*0+i*SA+SA/2,on=ph==='spin'?Math.sin(t*14+i)>0:i%2===0;c.fillStyle=on?'#fff6b0':TH.trim;c.beginPath();c.arc(CXw+Math.cos(a)*(RW+4.5),CYw+Math.sin(a)*(RW+4.5),2,0,6.283);c.fill()}
      const hg=c.createRadialGradient(CXw-3,CYw-3,2,CXw,CYw,15);hg.addColorStop(0,'#fff6c0');hg.addColorStop(1,TH.trim);c.fillStyle=hg;c.beginPath();c.arc(CXw,CYw,14,0,6.283);c.fill();c.strokeStyle='rgba(0,0,0,.4)';c.lineWidth=1.5;c.stroke();c.font='15px sans-serif';c.textAlign='center';c.fillStyle='#000';c.fillText(TH.ic,CXw,CYw+5);
      // pointeur
      c.save();c.translate(CXw,CYw-RW-8);c.rotate(-flick*.35);c.fillStyle='#ff3a4e';c.strokeStyle='#fff';c.lineWidth=1.5;c.beginPath();c.moveTo(0,17);c.lineTo(-8,-3);c.lineTo(8,-3);c.closePath();c.fill();c.stroke();c.restore();
      fx.forEach(f=>{c.globalAlpha=Math.max(0,1-f.t/1.4);c.fillStyle=f.c;c.fillRect(f.x,f.y,3,3)});c.globalAlpha=1;
      // historique
      c.font='bold 9px monospace';c.textAlign='center';hist.slice().reverse().forEach((h,i)=>{const x=W/2-hist.length*17+i*34-4,y=222;const col=WC[h][0];c.fillStyle=col;c.fillRect(x+4,y,30,12);c.fillStyle='#fff';c.fillText(h===0?'0':'×'+String(h).replace('.',','),x+19,y+9.5)});
      c.fillStyle=msgC;c.font='bold 12px monospace';c.fillText(msg,W/2,247);
      casBtn(c,W/2-90,252,180,26,ph==='spin'?'LA ROUE TOURNE…':ph==='done'?'REJOUER (Espace)':'LANCER (Espace)','#ffd23f',ph==='spin');
      c.fillStyle='#e8ecff';c.font='bold 11px monospace';c.fillText('Mise : '+(ph==='bet'?BETS[bi]:bet)+' pièces',W/2,312);casChips(c,338,bi,ph==='spin');c.textAlign='left'};
  }else if(id==='pusher'){
    const VAL=[1,3,10,2,5],THI=Math.min(5,state.puTh||0),TH=SLOT_TH[THI];
    const NMT=[['pièce','pièce d’or','diamant','pièce bleue','rubis'],['flocon','étoile','sapin','boule bleue','cadeau'],['crâne','citrouille','fantôme','chauve-souris','œil'],['œuf rose','œuf d’or','lapin','œuf bleu','carotte'],['coquillage','étoile de mer','perle','poisson','corail'],['lune','soleil','étoile','planète','Mars']],NAMES=NMT[THI];
    const G=(a,b,c0)=>[a,b,c0],GD=['#fff6c0','#ffd23f','#a8701a'];
    const TPT=[
     [{sh:'c',c:G('#ffffff','#cfd4e8','#7a82a8'),em:'★'},{sh:'c',c:GD,em:'3'},{sh:'g',c:G('#d8f8ff','#58e0ff','#0a6a8a')},{sh:'c',c:G('#cfe4ff','#5a92f0','#1a4a9a'),em:'2'},{sh:'g',c:G('#ffd0d6','#e0354a','#7a1020')}],
     [{sh:'c',c:G('#ffffff','#d8ecff','#7aa0d0'),em:'❄'},{sh:'c',c:GD,em:'⭐'},{sh:'g',c:G('#d0ffd8','#2fbf62','#146a3a'),em:'🎄'},{sh:'c',c:G('#cfe4ff','#4a78d0','#1a3a80'),em:'🔔'},{sh:'s',c:G('#ffd0d6','#d02838','#701018'),em:'🎁'}],
     [{sh:'c',c:G('#fffbe8','#e8e0c8','#8a7a58'),em:'💀'},{sh:'c',c:G('#ffd8a0','#ff8a1a','#a04a08'),em:'🎃'},{sh:'g',c:G('#f0ffff','#9ad8ff','#3a7aa0'),em:'👻'},{sh:'c',c:G('#e8c8ff','#8a4ae8','#3a1a80'),em:'🦇'},{sh:'g',c:G('#ffd0d6','#e0354a','#7a1020'),em:'👁'}],
     [{sh:'e',c:G('#ffe8f4','#ffb0d8','#c8609a'),em:'~'},{sh:'e',c:GD,em:'★'},{sh:'g',c:G('#f4e0ff','#d8a0ff','#7a3ab0'),em:'🐰'},{sh:'e',c:G('#e0f0ff','#80b8f0','#3a6ab0'),em:'~'},{sh:'c',c:G('#ffe0c0','#ff8a2a','#a04a08'),em:'🥕'}],
     [{sh:'c',c:G('#ffffff','#e8f4fa','#7aa8c0'),em:'🐚'},{sh:'c',c:GD,em:'⭐'},{sh:'g',c:G('#f0ffff','#7fe8ff','#2a8ab0')},{sh:'c',c:G('#d0f0ff','#2ab0e0','#0a5a8a'),em:'🐟'},{sh:'g',c:G('#ffd0d6','#ff5a6e','#901828'),em:'🐙'}],
     [{sh:'c',c:G('#ffffff','#c0c4d8','#6a6e90'),em:'🌙'},{sh:'c',c:GD,em:'☀'},{sh:'g',c:G('#f0e0ff','#c58aff','#5a2aa0'),em:'✨'},{sh:'c',c:G('#cfe4ff','#4a78e0','#1a2a80'),em:'🪐'},{sh:'c',c:G('#ffd0c0','#e0502a','#701808'),em:'🔴'}]],TP=TPT[THI];
    const pk=()=>{const r=Math.random();return r<.005?2:r<.015?4:r<.045?1:r<.085?3:0};
    const SM=pushSim({gw:30});SM.seedGrid(pk);for(let n=0;n<40;n++){SM.dropCoin(40+Math.random()*250,0);for(let k=0;k<18;k++)SM.step(1/30)}SM.out.length=0;SM.t=0;
    let bi=Math.min(4,state.cbet||0),locked=0,bet=0,dx=180,cool=0,msg='Lâche des pièces : fais tomber celles du devant !',msgC='#e8ecff',t=0,floats=[],nk=0;
    nk=pk();
    run.pay=()=>0;
    const drop=()=>{if(over||paused||cool>0)return;if(SM.coins.length>=150){msg='Machine pleine !';msgC='#ff7a8a';return}
      const b=locked||BETS[bi];if(state.coins<b){msg='Pas assez de pièces';msgC='#ff7a8a';SFX.miss();return}
      if(!locked){locked=b;bet=b}casPay(-locked);SM.dropCoin(dx,nk);nk=pk();cool=.25;SFX.clack()};
    puzAct=k=>{if(over||paused)return;if(k==='space')drop();else if(k==='left'){dx=Math.max(SM.X0+SM.R,dx-12);SFX.blip(420,.02)}else if(k==='right'){dx=Math.min(SM.X1-SM.R,dx+12);SFX.blip(460,.02)}};
    ptrAct=(px,py)=>{if(!locked){const k=casChipHit(px,py,338);if(k>=0){bi=k;state.cbet=k;save(true);SFX.blip(500,.03);return}}
      if(px>=SM.X0&&px<=SM.X1&&py>=40&&py<SM.YF){dx=Math.max(SM.X0+SM.R,Math.min(SM.X1-SM.R,px));drop();return}
      if(casIn(px,py,W/2-100,252,200,26))drop()};
    const coin=(x,y,k,s,al)=>{const T=TP[k],C=T.c;c.save();c.globalAlpha=al==null?1:al;c.translate(x,y);c.scale(s||1,s||1);
      c.fillStyle='rgba(0,0,0,.35)';c.beginPath();c.ellipse(1.5,2.5,9,8.5,0,0,6.283);c.fill();
      if(T.sh==='g'){c.fillStyle=C[2];c.beginPath();c.moveTo(0,-11);c.lineTo(9,-3);c.lineTo(0,11);c.lineTo(-9,-3);c.closePath();c.fill();c.fillStyle=C[1];c.beginPath();c.moveTo(0,-9);c.lineTo(7,-3);c.lineTo(0,8);c.lineTo(-7,-3);c.closePath();c.fill();c.fillStyle=C[0];c.beginPath();c.moveTo(0,-9);c.lineTo(-7,-3);c.lineTo(-1,-3);c.closePath();c.fill();if(!T.em){c.fillStyle='rgba(0,0,0,.18)';c.beginPath();c.moveTo(0,-3);c.lineTo(7,-3);c.lineTo(0,8);c.closePath();c.fill()}}
      else{const g=c.createRadialGradient(-3,-3,1,0,0,10);g.addColorStop(0,C[0]);g.addColorStop(.55,C[1]);g.addColorStop(1,C[2]);c.fillStyle=g;c.beginPath();
        if(T.sh==='e')c.ellipse(0,0,7.8,9.6,0,0,6.283);else if(T.sh==='s'){c.moveTo(-8,-5);c.quadraticCurveTo(-8,-8,-5,-8);c.lineTo(5,-8);c.quadraticCurveTo(8,-8,8,-5);c.lineTo(8,5);c.quadraticCurveTo(8,8,5,8);c.lineTo(-5,8);c.quadraticCurveTo(-8,8,-8,5);c.closePath()}else c.arc(0,0,9,0,6.283);c.fill();
        c.strokeStyle=C[2];c.lineWidth=1;c.stroke();if(T.sh==='c'){c.beginPath();c.arc(0,0,6.6,0,6.283);c.stroke()}if(T.sh==='e'){c.beginPath();c.moveTo(-7,-2);c.lineTo(-3.5,-5);c.lineTo(0,-2);c.lineTo(3.5,-5);c.lineTo(7,-2);c.moveTo(-7.5,3);c.lineTo(-3.5,0);c.lineTo(0,3);c.lineTo(3.5,0);c.lineTo(7.5,3);c.stroke()}}
      if(T.em&&T.em!=='~'){c.textAlign='center';if(T.em.length<=1&&/[0-9★~]/.test(T.em)){c.fillStyle=C[2];c.font='bold 8px monospace';c.fillText(T.em,0,3)}else{c.font=(T.sh==='g'?8:9)+'px sans-serif';c.fillStyle='#000';c.fillText(T.em,0,T.sh==='g'?2:3.5)}}
      c.restore()};
    step=dt=>{t+=dt;cool=Math.max(0,cool-dt);SM.step(dt);
      while(SM.out.length){const o=SM.out.pop();if(o.pay){const v=VAL[o.k]*(locked||BETS[bi]);casPay(v);o.gain=v;floats.push({x:o.x,y:SM.YF-4,t:0,v,k:o.k});msg='+'+v+' pièces'+(o.k?' ('+NAMES[o.k]+') !':'');msgC=o.k?'#ffd23f':'#4be07a';o.k?SFX.heart():SFX.coin()}else{floats.push({x:o.x,y:SM.YF-4,t:0,v:0,k:o.k});SFX.miss()}}
      floats.forEach(f=>f.t+=dt);floats=floats.filter(f=>f.t<1.2);
      const g=c.createLinearGradient(0,0,0,H);if(THI===0){g.addColorStop(0,'#241048');g.addColorStop(1,'#0c0620')}else{g.addColorStop(0,TH.bg2);g.addColorStop(1,TH.bg)}c.fillStyle=g;c.fillRect(0,0,W,H);casHead(c,W,'POUSSE-PIÈCES');thDecor(c,THI,t,W,H);
      // cadre
      c.fillStyle=THI===0?'#3a1a70':TH.cab;c.fillRect(SM.X0-10,36,SM.X1-SM.X0+20,SM.YF-30);c.strokeStyle=TH.trim;c.lineWidth=2;c.strokeRect(SM.X0-10,36,SM.X1-SM.X0+20,SM.YF-30);
      for(let i=0;i<20;i++){c.fillStyle=Math.sin(t*6+i)>0?'#fff3a0':TH.trim;c.beginPath();c.arc(SM.X0-10+i*(SM.X1-SM.X0+20)/19,38,2,0,6.283);c.fill()}
      const pg=c.createLinearGradient(0,SM.YB,0,SM.YF);if(THI===0){pg.addColorStop(0,'#0f5a4a');pg.addColorStop(1,'#1a8a6a')}else{pg.addColorStop(0,TH.inner);pg.addColorStop(1,TH.bg2)}c.fillStyle=pg;c.fillRect(SM.X0,SM.YB,SM.X1-SM.X0,SM.YF-SM.YB);if(THI){c.globalAlpha=.2;c.fillStyle=TH.cab;c.fillRect(SM.X0,SM.YB,SM.X1-SM.X0,SM.YF-SM.YB);c.globalAlpha=1}
      c.strokeStyle='rgba(255,255,255,.07)';c.lineWidth=1;for(let y=SM.YB+14;y<SM.YF;y+=20){c.beginPath();c.moveTo(SM.X0,y);c.lineTo(SM.X1,y);c.stroke()}
      // bord avant : gouttières + fente
      c.fillStyle='#6a1020';c.fillRect(SM.X0,SM.YF-3,SM.GW,10);c.fillRect(SM.X1-SM.GW,SM.YF-3,SM.GW,10);c.fillStyle='#10e070';c.globalAlpha=.55+.25*Math.sin(t*4);c.fillRect(SM.X0+SM.GW,SM.YF-3,SM.X1-SM.X0-2*SM.GW,10);c.globalAlpha=1;
      c.fillStyle='#06140f';c.font='bold 8px monospace';c.textAlign='center';c.fillText('GAGNÉ',W/2,SM.YF+5);
      // coins
      const cs=SM.coins.slice().sort((a,b)=>a.y-b.y);for(const k of cs){if(k.fall){const f=Math.min(1,k.fall/.45);coin(k.x,k.y,k.k,1-f*.5,1-f*.9)}else coin(k.x,k.y,k.k,1)}
      // pousseur
      const pg2=c.createLinearGradient(0,SM.YB,0,SM.yf);pg2.addColorStop(0,'#6a7090');pg2.addColorStop(1,'#a8aed0');c.fillStyle=pg2;c.fillRect(SM.X0,SM.YB,SM.X1-SM.X0,SM.yf-SM.YB);
      c.save();c.beginPath();c.rect(SM.X0,SM.yf-7,SM.X1-SM.X0,7);c.clip();for(let x=SM.X0-20;x<SM.X1;x+=14){c.fillStyle=TH.trim;c.beginPath();c.moveTo(x,SM.yf);c.lineTo(x+7,SM.yf-7);c.lineTo(x+14,SM.yf-7);c.lineTo(x+7,SM.yf);c.closePath();c.fill()}c.restore();c.fillStyle='#2a2e4a';c.fillRect(SM.X0,SM.yf,SM.X1-SM.X0,2);
      // murs latéraux
      c.fillStyle=TH.trim;c.fillRect(SM.X0-4,SM.YB,4,SM.YF-SM.YB);c.fillRect(SM.X1,SM.YB,4,SM.YF-SM.YB);
      // pièce en attente
      c.strokeStyle='rgba(255,255,255,.3)';c.setLineDash([3,4]);c.beginPath();c.moveTo(dx,42);c.lineTo(dx,SM.yf);c.stroke();c.setLineDash([]);coin(dx,SM.YB-0,nk,1);
      c.fillStyle='#ffd23f';c.beginPath();c.moveTo(dx-6,38);c.lineTo(dx+6,38);c.lineTo(dx,44);c.closePath();c.fill();
      floats.forEach(f=>{c.globalAlpha=Math.max(0,1-f.t/1.2);c.fillStyle=f.v?'#ffd23f':'#ff7a8a';c.font='bold 12px monospace';c.textAlign='center';c.fillText(f.v?'+'+f.v:'✗',f.x,f.y-f.t*40)});c.globalAlpha=1;
      c.textAlign='center';c.fillStyle=msgC;c.font='bold 12px monospace';c.fillText(msg,W/2,SM.YF+22);
      casBtn(c,W/2-100,SM.YF+26,200,24,'LÂCHER UNE PIÈCE ('+(locked||BETS[bi])+')','#ffd23f',false);
      c.fillStyle='#e8ecff';c.font='bold 11px monospace';c.fillText((locked?'Mise verrouillée : ':'Mise par pièce : ')+(locked||BETS[bi])+' · ← → Espace',W/2,316);casChips(c,338,bi,!!locked);c.textAlign='left'};
  }else if(id==='claw'){
    const FL=226,RL=52,CHX=62,REACH=22;
    const THI=Math.min(5,state.clTh||0),TH=SLOT_TH[THI];
    const TY=[{v:.5,w:30},{v:1,w:30},{v:2,w:20},{v:3,w:12},{v:5,w:6},{v:10,w:2}];TY.forEach((q,i)=>q.i=i);
    const GF={.5:1.05,1:1,2:.95,3:.9,5:.8,10:.6};
    const NMT=[['Cube','Balle','Ourson','Robot','Licorne','Dragon'],['Bonbon','Cloche','Bonhomme de neige','Père Noël','Renne','Sapin'],['Sucette','Chauve-souris','Citrouille','Fantôme','Sorcière','Vampire'],['Œuf','Tulipe','Poussin','Mouton','Lapin','Licorne'],['Coquillage','Crabe','Poisson','Pieuvre','Dauphin','Requin'],['Lune','Planète','Alien','Robot','Fusée','Soucoupe']];
    const EMO=[null,['🍬','🔔','⛄','🎅','🦌','🎄'],['🍭','🦇','🎃','👻','🧙','🧛'],['🥚','🌷','🐥','🐑','🐰','🦄'],['🐚','🦀','🐠','🐙','🐬','🦈'],['🌙','🪐','👽','🤖','🚀','🛸']][THI];
    const TC=[['#5a7ad8','#2a3a80'],['#44d078','#146a3a'],['#ffb84a','#a8601a'],['#ff70a0','#8a1a4a'],['#c08aff','#4a2a98'],['#ffe680','#b8801a']];
    let bi=Math.min(4,state.cbet||0),cx=200,tx=200,cy=RL+4,ph='idle',pt=0,bet=0,items=[],msg='Place la pince puis descends !',msgC='#e8ecff',t=0,carry=null,open=1,goal=0,ok=false,slipAt=0,tgt=null,floats=[],oid=0;
    const pick=()=>{let r=Math.random()*100;for(const y of TY){r-=y.w;if(r<=0)return y}return TY[0]};
    const spawn=(n,fall)=>{for(let i=0;i<n;i++){let x,tries=0;do{x=108+Math.random()*214;tries++}while(tries<20&&items.filter(q=>Math.abs(q.x-x)<20).length>=3);const ty=pick();items.push({x,y:fall?-24-Math.random()*60:FL-15,ty,o:oid++,held:false});}settle(true)};
    const lvl=q=>Math.min(3,items.filter(j=>j!==q&&!j.held&&Math.abs(j.x-q.x)<20&&j.o<q.o).length);
    const settle=(snap,dt)=>{items.forEach(q=>{if(q.held)return;const ty=FL-15-lvl(q)*19;if(snap&&q.y>=0&&!(q.y<0))q.y=ty;else if(q.y<ty){q.y=Math.min(ty,q.y+260*(dt||.016));}else q.y=ty})};
    items=[];spawn(14,false);items.forEach(q=>q.y=FL-15-lvl(q)*19);
    run.pay=()=>0;
    const go=()=>{if(over||paused||ph!=='idle')return;if(state.coins<BETS[bi]){msg='Pas assez de pièces';msgC='#ff7a8a';SFX.miss();return}
      bet=BETS[bi];casPay(-bet);ph='down';pt=0;msg='';tgt=null;let best=null;items.forEach(i=>{if(Math.abs(i.x-tx)<REACH&&(!best||i.y<best.y))best=i});tgt=best;goal=best?best.y-14:FL-8;open=1;SFX.blip(320,.05)};
    puzAct=k=>{if(over||paused)return;if(k==='space')go();else if(ph==='idle'){if(k==='left'){tx=Math.max(100,tx-14);SFX.blip(400,.02)}else if(k==='right'){tx=Math.min(330,tx+14);SFX.blip(440,.02)}}};
    ptrAct=(px,py)=>{if(ph==='idle'){const k=casChipHit(px,py,338);if(k>=0){bi=k;state.cbet=k;save(true);SFX.blip(500,.03);return}
        if(casIn(px,py,10,252,60,26)){puzAct('left');return}if(casIn(px,py,290,252,60,26)){puzAct('right');return}}
      if(casIn(px,py,78,252,204,26)){go();return}
      if(ph==='idle'&&px>90&&px<340&&py>RL&&py<FL){tx=Math.max(100,Math.min(330,px))}};
    const toy=(x,y,ty,sc)=>{c.save();c.translate(x,y);c.scale(sc||1,sc||1);const v=ty.v;
      c.fillStyle='rgba(0,0,0,.3)';c.beginPath();c.ellipse(0,13,12,3,0,0,6.283);c.fill();
      if(THI){const C=TC[ty.i],g=c.createRadialGradient(-4,-5,2,0,0,14);g.addColorStop(0,C[0]);g.addColorStop(1,C[1]);c.fillStyle=g;c.beginPath();c.arc(0,0,13,0,6.283);c.fill();c.strokeStyle='rgba(255,255,255,.35)';c.lineWidth=1.5;c.beginPath();c.arc(0,0,12,3.4,5);c.stroke();c.font='17px sans-serif';c.textAlign='center';c.fillStyle='#000';c.fillText(EMO[ty.i],0,6)}
      else if(v===.5){c.fillStyle='#2a5cb8';c.fillRect(-11,-11,22,22);c.fillStyle='#5a92f0';c.fillRect(-11,-11,22,6);c.fillStyle='#fff';c.font='bold 11px monospace';c.textAlign='center';c.fillText('A',0,6)}
      else if(v===1){const g=c.createRadialGradient(-4,-4,2,0,0,12);g.addColorStop(0,'#aaffc8');g.addColorStop(1,'#1c9048');c.fillStyle=g;c.beginPath();c.arc(0,0,12,0,6.283);c.fill();c.strokeStyle='#fff';c.lineWidth=1.5;c.beginPath();c.arc(0,0,12,.3,2.2);c.stroke()}
      else if(v===2){c.fillStyle='#a0642a';c.beginPath();c.arc(-8,-9,4,0,6.283);c.arc(8,-9,4,0,6.283);c.fill();c.beginPath();c.arc(0,-2,11,0,6.283);c.fill();c.fillStyle='#d8a068';c.beginPath();c.ellipse(0,2,5,4,0,0,6.283);c.fill();c.fillStyle='#10143a';c.fillRect(-5,-6,2,3);c.fillRect(3,-6,2,3);c.fillRect(-1,0,2,2)}
      else if(v===3){c.fillStyle='#8f96c8';c.fillRect(-10,-8,20,20);c.fillStyle='#c8d0f0';c.fillRect(-10,-8,20,5);c.fillStyle='#10143a';c.fillRect(-6,-5,4,4);c.fillRect(2,-5,4,4);c.fillStyle='#ff5a6e';c.fillRect(-4,4,8,3);c.fillStyle='#8f96c8';c.fillRect(-1,-13,2,5);c.fillStyle='#ffd23f';c.fillRect(-2,-15,4,3)}
      else if(v===5){c.fillStyle='#f8f0ff';c.beginPath();c.arc(0,0,11,0,6.283);c.fill();c.fillStyle='#ff9ad8';c.beginPath();c.arc(-8,-4,5,0,6.283);c.fill();c.fillStyle='#ffd23f';c.beginPath();c.moveTo(0,-11);c.lineTo(-3,-3);c.lineTo(3,-3);c.closePath();c.fill();c.fillStyle='#10143a';c.fillRect(-1,0,3,3);c.fillRect(5,0,3,3)}
      else{c.fillStyle='#e0354a';c.beginPath();c.moveTo(-14,-2);c.lineTo(-6,-14);c.lineTo(-4,-4);c.closePath();c.moveTo(14,-2);c.lineTo(6,-14);c.lineTo(4,-4);c.closePath();c.fill();c.fillStyle='#2fbf62';c.beginPath();c.arc(0,0,11,0,6.283);c.fill();c.fillStyle='#8affb0';c.beginPath();c.ellipse(0,4,6,4,0,0,6.283);c.fill();c.fillStyle='#ffd23f';c.fillRect(-6,-5,4,4);c.fillRect(2,-5,4,4);c.fillStyle='#10143a';c.fillRect(-5,-4,2,2);c.fillRect(3,-4,2,2)}
      c.restore();c.fillStyle='rgba(0,0,0,.55)';c.fillRect(x-11,y-27,22,10);c.textAlign='center';c.font='bold 9px monospace';c.fillStyle=v>=5?'#ffd23f':'#fff';c.fillText('×'+String(v).replace('.',','),x,y-19)};
    step=dt=>{t+=dt;pt+=dt;cx+=(tx-cx)*Math.min(1,dt*9);settle(false,dt);
      if(ph==='down'){cy+=110*dt;if(cy>=goal){cy=goal;ph='grip';pt=0;SFX.clack()}}
      else if(ph==='grip'){open=Math.max(0,1-pt/.5);if(pt>=.5){carry=null;ok=false;if(tgt){const p=.62*GF[tgt.ty.v]*(1-.5*Math.min(1,Math.abs(tgt.x-cx)/REACH));ok=Math.random()<p;if(ok){carry=tgt;items=items.filter(i=>i!==tgt);tgt=null}else{tgt.held=true;slipAt=goal-(goal-RL-8)*(.25+Math.random()*.5)}}ph='up';pt=0}}
      else if(ph==='up'){cy-=90*dt;if(carry){carry.x=cx;carry.y=cy+26}
        if(tgt&&tgt.held){tgt.x=cx;tgt.y=cy+26;if(cy<=slipAt){tgt.held=false;tgt=null;SFX.miss();msg='Il a glissé… −'+bet+' pièces';msgC='#ff7a8a'}}
        if(cy<=RL+4){cy=RL+4;if(tgt){tgt.held=false;tgt=null}ph='carry';pt=0}}
      else if(ph==='carry'){tx=CHX;if(carry){carry.x=cx;carry.y=cy+26}if(Math.abs(cx-CHX)<2){cx=CHX;if(carry)carry.x=CHX;ph='release';pt=0;open=1}}
      else if(ph==='release'){if(carry){carry.y+=200*dt;if(carry.y>FL-6){const v=carry.ty.v,w=Math.round(bet*v);casPay(w);floats.push({x:CHX,y:FL-30,t:0,tx:'+'+w});msg=NMT[THI][carry.ty.i]+' ×'+String(v).replace('.',',')+' ! '+(w-bet>=0?'+':'')+(w-bet)+' pièces';msgC=v>=2?'#4be07a':v>=1?'#e8ecff':'#ffb347';v>=2?SFX.heart():SFX.coin();carry=null;pt=0}}else if(pt>.5){ph='home'}}
      else if(ph==='home'){tx=200;if(Math.abs(cx-200)<3){ph='idle';if(!msg){msg='Raté… −'+bet+' pièces';msgC='#ff7a8a'}if(items.length<8)spawn(10,true)}}
      floats.forEach(f=>f.t+=dt);floats=floats.filter(f=>f.t<1.2);
      const g=c.createLinearGradient(0,0,0,H);if(THI===0){g.addColorStop(0,'#2a1050');g.addColorStop(1,'#0c0620')}else{g.addColorStop(0,TH.bg2);g.addColorStop(1,TH.bg)}c.fillStyle=g;c.fillRect(0,0,W,H);casHead(c,W,'MACHINE À PINCES');thDecor(c,THI,t,W,H);
      const FR=THI===0?'#ff4aa8':TH.cab,FT=THI===0?'#ff7ac0':TH.trim;
      c.fillStyle=FR;c.fillRect(14,36,332,FL-28);c.fillStyle='#10143a';c.fillRect(18,40,324,FL-36);
      const wg=c.createLinearGradient(0,40,0,FL+4);if(THI===0){wg.addColorStop(0,'#3a2a78');wg.addColorStop(1,'#1c1450')}else{wg.addColorStop(0,TH.inner);wg.addColorStop(1,TH.bg2)}c.fillStyle=wg;c.fillRect(22,44,316,FL-32);
      for(let i=0;i<30;i++){c.fillStyle=Math.sin(t*4+i)>0?'#fff3a0':FT;c.fillRect(22+i*10.5,42,3,2)}
      c.fillStyle='#10143a';c.fillRect(22,FL+2,316,6);c.fillStyle=FR;c.fillRect(22,FL+8,316,3);
      c.fillStyle='rgba(20,10,60,.7)';c.fillRect(22,FL-26,70,34);c.fillStyle='#10e070';c.globalAlpha=.4+.3*Math.sin(t*4);c.fillRect(24,FL-24,66,3);c.globalAlpha=1;c.fillStyle='#fff';c.font='bold 8px monospace';c.textAlign='center';c.fillText('SORTIE',CHX,FL-12);
      c.fillStyle=FR;c.fillRect(22,RL-2,316,3);
      items.filter(i=>!i.held).sort((a,b)=>a.y-b.y).forEach(i=>toy(i.x,i.y,i.ty,1));
      items.filter(i=>i.held).forEach(i=>toy(i.x,i.y,i.ty,1));
      if(carry)toy(carry.x,carry.y,carry.ty,1);
      c.strokeStyle='#cfd4e8';c.lineWidth=2;c.beginPath();c.moveTo(cx,RL);c.lineTo(cx,cy);c.stroke();c.fillStyle='#8f96c8';c.fillRect(cx-9,RL-5,18,7);c.fillStyle='#ffd23f';c.fillRect(cx-6,cy-5,12,9);
      const an=.12+open*.62;c.strokeStyle='#e8ecff';c.lineWidth=3.5;c.lineCap='round';[-1,1].forEach(sd=>{const px1=cx+sd*(5+Math.sin(an)*17),py1=cy+3+Math.cos(an)*17;c.beginPath();c.moveTo(cx+sd*5,cy+3);c.lineTo(px1,py1);c.lineTo(px1-sd*6,py1+6);c.stroke()});c.lineCap='butt';
      c.fillStyle='rgba(255,255,255,.07)';c.beginPath();c.moveTo(30,44);c.lineTo(110,44);c.lineTo(60,FL+4);c.lineTo(30,FL+4);c.closePath();c.fill();
      floats.forEach(f=>{c.globalAlpha=Math.max(0,1-f.t/1.2);c.fillStyle='#ffd23f';c.font='bold 13px monospace';c.textAlign='center';c.fillText(f.tx,f.x,f.y-f.t*30)});c.globalAlpha=1;
      c.textAlign='center';c.fillStyle=msgC;c.font='bold 12px monospace';c.fillText(msg,W/2,FL+24);
      const idle=ph==='idle';casBtn(c,10,252,60,26,'◀','#58a8ff',!idle);casBtn(c,290,252,60,26,'▶','#58a8ff',!idle);casBtn(c,78,252,204,26,idle?'DESCENDRE (Espace)':'…','#ffd23f',!idle);
      c.fillStyle='#e8ecff';c.font='bold 11px monospace';c.fillText('Mise : '+(idle?BETS[bi]:bet)+' pièces par essai',W/2,312);casChips(c,338,bi,!idle);c.textAlign='left'};
  }else if(id==='checkers'){
    const LV=Math.min(2,state.bdLvl||0),DEP=[2,4,5][LV],WIN=[10,15,20][LV],CS=39,X0=24,Y0=26;
    let bd=Array(64).fill(0),turn=1,sel=-1,legal=[],last=null,mode='play',tm=0,t=0,aiT=0,noprog=0,msg='',msgT=0;
    run.pay=()=>0;
    for(let i=0;i<64;i++){const r=i>>3,cc=i&7;if((r+cc)%2===1){if(r<3)bd[i]=-1;else if(r>4)bd[i]=1}}
    const inb=(r,cc)=>r>=0&&r<8&&cc>=0&&cc<8,DR=[[-1,-1],[-1,1],[1,-1],[1,1]];
    const gen=(b,s)=>{const caps=[],simple=[];
      for(let i=0;i<64;i++){const v=b[i];if(!v||Math.sign(v)!==s)continue;const king=Math.abs(v)===2;
        const rec=(pos,taken,path)=>{let any=false;const pr=pos>>3,pc=pos&7;
          for(const [dr,dc] of DR){let r=pr+dr,cc=pc+dc;if(king)while(inb(r,cc)&&b[r*8+cc]===0){r+=dr;cc+=dc}
            if(!inb(r,cc))continue;const j=r*8+cc,w=b[j];if(!w||Math.sign(w)===s||taken.includes(j))continue;
            let lr=r+dr,lc=cc+dc;while(inb(lr,lc)&&b[lr*8+lc]===0){any=true;rec(lr*8+lc,taken.concat(j),path.concat(lr*8+lc));if(!king)break;lr+=dr;lc+=dc}}
          if(!any&&taken.length)caps.push({f:i,to:pos,path,taken})};
        b[i]=0;rec(i,[],[]);b[i]=v;
        const r0=i>>3,c0=i&7;for(const [dr,dc] of DR){if(!king&&dr!==-s)continue;let r=r0+dr,cc=c0+dc;while(inb(r,cc)&&b[r*8+cc]===0){simple.push({f:i,to:r*8+cc,path:[r*8+cc],taken:[]});if(!king)break;r+=dr;cc+=dc}}}
      return caps.length?caps:simple};
    const apply=(b,m)=>{const v=b[m.f];b[m.f]=0;m.taken.forEach(j=>{b[j]=0});let nv=v;const r=m.to>>3;if((v===1&&r===0)||(v===-1&&r===7))nv=v*2;b[m.to]=nv;return v};
    const evalB=b=>{let s=0;for(let i=0;i<64;i++){const v=b[i];if(!v)continue;const r=i>>3,cc=i&7,a=Math.abs(v),sg=Math.sign(v);let x=a===2?300:100+(sg===-1?r:7-r)*4;if(cc===0||cc===7)x+=2;if(a===1&&((sg===-1&&r===0)||(sg===1&&r===7)))x+=6;s+=sg*-1*x*-1}return -s};
    const mm=(b,s,d,al,be)=>{const ms=gen(b,s);if(!ms.length)return s===-1?-1e5-d:1e5+d;if(d===0)return evalB(b);
      if(s===-1){let v=-1e9;for(const m of ms){const nb=b.slice();apply(nb,m);v=Math.max(v,mm(nb,1,d-1,al,be));al=Math.max(al,v);if(al>=be)break}return v}
      let v=1e9;for(const m of ms){const nb=b.slice();apply(nb,m);v=Math.min(v,mm(nb,-1,d-1,al,be));be=Math.min(be,v);if(al>=be)break}return v};
    const aiMove=()=>{const ms=gen(bd,-1);if(LV===0&&Math.random()<.3)return ms[Math.floor(Math.random()*ms.length)];let best=-1e9,bm=[];for(const m of ms){const nb=bd.slice();apply(nb,m);const v=mm(nb,1,DEP-1,-1e9,1e9)+Math.random()*(LV===0?30:2);if(v>best){best=v;bm=[m]}}return bm[0]||ms[0]};
    const refresh=()=>{legal=gen(bd,turn);sel=-1;if(!legal.length){mode=turn===1?'lost':'won';tm=1.6;if(mode==='won')SFX.heart();else SFX.death()}else if(noprog>=50){mode='draw';tm=1.4}else if(turn===-1)aiT=.6};
    refresh();
    const doMove=m=>{const v=apply(bd,m);if(m.taken.length||Math.abs(v)===1)noprog=0;else noprog++;last=[m.f,m.to];if(m.taken.length)SFX.bounce();else SFX.blip(300,.04);turn=-turn;refresh()};
    ptrAct=(px,py)=>{if(over||mode!=='play'||turn!==1)return;const cx=Math.floor((px-X0)/CS),cy=Math.floor((py-Y0)/CS);if(cx<0||cy<0||cx>7||cy>7)return;const i=cy*8+cx;
      if(bd[i]>0&&legal.some(m=>m.f===i)){sel=i;return}
      if(sel>=0){const ms=legal.filter(m=>m.f===sel&&m.to===i).sort((a,b2)=>b2.taken.length-a.taken.length);if(ms.length)doMove(ms[0])}};
    puzAct=()=>{};
    const cnt=s=>bd.filter(v=>Math.sign(v)===s).length;
    step=dt=>{t+=dt;if(msgT>0)msgT-=dt;
      if(mode==='play'&&turn===-1){aiT-=dt;if(aiT<=0){const m=aiMove();if(m)doMove(m)}}
      if(tm>0){tm-=dt;if(tm<=0){over=true;run.stop();if(mode==='won')arcEnd(id,WIN,Math.max(100,800+cnt(1)*40+LV*200),'Victoire aux dames !');else if(mode==='draw')arcEnd(id,5,50,'Match nul');else arcEnd(id,0,0,'L’ordinateur gagne…')}}
      c.fillStyle='#0b0d22';c.fillRect(0,0,W,H);
      c.font='bold 13px monospace';c.textAlign='left';c.fillStyle='#e8ecff';c.fillText('DAMES · '+['Facile','Moyen','Difficile'][LV],10,17);c.textAlign='right';c.fillStyle='#8f96c8';c.fillText('Toi '+cnt(1)+'  ·  Ordi '+cnt(-1),W-10,17);
      c.fillStyle='#10143a';c.fillRect(X0-4,Y0-4,CS*8+8,CS*8+8);
      const mv=turn===1&&mode==='play'?legal:[],movable=new Set(mv.map(m=>m.f));
      for(let i=0;i<64;i++){const r=i>>3,cc=i&7,x=X0+cc*CS,y=Y0+r*CS,dark=(r+cc)%2===1;c.fillStyle=dark?'#8a5a34':'#e6d5a8';c.fillRect(x,y,CS,CS);
        if(last&&(i===last[0]||i===last[1])){c.fillStyle='rgba(255,224,102,.35)';c.fillRect(x,y,CS,CS)}
        if(i===sel){c.fillStyle='rgba(255,255,255,.35)';c.fillRect(x,y,CS,CS)}}
      for(let i=0;i<64;i++){const v=bd[i];if(!v)continue;const x=X0+(i&7)*CS+CS/2,y=Y0+(i>>3)*CS+CS/2,w=v>0,k=Math.abs(v)===2;
        c.fillStyle='rgba(0,0,0,.35)';c.beginPath();c.ellipse(x,y+3,CS*.4,CS*.34,0,0,6.283);c.fill();
        c.fillStyle=w?'#c9c2b0':'#14172e';c.beginPath();c.arc(x,y+1.5,CS*.4,0,6.283);c.fill();c.fillStyle=w?'#f4efe0':'#3a3f78';c.beginPath();c.arc(x,y-.5,CS*.4,0,6.283);c.fill();
        c.strokeStyle=w?'#b8ae90':'#0b0d22';c.lineWidth=1.5;c.beginPath();c.arc(x,y-.5,CS*.29,0,6.283);c.stroke();
        if(k){c.fillStyle=w?'#d49a10':'#ffd23f';c.beginPath();c.moveTo(x-8,y+4);c.lineTo(x-9,y-6);c.lineTo(x-4,y-1);c.lineTo(x,y-8);c.lineTo(x+4,y-1);c.lineTo(x+9,y-6);c.lineTo(x+8,y+4);c.closePath();c.fill()}
        if(movable.has(i)&&i!==sel&&sel<0){c.strokeStyle='#4be07a';c.lineWidth=2;c.beginPath();c.arc(x,y-.5,CS*.43,0,6.283);c.stroke()}
        if(i===sel){c.strokeStyle='#ffe066';c.lineWidth=3;c.beginPath();c.arc(x,y-.5,CS*.44,0,6.283);c.stroke()}}
      if(sel>=0)mv.filter(m=>m.f===sel).forEach(m=>{const x=X0+(m.to&7)*CS+CS/2,y=Y0+(m.to>>3)*CS+CS/2;c.fillStyle=m.taken.length?'rgba(255,90,110,.85)':'rgba(75,224,122,.85)';c.beginPath();c.arc(x,y,m.taken.length?9:7,0,6.283);c.fill()});
      c.textAlign='center';c.font='bold 13px monospace';c.fillStyle=mode==='won'?'#4be07a':mode==='lost'?'#ff7a8a':'#8f96c8';
      const caps=mv.length&&mv[0].taken.length;c.fillText(mode==='won'?'Tu as gagné !':mode==='lost'?'L’ordinateur gagne…':mode==='draw'?'Match nul':turn===1?(caps?'À toi ! Prise obligatoire':'À toi !'):'L’ordinateur réfléchit…',W/2,H-12);c.textAlign='left'};
  }else if(id==='chess'){
    const LV=Math.min(2,state.bdLvl||0),DEP=[1,2,3][LV],WIN=[10,15,20][LV],CS=39,X0=24,Y0=26;
    const bd=new Int8Array(64);let turn=1,cr=[1,1,1,1],ep=-1,hm=0,sel=-1,legal=[],last=null,mode='play',tm=0,t=0,aiT=0,chk=false,nodes=0,msg='';
    run.pay=()=>0;
    const BACK=[4,2,3,5,6,3,2,4];for(let i=0;i<8;i++){bd[i]=-BACK[i];bd[8+i]=-1;bd[48+i]=1;bd[56+i]=BACK[i]}
    const inb=(r,cc)=>r>=0&&r<8&&cc>=0&&cc<8,KN=[[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]],KG=[[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]],DG=[[-1,-1],[-1,1],[1,-1],[1,1]],ST=[[-1,0],[1,0],[0,-1],[0,1]];
    const attacked=(sq,by)=>{const r=sq>>3,cc=sq&7,pr=by===1?r+1:r-1;
      for(const dc of [-1,1])if(inb(pr,cc+dc)&&bd[pr*8+cc+dc]===by)return true;
      for(const [dr,dc] of KN)if(inb(r+dr,cc+dc)&&bd[(r+dr)*8+cc+dc]===by*2)return true;
      for(const [dr,dc] of KG)if(inb(r+dr,cc+dc)&&bd[(r+dr)*8+cc+dc]===by*6)return true;
      for(const [dr,dc] of DG){let a=r+dr,b2=cc+dc;while(inb(a,b2)){const v=bd[a*8+b2];if(v){if(v===by*3||v===by*5)return true;break}a+=dr;b2+=dc}}
      for(const [dr,dc] of ST){let a=r+dr,b2=cc+dc;while(inb(a,b2)){const v=bd[a*8+b2];if(v){if(v===by*4||v===by*5)return true;break}a+=dr;b2+=dc}}
      return false};
    const kingSq=s=>{for(let i=0;i<64;i++)if(bd[i]===s*6)return i;return -1};
    const gen=(s,capOnly)=>{const out=[],add=(f,to,fl)=>out.push({f,t:to,fl:fl||''});
      for(let f=0;f<64;f++){const p=bd[f];if(!p||Math.sign(p)!==s)continue;const a=Math.abs(p),r=f>>3,cc=f&7;
        if(a===1){const dr=s===1?-1:1,sr=s===1?6:1,pr=s===1?0:7,r1=r+dr;
          if(!capOnly&&inb(r1,cc)&&!bd[r1*8+cc]){add(f,r1*8+cc,r1===pr?'promo':'');if(r===sr&&!bd[(r+2*dr)*8+cc])add(f,(r+2*dr)*8+cc,'dbl')}
          for(const dc of [-1,1]){if(!inb(r1,cc+dc))continue;const to=r1*8+cc+dc,v=bd[to];if(v&&Math.sign(v)!==s)add(f,to,r1===pr?'promo':'');else if(to===ep)add(f,to,'ep')}}
        else if(a===2||a===6){for(const [dr,dc] of (a===2?KN:KG)){if(!inb(r+dr,cc+dc))continue;const to=(r+dr)*8+cc+dc,v=bd[to];if(!v){if(!capOnly)add(f,to)}else if(Math.sign(v)!==s)add(f,to)}
          if(a===6&&!capOnly){const row=s===1?56:0,ki=s===1?0:2;if(f===row+4&&!attacked(f,-s)){
            if(cr[ki]&&!bd[row+5]&&!bd[row+6]&&bd[row+7]===s*4&&!attacked(row+5,-s)&&!attacked(row+6,-s))add(f,row+6,'castleK');
            if(cr[ki+1]&&!bd[row+3]&&!bd[row+2]&&!bd[row+1]&&bd[row]===s*4&&!attacked(row+3,-s)&&!attacked(row+2,-s))add(f,row+2,'castleQ')}}}
        else{const dirs=a===3?DG:a===4?ST:DG.concat(ST);for(const [dr,dc] of dirs){let r2=r+dr,c2=cc+dc;while(inb(r2,c2)){const to=r2*8+c2,v=bd[to];if(!v){if(!capOnly)add(f,to)}else{if(Math.sign(v)!==s)add(f,to);break}r2+=dr;c2+=dc}}}}
      return out};
    const make=m=>{const p=bd[m.f],s=Math.sign(p),a=Math.abs(p),u={m,p,cap:bd[m.t],ep,cr:cr.slice(),hm,epcap:0};
      bd[m.t]=p;bd[m.f]=0;if(m.fl==='ep'){const cp=m.t+(s===1?8:-8);u.epcap=bd[cp];bd[cp]=0}
      if(m.fl==='promo')bd[m.t]=5*s;if(m.fl==='castleK'){bd[m.f+1]=bd[m.f+3];bd[m.f+3]=0}if(m.fl==='castleQ'){bd[m.f-1]=bd[m.f-4];bd[m.f-4]=0}
      ep=m.fl==='dbl'?(m.f+m.t)/2:-1;if(a===6){if(s===1){cr[0]=0;cr[1]=0}else{cr[2]=0;cr[3]=0}}
      if(m.f===63||m.t===63)cr[0]=0;if(m.f===56||m.t===56)cr[1]=0;if(m.f===7||m.t===7)cr[2]=0;if(m.f===0||m.t===0)cr[3]=0;
      hm=(a===1||u.cap)?0:hm+1;return u};
    const unmake=u=>{const m=u.m;bd[m.f]=u.p;bd[m.t]=u.cap;if(m.fl==='ep'){const s=Math.sign(u.p);bd[m.t+(s===1?8:-8)]=u.epcap}
      if(m.fl==='castleK'){bd[m.f+3]=bd[m.f+1];bd[m.f+1]=0}if(m.fl==='castleQ'){bd[m.f-4]=bd[m.f-1];bd[m.f-1]=0}ep=u.ep;cr=u.cr;hm=u.hm};
    const legalMoves=s=>{const out=[];for(const m of gen(s)){const u=make(m);if(!attacked(kingSq(s),-s))out.push(m);unmake(u)}return out};
    const VAL=[0,100,320,330,500,900,0];
    const PST=(a,r,cc,s)=>{const rr=s===1?7-r:r,cd=Math.abs(3.5-cc)+Math.abs(3.5-r);if(a===1)return rr*6+(cc>1&&cc<6&&rr>=3?4:0);if(a===2||a===3)return 14-cd*3.5;if(a===5)return 4-cd;if(a===6)return rr===0?8:-rr*4;return a===4&&rr===6?12:0};
    const evalP=()=>{let sc=0;for(let i=0;i<64;i++){const p=bd[i];if(!p)continue;const a=Math.abs(p),s=Math.sign(p);sc+=s*(VAL[a]+PST(a,i>>3,i&7,s))}return sc};
    const order=(ms)=>ms.map(m=>({m,k:(bd[m.t]?10*VAL[Math.abs(bd[m.t])]-VAL[Math.abs(bd[m.f])]:0)+(m.fl==='promo'?800:0)})).sort((a,b)=>b.k-a.k).map(o=>o.m);
    const search=(s,d,al,be,ply)=>{nodes++;if(nodes>180000)return s*evalP();
      if(d<=0){let st=s*evalP();if(st>=be)return st;if(st>al)al=st;for(const m of order(gen(s,true))){const u=make(m);if(attacked(kingSq(s),-s)){unmake(u);continue}const v=-search(-s,d-1,-be,-al,ply+1);unmake(u);if(v>=be)return v;if(v>al)al=v}return al}
      let any=false,best=-1e9;for(const m of order(gen(s))){const u=make(m);if(attacked(kingSq(s),-s)){unmake(u);continue}any=true;const v=-search(-s,d-1,-be,-al,ply+1);unmake(u);if(v>best)best=v;if(v>al)al=v;if(al>=be)break}
      if(!any)return attacked(kingSq(s),-s)?-100000+ply:0;return best};
    const aiMove=()=>{const ms=legalMoves(-1);if(!ms.length)return null;if(LV===0&&Math.random()<.2)return ms[Math.floor(Math.random()*ms.length)];nodes=0;let best=-1e9,bm=ms[0];
      for(const m of order(ms)){const u=make(m);const v=-search(1,DEP-1,-1e9,1e9,1)+Math.random()*(LV===0?40:3);unmake(u);if(v>best){best=v;bm=m}}return bm};
    const refresh=()=>{legal=legalMoves(turn);sel=-1;chk=attacked(kingSq(turn),-turn);
      const bare=[...bd].filter(v=>v&&Math.abs(v)!==6).length===0;
      if(!legal.length){if(chk){mode=turn===1?'lost':'won';SFX[mode==='won'?'heart':'death']()}else mode='draw';tm=1.8}else if(hm>=100||bare){mode='draw';tm=1.6}else if(turn===-1)aiT=.5};
    refresh();
    const doMove=m=>{const cap=bd[m.t]||m.fl==='ep';make(m);last=[m.f,m.t];if(cap)SFX.bounce();else SFX.blip(300,.04);turn=-turn;refresh()};
    ptrAct=(px,py)=>{if(over||mode!=='play'||turn!==1)return;const cx=Math.floor((px-X0)/CS),cy=Math.floor((py-Y0)/CS);if(cx<0||cy<0||cx>7||cy>7)return;const i=cy*8+cx;
      if(sel>=0){const m=legal.find(o=>o.f===sel&&o.t===i);if(m){doMove(m);return}}
      if(bd[i]>0&&legal.some(m=>m.f===i))sel=i;else sel=-1};
    puzAct=()=>{};
    const drawP=(a,w,x,y,s)=>{c.save();c.translate(x,y);c.scale(s/40,s/40);const fc=w?'#f6f2e8':'#2a2f55',sc=w?'#1a1a2e':'#e0e6ff';c.fillStyle=fc;c.strokeStyle=sc;c.lineWidth=1.8;c.lineJoin='round';
      const poly=pts=>{c.beginPath();pts.forEach(([a2,b2],i)=>i?c.lineTo(a2,b2):c.moveTo(a2,b2));c.closePath();c.fill();c.stroke()};
      const base=()=>poly([[-11,16],[-11,12],[11,12],[11,16]]);
      if(a===1){c.beginPath();c.arc(0,-8,6,0,6.283);c.fill();c.stroke();poly([[-8,12],[-4,0],[4,0],[8,12]]);base()}
      else if(a===4){poly([[-8,12],[-6,-3],[6,-3],[8,12]]);poly([[-10,-3],[-10,-14],[-5,-14],[-5,-10],[-2.5,-10],[-2.5,-14],[2.5,-14],[2.5,-10],[5,-10],[5,-14],[10,-14],[10,-3]]);base()}
      else if(a===3){poly([[-8,12],[-4,0],[4,0],[8,12]]);c.beginPath();c.ellipse(0,-7,6,9,0,0,6.283);c.fill();c.stroke();c.beginPath();c.arc(0,-17,2.6,0,6.283);c.fill();c.stroke();c.beginPath();c.moveTo(-1,-12);c.lineTo(3,-6);c.stroke();base()}
      else if(a===2){poly([[-9,12],[-7,2],[-11,-3],[-4,-14],[-1,-17],[2,-13],[11,-5],[11,0],[5,0],[2,4],[9,12]]);c.fillStyle=sc;c.beginPath();c.arc(-1,-8,1.6,0,6.283);c.fill()}
      else if(a===5){poly([[-8,12],[-5,-4],[5,-4],[8,12]]);poly([[-10,-4],[-11,-13],[-5,-7],[-3,-15],[0,-7],[3,-15],[5,-7],[11,-13],[10,-4]]);[[-11,-14],[-3,-16],[3,-16],[11,-14]].forEach(([a2,b2])=>{c.beginPath();c.arc(a2,b2,2,0,6.283);c.fill();c.stroke()});base()}
      else{poly([[-8,12],[-6,-4],[6,-4],[8,12]]);poly([[-8,-4],[-8,-9],[8,-9],[8,-4]]);poly([[-1.8,-9],[-1.8,-13],[-5,-13],[-5,-16],[-1.8,-16],[-1.8,-19],[1.8,-19],[1.8,-16],[5,-16],[5,-13],[1.8,-13],[1.8,-9]]);base()}
      c.restore()};
    step=dt=>{t+=dt;
      if(mode==='play'&&turn===-1){aiT-=dt;if(aiT<=0){aiT=99;const m=aiMove();if(m)doMove(m)}}
      if(tm>0){tm-=dt;if(tm<=0){over=true;run.stop();if(mode==='won')arcEnd(id,WIN,Math.max(100,800+LV*300),'Échec et mat ! Victoire !');else if(mode==='draw')arcEnd(id,5,50,'Match nul');else arcEnd(id,0,0,'Échec et mat… l’ordinateur gagne')}}
      c.fillStyle='#0b0d22';c.fillRect(0,0,W,H);
      c.font='bold 13px monospace';c.textAlign='left';c.fillStyle='#e8ecff';c.fillText('ÉCHECS · '+['Facile','Moyen','Difficile'][LV],10,17);c.textAlign='right';c.fillStyle='#8f96c8';c.fillText('Tu joues les blancs',W-10,17);
      c.fillStyle='#10143a';c.fillRect(X0-4,Y0-4,CS*8+8,CS*8+8);const ks=chk?kingSq(turn):-1,dests=sel>=0?legal.filter(m=>m.f===sel):[];
      for(let i=0;i<64;i++){const r=i>>3,cc=i&7,x=X0+cc*CS,y=Y0+r*CS;c.fillStyle=(r+cc)%2?'#b07a45':'#ead9b0';c.fillRect(x,y,CS,CS);
        if(last&&(i===last[0]||i===last[1])){c.fillStyle='rgba(255,224,102,.4)';c.fillRect(x,y,CS,CS)}if(i===ks){c.fillStyle='rgba(255,60,80,.6)';c.fillRect(x,y,CS,CS)}if(i===sel){c.fillStyle='rgba(75,224,122,.5)';c.fillRect(x,y,CS,CS)}}
      for(let i=0;i<64;i++){const v=bd[i];if(v)drawP(Math.abs(v),v>0,X0+(i&7)*CS+CS/2,Y0+(i>>3)*CS+CS/2,CS*.95)}
      dests.forEach(m=>{const x=X0+(m.t&7)*CS+CS/2,y=Y0+(m.t>>3)*CS+CS/2;if(bd[m.t]||m.fl==='ep'){c.strokeStyle='rgba(255,70,90,.9)';c.lineWidth=3;c.beginPath();c.arc(x,y,CS*.43,0,6.283);c.stroke()}else{c.fillStyle='rgba(40,150,80,.85)';c.beginPath();c.arc(x,y,6,0,6.283);c.fill()}});
      c.textAlign='center';c.font='bold 13px monospace';c.fillStyle=mode==='won'?'#4be07a':mode==='lost'?'#ff7a8a':chk?'#ff7a8a':'#8f96c8';c.fillText(mode==='won'?'Échec et mat ! Tu as gagné !':mode==='lost'?'Échec et mat…':mode==='draw'?'Match nul':turn===1?(chk?'ÉCHEC ! À toi':'À toi !'):'L’ordinateur réfléchit…',W/2,H-12);c.textAlign='left'};
  }else if(id==='hang'){
    const WORDS='ORDINATEUR CLAVIER SOURIS ECRAN MUSIQUE DRAGON CHATEAU PIRATE TRESOR FUSEE PLANETE GALAXIE ROBOT VOITURE MONTAGNE FORET RIVIERE OCEAN DESERT VOLCAN ORAGE NUAGE SOLEIL LUNE ETOILE CHEVAL LAPIN GIRAFE ELEPHANT DAUPHIN PINGOUIN CROCODILE PAPILLON ARAIGNEE CHOCOLAT FROMAGE BANANE FRAISE CITRON GATEAU BISCUIT CUISINE JARDIN BIBLIOTHEQUE PARAPLUIE LUNETTES TELEPHONE GUITARE TROMPETTE VIOLON TAMBOUR THEATRE CINEMA AVENTURE MYSTERE SORCIER CHEVALIER PRINCESSE LABYRINTHE TEMPETE BATEAU AVION TRAIN BICYCLETTE FOOTBALL TENNIS NATATION CHAMPION VICTOIRE DIAMANT MIROIR HORLOGE BOUSSOLE LANTERNE BOUGIE COUVERTURE FENETRE ESCALIER MAISON VILLAGE MARCHE BOULANGERIE ARTISTE PEINTURE SCULPTURE JOURNAL HISTOIRE MEMOIRE PROGRAMME INTERNET JOYSTICK PIXEL ARCADE MANETTE'.split(' ');
    const KB=['AZERTYUIOP','QSDFGHJKLM','WXCVBN'],KW=30,KH=28,KG=3;
    let pool=[],word='',got=new Set(),bad=0,lvl=0,gain=0,pts=0,mode='play',tm=0,t=0;
    run.pay=()=>gain;
    const nextWord=()=>{if(!pool.length)pool=WORDS.slice().sort(()=>Math.random()-.5);word=pool.pop();got=new Set();bad=0;lvl++;mode='play'};
    nextWord();
    const pick=L=>{if(mode!=='play'||got.has(L))return;got.add(L);
      if(word.includes(L)){SFX.blip(520,.06);if([...word].every(ch=>got.has(ch))){const g2=10+(bad===0?5:0);gain+=g2;pts+=10*word.length+(bad===0?50:0);mode='won';tm=1.3;SFX.coin()}}
      else{bad++;SFX.miss();if(bad>=6){mode='lost';tm=1.8;SFX.death()}}};
    puzAct=k=>{if(over||paused)return;if(/^[A-Z]$/.test(k))pick(k)};
    const keyRect=(ri,ci)=>{const row=KB[ri],tw=row.length*KW+(row.length-1)*KG;return [Math.round((W-tw)/2)+ci*(KW+KG),246+ri*(KH+6),KW,KH]};
    ptrAct=(px,py)=>{for(let ri=0;ri<3;ri++)for(let ci=0;ci<KB[ri].length;ci++){const [x,y,w,h]=keyRect(ri,ci);if(px>=x&&px<=x+w&&py>=y&&py<=y+h){pick(KB[ri][ci]);return}}};
    step=dt=>{t+=dt;
      if(tm>0){tm-=dt;if(tm<=0){if(mode==='lost'){over=true;run.stop();arcEnd(id,gain,pts,'Pendu ! Le mot était '+word);return}nextWord()}}
      c.fillStyle='#0b0d22';c.fillRect(0,0,W,H);
      c.strokeStyle='#8f96c8';c.lineWidth=4;c.lineCap='round';c.lineJoin='round';
      c.beginPath();c.moveTo(30,196);c.lineTo(150,196);c.moveTo(60,196);c.lineTo(60,44);c.lineTo(130,44);c.moveTo(60,72);c.lineTo(88,44);c.moveTo(130,44);c.lineTo(130,66);c.stroke();
      c.strokeStyle='#ffe066';c.lineWidth=3.5;
      if(bad>0){c.beginPath();c.arc(130,78,12,0,6.283);c.stroke()}
      if(bad>1){c.beginPath();c.moveTo(130,90);c.lineTo(130,138);c.stroke()}
      if(bad>2){c.beginPath();c.moveTo(130,100);c.lineTo(110,124);c.stroke()}
      if(bad>3){c.beginPath();c.moveTo(130,100);c.lineTo(150,124);c.stroke()}
      if(bad>4){c.beginPath();c.moveTo(130,138);c.lineTo(112,170);c.stroke()}
      if(bad>5){c.beginPath();c.moveTo(130,138);c.lineTo(148,170);c.stroke()}
      c.lineCap='butt';
      c.fillStyle='#8f96c8';c.font='bold 13px monospace';c.textAlign='left';c.fillText('ERREURS '+bad+'/6',200,70);
      const wr=[...got].filter(ch=>!word.includes(ch));c.fillStyle='#ff7d8c';c.font='bold 18px monospace';c.fillText(wr.join(' '),200,96);
      const n=word.length,sp=Math.min(28,Math.floor(330/n)),x0=Math.round((W-n*sp)/2);c.textAlign='center';c.font='bold '+Math.floor(sp*.9)+'px monospace';
      [...word].forEach((ch,i)=>{const sh=got.has(ch)||mode==='lost';c.fillStyle=sh?(got.has(ch)?'#e8ecff':'#ff7d8c'):'#4a54b0';if(sh)c.fillText(ch,x0+i*sp+sp/2,226);c.fillStyle='#4a54b0';c.fillRect(x0+i*sp+3,232,sp-6,2)});
      for(let ri=0;ri<3;ri++)for(let ci=0;ci<KB[ri].length;ci++){const L2=KB[ri][ci],[x,y,w,h]=keyRect(ri,ci),used=got.has(L2),good=used&&word.includes(L2);c.fillStyle=used?(good?'#1f6b4a':'#5a2a38'):'#2a3170';c.fillRect(x,y,w,h);if(!used){c.fillStyle='#4a54b0';c.fillRect(x,y,w,2)}c.fillStyle=used?'rgba(255,255,255,.4)':'#e8ecff';c.font='bold 15px monospace';c.textAlign='center';c.fillText(L2,x+w/2,y+19)}
      c.font='bold 13px monospace';c.textAlign='left';c.fillStyle='#e8ecff';c.fillText('MOT '+lvl,10,17);c.textAlign='center';c.font='700 15px monospace';c.fillText('Score '+pts,W/2,17);c.font='bold 13px monospace';c.textAlign='right';c.fillStyle='#f4bf4f';c.fillText('+'+gain+' pièces',W-10,17);c.textAlign='left';
    };
  }
  raf=requestAnimationFrame(loop);
}

/* ---------- Jeux : menu et mini-jeux ---------- */
const DICE_PER=10,DICE_MAXDANGER=5;
function randGoals(){
  const W=[1,1,2,2,2,3,3,3,4,4,5],goals=[];
  while(goals.length<5){
    const size=W[Math.floor(Math.random()*W.length)],need=[0,0,0,0,0];
    const kinds=Math.min(size,1+Math.floor(Math.random()*3)),sy=[0,1,2,3,4].sort(()=>Math.random()-.5).slice(0,kinds);
    sy.forEach(k=>need[k]=1);for(let r=size-kinds;r>0;r--)need[sy[Math.floor(Math.random()*kinds)]]++;
    if(!goals.some(g=>g.need.join()===need.join()))goals.push({need,done:false});
  }
  return goals.sort((x,y)=>x.need.reduce((a,b)=>a+b)-y.need.reduce((a,b)=>a+b));
}
const newDice=()=>({dice:[0,1,2,3,4].map(()=>({v:null,keep:false,x:0,y:0})),rolls:0,goals:randGoals(),danger:0,state:'play',msg:'',paid:0,roll:0});
function diceStore(g){state.diceSave=g&&g.state==='play'?JSON.parse(JSON.stringify(g)):null;save(true)}
function diceLoad(){const s=state.diceSave;if(s&&s.state==='play'&&Array.isArray(s.dice)&&s.dice.length===5&&Array.isArray(s.goals)&&s.goals.length)return JSON.parse(JSON.stringify(s));const g=newDice();diceStore(g);return g}
function diceCounts(g){const c=[0,0,0,0,0];g.dice.forEach(d=>{if(d.v>=1)c[d.v-1]++});return c}
function diceOptions(g){if(!g.rolls)return[];const c=diceCounts(g);return g.goals.map((x,i)=>({x,i})).filter(o=>!o.x.done&&o.x.need.every((n,k)=>c[k]>=n))}
const SYM=[
  {n:'Danger',c:'#ff7d8c',p:'<path d="M12 3C7.6 3 5 6 5 9.6c0 2.3 1.1 3.8 2.5 4.7V18h9v-3.7c1.4-.9 2.5-2.4 2.5-4.7C19 6 16.4 3 12 3Z" fill="currentColor" stroke="none"/><circle cx="9" cy="10" r="1.9" fill="#2a0f1a" stroke="none"/><circle cx="15" cy="10" r="1.9" fill="#2a0f1a" stroke="none"/><path d="M10 18v2.5M12 18v2.5M14 18v2.5" stroke="currentColor" stroke-width="1.6" fill="none"/>'},
  {n:'Soleil',c:'#f4bf4f',p:'<circle cx="12" cy="12" r="4.2" fill="currentColor" stroke="none"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M18.7 5.3l-2.1 2.1M7.4 16.6l-2.1 2.1" fill="none"/>'},
  {n:'Lune',c:'#a9b8ff',p:'<path d="M19 14.5A8 8 0 0 1 9.5 5a8 8 0 1 0 9.5 9.5Z" fill="currentColor" stroke="none"/>'},
  {n:'Feuille',c:'#58d6a0',p:'<path d="M5 19C5 10 10 5 19 5c0 9-5 14-14 14Z" fill="currentColor" stroke="none"/><path d="M5 19 14 10" fill="none" stroke="#0f1127" stroke-width="1.6"/>'},
  {n:'Goutte',c:'#5ad1ff',p:'<path d="M12 3C9 8 6 11 6 15a6 6 0 0 0 12 0c0-4-3-7-6-12Z" fill="currentColor" stroke="none"/>'},
  {n:'Étoile',c:'#ff7ab8',p:'<path d="m12 3 2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8 6.6 19.7l1.1-6.1L3.2 9.4l6.1-.8L12 3Z" fill="currentColor" stroke="none"/>'}
];
/* orientation du cube pour montrer la face v : face 0 devant, 1 derrière, 2 droite, 3 gauche, 4 dessus, 5 dessous */
const symIco=(i,sz=22)=>`<svg class="si" viewBox="0 0 24 24" width="${sz}" height="${sz}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="color:${SYM[i+1].c}" aria-hidden="true">${SYM[i+1].p}</svg>`;
const goalHTML=x=>x.need.map((n,k)=>(`<span class="md">${symIco(k,'100%')}</span>`).repeat(n)).join('');
const goalLabel=x=>x.need.map((n,k)=>n?n+' '+SYM[k+1].n.toLowerCase():'').filter(Boolean).join(', ');
const DIE_O=[[0,0],[0,180],[0,-90],[0,90],[-90,0],[90,0]];
function cubeHTML(){
  const F=['rotateY(0deg)','rotateY(180deg)','rotateY(90deg)','rotateY(-90deg)','rotateX(90deg)','rotateX(-90deg)'];
  return SYM.map((y,i)=>`<span class="fc" style="transform:${F[i]} translateZ(var(--hz));color:${y.c}"><svg viewBox="0 0 24 24" width="62%" height="62%" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${y.p}</svg></span>`).join('');
}
function dieHTML(d,i,g){
  const v=d.v===null?1:d.v,sk=d.v===0,on=g.rolls>0&&!sk&&g.state==='play';
  const fr=d.from||[d.x,d.y];
  return `<button class="die${sk?' skull':''}${d.keep?' keep':''}${d.v===null?' blank':''}" data-act="dkeep" data-i="${i}"${on?'':' disabled'} aria-pressed="${d.keep}" aria-label="${d.v===null?'Dé':SYM[v].n}${d.keep?', gardé':''}"><span class="cube" data-tx="${d.x}" data-ty="${d.y}" style="transform:rotateX(${fr[0]}deg) rotateY(${fr[1]}deg)">${cubeHTML()}</span></button>`;
}
function diceAnimate(){
  const g=ui.dice;if(!g)return;
  const cs=[...document.querySelectorAll('.cube')];
  requestAnimationFrame(()=>requestAnimationFrame(()=>cs.forEach(c=>{c.style.transform=`rotateX(${c.dataset.tx}deg) rotateY(${c.dataset.ty}deg)`})));
  g.dice.forEach(d=>{delete d.from});
}
function diceView(){
  const g=ui.dice||(ui.dice=diceLoad()),opts=diceOptions(g);
  let h=`<div class="stack"><div><button class="btn sm" data-act="gback">← Jeux</button></div><section class="panel dg"><div class="dcol"><div class="dpts"><small>Points</small><b>${(ui.dice&&ui.dice.pts)||0}</b></div><div class="dpts dpc"><span class="dco">+${(ui.dice&&ui.dice.earned)||0} pièces</span></div></div>${diceBoard()}<h2>Dés maudits</h2><p class="mut small" style="margin:0 0 14px">1. Fais apparaître les symboles d’un objectif.<br>2. Touche un dé pour le garder, relance les autres.<br>3. Chaque ☠ = 1 danger. À ${DICE_MAXDANGER} dangers, c’est perdu !</p><div class="acbtns" style="justify-content:flex-start;margin:-6px 0 12px"><label class="vol" title="Musique"><button type="button" class="vsp msp" data-act="mmute" aria-label="Couper ou remettre la musique" title="Musique" style="opacity:${SFX.mmuted||SFX.mlevel<=0?.4:1}">🎵</button><input type="range" id="mvol" min="0" max="100" step="5" value="${Math.round(SFX.mlevel*100)}" aria-label="Volume de la musique"></label><label class="vol" title="Bruitages"><button type="button" class="vsp" data-act="mute" aria-label="Couper ou remettre les bruitages" title="Bruitages">${SFX.muted||SFX.level<=0?'🔇':'🔊'}</button><input type="range" id="vol" min="0" max="100" step="5" value="${Math.round(SFX.level*100)}" aria-label="Volume des bruitages"></label></div>`;
  h+=`<div class="lives" aria-label="Dangers ${Math.min(g.danger,DICE_MAXDANGER)} sur ${DICE_MAXDANGER}">${Array.from({length:DICE_MAXDANGER},(_,i)=>`<i class="${i<g.danger?'hit':''}">☠</i>`).join('')}<span class="mut small">${Math.min(g.danger,DICE_MAXDANGER)}/${DICE_MAXDANGER} dangers</span></div>`;
  h+=`<ul class="combos">${g.goals.map((x,i)=>`<li class="${x.done?'ok':''}" aria-label="${x.done?'Réussi : ':''}${esc(goalLabel(x))}"><div class="gl">${goalHTML(x)}</div>${x.done?'<em>✓ réussi</em>':''}</li>`).join('')}</ul>`;
  if(g.state==='play'){
    h+=`<div class="dice">${g.dice.map((d,i)=>dieHTML(d,i,g)).join('')}</div>`;
    h+=`<p class="mut small dmsg" aria-live="polite">${esc(g.msg||(g.rolls?'Touchez les dés à garder, puis relancez les autres. Moins vous relancez de dés, moins vous risquez le ☠.':'Lance les dés : chaque ☠ qui sort compte comme un danger.'))}</p>`;
    h+=`<div class="btns row">`;
    h+=`<button class="btn pri" data-act="droll">${g.rolls?'Relancer les dés non gardés':'Lancer les dés'}</button>`;
    h+=opts.map(o=>`<button class="btn free" data-act="dpick" data-c="${o.i}">Valider <span class="gl sm">${goalHTML(o.x)}</span></button>`).join('');
    h+=`</div>`;
  }else if(g.state==='won'){
    h+=`<div class="dres win"><b>Les 5 objectifs sont réussis !</b><span>Total de la partie : +${g.earned||0} pièces · ${g.pts||0} points</span><button class="btn pri" data-act="drestart">Rejouer</button></div>`;
  }else{
    h+=`<div class="dres lose"><b>Trop de dangers, on recommence.</b><span>${g.lostN?`Vous perdez ${g.lostN} pièces (10 par symbole non réussi) ; vos gains de la partie sont conservés. `:''}${g.pts?`Score : ${g.pts} points. `:''}De nouveaux objectifs vous attendent.</span><button class="btn pri" data-act="drestart">Recommencer</button></div>`;
  }
  h+=`<p class="mut small" style="margin:14px 0 0">Chaque objectif réussi rapporte ${DICE_PER} <i class="coin"></i> par symbole (2 symboles = ${DICE_PER*2}, 5 symboles = ${DICE_PER*5}). Défaite : −${DICE_PER} <i class="coin"></i> par symbole des objectifs non réussis.</p></section></div>`;
  return h;
}
function pxSvg(cells,w,h,p){return `<svg width="${w*p}" height="${h*p}" viewBox="0 0 ${w*p} ${h*p}" shape-rendering="crispEdges" aria-hidden="true" style="display:block;margin:0 auto">${cells.map(([x,y,c])=>`<rect x="${x*p}" y="${y*p}" width="${p}" height="${p}" fill="${c}"/>`).join('')}</svg>`}
const WORDDB=`CHAT|Il miaule
CHIEN|Il aboie
LAPIN|Aime les carottes
VACHE|Elle meugle
CHEVAL|On le monte
LION|Roi des bêtes
TIGRE|Félin rayé
SINGE|Aime les bananes
OURS|Dort l’hiver
LOUP|Il hurle
RENARD|Rusé et roux
CANARD|Il fait coin-coin
POULE|Pond des œufs
COQ|Chante à l’aube
MOUTON|Donne la laine
COCHON|Il grogne
SOURIS|Craint le chat
ABEILLE|Fait du miel
FOURMI|Petite ouvrière
ARAIGNEE|Tisse sa toile
PAPILLON|Ex-chenille
ESCARGOT|Lent, à coquille
GIRAFE|Au long cou
ELEPHANT|A une trompe
ZEBRE|Cheval rayé
DAUPHIN|Mammifère marin
REQUIN|Poisson à dents
BALEINE|Géante des mers
PINGOUIN|Oiseau du pôle
HIBOU|Oiseau de nuit
AIGLE|Roi du ciel
CROCODILE|Reptile du Nil
POMME|Fruit du verger
POIRE|Fruit juteux
BANANE|Fruit jaune
FRAISE|Rouge et sucrée
CITRON|Fruit acide
ORANGE|Agrume rond
CERISE|Petit fruit rouge
RAISIN|Pousse en grappes
CAROTTE|Légume orange
TOMATE|Rouge en salade
SALADE|Feuilles vertes
OIGNON|Fait pleurer
PATATE|Tubercule
MELON|Fruit à pépins
FROMAGE|Camembert, brie
GATEAU|Part à partager
SOLEIL|Étoile du jour
LUNE|Brille la nuit
ETOILE|Point lumineux
NUAGE|Dans le ciel
PLUIE|Tombe du ciel
ORAGE|Gronde au loin
NEIGE|Blanc manteau
VENT|Fait voler
MER|Grande étendue
OCEAN|Très grand bleu
RIVIERE|Petit fleuve
FLEUVE|Va à la mer
LAC|Plan d’eau
MONTAGNE|Sommet enneigé
FORET|Pleine d’arbres
DESERT|Dunes et sable
VOLCAN|Crache la lave
ILE|Dans la mer
ARBRE|Tronc, branches
FLEUR|Rose ou tulipe
ROSE|A des épines
HERBE|Verte et tendre
TABLE|On y mange
CHAISE|On s’y assoit
LIT|On y dort
PORTE|On la ferme
FENETRE|Vitre ouverte
MAISON|On y habite
VOITURE|Quatre roues
VELO|Deux roues
TRAIN|Va sur rails
AVION|Vole haut
BATEAU|Navigue
FUSEE|Vol spatial
CLE|Ouvre la porte
LIVRE|On le lit
STYLO|Pour écrire
CAHIER|Pages d’école
LAMPE|Éclaire
HORLOGE|Donne l’heure
MIROIR|Reflète tout
BALLON|On le lance
RADIO|Ondes sonores
CLAVIER|Touches de PC
ECRAN|Pour regarder
ROBOT|Homme-machine
GUITARE|Six cordes
PIANO|88 touches
TAMBOUR|On le bat
TROMPETTE|Cuivre aigu
FLUTE|Souffle musical
CHANT|Voix en musique
DANSE|Bal ou ballet
DAME|Jeu de pions
ECHEC|Jeu de rois
CARTE|As, roi, dame
PIRATE|Cherche un trésor
TRESOR|Dans le coffre
DRAGON|Crache du feu
CHATEAU|Demeure de roi
REINE|Femme du roi
PRINCE|Fils du roi
CHEVALIER|Armure d’acier
ECOLE|On y apprend
SPORT|Foot ou tennis
TENNIS|Balle jaune
FOOT|Ballon rond
NATATION|Crawl, brasse
CIRQUE|Chapiteau
CINEMA|Salle obscure
MUSEE|Lieu d’expo
JARDIN|Potager, fleurs
PLAGE|Sable et mer
EAU|H2O
FEU|Il brûle
AIR|On le respire
SEL|Dans la salière
SOL|Sous nos pieds
RIZ|Grain asiatique
THE|Boisson chaude
LAIT|Boisson blanche
PAIN|Baguette
SUCRE|Rend doux
MIEL|Doré et sucré
NOIX|Fruit à coque
SOUPE|À la louche
PATES|Spaghetti, penne
VIOLON|Joue de l’archet
ABRICOT|Fruit orangé
RADIS|Petit et rouge
POISSON|Il nage
OISEAU|Il vole
TORTUE|Lente, carapace
GRENOUILLE|Elle coasse
SERPENT|Il rampe
CASQUE|Protège la tête
BOTTE|Chaussure haute
CHAPEAU|Sur la tête
ECHARPE|Autour du cou
GANT|Pour la main
LUNETTES|Aident à voir`;
const WORDLIST=WORDDB.split('\n').map(l=>{const [w,c]=l.split('|');return {w,c}});

const WORDS5='AIDER AIMER ALBUM ALLER AMOUR ANGLE ARBRE ARMEE AUTRE AVION BAGUE BALAI BALLE BANDE BANJO BARBE BARON BASSE BATON BELLE BIERE BILAN BLOND BOIRE BOULE BRAVE BRUIT BRUNE CABLE CADRE CALME CARTE CASSE CHAIR CHAUD CHIEN CHOSE CIBLE CLAIR CLEFS CLOWN COEUR COLIS CORDE CORPS COURS COURT CRAIE CRISE CROIX CYCLE DANSE DEBUT DENTS DOUCE DOUTE DRAME DROIT DUVET ECHEC EFFET ELEVE ENFIN ENTRE ESSAI ETAGE ETUDE FABLE FAIRE FAUTE FERME FILET FINAL FLEUR FLUTE FOIRE FORCE FORET FORME FOULE FRAIS FRERE FRUIT FUMEE GALET GARDE GENIE GENOU GLACE GOUTE GRAIN GRAND GRAVE GUIDE HABIT HAUTE HEURE HIBOU HOTEL IDEAL IMAGE JEUNE JOLIE JOUER JOURS JUSTE LAINE LAPIN LARGE LECON LEGER LEVER LIBRE LIEUX LIGNE LIVRE LOURD LUTTE MAGIE MAINS MALIN MANGE MARIN MASSE MATIN MELON MERCI METAL METRO MONDE MONTE MORAL MOTIF MUSEE NAGER NAVET NEIGE NOBLE NOEUD NOIRE NOTRE NOTES NOYAU NUAGE NUITS OCEAN OFFRE OLIVE ONGLE OPERA ORAGE ORDRE OUTIL OUVRE PAGES PAIRE PANNE PARLE PARTI PATTE PAUSE PEINE PERLE PETIT PHARE PHOTO PIANO PIECE PIEDS PISTE PIZZA PLAGE PLEIN PLUIE PLUME POCHE POEME POIDS POINT POIRE POMME PONTS PORTE POSTE POULE PRIME PROIE PUITS QUAND RADIO RANGE REINE REPAS REVES ROBES ROCHE ROMAN RONDE ROUGE ROUTE ROYAL SABLE SALLE SALON SAUCE SAUTE SAVON SCENE SERRE SIEGE SIGNE SOEUR SOLDE SOMME SONGE SORTE SOUPE SOURD STADE STYLE SUCRE SUITE SUPER TABLE TACHE TALON TARTE TASSE TAUPE TEMPS TENIR TERRE TIGRE TIRER TITRE TOILE TOITS TOMBE TONNE TOTAL TOURS TRACE TRAIN TRAIT TRAME TRIBU TRONC TUILE UNION UNITE USINE VACHE VAGUE VALSE VENTE VERRE VERTE VIDEO VIEUX VILLE VIRUS VITRE VIVRE VOEUX VOILE VOLER VOTRE ZEBRE ZESTE'.split(' ').filter(w=>/^[A-Z]{5}$/.test(w));
const WORDS4=[...new Set(('AIDE AILE AIRE AMIE ANGE ARME AVIS BAIN BAIE BANC BEAU BETE BLEU BOIS BOUE BOUT BRAS BRUT CAFE CAGE CAMP CAPE CART CASE CHAT CHEF CIEL CLEF COIN COUP COUR CRAN CUBE CURE DAME DENT DIRE DONC DOUX DRAP DUNE ECHO ELAN FAIM FAUX FETE FILM FILS FINE FOIE FOIS FOND FORT FOUR GANT GARE GOUT GRIS GROS HAIE HAUT HIER IDEE IRIS JEUX JOIE JOUR JUPE LAIT LAME LENT LIEN LION LIRE LOUP LUNE MAIN MAIS MARE MERE MIEL MINE MODE MOIS MONT MORT MOTS MURS NAGE NOIR NOMS NORD NOTE NUIT OEUF ONDE OURS PAIN PAGE PARC PEAU PERE PIED PINS PION PIRE PLAN PLUS POIL PONT PORC PORT POSE PRES PUIS RANG REVE RIEN RIRE ROBE ROCK ROIS ROND ROSE ROUE RUES SAGE SALE SANG SEIN SENS SEUL SOIF SOIN SOIR SOUS TAXI TETE TOIT TOUR TOUS TRES TROU TUBE TUER VAIN VASE VENT VERS VERT VIDE VIVE VOIE VOIR VOIX VOLE VRAI YEUX ZERO ZONE'.split(' ')).concat(WORDLIST.map(x=>x.w).filter(w=>w.length===4)))].filter(w=>/^[A-Z]{4}$/.test(w)),WORDS6=[...new Set(('ANIMAL AUTOUR AVENIR BATEAU BONBON BOUCHE BOUGIE BUREAU CAMION CANARD CARTON CASQUE CERISE CHAISE CHEMIN CHEVAL CINEMA CITRON COMPTE COURIR DANGER DEHORS DEMAIN DESERT DESSIN DEVOIR DRAGON ECRIRE ENFANT ENTIER ESPACE ETOILE FERMER FIGURE FLEURS FORMER FRAISE GARCON GATEAU GENOUX GIRAFE GLACON GRANDE GUERRE INSECTE JARDIN JOUETS JUMEAU LEGUME LETTRE LIMITE MAISON MARCHE MIROIR MOMENT MONTRE MOTEUR NATION NATURE OISEAU ORANGE OUTILS PANIER PAPIER PARENT PATRON PAYSAN PENSER PETITE PIERRE PLANTE PLAINE POISON POULET PRIERE PROFIL PROJET PUBLIC QUARTZ RACINE RAISIN REGARD RENARD SAISON SALADE SAUVER SIGNAL SOLEIL SOURIS TAILLE TALENT TIMIDE TIROIR TOUCHE TRESOR TROUPE TUNNEL VALEUR VAPEUR VELOUR VERGER VESTE VOYAGE VOLEUR'.split(' ')).concat(WORDLIST.map(x=>x.w).filter(w=>w.length===6)))].filter(w=>/^[A-Z]{6}$/.test(w));
function wDay(){const d=new Date();return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate()}
function icoOf(k){
  if(k==='dice'&&ui.tab==='casino')k='dice2';
  const mixc=(h,t)=>{const n=parseInt(h.slice(1),16);let r=n>>16,g=n>>8&255,b=n&255;const f=t>0?255:0,a=Math.abs(t);r=Math.round(r+(f-r)*a);g=Math.round(g+(f-g)*a);b=Math.round(b+(f-b)*a);return '#'+((1<<24)+(r<<16)+(g<<8)+b).toString(16).slice(1)};
  const mk=()=>{const cl=[];return {cl,R:(x,y,w,h,c)=>{for(let i=0;i<w;i++)for(let j=0;j<h;j++)cl.push([x+i,y+j,c])},P:(x,y,c)=>cl.push([x,y,c])}};
  const mk2=(W,H)=>{const G=new Map(),Q=Math.round;const P=(x,y,c)=>{x=Q(x);y=Q(y);if(x>=0&&y>=0&&x<W&&y<H)G.set(y*W+x,c)};
    const R=(x,y,w,h,c)=>{for(let i=0;i<w;i++)for(let j=0;j<h;j++)P(x+i,y+j,c)};
    const L=(x0,y0,x1,y1,c,t)=>{const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0))*2||1;for(let i=0;i<=n;i++){const x=x0+(x1-x0)*i/n,y=y0+(y1-y0)*i/n;P(x,y,c);if(t>1){P(x+1,y,c);P(x,y+1,c)}}};
    const E=(cx,cy,rx,ry,c)=>{for(let y=Math.floor(cy-ry-1);y<=cy+ry+1;y++)for(let x=Math.floor(cx-rx-1);x<=cx+rx+1;x++){const u=(x+.5-cx)/rx,v=(y+.5-cy)/ry;if(u*u+v*v<=1)P(x,y,c)}};
    const S=(cx,cy,rx,ry,hi,ba,dk,rim)=>{for(let y=Math.floor(cy-ry-1);y<=cy+ry+1;y++)for(let x=Math.floor(cx-rx-1);x<=cx+rx+1;x++){const u=(x+.5-cx)/rx,v=(y+.5-cy)/ry,d=u*u+v*v;if(d<=1){const s=(u+v)*.5;P(x,y,rim&&d>.72?rim:s<-.42?hi:s<.2?ba:dk)}}};
    const D=(x,y,w,h,c,o)=>{for(let i=0;i<w;i++)for(let j=0;j<h;j++)if((i+j+(o||0))%2===0)P(x+i,y+j,c)};
    const out=()=>{const a=[];G.forEach((c,k)=>a.push([k%W,Math.floor(k/W),c]));return a};
    const K=(x,y,c)=>{c=c||'#fff';P(x,y,'#fff');P(x-1,y,c);P(x+1,y,c);P(x,y-1,c);P(x,y+1,c)};
    const PG=(V,f)=>{let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;V.forEach(([x,y])=>{x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)});
      for(let y=Math.floor(y0);y<=y1;y++)for(let x=Math.floor(x0);x<=x1;x++){let c3=false;const px=x+.5,py=y+.5;for(let i=0,j=V.length-1;i<V.length;j=i++){const [xi,yi]=V[i],[xj,yj]=V[j];if((yi>py)!==(yj>py)&&px<(xj-xi)*(py-yi)/(yj-yi)+xi)c3=!c3}if(c3)P(x,y,f(x,y))}};
    return {P,R,L,E,S,D,out,G,K,PG}};
  const FNT={A:['.#.','#.#','###','#.#','#.#'],E:['###','#..','##.','#..','###'],G:['###','#..','#.#','#.#','###'],N:['##.','#.#','#.#','#.#','#.#'],K:['#.#','#.#','##.','#.#','#.#'],J:['..#','..#','..#','#.#','###'],Q:['###','#.#','#.#','###','..#'],X:['#.#','#.#','.#.','#.#','#.#'],'?':['###','..#','.#.','...','.#.'],V:['#.#','#.#','#.#','#.#','.#.'],B:['##.','#.#','##.','#.#','##.'],C:['###','#..','#..','#..','###'],D:['##.','#.#','#.#','#.#','##.'],F:['###','#..','##.','#..','#..'],H:['#.#','#.#','###','#.#','#.#'],I:['###','.#.','.#.','.#.','###'],L:['#..','#..','#..','#..','###'],M:['#.#','###','###','#.#','#.#'],O:['###','#.#','#.#','#.#','###'],P:['##.','#.#','##.','#..','#..'],R:['##.','#.#','##.','#.#','#.#'],T:['###','.#.','.#.','.#.','.#.'],U:['#.#','#.#','#.#','#.#','###'],W:['#.#','#.#','###','###','#.#'],Y:['#.#','#.#','.#.','.#.','.#.'],Z:['###','..#','.#.','#..','###'],S:['.##','#..','###','..#','##.'],0:['###','#.#','#.#','#.#','###'],1:['.#.','##.','.#.','.#.','###'],2:['##.','..#','.#.','#..','###'],3:['##.','..#','.#.','..#','##.'],4:['#.#','#.#','###','..#','..#'],5:['###','#..','##.','..#','##.'],6:['.##','#..','###','#.#','###'],7:['###','..#','.#.','.#.','.#.'],8:['###','#.#','###','#.#','###'],9:['###','#.#','###','..#','##.']};
  const txt=(g,s,x,y,col)=>{let cx=x;String(s).split('').forEach(ch=>{const f=FNT[ch];if(f)f.forEach((r,j)=>{for(let i=0;i<3;i++)if(r[i]==='#')g.P(cx+i,y+j,col)});cx+=4})};
  const SUITB={h:['.###.###.','#########','#########','#########','.#######.','..#####..','...###...','....#....'],s:['....#....','...###...','..#####..','.#######.','#########','#########','.##.#.##.','....#....','...###...'],d:['....#....','...###...','..#####..','.#######.','#########','.#######.','..#####..','...###...','....#....'],c:['...###...','..#####..','...###...','.###.###.','#########','#########','.###.###.','....#....','...###...']};
  const suit=(g,t,x,y,col,sc)=>{sc=sc||1;SUITB[t].forEach((row,j)=>{for(let i=0;i<row.length;i++)if(row[i]==='#')g.R(x+i*sc,y+j*sc,sc,sc,(i+j<5)?mixc(col,.3):(i+j>11?mixc(col,-.2):col))})};
  const chip=(g,cx,cy,col,dk)=>{g.E(cx,cy+1.4,6,2.6,dk);g.E(cx,cy,6,2.6,col);for(let a=0;a<8;a++)g.P(cx+Math.cos(a*.785)*4.6,cy+Math.sin(a*.785)*1.7,'#fff');g.E(cx,cy,3,1.2,dk);g.E(cx,cy-.2,2.4,.9,col)};
  const SM={h:['.#.#.','#####','#####','.###.','..#..'],s:['..#..','.###.','#####','#####','.#.#.'],d:['..#..','.###.','#####','.###.','..#..'],c:['.###.','.###.','#####','#####','..#..']};
  const suitS=(g,t,x,y,col)=>{SM[t].forEach((row,j)=>{for(let i=0;i<5;i++)if(row[i]==='#')g.P(x+i,y+j,col)})};
  const back=(g,x,y,w,h)=>{g.R(x+1,y+1,w,h,'rgba(0,0,0,.35)');g.R(x,y,w,h,'#10143a');g.R(x+1,y+1,w-2,h-2,'#2a3fa0');g.R(x+2,y+2,w-4,h-4,'#4a63e0');for(let j=0;j<h-5;j++)for(let i=0;i<w-5;i++)if((i+j)%3===0)g.P(x+3+i,y+3+j,'#8aa0ff');g.R(x+2,y+2,w-4,1,'#8aa0ff')};
  const face=(g,x,y,w,h,r,t,col)=>{g.R(x+1,y+1,w,h,'rgba(0,0,0,.35)');g.R(x,y,w,h,'#d8d4c0');g.R(x+1,y,w-2,h-1,'#fbf8ee');g.R(x,y,w,1,'#fff');txt(g,r,x+2,y+2,col);if(h>=14&&w<14)suitS(g,t,x+((w-5)>>1),y+9,col)};
  if(k==='def'){const W=60,H=39,{P,R,L,E,S,D,out}=mk2(W,H);
    const sky=['#04051a','#070824','#0b0c30','#10113a','#171447','#221a52','#33205a','#4a2a62'];
    for(let y=0;y<31;y++)R(0,y,W,1,sky[Math.min(7,Math.floor(y/4))]);
    D(0,25,W,6,'#5a3068',0);
    [[3,2],[9,7],[15,1],[21,5],[27,2],[33,8],[38,3],[6,13],[30,14],[19,10],[52,12],[56,3],[46,6],[12,20],[26,19]].forEach(([x,y],i)=>{P(x,y,i%3?'#8f96c8':'#ffffff');if(i%5===0){P(x-1,y,'#5a60a0');P(x+1,y,'#5a60a0');P(x,y-1,'#5a60a0');P(x,y+1,'#5a60a0')}});
    /* lune */
    E(53,6,4,4,'#fff3c8');E(55,5,3.6,3.6,sky[1]);P(52,8,'#d8c890');P(50,6,'#e8dca8');
    /* silhouette lointaine */
    for(let x=0;x<W;x++){const h=3+Math.round(2*Math.sin(x*.45)+1.4*Math.sin(x*1.3));R(x,30-h,1,h+1,'#1c1840')}
    /* sol */
    R(0,31,W,8,'#16122c');R(0,31,W,1,'#4a3f80');R(0,32,W,1,'#2c2450');for(let x=0;x<W;x+=6)R(x,35,3,1,'#221c40');for(let x=3;x<W;x+=8)R(x,37,4,1,'#1c1636');
    /* immeubles */
    const bld=(x,w,h,hi,ba,dk,ant)=>{R(x,31-h,w,h,ba);R(x,31-h,w,1,hi);R(x,31-h,1,h,hi);R(x+w-1,31-h,1,h,dk);R(x,30,w,1,dk);
      for(let y=31-h+2;y<29;y+=3)for(let xx=x+1;xx<x+w-1;xx+=2)P(xx,y,((xx*7+y*3)%5)?'#ffe066':'#1a4a70');
      if(ant){R(x+Math.floor(w/2),31-h-4,1,4,'#8f96c8');P(x+Math.floor(w/2),31-h-5,'#ff5a46')}};
    bld(1,7,11,'#8fe1ff','#3a9ad0','#1f5f90',0);bld(9,5,16,'#8fe1ff','#4aa8d8','#2a6a98',1);bld(15,6,9,'#a8eaff','#3a8cc0','#1f5f90',0);
    bld(43,6,10,'#a8eaff','#3a8cc0','#1f5f90',0);bld(50,6,18,'#8fe1ff','#4aa8d8','#2a6a98',1);bld(57,3,8,'#8fe1ff','#3a9ad0','#1f5f90',0);
    E(18,22,2.6,1.6,'#a8eaff');R(15,22,6,1,'#3a8cc0');
    /* canon */
    for(let y=18;y<32;y++)for(let x=19;x<42;x++){const u=(x-30)/11,v=(y-30)/12;const d=u*u+v*v;if(d<=1&&d>.55&&(x+y)%2===0)P(x,y,'#2a6aa0');else if(d<=1&&d>.55&&(x+y)%4===1)P(x,y,'#1a4a7a')}
    R(23,29,14,2,'#6a7298');R(22,30,16,1,'#8f96c8');R(22,31,16,1,'#4a5078');
    S(30,29,6,5,'#e8ecff','#9ba6d0','#4a5078','#3a4268');R(24,28,13,1,'#4a5078');
    L(32,25,37,19,'#c4cbe6',2);L(31,25,36,19,'#8f96c8');L(33,26,38,20,'#4a5078');R(36,17,3,3,'#e8ecff');P(37,16,'#5ad1ff');
    P(28,26,'#fff');E(30,26,1,1,'#5ad1ff');
    /* missile intercepteur + traînée */
    for(let i=0;i<=14;i++){const x=37+i*.5,y=18-i*.85;P(x,y,i<5?'#cfeeff':'#5ad1ff');if(i%2===0)P(x+1,y+1,'#2a7fb0')}
    D(35,18,3,9,'#2a7fb0',1);
    /* explosion */
    const ex=47,ey=7;D(ex-10,ey-10,21,21,'#6a2a40',0);E(ex,ey,7.5,7.5,'#7a2a30');
    for(let a=0;a<12;a++){const th=a*Math.PI/6,l=a%2?10:12;L(ex+Math.cos(th)*7,ey+Math.sin(th)*7,ex+Math.cos(th)*l,ey+Math.sin(th)*l,a%2?'#ff9f3a':'#ffd86a')}
    S(ex,ey,6.5,6.5,'#ffd86a','#ff7a2a','#c0301a','#8a1c18');E(ex,ey,4.2,4.2,'#ffb347');E(ex-.5,ey-.5,3,3,'#ffe28a');E(ex-1,ey-1,1.6,1.6,'#fffbe0');
    [[ex-12,ey+2],[ex+11,ey+4],[ex-5,ey+11],[ex+5,ey-10]].forEach(([x,y])=>{P(x,y,'#fff3a8');P(x+1,y,'#ff9f3a')});
    /* missiles ennemis */
    const mis=(x0,y0,x1,y1)=>{const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0));for(let i=0;i<=n;i++){const x=x0+(x1-x0)*i/n,y=y0+(y1-y0)*i/n,f=i/n;if(f<.55){if(i%2===0)P(x,y,'#7a4a6a')}else{P(x,y,'#ff5a46');if(f>.8)P(x+1,y,'#ff9f3a')}}
      E(x1,y1,1.6,1.6,'#ff9f3a');P(x1,y1,'#fffbe0');P(x1+1,y1+1,'#ffe066')};
    mis(2,0,15,18);mis(24,0,29,15);mis(30,0,22,11);mis(58,18,50,15+0);
    /* éclats au sol */
    [[11,26],[47,23]].forEach(([x,y])=>{P(x,y,'#ffe066');P(x-1,y,'#ff9f3a');P(x+1,y,'#ff9f3a')});
    return pxSvg(out(),W,H,2)}
  if(k==='run'){const W=60,H=39,{P,R,L,E,S:SP,D,out}=mk2(W,H),S=RUNSK[state.runSkin||0]||RUNSK[0];
    const sky=['#0a0d2a','#0f1336','#151a44','#1c2254','#252c66','#2f3780','#3a4496'];
    for(let y=0;y<31;y++)R(0,y,W,1,sky[Math.min(6,Math.floor(y/4.5))]);
    [[3,2],[9,6],[15,1],[22,4],[29,2],[35,7],[41,3],[6,11],[26,9],[55,13],[47,1],[12,16]].forEach(([x,y],i)=>{P(x,y,i%3?'#8f96c8':'#fff');if(i%4===0){P(x-1,y,'#5a60a0');P(x+1,y,'#5a60a0');P(x,y-1,'#5a60a0');P(x,y+1,'#5a60a0')}});
    /* lune */
    D(43,0,16,16,'#3a4496',0);E(51,7,5.5,5.5,'#f4f1d6');E(52.5,6,4.4,4.4,'#fffbe8');E(49,9,1.2,1.2,'#d9d5b0');E(53,10,.9,.9,'#d9d5b0');E(50,5,.8,.8,'#d9d5b0');
    /* montagnes */
    const mt=(x0,w,h,c,cap,dk)=>{for(let i=0;i<w;i++){const f=1-Math.abs(i-w/2)/(w/2),hh=Math.round(h*f);for(let j=0;j<hh;j++){const y=30-j;const sn=cap&&j>hh-Math.ceil(h*.2)&&hh>h*.55;P(x0+i,y,sn?(i<w/2?'#e8ecff':'#aab4e8'):(i<w/2?c:dk))}}};
    mt(-6,30,17,'#232a66',1,'#1a2050');mt(18,26,14,'#2a3278',1,'#1e2558');mt(36,30,18,'#232a66',1,'#1a2050');
    mt(2,22,9,'#2f3a8a',0,'#232d6e');mt(26,22,8,'#2f3a8a',0,'#232d6e');mt(42,20,9,'#2f3a8a',0,'#232d6e');
    /* sol */
    R(0,31,W,8,'#3a4392');R(0,31,W,1,'#b8c4ff');R(0,32,W,1,'#7a86e8');R(0,33,W,1,'#5560c8');
    for(let y=34;y<39;y++)for(let x=(y%2)*4;x<W;x+=8)R(x,y,7,1,'#2e377c');for(let x=0;x<W;x+=8){R(x+(x%16?3:0),34,1,5,'#252d6a')}
    [[4,31],[17,31],[33,31],[53,31]].forEach(([x,y])=>{P(x,y-1,'#58d6a0');P(x+1,y-2,'#8ff0b5');P(x+2,y-1,'#3fa874')});
    /* lignes de vitesse */
    [[0,12,6],[2,17,5],[0,22,7],[3,26,4]].forEach(([x,y,w])=>{R(x,y,w,1,'#6a76d8');P(x+w,y,'#9aa6f0')});
    /* poussière */
    [[9,29,2.4],[6,30,1.8],[11,30,1.5],[3,30,1.2]].forEach(([x,y,r])=>{E(x,y,r*1.4,r,'#aab4e8');E(x-.4,y-.4,r*.8,r*.6,'#e8ecff')});
    /* personnage */
    const cx=22;
    /* queue / accessoires arrière */
    if(S.acc==='dino'){L(cx-5,24,cx-10,27,S.b,2);L(cx-10,27,cx-13,26,S.s,2);for(let i=0;i<3;i++)P(cx-5-i*2,23+i,S.s)}
    if(S.acc==='cat'){L(cx-5,25,cx-9,22,S.b,2);L(cx-9,22,cx-11,18,S.b,2);P(cx-11,17,S.s);P(cx-11,16,'#fff')}
    if(S.acc==='bunny'){E(cx-6,25,2.2,2.2,'#fff');P(cx-7,24,'#fff')}
    if(S.acc==='band'){L(cx-2,13,cx-9,12,'#ff5a6e');L(cx-2,14,cx-10,15,'#ff5a6e');L(cx-9,12,cx-11,11,'#c93a50')}
    /* jambes */
    L(cx-2,28,cx-7,29,S.s,2);L(cx-7,29,cx-9,27,S.s,2);R(cx-11,26,3,2,'#2a2f55');R(cx-11,26,3,1,'#5a6090');
    L(cx+2,28,cx+6,30,S.b,2);R(cx+5,30,4,2,'#2a2f55');R(cx+5,30,4,1,'#5a6090');P(cx+8,31,'#1a1f40');
    /* bras arrière */
    L(cx-3,22,cx-8,24,S.s,2);E(cx-8,24,1.4,1.4,S.s);
    /* torse */
    SP(cx,24,5.5,5,S.l,S.b,S.s,S.s);R(cx-1,26,3,1,S.s);P(cx-2,22,mixc(S.l,.5));
    /* tête */
    SP(cx+1,16,7,6,S.h,S.b,S.s,S.s);
    /* visière */
    R(cx+1,14,7,5,S.v);R(cx+2,13,5,1,S.v);R(cx+1,14,7,1,mixc(S.v,.25));R(cx+5,15,3,3,S.e);P(cx+5,15,'#fff');R(cx+7,18,1,1,S.s);
    P(cx+2,15,mixc(S.v,.4));P(cx+3,14,mixc(S.v,.3));
    /* accessoires avant */
    if(S.acc==='ant'){R(cx+1,8,1,4,'#e8ecff');E(cx+1,7,1.6,1.6,'#ff5a6e');P(cx,6,'#ffc2cb');R(cx-5,15,2,3,S.s);R(cx+8,15,1,3,S.s)}
    else if(S.acc==='band'){R(cx-5,13,12,2,'#ff5a6e');R(cx-5,13,12,1,'#ff9aa8');P(cx+3,14,'#ffe066')}
    else if(S.acc==='helm'){for(let a=0;a<30;a++){const t=a/30*6.283;P(cx+1+Math.cos(t)*8.3,16+Math.sin(t)*7.3,'#cfd8ff')}P(cx-4,11,'#fff');P(cx-3,10,'#fff');R(cx-6,22,3,2,'#e8ecff')}
    else if(S.acc==='dino'){[[cx-3,9],[cx,8],[cx+3,9]].forEach(([x,y])=>{L(x-1,y+2,x,y,S.s,2);P(x,y-1,mixc(S.s,.4))});R(cx+6,19,3,1,S.s);P(cx+7,20,'#fff');P(cx+9,19,'#fff')}
    else if(S.acc==='bunny'){E(cx-2,7,1.7,4.2,S.h);E(cx+4,7,1.7,4.2,S.h);E(cx-2,7,.8,3,'#ff8fb8');E(cx+4,7,.8,3,'#ff8fb8');P(cx+8,19,'#ff8fb8')}
    else{L(cx-4,12,cx-5,8,S.b,2);L(cx+6,12,cx+7,8,S.b,2);P(cx-5,8,S.s);P(cx+7,8,S.s);P(cx-4,10,'#ff9fb0');P(cx+6,10,'#ff9fb0');P(cx+8,19,'#ff9fb0');L(cx+9,17,cx+12,16,'#fff');L(cx+9,19,cx+12,20,'#fff')}
    /* bras avant */
    L(cx+4,22,cx+9,24,S.b,2);E(cx+9,24,1.6,1.6,S.l);
    /* caisse */
    R(37,21,11,10,'#8a5a34');R(37,21,11,1,'#d8a470');R(37,21,1,10,'#b07a4a');R(47,21,1,10,'#5e3a1e');R(37,30,11,1,'#5e3a1e');R(38,25,9,1,'#5e3a1e');R(38,27,9,1,'#6a4424');
    for(let i=0;i<8;i++){P(38+i,22+i*1.1,'#5e3a1e');P(46-i,22+i*1.1,'#5e3a1e')}
    [[38,22],[46,22],[38,29],[46,29]].forEach(([x,y])=>{P(x,y,'#c4cbe6');P(x,y,'#8f96c8')});
    /* piques */
    [[51,0],[55,0]].forEach(([x])=>{L(x-2,30,x,23,'#c4cbe6',2);L(x+2,30,x,23,'#8f96c8',2);for(let y=24;y<31;y++){P(x-Math.round((y-23)*.28),y,'#e8ecff')}P(x,22,'#fff')});
    R(49,30,10,1,'#6a7298');
    /* pièces */
    [[33,10],[39,7],[45,10]].forEach(([x,y])=>{E(x,y,3,3,'#a07a10');SP(x,y,2.6,2.6,'#fff3a8','#ffd23f','#c08a10','#a07a10');L(x,y-1,x,y+1,'#a07a10');P(x-1,y-1,'#fff')});
    [[36,5],[42,13],[30,14]].forEach(([x,y])=>{P(x,y,'#fff');P(x-1,y,'#fff3a8');P(x+1,y,'#fff3a8');P(x,y-1,'#fff3a8');P(x,y+1,'#fff3a8')});
    return pxSvg(out(),W,H,2)}
  if(k==='hang'){const W=60,H=39,{P,R,L,E,S,D,out}=mk2(W,H);
    const sky=['#0a0d2a','#10143a','#171c4a','#1f2658','#283068'];
    for(let y=0;y<H;y++)R(0,y,W,1,sky[Math.min(4,Math.floor(y/8))]);
    [[3,2],[12,5],[20,1],[29,3],[38,1],[46,5],[54,2],[57,10],[34,9],[8,11],[50,18]].forEach(([x,y],i)=>{P(x,y,i%3?'#8f96c8':'#fff');if(i%4===0){P(x-1,y,'#5a60a0');P(x+1,y,'#5a60a0');P(x,y-1,'#5a60a0');P(x,y+1,'#5a60a0')}});
    /* sol */
    for(let x=0;x<W;x++){const h=33+Math.round(.8*Math.sin(x*.3));R(x,h,1,H-h,'#1d3a2a');P(x,h,'#58d6a0');P(x,h+1,'#3fa874')}
    for(let x=0;x<W;x+=5)P(x+1,36+(x%2),'#16301f');
    /* échafaud */
    const WD='#b07a4a',WL='#e0a870',WS='#7a5030',WK='#4a2e18';
    R(1,31,22,3,'#8a8f9a');R(1,31,22,1,'#c4cbe6');R(1,33,22,1,'#4a557f');
    R(4,5,4,27,WD);R(4,5,1,27,WL);R(7,5,1,27,WS);for(let y=8;y<31;y+=5)P(5+(y%2),y,WK);R(5,9,2,1,WS);R(6,17,1,3,WK);
    R(4,4,22,4,WD);R(4,4,22,1,WL);R(4,7,22,1,WS);R(25,4,1,4,WS);for(let x=9;x<25;x+=6)P(x,5+(x%2),WK);
    for(let i=0;i<9;i++){R(8+i,8+i,2,1,WD);P(8+i,8+i,WL);P(9+i,9+i,WS)}
    P(5,6,'#c4cbe6');P(5,28,'#c4cbe6');P(23,5,'#c4cbe6');P(4,6,'#3a3f56');
    /* lanterne */
    D(23,5,8,8,'#ffb347',0);R(27,8,1,2,'#8f96c8');R(26,10,3,3,'#ffe066');R(26,10,3,1,'#fff8c8');R(25,10,1,3,'#7a5030');R(29,10,1,3,'#7a5030');R(25,13,5,1,'#7a5030');P(27,11,'#fff');
    /* corde */
    for(let y=8;y<=13;y++){P(20,y,y%2?'#e8d9a8':'#b8a070');P(21,y,y%2?'#b8a070':'#e8d9a8')}
    for(let x=0;x<=14;x++)if(x>10)P(x+10,8,'#e8d9a8');
    P(19,13,'#b8a070');P(22,13,'#b8a070');R(19,14,4,1,'#e8d9a8');
    /* personnage */
    const SX=20;
    R(SX-2,25,2,5,'#7a5ad6');R(SX,25,2,5,'#6a4ac0');R(SX-3,30,3,2,'#2a2f55');R(SX,30,3,2,'#2a2f55');
    S(SX,21,3.6,4.2,'#9ad4ff','#4aa8f0','#2a6ab8','#2a6ab8');R(SX-1,19,3,1,'#bfe4ff');
    L(SX-3,19,SX-6,23,'#4aa8f0',2);L(SX+3,19,SX+6,23,'#2a6ab8',2);E(SX-6,24,1.8,1.8,'#ffd23f');E(SX+6,24,1.8,1.8,'#e0a21a');
    S(SX,17,4.8,4.8,'#fff3a8','#ffd23f','#c08a10','#8a5d08');
    P(SX-2,16,'#0b0d22');P(SX+2,16,'#0b0d22');P(SX-2,15,'#fff');P(SX+2,15,'#fff');R(SX-1,19,3,1,'#0b0d22');P(SX-2,20,'#0b0d22');P(SX+2,20,'#0b0d22');P(SX+4,17,'#7ac8ff');P(SX+4,18,'#7ac8ff');P(SX-3,14,'#fffbd0');
    /* mot à deviner */
    const FONT={A:['010','101','111','101','101'],E:['111','100','110','100','111'],N:['101','111','111','111','101']};
    for(let i=0;i<3;i++)D(28+i*10-1,13,12,13,'#2a6a4a',0);
    const tile=(x,ch,state)=>{const y=14;R(x,y+11,10,1,'#0a0c20');R(x,y,10,11,state===0?'#222a6a':'#1b2158');R(x,y,10,1,'#6a74d6');R(x,y,1,11,'#4a54b0');R(x+9,y,1,11,'#10143a');R(x,y+10,10,1,'#10143a');
      if(ch){FONT[ch].forEach((r,j)=>{for(let i=0;i<3;i++)if(r[i]==='1'){R(x+2+i*2,y+3+j*1.0,2,1,'#7dffb0');P(x+2+i*2,y+3+j,'#c8ffe0')}})}else{R(x+2,y+8,6,1,'#6a74d6')}};
    tile(28,'A',1);tile(38,null,0);tile(48,'E',1);
    /* lettres ratées */
    [[31,29],[39,29],[47,29]].forEach(([x,y])=>{for(let i=0;i<5;i++){P(x+i,y+i,'#ff5a6e');P(x+4-i,y+i,'#ff5a6e')}P(x+2,y+2,'#ffc2cb')});
    P(31,34,'#fff');
    return pxSvg(out(),W,H,2)}
  if(k==='shoot'){const W=60,H=39,{P,R,L,E,S,D,out}=mk2(W,H);
    /* mur du fond */
    for(let y=0;y<H;y++)R(0,y,W,1,y<12?'#1a0f2e':y<28?'#241540':'#2e1a4e');
    for(let x=0;x<W;x+=6){R(x,10,1,20,'#1a0f2e');R(x+1,10,1,20,'#2c1a4c')}
    /* auvent */
    for(let x=0;x<W;x+=6){const a=(x/6)%2;R(x,0,6,8,a?'#f4f1ff':'#e0354a');R(x,0,1,8,a?'#c8c4e8':'#a82038');R(x+5,0,1,8,a?'#c8c4e8':'#ff7a8a');R(x,0,6,2,a?'#ffffff':'#ff5a6e');
      E(x+3,8,3,2.4,a?'#f4f1ff':'#e0354a');E(x+3,8.5,2.2,1.6,a?'#c8c4e8':'#a82038')}
    R(0,0,W,1,'#ffd23f');R(0,7,W,1,'#d9a82f');
    /* ampoules */
    for(let x=2;x<W;x+=6){const c=['#fff3a8','#ffc2cb','#cfeeff'][(x/6)%3|0];D(x-2,10,5,5,c,0);E(x,12,1.7,1.7,c);P(x,11,'#fff');P(x,10,'#4a3a6a')}
    /* étagères */
    R(0,22,W,2,'#6a3a1a');R(0,22,W,1,'#b07a4a');R(0,27,W,1,'#4a2a14');
    /* cibles */
    const bull=(cx,cy,r,a,b)=>{R(cx,cy+r,1,22-cy-r,'#6a6f9a');R(cx-2,21,5,1,'#6a6f9a');E(cx+.5,cy+.5,r+1,r+1,'#0b0d22');E(cx+.5,cy+.5,r,r,'#fff');E(cx+.5,cy+.5,r*.78,r*.78,a);E(cx+.5,cy+.5,r*.56,r*.56,'#fff');E(cx+.5,cy+.5,r*.34,r*.34,b);E(cx+.5,cy+.5,r*.14,r*.14,'#fff');};
    bull(11,15,6,'#e0354a','#e0354a');bull(49,15,5,'#4aa8f0','#2a6ab8');
    /* étoile dorée */
    const star=(cx,cy,r)=>{const V=[];for(let k3=0;k3<10;k3++){const a=-Math.PI/2+k3*Math.PI/5,rr=k3%2?r*.48:r;V.push([Math.cos(a)*rr,Math.sin(a)*rr])}
      const inside=(x,y)=>{let c3=false;for(let a=0,b=9;a<10;b=a++){const [xa,ya]=V[a],[xb,yb]=V[b];if((ya>y)!==(yb>y)&&x<(xb-xa)*(y-ya)/(yb-ya)+xa)c3=!c3}return c3};
      for(let y=-r-1;y<=r+1;y++)for(let x=-r-1;x<=r+1;x++)if(inside(x,y)){const sh=(x+y)/(r*1.2);P(cx+x,cy+y,sh<-.35?'#fff3a8':sh>.35?'#c08a10':'#ffd23f')}
      for(let y=-r-2;y<=r+2;y++)for(let x=-r-2;x<=r+2;x++)if(!inside(x,y)&&(inside(x+1,y)||inside(x-1,y)||inside(x,y+1)||inside(x,y-1)))P(cx+x,cy+y,'#7a5008')};
    R(30,19,1,3,'#6a6f9a');star(30,14,6);P(29,13,'#fff');P(30,14,'#e0a21a');
    /* canards */
    const duck=(x,y,d)=>{E(x,y,3,2.2,'#ffd23f');E(x-d*1,y-.5,2,1.2,'#fff3a8');E(x+d*3,y-2.2,1.8,1.8,'#ffd23f');P(x+d*4,y-2,'#ff9f3a');P(x+d*4+d,y-2,'#ff7a1a');P(x+d*3,y-3,'#0b0d22');L(x-d*3,y-1,x-d*4,y-3,'#ffd23f');R(x-1,y+2,1,2,'#ff9f3a');R(x+1,y+2,1,2,'#ff9f3a')};
    duck(20,25,1);duck(40,25,-1);
    /* impacts + réticule */
    P(27,12,'#0b0d22');P(28,12,'#0b0d22');P(27,13,'#0b0d22');P(33,17,'#0b0d22');P(9,17,'#0b0d22');P(10,18,'#0b0d22');P(8,16,'#0b0d22');
    for(let a=0;a<24;a++){const t=a/24*6.283;P(30+Math.cos(t)*10.5,14+Math.sin(t)*10.5,'#ffe066')}
    R(16,14,6,1,'#ffe066');R(39,14,6,1,'#ffe066');R(30,0+3,1,0,'#ffe066');R(30,22,1,0,'#ffe066');P(30,14,'#ff3a50');P(29,14,'#ffe066');P(31,14,'#ffe066');
    /* comptoir */
    R(0,29,W,3,'#d9a06a');R(0,29,W,1,'#ffd9a8');R(0,31,W,1,'#8a5a34');R(0,32,W,7,'#7a4a24');R(0,32,W,1,'#5a3414');
    for(let x=0;x<W;x+=10){R(x,33,1,6,'#5a3414');R(x+1,33,1,6,'#9a6a3c')}
    [[5,35],[25,35],[45,35]].forEach(([x,y])=>{E(x,y,2.2,2.2,'#ffd23f');P(x-1,y-1,'#fff3a8');P(x+1,y+1,'#c08a10')});
    /* balles + fusil */
    [3,6,9].forEach(x=>{R(x,26,2,3,'#ffd23f');R(x,26,2,1,'#fff3a8');R(x,28,2,1,'#c08a10');P(x,25,'#ff9f3a')});
    R(34,27,24,2,'#4a557f');R(34,27,24,1,'#8f96c8');R(50,24,7,3,'#3a4268');R(50,24,7,1,'#6a74a8');R(51,22,5,2,'#2a3050');P(52,22,'#5ad1ff');
    L(30,28,40,28,'#8a5a34',2);R(24,27,12,3,'#8a5a34');R(24,27,12,1,'#c08a52');R(24,29,12,1,'#5a3414');
    return pxSvg(out(),W,H,2)}
  if(k==='sok'){const W=60,H=39,{P,R,L,E,S,D,out,K,PG}=mk2(W,H),SK=state.sokSkin||0;
    /* mur de briques */
    for(let y=0;y<12;y++)for(let x=0;x<W;x++){const row=Math.floor(y/4),off=row%2?4:0,bx=(x+off)%8,by=y%4;P(x,y,by===3||bx===7?'#3a1a24':by===0?'#a8504a':'#8a3a3c')}
    R(0,11,W,1,'#1a0c14');for(let x=0;x<W;x+=8)P(x+2,2,'#c06a5a');
    /* sol dallé */
    for(let y=12;y<H;y++)for(let x=0;x<W;x++){const tx=Math.floor(x/6),ty=Math.floor((y-12)/6),dk=(tx+ty)%2;const edge=(x%6===0)||((y-12)%6===0);P(x,y,edge?(dk?'#4a52a8':'#3a4392'):dk?'#2c3470':'#343c82')}
    R(0,12,W,1,'#0e1030');R(0,13,W,1,'#1a1f4d');
    /* cible au sol */
    const tgt=(cx,cy)=>{PG([[cx,cy-5],[cx+5,cy],[cx,cy+5],[cx-5,cy]],()=>'#4a3a10');PG([[cx,cy-4],[cx+4,cy],[cx,cy+4],[cx-4,cy]],()=>'#ffd23f');PG([[cx,cy-2],[cx+2,cy],[cx,cy+2],[cx-2,cy]],()=>'#4a3a10');P(cx,cy,'#fff3a8')};
    tgt(49,31);D(42,24,15,15,'#6a5a20',1);tgt(49,31);
    /* caisse */
    const crate=(x,y,s,on)=>{const A=on?'#58d68d':'#b07a4a',B=on?'#b8ffd8':'#e8b684',C=on?'#2f9a5e':'#7a5030',Dk=on?'#1c6a40':'#4e3018';
      R(x,y,s,s,A);for(let j=3;j<s;j+=4)R(x,y+j,s,1,C);for(let j=0;j<s;j+=4)R(x,y+j,s,1,B);
      R(x,y,s,1,B);R(x,y,1,s,B);R(x+s-1,y,1,s,Dk);R(x,y+s-1,s,1,Dk);
      for(let i=1;i<s-1;i++){P(x+i,y+i,Dk);P(x+s-1-i,y+i,Dk)}
      R(x,y,3,3,on?'#e8ecff':'#c4cbe6');R(x+s-3,y,3,3,on?'#e8ecff':'#c4cbe6');R(x,y+s-3,3,3,on?'#e8ecff':'#c4cbe6');R(x+s-3,y+s-3,3,3,on?'#e8ecff':'#c4cbe6');P(x+1,y+1,'#4a557f');P(x+s-2,y+1,'#4a557f');P(x+1,y+s-2,'#4a557f');P(x+s-2,y+s-2,'#4a557f')};
    R(24,36,14,2,'#0a0c20');R(26,35,12,1,'#10143a');
    crate(26,23,13,0);
    D(34,6,22,3,'#58d68d',0);crate(40,13,12,1);K(46,10,'#e8ffe8');K(54,17,'#fff3a8');
    /* flèches de poussée */
    [[40,27],[43,27]].forEach(([x,y])=>{L(x,y-2,x+2,y,'#ffd23f');L(x+2,y,x,y+2,'#ffd23f')});
    /* ombre perso */
    E(14,36,7,1.6,'#0a0c20');
    /* personnage 16px haut */
    const cx=14;
    if(SK===0){/* ouvrier */
      R(cx-3,31,3,5,'#2a62b8');R(cx+1,31,3,5,'#1f4a90');R(cx-4,35,4,2,'#3a2a1a');R(cx+1,35,4,2,'#3a2a1a');
      S(cx,27,5,4,'#7ab8ff','#3a82d8','#2a62b8','#1f4a90');R(cx-3,26,7,1,'#ffd23f');R(cx-3,26,1,5,'#ffd23f');R(cx+3,26,1,5,'#ffd23f');
      L(cx+4,25,cx+10,27,'#ffd0a8',2);E(cx+11,27,1.6,1.6,'#ffd0a8');L(cx-4,25,cx-7,28,'#ffd0a8',2);
      S(cx,20,4.4,4.2,'#ffe0c8','#ffc9a0','#d9965a','#b87a40');P(cx+1,20,'#0b0d22');P(cx+3,20,'#0b0d22');R(cx,22,3,1,'#8a4a2a');
      PG([[cx-5,19],[cx-4,15],[cx,13],[cx+4,15],[cx+5,19]],(x,y)=>y<15?'#ffd23f':'#e0a21a');R(cx-6,18,13,2,'#ff9f1a');R(cx-6,18,13,1,'#ffd23f');R(cx-1,12,3,2,'#ff9f1a');P(cx-1,15,'#fff3a8');P(cx,14,'#fff3a8')}
    else if(SK===1){/* princesse */
      R(cx-3,34,3,3,'#ffd0a8');R(cx+1,34,3,3,'#ffd0a8');R(cx-4,36,4,1,'#ff5aa0');R(cx+1,36,4,1,'#ff5aa0');
      PG([[cx-2,25],[cx+3,25],[cx+8,35],[cx-7,35]],(x,y)=>y<29?'#ff9ac8':y<33?'#ff7ab8':'#e0508f');R(cx-7,35,16,1,'#ffd0e8');for(let x=cx-6;x<cx+8;x+=3)P(x,34,'#fff');
      R(cx-2,24,5,2,'#ffe0f0');L(cx+3,24,cx+9,26,'#ffd0a8',2);E(cx+10,26,1.6,1.6,'#ffd0a8');L(cx-3,24,cx-6,27,'#ffd0a8',2);
      S(cx,19,4.6,4.4,'#ffe8d8','#ffd0a8','#d9965a','#b87a40');P(cx+1,19,'#0b0d22');P(cx+3,19,'#0b0d22');P(cx+1,18,'#fff');P(cx+2,21,'#ff5a7a');P(cx+3,21,'#ff5a7a');
      PG([[cx-5,20],[cx-5,13],[cx,10],[cx+5,13],[cx+5,20],[cx+4,22],[cx-4,22]],(x,y)=>y<17&&Math.abs(x-cx)<5?'#ffc45a':'#e8a030');S(cx,19,4.6,4.4,'#ffe8d8','#ffd0a8','#d9965a','#b87a40');P(cx+1,19,'#0b0d22');P(cx+3,19,'#0b0d22');P(cx+1,18,'#fff');P(cx+2,21,'#ff5a7a');P(cx+3,21,'#ff5a7a');
      R(cx-3,14,2,3,'#ffc45a');R(cx+2,14,2,3,'#ffc45a');R(cx-4,15,9,2,'#ffc45a');
      L(cx-4,14,cx-4,11,'#ffd23f');L(cx,13,cx,10,'#ffd23f');L(cx+4,14,cx+4,11,'#ffd23f');P(cx-4,10,'#ff5a6e');P(cx,9,'#5ad1ff');P(cx+4,10,'#ff5a6e');R(cx-5,16,11,1,'#ffe066')}
    else{/* fantôme */
      PG([[cx-6,36],[cx-6,23],[cx-4,18],[cx+0,16],[cx+5,18],[cx+7,23],[cx+7,36],[cx+5,34],[cx+3,36],[cx+1,34],[cx-1,36],[cx-3,34],[cx-5,36]],(x,y)=>x<cx-2?'#ffffff':x>cx+3?'#b8c0f0':'#e8ecff');
      S(cx,24,6,7,'#fff','#e8ecff','#b8c0f0');R(cx-6,23,2,12,'#fff');
      E(cx-2,22,1.8,2.4,'#0b0d22');E(cx+3,22,1.8,2.4,'#0b0d22');P(cx-3,21,'#fff');P(cx+2,21,'#fff');E(cx,27,1.4,1.8,'#0b0d22');P(cx-5,25,'#ffc2cb');P(cx+6,25,'#ffc2cb');
      L(cx+6,26,cx+10,27,'#e8ecff',2);L(cx-6,26,cx-9,28,'#d8def8',2);D(cx+7,18,6,5,'#8a9cff',0);K(cx+10,17,'#cfd8ff')}
    /* éclats */
    K(55,6,'#fff3a8');K(4,16,'#8a9cff');
    return pxSvg(out(),W,H,2)}
  if(k==='bomb'){const W=60,H=39,{P,R,L,E,S,D,out,K,PG}=mk2(W,H);
    /* sol */
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){const tx=Math.floor(x/6),ty=Math.floor(y/6),dk=(tx+ty)%2;const e=(x%6===0)||(y%6===0);P(x,y,e?(dk?'#2a3a5a':'#223250'):dk?'#1a2742':'#1e2c4a')}
    /* piliers indestructibles */
    const pil=(x,y)=>{R(x,y,6,6,'#8a93b0');R(x,y,6,1,'#cfd8f0');R(x,y,1,6,'#b8c2e0');R(x+5,y,1,6,'#4a5478');R(x,y+5,6,1,'#4a5478');R(x+2,y+2,2,2,'#5a6488');P(x+1,y+1,'#4a5478');P(x+4,y+1,'#4a5478');P(x+1,y+4,'#4a5478');P(x+4,y+4,'#4a5478')};
    pil(0,0);pil(12,0);pil(0,12);pil(54,0);pil(54,12);pil(12,24);pil(0,24);pil(54,24);pil(42,0);pil(42,30);pil(0,33);pil(12,33);
    /* caisses cassables */
    const cr=(x,y)=>{R(x,y,6,6,'#c9803a');R(x,y,6,1,'#f0b070');R(x,y,1,6,'#e0a060');R(x+5,y,1,6,'#7a4a1e');R(x,y+5,6,1,'#7a4a1e');R(x+1,y+2,4,1,'#9a5a28');P(x+2,y+3,'#7a4a1e');P(x+3,y+3,'#7a4a1e')};
    cr(18,0);cr(24,0);cr(36,6);cr(48,6);cr(6,18);cr(18,12);cr(48,18);
    /* explosion en croix autour de la bombe (30,24) */
    const bx=30,by=24;
    for(let x=bx-24;x<=bx+24;x++){if(x<0||x>=W)continue;const d=Math.abs(x-bx);if(d<=24){const t=d/24;R(x,by-2,1,5,t<.35?'#fff3a8':t<.7?'#ffb347':'#ff5a2a');R(x,by-3,1,1,'#c0301a');R(x,by+3,1,1,'#c0301a');if(t<.3)R(x,by-1,1,3,'#fffbe8')}}
    for(let y=by-18;y<=by+14;y++){if(y<0||y>=H)continue;const d=Math.abs(y-by);const t=d/18;R(bx-2,y,5,1,t<.35?'#fff3a8':t<.7?'#ffb347':'#ff5a2a');P(bx-3,y,'#c0301a');P(bx+3,y,'#c0301a');if(t<.3)R(bx-1,y,3,1,'#fffbe8')}
    E(bx,by,6.5,6.5,'#ff5a2a');E(bx,by,5,5,'#ffb347');E(bx,by,3.4,3.4,'#fff3a8');E(bx,by,1.8,1.8,'#fff');
    for(let a=0;a<10;a++){const t=a*Math.PI/5;L(bx+Math.cos(t)*7,by+Math.sin(t)*7,bx+Math.cos(t)*10,by+Math.sin(t)*10,a%2?'#ffe066':'#ff9f3a')}
    /* débris */
    [[10,20],[16,14],[50,28],[44,12],[22,32],[38,34],[8,8]].forEach(([x,y],i)=>{R(x,y,2,2,i%2?'#c9803a':'#7a4a1e');P(x,y,'#f0b070')});
    /* dynamite (3 bâtons) en bas à gauche */
    const st=(x,y,c1,c2,c3)=>{R(x,y,5,15,c3);R(x+1,y,3,15,c1);R(x+1,y,1,15,c2);R(x,y,5,1,'#5a2a1a');R(x+1,y,3,1,'#2a120a');R(x,y+14,5,1,'#5a1018');R(x+1,y+4,3,1,'#f4e6c0');R(x+1,y+8,3,1,'#f4e6c0');R(x+2,y+5,1,3,'#f4e6c0')};
    st(4,22,'#e04c3c','#ff9484','#8f1f2a');st(9,21,'#d8423a','#ff8272','#8f1f2a');st(14,22,'#e04c3c','#ff9484','#8f1f2a');
    R(3,26,17,2,'#e8d9a8');R(3,26,17,1,'#fff3c8');R(3,27,17,1,'#b8a070');
    L(11,21,13,17,'#8a6a3a',2);L(13,17,17,15,'#8a6a3a',2);E(18,14,2.4,2.4,'#ffe066');E(18,14,1.4,1.4,'#fff');for(let a=0;a<8;a++){const t=a*Math.PI/4;P(18+Math.cos(t)*4,14+Math.sin(t)*4,a%2?'#ff9f3a':'#ffe066')}
    /* ennemi */
    S(50,31,4.2,3.8,'#e9c6ff','#b56bff','#6a2fb0','#4a1f80');P(48,30,'#fff');P(52,30,'#fff');P(48,31,'#0b0d22');P(52,31,'#0b0d22');R(49,33,3,1,'#0b0d22');L(46,35,45,37,'#6a2fb0');L(54,35,55,37,'#6a2fb0');
    K(56,22,'#fff3a8');K(2,14,'#ffe066');
    return pxSvg(out(),W,H,2)}
  if(k==='cross'){const W=60,H=39,{P,R,L,E,S,D,out,K,PG}=mk2(W,H),k2=CSKINS[state.crossSkin||0]||CSKINS[0];
    /* herbe haut */
    for(let y=0;y<9;y++)R(0,y,W,1,y%2?'#3fa874':'#46b57c');for(let x=0;x<W;x+=4)P(x+(x%8?1:0),(x*3)%9,'#2f8a5e');
    /* route */
    for(let y=9;y<24;y++)R(0,y,W,1,'#2c315e');R(0,9,W,1,'#8f96c8');R(0,23,W,1,'#8f96c8');R(0,10,W,1,'#3a4090');
    for(let x=0;x<W;x+=8){R(x,16,5,1,'#e8ecff');R(x,15,5,1,'#8f96c8')}
    /* rivière bas */
    for(let y=24;y<H;y++){const w=y%4<2;R(0,y,W,1,w?'#2a8ad0':'#2a9ae0')}for(let x=0;x<W;x+=7)R(x+((x/7)%2)*3,26+((x/7)%3)*4,4,1,'#8fd8ff');R(0,24,W,1,'#cfeeff');
    /* arbres */
    const tree=(x,y)=>{R(x+2,y+5,2,3,'#7a4a24');S(x+3,y+3,4,4.4,'#7be8a8','#3fa874','#1f6a44','#1a5a3a');P(x+1,y+1,'#cfffe0')};
    tree(3,0);tree(14,1);tree(24,0);
    R(33,4,2,2,'#ffd23f');P(33,4,'#fff3a8');
    /* voiture */
    R(5,11,19,6,'#d8304a');R(5,11,19,1,'#ff7a8a');R(5,16,19,1,'#8a1c30');R(9,9,9,3,'#b02038');R(10,10,3,2,'#9fd8ff');R(14,10,3,2,'#9fd8ff');R(10,10,1,1,'#fff');E(9,18,2.4,2.4,'#0b0d22');E(9,18,1.2,1.2,'#8f96c8');E(20,18,2.4,2.4,'#0b0d22');E(20,18,1.2,1.2,'#8f96c8');R(23,12,1,2,'#ffe066');R(5,12,1,2,'#ff9f3a');R(12,13,5,1,'#8a1c30');
    /* camion */
    R(30,17,16,6,'#e8ecff');R(30,17,16,1,'#fff');R(30,22,16,1,'#9aa6e8');R(46,17,9,6,'#4aa8f0');R(46,17,9,1,'#9ad4ff');R(48,18,5,3,'#cfeeff');R(48,18,1,1,'#fff');R(30,19,16,1,'#e0354a');
    E(34,24,2.4,2.4,'#0b0d22');E(34,24,1.2,1.2,'#8f96c8');E(51,24,2.4,2.4,'#0b0d22');E(51,24,1.2,1.2,'#8f96c8');R(54,20,1,2,'#ffe066');
    /* troncs */
    const log=(x,y,w)=>{R(x,y,w,5,'#8a5a34');R(x,y,w,1,'#c08a52');R(x,y+4,w,1,'#5a3414');E(x,y+2.5,1.6,2.6,'#d9a06a');E(x+w-1,y+2.5,1.6,2.6,'#5a3414');for(let i=3;i<w-2;i+=5)P(x+i,y+2,'#6a4424')};
    log(2,27,17);log(28,33,20);E(52,30,3,2,'#58d6a0');E(52,30,3,2,'#58d6a0');P(51,29,'#a8ffd0');
    /* personnage 2x */
    const ox=58;
    /* ombre */
    k2.rows.forEach((r,j)=>{for(let i=0;i<r.length;i++){const ch=r[i];if(ch==='.')continue;const base=ch==='#'?k2.m:ch==='o'?k2.o:k2.x;const hi=ch==='#'&&j<4,sd=ch==='#'&&(j>6||i>6);const c3=hi?mixc(base,.3):sd?mixc(base,-.3):base;R(ox-18+i*2,j*2,2,2,c3);if(ch==='x'||ch==='o')P(ox-18+i*2,j*2,ch==='x'?base:mixc(base,.4))}});
    K(56,26,'#fff');K(3,33,'#cfeeff');
    return pxSvg(out(),W,H,2)}
  if(k==='blocks'){const W=60,H=39,{P,R,L,E,S,D,out,K,PG}=mk2(W,H);
    for(let y=0;y<H;y++)R(0,y,W,1,y<14?'#0a0d2a':y<28?'#0e1236':'#121842');
    for(let i=0;i<14;i++)P((i*13+4)%W,(i*7)%34,'#2a3270');
    /* puits */
    R(5,2,34,36,'#06081c');R(4,2,1,36,'#6a74d6');R(39,2,1,36,'#6a74d6');R(4,37,36,1,'#6a74d6');R(3,2,1,36,'#3a4392');R(40,2,1,36,'#3a4392');R(3,38,38,1,'#3a4392');
    for(let x=9;x<39;x+=4)R(x,3,1,34,'#0e1236');for(let y=6;y<37;y+=4)R(5,y,34,1,'#0e1236');
    const C={a:['#8fe8ff','#3ec8f0','#1a88b0'],y:['#fff3a8','#ffd23f','#b88a10'],p:['#e9c6ff','#b56bff','#6a2fb0'],g:['#c8ffd8','#4be07a','#1d7a46'],r:['#ffc2cb','#ff4d5e','#9a1f30'],o:['#ffd0a8','#ff9f4a','#a85a10']};
    const bl=(cx,cy,k3)=>{const x=5+cx*4,y=3+cy*4,[h,b,d]=C[k3];R(x,y,4,4,b);R(x,y,4,1,h);R(x,y,1,4,h);R(x+3,y,1,4,d);R(x,y+3,4,1,d);P(x+1,y+1,'#fff')};
    const rows={8:'a a a . y y o o'.split(' '),7:'p p a g g y y o'.split(' '),6:'r p p a g g y o'.split(' ')};
    const lay=[[7,'aaa.yyoo'],[6,'ppagg.yo'],[5,'rpp.ggy.']];
    lay.forEach(([ry,str])=>{for(let i=0;i<8;i++){const ch=str[i];if(ch!=='.')bl(i,ry+2,ch)}});
    [[0,9,'r'],[1,9,'r'],[2,9,'a'],[3,9,'g'],[4,9,'g'],[5,9,'y'],[6,9,'p'],[7,9,'o'],[0,8,'p'],[1,8,'y'],[2,8,'y'],[3,8,'g'],[4,8,'a'],[5,8,'a'],[6,8,'r'],[7,8,'r'],[0,7,'o'],[2,7,'a'],[6,7,'r']].forEach(([x,y,c])=>bl(x,y,c));
    /* pièce qui tombe (T) + fantôme */
    [[3,0],[4,0],[5,0],[4,1]].forEach(([x,y])=>bl(x,y,'p'));
    [[3,6],[4,6],[5,6],[4,7]].forEach(([x,y])=>{const X=5+x*4,Y=3+y*4;R(X,Y,4,1,'#6a74d6');R(X,Y+3,4,1,'#6a74d6');R(X,Y,1,4,'#6a74d6');R(X+3,Y,1,4,'#6a74d6')});
    K(26,12,'#fff');
    /* ligne complète qui brille */
    for(let i=0;i<8;i++){P(6+i*4,35,'#fff');P(7+i*4,35,'#fff3a8')}
    /* panneau suivant */
    R(43,4,14,15,'#0a0d2a');R(43,4,14,1,'#6a74d6');R(43,18,14,1,'#3a4392');R(43,4,1,15,'#6a74d6');R(56,4,1,15,'#3a4392');
    for(let i=0;i<5;i++)R(46+i*2,6,1,1,'#6a74d6');
    const sm=(x,y,k3)=>{const [h,b,d]=C[k3];R(x,y,3,3,b);R(x,y,3,1,h);R(x,y+2,3,1,d)};
    [[46,10],[49,10],[52,10],[52,13]].forEach(([x,y])=>sm(x,y,'o'));
    /* score */
    R(43,22,14,1,'#3a4392');for(let i=0;i<4;i++){R(44+i*3,25,2,4,'#7dffb0');P(44+i*3,25,'#fff')}R(44,31,12,1,'#3a4392');R(44,33,8,1,'#3a4392');R(44,35,10,1,'#3a4392');
    return pxSvg(out(),W,H,2)}
  if(k==='glide'){const W=60,H=39,{P,R,L,E,S,D,out,K,PG}=mk2(W,H),GS=GSKINS[state.glideSkin||0]||GSKINS[0],GC=(GLIDEC[state.glideCol||0]||GLIDEC[0])[1];
    const sky=['#3a8ae0','#4a9ae8','#5aaaf0','#7abaf4','#9acaf8','#bad8fa','#d4e8fc'];
    for(let y=0;y<H;y++)R(0,y,W,1,sky[Math.min(6,Math.floor(y/5.5))]);
    E(8,5,4,4,'#fff3b0');D(1,0,14,12,'#ffe9a0',0);E(8,5,3,3,'#fffbe0');
    /* nuages */
    const cl=(x,y,s)=>{E(x,y,5*s,2*s,'#fff');E(x-3*s,y+1,3*s,1.6*s,'#fff');E(x+3*s,y+1,3.5*s,1.8*s,'#fff');E(x,y+2*s,6*s,1*s,'#dbeaff')};
    cl(22,6,1);cl(50,10,.9);cl(36,28,.8);
    /* collines + ville */
    for(let x=0;x<W;x++){const h=7+Math.round(3*Math.sin(x*.18)+2*Math.sin(x*.07+1));R(x,H-h-3,1,h+3,'#58b87a');P(x,H-h-3,'#8ff0b5')}
    for(let x=0;x<W;x++){const h=3+Math.round(1.6*Math.sin(x*.3));R(x,H-h,1,h,'#2f8a5e');P(x,H-h,'#46b57c')}
    /* tuyaux */
    const pipe=(x,y0,y1,top)=>{R(x,y0,10,y1-y0,'#2fbf9a');R(x,y0,2,y1-y0,'#8af0d3');R(x+8,y0,2,y1-y0,'#1f8f73');R(x+9,y0,1,y1-y0,'#146a55');for(let y=y0+1;y<y1;y+=5)R(x+3,y,3,1,'#46d4ae');
      const cy=top?y1-4:y0;R(x-2,cy,14,4,'#2fbf9a');R(x-2,cy,14,1,'#b8fbe8');R(x-2,cy,2,4,'#8af0d3');R(x+10,cy,2,4,'#1f8f73');R(x-2,cy+3,14,1,'#146a55')};
    pipe(40,0,13,1);pipe(40,27,H-3,0);pipe(16,0,5,1);pipe(14,33,H-3,0);
    /* pièces */
    [[43,18],[46,21]].forEach(([x,y])=>{E(x,y,2.6,2.6,'#a07a10');S(x,y,2.1,2.1,'#fff3a8','#ffd23f','#c08a10');P(x-1,y-1,'#fff')});
    K(48,16,'#fff3a8');
    /* traînée + avion */
    for(let i=0;i<6;i++){D(2+i*3,16-i%2,3,3,i%2?'#fff':'#dbeaff',0)}
    const ax=10,ay=13;GS.rows.forEach((r,j)=>{for(let i=0;i<r.length;i++)if(r[i]==='#'){const c3=j===0?mixc(GC,.45):j>=GS.rows.length-2?mixc(GC,-.35):GC;R(ax+i*2,ay+j*2-1,2,2,c3);if(j===0||i<2)P(ax+i*2,ay+j*2-1,mixc(GC,.7))}});
    R(ax+GS.eye[0]*2,ay+GS.eye[1]*2-1,2,2,'#0b0d22');P(ax+GS.eye[0]*2,ay+GS.eye[1]*2-1,'#fff');
    R(ax-3,ay+4,3,2,'#ffb347');R(ax-5,ay+4,2,2,'#ff7a2a');P(ax-6,ay+5,'#ffe066');
    return pxSvg(out(),W,H,2)}
  if(k==='dice'){const W=60,H=39,{P,R,L,E,S,D,out,K,PG}=mk2(W,H);
    /* tapis + vignette */
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){const d=Math.hypot(x-30,y-22)/34;P(x,y,d<.45?'#1f6a52':d<.7?'#18543f':d<.9?'#10402f':'#0a2c20')}
    for(let x=0;x<W;x+=6)for(let y=(x/6)%2*3;y<H;y+=6)P(x,y,'#2a8a6a');
    D(0,0,W,3,'#06180f',0);D(0,36,W,3,'#06180f',0);
    /* fumée maudite */
    [[6,8],[10,12],[50,10],[54,6],[52,30],[8,30]].forEach(([x,y])=>{E(x,y,4,2.4,'#3a2a5a');E(x+1,y-1,2.6,1.4,'#5a4a8a')});
    /* dé 1 orange */
    const die=(x,y,s,top,fr,sd,pips,pc)=>{const d=Math.floor(s*.4);
      PG([[x,y],[x+d,y-d],[x+s+d,y-d],[x+s,y]],()=>top);R(x,y,s,s,fr);PG([[x+s,y],[x+s+d,y-d],[x+s+d,y+s-d],[x+s,y+s]],()=>sd);
      R(x,y,s,1,mixc(fr,.35));R(x,y,1,s,mixc(fr,.35));R(x+s-1,y,1,s,mixc(fr,-.3));R(x,y+s-1,s,1,mixc(fr,-.35));
      for(let i=0;i<s;i++)P(x+i,y,mixc(top,.35));
      pips.forEach(([a,b])=>{E(x+a,y+b,1.9,1.9,pc);P(x+a-1,y+b-1,mixc(pc,.5))})};
    E(18,35,12,2,'#06180f');E(42,34,11,2,'#06180f');
    die(7,15,17,'#ffc0a0','#ff7a59','#c04a2a',[[4,4],[13,4],[8.5,8.5],[4,13],[13,13]],'#3a1208');
    die(35,17,14,'#e0c8ff','#8a6bff','#5a3ec0',[],'#fff');
    /* crâne sur le dé violet */
    ['.###.','#####','#.#.#','.###.','.#.#.'].forEach((r,j)=>{for(let i=0;i<5;i++)if(r[i]==='#')P(38+i*1,21+j,(j===2&&(i===1||i===3))?'#2a1a66':'#f4f1ff')});
        /* pièces et étincelles */
    [[50,26],[28,32],[3,22]].forEach(([x,y])=>{E(x,y,2.4,2.4,'#a07a10');S(x,y,2,2,'#fff3a8','#ffd23f','#c08a10');P(x-1,y-1,'#fff')});
    K(6,10,'#d8c8ff');K(54,14,'#ffb0a0');K(28,8,'#fff3a8');K(45,4,'#cfeeff');
    /* petit crâne flottant */
    E(30,12,3.4,3,'#f4f1ff');R(28,15,5,2,'#e8ecff');E(29,12,1,1.2,'#1a1040');E(31.5,12,1,1.2,'#1a1040');P(30,14,'#8a8fc0');P(29,16,'#8a8fc0');P(31,16,'#8a8fc0');
    return pxSvg(out(),W,H,2)}
  if(k==='inv'){const W=60,H=39,{P,R,L,E,S,D,out,K,PG}=mk2(W,H),sh=SHIPS[state.invShip||0]||SHIPS[0];
    for(let y=0;y<H;y++)R(0,y,W,1,y<14?'#05061a':y<28?'#0a0c2c':'#10133a');
    for(let i=0;i<26;i++)P((i*23+7)%W,(i*11)%34,i%4?'#4a557f':'#cfd8ff');
    E(52,31,8,8,'#2a2a6a');E(51,30,7,7,'#3a3a8a');E(50,29,3,3,'#5a5aa8');
    /* aliens */
    const A1=['..#...#..','...#.#...','..#####..','.##.#.##.','#########','#.#####.#','#.#...#.#','...##.##.'];
    const A2=['...###...','.#######.','#########','##.###.##','#########','..##.##..','.##...##.','##.....##'];
    const A3=['..#####..','#########','###...###','#########','..#####..','.##...##.','##.....##','#.......#'];
    const al=(x,y,A,c)=>{A.forEach((r,j)=>{for(let i=0;i<9;i++)if(r[i]==='#')P(x+i,y+j,j<2?mixc(c,.4):j>5?mixc(c,-.3):c)});E(x+2.5,y+(A===A3?2:4),0.9,0.9,'#fff');E(x+6.5,y+(A===A3?2:4),.9,.9,'#fff');P(x+2,y+(A===A3?2:4),'#0b0d22');P(x+6,y+(A===A3?2:4),'#0b0d22')};
    [[4,'#ff7d8c',A1],[18,'#ff7d8c',A1],[32,'#ff7d8c',A1]].forEach(([x,c,A])=>al(x,10,A,c));
    [[4,'#7dffb0',A2],[18,'#7dffb0',A2],[32,'#7dffb0',A2]].forEach(([x,c,A])=>al(x,20-1,A,c));
    al(46,10,A3,'#ffe066');
    /* OVNI */
    E(30,3,6,2,'#e0354a');E(30,2,3.4,2,'#ff7a8a');R(24,3,13,1,'#a82038');P(26,3,'#ffe066');P(30,3,'#ffe066');P(34,3,'#ffe066');P(29,1,'#fff');
    /* tir + explosion */
    R(27,22,1,10,'#fff3a8');P(27,22,'#fff');    E(46,22,4,3,'#ff9f3a');E(46,22,2.6,2,'#ffe066');K(46,22,'#fff3a8');L(41,18,43,20,'#ffb347');L(51,18,49,20,'#ffb347');L(42,26,44,24,'#ffb347');
    /* boucliers */
    const bk=(x)=>{PG([[x,36],[x,32],[x+2,30],[x+8,30],[x+10,32],[x+10,36],[x+7,36],[x+7,34],[x+3,34],[x+3,36]],(a,b)=>b<32?'#8fffc0':'#4be07a');for(let i=0;i<10;i++)P(x+i,31+(i%3),'#c8ffd8');P(x+3,33,'#10402f');P(x+6,32,'#10402f')};
    bk(4);bk(41);
    /* vaisseau du joueur depuis SHIPS (7 lignes) x2 */
    const sx=22,sy=26;sh.rows.forEach((r,j)=>{for(let i=0;i<r.length;i++)if(r[i]==='#'){const c3=j<2?mixc(sh.col,.45):j>=5?mixc(sh.col,-.35):sh.col;R(sx+Math.floor(i*.9),sy+Math.floor(j*1.0)+1,1,1,c3)}});
    P(sx+5,sy+4,'#fff');L(sx+5,sy+9,sx+5,sy+10,'#ff9f3a');
    return pxSvg(out(),W,H,2)}
  if(k==='snake'){const W=60,H=39,{P,R,L,E,S,D,out,K,PG}=mk2(W,H);
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){const c=((x>>2)+(y>>2))%2;P(x,y,c?'#14392a':'#17432f')}
    R(0,0,W,2,'#2a8a5a');R(0,H-2,W,2,'#0e2a1e');R(0,0,2,H,'#1f6a44');R(W-2,0,2,H,'#0e2a1e');R(0,0,W,1,'#58d6a0');
    /* trajet du serpent */
    const pts=[];const add=(x,y)=>pts.push([x,y]);
    for(let i=0;i<=8;i++)add(10+i*4.5,8+Math.sin(i*.9)*1.5);
    for(let i=1;i<=5;i++){const t=i/5*Math.PI;add(46+Math.sin(t)*6,8+i*4.6)}
    for(let i=1;i<=8;i++)add(46-i*4.5,30+Math.sin(i*.9)*1.5);
    const n=pts.length;
    for(let i=n-1;i>=0;i--){const [x,y]=pts[i],r=i===n-1?4.4:3.7-(i<4?(4-i)*.3:0),alt=i%2;
      S(x,y,r,r,alt?'#9affc8':'#7df0b0',alt?'#3fc27d':'#46d488',alt?'#1d7a46':'#1f8a50','#146a38');
      if(i%3===0)P(x,y-1,'#d8ffe8');D(x-1,y,3,2,'#1d7a46',1)}
    const [hx,hy]=pts[n-1];
    P(hx-1,hy-2,'#fff');P(hx+2,hy-2,'#fff');P(hx-1,hy-1,'#0b0d22');P(hx+2,hy-1,'#0b0d22');P(hx-2,hy-3,'#ffc2cb');
    L(hx-5,hy+1,hx-8,hy+1,'#ff3a50');L(hx-8,hy+1,hx-10,hy-1,'#ff3a50');L(hx-8,hy+1,hx-10,hy+3,'#ff3a50');
    /* pomme */
    const ax=28,ay=21;E(ax,ay+5,5,1.2,'#0a1c14');S(ax,ay,4,4,'#ffc2cb','#ff4d5e','#9a1f30','#7a1424');P(ax-2,ay-2,'#fff');P(ax-1,ay-2,'#fff');L(ax,ay-4,ax+1,ay-6,'#6a4a24');E(ax+3,ay-5,2.4,1.2,'#58d6a0');P(ax+2,ay-5,'#a8ffd0');
    /* pomme dorée */
    S(50,34,2.6,2.6,'#fff3a8','#ffd23f','#c08a10','#8a5d08');K(50,31,'#fff3a8');
    K(30,22,'#cfffe0');K(4,36,'#7dffb0');
    return pxSvg(out(),W,H,2)}
  if(k==='brick'){const W=60,H=39,{P,R,L,E,S,D,out,K,PG}=mk2(W,H);
    for(let y=0;y<H;y++)R(0,y,W,1,y<14?'#0a0d2a':y<28?'#0e1236':'#141a48');
    for(let i=0;i<20;i++)P((i*17+3)%W,(i*13)%36,i%3?'#2a3270':'#6a74d6');
    const RW=[['#ffa0a8','#ff4d5e','#9a1f30'],['#ffd0a0','#ff9f4a','#a85a10'],['#fff3a8','#ffd23f','#b88a10'],['#c8ffd8','#4be07a','#1d7a46'],['#9fd8ff','#4aa8f0','#1a5a98']];
    for(let r=0;r<5;r++)for(let c=0;c<6;c++){const x=2+c*9.5|0,y=3+r*5;if(r===1&&c===3){/* brique cassée */ [[x+1,y+2],[x+5,y+3],[x+3,y+5],[x+7,y+2]].forEach(([a,b],i)=>{R(a,b+(i%2)*2,2,2,RW[r][1]);P(a,b+(i%2)*2,RW[r][0])});continue}
      if(r===2&&c===3)continue;
      const [h,b,d]=RW[r];R(x,y,9,4,b);R(x,y,9,1,h);R(x,y,1,4,h);R(x+8,y,1,4,d);R(x,y+3,9,1,d);P(x+2,y+1,'#fff')}
    /* fissure */
    [[24,12],[25,13],[26,13],[27,14]].forEach(([x,y])=>P(x,y,'#0a0d2a'));
    /* balle + traînée */
    for(let i=1;i<=5;i++){E(36-i*2.2,29-i*2.6,2.6-i*.35,2.6-i*.35,i<3?'#9ad4ff':'#4a6aa0')}
    
    S(39,27,3,3,'#ffffff','#e8ecff','#8f96c8');K(37,22,'#fff3a8');K(43,19,'#ffe066');
    /* capsule bonus */
    R(46,16,9,5,'#4be07a');R(46,16,9,1,'#c8ffd8');R(46,20,9,1,'#1d7a46');E(46,18,1.6,2.6,'#4be07a');E(55,18,1.6,2.6,'#1d7a46');R(48,17,5,3,'#0a2c1a');R(49,18,3,1,'#7dffb0');P(47,17,'#fff');
    /* raquette */
    R(14,35,24,3,'#c4cbe6');R(14,35,24,1,'#fff');R(14,37,24,1,'#6a74a8');R(12,35,3,3,'#ff4d5e');R(37,35,3,3,'#ff4d5e');R(12,35,3,1,'#ff9aa8');R(37,35,3,1,'#ff9aa8');R(20,36,12,1,'#5ad1ff');R(14,35,24,3,'#c4cbe6');R(14,35,24,1,'#fff');R(14,37,24,1,'#6a74a8');R(12,35,3,3,'#ff4d5e');R(37,35,3,3,'#ff4d5e');R(20,36,12,1,'#5ad1ff');
    return pxSvg(out(),W,H,2)}
  if(k==='pong'){const W=60,H=39,{P,R,L,E,S,D,out,K,PG}=mk2(W,H);
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){P(x,y,((x>>3)+(y>>3))%2?'#0a0d2a':'#0c1034')}
    for(let x=0;x<W;x+=8)R(x,0,1,H,'#141a4a');for(let y=0;y<H;y+=8)R(0,y,W,1,'#141a4a');
    R(0,1,W,1,'#4a54b0');R(0,H-2,W,1,'#4a54b0');R(0,0,W,1,'#8f9bff');R(0,H-1,W,1,'#2a3270');
    for(let y=3;y<H-2;y+=4){R(29,y,2,2,'#e8ecff');R(29,y,2,1,'#fff')}
    /* scores */
    const F={3:['###','..#','.##','..#','###'],5:['###','#..','###','..#','###'],0:['###','#.#','#.#','#.#','###'],1:['.#.','##.','.#.','.#.','###']};
    const dg=(x,y,d,c)=>F[d].forEach((r,j)=>{for(let i=0;i<3;i++)if(r[i]==='#'){R(x+i*2,y+j*2,2,2,c);P(x+i*2,y+j*2,'#fff')}});
    dg(17,4,3,'#7ae0ff');dg(38,4,5,'#ff8fd0');
    /* raquettes néon */
    R(4,12,4,18,'#7ae0ff');R(4,12,1,18,'#e0f8ff');R(7,12,1,18,'#2a7fb0');R(4,12,4,1,'#fff');R(4,29,4,1,'#2a7fb0');
    R(52,8,4,18,'#ff8fd0');R(52,8,1,18,'#ffe0f0');R(55,8,1,18,'#c02a80');R(52,8,4,1,'#fff');R(52,25,4,1,'#c02a80');
    /* balle + traînée */
    for(let i=1;i<=6;i++){E(32-i*3.2,27-i*2.4,3-i*.3,3-i*.3,i<3?'#fff3a8':i<5?'#ffb347':'#7a4a2a')}
    S(36,26,3.4,3.4,'#ffffff','#fff3a8','#e0a21a');K(32,21,'#fff3a8');K(42,30,'#ffe066');
    return pxSvg(out(),W,H,2)}
  if(k==='rocks'){const W=60,H=39,{P,R,L,E,S,D,out,K,PG}=mk2(W,H),sk=SHIPS[state.rocksSkin||0]||SHIPS[0],RC=(ROCKC[state.rocksCol||0]||ROCKC[0])[1];
    for(let y=0;y<H;y++)R(0,y,W,1,y<13?'#05061a':y<26?'#090b28':'#0e1138');
    for(let i=0;i<30;i++)P((i*19+5)%W,(i*7+2)%37,i%5?'#4a557f':'#fff');
    /* planète à anneau */
    S(48,9,7,7,'#c8b8ff','#8a6bff','#3a2a90','#2a1a70');D(44,5,6,5,'#b8a8ff',1);for(let x=38;x<=58;x++){const y=9+Math.round((x-48)*.25);P(x,y,'#e9c6ff');P(x,y+1,'#8a6bff')}S(48,9,7,7,'#c8b8ff','#8a6bff','#3a2a90','#2a1a70');for(let x=40;x<=56;x++){const y=9+Math.round((x-48)*.25);if(x<44||x>52||y>=9+0)P(x,y,'#e9c6ff')}
    /* gros astéroïde */
    const rock=(cx,cy,r,hi,ba,dk)=>{for(let y=Math.floor(cy-r-1);y<=cy+r+1;y++)for(let x=Math.floor(cx-r-1);x<=cx+r+1;x++){const a=Math.atan2(y-cy,x-cx),rr=r*(1+.12*Math.sin(a*3+cx)+.08*Math.sin(a*5));const d=Math.hypot(x+.5-cx,y+.5-cy);if(d<=rr){const s=((x-cx)+(y-cy))/(r*1.3);P(x,y,d>rr-1.2?dk:s<-.35?hi:s<.25?ba:dk)}}};
    rock(15,22,10,'#d8def8','#8f98d0','#5a6298');
    [[11,18,2.4],[18,26,2],[19,17,1.4],[10,26,1.4]].forEach(([x,y,r])=>{E(x,y,r,r*.8,'#6a72a8');E(x-.4,y-.3,r*.7,r*.5,'#4a5088');P(x+r*.6,y+r*.5,'#b9c1f0')});
    rock(34,10,4,'#d8def8','#8f98d0','#5a6298');rock(7,6,3,'#d8def8','#8f98d0','#5a6298');
    /* astéroïde coloré touché + éclats */
    rock(42,26,5,mixc(RC,.5),RC,mixc(RC,-.45));E(41,25,1.4,1,mixc(RC,-.3));
    [[37,23],[47,22],[40,31],[46,31],[48,26]].forEach(([x,y],i)=>{R(x,y,2,2,i%2?RC:mixc(RC,.4));P(x,y,'#fff')});
    K(37,28,'#ffe066');
    /* tirs */
    [[31,28],[31,24]].forEach(([x,y])=>{R(x,y,1,3,'#5ad1ff');P(x,y,'#fff')});D(30,15,3,8,'#5ad1ff',0);
    /* vaisseau SHIPS x2 */
    const sx=25,sy=26;sk.rows.forEach((r,j)=>{for(let i=0;i<r.length;i++)if(r[i]==='#'){const c3=j<2?mixc(sk.col,.45):j>=5?mixc(sk.col,-.35):sk.col;R(sx+i*1,sy+j*1+1,1,1,c3)}});
    P(sx+5,sy+4,'#fff');R(sx+4,sy+9,3,2,'#ff9f3a');R(sx+5,sy+9,1,3,'#ffe066');D(sx+3,sy+10,5,4,'#ff7a2a',0);
    return pxSvg(out(),W,H,2)}
  if(k==='maze'){const W=60,H=39,{P,R,L,E,S,D,out,K,PG}=mk2(W,H),MCI=(MAZEC[state.mazeCol||0]||MAZEC[0])[1];
    R(0,0,W,H,'#05071c');
    const M=['###############','#o...#.....#.o#','#.##.#.###.#.##','#.#.....#.....#','#.#.###.#.###.#','#...#.......#.#','#.#.#.##.##.#.#','#o#...#E.#...o#','###############'];
    const rows=M.map(r=>r.padEnd(15,'#'));
    rows.forEach((r,y)=>{for(let x=0;x<15;x++){const ch=r[x],bx=x*4,by=y*4;
      if(ch==='#'){R(bx,by,4,4,'#2a3aa8');R(bx,by,4,1,'#5a70f0');R(bx,by,1,4,'#4a60e0');R(bx+3,by,1,4,'#1a2478');R(bx,by+3,4,1,'#1a2478');R(bx+1,by+1,2,2,'#3a4ec8');P(bx+1,by+1,'#7a90ff')}
      else{if(ch==='.'){R(bx+1,by+1,2,2,'#ffe9a8');P(bx+1,by+1,'#fff')}else if(ch==='o'){E(bx+2,by+2,2.3,2.3,'#ffd23f');E(bx+1.6,by+1.6,1,1,'#fff')}}}});
    /* joueur */
    const px=22,py=26;E(px,py,5,5,'#0b0d22');S(px,py,4.4,4.4,mixc(MCI,.5),MCI,mixc(MCI,-.5),mixc(MCI,-.6));PG([[px,py],[px+7,py-4],[px+7,py+4]],()=>'#05071c');P(px+1,py-3,'#fff');P(px+1,py-2,'#0b0d22');
    /* ennemi (fantôme) */
    const gx=31,gy=26;PG([[gx-4,gy+5],[gx-4,gy-1],[gx-3,gy-3],[gx,gy-4],[gx+3,gy-3],[gx+4,gy-1],[gx+4,gy+5],[gx+2,gy+3],[gx,gy+5],[gx-2,gy+3]],(x,y)=>x<gx-1?'#ff9aa8':'#ff4d5e');R(gx-4,gy-1,9,3,'#ff4d5e');P(gx-3,gy-2,'#ffc2cb');
    R(gx-3,gy-1,3,3,'#fff');R(gx+1,gy-1,3,3,'#fff');R(gx-2,gy,2,2,'#2a3aa8');R(gx+2,gy,2,2,'#2a3aa8');P(gx-2,gy,'#0b0d22');P(gx+2,gy,'#0b0d22');
    K(54,34,'#ffe9a8');
    return pxSvg(out(),W,H,2)}
  if(k==='memo'){const W=60,H=39,{P,R,L,E,S,D,out,K,PG}=mk2(W,H);
    for(let y=0;y<H;y++)R(0,y,W,1,y<13?'#0a0d2a':y<26?'#0e1236':'#141a48');
    for(let i=0;i<22;i++)P((i*17+4)%W,(i*11)%36,i%4?'#2a3270':'#6a74d6');
    const cx=30,cy=19;
    const Q=[['#8fffc0','#2fd47a','#16804a',-1,-1],['#ff9aa8','#ff3a50','#a01a30',1,-1],['#4aa8f0','#2a6ae0','#183a90',-1,1],['#fff3a8','#ffd23f','#b88a10',1,1]];
    E(cx,cy+2,18,16,'#05071c');E(cx,cy,18,17,'#1a1f4d');
    /* quadrants */
    Q.forEach(([hi,ba,dk,sx,sy],qi)=>{for(let y=0;y<=17;y++)for(let x=0;x<=17;x++){const r=Math.hypot(x+.5,(y+.5)*18/17);if(r<5.5||r>16.2)continue;if(x<1||y<1)continue;const X=cx+sx*x+(sx>0?0:-1),Y=cy+sy*y+(sy>0?0:-1);const lit=qi===1;const t=(r-5.5)/10.7;const c3=lit?(t<.3?'#fff':t<.7?hi:ba):(t<.25?hi:t<.75?ba:dk);P(X,Y,c3)}});
    /* reflets */
    [[cx-10,cy-8],[cx+6,cy+4]].forEach(([x,y])=>{R(x,y,3,1,'#ffffff');});
    /* quadrant allumé : halo */
    
    for(let y=0;y<=17;y++)for(let x=0;x<=17;x++){const r=Math.hypot(x+.5,(y+.5)*18/17);if(r<5.5||r>16.2||x<1||y<1)continue;const t=(r-5.5)/10.7;P(cx+x,cy-y-1,t<.3?'#ffe0e6':t<.7?'#ff7a8a':'#ff3a50')}
    /* centre */
    E(cx,cy,5.2,5.2,'#05071c');S(cx,cy,4.4,4.4,'#6a74d6','#3a4392','#1a1f4d','#10143a');
    const star=[[0,-3],[1,-1],[3,-1],[1,1],[2,3],[0,2],[-2,3],[-1,1],[-3,-1],[-1,-1]];PG(star.map(([a,b])=>[cx+a,cy+b]),()=>'#ffd23f');P(cx,cy-1,'#fff3a8');
    /* séquence */
    [['#2fd47a'],['#ff3a50'],['#2a6ae0'],['#ffd23f'],['#ff3a50']].forEach(([c],i)=>{E(10+i*10,36.5,2,2,c);P(9+i*10,35,'#fff')});
    K(6,8,'#cfd8ff');K(54,10,'#ffe066');
    return pxSvg(out(),W,H,2)}
  if(k==='mine'){const W=60,H=39,{P,R,L,E,S,D,out,K,PG}=mk2(W,H);
    R(0,0,W,H,'#1a1f4d');R(0,0,W,1,'#6a74d6');R(0,H-1,W,1,'#0a0d2a');
    const NC={1:'#5ad1ff',2:'#58e08a',3:'#ff5a6e',4:'#c79bff'};
    const F={1:['.#.','##.','.#.','.#.','###'],2:['###','..#','###','#..','###'],3:['###','..#','.##','..#','###'],4:['#.#','#.#','###','..#','..#']};
    const T=(cx,cy,kind,n)=>{const x=2+cx*8,y=2+cy*8;
      if(kind==='h'){R(x,y,7,7,'#6a78c8');R(x,y,7,1,'#c0caff');R(x,y,1,7,'#a0acf0');R(x+6,y,1,7,'#3a4592');R(x,y+6,7,1,'#3a4592');R(x+1,y+1,5,5,'#5a68b8');R(x+1,y+1,5,1,'#8a98e0')}
      else if(kind==='n'){R(x,y,7,7,'#2a3270');R(x,y,7,1,'#1a2050');R(x,y,1,7,'#1a2050');R(x+1,y+1,5,5,'#232a60');F[n].forEach((r,j)=>{for(let i=0;i<3;i++)if(r[i]==='#'){P(x+2+i,y+1+j,NC[n])}});}
      else if(kind==='e'){R(x,y,7,7,'#2a3270');R(x,y,7,1,'#1a2050');R(x,y,1,7,'#1a2050');R(x+1,y+1,5,5,'#232a60')}
      else if(kind==='f'){T(cx,cy,'h');R(x+3,y+1,1,5,'#e8ecff');PG([[x+3,y+1],[x+6,y+2],[x+3,y+4]],()=>'#ff3a50');P(x+3,y+1,'#ffc2cb');R(x+2,y+5,3,1,'#0b0d22')}
      else if(kind==='m'){R(x,y,7,7,'#e0354a');R(x,y,7,1,'#ff8a9a');R(x,y,1,7,'#ff6a7a');R(x+6,y,1,7,'#8a1c30');R(x,y+6,7,1,'#8a1c30');E(x+3.5,y+3.5,2.2,2.2,'#0b0d22');L(x+3,y+0,x+3,y+6,'#0b0d22');L(x+0,y+3,x+6,y+3,'#0b0d22');L(x+1,y+1,x+5,y+5,'#0b0d22');L(x+5,y+1,x+1,y+5,'#0b0d22');P(x+2,y+2,'#fff')}};
    const G=[['n1','n1','n2','h','h','h','h'],['n1','e','n3','h','n2','n1','h'],['n2','n3','n3','m','f','n1','h'],['h','n2','e','n1','n1','e','h']];
    /* grille 7x4 ; 56x32 */
    const lay=[['e','e','n1','h','h','f','h'],['e','e','n1','h','n2','n1','h'],['n1','n1','n2','n3','m','n1','e'],['h','n1','e','n2','f','n1','n1']];
    lay.forEach((row,j)=>row.forEach((c,i)=>{if(c==='h')T(i,j,'h');else if(c==='e')T(i,j,'e');else if(c==='f')T(i,j,'f');else if(c==='m')T(i,j,'m');else T(i,j,'n',+c[1])}));
    K(57,35,'#cfd8ff');
    return pxSvg(out(),W,H,2)}
  if(k==='c4'){const W=60,H=39,{P,R,L,E,S,D,out,K,PG}=mk2(W,H);
    for(let y=0;y<H;y++)R(0,y,W,1,y<10?'#0a0d2a':'#10143a');
    /* disque qui tombe */
    S(30,4,3.6,3.6,'#ffe9a8','#ffd23f','#b88a10','#8a5d08');P(28,2,'#fff');L(30,9,30,10,'#ffd23f');P(29,9,'#ffd23f');P(31,9,'#ffd23f');
    /* plateau */
    R(2,10,56,28,'#1f3fb8');R(2,10,56,1,'#5a80f0');R(2,10,1,28,'#4a70e0');R(57,10,1,28,'#142a80');R(2,37,56,1,'#142a80');R(3,11,54,1,'#3a5ad0');
    R(0,12,3,26,'#142a80');R(57,12,3,26,'#142a80');R(0,12,1,26,'#3a5ad0');R(3,37,6,2,'#0a1450');R(51,37,6,2,'#0a1450');
    const cols=[['#ffc2cb','#ff4d5e','#9a1f30'],['#fff3a8','#ffd23f','#b88a10']];
    const G=['.......','.......','..y.r..','..r.ry.','.yrryr.','yryrrry'];
    /* 7 colonnes x 5 lignes */
    const grid=['.......','.......','..yr...','..ryr..','.yrry.r'];
    for(let j=0;j<5;j++)for(let i=0;i<7;i++){const x=7+i*7.7,y=15.5+j*5.3,ch=grid[j][i];E(x,y,3.1,2.6,'#0a1450');E(x,y+.3,2.7,2.3,'#06081c');
      if(ch!=='.'){const [h,b,d]=cols[ch==='y'?1:0];S(x,y,2.8,2.4,h,b,d,d);P(x-1,y-1,'#fff')}}
    /* quatre alignés en diagonale : halo */
    [[2,4],[3,3],[4,2],[5,1]].forEach(()=>{});
    /* lueur sur la ligne gagnante (rouge) en diagonale descendante */
    [[1,3],[2,2],[3,1],[4,0]].forEach(()=>{});
    const win=[[2,3],[3,2],[4,1],[5,0]];
    win.forEach(([i,j])=>{const x=7+i*7.7,y=15.5+j*5.3;});
    for(let i=0;i<20;i++){const t=i/19,x=7+(1.5+t*3.2)*7.7,y=15.5+(3.4-t*3.2)*5.3;P(x,y-4,'#fff3a8')}
    /* pieds */
    R(5,38,6,1,'#06081c');R(49,38,6,1,'#06081c');
    K(54,6,'#cfd8ff');K(6,5,'#ffe9a8');
    return pxSvg(out(),W,H,2)}
  if(k==='ttt'){const W=60,H=39,{P,R,L,E,S,D,out,K,PG}=mk2(W,H);
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){const d=Math.hypot(x-30,y-20)/36;P(x,y,d<.4?'#171d52':d<.7?'#10153f':'#0a0d2a')}
    for(let x=0;x<W;x+=6)for(let y=0;y<H;y+=6)P(x,y,'#1f2670');
    /* grille néon */
    const gx=12,gy=2,cs=12;
    [[gx+cs,gy,2,cs*3],[gx+cs*2,gy,2,cs*3]].forEach(([x,y,w,h])=>{D(x-1,y,w+2,h,'#3a4ab0',0);R(x,y,w,h,'#8f9bff');R(x,y,1,h,'#e0e6ff')});
    [[gx,gy+cs,cs*3,2],[gx,gy+cs*2,cs*3,2]].forEach(([x,y,w,h])=>{D(x,y-1,w,h+2,'#3a4ab0',0);R(x,y,w,h,'#8f9bff');R(x,y,w,1,'#e0e6ff')});
    /* X (rouge) */
    const X=(cx,cy,c1,c2)=>{for(let i=-4;i<=4;i++){P(cx+i,cy+i,c1);P(cx+i+1,cy+i,c1);P(cx+i,cy+i+1,c2);P(cx+i,cy-i,c1);P(cx+i+1,cy-i,c1);P(cx+i,cy-i+1,c2)}P(cx-4,cy-4,'#fff');P(cx+4,cy-4,'#fff')};
    const O=(cx,cy)=>{E(cx,cy,5,5,'#1a5a98');E(cx,cy,4.2,4.2,'#5ad1ff');E(cx,cy,2.4,2.4,'#10153f');for(let a=0;a<8;a++)P(cx+Math.cos(a*.8-2.2)*4.4,cy+Math.sin(a*.8-2.2)*4.4,'#e0f8ff');P(cx-3,cy-3,'#fff')};
    X(gx+5,gy+5,'#ff4d5e','#9a1f30');O(gx+cs+7,gy+5);X(gx+cs*2+9,gy+5,'#ff4d5e','#9a1f30');
    O(gx+5,gy+cs+7);X(gx+cs+7,gy+cs+7,'#ff4d5e','#9a1f30');O(gx+cs*2+9,gy+cs+7);
    O(gx+5,gy+cs*2+9);O(gx+cs+7,gy+cs*2+9);X(gx+cs*2+9,gy+cs*2+9,'#ff4d5e','#9a1f30');
    /* ligne gagnante diagonale */
    for(let i=0;i<40;i++){const t=i/39;P(gx+3+t*31,gy+3+t*31,'#fff3a8');P(gx+4+t*31,gy+3+t*31,'#ffd23f')}
    K(4,6,'#cfd8ff');K(54,32,'#ffe066');K(52,8,'#ff9aa8');
    return pxSvg(out(),W,H,2)}
  if(k==='riff'){const W=60,H=39,g=mk2(W,H),{P,R,L,E,S,D,out,K,PG}=g;
    for(let y=0;y<H;y++)R(0,y,W,1,y<20?'#1c1050':'#0e0830');
    for(let i=0;i<14;i++)P((i*17+5)%60,(i*7)%16,'#8a7ae0');
    E(30,6,22,8,'#2a1a70');
    PG([[22,4],[38,4],[58,38],[2,38]],(x,y)=>(Math.floor((x-30)/((y-2)*.2+2)+10)%2)?'#161c58':'#1c2468');
    for(let l=0;l<=4;l++){const x0=30+(l-2)*4,x1=30+(l-2)*14.5;L(x0,4,x1,38,'#4a5ad8')}
    for(let y=10;y<38;y+=7)L(30-(y*.35+3),y,30+(y*.35+3),y,'#3a4aa8');
    const LC=['#4be07a','#ff5a6e','#ffd23f','#58a8ff'],LD=['#145a30','#7a1020','#8a6a10','#1a3a90'],LHI=['#b8ffd0','#ffc0c8','#fff3b0','#c0e0ff'];
    const nx=(l,y)=>30+(l-1.5)*(4+(y-4)*.3);
    const note=(l,y,r)=>{const x=nx(l,y);E(x,y+r*.6,r,r*.5,'#08051a');S(x,y,r,r,LHI[l],LC[l],LD[l],'#fff');E(x-r*.3,y-r*.35,r*.3,r*.2,'#fff')};
    note(0,13,2.6);note(2,16,3);note(1,22,3.8);note(3,24,4);note(0,30,4.6);
    for(let l=0;l<4;l++){const x=nx(l,34);E(x,34,5.6,3.2,'#08051a');for(let a=0;a<6.283;a+=.1)P(x+Math.cos(a)*5.6,34+Math.sin(a)*3.2,LC[l])}
    for(let a=0;a<12;a++){const q=a*.52;P(nx(1,34)+Math.cos(q)*8,34+Math.sin(q)*5,'#fff3a0')}
    txt(g,'X25',40,3,'#ffe066');K(4,5,'#ffe066');K(56,24,'#cfd8ff');
    return pxSvg(out(),W,H,2)}
  if(k==='mole'){const W=60,H=39,{P,R,L,E,S,D,out,K,PG}=mk2(W,H);
    for(let y=0;y<H;y++)R(0,y,W,1,y<10?'#4aa8f0':y<12?'#8fd0ff':'#3fa874');
    for(let y=12;y<H;y++)for(let x=0;x<W;x++){P(x,y,((x+y*2)%7<2)?'#46b57c':'#3fa874')}
    E(12,5,5,3,'#fff');E(8,6,3,2,'#fff');E(48,4,5,2.4,'#fff');R(0,11,W,1,'#2f8a5e');
    [[4,14],[20,12],[34,13],[52,14],[44,21]].forEach(([x,y])=>{P(x,y,'#ff9fb0');P(x,y-1,'#fff3a8');P(x-1,y,'#ffd0e0');P(x+1,y,'#ffd0e0');P(x,y+1,'#58d6a0')});
    /* trous */
    const hole=(x,y,rx)=>{E(x,y+2,rx+3,3.8,'#8a5a34');E(x,y+1.5,rx+3,3,'#a87444');E(x,y+3,rx,3,'#2a1a10');E(x,y+2,rx-1,2,'#1a100a')};
    hole(14,30,7);hole(46,32,7);hole(30,19,6);
    /* taupe principale (touchée) */
    const mx=14,my=30;
    S(mx,my-3,6.5,7.5,'#d8a070','#a87444','#6a4424','#5a3414');R(mx-7,my+1,15,5,'#2a1a10');E(mx,my+3,7,2.4,'#a87444');R(mx-8,my+2,17,2,'#8a5a34');
    E(mx-5,my-9,1.8,1.8,'#a87444');E(mx+5,my-9,1.8,1.8,'#a87444');E(mx-5,my-9,.9,.9,'#ff9fb0');E(mx+5,my-9,.9,.9,'#ff9fb0');
    /* yeux étoiles (K.O.) */
    [[mx-3,my-5],[mx+3,my-5]].forEach(([x,y])=>{L(x-1,y-1,x+1,y+1,'#0b0d22');L(x-1,y+1,x+1,y-1,'#0b0d22')});
    E(mx,my-2,2.6,1.8,'#ff9fb0');P(mx-1,my-3,'#ffd0e0');R(mx-1,my,3,2,'#fff');P(mx,my,'#d9dff5');
    R(mx-9,my-3,2,3,'#a87444');R(mx+8,my-3,2,3,'#a87444');P(mx-9,my,'#f4e6d0');P(mx+9,my,'#f4e6d0');
    /* marteau */
    L(30,4,22,19,'#c98a52',2);L(31,4,23,19,'#8a5a34');
    PG([[17,15],[27,10],[31,17],[21,22]],(x,y)=>(x+y)%9<3?'#ff7a8a':'#e0354a');L(17,15,27,10,'#ff9aa8');L(21,22,31,17,'#8a1c30');
    PG([[17,15],[21,22],[19,23],[15,16]],()=>'#c4cbe6');
    /* impact */
    [[8,20],[20,18],[14,19],[22,23],[6,25]].forEach(([x,y],i)=>K(x,y,i%2?'#fff3a8':'#ffe066'));
    /* seconde taupe */
    const m2=46;S(m2,29,5.4,6.4,'#d8a070','#a87444','#6a4424','#5a3414');R(m2-6,32,13,4,'#2a1a10');E(m2,34,6,2,'#a87444');R(m2-7,33,15,2,'#8a5a34');
    R(m2-4,25,2,2,'#fff');R(m2+2,25,2,2,'#fff');P(m2-3,26,'#0b0d22');P(m2+3,26,'#0b0d22');E(m2,29,2.2,1.6,'#ff9fb0');R(m2-1,31,3,2,'#fff');E(m2-4,23,1.5,1.5,'#a87444');E(m2+4,23,1.5,1.5,'#a87444');
    return pxSvg(out(),W,H,2)}
  if(k==='pipe'){const W=60,H=39,{P,R,L,E,S,D,out,K,PG}=mk2(W,H);
    for(let y=0;y<H;y++)R(0,y,W,1,y<13?'#0a0d2a':y<26?'#0e1236':'#141a48');
    for(let x=0;x<W;x+=10)R(x,0,1,H,'#1a2160');for(let y=0;y<H;y+=10)R(0,y,W,1,'#1a2160');
    const dry=['#3a4392','#6a78c8','#b4c0f4'],wet=['#1a6ab8','#3fb6ff','#d0f4ff'];
    const hp=(x,y,w,c)=>{R(x,y,w,6,c[0]);R(x,y+1,w,4,c[1]);R(x,y+1,w,1,c[2])};
    const vp=(x,y,h,c)=>{R(x,y,6,h,c[0]);R(x+1,y,4,h,c[1]);R(x+1,y,1,h,c[2])};
    const jn=(x,y,c)=>{R(x-1,y-1,8,8,c[0]);R(x,y,6,6,c[1]);R(x+1,y+1,2,2,c[2])};
    /* chemin sec (en haut à droite) et mouillé (de gauche à droite) */
    hp(8,17,16,wet);jn(24,17,wet);vp(24,23,8,wet);jn(24,31,wet);hp(30,31,12,wet);jn(42,31,wet);vp(42,20,11,wet);jn(42,17,wet);hp(48,17,6,wet);
    hp(30,5,14,dry);jn(44,5,dry);vp(44,11,6,dry);jn(30,5,dry);vp(30,11,10,dry);R(29,10,8,2,dry[0]);
    hp(2,31,16,dry);jn(18,31,dry);
    /* tés / coudes décoratifs */
    vp(12,23,8,dry);jn(12,31,dry);vp(12,5,12,dry);R(11,4,8,2,dry[0]);
    /* réservoir */
    R(0,10,8,20,'#3a4392');R(0,10,8,2,'#8a98e0');R(1,13,6,14,'#2f8fe0');R(1,13,6,2,'#9ad4ff');R(2,16,1,8,'#d0f4ff');
    /* sortie */
    R(52,12,8,16,'#3a4392');R(52,12,8,2,'#8a98e0');R(53,15,6,10,'#10143a');R(55,17,2,6,'#3fb6ff');
    /* vanne */
    E(36,12,4,4,'#a82038');E(36,12,3,3,'#ff4d5e');L(32,12,40,12,'#a82038');L(36,8,36,16,'#a82038');P(35,11,'#ffc2cb');
    /* gouttes + éclats */
    [[26,26],[27,28],[40,26],[50,22]].forEach(([x,y],i)=>{R(x,y,2,2,'#9ad4ff');P(x,y,'#fff')});
    [[56,34],[3,5],[52,4]].forEach(([x,y])=>K(x,y,'#9ad4ff'));
    E(56,34,2,2,'#3fb6ff');
    return pxSvg(out(),W,H,2)}
  if(k==='chef'&&state.chefMode===2){const W=60,H=39,{P,R,L,E,S,D,out,K,PG}=mk2(W,H);
    for(let y=0;y<H;y++)R(0,y,W,1,y<24?'#2a1a24':'#201018');
    for(let x=0;x<W;x+=6)R(x,0,1,24,'#34202c');
    /* lanterne */
    R(4,2,12,16,'#e0354a');R(4,2,12,2,'#8a1c30');R(4,16,12,2,'#8a1c30');for(let y=5;y<16;y+=3)R(5,y,10,1,'#ff7a8a');R(8,7,4,6,'#fff3c8');E(10,10,4,6,'#ff9f4a');R(8,8,4,4,'#fff3c8');L(10,0,10,2,'#6a4424');
    /* ticket */
    R(44,3,14,20,'#fff7dc');R(44,3,14,2,'#e0c890');for(let i=0;i<5;i++)R(46,8+i*3,9-(i%2)*3,1,'#8a7a50');P(52,6,'#e0354a');PG([[44,23],[46,25],[48,23],[50,25],[52,23],[54,25],[56,23],[58,25]],()=>'#fff7dc');
    /* comptoir en bois sombre */
    R(0,26,W,13,'#5a3a24');R(0,26,W,2,'#a87444');R(0,28,W,1,'#3a2414');for(let x=0;x<W;x+=12)R(x,31,1,8,'#3a2414');
    /* natte en bambou */
    PG([[6,34],[8,25],[54,25],[56,34]],(x,y)=>(x%4<2)?'#d8c070':'#b8a050');R(6,34,50,2,'#8a7030');
    /* assiette de sushis : 3 makis + 1 nigiri */
    const maki=(cx,cy)=>{E(cx,cy+1,5.6,5,'#06081c');E(cx,cy,5.4,5,'#1a2a24');E(cx,cy,4.6,4.2,'#f4f1e8');E(cx,cy-.4,2.4,2,'#ff8a4a');P(cx-1,cy-1,'#ffd0a8');P(cx+2,cy+1,'#3fb060');P(cx-3,cy+1,'#d8d0b8');P(cx+3,cy-2,'#d8d0b8');P(cx,cy+2,'#d8d0b8')};
    maki(15,30);maki(26,30);maki(37,30);
    E(48,31,6,3,'#e8e2d0');E(48,29,7,3.4,'#f4f1e8');E(48,27,7.6,3.2,'#ff8a4a');L(43,27,48,25,'#ffd0a8');L(48,27,53,25,'#ffd0a8');R(47,24,3,9,'#1a2a24');
    /* baguettes */
    L(5,30,22,22,'#c98a52',1);L(8,31,24,23,'#a86a3a',1);P(22,22,'#fff3c8');
    /* wasabi + gingembre */
    E(56,22,2,1.4,'#8fc850');P(55,21,'#d8f0a0');E(31,35,3,1.4,'#ffb0c0');
    K(4,24,'#ffe066');K(58,34,'#ffe066');K(30,20,'#fff3a8');
    return pxSvg(out(),W,H,2)}
  if(k==='chef'&&state.chefMode===1){const W=60,H=39,{P,R,L,E,S,D,out,K,PG}=mk2(W,H);
    for(let y=0;y<H;y++)R(0,y,W,1,y<24?'#232a68':'#1a1f55');
    for(let x=0;x<W;x+=6)R(x,0,1,24,'#2a3178');
    /* four à pizza */
    R(2,3,18,20,'#6a3a2a');R(2,3,18,2,'#a86a4a');for(let y=6;y<22;y+=4)for(let x=3;x<19;x+=6)R(x+((y/4)%2)*3,y,5,3,'#8a4a34');
    R(5,9,12,10,'#10143a');R(6,10,10,8,'#ff7a2a');R(7,12,8,6,'#ffd23f');R(9,13,4,5,'#fff3a8');R(5,9,12,1,'#4a2a1a');
    /* ticket */
    R(44,3,14,20,'#fff7dc');R(44,3,14,2,'#e0c890');for(let i=0;i<5;i++)R(46,8+i*3,9-(i%2)*3,1,'#8a7a50');P(52,6,'#e0354a');PG([[44,23],[46,25],[48,23],[50,25],[52,23],[54,25],[56,23],[58,25]],()=>'#fff7dc');
    /* comptoir */
    R(0,26,W,13,'#8a5a34');R(0,26,W,2,'#d8a070');R(0,28,W,1,'#5a3414');for(let x=0;x<W;x+=12)R(x,31,1,8,'#5a3414');
    /* planche + pizza vue en légère perspective */
    E(31,31,19,6,'#06081c');E(31,29,19,6.5,'#6a4424');E(31,28,19,6.5,'#a87444');
    E(31,27,16,5.4,'#b8742c');E(31,27,14.6,4.8,'#f0d090');E(31,27,13,4.3,'#e0354a');E(31,26.6,11.6,3.8,'#ffd23f');
    [[24,26],[31,24],[38,27],[28,29],[35,29],[22,28]].forEach(([x,y],i)=>{E(x,y,2.2,1.5,i%2?'#c0506a':'#e0546a');P(x-1,y-1,'#ffc2cb')});
    [[27,25],[34,26],[30,28],[40,26]].forEach(([x,y])=>{R(x,y,2,1,'#3fb060');P(x,y,'#9aff9a')});
    /* part soulevée avec fromage qui file */
    PG([[31,27],[41,22],[44,28]],(x,y)=>y<25?'#ffd23f':'#e0354a');L(31,27,41,22,'#b8742c');L(41,22,44,28,'#b8742c');L(34,26,38,24,'#fff3a8');
    for(let y=22;y<30;y++)P(32+(y%2),y,'#ffd23f');
    /* chef */
    R(4,25,3,0,'#fff');
    E(12,30,0,0,'#fff');
    /* vapeur + étincelles */
    [[26,16],[32,13],[38,17]].forEach(([x,y])=>{E(x,y,1.6,2.4,'#6a74b8');P(x,y-1,'#aeb8f0')});
    K(4,28,'#ffe066');K(57,34,'#ffe066');K(46,30,'#fff3a8');
    return pxSvg(out(),W,H,2)}
  if(k==='chef'){const W=60,H=39,{P,R,L,E,S,D,out,K,PG}=mk2(W,H);
    for(let y=0;y<H;y++)R(0,y,W,1,y<24?'#232a68':'#1a1f55');
    for(let x=0;x<W;x+=6)R(x,0,1,24,'#2a3178');R(0,24,W,2,'#4a54b0');R(0,26,W,1,'#10143a');
    /* ticket de commande */
    R(40,3,16,22,'#fff7dc');R(40,3,16,2,'#e0c890');for(let i=0;i<5;i++)R(42,8+i*3,10-(i%2)*3,1,'#8a7a50');P(48,6,'#e0354a');PG([[40,25],[42,27],[44,25],[46,27],[48,25],[50,27],[52,25],[54,27],[56,25]],()=>'#fff7dc');
    /* client */
    E(12,15,6,7,'#f2c9a0');E(12,14,6,6,'#f7d6b8');PG([[6,13],[7,7],[12,5],[17,7],[18,13],[12,10]],()=>'#c0392b');R(9,14,2,2,'#1a1030');R(14,14,2,2,'#1a1030');L(10,19,14,19,'#8a3a2a');P(9,18,'#8a3a2a');P(15,18,'#8a3a2a');R(5,24,15,3,'#4a64e0');
    R(8,3,9,5,'#fff');R(9,1,7,3,'#fff');R(8,7,9,1,'#c4cbe6');
    /* comptoir */
    R(0,27,W,12,'#8a5a34');R(0,27,W,2,'#d8a070');R(0,29,W,1,'#5a3414');for(let x=0;x<W;x+=12)R(x,31,1,8,'#5a3414');
    /* assiette */
    E(30,33,15,3.2,'#06081c');E(30,32,15,3,'#e8ecff');E(30,31,11,2,'#fff');E(30,33,15,1,'#b8c0e8');
    /* burger */
    const lay=(y,h,c1,c2,c3,w=11)=>{R(30-w,y,w*2,h,c2);R(30-w,y,w*2,1,c1);R(30-w,y+h-1,w*2,1,c3)};
    E(30,29,11,2.6,'#b8742c');R(19,28,22,2,'#b8742c');R(19,28,22,1,'#e0a050');
    lay(25,3,'#9aff9a','#3fb060','#1d7a46',12);for(let x=18;x<42;x+=2)P(x,24+(x%4)/2,'#3fb060');
    lay(22,3,'#ff8a9a','#e0354a','#8a1c30',11);P(24,22,'#fff');P(34,22,'#fff');
    R(18,19,24,2,'#ffd23f');R(18,19,24,1,'#fff3a8');PG([[20,21],[22,24],[24,21]],()=>'#ffd23f');PG([[34,21],[36,23],[38,21]],()=>'#ffd23f');
    lay(16,4,'#8a5a3a','#4a2412','#2a1208',12);P(24,18,'#2a1208');P(34,17,'#2a1208');
    PG([[19,16],[19,14],[22,12],[38,12],[41,14],[41,16]],(x,y)=>y<14?'#e0a050':'#b8742c');
    for(let a=0;a<9;a++)R(21+a*2,12+(a%3),1,1,'#fff3a8');R(22,13,16,1,'#f0b868');P(24,12,'#fff');
    /* vapeur + étincelles */
    [[24,6],[30,3],[35,7]].forEach(([x,y])=>{E(x,y,1.6,2.4,'#6a74b8');P(x,y-1,'#aeb8f0')});
    K(4,4,'#ffe066');K(57,34,'#ffe066');K(22,36,'#fff3a8');
    return pxSvg(out(),W,H,2)}
  if(k==='navy'){const W=60,H=39,{P,R,L,E,S,D,out,K,PG}=mk2(W,H);
    for(let y=0;y<H;y++)R(0,y,W,1,y<10?'#7ab8f0':y<16?'#a8d4f8':'#1f6ab8');
    E(48,5,5,5,'#fff3a8');E(48,5,3.6,3.6,'#fffbe0');E(12,6,6,2.6,'#fff');E(17,7,5,2,'#fff');E(10,8,4,1.6,'#d8ecff');
    R(0,15,W,1,'#d8ecff');
    for(let y=16;y<H;y++)for(let x=0;x<W;x++){const t=(y-16)/23;P(x,y,t<.3?'#2a7ad0':t<.65?'#1f62b0':'#164a8c')}
    for(let r=0;r<5;r++)for(let x=0;x<W;x+=5){const y=19+r*4,o=(r%2)*2;P(x+o,y,'#6fb0f0');P(x+o+1,y,'#6fb0f0');P(x+o+2,y+1,'#6fb0f0')}
    /* navire */
    PG([[8,22],[10,28],[44,28],[50,20],[46,22]],(x,y)=>y<24?'#9aa6d6':y<26?'#6a74a8':'#3a4286');
    R(10,22,36,2,'#c4cbe6');R(10,26,34,1,'#e0354a');R(11,27,32,1,'#8a1c30');
    R(18,17,18,5,'#7a86b8');R(18,17,18,1,'#c4cbe6');R(18,21,18,1,'#4a5490');
    for(let i=0;i<5;i++)R(20+i*3,18,2,2,'#10143a');
    R(24,12,8,5,'#8f9bc8');R(24,12,8,1,'#e8ecff');R(25,14,6,1,'#10143a');R(28,6,1,6,'#6a74a8');PG([[28,6],[34,8],[28,10]],()=>'#e0354a');
    R(12,18,6,4,'#6a74a8');L(12,19,6,17,'#4a5490',2);L(36,20,44,16,'#4a5490',2);R(36,19,4,3,'#6a74a8');
    /* explosion sur la proue */
    E(46,19,5,4,'#ff9f3a');E(46,19,3.4,2.8,'#ffd23f');E(46,18,1.6,1.4,'#fff');L(41,14,43,16,'#ff7a2a');L(51,13,49,16,'#ff7a2a');L(52,22,49,21,'#ff7a2a');K(53,10,'#fff3a8');
    E(47,12,2.4,3,'#3a3a5a');E(49,8,2,2.6,'#5a5a7a');
    /* éclaboussures */
    [[4,30],[9,33],[52,33],[56,30]].forEach(([x,y])=>{R(x,y,3,1,'#d8ecff');P(x+1,y-1,'#fff')});
    L(2,25,6,25,'#6fb0f0');L(54,27,58,27,'#6fb0f0');
    /* viseur radar */
    E(12,32,5,5,'#0a2a50');for(let a=0;a<24;a++)P(12+Math.cos(a/24*6.283)*5,32+Math.sin(a/24*6.283)*5,'#4be07a');L(12,32,15,29,'#4be07a');P(9,34,'#fff3a8');P(14,35,'#ff5a6e');
    return pxSvg(out(),W,H,2)}
  if(k==='garden'){const W=60,H=39,{P,R,L,E,S,D,out,K,PG}=mk2(W,H);
    for(let y=0;y<H;y++)R(0,y,W,1,y<10?'#7ac0f0':y<13?'#a8d8f8':'#3fa05a');
    E(10,5,6,2.4,'#fff');E(15,6,5,2,'#fff');E(46,4,6,2.2,'#fff');
    for(let y=13;y<H;y++)for(let x=0;x<W;x++)P(x,y,((x>>3)+(y>>3))%2?'#4fb868':'#44a85c');
    R(0,13,W,1,'#2f7a3a');for(let x=0;x<W;x+=5)P(x,13,'#6ad07a');
    /* soleil tombant */
    E(28,5,5,5,'#ffb81a');E(28,5,4,4,'#ffd23f');E(27,4,2.2,2.2,'#fff3a8');for(let i=0;i<8;i++){const a=i/8*6.283;P(28+Math.cos(a)*7,5+Math.sin(a)*7,'#ffb81a')}
    /* fleur d'or */
    L(8,36,8,26,'#2f7a3a',2);E(12,31,3.4,1.6,'#3fb060');E(4,30,3,1.4,'#3fb060');
    for(let i=0;i<10;i++){const a=i/10*6.283;E(8+Math.cos(a)*6,22+Math.sin(a)*6,2.6,1.8,i%2?'#ffd23f':'#ffb81a',a)}E(8,22,4.6,4.6,'#a8641c');E(8,22,3.6,3.6,'#c4802c');P(7,21,'#3a2210');P(10,21,'#3a2210');L(7,24,10,24,'#3a2210');
    /* tireur */
    L(20,37,20,28,'#2f7a3a',2);E(16,33,3.6,1.6,'#3fb060');E(25,34,3.2,1.4,'#3fb060');
    S(20,22,5.6,5.2,'#aaffb4','#5ad06a','#2f7a3a','#1d5a28');R(24,21,6,4,'#2f7a3a');R(24,21,6,3,'#5ad06a');E(31,22.5,1.6,2.6,'#2f7a3a');E(31,22.5,.9,1.9,'#0a1a10');R(17,19,2,3,'#fff');R(21,19,2,3,'#fff');P(18,20,'#10143a');P(22,20,'#10143a');
    /* graines */
    [[36,22],[41,22]].forEach(([x,y])=>{E(x,y,1.8,1.8,'#8af09a');P(x-1,y-1,'#d8ffe0')});
    /* citrouille */
    E(34,34,7,5.4,'#8a3a08');E(30,34,4.4,5,'#c85a10');E(38,34,4.4,5,'#c85a10');E(34,34,4,5.4,'#ff8a2a');P(32,31,'#ffb050');P(33,31,'#ffb050');R(33,28,2,2,'#3a7a2a');P(32,33,'#4a2008');P(36,33,'#4a2008');L(32,36,36,36,'#4a2008');
    /* revenant */
    const zx=50;R(zx-3,30,2,6,'#3a3a5a');R(zx+1,30,2,6,'#2a2a48');R(zx-4,36,3,1,'#1a1a28');R(zx+1,36,3,1,'#1a1a28');
    R(zx-5,22,10,9,'#4a64a0');R(zx-5,22,10,2,'#6a84c0');R(zx,23,1,6,'#e8ecff');P(zx-1,23,'#c03a4a');
    R(zx-12,23,8,2,'#7aa86a');R(zx-12,27,8,2,'#6a984a');R(zx-13,23,2,2,'#8ac47a');
    E(zx,17,4.6,5,'#8ab87a');E(zx-1,16,3.4,3.6,'#a8d49a');R(zx-3,16,2,2,'#fff');R(zx+1,16,2,2,'#fff');P(zx-2,17,'#c02030');P(zx+2,17,'#c02030');R(zx-2,21,4,1,'#3a1018');
    R(zx-5,8,10,6,'#8a90a8');R(zx-5,8,10,1,'#c8d0e8');R(zx-6,13,12,2,'#6a7088');
    K(45,9,'#fff3a8');K(3,12,'#fff3a8');
    return pxSvg(out(),W,H,2)}
  if(k==='cword'){const W=60,H=39,g=mk2(W,H),{P,R,L,E,S,D,out,K,PG}=g;
    for(let y=0;y<H;y++)R(0,y,W,1,y<20?'#232a68':'#1a1f55');
    const G=['#M#..R##','#O#..U##','#TABLE##','..#.#..#','#...##.#'];
    R(1,1,58,37,'#0b0d22');
    G.forEach((row,j)=>{for(let i=0;i<8;i++){const ch=row[i],x=2+i*7,y=2+j*7;if(ch==='#'){R(x,y,7,7,'#10143a');R(x,y+6,7,1,'#0b0d22');continue}
      const hl=j===2&&i>=1&&i<=5;R(x,y,7,7,hl?'#ffe9a8':'#fbf8ee');R(x,y,7,1,hl?'#fff3c8':'#fff');R(x,y+6,7,1,hl?'#e0c070':'#d8d4c0');R(x+6,y,1,7,hl?'#e0c070':'#d8d4c0');
      if(ch!=='.')txt(g,ch,x+2,y+1,'#10143a')}});
    [[1,0],[5,0],[1,2],[1,3]].forEach(([i,j])=>{P(2+i*7,2+j*7,'#d93a4e')});
    R(46,30,3,3,'#f2a0b0');L(49,31,58,22,'#ffd23f',2);L(50,32,59,23,'#e0a01a');PG([[44,36],[46,32],[49,35]],()=>'#e8cfa0');P(44,36,'#3a2a1a');
    K(58,3,'#ffe066');K(2,36,'#cfd8ff');
    return pxSvg(out(),W,H,2)}
  if(k==='arrow'){const W=60,H=39,{P,R,L,E,S,D,out,K,PG}=mk2(W,H);
    for(let y=0;y<H;y++)R(0,y,W,1,y<20?'#232a68':'#1a1f55');
    const cs=9,x0=3,y0=2;
    const T=[['C','c','L','L','L','L'],['L','L','L','C','L','c'],['c','L','L','L','L','L'],['L','L','C','L','c','L']];
    const FT={A:['.#.','#.#','###','#.#','#.#'],R:['##.','#.#','##.','#.#','#.#'],B:['##.','#.#','##.','#.#','##.'],E:['###','#..','##.','#..','###'],O:['###','#.#','#.#','#.#','###'],S:['.##','#..','###','..#','##.'],L:['#..','#..','#..','#..','###'],U:['#.#','#.#','#.#','#.#','###'],N:['#.#','###','###','#.#','#.#'],M:['#.#','###','###','#.#','#.#']};
    const lt=[['','','A','R','B','R'],['','','','','',''],['','','L','U','N','E'],['','','','','','']];
    for(let j=0;j<4;j++)for(let i=0;i<6;i++){const x=x0+i*cs,y=y0+j*cs,k2=T[j][i];
      if(k2==='C'||k2==='c'){R(x,y,cs-1,cs-1,'#2a3a98');R(x,y,cs-1,1,'#4a5ac8');R(x+1,y+2,cs-3,1,'#cfd8ff');R(x+1,y+4,cs-5,1,'#cfd8ff');R(x+1,y+6,cs-4,1,'#cfd8ff');
        PG([[x+cs-1,y+cs/2-2],[x+cs-1,y+cs/2+2],[x+cs+1,y+cs/2]],()=>'#ffe066');}
      else{R(x,y,cs-1,cs-1,'#f4f6ff');R(x,y,cs-1,1,'#fff');R(x,y+cs-2,cs-1,1,'#b8c0e8')}}
    const let2=[[2,0,'A'],[3,0,'R'],[4,0,'B'],[5,0,'R'],[1,1,'O'],[2,1,'S'],[0,2,'E'],[1,2,'L'],[2,2,'U'],[3,2,'N'],[4,2,'E'],[0,3,'B'],[1,3,'E'],[3,3,'M'],[5,3,'R']];
    let2.forEach(([i,j,ch])=>{const f=FT[ch];if(!f)return;const x=x0+i*cs+2,y=y0+j*cs+2;f.forEach((r,jj)=>{for(let ii=0;ii<3;ii++)if(r[ii]==='#')P(x+ii,y+jj,'#10143a')})});
    /* flèche vers le bas */
    PG([[x0+4*cs+3,y0+cs*1-1],[x0+4*cs+6,y0+cs*1-1],[x0+4*cs+4.5,y0+cs*1+2]],()=>'#ffe066');
    /* crayon */
    PG([[44,38],[54,22],[57,24],[47,40]],(x,y)=>x<50?'#ff9f4a':'#c8701c');PG([[44,38],[47,40],[43,42]],()=>'#f0d0a0');PG([[54,22],[57,24],[56,20],[55,20]],()=>'#ff7a8a');
    K(56,6,'#cfd8ff');K(2,36,'#ffe066');
    return pxSvg(out(),W,H,2)}
  if(k==='wsearch'){const W=60,H=39,g=mk2(W,H),{P,R,L,E,S,D,out,K,PG}=g;
    for(let y=0;y<H;y++)R(0,y,W,1,y<20?'#1c3a6a':'#142a50');
    const G=['STBAEOPL','MOTSRUIN','CAZTEDFG','VILLEPOH','NUAGEBYQ','FLEURZXK'];
    R(1,1,58,37,'#0b1a38');
    G.forEach((row,j)=>{for(let i=0;i<8;i++){const x=2+i*7,y=2+j*6,hl=j===1&&i<4;if(hl){R(x,y-1,7,7,'#ff9f2a');R(x,y-1,7,1,'#ffc060')}txt(g,row[i],x+2,y,hl?'#10143a':'#8aa8e0')}});
    R(2,1,28,1,'#ff9f2a');
    for(let a=0;a<6.283;a+=.03)for(let r=7.4;r<=9.2;r+=.5){P(43+Math.cos(a)*r,27+Math.sin(a)*r,r>8.6?'#6a4a1a':'#c8e4ff')}
    for(let a=3.3;a<4.6;a+=.05)P(43+Math.cos(a)*5.5,27+Math.sin(a)*5.5,'#fff');
    L(49,33,57,38,'#8a5a22',3);L(50,32,57,37,'#c88a42');
    K(58,4,'#ffe066');K(2,37,'#cfd8ff');
    return pxSvg(out(),W,H,2)}
  if(k==='sudoku'){const W=60,H=39,{P,R,L,E,S,D,out,K,PG}=mk2(W,H);const FT={A:['.#.','#.#','###','#.#','#.#'],B:['##.','#.#','##.','#.#','##.'],C:['###','#..','#..','#..','###'],E:['###','#..','##.','#..','###'],M:['#.#','###','###','#.#','#.#'],N:['#.#','###','###','#.#','#.#'],O:['###','#.#','#.#','#.#','###'],R:['##.','#.#','##.','#.#','#.#'],S:['.##','#..','###','..#','##.'],T:['###','.#.','.#.','.#.','.#.'],U:['#.#','#.#','#.#','#.#','###'],G:['###','#..','#.#','#.#','###'],D:['##.','#.#','#.#','#.#','##.'],I:['###','.#.','.#.','.#.','###'],L:['#..','#..','#..','#..','###'],1:['.#.','##.','.#.','.#.','###'],2:['##.','..#','.#.','#..','###'],3:['##.','..#','.#.','..#','##.'],4:['#.#','#.#','###','..#','..#'],5:['###','#..','##.','..#','##.'],6:['.##','#..','###','#.#','###'],7:['###','..#','.#.','.#.','.#.'],8:['###','#.#','###','#.#','###'],9:['###','#.#','###','..#','##.']};const gl=(ch,x,y,col)=>{const f=FT[ch];if(!f)return;f.forEach((r,jj)=>{for(let ii=0;ii<3;ii++)if(r[ii]==='#')P(x+ii,y+jj,col)})};
    for(let y=0;y<H;y++)R(0,y,W,1,y<20?'#232a68':'#1a1f55');
    const x0=6,y0=2,cs=4;
    for(let j=0;j<9;j++)for(let i=0;i<9;i++){const x=x0+i*cs,y=y0+j*cs;R(x,y,cs,cs,(Math.floor(i/3)+Math.floor(j/3))%2?'#dfe8ff':'#f4f6ff')}
    for(let k2=0;k2<=9;k2++){const c2=k2%3===0?'#10143a':'#9aa2d0';R(x0+k2*cs-(k2===9?1:0),y0,1,36+1,c2);R(x0,y0+k2*cs-(k2===9?1:0),36+1,1,c2)}
    const G=[[5,3,0,0,7,0,0,0,0],[6,0,0,1,9,5,0,0,0],[0,9,8,0,0,0,0,6,0],[8,0,0,0,6,0,0,0,3],[4,0,0,8,0,3,0,0,1],[7,0,0,0,2,0,0,0,6],[0,6,0,0,0,0,2,8,0],[0,0,0,4,1,9,0,0,5],[0,0,0,0,8,0,0,7,9]];
    for(let j=0;j<9;j++)for(let i=0;i<9;i++){const v=G[j][i];if(!v)continue;const x=x0+i*cs+1,y=y0+j*cs;P(x+1,y+1,'#10143a');P(x,y+1,v%2?'#10143a':'#2a5ad8');P(x+1,y+2,v>4?'#10143a':'#2a5ad8')}
    R(x0+4*cs,y0+4*cs,cs,cs,'#ffe066');P(x0+4*cs+1,y0+4*cs+1,'#2a5ad8');P(x0+4*cs+2,y0+4*cs+2,'#2a5ad8');
    PG([[46,34],[56,18],[59,20],[49,36]],(x,y)=>x<52?'#ffd23f':'#e0a21a');PG([[46,34],[49,36],[45,38]],()=>'#f0d0a0');PG([[56,18],[59,20],[58,16],[57,16]],()=>'#ff7a8a');P(45,38,'#10143a');
    gl('9',44,6,'#ffe066');gl('4',49,6,'#cfd8ff');gl('7',44,13,'#cfd8ff');gl('2',49,13,'#ffe066');K(54,3,'#cfd8ff');K(2,36,'#ffe066');
    return pxSvg(out(),W,H,2)}
  if(k==='slide'){const W=60,H=39,{P,R,L,E,S,D,out,K,PG}=mk2(W,H);const FT={1:['.#.','##.','.#.','.#.','###'],2:['##.','..#','.#.','#..','###'],3:['##.','..#','.#.','..#','##.'],4:['#.#','#.#','###','..#','..#'],5:['###','#..','##.','..#','##.'],6:['.##','#..','###','#.#','###'],7:['###','..#','.#.','.#.','.#.'],8:['###','#.#','###','#.#','###']};
    for(let y=0;y<H;y++)R(0,y,W,1,y<20?'#232a68':'#1a1f55');
    R(6,3,48,34,'#10143a');R(7,4,46,32,'#0b0d22');
    const cols=['#e0455a','#ff9f4a','#ffd23f','#4be07a','#4be0c8','#58a8ff','#a07aff','#e07acb'];let n=0;
    for(let j=0;j<3;j++)for(let i=0;i<3;i++){if(j===2&&i===2)continue;const x=9+i*14,y=6+j*10,col=cols[n];R(x,y+1,13,9,'#10143a');R(x,y,13,9,col);R(x,y,13,2,'#ffffff55'.length?'#ffffff':'#fff');R(x,y+7,13,2,'rgba(0,0,0,.25)');R(x,y,1,9,'rgba(255,255,255,.4)');n++;const f=FT[n];f.forEach((r,jj)=>{for(let ii=0;ii<3;ii++)if(r[ii]==='#')P(x+5+ii,y+2+jj,'#10143a')})}
    R(37,26,13,9,'#141944');R(37,26,13,1,'#0b0d22');L(46,29,41,32,'#4be0c8');L(41,32,43,32,'#4be0c8');L(41,32,41,30,'#4be0c8');
    K(3,5,'#ffe066');K(56,34,'#cfd8ff');
    return pxSvg(out(),W,H,2)}
  if(k==='cats'){const W=60,H=39,{P,R,L,E,S,D,out,K,PG}=mk2(W,H);
    const mix=(a,b,t)=>{const h=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16));const x=h(a),y=h(b);return '#'+x.map((v,i)=>Math.round(v+(y[i]-v)*t).toString(16).padStart(2,'0')).join('')};
    for(let y=0;y<H;y++)R(0,y,W,1,mix('#1b1546','#3a2d78',y/H));
    [[4,3],[9,9],[27,2],[40,7],[2,18],[56,17],[33,13]].forEach(([x,y])=>P(x,y,'#fff6c8'));K(46,3,'#ffe9a8');K(6,26,'#cdb8ff');
    E(51,6,4.2,4.2,'rgba(255,240,170,.28)');E(51,6,3.2,3.2,'#fff3c0');E(52.6,5,2.8,2.8,'#2b2163');
    /* grande zone de jeu a droite */
    const ZC=['#ffb3a7','#ffd88a','#92c8ff','#c6e7a1'],Z=[0,0,1,2,0,1,2,3,3],bx=32,by=12,cs=8;
    R(bx-1,by-1,3*cs+3,3*cs+3,'#0f0b2a');
    for(let j=0;j<3;j++)for(let i=0;i<3;i++){const x=bx+i*cs,y=by+j*cs,c=ZC[Z[j*3+i]];R(x,y,cs-1,cs-1,c);R(x,y,cs-1,1,'rgba(255,255,255,.45)')}
    const mc=(cx,cy)=>{E(cx,cy+1,3.2,2.6,'#2e2552');P(cx-3,cy-2,'#2e2552');P(cx-3,cy-1,'#2e2552');P(cx+3,cy-2,'#2e2552');P(cx+3,cy-1,'#2e2552');P(cx-1,cy,'#ffe066');P(cx+1,cy,'#ffe066');P(cx,cy+1,'#ff8fb0')};
    mc(bx+2*cs+3,by+3);mc(bx+cs+3,by+2*cs+3);
    const xx=(cx,cy)=>{L(cx-2,cy-2,cx+2,cy+2,'#14102e');L(cx+2,cy-2,cx-2,cy+2,'#14102e')};xx(bx+3,by+2*cs+3);xx(bx+3,by+cs+3);
    /* grand chat endormi a gauche */
    const fur=['#7a68c8','#5a4a9e','#3a2f70','#241d4a'];
    L(24,34,28,32,'#3a2f70',2);L(28,32,29,28,'#3a2f70',2);L(29,28,27,25,'#5a4a9e',2);P(27,24,'#7a68c8');
    S(14,29,10,8,fur[0],fur[1],fur[2],fur[3]);
    E(14,31,5,5,'#8a78d8');E(14,31,3.6,3.8,'#a090ec');
    E(9,36.5,3.4,2,'#7a68c8');E(19,36.5,3.4,2,'#7a68c8');P(8,37,'#241d4a');P(10,37,'#241d4a');P(18,37,'#241d4a');P(20,37,'#241d4a');
    PG([[6,12],[7,3],[13,9]],()=>'#3a2f70');PG([[22,12],[21,3],[15,9]],()=>'#3a2f70');
    PG([[7.5,10.5],[8,6],[11.5,9]],()=>'#ff9fb8');PG([[20.5,10.5],[20,6],[16.5,9]],()=>'#ff9fb8');
    S(14,17,9,7.4,fur[0],fur[1],fur[2],fur[3]);
    E(14,20,5.5,3.5,'#a090ec');
    for(const sx of[-1,1]){const ex=14+sx*4.2;P(ex-1.5,17,'#ffe9a8');P(ex-.5,18,'#ffe9a8');P(ex+.5,18,'#ffe9a8');P(ex+1.5,17,'#ffe9a8')}
    P(10,21,'#ff9fb8');P(9,21,'#ff9fb8');P(19,21,'#ff9fb8');P(20,21,'#ff9fb8');
    P(13,20,'#ff7aa0');P(14,20,'#ff7aa0');P(15,20,'#ff7aa0');P(14,21,'#ff7aa0');P(13,22,'#241d4a');P(15,22,'#241d4a');P(14,21.5,'#241d4a');
    L(1,19,7,20,'#ece6ff');L(1,23,7,21,'#ece6ff');L(27,19,21,20,'#ece6ff');L(27,23,21,21,'#ece6ff');
    P(11,13,'#9a88e8');P(12,12,'#9a88e8');P(16,12,'#9a88e8');P(17,13,'#9a88e8');
    const z=(x,y,c)=>{R(x,y,3,1,c);P(x+2,y+1,c);P(x+1,y+2,c);R(x,y+3,3,1,c)};z(23,4,'#ffffff');z(27,1,'#cfe0ff');
    K(3,3,'#ffd6a0');K(57,36,'#fff0a0');
    return pxSvg(out(),W,H,2)}
  if(k==='link'){const W=60,H=39,{P,R,L,E,S,D,out,K,PG}=mk2(W,H);
    const mix=(a,b,t)=>{const h=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16));const x=h(a),y=h(b);return '#'+x.map((v,i)=>Math.round(v+(y[i]-v)*t).toString(16).padStart(2,'0')).join('')};
    for(let y=0;y<H;y++)R(0,y,W,1,mix('#120f36','#2c2470',y/H));
    [[2,3],[57,5],[3,20],[58,24],[1,34],[56,36],[30,0]].forEach(([x,y])=>P(x,y,'#cfd6ff'));
    const X0=9,Y0=2,CS=7,CW=6,CH=5;
    R(X0-2,Y0-1,CW*CS+4,CH*CS+2,'#07081f');R(X0-1,Y0,CW*CS+2,CH*CS,'#5a5fc0');R(X0-1,Y0,CW*CS+2,1,'#9aa2ff');R(X0-1,Y0,1,CH*CS,'#8088f0');R(X0-1,Y0+CH*CS-1,CW*CS+2,1,'#33368a');R(X0+CW*CS,Y0,1,CH*CS,'#33368a');
    for(let r=0;r<CH;r++)for(let c=0;c<CW;c++)R(X0+c*CS,Y0+r*CS,CS,CS,(r+c)%2?'#0e1136':'#141948');
    for(let i=0;i<=CW;i++)if(i>0&&i<CW)R(X0+i*CS,Y0,1,CH*CS,'#232a72');for(let j=1;j<CH;j++)R(X0,Y0+j*CS,CW*CS,1,'#232a72');
    const cx=c=>X0+c*CS+3,cy=r=>Y0+r*CS+3;
    const C={r:['#ff6a6a','#ffb0b0','#b02a3a'],b:['#4a8dff','#a8ccff','#1f4aa8'],y:['#ffd24a','#fff0a0','#b8861a'],g:['#4be07a','#b0ffc8','#1f8a48'],p:['#ff8ad8','#ffd0f0','#b0407f'],o:['#ff9f4a','#ffd2a0','#b0561a']};
    const path=(col,cells,tint)=>{for(let i=1;i<cells.length;i++){const[a,b]=cells[i-1],[c2,d]=cells[i];if(tint){R(X0+a*CS+1,Y0+b*CS+1,CS-1,CS-1,tint);R(X0+c2*CS+1,Y0+d*CS+1,CS-1,CS-1,tint)}}
      for(let i=1;i<cells.length;i++){const[a,b]=cells[i-1],[c2,d]=cells[i];L(cx(a)+1,cy(b)+1,cx(c2)+1,cy(d)+1,col[2],2);L(cx(a),cy(b),cx(c2),cy(d),col[0],2);L(cx(a),cy(b),cx(c2),cy(d),col[1],1)}
      for(const[a,b]of[cells[0],cells[cells.length-1]]){E(cx(a)+1,cy(b)+1,3.4,3.4,'#06071a');S(cx(a)+.5,cy(b)+.5,3.2,3.2,col[1],col[0],col[2],'#fff')}};
    path(C.r,[[0,0],[1,0],[2,0],[2,1]],'#2a1020');path(C.b,[[3,0],[4,0],[5,0],[5,1],[5,2]],'#10204a');path(C.y,[[0,1],[1,1],[1,2],[0,2],[0,3]],'#2f2810');path(C.g,[[3,1],[4,1],[4,2],[3,2],[2,2]],'#0e3020');path(C.p,[[1,3],[2,3],[3,3],[4,3],[5,3]],'#34143a');path(C.o,[[0,4],[1,4],[2,4],[3,4],[4,4],[5,4]],'#3a2210');
    K(5,10,'#ffd6a0');K(55,14,'#9ad4ff');K(54,31,'#ffd0f0');
    return pxSvg(out(),W,H,2)}
  if(k==='seq'){const W=60,H=39,{P,R,L,E,S,D,out,K,PG}=mk2(W,H);
    const mix=(a,b,t)=>{const h=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16));const x=h(a),y=h(b);return '#'+x.map((v,i)=>Math.round(v+(y[i]-v)*t).toString(16).padStart(2,'0')).join('')};
    for(let y=0;y<H;y++)R(0,y,W,1,mix('#0f1840','#2a4492',y/H));
    for(let x=0;x<W;x+=6)R(x,0,1,H,'rgba(150,180,255,.07)');for(let y=2;y<H;y+=6)R(0,y,W,1,'rgba(150,180,255,.07)');
    [[3,3],[56,2],[4,35],[57,34],[29,1],[21,37],[40,36]].forEach(([x,y])=>P(x,y,'#cfe0ff'));
    const G={'2':['###','..#','###','#..','###'],'4':['#.#','#.#','###','..#','..#'],'8':['###','#.#','###','#.#','###'],'?':['###','..#','.##','...','.#.']};
    const tile=(x,ch,gold)=>{const y=15;R(x+1,y+19,11,2,'rgba(0,0,10,.5)');R(x,y,13,19,'#05071c');
      for(let r=0;r<17;r++)R(x+1,y+1+r,11,1,gold?mix('#6a5014','#3a2a08',r/17):mix('#3a4ab8','#1a2268',r/17));
      R(x+1,y+1,11,1,gold?'#fff0b0':'#9aaaff');R(x+1,y+1,1,17,gold?'#e8b83a':'#6a7ae8');R(x+11,y+2,1,16,gold?'#7a5a10':'#141a5a');R(x+1,y+17,11,1,gold?'#6a4a0a':'#10164a');
      G[ch].forEach((row,j)=>{for(let i=0;i<3;i++)if(row[i]==='#'){R(x+3+i*2,y+4+j*2,2,2,gold?'#ffe27a':'#ffffff');R(x+3+i*2,y+4+j*2,2,1,gold?'#fff6c8':'#d8e4ff')}});
      if(gold){for(let q=0;q<13;q+=3){P(x+q,y,'#ffd24a');P(x+q,y+18,'#ffd24a')}}};
    [2,16,30,44].forEach((x,i)=>tile(x,['2','4','8','?'][i],i===3));
    const lab={'x':['#.#','.#.','#.#'],'2':G['2']};
    [8,22,36].forEach(cx=>{for(let u=0;u<=1.001;u+=.04){const x=cx+u*14,y=13-6*Math.sin(Math.PI*u);P(x,y,'#9ad4ff');P(x,y+1,'#4a8ad0')}
      P(cx+14,13,'#9ad4ff');P(cx+13,12,'#9ad4ff');P(cx+15,12,'#9ad4ff');P(cx+12,11,'#9ad4ff');P(cx+16,11,'#9ad4ff');
      const lx=cx+3;lab.x.forEach((r,j)=>{for(let i=0;i<3;i++)if(r[i]==='#')P(lx+i,1+j+1,'#ffd24a')});G['2'].forEach((r,j)=>{for(let i=0;i<3;i++)if(r[i]==='#')P(lx+4+i,j,'#ffd24a')})});
    K(56,24,'#ffe9a8');K(53,12,'#fff0b0');K(8,36,'#9ad4ff');
    return pxSvg(out(),W,H,2)}
  if(k==='dom'){const W=60,H=39,{P,R,L,E,S,D,out,K,PG}=mk2(W,H);
    const mix=(a,b,t)=>{const h=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16));const x=h(a),y=h(b);return '#'+x.map((v,i)=>Math.round(v+(y[i]-v)*t).toString(16).padStart(2,'0')).join('')};
    for(let y=0;y<H;y++)R(0,y,W,1,mix('#0f4a30','#093020',Math.abs(y-17)/22));
    for(let y=0;y<H;y+=2)for(let x=(y/2)%2;x<W;x+=2)P(x,y,'#14583a');
    E(30,18,22,14,'rgba(120,255,170,.05)');
    R(0,0,W,2,'#7a4418');R(0,H-2,W,2,'#4a2810');R(0,0,2,H,'#6a3a14');R(W-2,0,2,H,'#4a2810');R(0,0,W,1,'#b8742c');R(2,2,W-4,1,'#05180f');
    const PPOS={1:[[1,1]],2:[[0,0],[2,2]],3:[[0,0],[1,1],[2,2]],4:[[0,0],[2,0],[0,2],[2,2]],5:[[0,0],[2,0],[1,1],[0,2],[2,2]],6:[[0,0],[2,0],[0,1],[2,1],[0,2],[2,2]]};
    const pips=(x,y,n)=>{(PPOS[n]||[]).forEach(([a,b])=>{R(x+2+a*3,y+2+b*3,2,2,'#1a1428');P(x+2+a*3,y+2+b*3,'#4a4468')})};
    const dom=(x,y,a,b,vert,glow)=>{const w=vert?12:24,h=vert?24:12;R(x+2,y+2,w,h,'rgba(0,0,0,.4)');R(x+1,y+1,w,h,'rgba(0,0,0,.25)');
      R(x,y,w,h,'#2a2430');for(let r=0;r<h-2;r++)R(x+1,y+1+r,w-2,1,mix('#fbf6e6','#d8cfb0',r/(h-2)));
      R(x+1,y+1,w-2,1,'#ffffff');R(x+1,y+1,1,h-2,'#fffdf0');R(x+w-2,y+2,1,h-3,'#c0b698');R(x+1,y+h-2,w-2,1,'#b0a688');
      if(glow){R(x,y,w,1,'#ffd24a');R(x,y+h-1,w,1,'#ffd24a');R(x,y,1,h,'#ffd24a');R(x+w-1,y,1,h,'#ffd24a')}
      if(vert){R(x+2,y+12,w-4,1,'#8a8470');R(x+2,y+13,w-4,1,'#fffdf0');pips(x,y,a);pips(x,y+12,b);E(x+6,y+12,1.4,1.4,'#c8a028');P(x+6,y+12,'#fff0a0')}
      else{R(x+12,y+2,1,h-4,'#8a8470');R(x+13,y+2,1,h-4,'#fffdf0');pips(x,y,a);pips(x+12,y,b);E(x+12,y+6,1.4,1.4,'#c8a028');P(x+12,y+6,'#fff0a0')}};
    dom(6,6,6,3);dom(30,6,3,5,false,true);dom(3,22,2,4);dom(27,22,4,6,false,true);
    K(55,22,'#bff5d0');K(56,8,'#ffe9a8');K(54,33,'#bff5d0');
    return pxSvg(out(),W,H,2)}
  if(k==='farm'){const W=60,H=39,{P,R,L,E,S,D,out,K,PG}=mk2(W,H);
    const mix=(a,b,t)=>{const h=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16));const x=h(a),y=h(b);return '#'+x.map((v,i)=>Math.round(v+(y[i]-v)*t).toString(16).padStart(2,'0')).join('')};
    for(let y=0;y<H;y++)R(0,y,W,1,mix('#5ab4f0','#ffd8a0',Math.pow(y/24,1.3)>1?1:Math.pow(y/24,1.3)));
    for(let a=0;a<360;a+=30){const an=a*Math.PI/180;L(50+Math.cos(an)*9,8+Math.sin(an)*9,50+Math.cos(an)*12,8+Math.sin(an)*12,'#fff0a0')}E(50,8,6,6,'#ffe066');E(50,8,4.6,4.6,'#fff6b8');
    [[8,6,5],[20,4,4],[38,10,4]].forEach(([x,y,w])=>{R(x,y,w*2,2,'rgba(255,255,255,.85)');R(x+2,y-1,w,1,'rgba(255,255,255,.85)')});
    E(14,30,26,9,'#4aa84a');E(46,31,24,8,'#58bc52');R(0,29,W,10,'#4aa84a');
    // grange
    R(5,17,18,13,'#05071c');R(6,18,16,12,'#c8342c');for(let x=6;x<22;x+=3)R(x,18,1,12,'#a82a22');
    for(let r=0;r<8;r++)R(4+r,17-r*0,0,0,'#000');
    for(let r=0;r<8;r++){R(6-1+r,17-r,16-2*r+2,1,mix('#7a3a2a','#a85a3a',r/8))}
    R(5,17,18,1,'#4a1a14');R(11,22,6,8,'#f4f0e0');R(12,23,4,6,'#c8342c');L(12,23,15,28,'#f4f0e0');L(15,23,12,28,'#f4f0e0');R(13,19,2,2,'#ffe066');
    R(24,12,6,18,'#05071c');for(let y=13;y<30;y++)R(25,y,4,1,mix('#e8ecf4','#a8b0c8',(y-13)/17));E(27,13,3.2,3.2,'#c8342c');R(25,21,4,1,'#8a90a8');R(25,25,4,1,'#8a90a8');
    // champ
    for(let r=0;r<4;r++){const y=32+r*2;R(0,y,W,1,r%2?'#d8a82a':'#c8942a');for(let x=2+r;x<W;x+=4){R(x,y-2,1,3,'#f0c84a');P(x,y-3,'#ffe27a')}}
    for(let x=34;x<58;x+=6){R(x,27,1,5,'#8a5a2a');}R(34,28,24,1,'#a8703a');R(34,30,24,1,'#a8703a');
    E(47,26,3,2.4,'#f4f0e0');P(49,24,'#c8342c');P(45,27,'#ffe066');
    E(56,21,4.4,4.2,'#1f7a34');E(55,20,3.2,3,'#3a9a48');E(54,19,1.6,1.4,'#6ac060');R(56,25,2,5,'#6a4a2a');R(56,25,1,5,'#8a6a3a');P(57,20,'#e04a4a');P(54,22,'#e04a4a');P(58,23,'#e04a4a');
    R(14,5,1,5,'#4a1a14');L(12,7,17,7,'#ffd24a');P(17,6,'#ffd24a');P(17,8,'#ffd24a');P(11,7,'#ffd24a');
    for(let r=0;r<7;r+=2)for(let x=7+((r/2)%2);x<21;x+=3)P(x,17-r-1,'#5a2a1e');
    R(5,16,18,1,'#e8c8a8');L(11,22,16,22,'#8a2018');R(13,22,2,8,'#c8342c');
    P(26,11,'#ff9a8a');P(27,10,'#ffc0b0');
    R(31,26,5,4,'#d8a838');R(31,26,5,1,'#f4d878');R(31,29,5,1,'#a8782a');L(32,27,34,27,'#b8882a');L(32,28,35,28,'#b8882a');
    [[8,33],[22,34],[40,33],[52,35],[14,36]].forEach(([x,y])=>{R(x,y,1,3,'#2f8a3a');E(x,y-1,1.6,1.6,'#ffd24a');P(x,y-1,'#6a3a14');P(x-2,y-1,'#ffe27a');P(x+2,y-1,'#ffe27a')});
    [2,12,26,33,44,58].forEach(x=>{R(x,28,1,2,'#2f8a3a');P(x+1,29,'#2f8a3a')});
    [[2,32,'#ff7ac8'],[27,35,'#fff'],[46,37,'#ff7ac8']].forEach(([x,y,c])=>{P(x,y,c);P(x-1,y+1,'#2f8a3a')});
    P(36,4,'#3a3a50');P(37,5,'#3a3a50');P(38,4,'#3a3a50');P(30,8,'#3a3a50');P(31,9,'#3a3a50');P(32,8,'#3a3a50');
    P(40,23,'#ff7ac8');P(41,22,'#ff7ac8');P(41,24,'#ff7ac8');P(42,23,'#ff7ac8');P(41,23,'#3a2a50');
    L(44,26,50,26,'#f4f0e0');E(49,25,2.4,2,'#fff');P(51,24,'#c8342c');P(52,25,'#ffa83a');P(46,28,'#ffa83a');P(48,28,'#ffa83a');
    K(38,19,'#fff6b8');K(56,22,'#ffe9a8');
    return pxSvg(out(),W,H,2)}
  if(k==='dig'){const W=60,H=39,{P,R,L,E,S,D,out,K,PG}=mk2(W,H);
    const mix=(a,b,t)=>{const h=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16));const x=h(a),y=h(b);return '#'+x.map((v,i)=>Math.round(v+(y[i]-v)*t).toString(16).padStart(2,'0')).join('')};
    for(let y=0;y<H;y++)R(0,y,W,1,mix('#5a4636','#1c1428',y/H));
    for(let i=0;i<70;i++){const x=(i*37)%W,y=(i*53)%H;P(x,y,i%3?'#3a2c22':'#7a6652')}
    R(0,0,W,5,'#5ab4f0');for(let x=0;x<W;x++)R(x,4,1,2,x%3?'#4aa84a':'#5cc058');R(0,6,W,2,'#6a4a2a');
    R(34,0,3,8,'#7a5a3a');R(40,0,3,8,'#7a5a3a');R(33,0,11,2,'#a07a4a');E(38.5,2,2.6,2.6,'#9aa0b8');E(38.5,2,1.2,1.2,'#2a2a40');
    R(36,8,5,24,'#2a1a14');R(37,8,3,24,'#1a0f0a');
    R(6,22,30,7,'#1a0f1a');R(6,22,30,1,'#3a2a3a');for(let x=8;x<36;x+=7){R(x,22,2,7,'#7a5a3a');R(x-1,21,4,1,'#a07a4a')}
    E(14,25,3.4,3.4,'rgba(255,200,90,.3)');R(13,24,3,4,'#ffb83a');R(13,24,3,1,'#fff0a0');R(14,22,1,2,'#9aa0b8');
    R(10,29,18,1,'#6a6a88');R(12,26,9,3,'#8a5a3a');R(12,26,9,1,'#b88a5a');E(14,30,1.4,1.4,'#c8c8d8');E(19,30,1.4,1.4,'#c8c8d8');for(let x=13;x<20;x+=2)P(x,25,'#9ad4ff');P(16,25,'#ff7ac8');
    // grappe de gemmes
    const gem=(x,y,w,h,c1,c2)=>{for(let j=0;j<h;j++){const hw=Math.round((w/2)*(j<h*.4?(j+1)/(h*.4):1-(j-h*.4)/(h*.6)*.9));R(x-hw,y+j,hw*2,1,j<h*.3?c1:c2)}};
    gem(48,32,10,12,'#c8f4ff','#2fa8e0');gem(54,34,7,8,'#ffc0ee','#e04aa8');gem(42,35,6,6,'#c8ffd8','#2fc878');
    L(48,26,48,30,'#e8fcff');P(46,29,'#fff');P(49,28,'#fff');
    // pioche
    L(52,6,36,20,'#8a5a2a',2);L(52,5,36,19,'#b88a5a');
    for(let a=-1.2;a<=-.3;a+=.1){P(52+Math.cos(a)*10+2,10+Math.sin(a)*10*1.4+10,'#c8ccd8')}
    L(46,7,58,10,'#9aa0b8',3);L(46,6,58,9,'#d8dcec');
    [[3,11],[5,12],[4,13],[7,10],[8,15],[2,16]].forEach(([x,y])=>P(x,y,'#ffd24a'));[[12,12],[13,13],[16,10],[20,15],[26,13]].forEach(([x,y])=>{P(x,y,'#15101c');P(x+1,y,'#15101c')});
    L(21,12,27,12,'#e8e0c8');E(21,11.5,1.3,1.3,'#e8e0c8');E(21,12.5,1.3,1.3,'#e8e0c8');E(27,11.5,1.3,1.3,'#e8e0c8');E(27,12.5,1.3,1.3,'#e8e0c8');
    L(28,8,28,21,'#6a5a48');R(27,20,3,3,'#3a3a50');E(28.5,22,3.6,3.6,'rgba(255,190,80,.25)');R(27,21,3,3,'#ffb83a');R(27,21,3,1,'#fff0a0');
    for(let x=7;x<35;x+=3)R(x,30,2,1,'#5a3a22');R(7,29,29,1,'#8a8aa8');
    E(11,31,1.8,1.8,'#2a2a40');E(11,31,1,1,'#9aa0b8');E(19,31,1.8,1.8,'#2a2a40');E(19,31,1,1,'#9aa0b8');
    [[5,26],[9,34]].forEach(([x,y])=>{R(x,y,2,2,'#ffd24a');P(x,y,'#fff6c0')});
    const gem2=(x,y,w,h,c1,c2)=>{for(let j=0;j<h;j++){const hw=Math.round((w/2)*(j<h*.4?(j+1)/(h*.4):1-(j-h*.4)/(h*.6)*.9));R(x-hw,y+j,hw*2,1,j<h*.3?c1:c2)}};
    gem2(4,35,7,7,'#fff3b0','#e8a020');gem2(11,36,5,5,'#ffe9a8','#d89018');
    [[23,17],[44,15],[30,27],[56,25],[2,30],[40,28]].forEach(([x,y])=>P(x,y,'#8a7a66'));
    P(38,14,'#9ad4ff');P(38,17,'#9ad4ff');K(48,22,'#c8f4ff');
    K(33,20,'#fff0a0');K(56,36,'#c8f4ff');K(4,12,'#ffe9a8');
    return pxSvg(out(),W,H,2)}
  if(k==='fact'){const W=60,H=39,{P,R,L,E,S,D,out,K,PG}=mk2(W,H);
    const mix=(a,b,t)=>{const h=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16));const x=h(a),y=h(b);return '#'+x.map((v,i)=>Math.round(v+(y[i]-v)*t).toString(16).padStart(2,'0')).join('')};
    for(let y=0;y<H;y++)R(0,y,W,1,mix('#2a1a5a','#c8603a',Math.pow(y/H,1.6)));
    [[3,3],[20,2],[40,4],[56,10],[10,9],[34,12]].forEach(([x,y])=>P(x,y,'#f4e8ff'));
    // fumée
    [[9,6,3],[12,3,3.5],[16,1,3]].forEach(([x,y,r])=>E(x,y,r,r*.8,'rgba(230,220,255,.55)'));[[26,7,2.6],[29,4,3],[33,2,2.6]].forEach(([x,y,r])=>E(x,y,r,r*.8,'rgba(230,220,255,.5)'));
    // cheminées
    for(let y=8;y<17;y++){const b=Math.floor((y-8)/3)%2;R(7,y,5,1,b?'#f4f0ff':'#d8384a');R(7,y,1,1,'#fff');R(11,y,1,1,'#7a1a2a')}R(6,7,7,2,'#4a3a58');
    for(let y=9;y<17;y++){const b=Math.floor((y-9)/3)%2;R(24,y,5,1,b?'#f4f0ff':'#d8384a');R(24,y,1,1,'#fff');R(28,y,1,1,'#7a1a2a')}R(23,8,7,2,'#4a3a58');
    // toit en dents de scie
    for(let k=0;k<3;k++){const x=4+k*10;for(let r=0;r<6;r++)R(x,17-r,r+4>10?10:r+4,1,mix('#7a8098','#4a5070',r/6));R(x,17,10,1,'#2a2e48')}
    // bâtiment
    R(3,17,32,17,'#05071c');for(let y=18;y<33;y++){R(4,y,30,1,mix('#c8503a','#8a3226',(y-18)/15))}
    for(let y=21;y<33;y+=4)for(let x=4;x<34;x+=6)R(x+((y/4)%2?3:0),y,3,1,'#6a2018');
    R(4,18,30,1,'#e8806a');
    for(let k=0;k<3;k++)for(let r=0;r<2;r++){if(k===1&&r===1)continue;const x=7+k*9,y=20+r*6;R(x,y,6,4,'#2a1a10');R(x+1,y+1,4,2,'#ffe066');R(x+1,y+1,4,1,'#fff6c0')}
    R(14,28,8,6,'#2a1a10');R(15,29,6,5,'#5a3a22');R(20,31,1,1,'#ffd24a');
    // sol + tapis
    R(0,34,W,5,'#241a3a');R(0,34,W,1,'#4a3a68');R(0,35,W,2,'#3a3a52');for(let x=0;x<W;x+=4)P(x+1,36,'#6a6a88');
    [[5,33],[16,33],[40,33]].forEach(([x,y])=>{E(x+1,y+.5,2.4,1.8,'#b8860b');E(x+1,y,2.4,1.8,'#ffd24a');P(x,y-1,'#fff6c0')});
    // grosse pièce
    const cx=47,cy=21;E(cx+1,cy+1,11,11,'#1a0a30');E(cx,cy,11,11,'#8a5a08');E(cx,cy,10,10,'#e0a41c');
    for(let a=0;a<360;a+=15){const an=a*Math.PI/180;P(cx+Math.cos(an)*9.2,cy+Math.sin(an)*9.2,a%30?'#ffe27a':'#b8860b')}
    E(cx,cy,7.6,7.6,'#c88a10');E(cx,cy,6.8,6.8,'#ffd24a');
    for(let a=200;a<=260;a+=8){const an=a*Math.PI/180;P(cx+Math.cos(an)*5.6,cy+Math.sin(an)*5.6,'#fff6c0')}
    const star=[];for(let q=0;q<10;q++){const an=-Math.PI/2+q*Math.PI/5,r=q%2?2.2:5;star.push([cx+Math.cos(an)*r,cy+1+Math.sin(an)*r])}
    for(let y=cy-5;y<=cy+7;y++)for(let x=cx-6;x<=cx+6;x++){let ins=false;for(let a=0,b=9;a<10;b=a++){const[xi,yi]=star[a],[xj,yj]=star[b];if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)ins=!ins}if(ins)P(x,y,'#b8760a')}
    P(cx-1,cy-1,'#e8a41c');
    // engrenage
    const gx=54,gy=7;E(gx,gy,4,4,'#8a90b0');for(let a=0;a<360;a+=45){const an=a*Math.PI/180;R(gx+Math.cos(an)*5-1,gy+Math.sin(an)*5-1,2,2,'#8a90b0')}E(gx,gy,2,2,'#2a1a5a');P(gx-2,gy-2,'#c8d0f0');
    for(let x=2;x<58;x+=2)P(x,38,x%4?'#6a5a88':'#8a7aa8');
    [[20,31],[27,31],[48,35],[34,33]].forEach(([x,y])=>{E(x+1,y+.5,2.4,1.8,'#b8860b');E(x+1,y,2.4,1.8,'#ffd24a');P(x,y-1,'#fff6c0')});
    const gx2=24,gy2=5;E(gx2,gy2,3,3,'#a8aed0');for(let a=0;a<360;a+=60){const an=a*Math.PI/180;R(gx2+Math.cos(an)*4-1,gy2+Math.sin(an)*4-1,2,2,'#a8aed0')}E(gx2,gy2,1.3,1.3,'#2a1a5a');
    [[58,3],[44,2],[12,12],[2,14]].forEach(([x,y])=>P(x,y,'#ffd9ff'));
    for(let i=0;i<6;i++)P(34+i*2,26+(i%2),'#ffe27a');
    R(36,17,4,1,'#4a3a58');R(37,18,2,2,'#5a4a68');
    K(40,10,'#ffe9a8');K(57,30,'#ffe9a8');K(36,30,'#fff0a0');
    return pxSvg(out(),W,H,2)}
  if(k==='riddle'){const W=60,H=39,{P,R,L,E,S,D,out,K,PG}=mk2(W,H);
    const mix=(a,b,t)=>{const h=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16));const x=h(a),y=h(b);return '#'+x.map((v,i)=>Math.round(v+(y[i]-v)*t).toString(16).padStart(2,'0')).join('')};
    for(let y=0;y<H;y++)R(0,y,W,1,mix('#160c44','#3c2280',y/H));
    [[3,3],[30,2],[56,3],[3,22],[31,37],[57,36],[28,26],[14,38]].forEach(([x,y])=>P(x,y,'#e8d8ff'));K(33,9,'#9ad4ff');K(4,33,'#ffe9a8');K(57,20,'#ffe9a8');
    const cx=19,cy=15;
    for(let a=150;a<=390;a+=30){const an=a*Math.PI/180;L(cx+Math.cos(an)*13.5,cy+Math.sin(an)*13.5,cx+Math.cos(an)*17,cy+Math.sin(an)*17,a%60===0?'#ffb83a':'#ffe066')}
    E(cx,cy,11.5,11.5,'#6a4a10');
    for(let y=-10;y<=10;y++){const hw=Math.floor(Math.sqrt(100-y*y+.5));R(cx-hw,cy+y,hw*2+1,1,mix('#fff6b8','#ffae28',(y+10)/20))}
    for(let a=195;a<=255;a+=6){const an=a*Math.PI/180;P(cx+Math.cos(an)*7.6,cy+Math.sin(an)*7.6,'#ffffff')}P(cx-6,cy-5,'#fff');P(cx-5,cy-6,'#fff');
    L(cx-4,cy+8,cx-3,cy+1,'#c8780a');L(cx+4,cy+8,cx+3,cy+1,'#c8780a');
    [[-3,1],[-2,-1],[-1,1],[0,-1],[1,1],[2,-1],[3,1]].forEach(([x,y],j,a)=>{if(j)L(cx+a[j-1][0],cy+a[j-1][1],cx+x,cy+y,'#ff7a18')});
    P(cx,cy-1,'#fff2c0');
    R(cx-5,cy+10,10,3,'#c8c0d8');R(cx-5,cy+10,10,1,'#f4f0ff');R(cx-4,cy+13,8,2,'#8a84a8');R(cx-5,cy+15,10,2,'#c8c0d8');R(cx-5,cy+15,10,1,'#f4f0ff');R(cx-4,cy+17,8,2,'#8a84a8');R(cx-2,cy+19,4,2,'#4a4660');
    const sx=37,sy=5;
    R(sx+1,sy+4,18,26,'#05071c');
    for(let r=0;r<24;r++)R(sx+2,sy+4+r,16,1,mix('#f6e8bc','#dcc488',r/24));R(sx+2,sy+4,1,24,'#fff6d8');R(sx+17,sy+5,1,23,'#b89858');
    R(sx,sy,20,5,'#05071c');R(sx+1,sy+1,18,3,'#d8b070');R(sx+1,sy+1,18,1,'#f4d898');R(sx+1,sy+3,18,1,'#a07838');
    R(sx,sy+28,20,5,'#05071c');R(sx+1,sy+29,18,3,'#d8b070');R(sx+1,sy+29,18,1,'#f4d898');R(sx+1,sy+31,18,1,'#a07838');
    E(sx,sy+2,2.2,2.6,'#8a5a20');E(sx+19.5,sy+2,2.2,2.6,'#8a5a20');E(sx,sy+30,2.2,2.6,'#8a5a20');E(sx+19.5,sy+30,2.2,2.6,'#8a5a20');
    const Q=['.###.','#...#','....#','...#.','..#..','.....','..#..'];Q.forEach((r,j)=>{for(let i=0;i<5;i++)if(r[i]==='#'){R(sx+5+i*2,sy+8+j*3,2,3,'#5a2a6a');R(sx+5+i*2,sy+8+j*3,2,1,'#8a4a9a')}});
    E(sx+15.5,sy+26.5,2.6,2.6,'#8a1a2a');E(sx+15.5,sy+26.5,2,2,'#d83a4e');P(sx+14.5,sy+25.5,'#ff9aa8');
    return pxSvg(out(),W,H,2)}
  if(k==='stp'){const W=60,H=39,{P,R,L,E,S,D,out,K,PG}=mk2(W,H);
    const mix=(a,b,t)=>{const h=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16));const x=h(a),y=h(b);return '#'+x.map((v,i)=>Math.round(v+(y[i]-v)*t).toString(16).padStart(2,'0')).join('')};
    for(let y=0;y<H;y++)R(0,y,W,1,mix('#1a1450','#3a1f6a',y/H));
    [[4,4],[55,5],[5,33],[55,32],[9,17],[51,19],[14,3],[47,36]].forEach(([x,y])=>P(x,y,'#d8dcff'));K(6,10,'#ffd6a0');K(53,12,'#9ad4ff');K(54,28,'#ffe066');
    const cx=30,cy=21;
    R(27,0,6,2,'#ffd86b');R(28,0,4,1,'#fff2b0');R(28,2,4,3,'#b88a20');R(26,2,8,1,'#8a6414');
    L(41,9,45,5,'#8a6414',3);L(41,8,45,4,'#ffe27a',1);R(44,1,7,4,'#c8283e');R(44,1,7,1,'#ff9aa8');R(45,2,2,1,'#ffd0d8');R(44,4,7,1,'#7a1a2a');
    E(cx,cy+1,18,17,'#0a0620');E(cx,cy,17.5,17.5,'#8a6414');E(cx,cy,16.5,16.5,'#e8b83a');E(cx,cy,15,15,'#ffe27a');E(cx,cy,14,14,'#b88a20');for(let a=0;a<360;a+=2){const an=a*Math.PI/180,sh=Math.cos(an+Math.PI*.75);for(let r=14.2;r<=16.4;r+=.7)P(cx+Math.cos(an)*r,cy+Math.sin(an)*r,sh>.55?'#fff3b8':sh<-.55?'#8a6414':(r>15.6?'#d8a62a':'#ffd24a'))}E(cx,cy,12.8,12.8,'#0c1040');E(cx,cy,12,12,'#141a58');E(cx,cy-1,9,8,'#19206a');
    for(let a=-150;a<=-30;a+=2){const an=a*Math.PI/180;for(let r=8.5;r<=12;r+=.7)P(cx+Math.cos(an)*r,cy+Math.sin(an)*r,a>-108&&a<-72?(r<10?'#2fb85a':'#7dffa0'):'#2e3790')}
    for(let a=0;a<60;a++){const an=a*Math.PI/30-Math.PI/2,big=a%5===0,r1=big?10:11.2,r2=12.4;L(cx+Math.cos(an)*r1,cy+Math.sin(an)*r1,cx+Math.cos(an)*r2,cy+Math.sin(an)*r2,big?'#ffe066':'#6a74c8')}
    R(cx-12,cy+1,24,11,'#05071c');R(cx-11,cy+2,22,9,'#0d1a14');R(cx-11,cy+2,22,1,'#1a3a2a');
    const F={'5':['111','100','111','001','111'],'0':['111','101','101','101','111'],'.':['0','0','0','0','1']};
    let x=cx-10;for(const ch of '5.00'){const g=F[ch];for(let r=0;r<5;r++)for(let c=0;c<g[0].length;c++)if(g[r][c]==='1'){R(x+c*2,cy+3+r*1.4|0,2,1.4,'#5dff9a');R(x+c*2,cy+3+r*1.4|0,2,1,'#b8ffd0')}x+=g[0].length*2+1}
    const an=-84*Math.PI/180;L(cx,cy,cx+Math.cos(an)*11,cy+Math.sin(an)*11,'#ff5a78',2);L(cx,cy,cx+Math.cos(an)*11,cy+Math.sin(an)*11,'#ffb0bc');
    E(cx,cy,2.6,2.6,'#ffe066');E(cx,cy,1.4,1.4,'#fff6c0');P(cx+Math.cos(an)*11,cy+Math.sin(an)*11,'#fff');
    for(let a=-165;a<=-115;a+=3){const an=a*Math.PI/180;P(cx+Math.cos(an)*13.4,cy+Math.sin(an)*13.4,'rgba(255,255,255,.55)')}P(cx-7,cy-10,'#fff');P(cx-8,cy-9,'#fff');K(cx+1,cy-12,'#ffffff');
    return pxSvg(out(),W,H,2)}
  if(k==='lights'){const W=60,H=39,{P,R,L,E,S,D,out,K,PG}=mk2(W,H);
    for(let y=0;y<H;y++)R(0,y,W,1,y<20?'#232a68':'#1a1f55');
    R(4,2,52,35,'#10143a');R(5,3,50,33,'#151a48');
    const on=[[1,0,1],[0,1,1],[1,1,0]];
    for(let j=0;j<3;j++)for(let i=0;i<3;i++){const cx=14+i*16,cy=9+j*11,o=on[j][i];R(cx-7,cy-5,14,10,o?'#2a3170':'#1d2260');
      if(o){E(cx,cy,9,7,'rgba(255,220,90,.28)');E(cx,cy,6.5,5.2,'#ffe066');E(cx,cy,4,3,'#fff6c0');P(cx-3,cy-3,'#fff');R(cx-2,cy+4,5,2,'#c8942a')}
      else{E(cx,cy,5.5,4.6,'#2a3170');E(cx,cy,3.5,2.8,'#363d86');P(cx-3,cy-2,'#5a62a8');R(cx-2,cy+4,5,2,'#1a1f55')}}
    K(3,3,'#ffe066');K(57,35,'#fff0a0');
    return pxSvg(out(),W,H,2)}
  if(k==='mahj'){const W=60,H=39,g=mk2(W,H),{P,R,L,E,S,D,out,K,PG}=g;
    for(let y=0;y<H;y++)R(0,y,W,1,y<20?'#2a3a8a':'#1c2766');
    D(0,0,60,39,'#2f4098',0);
    const tile=(x,y,f)=>{R(x,y+3,15,18,'#14503a');R(x,y+2,15,18,'#1f7a52');R(x,y,15,19,'#d8d0b0');R(x+1,y,13,17,'#fbf8ee');R(x+1,y,13,1,'#fff');R(x+1,y,1,17,'#fff');R(x,y+17,15,1,'#b8b098');f(x,y)};
    const dot=(x,y,c)=>{E(x,y,2.4,2.4,c);E(x,y,1.4,1.4,'#fbf8ee');E(x,y,.7,.7,c)};
    tile(5,17,(x,y)=>{dot(x+4,y+4,'#d93a4e');dot(x+7.5,y+8.5,'#2aa860');dot(x+11,y+13,'#2a62c8')});
    tile(22,17,(x,y)=>{[3,7,11].forEach(dx=>{R(x+dx,y+3,2,11,'#2aa860');R(x+dx,y+3,1,11,'#6ae09a');[6,9,12].forEach(q=>P(x+dx,y+q,'#145a30'));P(x+dx,y+2,'#d93a4e')})});
    tile(39,17,(x,y)=>{R(x+3,y+4,9,9,'#d93a4e');R(x+4,y+5,7,7,'#fbf8ee');R(x+7,y+2,2,14,'#d93a4e');R(x+4,y+8,7,2,'#d93a4e')});
    tile(22,3,(x,y)=>{R(x+3,y+3,9,11,'#2a62c8');R(x+4,y+4,7,9,'#fbf8ee');for(let q=0;q<3;q++)E(x+7.5,y+6+q*3,2.2,1.2,q===1?'#d93a4e':'#2a62c8')});
    K(3,5,'#ffe066');K(56,6,'#cfd8ff');K(3,36,'#cfd8ff');
    return pxSvg(out(),W,H,2)}
  if(k==='soli'){const W=60,H=39,g=mk2(W,H),{P,R,L,E,S,D,out,K,PG}=g;
    for(let y=0;y<H;y++)R(0,y,W,1,y<20?'#1a5a44':'#0e3a2e');
    for(let i=0;i<30;i++)P((i*23)%60,(i*11)%39,'#176a50');
    back(g,4,3,12,16);back(g,3,2,12,16);
    face(g,19,3,12,16,'7','d','#d93a4e');
    for(let i=0;i<4;i++){const x=34+i*7;R(x,4,6,9,'#0b2e24');if(i===0){R(x,4,6,9,'#fbf8ee');suitS(g,'h',x,6,'#d93a4e');R(x+1,4,1,1,'#d93a4e')}else{D(x,4,6,9,'#1f6a52',0)}}
    suitS(g,'h',34,6,'#d93a4e');
    const cols=[[4,0,['K','s','#10143a']],[18,1,['Q','h','#d93a4e']],[32,2,['J','c','#10143a']],[46,3,['10','d','#d93a4e']]];
    cols.forEach(([x,nb,[r,t,col]])=>{let y=22;for(let i=0;i<nb;i++){back(g,x,y,12,17);y+=3}face(g,x,y,12,17,r,t,col)});
    face(g,32,22+6+0,12,17,'J','c','#10143a');
    K(2,22,'#ffe066');K(57,3,'#cfd8ff');K(57,37,'#fff3a0');
    return pxSvg(out(),W,H,2)}
  if(k==='war'){const W=60,H=39,g=mk2(W,H),{P,R,L,E,S,D,out,K,PG}=g;
    for(let y=0;y<H;y++)R(0,y,W,1,y<20?'#1a5a44':'#0e3a2e');
    for(let i=0;i<30;i++)P((i*23)%60,(i*11)%39,'#176a50');
    const card=(x,y,r,t,col)=>{R(x+2,y+2,22,28,'rgba(0,0,0,.4)');R(x,y,22,28,'#d8d4c0');R(x+1,y,20,27,'#fbf8ee');R(x,y,22,1,'#fff');txt(g,r,x+2,y+2,col);suitS(g,t,x+2,y+8,col);suit(g,t,x+7,y+13,col,1);suitS(g,t,x+15,y+20,col)};
    card(3,5,'A','s','#10143a');card(35,5,'K','h','#d93a4e');
    const cx=30,cy=17,pts=[];for(let i=0;i<16;i++){const a=i*Math.PI/8-Math.PI/2,r=i%2?4.5:9;pts.push([cx+Math.cos(a)*r,cy+Math.sin(a)*r])}
    PG(pts.map(([x,y])=>[x+.5,y+.5]),(x,y)=>Math.hypot(x-cx,y-cy)<4?'#fffbe0':Math.hypot(x-cx,y-cy)<6.5?'#ffe066':'#ff9f2a');
    L(cx-9,cy,cx-12,cy,'#fff3a0');L(cx+9,cy,cx+12,cy,'#fff3a0');
    R(17,32,26,6,'#5a0a14');R(18,32,24,5,'#d93a4e');R(18,32,24,1,'#ff7a8a');R(14,34,5,4,'#8a1a2a');R(41,34,5,4,'#8a1a2a');txt(g,'VS',26,33,'#fff3a0');
    K(2,3,'#ffe066');K(57,3,'#cfd8ff');
    return pxSvg(out(),W,H,2)}
  if(k==='slots'){const W=60,H=39,g=mk2(W,H),{P,R,L,E,S,D,out,K,PG}=g;
    for(let y=0;y<H;y++)R(0,y,W,1,y<20?'#2a1119':'#1a0b10');
    E(26,20,27,19,'#3a1522');E(26,20,20,14,'#4a1a2a');
    R(6,2,40,36,'#2a0509');R(7,3,38,34,'#8a1a2a');R(7,3,3,34,'#c23a52');R(8,3,1,34,'#e0607a');R(42,3,3,34,'#5a0a14');R(44,3,1,34,'#3a0610');
    R(7,3,38,9,'#3a0710');R(8,4,36,7,'#5a0a14');
    for(let x=9;x<43;x+=3){const o=((x-9)/3)%2;P(x,4,o?'#fff3a0':'#ffd23f');P(x,10,o?'#ffd23f':'#fff3a0')}
    R(16,5,20,5,'#ffd23f');R(16,5,20,1,'#fff3a0');R(16,9,20,1,'#c8901a');txt(g,'777',20,5,'#c8182c');
    R(9,13,34,17,'#ffd23f');R(9,13,34,1,'#fff3a0');R(9,29,34,1,'#b8801a');R(10,14,32,15,'#0b0d22');
    for(let i=0;i<3;i++){const x=11+i*10;R(x,15,9,13,'#fbf8ee');R(x,15,1,13,'#d8d4c0');R(x+8,15,1,13,'#b8b4a0');R(x,15,9,2,'#c8c4b0');R(x,26,9,2,'#c8c4b0');
      R(x+1,18,7,2,'#e0354a');for(let j=0;j<7;j++)R(x+5-((j*5/7)|0),20+j,2,1,'#e0354a');P(x+1,18,'#ff9aa8');P(x+2,18,'#ff9aa8')}
    PG([[8,19],[8,23],[10,21]],()=>'#ffd23f');PG([[44,19],[44,23],[42,21]],()=>'#ffd23f');
    R(9,31,34,5,'#5a0a14');R(9,31,34,1,'#a82a3c');E(14,34,1.7,1.7,'#e0354a');E(19,34,1.7,1.7,'#4be07a');E(24,34,1.7,1.7,'#ffd23f');P(13,33,'#fff');P(18,33,'#fff');P(23,33,'#fff');R(31,33,9,2,'#0b0d22');R(32,33,7,1,'#555a80');
    R(10,36,32,2,'#1a0306');[[13,37.2],[19,37.6],[34,37.2],[39,37.6]].forEach(([x,y])=>{E(x,y,2.4,1.2,'#b8801a');E(x,y-.4,2.2,1,'#ffd23f')});
    R(48,11,2,15,'#8a90b8');R(48,11,1,15,'#fff');R(49,12,1,14,'#6a7098');S(49,8,3.8,3.8,'#ffb0bc','#e0354a','#7a1020','#5a0a14');R(46,25,6,6,'#3a0610');R(46,25,6,1,'#c4cbe6');R(47,31,4,1,'#2a0509');
    E(55,19,2.4,2.4,'#b8801a');E(55,19,2,2,'#ffd23f');P(54,18,'#fff3a0');K(3,6,'#ffe066');K(56,34,'#fff0a0');K(54,6,'#fff3a0');
    return pxSvg(out(),W,H,2)}
  if(k==='roul'){const W=60,H=39,g=mk2(W,H),{P,R,L,E,S,D,out,K,PG}=g;
    for(let y=0;y<H;y++)R(0,y,W,1,y<20?'#1a5a44':'#0e3a2e');
    for(let i=0;i<40;i++)P((i*17)%60,(i*7)%39,'#176a50');
    const cx=31,cy=19;E(cx,cy+1.5,18,17.5,'#07201a');E(cx,cy,18,17.5,'#3a2208');E(cx,cy,17,16.5,'#8a5a22');
    for(let a=3.4;a<5.0;a+=.05)for(let r=14.8;r<16.6;r+=.5)P(cx+Math.cos(a)*r,cy+Math.sin(a)*r,'#d8a85a');
    E(cx,cy,14.5,14,'#c9b35a');E(cx,cy,13.6,13.1,'#1a1208');
    const N=24;for(let a=0;a<N;a++){const a0=a*2*Math.PI/N-Math.PI/2,a1=(a+1)*2*Math.PI/N-Math.PI/2,col=a===0?'#1f9a5a':a%2?'#10143a':'#d93a4e';for(let r=8;r<=13;r+=.5)for(let q=a0;q<a1;q+=.03)P(cx+Math.cos(q)*r,cy+Math.sin(q)*r*.96,col)}
    for(let a=0;a<N;a++){const q=a*2*Math.PI/N-Math.PI/2;L(cx+Math.cos(q)*7.6,cy+Math.sin(q)*7.3,cx+Math.cos(q)*13.6,cy+Math.sin(q)*13,'#e8d28a')}
    E(cx,cy,7.6,7.3,'#c9b35a');E(cx,cy,6.6,6.3,'#6a4a14');S(cx,cy,5,4.8,'#fff3a0','#ffd23f','#a8801a','#c8901a');
    L(cx-5,cy,cx+5,cy,'#fff3a0');L(cx,cy-5,cx,cy+5,'#fff3a0');S(cx,cy,1.8,1.8,'#fff','#ffe066','#c8901a');
    S(41,9,1.9,1.9,'#fff','#ececec','#a8a8b0');
    chip(g,8,34,'#e0354a','#8a1a2a');chip(g,8,31.4,'#e0354a','#8a1a2a');chip(g,8,28.8,'#58a8ff','#2a58a8');
    chip(g,53,35,'#58a8ff','#2a58a8');chip(g,53,32.4,'#4be07a','#1f7a48');
    K(4,5,'#ffe066');K(56,6,'#cfd8ff');
    return pxSvg(out(),W,H,2)}
  if(k==='bj'){const W=60,H=39,g=mk2(W,H),{P,R,L,E,S,D,out,K,PG}=g;
    for(let y=0;y<H;y++)R(0,y,W,1,y<20?'#1a5a44':'#0e3a2e');
    for(let i=0;i<30;i++)P((i*23)%60,(i*11)%39,'#176a50');
    const card=(x,y)=>{R(x+2,y+2,24,31,'rgba(0,0,0,.4)');R(x,y,24,31,'#d8d4c0');R(x+1,y,22,30,'#fbf8ee');R(x,y,24,1,'#fff');R(x+1,y+1,1,29,'#fff')};
    card(5,6);txt(g,'A',8,9,'#10143a');suit(g,'s',11,17,'#10143a',2);
    card(27,3);txt(g,'K',30,6,'#d93a4e');suit(g,'h',30,12,'#d93a4e',1);
    R(34,9,12,3,'#ffd23f');R(34,9,12,1,'#fff3a0');P(34,8,'#ffd23f');P(40,7,'#ffd23f');P(40,8,'#ffd23f');P(45,8,'#ffd23f');P(46,8,'#ffd23f');P(34,7,'#ffd23f');
    suit(g,'h',33,16,'#d93a4e',2);
    chip(g,6,36,'#e0354a','#8a1a2a');chip(g,6,33.4,'#58a8ff','#2a58a8');chip(g,54,36,'#4be07a','#1f7a48');chip(g,54,33.4,'#e0354a','#8a1a2a');
    K(3,4,'#ffe066');K(57,4,'#cfd8ff');
    return pxSvg(out(),W,H,2)}
  if(k==='hilo'){const W=60,H=39,g=mk2(W,H),{P,R,L,E,S,D,out,K,PG}=g;
    for(let y=0;y<H;y++)R(0,y,W,1,y<20?'#2a2268':'#1a1555');
    E(30,20,22,17,'#33297a');E(30,20,15,12,'#3d3290');
    R(26,3,22,32,'rgba(0,0,0,.35)');R(25,2,22,32,'#10143a');R(26,3,20,30,'#2a3fa0');R(27,4,18,28,'#4a63e0');for(let j=0;j<7;j++)for(let i=0;i<4;i++)R(28+i*4,5+j*4,2,2,'#8aa0ff');R(26,3,20,1,'#8aa0ff');txt(g,'?',34,16,'#fff');
    R(17,6,22,32,'rgba(0,0,0,.35)');R(16,4,22,31,'#d8d4c0');R(17,4,20,30,'#fbf8ee');R(16,4,22,1,'#fff');txt(g,'K',19,7,'#10143a');suit(g,'s',19,13,'#10143a',1);suit(g,'s',21,18,'#10143a',2);
    PG([[7,6],[1,18],[5,18],[5,30],[9,30],[9,18],[13,18]],(x,y)=>(x+y<20)?'#9affb0':(y>24?'#1f9a58':'#4be07a'));
    PG([[52,33],[46,21],[50,21],[50,9],[54,9],[54,21],[58,21]],(x,y)=>(x+y<52)?'#9ad0ff':(y>24?'#2a62c8':'#58a8ff'));
    K(3,35,'#ffe066');K(56,4,'#cfd8ff');K(44,36,'#fff3a0');
    return pxSvg(out(),W,H,2)}
  if(k==='vpok'){const W=60,H=39,g=mk2(W,H),{P,R,L,E,S,D,out,K,PG}=g;
    for(let y=0;y<H;y++)R(0,y,W,1,y<20?'#1a5a44':'#0e3a2e');
    for(let i=0;i<30;i++)P((i*23)%60,(i*11)%39,'#176a50');
    R(7,31,46,7,'#8a5a10');R(8,31,44,6,'#ffd23f');R(8,31,44,1,'#fff3a0');R(8,36,44,1,'#b8801a');txt(g,'250',24,32,'#c8182c');
    const rk=['10','J','Q','K','A'],ys=[7,4,2,4,7];
    rk.forEach((r,i)=>{const x=3+i*10,y=ys[i];R(x+1,y+2,16,25,'rgba(0,0,0,.35)');R(x,y,16,25,'#d8d4c0');R(x+1,y,14,24,'#fbf8ee');R(x,y,16,1,'#fff');txt(g,r,x+2,y+2,'#d93a4e');suit(g,'h',x+4,y+11,'#d93a4e',1)});
    K(2,3,'#ffe066');K(57,3,'#cfd8ff');K(56,28,'#fff3a0');
    return pxSvg(out(),W,H,2)}
  if(k==='keno'){const W=60,H=39,g=mk2(W,H),{P,R,L,E,S,D,out,K,PG}=g;
    for(let y=0;y<H;y++)R(0,y,W,1,y<20?'#232a68':'#1a1f55');
    R(3,2,54,19,'#0b0d22');R(4,3,52,17,'#161b52');
    for(let j=0;j<3;j++)for(let i=0;i<8;i++){const hit=(i*3+j*5)%7===0,p=(i+j*2)%4===0,x=5+Math.round(i*6.4),y=4+j*5.5;R(x,y,5,4,hit&&p?'#2aa860':p?'#3a4aa8':hit?'#c0392b':'#1f2a70');if(p)R(x,y,5,1,'#ffe066');P(x+2,y+2,'#e8ecff')}
    [[12,28,'#e0354a','#ff9aa8','#7a1020','7'],[30,28,'#3a7aff','#9ac4ff','#1a3a90','23'],[48,28,'#2aa860','#8af0a8','#145a30','40']].forEach(([x,y,ba,hi,dk,n])=>{E(x,y+9,8,2,'rgba(0,0,0,.35)');S(x,y,9,9,hi,ba,dk,dk);E(x,y,5.3,5.3,'#fbf8ee');E(x,y,5.3,5.3,'#fbf8ee');txt(g,n,x-(n.length*4-1)/2,y-2,'#10143a');E(x-4.5,y-5.5,2,1,'rgba(255,255,255,.85)')});
    K(2,24,'#ffe066');K(57,22,'#cfd8ff');
    return pxSvg(out(),W,H,2)}
  if(k==='grat'){const W=60,H=39,g=mk2(W,H),{P,R,L,E,S,D,out,K,PG}=g;
    for(let y=0;y<H;y++)R(0,y,W,1,y<20?'#37226a':'#2a1a4a');
    E(30,20,26,18,'#42287a');
    R(7,4,48,33,'rgba(0,0,0,.35)');R(6,3,48,33,'#8a5a10');R(7,4,46,31,'#ffd23f');R(7,4,46,1,'#fff3a0');R(9,6,42,27,'#fbf8ee');
    R(9,6,42,8,'#d93a4e');R(9,6,42,1,'#ff7a8a');txt(g,'GAGNE',20,8,'#fff3a0');
    for(let j=0;j<3;j++)for(let i=0;i<3;i++){const x=11+i*14,y=16+j*6,mid=j===1,rev=mid||(j===2&&i===0);
      if(rev){R(x,y,12,5,'#fff6d0');R(x,y,12,1,'#fffbe8');if(mid){E(x+6,y+2.5,2.6,2.3,'#b8801a');E(x+6,y+2.3,2.2,1.9,'#ffd23f');P(x+5,y+1,'#fff3a0')}else{PG([[x+6,y],[x+7.5,y+2],[x+10,y+2],[x+8,y+3.5],[x+9,y+5],[x+6,y+4],[x+3,y+5],[x+4,y+3.5],[x+2,y+2],[x+4.5,y+2]],()=>'#e07acb')}}
      else{R(x,y,12,5,'#b8bcc8');R(x,y,12,1,'#e0e4f0');R(x,y+4,12,1,'#8a90a4');for(let q=0;q<6;q++)P(x+1+q*2,y+1+(q%2)*2,'#9aa0b4')}}
    R(10,21,43,1,'rgba(255,210,63,.0)');
    E(47,30,6,6,'#5a3a08');S(47,30,5.4,5.4,'#fff3a0','#ffd23f','#b8801a','#8a5a10');E(47,30,3,3,'#c8901a');P(46,29,'#fff');L(41,25,38,22,'#c4cbe6');
    [[40,22],[43,20],[37,26],[52,23]].forEach(([x,y])=>P(x,y,'#e0e4f0'));
    K(3,6,'#ffe066');K(57,34,'#cfd8ff');K(56,8,'#fff3a0');
    return pxSvg(out(),W,H,2)}
  if(k==='plko'){const W=60,H=39,g=mk2(W,H),{P,R,L,E,S,D,out,K}=g;
    for(let y=0;y<H;y++)R(0,y,W,1,y<10?'#1c2a8a':y<22?'#16206e':'#0e1650');
    for(let i=0;i<30;i++)P((i*37+5)%60,(i*11)%24,i%4?'#2e44b8':'#5a72e0');
    D(0,14,60,8,'#1c2a8a',0);
    R(0,0,60,1,'#3a52d0');R(0,38,60,1,'#070a30');R(0,0,1,39,'#2a3eaa');R(59,0,1,39,'#0a1048');
    // pegs : triangle of shaded spheres
    for(let r=0;r<5;r++)for(let q=0;q<=r;q++){const x=30+(q-r/2)*9.5,y=5+r*5;E(x+.5,y+1.2,2.1,1.5,'#080c38');S(x,y,1.9,1.9,'#ffffff','#b8c8ff','#5a6ed0','#3a4aa8')}
    // trail + ball
    L(34,8,34,11,'#6a5a20');L(35,9,35,12,'#8a7428');
    E(36.5,15.5,5.4,5.2,'#3a2e10');
    S(36,14,5,5,'#fff9d0','#ffd23f','#c8901a','#8a5a10');
    P(33,11,'#ffffff');P(34,11,'#ffffff');P(33,12,'#fffbe0');
    L(33,17,39,17,'#e0a428');
    // glow ring
    for(let a=0;a<28;a++){const t=a*Math.PI/14;P(36+Math.cos(t)*7.4,14+Math.sin(t)*7.2,'#8a7a30')}
    // bins
    const bc=[['#ff5a6e','#a8283c'],['#ff9f2a','#b8641a'],['#ffd23f','#b8901a'],['#4be07a','#1f8a4a'],['#ffd23f','#b8901a'],['#ff9f2a','#b8641a'],['#ff5a6e','#a8283c']],lb=['50','5','2','1','2','5','50'];
    R(0,28,60,11,'#070a30');
    for(let i=0;i<7;i++){const x=2+i*8;R(x,29,7,9,bc[i][1]);R(x,29,7,7,bc[i][0]);R(x,29,7,1,'#ffffff');R(x+6,29,1,9,bc[i][1]);R(x,36,7,1,bc[i][1]);R(x-1,28,1,10,'#2a3eaa');
      const t=lb[i];txt(g,t,x+(t.length===1?2:0),31,'#10143a')}
    R(58,28,1,10,'#2a3eaa');
    K(5,4,'#cfd8ff');K(54,6,'#fff3a0');K(50,20,'#8ea4ff');
    return pxSvg(out(),W,H,2)}
  if(k==='horse'){const W=60,H=39,g=mk2(W,H),{P,R,L,E,S,D,out,K,PG}=g;
    for(let y=0;y<H;y++)R(0,y,W,1,y<9?'#3a8ae0':y<14?'#6ab4f0':'#8ac8f4');
    // tribune
    R(0,9,60,8,'#3a2a5e');R(0,9,60,1,'#e8e0c8');R(0,16,60,1,'#e8e0c8');
    const cc=['#e0354a','#ffd23f','#58a8ff','#fbf8ee','#c08aff','#4be07a'];
    for(let x=1;x<59;x+=2){P(x,11+(x%3),cc[x%6]);P(x+(x%2),14,cc[(x+2)%6]);P(x,10+(x%2),'#f0c8a0')}
    for(let x=0;x<60;x+=6){PG([[x,0],[x+5,0],[x+2.5,4]],()=>['#e0354a','#ffd23f','#58a8ff'][(x/6)%3])}
    // piste
    for(let y=17;y<39;y++)R(0,y,60,1,y<28?'#c49660':'#b4884e');
    D(0,17,60,22,'#a67a46',0);R(0,17,60,1,'#ffffff');R(0,27,60,1,'#e8d8b8');
    for(let x=2;x<60;x+=8)R(x,17,1,3,'#ffffff');
    // arrivee
    for(let y=17;y<39;y+=2){R(54,y,2,2,(y/2)%2?'#10143a':'#fff');R(56,y,2,2,(y/2)%2?'#fff':'#10143a')}
    // cheval
    const horse=(x,y,k,body,dkc,jc,jd,cloth)=>{
      const l=(a,b,c2,d,col,t)=>L(x+a*k,y+b*k,x+c2*k,y+d*k,col,t),e=(a,b,rx,ry,col)=>E(x+a*k,y+b*k,rx*k,ry*k,col),p=(a,b,col)=>P(x+a*k,y+b*k,col),r=(a,b,w,h,col)=>R(Math.round(x+a*k),Math.round(y+b*k),Math.max(1,Math.round(w*k)),Math.max(1,Math.round(h*k)),col),pg=(pts,col)=>PG(pts.map(([a,b])=>[x+a*k,y+b*k]),()=>col);
      e(1,12,14,2.2,'#8a6238');
      [[-8,3,-6,10,-10,11],[-5,3,-2,9,-5,12],[7,3,12,7,15,8],[9,3,13,9,17,10]].forEach(([a,b,c2,d,e2,f],q)=>{l(a,b,c2,d,q%2?body:dkc,2.4);l(c2,d,e2,f,dkc,1.6);p(e2,f,'#1a1008')});
      l(-10,-1,-17,3,dkc,2.4);l(-11,0,-18,6,body);l(-10,0,-16,7,dkc);
      e(0,0,12,6,body);e(-1,-2,9,2.6,shd(body,.2));e(-6,2,5,3.6,dkc);
      pg([[5,-3],[10,-11],[15,-10],[11,1]],body);
      l(9,-11,4,-4,dkc,2);
      e(17,-9,5,2.8,body);e(20.5,-7,2.4,1.9,dkc);p(16,-10,'#10080a');
      pg([[11,-12],[12,-17],[14,-12]],body);
      l(18,-7,13,-8,'#c0392b');
      r(-4,-6,8,6,cloth);r(-2,-4,3,3,'#ffffff');
      r(-1,-5,4,4,'#f4f0e0');r(2,-2,2,5,'#2a1a10');
      pg([[-3,-6],[1,-12],[7,-13],[8,-9],[3,-5]],jc);r(0,-9,6,1.2,jd);
      l(6,-11,12,-10,jc,2);
      e(7.5,-15.5,2.6,2.6,'#f0c8a0');e(7.5,-16.5,3,2,jd);r(9,-16.5,3,1.2,jd)};
    const shd=(h,a)=>{const n=parseInt(h.slice(1),16);let r=n>>16&255,g2=n>>8&255,b=n&255;const T=a>0?255:0,q=Math.abs(a);r=Math.round(r+(T-r)*q);g2=Math.round(g2+(T-g2)*q);b=Math.round(b+(T-b)*q);return '#'+((1<<24)+(r<<16)+(g2<<8)+b).toString(16).slice(1)};
    horse(16,24,.62,'#8a5430','#4a2c14','#e0354a','#a8182c','#e0354a');
    horse(37,31,.62,'#d8ccba','#8a7e6a','#3a8cf0','#1a5ab0','#3a8cf0');
    for(let i=0;i<5;i++)E(4+i*2,31+(i%2),1.2+i*.2,.9,'#e0cc9c');
    for(let i=0;i<4;i++)E(24+i*2,38,1.1,.8,'#e0cc9c');
    K(4,3,'#fff3a0');K(55,5,'#ffffff');
    return pxSvg(out(),W,H,2)}
  if(k==='coin'){const W=60,H=39,g=mk2(W,H),{P,R,L,E,S,D,out,K,PG}=g;
    for(let y=0;y<H;y++)R(0,y,W,1,y<12?'#4a2c94':y<26?'#38227a':'#24144e');
    for(let a=0;a<60;a++){const x=(a*29+7)%60,y=(a*13)%30;P(x,y,a%3?'#5a3aa8':'#7a5ac8')}
    for(let r=22;r>10;r-=3){for(let a=0;a<40;a++){const t=a*Math.PI/20;P(30+Math.cos(t)*r*1.25,17+Math.sin(t)*r*.9,r>16?'#4a2c94':'#5a3aa8')}}
    R(0,0,60,1,'#6a48c0');R(0,38,60,1,'#10082a');R(0,0,1,39,'#5a3aa8');R(59,0,1,39,'#14082e');
    E(30,35,24,2.6,'#10082a');E(30,35,19,1.8,'#1a0c3a');
    // piles de pièces
    const stk=(x,y,n)=>{for(let q=0;q<n;q++){const yy=y-q*3;E(x,yy+2.4,6.4,2.5,'#7a5410');R(x-6,yy,13,3,'#a8781a');for(let u=-5;u<=5;u+=2)P(x+u,yy+1,'#7a5410');E(x,yy,6.4,2.5,'#ffd23f');E(x-.5,yy-.4,4.6,1.6,'#ffe680');P(x-3,yy-1,'#fff9d0');P(x-2,yy-1,'#fff9d0')}};
    stk(7,34,4);stk(53,34,3);
    // grosse pièce
    E(31,20,15.4,14.8,'#10082a');
    E(30,19,15,14.5,'#7a5410');
    S(30,17,14.6,14.2,'#fff6c0','#ffd23f','#c8901a','#a8781a');
    for(let a=0;a<36;a++){const t=a*Math.PI/18;P(30+Math.cos(t)*12.6,17+Math.sin(t)*12.3,a%2?'#a8781a':'#e0a428')}
    E(30,17,10.4,10.2,'#d8a020');S(30,17,9.8,9.6,'#ffeb90','#ffd23f','#d8a020',null);
    // portrait couronné
    E(30,19,4.4,4.8,'#8a5a10');E(29.4,18.4,3.6,4,'#c8901a');P(28,18,'#fff3c0');P(31,18,'#fff3c0');R(29,21,3,1,'#fff3c0');
    R(26,23,9,2,'#8a5a10');R(27,23,7,1,'#c8901a');
    PG([[25.5,14],[25.5,9],[27.5,11.5],[30,8],[32.5,11.5],[34.5,9],[34.5,14]],()=>'#8a5a10');
    PG([[26.5,13.6],[26.5,10.6],[28,12.4],[30,9.8],[32,12.4],[33.5,10.6],[33.5,13.6]],()=>'#e8a820');
    R(26,13,8,1,'#8a5a10');P(27,12,'#ff5a6e');P(30,12,'#4be07a');P(33,12,'#58a8ff');
    P(30,9,'#fff9d0');P(26,10,'#fff9d0');P(34,10,'#fff9d0');
    // reflets
    L(20,9,24,6,'#fffbe0');L(19,11,21,9,'#fff3a0');P(22,7,'#ffffff');
    // pièce en rotation
    E(51,10,2.2,7,'#7a5410');E(50.4,9.6,1.6,6.4,'#ffd23f');R(50,5,1,9,'#fff3a0');
    L(46,14,48,9,'#8a78d0');L(45,11,47,7,'#a898e8');L(47,17,49,13,'#6a58b0');
    K(5,5,'#ffe066');K(54,22,'#fff3a0');K(9,18,'#cfd8ff');K(14,27,'#fff3a0');K(46,4,'#cfd8ff');
    return pxSvg(out(),W,H,2)}
  if(k==='crash'){const W=60,H=39,g=mk2(W,H),{P,R,L,E,S,D,out,K,PG}=g;
    for(let y=0;y<H;y++)R(0,y,W,1,y<10?'#241a70':y<20?'#1a1458':y<30?'#120e42':'#0a0830');
    for(let a=0;a<34;a++)P((a*37+5)%60,(a*13)%30,a%4?'#4a4aa0':'#b8c4ff');
    // planète
    S(9,9,6,6,'#d8b8ff','#8a5ae0','#3a2a80','#2a1a60');L(2,12,17,6,'#f0d8ff',1);L(3,13,16,8,'#b890f0',1);
    // grille
    for(let y=8;y<37;y+=7)for(let x=3;x<58;x+=2)P(x,y,'#2a2a80');
    for(let x=13;x<58;x+=11)for(let y=3;y<37;y+=2)P(x,y,'#2a2a80');
    R(2,37,57,1,'#8f96c8');R(2,2,1,36,'#8f96c8');
    // courbe
    const pts=[];for(let i=0;i<=46;i++){const x=4+i,y=36-Math.pow(i/46,2.4)*26;pts.push([x,y])}
    PG([...pts,[50,37],[4,37]],(x,y)=>(x+y)%2?'#5a2a3a':'#7a3030');
    pts.forEach(([x,y],i)=>{P(x,y+1,'#c8501a');P(x,y,'#ffb347');P(x,y-1,'#ffe680')});
    pts.forEach(([x,y],i)=>{if(i%5===2&&i<40){P(x-1,y-3-(i%2),'#8f96c8');P(x-2,y-4,'#5a60a0')}});
    // fusée orientée ~ -50°
    const cx=50,cy=11,an=-0.95,cs=Math.cos(an),sn=Math.sin(an),T=(u,v)=>[cx+u*cs-v*sn,cy+u*sn+v*cs];
    const poly=(V,c)=>PG(V.map(([u,v])=>T(u,v)),()=>c);
    poly([[-5,-2.4],[-17,0],[-5,2.4]],'#ff5a2a');poly([[-5,-1.7],[-13,0],[-5,1.7]],'#ff9f2a');poly([[-5,-1],[-10,0],[-5,1]],'#ffe680');poly([[-5,-.5],[-7.5,0],[-5,.5]],'#ffffff');
    poly([[-5,-3],[-10,-8],[-2,-3]],'#c02838');poly([[-5,3],[-10,8],[-2,3]],'#c02838');poly([[-5,-3],[-8,-6],[-3,-3]],'#e0485a');poly([[-5,3],[-8,6],[-3,3]],'#e0485a');
    poly([[10,0],[6,-3.2],[-5,-3.2],[-5,3.2],[6,3.2]],'#e8ecff');
    poly([[6,3.2],[-5,3.2],[-5,.8],[8,.8]],'#aab4dc');
    poly([[10,0],[6,-3.2],[4,-3.2],[4,3.2],[6,3.2]],'#e0354a');poly([[10,0],[7,-2],[7,0]],'#ff7a8a');
    poly([[-1,-3.2],[-3,-3.2],[-3,3.2],[-1,3.2]],'#e0354a');
    const w=T(1.2,0);E(w[0],w[1],2.2,2.2,'#10143a');E(w[0],w[1],1.6,1.6,'#58a8ff');P(w[0]-1,w[1]-1,'#d8f0ff');
    // étincelles de la flamme
    [[-20,3],[-23,-2],[-19,-4]].forEach(([u,v],i)=>{const q=T(u,v);P(q[0],q[1],i?'#ff9f2a':'#ffd23f')});
    // badge multiplicateur
    R(4,25,19,9,'#06061c');R(4,25,19,1,'#4be07a');R(4,33,19,1,'#146a3a');R(3,26,1,7,'#4be07a');R(23,26,1,7,'#146a3a');
    txt(g,'X25',6,27,'#4be07a');P(21,32,'#2fbf62');
    K(36,5,'#fff3a0');K(55,26,'#cfd8ff');K(25,18,'#cfd8ff');K(56,4,'#ffd23f');
    return pxSvg(out(),W,H,2)}
  if(k==='bingo'){const W=60,H=39,g=mk2(W,H),{P,R,L,E,S,D,out,K,PG}=g;
    for(let y=0;y<H;y++)R(0,y,W,1,y<10?'#1f56b0':y<20?'#18449a':y<30?'#10346f':'#0a2250');
    for(let a=0;a<40;a++)P((a*23+7)%60,(a*11+3)%38,a%4?'#2a62b8':'#7aa8f0');
    // guirlande d'ampoules
    R(0,0,60,2,'#0a1a40');for(let x=1;x<60;x+=4){const c1=['#ffd23f','#ff5a6e','#6fe8a0','#58a8ff'][(x>>2)%4];P(x,0,c1);P(x+1,0,c1);P(x,1,'#ffffff');P(x+1,1,c1)}
    // carte : ombre + cadre or + papier
    R(7,6,34,33,'#06142e');R(5,3,34,34,'#c8901a');R(5,3,34,1,'#ffe680');R(6,4,32,32,'#10143a');R(7,5,30,30,'#fbf8ee');
    const lc=['#3a8cf0','#e0354a','#b8b0a0','#2fbf62','#f2c230'],lt=['B','I','N','G','O'];
    for(let i=0;i<5;i++){const x=7+i*6;R(x,6,5,6,lc[i]);R(x,6,5,1,'#ffffff');txt(g,lt[i],x+1,7,i===2?'#10143a':'#ffffff')}
    const marks=[[0,0],[0,3],[1,1],[1,3],[2,2],[2,3],[3,0],[3,3],[4,3],[4,1],[2,0],[1,4],[3,4]];
    for(let r=0;r<5;r++)for(let q=0;q<5;q++){const x=7+q*6,y=13+r*4,on=marks.some(m=>m[0]===q&&m[1]===r)||(r===2&&q===2);
      R(x,y,5,3,(r+q)%2?'#e6e0cc':'#f2eedc');
      if(on){const fr=r===2&&q===2;R(x+1,y,3,3,fr?'#ffd23f':'#e0354a');R(x,y+1,5,1,fr?'#ffd23f':'#e0354a');P(x+1,y,fr?'#fff3a0':'#ff9aa8');R(x+1,y+2,3,1,fr?'#c8901a':'#a82030')}
      else{R(x+1,y+1,3,1,'#5a6088')}}
    R(7+3*6+2,13,1,19,'#ffd23f');
    // grande boule
    E(49,29,9.6,9.2,'#05102a');S(48,27,9,9,'#ffffff','#e0354a','#7a1020','#a82030');
    E(48,27,5.8,5.6,'#fbf8ee');
    txt(g,'B',45,25,'#10143a');txt(g,'7',49,25,'#10143a');P(43,23,'#ffffff');P(44,22,'#ffe0e0');
    // petites boules
    S(46,9,3.6,3.6,'#ffffff','#3a8cf0','#143a7a','#143a7a');E(46,9,1.6,1.6,'#fbf8ee');
    S(53,13,3.4,3.4,'#ffffff','#2fbf62','#0a5a2a','#0a5a2a');E(53,13,1.5,1.5,'#fbf8ee');
    S(55,6,3,3,'#ffffff','#f2c230','#a8781a','#a8781a');E(55,6,1.3,1.3,'#fbf8ee');
    S(57,21,2.6,2.6,'#ffffff','#b890f0','#5a3a98','#5a3a98');
    K(42,16,'#fff3a0');K(58,32,'#cfd8ff');K(3,30,'#ffe066');K(12,38,'#cfd8ff');
    return pxSvg(out(),W,H,2)}
  if(k==='wheel'){const W=60,H=39,g=mk2(W,H),{P,R,L,E,S,D,out,K,PG}=g;
    for(let y=0;y<H;y++)R(0,y,W,1,y<10?'#3a2278':y<22?'#2a1a5a':'#180e38');
    // projecteurs
    PG([[2,0],[8,0],[30,30],[22,34]],(x,y)=>(x+y)%2?'#3a2a80':'#2e2068');PG([[52,0],[58,0],[38,34],[30,30]],(x,y)=>(x+y)%2?'#3a2a80':'#2e2068');
    for(let a=0;a<30;a++)P((a*31+5)%60,(a*17+1)%34,a%4?'#4a3a98':'#c8b0ff');
    // pied
    PG([[18,38],[42,38],[36,30],[24,30]],(x,y)=>x<30?'#7a4a2a':'#5a3418');R(18,37,24,2,'#3a200e');R(18,37,24,1,'#a8703a');
    const cx=30,cy=19,pal=[['#ff5a6e','#e0354a','#8a1a2a'],['#fff3a0','#ffd23f','#b8861a'],['#7affa8','#2fbf62','#146a3a'],['#8ac8ff','#3a8cf0','#1a4a9a'],['#e0a8ff','#a050e8','#5a2a98'],['#ffc890','#ff8a2a','#a8501a']];
    for(let y=1;y<=36;y++)for(let x=11;x<=49;x++){const dx=x-cx,dy=y-cy,d=Math.sqrt(dx*dx+dy*dy);if(d>17.2)continue;
      if(d>16.2){P(x,y,'#06031a');continue}
      if(d>14.4){const ai=Math.floor((Math.atan2(dy,dx)+Math.PI)/(Math.PI*2)*24);P(x,y,d>15.3&&d<15.9?'#7a5410':(ai%2?(dx+dy<0?'#fff8c8':'#ffe680'):(dx+dy<0?'#ffd23f':'#c8901a')));continue}
      if(d>13.6){P(x,y,'#5a3a10');continue}
      const an=Math.atan2(dy,dx)+Math.PI,i=Math.floor(an/(Math.PI*2)*12)%12,fr=(an/(Math.PI*2)*12)%1,pl=pal[(i*5)%6===0?i%6:i%6];
      let c0;if(fr<.09||fr>.94)c0='#10143a';else if(d<5)c0='#f2ead0';else{const lit=-(dx+dy)/(d+1);c0=lit>.35?pl[0]:lit<-.35?pl[2]:pl[1];if(d>11.6&&fr>.3&&fr<.7&&(i%2))c0=pl[0]}
      P(x,y,c0)}
    // étoiles sur le jackpot et quelques cases
    P(24,8,'#fff');P(25,8,'#fff');P(24,9,'#fff');P(36,12,'#fff');P(38,26,'#fff');P(22,26,'#ffd23f');P(33,29,'#fff');P(40,19,'#fff');
    // moyeu
    S(30,19,4.2,4.2,'#fffbd0','#ffd23f','#a8701a','#5a3a10');E(30,19,1.6,1.6,'#e0354a');P(29,18,'#ff9aa8');
    // pointeur
    PG([[26,0],[34,0],[30,10]],()=>'#ffd23f');PG([[27,1],[33,1],[30,8]],(x,y)=>x<30?'#ff5a6e':'#c02838');L(26,0,30,10,'#5a3a10',1);L(34,0,30,10,'#5a3a10',1);P(29,2,'#ffffff');P(29,3,'#ffd0d6');
    // pièces et confettis
    for(let k=0;k<3;k++){E(8,35-k*2,5,1.6,'#c8901a');R(3,34-k*2,10,1,'#ffe680')}for(let k=0;k<2;k++){E(52,36-k*2,5,1.6,'#c8901a');R(47,35-k*2,10,1,'#ffe680')}
    [[6,8,'#ff5a6e'],[54,6,'#4be07a'],[8,18,'#58a8ff'],[52,16,'#ffd23f'],[5,27,'#e0a8ff'],[56,26,'#ff8a2a'],[14,4,'#ffd23f'],[47,3,'#58a8ff']].forEach(([x,y,c0])=>{R(x,y,2,1,c0);P(x+1,y+1,c0)});
    K(10,12,'#fff3a0');K(50,11,'#cfd8ff');K(54,32,'#ffe066');
    return pxSvg(out(),W,H,2)}
  if(k==='pusher'){const W=60,H=39,g=mk2(W,H),{P,R,L,E,S,D,out,K,PG}=g;
    for(let y=0;y<H;y++)R(0,y,W,1,y<10?'#3a1a78':y<24?'#2a1260':'#180a3c');
    for(let a=0;a<26;a++)P((a*29+3)%60,(a*7+2)%10,a%3?'#6a4ab8':'#d8c0ff');
    // enseigne
    R(17,0,26,8,'#10062a');R(17,0,26,1,'#ff5a6e');R(17,7,26,1,'#ff5a6e');R(16,1,1,6,'#ff5a6e');R(43,1,1,6,'#ff5a6e');txt(g,'WIN',24,2,'#ffd23f');for(let x=19;x<42;x+=4){P(x,0,'#fff3a0')}
    // cabine
    R(2,9,56,30,'#c8901a');R(2,9,56,1,'#ffe680');R(3,10,54,28,'#5a2a98');R(4,11,52,26,'#10062a');
    // plateau en perspective
    PG([[14,13],[46,13],[56,34],[4,34]],(x,y)=>y<22?'#0a4a3a':y<28?'#0f6a52':'#14806a');
    for(let y=16;y<34;y+=3){const t=(y-13)/21,x0=14-10*t|0,x1=46+10*t|0;for(let x=x0;x<x1;x+=3)P(x,y,'#1a9a7a')}
    L(14,13,4,34,'#c8901a',1);L(46,13,56,34,'#c8901a',1);
    // pousseur
    PG([[13,11],[47,11],[48,16],[12,16]],(x,y)=>y<13?'#c8d0f0':'#8f96c8');R(12,16,36,1,'#2a2e4a');for(let x=12;x<48;x+=6){PG([[x,16],[x+3,16],[x+5,14],[x+2,14]],()=>'#ffd23f')}
    // pièces
    const cn=(x,y,r,k)=>{const C=[['#ffffff','#cfd4e8','#6a72a0'],['#fff6c0','#ffd23f','#a8701a'],['#d8f8ff','#58e0ff','#0a6a8a'],['#cfe4ff','#5a92f0','#1a4a9a']][k],ry=r*.62;E(x,y+1.4,r,ry,C[2]);E(x,y,r,ry,C[1]);E(x-.6,y-.5,r*.7,ry*.6,C[0]);E(x,y,r*.45,ry*.38,C[1]);P(x-1,y,C[2])};
    const rows=[[17,5,2.2,[0,1,0,0,3]],[20.5,6,2.7,[1,0,0,1,0,3]],[24.5,7,3.2,[0,0,3,0,0,1,0]],[28.5,7,3.7,[0,1,0,0,0,1,0]],[32,6,4.4,[1,0,0,3,0,0]]];
    rows.forEach(([y,n,r,ks],ri)=>{const t=(y-13)/21,xl=14-10*t+r,xr=46+10*t-r;ks.forEach((k,i)=>cn(xl+(i+.5+(ri%2?.25:-.25))*(xr-xl)/n,y,r,k))});
    // diamant
    PG([[30,18],[33,21],[30,26],[27,21]],(x,y)=>y<21?(x<30?'#e8faff':'#58e0ff'):(x<30?'#2a9ac0':'#1a7aa0'));P(29,19,'#ffffff');
    // lèvre + fente
    R(3,34,54,3,'#10062a');R(18,35,24,2,'#10e070');R(18,35,24,1,'#8affb0');R(4,35,13,2,'#a01828');R(43,35,13,2,'#a01828');
    // pièces qui tombent
    cn(24,38,2.6,1);P(24,36,'#fff3a0');cn(36,38,2.6,0);
    // ampoules
    for(let y=12;y<36;y+=4){P(3,y,(y>>2)%2?'#ffd23f':'#ff5a6e');P(56,y,(y>>2)%2?'#ff5a6e':'#ffd23f')}
    K(10,5,'#fff3a0');K(52,4,'#cfd8ff');K(55,20,'#ffe066');
    return pxSvg(out(),W,H,2)}
  if(k==='claw'){const W=60,H=39,g=mk2(W,H),{P,R,L,E,S,D,out,K,PG}=g;
    for(let y=0;y<H;y++)R(0,y,W,1,y<12?'#3a1a78':y<26?'#2a1260':'#180a3c');
    // cabine rose
    R(1,0,58,39,'#ff4aa8');R(1,0,58,1,'#ffb0e0');R(1,38,58,1,'#a01868');
    R(3,1,54,7,'#10062a');txt(g,'CLAW',20,2,'#ffd23f');for(let x=4;x<56;x+=3)P(x,1,(x/3|0)%2?'#fff3a0':'#ff7ac0');
    R(3,9,54,22,'#10143a');R(4,10,52,20,'#2a1c68');for(let y=10;y<30;y++)R(4,y,52,1,y<16?'#4a3a98':y<23?'#38287c':'#2a1c68');
    PG([[5,10],[18,10],[11,30],[5,30]],(x,y)=>(x+y)%2?'#4a3a98':'#42328a');
    R(4,10,52,1,'#ff7ac0');R(4,29,52,1,'#10143a');
    // sortie lumineuse
    R(4,21,14,9,'#1a1048');R(4,21,14,1,'#10e070');R(4,29,14,1,'#10e070');R(6,24,10,3,'#0a6a3a');R(7,25,8,1,'#8affb0');
    // jouets : ourson, lapin, canard, robot, balle, licorne
    const bl=(x,y,rx,ry,hi,ba,dk)=>S(x,y,rx,ry,hi,ba,dk,dk);
    // lapin
    bl(24,26,3.6,3.6,'#ffffff','#f0e8ff','#a090c8');R(22,19,2,5,'#f0e8ff');R(25,19,2,5,'#f0e8ff');R(23,20,1,3,'#ffa0c8');R(26,20,1,3,'#ffa0c8');P(23,26,'#10143a');P(26,26,'#10143a');P(24,28,'#ff7aa8');
    // canard
    bl(30,27,3.4,3.2,'#fff6a0','#ffd23f','#a8701a');R(34,27,3,2,'#ff8a2a');P(30,26,'#10143a');
    // robot
    R(37,24,7,7,'#8f96c8');R(37,24,7,2,'#c8d0f0');R(43,24,1,7,'#5a608f');P(39,27,'#58e0ff');P(42,27,'#58e0ff');R(39,29,3,1,'#ff5a6e');R(40,22,1,2,'#8f96c8');P(40,21,'#ff5a6e');
    // balle
    bl(48,27,3.8,3.8,'#aaffc8','#2fbf62','#146a3a');P(47,25,'#ffffff');
    // gros ourson
    bl(24,27,0.1,0.1,'#fff','#fff','#fff');
    bl(36,22,4.8,4.4,'#ffe0b0','#d08838','#7a4414');
    // pince
    R(1,9,0,0,'#000');R(19,11,36,1,'#ff4aa8');R(33,12,1,3,'#cfd4e8');R(30,11,7,2,'#8f96c8');R(31,14,5,2,'#ffd23f');L(31,16,29,19,'#e8ecff',2);L(36,16,38,19,'#e8ecff',2);L(29,19,31,21,'#e8ecff',1);L(38,19,36,21,'#e8ecff',1);
    bl(33,20,3.8,3.4,'#ffe0b0','#d08838','#7a4414');bl(30,17,1.6,1.6,'#ffe0b0','#d08838','#7a4414');bl(36,17,1.6,1.6,'#ffe0b0','#d08838','#7a4414');E(33,21,1.8,1.3,'#f0c890');P(31,19,'#10143a');P(35,19,'#10143a');P(33,21,'#10143a');
    // pupitre
    R(3,31,54,7,'#a01868');R(3,31,54,1,'#ff7ac0');R(5,33,6,3,'#10062a');S(8,33,2.4,2.4,'#ffa0a0','#e0354a','#7a1020','#7a1020');R(8,34,1,3,'#8f96c8');
    S(40,34,2.4,2.4,'#aaffc8','#2fbf62','#146a3a','#146a3a');S(47,34,2.4,2.4,'#fff6a0','#ffd23f','#a8701a','#a8701a');R(24,33,10,3,'#10062a');txt(g,'1',27,33,'#ffd23f');
    K(54,12,'#fff3a0');K(8,3,'#ffe066');
    return pxSvg(out(),W,H,2)}
  if(k==='dice2'){const W=60,H=39,g=mk2(W,H),{P,R,L,E,S,D,out,K,PG}=g;
    for(let y=0;y<H;y++)R(0,y,W,1,y<20?'#1a5a44':'#0e3a2e');
    E(30,24,28,13,'#217a58');E(30,24,22,10,'#2a8a66');
    for(let i=0;i<30;i++)P((i*23)%60,(i*11)%39,'#176a50');
    const pp={1:[[0,0]],2:[[-1,-1],[1,1]],3:[[-1,-1],[0,0],[1,1]],4:[[-1,-1],[1,-1],[-1,1],[1,1]],5:[[-1,-1],[1,-1],[0,0],[-1,1],[1,1]],6:[[-1,-1],[1,-1],[-1,0],[1,0],[-1,1],[1,1]]};
    const die=(x,y,s,fr,tp,sd,pip,v,tv)=>{E(x+s/2+3,y+s+1,s*.7,2.4,'rgba(0,0,0,.4)');
      for(let j=1;j<=5;j++)R(x+j,y-j,s,1,tp);for(let i=0;i<5;i++)R(x+s+i,y-i,1,s,sd);R(x,y,s,s,fr);
      R(x,y,s,1,mixc(fr,.45));R(x,y,1,s,mixc(fr,.25));R(x,y+s-1,s,1,mixc(fr,-.2));
      pp[v].forEach(([a,b])=>E(x+s/2+a*4.3,y+s/2+b*4.3,1.6,1.6,pip));
      E(x+s/2+2.5,y-2.5,1.5,1,pip);P(x+s+2,y+s/2-3,pip);P(x+s+2,y+s/2-1,pip);P(x+s+3,y+s/2+3,pip)};
    die(5,16,17,'#e0354a','#ff8a98','#9a1428','#fff',5,2);
    die(31,14,17,'#fbf8ee','#ffffff','#bdb8a2','#10143a',6,4);
    L(2,22,5,22,'rgba(255,255,255,.3)');L(1,26,4,26,'rgba(255,255,255,.3)');
    E(52,33,2.4,1.2,'#b8801a');E(52,32.6,2.2,1,'#ffd23f');
    K(3,5,'#ffe066');K(56,5,'#cfd8ff');K(30,36,'#fff3a0');
    return pxSvg(out(),W,H,2)}
  if(k==='lock'){const W=60,H=39,{P,R,L,E,S,D,out,K,PG}=mk2(W,H);const FT={A:['.#.','#.#','###','#.#','#.#'],B:['##.','#.#','##.','#.#','##.'],C:['###','#..','#..','#..','###'],E:['###','#..','##.','#..','###'],M:['#.#','###','###','#.#','#.#'],N:['#.#','###','###','#.#','#.#'],O:['###','#.#','#.#','#.#','###'],R:['##.','#.#','##.','#.#','#.#'],S:['.##','#..','###','..#','##.'],T:['###','.#.','.#.','.#.','.#.'],U:['#.#','#.#','#.#','#.#','###'],G:['###','#..','#.#','#.#','###'],D:['##.','#.#','#.#','#.#','##.'],I:['###','.#.','.#.','.#.','###'],L:['#..','#..','#..','#..','###'],1:['.#.','##.','.#.','.#.','###'],2:['##.','..#','.#.','#..','###'],3:['##.','..#','.#.','..#','##.'],4:['#.#','#.#','###','..#','..#'],5:['###','#..','##.','..#','##.'],6:['.##','#..','###','#.#','###'],7:['###','..#','.#.','.#.','.#.'],8:['###','#.#','###','#.#','###'],9:['###','#.#','###','..#','##.']};const gl=(ch,x,y,col)=>{const f=FT[ch];if(!f)return;f.forEach((r,jj)=>{for(let ii=0;ii<3;ii++)if(r[ii]==='#')P(x+ii,y+jj,col)})};
    for(let y=0;y<H;y++)R(0,y,W,1,y<20?'#232a68':'#1a1f55');
    /* anse */
    for(let a=0;a<=60;a++){const t=Math.PI+a/60*Math.PI,x=24+Math.cos(t)*10,y=14+Math.sin(t)*10;R(Math.round(x)-1,Math.round(y)-1,3,3,'#c4cbe6')}R(13,13,3,8,'#c4cbe6');R(33,13,3,8,'#c4cbe6');R(14,13,1,8,'#fff');R(34,13,1,8,'#fff');
    /* corps */
    R(6,20,38,19,'#8a6a1c');R(6,20,38,17,'#d4a62c');R(6,20,38,2,'#f4cc5c');R(6,35,38,2,'#b08418');R(6,20,2,17,'#e8bc44');R(42,20,2,17,'#b08418');
    [[10,'3'],[18,'0'],[26,'7'],[34,'1']].forEach(([x,d],i)=>{R(x-1,24,8,11,'#10143a');R(x,25,6,9,i===2?'#ffe066':'#f4f6ff');R(x,25,6,1,'rgba(0,0,0,.1)');gl(d,x+1,27,'#10143a')});
    /* clé */
    E(52,10,4.4,4.4,'#c4cbe6');E(52,10,2,2,'#1a1f55');R(51,14,3,17,'#c4cbe6');R(51,14,1,17,'#fff');R(54,24,3,2,'#c4cbe6');R(54,28,4,2,'#c4cbe6');
    P(50,7,'#fff');K(3,5,'#ffe066');K(56,34,'#cfd8ff');
    return pxSvg(out(),W,H,2)}
  if(k==='checkers'){const W=60,H=39,g=mk2(W,H),{P,R,L,E,S,D,out,K,PG}=g;
    for(let y=0;y<H;y++)R(0,y,W,1,y<20?'#3a2410':'#24160a');
    R(2,1,56,37,'#1a0e05');R(3,2,54,35,'#6a4220');R(4,3,52,33,'#c9a24a');R(5,4,50,31,'#3a2410');
    for(let j=0;j<4;j++)for(let i=0;i<6;i++){const x=6+i*8,y=5+j*7+(j>1?0:0),dk=(i+j)%2===1;R(x,y,8,7,dk?'#8a5a2a':'#ead9b0');if(dk){R(x,y,8,1,'#a8703a');R(x,y+6,8,1,'#6a4220')}else{R(x,y,8,1,'#fff3d0');R(x,y+6,8,1,'#d8c898')}}
    const pc=(i,j,ba,hi,dk,king)=>{const cx=6+i*8+4,cy=5+j*7+3.5;E(cx+.6,cy+2.6,3.8,2.2,'#1a0e05');E(cx,cy+1.4,3.8,3,dk);S(cx,cy,3.7,3.1,hi,ba,dk,dk);E(cx,cy-.2,2.2,1.6,ba);if(king){R(cx-2,cy-1,5,2,'#b8801a');R(cx-2,cy-1,5,1,'#ffd23f');P(cx-2,cy-2,'#ffd23f');P(cx,cy-3,'#fff3a0');P(cx+2,cy-2,'#ffd23f')}};
    pc(1,0,'#d93a4e','#ff9aa8','#7a1020');pc(3,0,'#d93a4e','#ff9aa8','#7a1020');pc(5,0,'#d93a4e','#ff9aa8','#7a1020');pc(2,1,'#d93a4e','#ff9aa8','#7a1020');pc(4,1,'#d93a4e','#ff9aa8','#7a1020',1);
    pc(3,2,'#f4e8c8','#ffffff','#a8987a');pc(1,2,'#f4e8c8','#ffffff','#a8987a');pc(0,3,'#f4e8c8','#ffffff','#a8987a');pc(4,3,'#f4e8c8','#ffffff','#a8987a',1);
    L(29,22,34,15,'#ffd23f');P(34,14,'#fff3a0');K(2,3,'#ffe066');K(57,36,'#fff3a0');
    return pxSvg(out(),W,H,2)}
  if(k==='chess'){const W=60,H=39,g=mk2(W,H),{P,R,L,E,S,D,out,K,PG}=g;
    for(let y=0;y<H;y++)R(0,y,W,1,y<20?'#3a4aa8':'#2a3a8a');
    E(30,18,27,17,'#4a5fc8');E(30,18,19,12,'#5a70d8');
    const WH=['#ffffff','#f4efe0','#c8c0a8','#8a8470'],BK=['#6a74c8','#2a2e5a','#161a3a','#0b0d22'];
    const prof=(cx,y0,rows,pal)=>{rows.forEach((hw,j)=>{for(let x=-hw;x<=hw;x++){const t=hw?x/hw:0;P(cx+x,y0+j,t<-.5?pal[0]:t<.15?pal[1]:t<.65?pal[2]:pal[3])}})};
    const rep=(v,n)=>Array(n).fill(v);
    // roi blanc
    R(17,2,2,6,'#f4efe0');R(15,4,6,2,'#f4efe0');R(17,2,1,6,'#fff');R(15,4,6,1,'#fff');
    prof(18,8,[3,4,5,5,4].concat(rep(3,2),[4,4,5,5,5,6,6,6,6,5,5],[6,7,7,8,8,8]),WH);
    R(9,26,19,1,'#fff');L(12,15,24,15,'#c8c0a8');
    // cavalier noir
    PG([[39,3],[41,6],[46,8],[50,14],[52,22],[53,26],[36,26],[36,23],[41,19],[40,17],[35,17],[32,15],[32,12],[35,9],[37,7],[37,4]],(x,y)=>{const t=(x+(y-3)*.25-32)/21;return t<.2?BK[0]:t<.5?BK[1]:t<.8?BK[2]:BK[3]});
    P(38,10,'#ffd23f');P(33,13,'#6a74c8');L(40,7,48,12,'#6a74c8');L(42,10,49,17,'#2a2e5a');
    prof(44,26,[10,10,11],BK);R(34,29,21,2,'#0b0d22');
    // echiquier
    for(let j=0;j<2;j++)for(let i=0;i<9;i++){const x=-2+i*8,y=31+j*4,dk=(i+j)%2===1;R(x,y,8,4,dk?'#8a5a2a':'#ead9b0');R(x,y,8,1,dk?'#a8703a':'#fff3d0')}
    R(0,30,60,1,'#2a1a08');R(9,29,19,2,'rgba(0,0,0,.0)');
    K(3,5,'#ffe066');K(56,4,'#cfd8ff');K(55,26,'#fff3a0');
    return pxSvg(out(),W,H,2)}
  if(k==='wordle'){const W=60,H=39,{P,R,L,E,S,D,out,K,PG}=mk2(W,H);const FT={A:['.#.','#.#','###','#.#','#.#'],B:['##.','#.#','##.','#.#','##.'],C:['###','#..','#..','#..','###'],E:['###','#..','##.','#..','###'],M:['#.#','###','###','#.#','#.#'],N:['#.#','###','###','#.#','#.#'],O:['###','#.#','#.#','#.#','###'],R:['##.','#.#','##.','#.#','#.#'],S:['.##','#..','###','..#','##.'],T:['###','.#.','.#.','.#.','.#.'],U:['#.#','#.#','#.#','#.#','###'],G:['###','#..','#.#','#.#','###'],D:['##.','#.#','#.#','#.#','##.'],I:['###','.#.','.#.','.#.','###'],L:['#..','#..','#..','#..','###'],1:['.#.','##.','.#.','.#.','###'],2:['##.','..#','.#.','#..','###'],3:['##.','..#','.#.','..#','##.'],4:['#.#','#.#','###','..#','..#'],5:['###','#..','##.','..#','##.'],6:['.##','#..','###','#.#','###'],7:['###','..#','.#.','.#.','.#.'],8:['###','#.#','###','#.#','###'],9:['###','#.#','###','..#','##.']};const gl=(ch,x,y,col)=>{const f=FT[ch];if(!f)return;f.forEach((r,jj)=>{for(let ii=0;ii<3;ii++)if(r[ii]==='#')P(x+ii,y+jj,col)})};
    for(let y=0;y<H;y++)R(0,y,W,1,y<20?'#232a68':'#1a1f55');
    const rows=[['A','I','M','E','R',[0,0,1,0,0]],['P','O','M','M','E',[2,1,2,0,0]],['M','O','T','S','_',[2,2,2,2,-1]]];
    const COL=['#3a3f68','#d9a640','#3fa05a'];
    [['SALON',[0,2,0,0,1]],['POMME',[2,1,0,0,0]],['MOTUS',[2,2,2,2,2]]].forEach(([w,r],j)=>{for(let i=0;i<5;i++){const x=7+i*9,y=3+j*11,col=COL[r[i]];R(x,y,8,10,'#10143a');R(x+1,y+1,6,8,col);R(x+1,y+1,6,1,'rgba(255,255,255,.25)');gl(w[i],x+2,y+3,'#fff')}});
    for(let i=0;i<5;i++){R(7+i*9,36,8,2,'#2a3170')}
    P(53,34,'#ffe066');K(54,30,'#ffe066');K(2,36,'#cfd8ff');
    return pxSvg(out(),W,H,2)}
  if(k==='anag'){const W=60,H=39,{P,R,L,E,S,D,out,K,PG}=mk2(W,H);const FT={A:['.#.','#.#','###','#.#','#.#'],B:['##.','#.#','##.','#.#','##.'],C:['###','#..','#..','#..','###'],E:['###','#..','##.','#..','###'],M:['#.#','###','###','#.#','#.#'],N:['#.#','###','###','#.#','#.#'],O:['###','#.#','#.#','#.#','###'],R:['##.','#.#','##.','#.#','#.#'],S:['.##','#..','###','..#','##.'],T:['###','.#.','.#.','.#.','.#.'],U:['#.#','#.#','#.#','#.#','###'],G:['###','#..','#.#','#.#','###'],D:['##.','#.#','#.#','#.#','##.'],I:['###','.#.','.#.','.#.','###'],L:['#..','#..','#..','#..','###'],1:['.#.','##.','.#.','.#.','###'],2:['##.','..#','.#.','#..','###'],3:['##.','..#','.#.','..#','##.'],4:['#.#','#.#','###','..#','..#'],5:['###','#..','##.','..#','##.'],6:['.##','#..','###','#.#','###'],7:['###','..#','.#.','.#.','.#.'],8:['###','#.#','###','#.#','###'],9:['###','#.#','###','..#','##.']};const gl=(ch,x,y,col)=>{const f=FT[ch];if(!f)return;f.forEach((r,jj)=>{for(let ii=0;ii<3;ii++)if(r[ii]==='#')P(x+ii,y+jj,col)})};
    for(let y=0;y<H;y++)R(0,y,W,1,y<20?'#232a68':'#1a1f55');
    const tile=(x,y,ch,col)=>{R(x,y+1,10,11,'#8a6a1c');R(x,y,10,11,'#f4bf4f');R(x+1,y+1,8,9,col||'#ffe066');R(x+1,y+1,8,1,'#fff3a8');gl(ch,x+3,y+3,'#10143a')};
    /* tuiles mélangées */
    tile(4,4,'M');tile(17,9,'E');tile(30,3,'C');tile(42,8,'O');
    /* flèches de mélange */
    L(8,20,50,20,'#8f96c8',1);PG([[50,17],[56,20],[50,23]],()=>'#8f96c8');
    /* tuiles rangées */
    [['C',6],['O',18],['M',30],['E',42]].forEach(([ch,x],i)=>tile(x,26,ch,'#7af09a'));
    R(4,24,50,1,'#2a3170');
    K(56,4,'#cfd8ff');K(2,36,'#ffe066');
    return pxSvg(out(),W,H,2)}
  if(k==='cryp'){const W=60,H=39,g=mk2(W,H),{P,R,L,E,S,D,out,K,PG}=g;
    for(let y=0;y<H;y++)R(0,y,W,1,y<20?'#232a68':'#1a1f55');
    R(2,2,56,24,'#0b0d22');
    const N=[[1,2,3,3,4,5,6],[7,1,8,9,2,3,1],[5,4,1,6,7,8,9]],LT={1:'A',3:'L',2:'R'};
    N.forEach((row,j)=>row.forEach((n,i)=>{const x=3+i*8,y=3+j*8,rv=LT[n];R(x,y,7,7,rv?'#ffe9a8':'#fbf8ee');R(x,y,7,1,rv?'#fff3c8':'#fff');R(x,y+6,7,1,rv?'#e0c070':'#d8d4c0');R(x+6,y,1,7,rv?'#e0c070':'#d8d4c0');
      if(rv)txt(g,rv,x+2,y+1,'#10143a');else txt(g,n,x+2,y+1,'#2a62c8')}));
    R(2,28,56,10,'#161b52');R(2,28,56,1,'#3a4aa8');
    [[1,'A'],[2,'R'],[3,'L'],[4,'T'],[5,'E']].forEach(([n,l],i)=>{const x=5+i*11;R(x,30,9,6,'#3a4aa8');R(x,30,9,1,'#6a7ad8');txt(g,n,x+1,31,'#fff');if(FNT[l])txt(g,l,x+5,31,'#ffe066')});
    K(58,3,'#ffe066');K(2,38,'#cfd8ff');
    return pxSvg(out(),W,H,2)}
  if(k==='pin'){const W=60,H=39,{P,R,L,E,S,D,out,G}=mk2(W,H);
    for(let y=0;y<H;y++)R(0,y,W,1,y<10?'#07061a':y<22?'#0b0a28':'#110e36');
    [[5,3],[14,1],[46,2],[55,5],[9,12],[50,10],[3,20],[57,22],[24,3],[40,5]].forEach(([x,y])=>P(x,y,'#8f86ff'));
    /* cadre */
    const rx=25,ry=15,cx=28,cy=16;
    for(let x=3;x<=53;x++){const u=(x-cx)/rx,y=cy-ry*Math.sqrt(Math.max(0,1-u*u));P(x,Math.round(y)-1,'#4a3fb0');P(x,Math.round(y),'#c6bcff');P(x,Math.round(y)+1,'#8d7dff');}
    for(let y=cy;y<=34;y++){P(2,y,'#4a3fb0');P(3,y,'#c6bcff');P(4,y,'#8d7dff')}
    for(let y=14;y<=38;y++){P(54,y,'#8d7dff');P(55,y,'#4a3fb0');P(58,y,'#8d7dff');P(59,y,'#4a3fb0')}
    for(let x=0;x<=1;x++)for(let y=0;y<39;y++)if(x==0)P(x,y,'#07061a');
    /* intérieur : fond sombre quadrillé */
    for(let y=3;y<35;y++)for(let x=5;x<53;x++){const u=(x-cx)/rx,top=cy-ry*Math.sqrt(Math.max(0,1-u*u));if(y>top+1&&!G.has(y*W+x)){P(x,y,(x+y)%6===0?'#1d1960':'#15124a')}}
    for(let y=14;y<38;y++)for(let x=56;x<58;x++)P(x,y,'#15124a');
    /* cibles */
    [[17,0],[26,1],[35,0]].forEach(([x,l])=>{R(x,7,8,3,l?'#ffe566':'#e0a21a');R(x,7,8,1,l?'#fffbd0':'#ffd23f');R(x,9,8,1,'#8a5d08');if(l){D(x-1,5,10,1,'#ffe566',1);D(x-1,10,10,1,'#ffe566',0)}});
    /* bumpers */
    const bump=(x,y,hi,ba,dk,glow)=>{D(x-8,y-8,17,17,glow,0);E(x,y,6.5,6.5,'#07061a');S(x,y,5.5,5.5,hi,ba,dk,dk);E(x+.5,y+.5,2.4,2.4,dk);E(x,y,1.8,1.8,ba);P(x-1,y-1,'#fff');P(x-3,y-3,'#fff');P(x-2,y-3,hi)};
    bump(16,17,'#ffc2cb','#ff5a6e','#8f1f2a','#3a1030');bump(38,17,'#d8f4ff','#5ad1ff','#1a6a98','#0f2d4a');bump(27,26,'#fff3a8','#ffd23f','#a07a10','#3a3010');
    /* guides + frondes */
    L(5,30,19,36,'#c6bcff');L(5,31,19,37,'#8d7dff');L(52,30,36,36,'#c6bcff');L(52,31,36,37,'#8d7dff');
    L(9,24,15,31,'#ff9aa6',2);L(10,24,16,31,'#ff5a6e',2);L(11,24,17,31,'#8f1f2a');L(47,24,41,31,'#ff9aa6',2);L(46,24,40,31,'#ff5a6e',2);L(45,24,39,31,'#8f1f2a');
    /* flippers */
    const flip=(x0,y0,x1,y1)=>{L(x0,y0-1,x1,y1-1,'#fff3a8');L(x0,y0,x1,y1,'#ffd23f',2);L(x0,y0+1,x1,y1+1,'#c98a10');E(x0,y0,2.4,2.4,'#ff5a6e');P(x0-1,y0-1,'#ffc2cb');E(x1,y1,1.2,1.2,'#fff3a8')};
    flip(21,36,26,38);flip(34,36,29,38);
    /* bille + traînée */
    [[48,18,'#3a3a66'],[47,20,'#4a4a80'],[46,22,'#6a6aa0']].forEach(([x,y,c])=>E(x,y,1,1,c));
    S(44,26,3,3,'#ffffff','#d8dcf0','#6a70a0');P(43,25,'#fff');P(47,29,'#2a2a4a');
    /* étincelles */
    [[16,10],[39,10],[22,21],[44,21]].forEach(([x,y])=>{P(x,y,'#fff');P(x-1,y,'#fff8c0');P(x+1,y,'#fff8c0');P(x,y-1,'#fff8c0');P(x,y+1,'#fff8c0')});
    /* ressort */
    for(let y=30;y<37;y++){P(56+(y%2),y,'#8f96c8');P(57-(y%2),y,'#4a4f7a')}R(55,29,4,2,'#c6cbee');R(55,37,4,1,'#4a4f7a');
    return pxSvg(out(),W,H,2)}
  if(k==='orb'){const W=60,H=39,{P,R,L,E,S,D,out}=mk2(W,H);
    for(let y=0;y<H;y++)R(0,y,W,1,y<13?'#10243a':y<26?'#0d1d33':'#0a1830');
    for(let i=-40;i<60;i+=9){L(i,0,i+39,39,'#14304a');L(i+39,0,i,39,'#12293f')}
    /* spirale */
    const pts=[];for(let i=0;i<=220;i++){const f=i/220,th=-2.5+f*Math.PI*1.8,rx=25-f*3,ry=16.5-f*1.5;pts.push([30+Math.cos(th)*rx,19.5+Math.sin(th)*ry])}
    pts.forEach(([x,y])=>E(x,y,4.6,4.6,'#2a4a6a'));pts.forEach(([x,y])=>E(x,y,3.9,3.9,'#07101e'));
    const hx=pts[220][0],hy=pts[220][1];D(hx-8,hy-8,17,17,'#5a2fb0',0);E(hx,hy,4.4,4.4,'#000');for(let a=0;a<6;a++)P(hx+Math.cos(a)*3,hy+Math.sin(a)*3,'#8a5be0');P(hx,hy,'#b58bff');
    const cols=[['#ffc2cb','#ff4d5e','#8f1f2a'],['#d8ecff','#4aa8ff','#1a5a98'],['#c8ffd8','#4be07a','#1d7a46'],['#fff3a8','#ffd23f','#a07a10'],['#e9c6ff','#b56bff','#6a2fb0']];
    let acc=0,ci=0,pat=[0,0,1,1,1,3,2,2,0,4,4,4,3,1,1,2,2,2,0,0,3,3,4,1,1,0,2,2,3,3,4,0];let last=pts[0],n=0;
    for(let i=1;i<=190&&n<32;i++){const q=pts[i];acc+=Math.hypot(q[0]-last[0],q[1]-last[1]);last=q;if(acc>=6.6){acc=0;const c3=cols[pat[n%pat.length]];S(q[0],q[1],3.1,3.1,c3[0],c3[1],c3[2],c3[2]);P(q[0]-1,q[1]-1,'#fff');n++}}
    /* tourelle */
    E(30,22,7.5,7.5,'#050a14');S(30,21,6.5,6.5,'#c0d0e8','#7a90b0','#3a4e6a','#2a3a56');E(30,21,2.8,2.8,'#16233a');S(30,21,1.8,1.8,'#fff3a8','#ffd23f','#a07a10');
    L(31,19,36,14,'#4a6488',2);L(30,19,35,14,'#7a90b0');R(36,10,0,0,'#fff');S(38,12,3,3,'#ffc2cb','#ff4d5e','#8f1f2a','#8f1f2a');P(37,11,'#fff');
    for(let i=0;i<5;i++)P(41+i*2.4,9-i*1.5,'#6a86a8');
    [[12,6],[50,30],[7,28]].forEach(([x,y])=>{P(x,y,'#fff');P(x-1,y,'#cfe8ff');P(x+1,y,'#cfe8ff');P(x,y-1,'#cfe8ff');P(x,y+1,'#cfe8ff')});
    return pxSvg(out(),W,H,2)}
  if(k==='mole'){const {cl,R,P}=mk(),W=36,H=24;
    const E=(cx,cy,rx,ry,c,f)=>{for(let y=0;y<H;y++)for(let x=0;x<W;x++){const d=((x+.5-cx)/rx)**2+((y+.5-cy)/ry)**2;if(d<=1&&(!f||f(x,y)))P(x,y,c)}};
    R(0,0,W,H,'#16301f');R(0,0,W,6,'#1a3826');[[2,8],[30,9],[6,21],[31,21],[14,3],[22,2]].forEach(([x,y])=>{P(x,y,'#2c5a3c');P(x,y-1,'#2c5a3c');P(x+1,y,'#3a7a52')});
    E(18,20,15.5,4.5,'#2a1a10');
    const body=(x,y)=>y<=19;
    E(18,12,8.5,9.5,'#8a5a34',body);E(18,12,8.5,9.5,'#b07a4a',(x,y)=>body(x,y)&&x<13&&y<13);E(19.5,13,7,8,'#8a5a34',body);
    E(18,12,8.5,9.5,'#5e3a1e',(x,y)=>body(x,y)&&x>=24);
    E(11.5,4.5,2.6,2.6,'#8a5a34');E(24.5,4.5,2.6,2.6,'#8a5a34');E(11.5,4.7,1.5,1.5,'#ff9fb0');E(24.5,4.7,1.5,1.5,'#ff9fb0');
    R(13,8,3,3,'#ffffff');R(21,8,3,3,'#ffffff');R(14,9,2,2,'#0b0d22');R(22,9,2,2,'#0b0d22');P(14,9,'#ffffff');P(22,9,'#ffffff');
    R(11,7,5,1,'#5e3a1e');R(21,7,5,1,'#5e3a1e');
    E(18,13.5,3.6,2.6,'#ff9fb0');E(17.5,12.8,1.6,1,'#ffd1d8');P(16,13,'#7a2a3a');P(20,13,'#7a2a3a');
    R(17,16,2,3,'#ffffff');P(18,16,'#d9dff5');
    E(18,20.5,15.5,4.5,'#5e3a1e',(x,y)=>y>=20);E(18,20,15.5,3,'#7a4e2a',(x,y)=>y>=19&&y<=20);E(18,19.4,12,1.4,'#9a6a3c',(x,y)=>y===19);
    R(8,18,4,2,'#b07a4a');R(24,18,4,2,'#b07a4a');[[8,17],[10,17],[24,17],[26,17]].forEach(([x,y])=>P(x,y,'#f4e6d0'));
    [[3,19],[4,18],[33,19],[32,18],[1,22],[34,22],[10,23],[26,23]].forEach(([x,y])=>{P(x,y,'#3fa874');P(x,y-1,'#58d6a0')});
    R(29,5,2,12,'#c98a52');R(29,5,1,12,'#e6b27a');R(26,1,8,5,'#ff5a6e');R(26,1,8,1,'#ff9aa8');R(26,5,8,1,'#c93a50');R(26,1,1,5,'#ff9aa8');R(33,1,1,5,'#c93a50');
    [[5,4],[4,5],[6,5],[5,6],[5,5]].forEach(([x,y])=>P(x,y,x===5&&y===5?'#fff3a8':'#ffe066'));
    return pxSvg(cl,W,H,3)}
  if(k==='mine'){const {cl,R,P}=mk(),CS=7,D={1:['.#.','##.','.#.','.#.','###'],2:['###','..#','###','#..','###'],3:['###','..#','.##','..#','###']},NC={1:'#5ad1ff',2:'#7dffb0',3:'#ff7d8c'};
    const M=[['r','1','c','c','f'],['r','1','c','c','c'],['r','2','2','c','c'],['r','r','1','c','m']];
    M.forEach((row,cy)=>row.forEach((v,cx)=>{const X=cx*CS,Y=cy*CS;
      if(v==='c'||v==='f'){R(X,Y,CS,CS,'#4a54b0');R(X,Y,CS,1,'#8f9bff');R(X,Y,1,CS,'#8f9bff');R(X,Y+CS-1,CS,1,'#1c2260');R(X+CS-1,Y,1,CS,'#1c2260');P(X+1,Y+1,'#b7c0ff')}
      else{R(X,Y,CS,CS,v==='m'?'#ff5a6e':'#10132e');R(X,Y,CS,1,v==='m'?'#ff9aa8':'#1c2150');R(X,Y,1,CS,v==='m'?'#ff9aa8':'#1c2150')}
      if(v==='f'){R(X+3,Y+1,1,5,'#e8ecff');R(X+1,Y+5,5,1,'#e8ecff');[[4,1],[5,2],[4,3],[4,2]].forEach(([i,j])=>P(X+i,Y+j,'#ff5a6e'));P(X+4,Y+1,'#ff9aa8')}
      if(v==='m'){[[3,1],[1,3],[5,3],[3,5],[2,2],[4,2],[2,4],[4,4]].forEach(([i,j])=>P(X+i,Y+j,'#0b0d22'));R(X+2,Y+2,3,3,'#0b0d22');P(X+2,Y+2,'#ffffff');P(X+5,Y+1,'#ffe066')}
      if(D[v]){D[v].forEach((r,j)=>{for(let i=0;i<3;i++)if(r[i]==='#')P(X+2+i,Y+1+j,NC[v])})}}));
    return pxSvg(cl,35,28,3)}
  if(k==='c4'){const {cl,R,P}=mk(),W=36,H=31;
    R(0,0,W,H,'#2a4bbf');R(0,0,W,1,'#5b7df0');R(0,0,1,H,'#4263dc');R(0,H-1,W,1,'#1a2f85');R(W-1,0,1,H,'#1a2f85');
    const g=[[0,0,0,0,2,0,0],[0,0,0,1,0,0,0],[0,0,0,1,0,0,0],[0,0,1,2,0,0,0],[0,1,2,1,2,0,0],[1,2,2,1,2,2,0]];
    const disc=(x,y,c)=>{const S=['.##.','####','####','.##.'];S.forEach((r,j)=>{for(let i=0;i<4;i++)if(r[i]==='#')P(x+i,y+j,c)})};
    for(let r=0;r<6;r++)for(let c0=0;c0<7;c0++){const v=g[r][c0],x=1+c0*5,y=1+r*5;
      disc(x,y,'#0b0d22');if(!v)continue;const base=v===1?'#ff5a6e':'#ffd23f';disc(x,y,base);P(x+1,y,mixc(base,.5));P(x+1,y+1,mixc(base,.5));P(x+2,y+3,mixc(base,-.3));P(x+1,y+3,mixc(base,-.3));P(x+3,y+2,mixc(base,-.25))}
    [[0,5],[1,4],[2,3],[3,2]].forEach(([cx,cy])=>{const x=1+cx*5,y=1+cy*5;P(x+2,y+1,'#ffffff');P(x+1,y+2,'#ffd1d8');P(x+2,y+2,'#ffffff')});
    return pxSvg(cl,W,H,2)}
  if(k==='ttt'){const {cl,R,P}=mk(),CS=7,L=2;
    [CS,2*CS+L].forEach(o=>{R(o,0,L,25,'#6a74d6');R(o,0,1,25,'#a0a8f5');R(0,o,25,L,'#6a74d6');R(0,o,25,1,'#a0a8f5')});
    const pos=i=>i*(CS+L);
    const X=(cx,cy,c)=>{const x=pos(cx),y=pos(cy);for(let i=0;i<CS;i++){[[i,i],[i+1,i],[CS-1-i,i],[CS-2-i,i]].forEach(([a,b])=>{if(a>=0&&a<CS)P(x+a,y+b,i<3?mixc(c,.35):c)})}};
    const O=(cx,cy,c)=>{const x=pos(cx),y=pos(cy);for(let i=0;i<CS;i++)for(let j=0;j<CS;j++){const d=Math.hypot(i-3,j-3);if(d>=2.1&&d<=3.5)P(x+i,y+j,(i+j<5)?mixc(c,.35):c)}};
    X(0,0,'#5ad1ff');O(1,0,'#ff8fc8');O(0,1,'#ff8fc8');X(1,1,'#5ad1ff');X(2,2,'#5ad1ff');O(1,2,'#ff8fc8');
    return pxSvg(cl,25,25,3)}
  if(k==='dice'){const {cl,R,P}=mk();
    const die=(x,y,n,c,pipc)=>{R(x,y,n,n,c);R(x,y,n,1,mixc(c,.35));R(x,y,1,n,mixc(c,.35));R(x,y+n-1,n,1,mixc(c,-.35));R(x+n-1,y,1,n,mixc(c,-.35));
      [[0,0],[n-1,0],[0,n-1],[n-1,n-1]].forEach(([i,j])=>{const q=cl.findIndex(z=>z[0]===x+i&&z[1]===y+j);if(q>=0)cl.splice(q,1)});};
    R(2,19,26,1,'#1a1f4d');
    die(1,1,17,'#ff7a59');
    [[3,3],[11,3],[7,7],[3,11],[11,11]].forEach(([i,j])=>{R(1+i,1+j,3,3,'#3a1208');P(1+i,1+j,'#6b2a18')});
    die(18,7,12,'#8a6bff');
    [[1,0,1,1],[2,0,2,0]].length;
    const sk=['.###.','#####','#.#.#','.###.','.#.#.'];sk.forEach((r,j)=>{for(let i=0;i<5;i++)if(r[i]==='#')P(21+i,10+j,(j===2&&(i===1||i===3))?'#2a1a66':'#f4f1ff')});
    P(3,2,'#ffffff');P(20,7,'#ffffff');
    return pxSvg(cl,30,20,3)}
  if(k==='inv'){const sh=SHIPS[state.invShip||0],{cl,R,P}=mk();
    [[1,1],[22,2],[5,16],[19,15],[12,9],[2,10],[21,9]].forEach(([x,y],i)=>P(x,y,i%2?'#8f96c8':'#4a557f'));
    const al=(x,y,c)=>{['.#.....#.','..#...#..','.#######.','##.###.##','#########','#.#####.#','#.#...#.#','...##.##.'].slice(0,0);const A=['..#...#..','...#.#...','..#####..','.##.#.##.','#########','#.#####.#','#.#...#.#','...##.##.'];A.forEach((r,j)=>{for(let i=0;i<9;i++)if(r[i]==='#')P(x+i,y+j,j<3?mixc(c,.3):j>5?mixc(c,-.3):c)})};
    al(0,0,'#7dffb0');al(15,0,'#ff7d8c');
    R(11,9,1,3,'#fff3a8');P(11,8,'#ffffff');
    sh.rows.forEach((r,y)=>{for(let x=0;x<r.length;x++)if(r[x]==='#')P(7+x,11+y-0,y<2?mixc(sh.col,.4):y>=5?mixc(sh.col,-.35):sh.col)});
    P(7+5,11+3,'#ffffff');P(7+5,11+2,mixc(sh.col,.7));
    return pxSvg(cl,24,19,4)}
  if(k==='snake'){const {cl,R,P}=mk(),B=(bx,by,c)=>{R(bx*3,by*3,3,3,c);R(bx*3,by*3,3,1,mixc(c,.3));R(bx*3,by*3+2,3,1,mixc(c,-.3))};
    [[0,3],[1,3],[2,3],[3,3],[3,2],[3,1],[4,1],[5,1]].forEach(([x,y],i)=>B(x,y,i%2?'#3fcf86':'#58e0a0'));
    [[1,3],[3,3],[3,1]].forEach(([x,y])=>P(x*3+1,y*3+1,'#2a9a66'));
    B(6,1,'#7af0bd');P(19,3,'#ffffff');P(19,5,'#ffffff');P(20,3,'#0b0d22');P(20,5,'#0b0d22');P(21,4,'#ff4d66');P(22,4,'#ff4d66');P(23,3,'#ff4d66');P(23,5,'#ff4d66');
    R(24,9,5,5,'#ff5a6e');R(25,8,3,1,'#ff5a6e');R(24,9,1,1,'#ff5a6e');P(25,9,'#ffc2cb');P(25,10,'#ffc2cb');R(24,13,5,1,'#c93a50');P(28,9,'#c93a50');
    P(26,6,'#7b4a2a');P(26,7,'#7b4a2a');P(27,5,'#58e0a0');P(28,5,'#58e0a0');P(28,6,'#3fcf86');
    return pxSvg(cl,30,15,4)}
  if(k==='brick'){const {cl,R,P}=mk(),RW=['#ff6a7a','#ffa05a','#f4d35e','#58d6a0'];
    RW.forEach((c,y)=>[0,5,10,15].forEach(x=>{if((y===1&&x===5)||(y===2&&x===15))return;R(x,y*3,4,2,c);R(x,y*3,4,1,mixc(c,.35));R(x,y*3+1,4,1,mixc(c,-.25))}));
    P(12,9,'#ffffff');P(12,10,'#ffffff');P(13,9,'#ffffff');P(13,10,'#c9d0ff');P(11,11,'#6a74d6');P(10,12,'#3a4392');
    R(5,14,10,2,'#e8ecff');R(5,15,10,1,'#8f96c8');R(4,14,1,2,'#ff5a6e');R(15,14,1,2,'#ff5a6e');
    return pxSvg(cl,19,16,5)}
  if(k==='pong'){const {cl,R,P}=mk(),W='#e8ecff';
    R(0,0,26,1,'#3a4392');R(0,13,26,1,'#3a4392');
    for(let y=2;y<13;y+=2)P(13,y,'#4a557f');
    R(2,4,2,6,W);R(2,4,1,6,'#ffffff');R(3,4,1,6,'#9aa6e8');R(22,5,2,6,W);R(22,5,1,6,'#ffffff');R(23,5,1,6,'#9aa6e8');
    R(15,6,2,2,'#7dffb0');P(15,6,'#d6ffe8');P(12,6,'#2f8a5e');P(13,6,'#3fa874');P(11,5,'#1f5a40');P(10,5,'#1a4a36');P(12,7,'#2f8a5e');P(14,6,'#58d6a0');
    const dg={3:['###','..#','###','..#','###'],5:['###','#..','###','..#','###']};
    dg[3].forEach((r,j)=>{for(let i=0;i<3;i++)if(r[i]==='#')P(7+i,2+j-1+1,'#6a74d6')});
    dg[5].forEach((r,j)=>{for(let i=0;i<3;i++)if(r[i]==='#')P(16+i,2+j-1+1,'#6a74d6')});
    return pxSvg(cl,26,14,4)}
  if(k==='blocks'){const {cl,R,P}=mk(),C=['#5ad1ff','#ffe066','#c79bff','#7dffb0','#ff7d8c','#ffa05a'];
    R(0,0,26,14,'#0e1130');R(0,0,26,1,'#3a4392');R(0,0,1,14,'#3a4392');R(25,0,1,14,'#3a4392');R(0,13,26,1,'#5560c8');
    const bl=(x,y,c)=>{const X=1+x*3,Y=1+y*3;R(X,Y,3,3,c);R(X,Y,3,1,mixc(c,.45));P(X,Y+1,mixc(c,.45));R(X,Y+2,3,1,mixc(c,-.4));P(X+2,Y+1,mixc(c,-.4))};
    [[0,3,0],[1,3,0],[2,3,0],[3,3,0],[4,3,3],[5,3,3],[5,2,3],[6,2,3],[6,3,1],[7,3,1],[7,2,1],[6,1,1],[0,2,2],[1,2,2],[1,1,2],[2,2,4],[3,2,4],[3,1,4],[4,2,5],[4,1,5],[4,0,5]].forEach(([x,y,i])=>bl(x,y,C[i]));
    return pxSvg(cl,26,14,4)}
  if(k==='memo'){const {cl,P}=mk(),C=['#3ddc84','#ff5a6e','#ffd23f','#4a8bff'],c0=12;
    for(let y=0;y<25;y++)for(let x=0;x<25;x++){const dx=x-c0,dy=y-c0,r=Math.hypot(dx,dy);if(r<4.2||r>12.4)continue;if(Math.abs(Math.abs(dx)-Math.abs(dy))<1)continue;
      const i=Math.abs(dx)>Math.abs(dy)?(dx>0?1:3):(dy>0?2:0);let c=C[i];
      if(r<5.4)c=mixc(c,.4);else if(r>11.2)c=mixc(c,-.4);else if((dx+dy)<-6&&r<10)c=mixc(c,.2);
      if(i===0)c=mixc(c,.15);P(x,y,c)}
    for(let y=0;y<25;y++)for(let x=0;x<25;x++){const r=Math.hypot(x-c0,y-c0);if(r<3.3)P(x,y,r>2.4?'#e8ecff':'#1a1f4d')}
    P(12,12,'#ffd23f');P(11,12,'#ffd23f');P(13,12,'#ffd23f');P(12,11,'#ffd23f');P(12,13,'#ffd23f');P(9,3,'#ffffff');P(10,3,'#d9ffe8');
    return pxSvg(cl,25,25,3)}
  if(k==='mine'){const cl=[],cell=(cx2,cy2,type,num)=>{const bx=cx2*5,by=cy2*5;for(let i=0;i<5;i++)for(let j=0;j<5;j++){let col;
      if(type==='c'){col=i===0||j===0?'#6a74d6':i===4||j===4?'#222a66':'#3a4392'}else col='#10132e';cl.push([bx+i,by+j,col])}
      if(type==='n'){const C=['','#5ad1ff','#7dffb0','#ff7d8c'][num];[[1,1],[2,1],[2,2],[2,3],[1,3],[3,3]].forEach(([i,j])=>{if(num===1||num===2||num===3)cl.push([bx+i,by+j,C])})}
      if(type==='m'){[[2,1],[2,2],[2,3],[1,2],[3,2]].forEach(([i,j])=>cl.push([bx+i,by+j,'#ff5a6e']));cl.push([bx+2,by+2,'#ffd1d8'])}
      if(type==='f'){[[2,1],[3,1],[2,2],[2,3]].forEach(([i,j],q)=>cl.push([bx+i,by+j,q<2?'#ff5a6e':'#e8ecff']))}};
    const M=[['c','n1','n2','c','c','c'],['c','n1','m','n3','c','f'],['c','n1','n1','n1','c','c'],['c','c','c','c','c','c']];
    M.forEach((r,y)=>r.forEach((v,x)=>cell(x,y,v[0]==='n'?'n':v,+v[1]||0)));return pxSvg(cl,30,20,3)}
  if(k==='c4'){const cl=[],R=(x,y,w,h,c)=>{for(let i=0;i<w;i++)for(let j=0;j<h;j++)cl.push([x+i,y+j,c])};R(0,0,25,22,'#233f9e');R(0,0,25,1,'#3a5fd0');
    const D=['..?????','.......','..?....','.#@?...','.@#@#..','@#@#@#.'];const g=[[0,0,0,0,0,0,0],[0,0,0,0,0,0,0],[0,0,0,0,0,0,0],[0,0,0,1,0,0,0],[0,0,2,1,2,0,0],[0,1,2,1,1,2,0]];
    for(let r=0;r<6;r++)for(let c0=0;c0<7;c0++){const v=g[r][c0],x=1+c0*3.3,y=1+r*3.3,col=v===1?'#ff5a6e':v===2?'#ffd23f':'#0b0d22';R(Math.floor(x),Math.floor(y),3,3,col);if(v)cl.push([Math.floor(x),Math.floor(y),v===1?'#ff9aa8':'#ffe98a'])}
    return pxSvg(cl,25,22,3)}
  if(k==='ttt'){const cl=[],R=(x,y,w,h,c)=>{for(let i=0;i<w;i++)for(let j=0;j<h;j++)cl.push([x+i,y+j,c])};
    R(6,0,1,19,'#6a74d6');R(12,0,1,19,'#6a74d6');R(0,6,19,1,'#6a74d6');R(0,12,19,1,'#6a74d6');
    const X=(x,y)=>{for(let i=0;i<5;i++){cl.push([x+i,y+i,'#5ad1ff']);cl.push([x+4-i,y+i,'#5ad1ff'])}};
    const O=(x,y)=>{[[1,0],[2,0],[3,0],[0,1],[4,1],[0,2],[4,2],[0,3],[4,3],[1,4],[2,4],[3,4]].forEach(([i,j])=>cl.push([x+i,y+j,'#ff8fc8']))};
    X(1,1);O(7,1);X(13,1);O(1,7);X(7,7);O(13,13);X(1,13);return pxSvg(cl,19,19,3)}
  if(k==='hang'){const cl=[],R=(x,y,w,h,c)=>{for(let i=0;i<w;i++)for(let j=0;j<h;j++)cl.push([x+i,y+j,c])};
    R(1,15,10,1,'#8f96c8');R(3,1,1,14,'#8f96c8');R(3,1,8,1,'#8f96c8');R(4,2,2,2,'#8f96c8');R(10,2,1,2,'#8f96c8');
    R(9,4,3,3,'#ffe066');R(10,7,1,4,'#ffe066');R(8,8,2,1,'#ffe066');R(11,8,2,1,'#ffe066');R(9,11,1,3,'#ffe066');R(11,11,1,3,'#ffe066');
    R(9,5,1,1,'#0b0d22');R(11,5,1,1,'#0b0d22');
    [[14,12],[17,12],[20,12],[23,12]].forEach(([x,y],i)=>{R(x,y+3,2,1,'#4a54b0');if(i<2)R(x,y,2,2,'#e8ecff')});return pxSvg(cl,26,17,3)}
  if(k==='memo'){const cl=[],C=['#3ddc84','#ff5a6e','#ffd23f','#4a8bff'],L=['#9af5c0','#ff9aa8','#ffe98a','#9ac0ff'],c0=9;
    for(let y=0;y<19;y++)for(let x=0;x<19;x++){const dx=x-c0,dy=y-c0,r=Math.hypot(dx,dy);if(r<3.2||r>9.2)continue;if(Math.abs(Math.abs(dx)-Math.abs(dy))<.8)continue;
      const i=Math.abs(dx)>Math.abs(dy)?(dx>0?1:3):(dy>0?2:0);cl.push([x,y,i===0&&r<5?L[0]:C[i]])}
    cl.push([9,9,'#e8ecff'],[8,9,'#e8ecff'],[10,9,'#e8ecff'],[9,8,'#e8ecff'],[9,10,'#e8ecff']);return pxSvg(cl,19,19,3)}
  if(k==='maze'){const MCI=(MAZEC[state.mazeCol||0]||MAZEC[0])[1],cl=[],M=['###############','#o..#.....#..o#','#.#.#.###.#.#.#','#.#...#.#...#.#','#.###.#.#.###.#','#o..E.....P..o#','###############'];
    const PX=(x,y,c)=>cl.push([x,y,c]);
    M.forEach((r,y)=>{for(let x=0;x<r.length;x++){const ch=r[x],bx=x*3,by=y*3;
      if(ch==='#'){for(let i=0;i<3;i++){PX(bx+i,by,'#5560c8');PX(bx+i,by+1,'#3a4392');PX(bx+i,by+2,'#222a66')}}
      else{for(let i=0;i<3;i++)for(let j=0;j<3;j++)PX(bx+i,by+j,'#0e1130');
        if(ch==='.')PX(bx+1,by+1,'#f4bf4f');
        else if(ch==='o'){PX(bx+1,by,'#ffe9a8');PX(bx,by+1,'#ffe9a8');PX(bx+1,by+1,'#fff6d6');PX(bx+2,by+1,'#ffe9a8');PX(bx+1,by+2,'#ffe9a8')}
        else if(ch==='P'){for(let i=0;i<3;i++)for(let j=0;j<3;j++)PX(bx+i,by+j,j===0?mixc(MCI,.55):MCI);PX(bx,by+1,'#ffffff');PX(bx+2,by+1,'#ffffff');PX(bx+1,by+1,mixc(MCI,-.5))}
        else if(ch==='E'){[[1,0],[0,1],[1,1],[2,1],[1,2]].forEach(([i,j])=>PX(bx+i,by+j,'#ff5a6e'));PX(bx+1,by+1,'#ffd1d8')}}}});
    return pxSvg(cl,45,21,3)}
  if(k==='cross'){const cl=[],R=(x,y,w,h,c)=>{for(let i=0;i<w;i++)for(let j=0;j<h;j++)cl.push([x+i,y+j,c])};
    R(0,0,30,2,'#2f7a52');R(0,12,30,2,'#2f7a52');R(0,2,30,10,'#2c315e');R(0,2,30,1,'#3a4090');
    [[2,0],[9,1],[16,0],[23,1],[28,0],[5,13],[13,12],[21,13],[27,12]].forEach(([x,y])=>R(x,y,1,1,'#58d6a0'));
    for(let i=0;i<30;i+=6)R(i,6,3,1,'#8f96c8');
    R(3,2,5,1,'#ff9aa8');R(1,3,10,3,'#ff5a6e');R(1,3,10,1,'#ff7d8c');R(3,3,5,1,'#9fd8ff');R(2,5,3,1,'#0b0d22');R(7,5,3,1,'#0b0d22');R(10,4,1,1,'#ffe9a8');
    R(8,7,10,4,'#d9e0ff');R(8,9,10,1,'#9aa6e8');R(4,8,4,3,'#ffd23f');R(4,8,2,1,'#9fd8ff');R(3,10,1,1,'#ffe9a8');R(5,11,2,1,'#0b0d22');R(10,11,2,1,'#0b0d22');R(15,11,2,1,'#0b0d22');
    const k2=CSKINS[state.crossSkin||0]||CSKINS[0];k2.rows.forEach((r,j)=>{for(let i=0;i<r.length;i++){const ch=r[i];if(ch!=='.')cl.push([20+i,2+j,ch==='#'?k2.m:ch==='o'?k2.o:k2.x])}});return pxSvg(cl,30,14,4)}
  if(k==='blocks'){const cl=[],C=['#5ad1ff','#ffe066','#c79bff','#7dffb0','#ff7d8c','#ffa05a'],bl=(x,y,c)=>{for(let i=0;i<2;i++)for(let j=0;j<2;j++)cl.push([x*2+i,y*2+j,c])};
    [[0,3,0],[1,3,0],[2,3,0],[3,3,0],[4,3,3],[5,3,3],[5,2,3],[6,2,3],[6,3,1],[7,3,1],[7,2,1],[6,1,1],[0,2,2],[1,2,2],[1,1,2],[2,2,4],[3,2,4],[3,1,4],[4,2,5],[4,1,5],[4,0,5]].forEach(([x,y,i])=>bl(x,y,C[i]));return pxSvg(cl,16,8,6)}
  if(k==='inv'){const sh=SHIPS[state.invShip||0],cl=[];sh.rows.forEach((r,y)=>{for(let x=0;x<r.length;x++)if(r[x]==='#')cl.push([x,y,sh.col])});return pxSvg(cl,11,7,7)}
  if(k==='snake'){const G='#58d6a0',cl=[];const bl=(x,y,c)=>{for(let i=0;i<2;i++)for(let j=0;j<2;j++)cl.push([x*2+i,y*2+j,c])};
    [[0,4],[1,4],[2,4],[3,4],[3,3],[3,2],[4,2],[5,2]].forEach(([x,y])=>bl(x,y,G));bl(6,2,'#a8ffd9');cl.push([13,4,'#0b0d22']);
    bl(9,2,'#ff7d8c');cl.push([19,3,'#8fe38f'],[20,2,'#8fe38f']);return pxSvg(cl,24,12,5)}
  if(k==='brick'){const cl=[],RW=['#ff6a7a','#ffa05a','#f4d35e'];
    RW.forEach((c,y)=>[0,4,8].forEach(x=>{if(y===1&&x===4)return;for(let i=0;i<3;i++)cl.push([x+i,y*2,c])}));
    cl.push([5,5,'#ffffff']);for(let x=2;x<=8;x++)cl.push([x,8,'#e8ecff']);return pxSvg(cl,11,9,7)}
  if(k==='pong'){const cl=[],W2='#e8ecff';for(let y=1;y<=3;y++)cl.push([0,y,W2]);for(let y=3;y<=5;y++)cl.push([10,y,W2]);for(let y=0;y<7;y+=2)cl.push([5,y,'#4a557f']);cl.push([7,2,'#7dffb0'],[8,2,'#7dffb0'],[7,3,'#7dffb0'],[8,3,'#7dffb0']);return pxSvg(cl,11,7,8)}
  if(k==='rocks'){const cl=[],BASE='#8f98d0',HI='#b9c1f0',SD='#6a72a8',col=(ROCKC[state.rocksCol||0]||ROCKC[0])[1],sk=SHIPS[state.rocksSkin||0]||SHIPS[0];
    const rock=['...######...','..########..','.##########.','############','############','############','.##########.','..########..','...######...'];
    rock.forEach((r,y)=>{for(let x=0;x<r.length;x++)if(r[x]==='#'){let c=BASE;if(x+y<8&&(x<2||y<2||x+y<6))c=HI;if(x+y>14)c=SD;cl.push([x,y+1,c])}});
    [[4,4],[5,4],[4,5],[8,7],[7,7],[3,7]].forEach(([x,y])=>{const i=cl.findIndex(c=>c[0]===x&&c[1]===y);if(i>=0)cl[i][2]=SD});
    [[13,1],[14,1],[13,2],[14,2],[15,2]].forEach(([x,y])=>cl.push([x,y,BASE]));[[13,2],[13,1]].forEach(([x,y])=>{const i=cl.findIndex(c=>c[0]===x&&c[1]===y&&c[2]===BASE);if(i>=0)cl[i][2]=HI});
    sk.rows.forEach((r,y)=>{for(let x=0;x<r.length;x++)if(r[x]==='#')cl.push([20+y,10-x,sk.col])});
    [[16,5],[18,5]].forEach(([x,y])=>cl.push([x,y,'#ffffff']));
    return pxSvg(cl,28,11,4)}
  if(k==='glide'){const cl=[],B='#2fbf9a',HL='#5fe0bf',SH='#1f8f73',CP='#8af0d3',CS='#4fc9a8';
    const pipe=(y0,y1)=>{for(let y=y0;y<=y1;y++){cl.push([15,y,HL]);for(let x=16;x<=18;x++)cl.push([x,y,B]);cl.push([19,y,SH])}};
    const cap=(y,c2)=>{for(let x=14;x<=20;x++)cl.push([x,y,x===20?c2:CP])};
    pipe(0,2);cap(3,CS);cap(4,SH);pipe(11,13);cap(9,CS);cap(10,SH);
    cl.push([17,6,'#fff0b0'],[18,6,'#f4bf4f'],[17,7,'#f4bf4f'],[18,7,'#b8860b']);
    GSKINS[0].rows.forEach((r,y)=>{for(let x=0;x<r.length;x++)if(r[x]==='#')cl.push([x+2,y+4,(x===6&&y===1)?'#ffffff':(y===2?'#ffb48a':'#ff9f6b')])});
    [[0,6],[1,6],[0,8],[1,8]].forEach(([x,y])=>cl.push([x,y,'#4a557f']));
    return pxSvg(cl,21,14,4.5)}
  return ARCADE[k].ico}
function viewWords(){
  if(ARCADE[ui.game])return arcadeView(ui.game);
  return `<div class="stack"><div class="packs gm">${gsort(Object.keys(ARCADE).filter(k=>ARCADE[k].cat==='mots')).map(k=>`<article class="pk" style="--a:${ARCADE[k].a}"><div class="gico" aria-hidden="true">${icoOf(k)}</div><div><h3>${ARCADE[k].name}</h3><p>${ARCADE[k].short}</p></div><div class="btns"><button class="btn pri" data-act="game" data-g="${k}">Jouer</button></div></article>`).join('')}</div></div>`;
}
function viewCasino(){
  if(ARCADE[ui.game])return arcadeView(ui.game);
  return `<div class="stack"><p class="mut small" style="margin:0 0 4px">Ici, tu mises tes pièces : la banque bouge en direct. Joue avec modération !</p><div class="packs gm">${gsort(Object.keys(ARCADE).filter(k=>ARCADE[k].cat==='casino')).map(k=>`<article class="pk" style="--a:${ARCADE[k].a}"><div class="gico" aria-hidden="true">${icoOf(k)}</div><div><h3>${ARCADE[k].name}</h3><p>${ARCADE[k].short}</p></div><div class="btns"><button class="btn pri" data-act="game" data-g="${k}">Jouer</button></div></article>`).join('')}</div></div>`;
}
function viewFarming(){
  if(ARCADE[ui.game])return arcadeView(ui.game);
  return `<div class="stack"><div class="packs gm">${gsort(Object.keys(ARCADE).filter(k=>ARCADE[k].cat==='farming')).map(k=>`<article class="pk" style="--a:${ARCADE[k].a}"><div class="gico" aria-hidden="true">${icoOf(k)}</div><div><h3>${ARCADE[k].name}</h3><p>${ARCADE[k].short}</p></div><div class="btns"><button class="btn pri" data-act="game" data-g="${k}">Jouer</button></div></article>`).join('')}</div></div>`;
}
function viewCards(){
  if(ARCADE[ui.game])return arcadeView(ui.game);
  return `<div class="stack"><div class="packs gm">${gsort(Object.keys(ARCADE).filter(k=>ARCADE[k].cat==='cards')).map(k=>`<article class="pk" style="--a:${ARCADE[k].a}"><div class="gico" aria-hidden="true">${icoOf(k)}</div><div><h3>${ARCADE[k].name}</h3><p>${ARCADE[k].short}</p></div><div class="btns"><button class="btn pri" data-act="game" data-g="${k}">Jouer</button></div></article>`).join('')}</div></div>`;
}
function viewBoard(){
  if(ARCADE[ui.game])return arcadeView(ui.game);
  return `<div class="stack"><div class="packs gm">${gsort(Object.keys(ARCADE).filter(k=>ARCADE[k].cat==='board')).map(k=>`<article class="pk" style="--a:${ARCADE[k].a}"><div class="gico" aria-hidden="true">${icoOf(k)}</div><div><h3>${ARCADE[k].name}</h3><p>${ARCADE[k].short}</p></div><div class="btns"><button class="btn pri" data-act="game" data-g="${k}">Jouer</button></div></article>`).join('')}</div></div>`;
}
function viewGames(){
  if(ui.game==='dice')return diceView();
  if(ARCADE[ui.game])return arcadeView(ui.game);
  return `<div class="stack"><div class="packs gm">${gsort(Object.keys(ARCADE).filter(k=>ARCADE[k].cat!=='mots'&&ARCADE[k].cat!=='board'&&ARCADE[k].cat!=='cards'&&ARCADE[k].cat!=='casino'&&ARCADE[k].cat!=='farming').concat(['dice'])).map(k=>`<article class="pk" style="--a:${GG(k).a}"><div class="gico" aria-hidden="true">${icoOf(k)}</div><div><h3>${GG(k).name}</h3><p>${GG(k).short}</p></div><div class="btns"><button class="btn pri" data-act="game" data-g="${k}">Jouer</button></div></article>`).join('')}<article class="pk soon"><div class="gico" aria-hidden="true">?</div><div><h3>Prochain jeu</h3><p>Dites-moi quel mini-jeu vous voulez ajouter ici.</p></div></article></div></div>`;
}
function diceWin(g){g.goals=randGoals();g.dice=newDice().dice;g.rolls=0;g.danger=0;g.msg='Bravo ! Nouveaux objectifs : la partie continue tant que tu n’es pas à 5 dangers.'}
const gameActions={
  stplv(d){state.stpLvl=+d.s;save(true);document.querySelectorAll('[data-act="stplv"]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.s===state.stpLvl)));document.querySelectorAll('.stpd').forEach(e=>{e.textContent=state.stpLvl?'Le compteur disparaît petit à petit, avant le temps demandé':'Tu vois le compteur tourner'})},
  dmth(d){state.dmTh=+d.s;save(true);document.querySelectorAll('[data-act="dmth"]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.s===state.dmTh)))},
  fmth(d){state.fmTh=+d.s;save(true);document.querySelectorAll('[data-act="fmth"]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.s===state.fmTh)))},
  dgth(d){state.dgTh=+d.s;save(true);document.querySelectorAll('[data-act="dgth"]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.s===state.dgTh)))},
  fcth(d){state.fcTh=+d.s;save(true);document.querySelectorAll('[data-act="fcth"]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.s===state.fcTh)))},
  enth(d){state.enTh=+d.s;save(true);document.querySelectorAll('[data-act="enth"]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.s===state.enTh)))},
  sqth(d){state.sqTh=+d.s;save(true);document.querySelectorAll('[data-act="sqth"]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.s===state.sqTh)))},
  stth(d){state.stTh=+d.s;save(true);document.querySelectorAll('[data-act="stth"]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.s===state.stTh)))},
  gohome(){stopArcade();ui.game=null;ui.tab='games';gsClear();render()},
  sgame(d){const c=(ARCADE[d.g]||{}).cat;ui.tab=c==='mots'?'words':(c==='board'||c==='cards'||c==='casino'||c==='farming')?c:'games';gsClear();gameActions.game(d)},
  game(d){ui.game=d.g;ui.wheelRot=0;ui.wheelWin=0;if(d.g==='dice'){ui.dice=diceLoad();SFX.ensureDice()}render()},
  wspin(){
    const free=wheelReady();
    if(!free&&state.coins<WHEEL_PRICE){toast('Pas assez de pièces pour retenter la roue.');return}
    let tot=WHEEL.reduce((a,w)=>a+w[1],0),x=Math.random()*tot,idx=0;
    for(let i=0;i<WHEEL.length;i++){x-=WHEEL[i][1];if(x<0){idx=i;break}}
    const A=360/WHEEL.length,rot=360*9-(idx*A+A/2)+(Math.random()-.5)*A*.7,win=WHEEL[idx][0];
    if(free)state.wheelDay=dayKey();else state.coins-=WHEEL_PRICE;state.coins+=win;save(true);
    ui.wheelRot=rot;ui.wheelWin=0;
    const el=document.getElementById('wheelrot'),b=document.getElementById('wbtn');
    if(b){b.disabled=true;b.textContent='La roue tourne…'}
    if(el){el.style.transform=`rotate(${rot}deg)`;el.animate([{transform:'rotate(0deg)'},{transform:`rotate(${rot}deg)`}],{duration:5500,easing:'cubic-bezier(.15,.65,.1,1)'});const pt=document.querySelector('.wptr');if(pt)pt.animate([{transform:'rotate(0)'},{transform:'rotate(-14deg)'},{transform:'rotate(0)'}],{duration:260,iterations:20,easing:'ease-in-out'})}
    setTimeout(()=>{ui.wheelWin=win;updateHud();if(ui.tab==='bonus')render()},el?5700:0);
  },
  quit(){stopArcade();ui.game=null;render()},
  tosel(d,el){if(el)el.blur();const old=document.getElementById('acplay');if(!old||!ui.game){stopArcade();render();return}stopArcade();const tmp=document.createElement('div');tmp.innerHTML=arcadeView(ui.game);const nw=tmp.querySelector('#acplay');if(!nw){render();return}old.innerHTML=nw.innerHTML;if(ARCADE[ui.game])drawShipPreviews()},
  mute(d,el){if(el)el.blur();SFX.toggleMute()},
  gth(d){if(!GTH_IDS.includes(ui.game))return;state.gth=state.gth||{};state.gth[ui.game]=+d.s;save(true);gthApply();document.querySelectorAll('[data-act="gth"]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.s===+d.s)))},
  sslot(d){state.slotTh=+d.s;save(true);document.querySelectorAll('[data-act="sslot"]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.s===state.slotTh)))},
  srlt(d){state.rlTh=+d.s;save(true);document.querySelectorAll('[data-act="srlt"]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.s===state.rlTh)))},
  scat(d){state.ctTh=+d.s;save(true);document.querySelectorAll('[data-act="scat"]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.s===state.ctTh)))},
  sbjt(d){state.bjTh=+d.s;save(true);document.querySelectorAll('[data-act="sbjt"]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.s===state.bjTh)))},
  shlt(d){state.hlTh=+d.s;save(true);document.querySelectorAll('[data-act="shlt"]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.s===state.hlTh)))},
  sclt(d){state.clTh=+d.s;save(true);document.querySelectorAll('[data-act="sclt"]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.s===state.clTh)))},
  sput(d){state.puTh=+d.s;save(true);document.querySelectorAll('[data-act="sput"]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.s===state.puTh)))},
  swht(d){state.whTh=+d.s;save(true);document.querySelectorAll('[data-act="swht"]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.s===state.whTh)))},
  sbgt(d){state.bgTh=+d.s;save(true);document.querySelectorAll('[data-act="sbgt"]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.s===state.bgTh)))},
  scrk(d){state.crSk=+d.s;save(true);document.querySelectorAll('[data-act="scrk"]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.s===state.crSk)))},
  scnt(d){state.cnTh=+d.s;save(true);document.querySelectorAll('[data-act="scnt"]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.s===state.cnTh)))},
  shrt(d){state.hrTh=+d.s;save(true);document.querySelectorAll('[data-act="shrt"]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.s===state.hrTh)))},
  sdct(d){state.dcTh=+d.s;save(true);document.querySelectorAll('[data-act="sdct"]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.s===state.dcTh)))},
  sgrt(d){state.grTh=+d.s;save(true);document.querySelectorAll('[data-act="sgrt"]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.s===state.grTh)))},
  sknt(d){state.knTh=+d.s;save(true);document.querySelectorAll('[data-act="sknt"]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.s===state.knTh)))},
  svpt(d){state.vpTh=+d.s;save(true);document.querySelectorAll('[data-act="svpt"]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.s===state.vpTh)))},
  mmute(d,el){if(el)el.blur();SFX.toggleMusicMute()},
  exit(d,el){if(el)el.blur();stopArcade();ui.game=null;render()},
  gback(){stopArcade();ui.game=null;render()},
  arcstart(){invTest=0;gdTest=0;if(ui.game==='wordle'&&!state.wMode&&state.wordleDay===wDay()){const e=document.getElementById('wnote');if(e){e.textContent='Mot du jour déjà joué : reviens demain, ou passe en mode Jouer !';e.style.color='#ffe066'}return}startArcade(ui.game)},
  gardentest(){invTest=0;gdTest=1;startArcade('garden')},
  testboss(d){invTest=+d.w;startArcade('inv')},
  pause(d,el){if(el)el.blur();if(arcRun&&arcRun.pause)arcRun.pause()},
  fs(d,el){if(el)el.blur();toggleFs()},
  pcol(d){const k=(d.k||'pong')+'Col';state[k]=+d.s;save(true);document.querySelectorAll('.pcol').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.s===state[k])));if(d.k==='rocks'){const col=ROCKC[state.rocksCol][1];document.querySelectorAll('.rskin svg').forEach(v=>v.setAttribute('stroke',col))}
    if(d.k==='glide'){const col=GLIDEC[state.glideCol][1];document.querySelectorAll('.gskin svg rect').forEach(r=>{if(r.getAttribute('fill')!=='#ffffff')r.setAttribute('fill',col)})}},
  rship(d){state.rocksSkin=+d.s;save(true);document.querySelectorAll('[data-act="rship"]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.s===state.rocksSkin)))},
  team(d){state[d.g+'Team']=+d.s;save(true);document.querySelectorAll('[data-act="team"][data-g="'+d.g+'"]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.s===state[d.g+'Team'])))},
  mzcol(d){state.mazeCol=+d.s;save(true);document.querySelectorAll('[data-act="mzcol"]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.s===state.mazeCol)))},
  rskin(d){state.runSkin=+d.s;save(true);document.querySelectorAll('[data-act="rskin"]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.s===state.runSkin)))},
  sokskin(d){state.sokSkin=+d.s;save(true);document.querySelectorAll('[data-act="sokskin"]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.s===state.sokSkin)))},
  gardensk(d){state.gardenSk=+d.s;save(true);document.querySelectorAll('[data-act="gardensk"]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.s===state.gardenSk)))},
  sdeck(d){state.deck=+d.s;save(true);document.querySelectorAll('[data-act="sdeck"]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.s===state.deck)))},
  wmode(d){state.wMode=+d.s;save(true);document.querySelectorAll('[data-act="wmode"]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.s===state.wMode)));const e=document.getElementById('wnote');if(e)e.textContent=wordleNote();const l=document.getElementById('wlen');if(l)l.style.display=state.wMode?'':'none'},
  wlen(d){state.wLen=+d.s;save(true);document.querySelectorAll('[data-act="wlen"]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.s===state.wLen)))},
  plmap(d){state.plMode=+d.m;state.plMap=+d.s;save(true);document.querySelectorAll('[data-act="plmap"]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.m===state.plMode&&+b.dataset.s===state.plMap)))},
  rflvl(d){state.rfLvl=+d.s;save(true);document.querySelectorAll('[data-act="rflvl"]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.s===state.rfLvl)))},
  bdlvl(d){state.bdLvl=+d.s;save(true);document.querySelectorAll('[data-act="bdlvl"]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.s===state.bdLvl)))},
  wsize(d){state.wSize=+d.s;save(true);document.querySelectorAll('[data-act="wsize"]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.s===state.wSize)))},
  chefmode(d){state.chefMode=+d.s;save(true);document.querySelectorAll('[data-act="chefmode"]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.s===state.chefMode)))},
  pinmap(d){state.pinMap=+d.s;save(true);document.querySelectorAll('[data-act="pinmap"]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.s===state.pinMap)))},
  defsk(d){state.defSk=+d.s;save(true);document.querySelectorAll('[data-act="defsk"]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.s===state.defSk)))},
  bmcol(d){state.bombCol=+d.s;save(true);document.querySelectorAll('[data-act="bmcol"]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.s===state.bombCol)))},
  cskin(d){state.crossSkin=+d.s;save(true);document.querySelectorAll('[data-act="cskin"]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.s===state.crossSkin)))},
  gskin(d){state.glideSkin=+d.s;save(true);document.querySelectorAll('.gskin').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.s===state.glideSkin)))},
  ship(d){state.invShip=+d.s;save(true);document.querySelectorAll('.shipbtn').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.s===state.invShip)))},
  droll(){
    const g=ui.dice;if(!g||g.state!=='play')return;
    SFX.ensureDice();SFX.rattle();
    let sk=0;
    g.dice.forEach(d=>{if(d.v===null||d.v===0||!d.keep){
      d.v=Math.floor(Math.random()*6);d.keep=false;if(d.v===0)sk++;
      d.from=[d.x,d.y];const o=DIE_O[d.v];
      const nx=Math.ceil((d.x+540-o[0])/360)*360+o[0],ny=Math.ceil((d.y+540-o[1])/360)*360+o[1];
      d.x=nx+(Math.random()<.5?0:360);d.y=ny+(Math.random()<.5?0:360)}});
    g.rolls++;g.msg='';
    if(sk){setTimeout(()=>SFX.danger(),520);g.danger+=sk;if(g.danger>=DICE_MAXDANGER){g.state='lost';addScore('dice',g.pts||0);setTimeout(()=>SFX.death(),700);g.lostN=Math.min(g.goals.filter(x=>!x.done).reduce((a,x)=>a+x.need.reduce((p,q)=>p+q,0),0)*DICE_PER,state.coins);state.coins-=g.lostN;save(true);updateHud()}}
    diceStore(g);render()},
  dkeep(d){const g=ui.dice;if(!g||g.state!=='play'||g.rolls<1)return;const x=g.dice[+d.i];if(x.v===0)return;x.keep=!x.keep;SFX.tick();diceStore(g);render()},
  dpick(d){const g=ui.dice;if(!g||g.state!=='play')return;const o=diceOptions(g).find(o=>o.i===+d.c);if(!o)return;const gain=o.x.need.reduce((a,b)=>a+b,0)*DICE_PER;o.x.done=true;SFX.coin();g.danger=0;g.earned=(g.earned||0)+gain;g.pts=(g.pts||0)+gain*10;state.coins+=gain;save(true);updateHud();
    if(g.goals.every(c=>c.done))diceWin(g);else{g.dice=newDice().dice;g.rolls=0;g.msg=''}
    diceStore(g);render()},
  drestart(){ui.dice=newDice();diceStore(ui.dice);render()}
};

/* ---------- Ouverture de booster ---------- */
const stage=$('#stage'),modal=$('#modal');
let SG=null;
function openPack(key,free){
  const s=SET[key];
  if(free){if(state.free.n<=0)return;if(state.free.n>=FREE_MAX)state.free.at=Date.now()+FREE_MS;state.free.n--}
  else{if(state.coins<PACK){toast('Pas assez de pièces pour ce booster.');return}state.coins-=PACK}
  const got={},pulls=drawBooster(s).map(c=>{const isNew=!have(c.id)&&!got[c.id];got[c.id]=1;return{c,isNew}});
  pulls.sort((a,b)=>ORDER.indexOf(a.c.r)-ORDER.indexOf(b.c.r)||a.c.i-b.c.i);
  for(const p of pulls){state.cards[p.c.id]=qty(p.c.id)+1;if(p.isNew)state.isNew[p.c.id]=1}
  state.opened++;
  const msgs=checkSets();
  save(true);updateHud();
  SG={s,pulls,revealed:0,msgs,torn:false};
  stage.style.setProperty('--a',s.a);stage.classList.remove('flash');stage.hidden=false;document.documentElement.style.overflow='hidden';
  stage.innerHTML=`<button class="x" data-act="stageclose" aria-label="Fermer">✕</button><div class="sg"><div class="packbox" data-act="tear" role="button" tabindex="0" aria-label="Déchirer le booster ${esc(s.name)}">${packVisual(s)}</div><p class="hint" id="hint">Touchez le booster pour le déchirer</p><div class="reveal" id="reveal" hidden></div><div class="sbar" id="sbar" hidden></div></div>`;
  stage.querySelector('.packbox').focus();
}
function deal(sg){
  if(SG!==sg)return;
  stage.querySelector('.packbox').hidden=true;
  const row=$('#reveal');row.hidden=false;
  row.innerHTML=sg.pulls.map((p,i)=>`<div class="slot" style="--i:${i}" data-act="flip" data-i="${i}" role="button" tabindex="0" aria-label="Retourner la carte ${i+1}">${cardHTML(p.c,{down:true,back:true,isNew:p.isNew})}</div>`).join('');
  $('#hint').hidden=false;$('#hint').textContent='Touchez chaque carte pour la retourner';
  const bar=$('#sbar');bar.hidden=false;bar.innerHTML='<button class="btn pri" data-act="revealall">Tout retourner</button>';
}
function flipCard(i){
  const sg=SG;if(!sg)return;
  const slot=$('#reveal').children[i];if(!slot)return;
  const card=slot.querySelector('.card');if(!card.classList.contains('down'))return;
  card.classList.remove('down');card.setAttribute('data-tilt','');
  const p=sg.pulls[i];
  slot.setAttribute('aria-label',p.c.name+', '+RAR[p.c.r].name);
  if(ORDER.indexOf(p.c.r)>=2){
    card.classList.add('hit');
    slot.insertAdjacentHTML('beforeend',`<span class="burst" style="--bc:var(--r${p.c.r})"></span>`);
    setTimeout(()=>{const b=slot.querySelector('.burst');if(b)b.remove()},1100);
  }
  if(p.c.r==='L'){stage.classList.add('flash');setTimeout(()=>stage.classList.remove('flash'),900)}
  sg.revealed++;
  if(sg.revealed===sg.pulls.length)finishStage(sg);
}
function finishStage(sg){
  const newN=sg.pulls.filter(p=>p.isNew).length,val=sg.pulls.reduce((a,p)=>a+value(p.c.id),0);
  const canFree=state.free.n>0,canPay=state.coins>=PACK;
  $('#hint').hidden=true;
  $('#sbar').innerHTML=`<div class="sum"><b>${newN?`${newN} nouvelle${newN>1?'s':''} carte${newN>1?'s':''}`:'Aucune nouvelle carte'}</b><span class="mut">Valeur du booster ≈ ${fmt(val)} <i class="coin"></i></span>${sg.msgs.map(m=>`<span class="gold">${esc(m)}</span>`).join('')}</div><div class="sbtns">${canFree?`<button class="btn free" data-act="again" data-set="${sg.s.key}" data-free="1">Un autre, offert ×${state.free.n}</button>`:canPay?`<button class="btn pri" data-act="again" data-set="${sg.s.key}">Un autre · ${PACK} <i class="coin"></i></button>`:''}<button class="btn" data-act="tocol">Voir la collection</button><button class="btn" data-act="stageclose">Fermer</button></div>`;
}
function closeStage(){
  if(!SG)return;
  const unopened=SG.revealed<SG.pulls.length;
  SG=null;stage.hidden=true;stage.innerHTML='';document.documentElement.style.overflow='';
  render();
  if(unopened)toast('Les cartes du booster sont dans votre collection.');
}

/* ---------- Fenêtre carte ---------- */
let lastFocus=null;
function showModal(html){lastFocus=document.activeElement;modal.innerHTML=html;modal.hidden=false;document.documentElement.style.overflow='hidden';const x=modal.querySelector('.mx');if(x)x.focus()}
function closeModal(){modal.hidden=true;modal.innerHTML='';if(!SG)document.documentElement.style.overflow='';if(lastFocus&&lastFocus.isConnected)lastFocus.focus()}
function openCard(id,sell){
  const c=CARDS[id],s=SET[c.set],r=RAR[c.r],q=qty(id),l=listedOf(id),has=q>0||l>0,val=value(id),p=slotP(c);
  if(state.isNew[id]){delete state.isNew[id];save(false)}
  const full=state.listings.length>=state.slots;
  let h=`<div class="sheet" role="dialog" aria-modal="true" aria-label="${esc(has?c.name:'Carte non découverte')}"><button class="mx" data-act="closemodal" aria-label="Fermer">✕</button><div class="mcard">${cardHTML(c,{sil:!has,tilt:true})}</div><div class="minfo"><p class="eyebrow">${esc(s.name)} · ${String(c.i).padStart(2,'0')}/${s.total}</p><h2>${has?esc(c.name):'Carte non découverte'}</h2><p class="mut" style="margin:0">${has?esc(c.t):`Ouvrez des boosters « ${esc(s.name)} » pour la trouver.`}</p>`;
  h+=`<dl class="kv"><dt>Rareté</dt><dd><span class="rg" style="background:var(--r${c.r})"></span>${r.name}</dd><dt>Tirage</dt><dd>${pc(p.each*100,2)} % par carte tirée<br><span class="mut">≈ ${pc(p.any*100,1)} % de la trouver dans un booster</span></dd><dt>Exemplaires</dt><dd>${q}${l?` · ${l} en vente`:''}</dd><dt>Cote</dt><dd><span class="mono">${fmt(val)}</span> <i class="coin"></i> ${trendHTML(id)}</dd></dl>`;
  if(q>0&&!sell){
    h+=`<div class="acts"><button class="btn pri" data-act="sellform" data-id="${id}">Mettre en vente</button><button class="btn" data-act="quick" data-id="${id}">Vente rapide · ${fmt(Math.floor(val*.5))} <i class="coin"></i></button></div>`;
  }
  if(q>0&&sell){
    h+=`<div class="sellbox"><label for="price">Prix de vente</label><div class="prow"><input id="price" type="number" min="1" max="999999" step="1" inputmode="numeric" value="${val}" data-id="${id}"><i class="coin"></i></div><div class="presets">${[[.8,'−20 %'],[1,'Cote'],[1.2,'+20 %'],[1.5,'+50 %']].map(x=>`<button class="btn sm" data-act="preset" data-p="${x[0]}">${x[1]}</button>`).join('')}</div><div id="sellinfo" class="small"></div>${full?'<div class="small dn">Aucun emplacement libre. Agrandissez votre étal dans l\'onglet Marché.</div>':''}<div class="acts"><button class="btn pri" data-act="dolist" data-id="${id}"${full?' disabled':''}>Mettre en vente</button><button class="btn" data-act="openback" data-id="${id}">Annuler</button></div></div>`;
  }
  h+='</div></div>';
  showModal(h);
  if(sell)sellInfo();
  if(ui.tab==='col')render();
}
function sellInfo(){
  const inp=$('#price');if(!inp)return;
  const price=Math.max(0,Math.floor(+inp.value||0)),val=value(inp.dataset.id),info=$('#sellinfo');
  if(!price){info.innerHTML='<span class="mut">Entrez un prix.</span>';return}
  const ratio=price/val,it=interest(ratio);
  info.innerHTML=`${dots(it.d)} <b>${it.l}</b> · vente estimée ${eta(ratio)}<br><span class="mut">Vous recevrez ${fmt(Math.floor(price*(1-TAX)))} après la taxe de ${TAX*100} %.</span>`;
}
function openPicker(){
  const ids=ALLIDS.filter(id=>qty(id)>0).sort((a,b)=>(qty(b)>1)-(qty(a)>1)||value(b)-value(a));
  showModal(`<div class="sheet" style="grid-template-columns:1fr" role="dialog" aria-modal="true" aria-label="Choisir une carte"><button class="mx" data-act="closemodal" aria-label="Fermer">✕</button><div><h2 style="font:800 24px var(--fd);padding-right:40px">Quelle carte mettre en vente ?</h2><p class="mut small">Les doublons sont en premier.</p></div>${ids.length?`<div class="grid">${ids.map(id=>`<div class="tile" data-act="pickcard" data-id="${id}" role="button" tabindex="0" aria-label="${esc(CARDS[id].name)}">${cardHTML(CARDS[id],{})}${qty(id)>1?`<span class="qty">×${qty(id)}</span>`:''}</div>`).join('')}</div>`:'<div class="empty-note">Vous n\'avez aucune carte disponible. Ouvrez un booster d\'abord.</div>'}</div>`);
}

/* ---------- Actions ---------- */
function armed(el,label,fn){
  if(el.dataset.armed){fn();return}
  el.dataset.armed='1';el.dataset.old=el.innerHTML;el.textContent=label;
  setTimeout(()=>{if(el.isConnected&&el.dataset.armed){delete el.dataset.armed;el.innerHTML=el.dataset.old}},3000);
}
const actions={
  tab(d){gsClear();ui._keep=null;ui.tab=d.t;if(d.t==='bonus'||d.t==='rank'||d.t==='friends'||d.t==='shop'||d.t==='col'||d.t==='market'){stopArcade();ui.game=null;ui._g=null}if(d.t==='games'||d.t==='words'||d.t==='board'||d.t==='cards'||d.t==='casino'||d.t==='farming')ui.game=null;if(d.t==='bonus'){ui.wheelRot=0;ui.wheelWin=0}render()},
  open(d){openPack(d.set,d.free==='1')},
  tear(){
    const sg=SG;if(!sg||sg.torn)return;sg.torn=true;
    stage.querySelector('.packbox').classList.add('tearing');$('#hint').hidden=true;
    setTimeout(()=>deal(sg),720);
  },
  flip(d){flipCard(+d.i)},
  revealall(){
    const sg=SG;if(!sg)return;const b=$('#sbar button');if(b)b.disabled=true;
    let i=0;
    const next=()=>{
      if(SG!==sg)return;
      const row=$('#reveal');
      while(i<sg.pulls.length&&!row.children[i].querySelector('.card').classList.contains('down'))i++;
      if(i>=sg.pulls.length)return;
      flipCard(i);i++;setTimeout(next,300);
    };
    next();
  },
  stageclose(){closeStage()},
  again(d){closeStage();openPack(d.set,d.free==='1')},
  tocol(){closeStage();ui.tab='col';render()},
  f(d,el){ui[d.k]=d.v;render();const n=document.querySelector(`[data-act="f"][data-k="${d.k}"][data-v="${d.v}"]`);if(n)n.focus()},
  card(d){openCard(d.id,false)},
  closemodal(){closeModal()},
  sellform(d){openCard(d.id,true)},
  openback(d){openCard(d.id,false)},
  preset(d){const inp=$('#price');if(!inp)return;inp.value=Math.max(1,Math.round(value(inp.dataset.id)*+d.p));sellInfo()},
  dolist(d){
    const id=d.id,inp=$('#price'),price=Math.floor(+(inp&&inp.value)||0);
    if(qty(id)<1)return;
    if(state.listings.length>=state.slots){toast('Aucun emplacement libre.');return}
    if(price<1||price>999999){toast('Prix invalide.');return}
    state.cards[id]=qty(id)-1;state.listings.push({id:uid(),cardId:id,price,t:Date.now()});
    save(true);closeModal();render();toast(`${esc(CARDS[id].name)} en vente à <b>${fmt(price)}</b> <i class="coin"></i>`);
  },
  quick(d,el){
    armed(el,'Confirmer ?',()=>{
      const id=d.id;if(qty(id)<1)return;
      const net=Math.floor(value(id)*.5);
      state.cards[id]=qty(id)-1;state.coins+=net;state.log.unshift({t:Date.now(),k:'quick',id,net});
      if(state.log.length>40)state.log.length=40;
      save(true);closeModal();render();toast(`Vendue à la boutique · <b class="up">+${fmt(net)}</b> <i class="coin"></i>`);
    });
  },
  unlist(d){
    const i=state.listings.findIndex(l=>l.id===d.lid);if(i<0)return;
    const L=state.listings.splice(i,1)[0];state.cards[L.cardId]=qty(L.cardId)+1;
    save(true);render();toast('Carte retirée de la vente.');
  },
  upgrade(){
    const cost=SLOT_COSTS[state.slots-BASE_SLOTS];if(cost==null||state.coins<cost)return;
    state.coins-=cost;state.slots++;save(true);render();toast('Un emplacement de plus sur votre étal.','gold');
  },
  picker(){openPicker()},
  pickcard(d){openCard(d.id,true)},
  reset(d,el){armed(el,'Tout effacer ?',()=>{const sc=state.scores;state=fresh();if(sc)state.scores=sc;ensureCote();ui.tab=CARDS_ON?'shop':'games';save(true);closeModal();render();toast('Nouvelle partie.')})}
};
Object.assign(actions,gameActions);
(function(){const el=document.getElementById('gsearch');if(!el)return;el.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Escape'){el.value='';el.blur();render()}});el.addEventListener('input',()=>{if(el.value.trim()&&ui.game){stopArcade();ui.game=null}render()})})();
document.addEventListener('click',e=>{
  const t=e.target.closest('[data-act]');
  if(!t||t.disabled)return;
  const a=actions[t.dataset.act];if(a)a(t.dataset,t,e);
  if(ui.game&&gthInfo(ui.game)&&t.closest('#acov'))gthApply();
});
document.addEventListener('keydown',e=>{
  if(e.key===' '&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!(e.target.matches&&e.target.matches('input,textarea,select'))){const ov=document.getElementById('acov'),bt=ov&&!ov.hidden&&ov.querySelector('[data-act="arcstart"]');if(bt&&/Rejouer|Continuer/.test(bt.textContent)&&performance.now()-arcEndAt>600){e.preventDefault();if(document.activeElement&&document.activeElement.blur)document.activeElement.blur();bt.click();return}}
  if(e.key==='Escape'){if(!modal.hidden)closeModal();else if(SG)closeStage();return}
  if((e.key==='Enter'||e.key===' ')&&e.target.matches&&e.target.matches('[role="button"][data-act]')){e.preventDefault();e.target.click()}
});
document.addEventListener('input',e=>{if(e.target.id==='price')sellInfo()});
document.addEventListener('change',e=>{
  const id=e.target.dataset&&e.target.dataset.lprice;if(!id)return;
  const L=state.listings.find(l=>l.id===id);if(!L)return;
  const price=Math.floor(+e.target.value||0);
  if(price<1||price>999999){toast('Prix invalide.');e.target.value=L.price;return}
  L.price=price;save(true);render();toast('Prix mis à jour.');
});

/* ---------- Effet d'inclinaison ---------- */
const calm=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
let tiltEl=null;
const resetTilt=el=>{el.style.setProperty('--rx','0deg');el.style.setProperty('--ry','0deg');el.style.setProperty('--mx','50%');el.style.setProperty('--my','50%')};
document.addEventListener('pointermove',e=>{
  if(calm)return;
  const c=e.target.closest?e.target.closest('.card[data-tilt]'):null;
  if(tiltEl&&tiltEl!==c){resetTilt(tiltEl);tiltEl=null}
  if(!c||c.classList.contains('down'))return;
  const r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
  c.style.setProperty('--ry',((x-.5)*16).toFixed(1)+'deg');c.style.setProperty('--rx',((.5-y)*16).toFixed(1)+'deg');
  c.style.setProperty('--mx',(x*100).toFixed(0)+'%');c.style.setProperty('--my',(y*100).toFixed(0)+'%');
  tiltEl=c;
});
document.documentElement.addEventListener('pointerleave',()=>{if(tiltEl){resetTilt(tiltEl);tiltEl=null}});

/* ---------- Connexion du jour ---------- */
const LOGIN_BONUS=50;
function dailyLogin(){
  if(state.loginDay===dayKey())return;
  state.loginDay=dayKey();state.coins+=LOGIN_BONUS;save(true);updateHud();
  toast(`Connexion du jour : +${LOGIN_BONUS} pièces`,'gold');
}

/* ---------- Compte en ligne (Supabase) : même sauvegarde sur tous les appareils ---------- */
const CL=window.KARTOPIA_CLOUD||{};
let sb=null,cloudUser=null,cloudBusy=false,lastMail='',cloudReady=false;
let recovering=/(^|[#&?])type=recovery/.test(location.hash+location.search);
const cloudOn=()=>!!(CL.url&&CL.key&&window.supabase&&window.supabase.createClient);
const esc2=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function applyRemote(r){
  try{const g=localStorage.getItem(KEY);if(g&&(state.mt||0)>0)localStorage.setItem('kartopia.save.backup',g)}catch(e){}
  state=Object.assign(fresh(),r);sanitize();ensureCote();try{localStorage.setItem(KEY,JSON.stringify(state))}catch(e){}
  tick();dailyLogin();render();updateHud();
}
async function cloudPull(){
  if(!sb||!cloudUser)return 'off';
  const {data,error}=await sb.from('saves').select('data,mt').eq('user_id',cloudUser.id).maybeSingle();
  if(error)return 'error';
  if(!data)return 'none';
  const r=data.data;
  if(!(r&&r.v===1))return 'same';
  let linked='';try{linked=localStorage.getItem(LINKK)||''}catch(e){}
  if(linked!==cloudUser.id){
    if((+data.mt||0)===(state.mt||0)){setLink();return 'same'}
    cloudChoice=r;return 'choose';
  }
  if((+data.mt||0)>(state.mt||0)){applyRemote(r);return 'pulled'}
  return 'same';
}
const LINKK='kartopia.cloud.link';
function setLink(){try{if(cloudUser)localStorage.setItem(LINKK,cloudUser.id)}catch(e){}}
function choiceModal(){
  const r=cloudChoice;if(!r)return;
  const f=n=>(Math.round(+n||0)).toLocaleString('fr-FR');
  showModal(`<div class="sheet" style="grid-template-columns:1fr;max-width:440px" role="dialog" aria-modal="true" aria-label="Choisir la sauvegarde"><button class="mx" data-act="closemodal" aria-label="Fermer">✕</button><div><h2 style="font:800 24px var(--fd);padding-right:40px">Quelle sauvegarde garder ?</h2><p class="mut small" style="margin-top:8px">Cet appareil et ton compte ont chacun une partie différente. Choisis celle que tu veux retrouver partout.</p><div class="btns" style="margin-top:16px;display:grid;gap:10px"><button class="btn pri" data-act="kpcloud">Celle du compte : ${f(r.coins)} pièces</button><button class="btn" data-act="kplocal">Celle de cet appareil : ${f(state.coins)} pièces</button></div><p class="mut small" style="margin-top:12px">L’autre est mise de côté sur cet appareil.</p></div></div>`);
}
function cloudAdapter(){return{set:async o=>{const d=JSON.parse(o.json);const{error}=await sb.from('saves').upsert({user_id:cloudUser.id,data:d,mt:o.mt,updated_at:new Date().toISOString()},{onConflict:'user_id'});if(error)throw{code:'net',message:error.message};pushWealth(d.coins)}}}
function acctBtn(){
  const b=document.getElementById('acct');if(!b)return;
  b.hidden=!cloudOn();
  const ps=pseudoNow();
  const ic=myAv()!=null?avTag(myAv(),'hd'):'☁ ',nm=cloudUser?(ps||(cloudProfile===undefined?'…':(cloudUser.email||'Compte').split('@')[0])):(!cloudReady&&ps?ps:'');
  b.innerHTML=nm?ic+esc2(nm):'☁ Se connecter';
}
async function cloudSession(session){
  const u=session&&session.user||null;cloudReady=true;
  if(u&&cloudUser&&u.id===cloudUser.id){cloudUser=u;acctBtn();return}
  cloudUser=u;
  if(!u){FR.rows=null;FR.code='';frBadge();remoteRef=null;cloudProfile=undefined;lsSet('kartopia.pseudo',null);lsSet('kartopia.gb',null);lsSet('kartopia.rich',null);gbc={};RICH.rows=null;RICH.me=null;acctBtn();return}
  if(recovering){remoteRef=null;acctBtn();return}
  await loadProfile();
  const r=await cloudPull();
  if(r==='choose'){remoteRef=null;choiceModal();acctBtn();return}
  remoteRef=cloudAdapter();
  if(r==='none'||r==='pulled'||r==='same')setLink();
  if(r==='pulled')toast('Sauvegarde du compte chargée','gold');
  else if(r==='error'){toast('Connexion au serveur impossible : sauvegarde en ligne en pause','')}
  else if(state.mt>0){remoteDirty=true;scheduleRemote()}
  acctBtn();
  syncBests();ensurePseudo();loadFriends(true);
  if(hasPseudo()&&myAv()==null)setTimeout(()=>{if(myAv()==null)toast('Choisis ton avatar : clique sur ton pseudo en haut à droite','gold')},2500);
}

/* ---------- Classements mondiaux (pseudo, Top 5 par jeu, plus riches) ---------- */
const PSEUDO_RE=/^[A-Za-z0-9À-ÿ _-]{3,16}$/,GB_TTL=20000;
let cloudProfile,cloudChoice=null;
const GB={},RICH=Object.assign({rows:null,t:0,busy:false,err:false},(()=>{const c=lsGet('kartopia.rich');return c&&window.KARTOPIA_CLOUD&&window.KARTOPIA_CLOUD.url&&cachedPseudo()&&Array.isArray(c.rows)?{rows:c.rows,me:c.me||null}:{}})());
const modalBusy=()=>!!cloudChoice||!!document.getElementById('acpseudo');
async function loadProfile(){
  try{const{data,error}=await sb.rpc('my_pseudo');if(error){cloudProfile=undefined;return}cloudProfile=data?{pseudo:String(data)}:null;lsSet('kartopia.pseudo',data?String(data):null);if(data&&myAv()==null){try{const r=await sb.rpc('my_avatar');if(!r.error&&avOk(+r.data)&&r.data!==null){state.av=+r.data;save(false)}}catch(e2){}}}catch(e){cloudProfile=undefined}
}
const hasPseudo=()=>!!(sb&&cloudUser&&cloudProfile&&cloudProfile.pseudo);
let avDirty=false,avStat='';
function avStatSet(t){avStat=t;const e=document.getElementById('avst');if(e){e.textContent=t;e.style.color=t.startsWith('✓')?'#4be07a':'#ff9a8a'}}
async function pushAvatar(){
  if(!hasPseudo()||myAv()==null)return;
  const was=avDirty;avDirty=true;
  try{
    const r=await sb.rpc('set_avatar',{p:myAv()});
    if(!r.error){
      let got=null;try{const g=await sb.rpc('my_avatar');if(!g.error)got=g.data}catch(e2){}
      if(got!==null&&+got!==myAv()){avStatSet('✗ Le serveur garde l’ancien avatar (n°'+(+got+1)+'). Relance avatar.sql dans Supabase.')}
      else{avDirty=false;avStatSet('✓ Avatar enregistré en ligne, visible par tous les joueurs');if(was)refreshAll()}
    }
    else{const m=String(r.error.message||r.error.code||'erreur');avStatSet(/function|schema cache|find/i.test(m)?'✗ Le serveur n’a pas encore avatar.sql (à lancer dans Supabase)':'✗ Serveur : '+m)}
  }catch(e){avStatSet('✗ Connexion au serveur impossible')}
}
function pushWealth(c){if(!hasPseudo())return;try{sb.rpc('set_wealth',{p_coins:Math.floor(+c||0)}).then(()=>{},()=>{})}catch(e){}}
async function syncBests(){
  if(!hasPseudo())return;
  const o={},S=state.scores||{};for(const k in S){const a=S[k];if(a&&a[0]&&a[0].s>0)o[k]=a[0].s}
  try{if(Object.keys(o).length)await sb.rpc('submit_scores',{p:o})}catch(e){}
  pushWealth(state.coins);pushAvatar();refreshAll();
}
async function pushScore(id,sc){
  if(!hasPseudo())return;
  try{await sb.rpc('submit_scores',{p:{[id]:sc}})}catch(e){}
  refreshBoard(id);
}
async function loadBoard(id){
  if(!sb)return;const g=GB[id]=GB[id]||{rows:null,t:0,busy:false};
  if(g.busy||Date.now()-g.t<GB_TTL)return;g.busy=true;
  try{const{data,error}=await sb.rpc('top_scores',{p_game:id,p_n:5});if(error||!Array.isArray(data))throw error||0;g.rows=data.map(r=>({pseudo:String(r.pseudo),score:+r.score,avatar:r.avatar==null?null:+r.avatar}));g.t=Date.now();
    g.me=null;
    if(hasPseudo()){try{const r2=await sb.rpc('my_rank',{p_game:id});const row=!r2.error&&Array.isArray(r2.data)&&r2.data[0];if(row)g.me={rank:+row.rank,score:+row.score}}catch(e2){}}
    gbSave();paintBoards(id)}
  catch(e){g.t=Date.now()-GB_TTL+5000}
  g.busy=false;
}
function refreshBoard(id,n){const g=GB[id]=GB[id]||{rows:null,t:0,busy:false};g.t=0;if(g.busy&&(n||0)<6){setTimeout(()=>refreshBoard(id,(n||0)+1),600);return}loadBoard(id)}
function paintBoards(id){document.querySelectorAll('[data-bd="'+id+'"]').forEach(el=>{el.innerHTML=boardInner(id,el.dataset.cls||'',el.dataset.cap||'')})}
function refreshAll(){
  document.querySelectorAll('[data-bd]').forEach(el=>{const id=el.dataset.bd;paintBoards(id);refreshBoard(id)});
  RICH.t=0;if(ui.tab==='rank'){loadRich();const el=document.querySelector('[data-rich]');if(el)el.innerHTML=richInner()}
}
function richInner(){
  const R=RICH.rows,me=pseudoNow();
  if(!R)return `<p class="mut" style="margin-top:14px">${RICH.err?'Classement indisponible pour l’instant.':'Chargement…'}</p>`;
  const rows=Array.from({length:10},(_,i)=>{const e=R[i];if(!e)return `<tr><td>${i+1}</td><td class="mut pn">—</td><td></td></tr>`;return `<tr${me&&e.pseudo===me?' class="me"':''}><td>${i+1}</td><td class="pn">${avTag(me&&e.pseudo===me&&myAv()!=null?myAv():e.avatar)}${esc2(e.pseudo)}</td><td><b>${Math.round(e.coins).toLocaleString('fr-FR')}</b> <span class="mut">pièces</span></td></tr>`}).join('');
  const m=RICH.me,mc=m?m.coins:Math.floor(+state.coins||0),myr=`<tr class="myrow"><td>${m?'#'+m.rank:'—'}</td><td class="pn">${avTag(myAv())}${esc2(pseudoNow()||'Toi')}</td><td><b>${mc.toLocaleString('fr-FR')}</b> <span class="mut">pièces</span></td></tr>`;
  return `<table class="dbd st rich"><caption>Top 10 · les plus riches</caption><colgroup><col style="width:46px"><col><col style="width:140px"></colgroup><tbody>${rows}${myr}</tbody></table>`;
}
async function loadRich(){
  if(!sb||RICH.busy||Date.now()-RICH.t<GB_TTL)return;RICH.busy=true;
  try{const{data,error}=await sb.rpc('top_rich',{p_n:10});if(error||!Array.isArray(data))throw error||0;RICH.rows=data.map(r=>({pseudo:String(r.pseudo),coins:+r.coins,avatar:r.avatar==null?null:+r.avatar}));RICH.err=false;RICH.t=Date.now();RICH.me=null;if(hasPseudo()){try{const r2=await sb.rpc('my_rich_rank');const row=!r2.error&&Array.isArray(r2.data)&&r2.data[0];if(row)RICH.me={rank:+row.rank,coins:+row.coins}}catch(e2){}}lsSet('kartopia.rich',{rows:RICH.rows,me:RICH.me})}
  catch(e){RICH.err=!RICH.rows;RICH.t=Date.now()-GB_TTL+5000}
  RICH.busy=false;const el=document.querySelector('[data-rich]');if(el)el.innerHTML=richInner();
}
function viewRank(){
  loadRich();
  const note='';
  return `<div class="stack"><section class="panel"><h2>Classement</h2><p class="mut small" style="margin:4px 0 0">Tous les joueurs du site, du plus riche au moins riche.</p><div data-rich>${richInner()}</div>${note?`<p class="mut small" style="margin-top:12px">${note}</p>`:''}</section></div>`;
}
/* ---------- Amis ---------- */
const FR={rows:null,busy:false,t:0,err:'',msg:'',kind:''};
const frOk=()=>!!(sb&&cloudUser&&hasPseudo());
function frBadge(){const n=(FR.rows||[]).filter(r=>r.kind==='incoming').length;const e=document.getElementById('n-fr');if(e){e.textContent=n?'● '+n:'';e.style.color=n?'var(--gold)':''}}
async function loadFriends(force){
  if(!frOk()){FR.rows=null;FR.code='';frBadge();return}
  if(FR.busy||(!force&&Date.now()-FR.t<8000))return;
  FR.busy=true;
  try{const{data,error}=await sb.rpc('friends_list');if(error)throw error;FR.rows=(data||[]).map(r=>({pseudo:String(r.pseudo),avatar:r.avatar==null?null:+r.avatar,kind:String(r.kind)}));FR.err='';FR.t=Date.now();try{const c=await sb.rpc('my_fcode');if(!c.error&&c.data)FR.code=String(c.data)}catch(_){}}
  catch(e){FR.err=/function|schema cache|find/i.test(String(e&&e.message||''))?'setup':'net'}
  FR.busy=false;frBadge();if(ui.tab==='friends')paintFriends();
}
function frRow(r,btns){return `<div class="frr">${avTag(r.avatar,'md')||'<span class="av md empty">?</span>'}<span class="frn">${esc2(r.pseudo)}</span><span class="frb">${btns}</span></div>`}
const frBtn=(op,p,label,cls)=>`<button type="button" class="btn sm${cls?' '+cls:''}" data-act="frdo" data-op="${op}" data-p="${esc2(p)}">${label}</button>`;
function friendsInner(){
  if(!cloudUser)return '<p class="mut" style="margin-top:14px">Connecte-toi (☁ en haut à droite) pour retrouver tes amis.</p>';
  if(!hasPseudo())return '<p class="mut" style="margin-top:14px">Choisis d’abord un pseudo : c’est avec lui que tes amis te trouveront.</p><div class="btns row" style="margin-top:10px"><button class="btn pri" data-act="acps">Choisir un pseudo</button></div>';
  if(FR.err==='setup'&&!FR.rows)return '<p class="mut" style="margin-top:14px">Les amis ne sont pas encore installés sur le serveur (il manque le script amis.sql dans Supabase).</p>';
  if(!FR.rows)return `<p class="mut" style="margin-top:14px">${FR.err==='net'?'Impossible de charger tes amis pour l’instant.':'Chargement…'}</p>`;
  const by=k=>FR.rows.filter(r=>r.kind===k);
  const inc=by('incoming'),fr=by('friend'),out=by('outgoing'),bl=by('blocked');
  const sec=(t,n,body)=>`<h3 class="frh">${t} <span class="mut small">${n}</span></h3>${body}`;
  let h='';
  if(inc.length)h+=sec('Demandes reçues',inc.length,inc.map(r=>frRow(r,frBtn('accept',r.pseudo,'Accepter','pri')+frBtn('decline',r.pseudo,'Refuser')+frBtn('block',r.pseudo,'Bloquer'))).join(''));
  h+=sec('Mes amis',fr.length,fr.length?fr.map(r=>frRow(r,frBtn('chat',r.pseudo,'Discussion','pri')+frBtn('remove',r.pseudo,'Retirer')+frBtn('block',r.pseudo,'Bloquer'))).join(''):'<p class="mut small" style="margin:6px 2px">Aucun ami pour l’instant. Ajoute un joueur avec son pseudo ci-dessus.</p>');
  if(out.length)h+=sec('Demandes envoyées',out.length,out.map(r=>frRow(r,frBtn('cancel',r.pseudo,'Annuler'))).join(''));
  if(bl.length)h+=sec('Joueurs bloqués',bl.length,bl.map(r=>frRow(r,frBtn('unblock',r.pseudo,'Débloquer'))).join(''));
  return h;
}
function frCodeHtml(){return FR.code?`<div class="frcode"><span class="mut small">Ton code ami</span><b>#${esc2(FR.code)}</b><button type="button" class="btn sm" data-act="frcopy">Copier</button></div>`:''}
let chatP='',chatLast=0,chatT=0,chatBusy=false;
const chatTime=t=>{try{return new Date(t).toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'})}catch(_){return''}};
function chatAdd(rows){
  const log=document.getElementById('chatlog');if(!log||!rows.length)return;
  const bottom=log.scrollHeight-log.scrollTop-log.clientHeight<60;
  const emp=log.querySelector('.chempty');if(emp)emp.remove();
  rows.forEach(r=>{const d=document.createElement('div');d.className='chm'+(r.mine?' me':'');const b=document.createElement('span');b.textContent=r.body;const t=document.createElement('small');t.textContent=chatTime(r.created_at);d.append(b,t);log.appendChild(d);chatLast=Math.max(chatLast,+r.id)});
  if(bottom||log.childElementCount===rows.length)log.scrollTop=log.scrollHeight;
}
async function chatPoll(){
  if(!document.getElementById('chatlog')||!chatP){clearInterval(chatT);chatT=0;chatP='';return}
  if(chatBusy||document.visibilityState!=='visible')return;chatBusy=true;
  try{const{data,error}=await sb.rpc('msg_list',{p_pseudo:chatP,p_after:chatLast});if(error)throw error;chatAdd(data||[]);const st=document.getElementById('chatst');if(st)st.textContent=''}
  catch(e){const st=document.getElementById('chatst');if(st)st.textContent=/function|schema cache|find/i.test(String(e&&e.message||''))?'La discussion n’est pas installée (relance amis.sql dans Supabase).':'Connexion perdue…'}
  chatBusy=false;
}
function openChat(p){
  chatP=p;chatLast=0;
  showModal(`<div class="sheet chat" style="grid-template-columns:1fr;max-width:480px" role="dialog" aria-modal="true" aria-label="Discussion avec ${esc2(p)}"><button class="mx" data-act="closemodal" aria-label="Fermer">✕</button><div><h2 style="font:800 22px var(--fd);padding-right:40px">Discussion avec ${esc2(p)}</h2><div id="chatlog" class="chlog" aria-live="polite"><p class="mut small chempty">Aucun message. Écris le premier !</p></div><p id="chatst" class="small" style="margin:6px 2px 0;color:#ff9a8a;min-height:1.2em"></p><div class="fradd"><input id="chatin" type="text" maxlength="500" placeholder="Ton message…" autocomplete="off" aria-label="Ton message"><button class="btn pri" data-act="chatsend">Envoyer</button></div></div></div>`);
  const i=document.getElementById('chatin');if(i)i.focus();
  chatPoll();clearInterval(chatT);chatT=setInterval(chatPoll,3000);
}
function paintFriends(){if(ui.tab==='friends'&&document.getElementById('frbox')&&!!document.getElementById('fradd')!==frOk()){render();return}const b=document.getElementById('frbox');if(b)b.innerHTML=friendsInner();const c=document.getElementById('frcode');if(c)c.innerHTML=frCodeHtml()}
function frMsg(t,kind){FR.msg=t;FR.kind=kind||'';const e=document.getElementById('frmsg');if(e){e.textContent=t;e.style.color=kind==='ok'?'#4be07a':'#ff9a8a'}}
function viewFriends(){
  loadFriends();
  const can=frOk();
  return `<div class="stack"><section class="panel"><h2>Amis</h2><p class="mut small" style="margin:4px 0 0">Ajoute des joueurs avec leur pseudo exact ou leur code ami, accepte les demandes ou bloque ceux que tu ne veux pas voir.</p>${can?`<div id="frcode">${frCodeHtml()}</div><div class="fradd"><input id="fradd" type="text" maxlength="16" placeholder="Pseudo ou code (#123456)" autocomplete="off" spellcheck="false" aria-label="Pseudo ou code ami"><button class="btn pri" data-act="fradd">Ajouter</button></div><p id="frmsg" class="small" style="margin:8px 2px 0;font-weight:600;min-height:1.2em;color:${FR.kind==='ok'?'#4be07a':'#ff9a8a'}">${esc2(FR.msg)}</p>`:''}<div id="frbox">${friendsInner()}</div></section></div>`;
}
function ensurePseudo(){if(cloudUser&&cloudProfile===null&&!modalBusy()&&!recovering)pseudoModal()}
function pseudoModal(msg,kind){
  const inp='width:100%;padding:12px;border-radius:10px;border:1px solid var(--line);background:var(--ink);color:inherit;font:500 15px var(--fm);margin-top:6px';
  const m=msg?`<p id="acmsg" style="margin:12px 0 0;font-weight:700;color:${kind==='ok'?'#4be07a':'#ff7a8a'}">${esc2(msg)}</p>`:'<p id="acmsg"></p>';
  const cur=cloudProfile&&cloudProfile.pseudo||'';
  showModal(`<div class="sheet" style="grid-template-columns:1fr;max-width:440px" role="dialog" aria-modal="true" aria-label="Pseudo"><button class="mx" data-act="closemodal" aria-label="Fermer">✕</button><div><h2 style="font:800 24px var(--fd);padding-right:40px">${cur?'Changer de pseudo':'Choisis ton pseudo'}</h2><p class="mut small" style="margin-top:8px">C’est le nom que les autres joueurs voient dans les classements. 3 à 16 caractères : lettres, chiffres, espace, _ ou -.</p>${avRow()}<label style="display:block;margin-top:14px">Pseudo<input id="acpseudo" type="text" maxlength="16" autocomplete="nickname" value="${esc2(pendPs||cur)}" style="${inp}"></label>${m}<div class="btns row" style="margin-top:16px"><button class="btn pri" data-act="acpseudo">Enregistrer</button></div></div></div>`);
  const e=document.getElementById('acpseudo');if(e){e.focus();e.select()}
}
function acctModal(msg,kind){
  const inp='width:100%;padding:12px;border-radius:10px;border:1px solid var(--line);background:var(--ink);color:inherit;font:500 15px var(--fm);margin-top:6px';
  const m=msg?`<p id="acmsg" style="margin:12px 0 0;font-weight:700;color:${kind==='ok'?'#4be07a':'#ff7a8a'}">${esc2(msg)}</p>`:'<p id="acmsg"></p>';
  if(cloudUser){
    setTimeout(()=>{if(myAv()!=null)pushAvatar()},60);
    showModal(`<div class="sheet" style="grid-template-columns:1fr;max-width:440px" role="dialog" aria-modal="true" aria-label="Compte"><button class="mx" data-act="closemodal" aria-label="Fermer">✕</button><div><h2 style="font:800 24px var(--fd);padding-right:40px">Ton compte</h2>${avRow()}<p class="mut" style="margin-top:12px">Connecté : <b>${esc2(cloudUser.email||'')}</b></p>${cloudProfile?`<p class="mut" style="margin-top:4px">Pseudo : <b>${esc2(cloudProfile.pseudo)}</b></p>`:''}<p class="mut small" style="margin-top:8px">Tes pièces, ta collection et tes scores sont synchronisés automatiquement entre tous tes appareils.</p>${m}<div class="btns row" style="margin-top:16px">${cloudProfile!==undefined?`<button class="btn" data-act="acps">${cloudProfile?'Changer le pseudo':'Choisir un pseudo'}</button>`:''}<button class="btn" data-act="acchg">Changer le mot de passe</button><button class="btn" data-act="acout">Se déconnecter</button></div></div></div>`);
  }else{
    showModal(`<div class="sheet" style="grid-template-columns:1fr;max-width:440px" role="dialog" aria-modal="true" aria-label="Compte"><button class="mx" data-act="closemodal" aria-label="Fermer">✕</button><div><h2 style="font:800 24px var(--fd);padding-right:40px">Ton compte</h2><p class="mut small" style="margin-top:8px">Connecte-toi pour retrouver les mêmes pièces sur ton PC et ton téléphone. Si tu as déjà une partie sur cet appareil, la plus récente est gardée.</p><label style="display:block;margin-top:14px">E-mail<input id="acmail" type="email" autocomplete="email" value="${esc2(lastMail)}" style="${inp}"></label><label style="display:block;margin-top:12px">Mot de passe<input id="acpass" type="password" autocomplete="current-password" style="${inp}"></label>${m}<div class="btns row" style="margin-top:16px"><button class="btn pri" data-act="acin">Se connecter</button><button class="btn" data-act="acup">Créer le compte</button></div><p style="margin-top:14px;text-align:center"><button class="btn" data-act="acforgot" style="background:none;border:0;text-decoration:underline;font-weight:600;padding:4px 8px">Mot de passe oublié ?</button></p></div></div>`);
    const e=document.getElementById(lastMail?'acpass':'acmail');if(e)e.focus();
  }
}
function resetModal(msg,kind){
  const inp='width:100%;padding:12px;border-radius:10px;border:1px solid var(--line);background:var(--ink);color:inherit;font:500 15px var(--fm);margin-top:6px';
  const m=msg?`<p id="acmsg" style="margin:12px 0 0;font-weight:700;color:${kind==='ok'?'#4be07a':'#ff7a8a'}">${esc2(msg)}</p>`:'<p id="acmsg"></p>';
  showModal(`<div class="sheet" style="grid-template-columns:1fr;max-width:440px" role="dialog" aria-modal="true" aria-label="Nouveau mot de passe">${recovering?'':'<button class="mx" data-act="closemodal" aria-label="Fermer">✕</button>'}<div><h2 style="font:800 24px var(--fd);padding-right:40px">Nouveau mot de passe</h2><p class="mut small" style="margin-top:8px">Choisis un nouveau mot de passe (6 caractères minimum). Tu seras ensuite connecté.</p><label style="display:block;margin-top:14px">Nouveau mot de passe<input id="acnew1" type="password" autocomplete="new-password" style="${inp}"></label><label style="display:block;margin-top:12px">Confirme-le<input id="acnew2" type="password" autocomplete="new-password" style="${inp}"></label>${m}<div class="btns row" style="margin-top:16px"><button class="btn pri" data-act="acnew">Enregistrer</button></div></div></div>`);
  const e=document.getElementById('acnew1');if(e)e.focus();
}
function acErr(e){
  const m=String(e&&e.message||e||'');
  if(/Invalid login/i.test(m))return 'E-mail ou mot de passe incorrect';
  if(/already registered|already been registered/i.test(m))return 'Un compte existe déjà avec cet e-mail';
  if(/at least 6|too short|weak/i.test(m))return 'Mot de passe : 6 caractères minimum';
  if(/valid email|invalid email/i.test(m))return 'Adresse e-mail non valide';
  if(/not confirmed/i.test(m))return 'Confirme d’abord ton e-mail (lien reçu par mail)';
  if(/only request this after|after \d+ seconds/i.test(m))return 'Patiente une minute avant de redemander un e-mail';
  if(/rate limit/i.test(m))return 'Trop d’essais, réessaie dans quelques minutes';
  if(/fetch|network/i.test(m))return 'Pas de connexion au serveur';
  return m||'Erreur';
}
async function acCreds(){
  const em=(document.getElementById('acmail')||{}).value||'',pw=(document.getElementById('acpass')||{}).value||'';lastMail=em.trim();
  if(!em.trim()||!pw){acctModal('Remplis l’e-mail et le mot de passe');return null}
  return{email:em.trim(),password:pw};
}
Object.assign(actions,{
  acct(){if(cloudOn()){if(recovering&&cloudUser)resetModal();else acctModal()}},
  acchg(){if(cloudUser)resetModal()},
  async fradd(){
    if(!frOk())return;
    const inp=document.getElementById('fradd');const v=((inp||{}).value||'').trim().replace(/\s+/g,' ');
    const isCode=/^#\d{6}$/.test(v);
    if(!isCode&&!PSEUDO_RE.test(v)){frMsg('Écris le pseudo exact de ton ami ou son code (#123456).');return}
    try{
      const{data,error}=await sb.rpc('friend_request',{p_pseudo:v});if(error)throw error;
      if(inp)inp.value='';
      frMsg(data==='accepted'?(isCode?'Vous êtes maintenant amis !':v+' est maintenant ton ami !'):(isCode?'Demande envoyée !':'Demande envoyée à '+v),'ok');await loadFriends(true);
    }catch(e){
      const m=String(e&&e.message||'');
      frMsg(/not_found/.test(m)?'Aucun joueur avec ce pseudo ou ce code.':/self/.test(m)?'C’est ton propre pseudo !':/already_friends/.test(m)?'Vous êtes déjà amis.':/already_pending/.test(m)?'Demande déjà envoyée.':/blocked_by_you/.test(m)?'Tu as bloqué ce joueur : débloque-le d’abord.':/too_many/.test(m)?'Trop de demandes en attente.':/function|schema cache|find/i.test(m)?'Les amis ne sont pas encore installés sur le serveur.':'Connexion impossible, réessaie.');
    }
  },
  async chatsend(){
    const i=document.getElementById('chatin');if(!i||!chatP||!frOk())return;
    const v=i.value.trim();if(!v)return;i.value='';
    try{const{error}=await sb.rpc('msg_send',{p_pseudo:chatP,p_body:v});if(error)throw error;chatPoll()}
    catch(e){i.value=v;const st=document.getElementById('chatst');if(st){const m=String(e&&e.message||'');st.textContent=/too_fast/.test(m)?'Doucement, trop de messages d’un coup.':/not_friends/.test(m)?'Vous n’êtes plus amis.':/function|schema cache|find/i.test(m)?'La discussion n’est pas installée (relance amis.sql dans Supabase).':'Message non envoyé, réessaie.'}}
  },
  async frcopy(){
    if(!FR.code)return;const t='#'+FR.code;
    try{await navigator.clipboard.writeText(t);frMsg('Code copié : '+t,'ok')}catch(_){frMsg('Ton code ami : '+t,'ok')}
  },
  async frdo(d){
    if(!frOk())return;
    const op=d.op,p=d.p;
    if(op==='chat'){openChat(p);return}
    const ask={remove:['Retirer '+p+' de tes amis ?','Vous ne serez plus amis. Tu pourras le rajouter plus tard.','Retirer'],block:['Bloquer '+p+' ?','Ce joueur ne pourra plus t’envoyer de demande et vous ne serez plus amis.','Bloquer']}[op];
    if(ask&&!d.ok){
      showModal(`<div class="sheet" style="grid-template-columns:1fr;max-width:420px" role="alertdialog" aria-modal="true" aria-label="Confirmation"><button class="mx" data-act="closemodal" aria-label="Fermer">✕</button><div><h2 style="font:800 22px var(--fd);padding-right:40px">${esc2(ask[0])}</h2><p class="mut small" style="margin-top:8px">${esc2(ask[1])}</p><div class="btns row" style="margin-top:16px"><button class="btn" data-act="closemodal">Annuler</button><button class="btn pri" data-act="frdo" data-op="${op}" data-p="${esc2(p)}" data-ok="1">${ask[2]}</button></div></div></div>`);
      return;
    }
    if(d.ok)closeModal();
    const fn={accept:'friend_accept',decline:'friend_decline',cancel:'friend_cancel',remove:'friend_remove',block:'friend_block',unblock:'friend_unblock'}[op];if(!fn)return;
    try{
      const{error}=await sb.rpc(fn,{p_pseudo:p});if(error)throw error;
      frMsg({accept:p+' est maintenant ton ami !',decline:'Demande refusée.',cancel:'Demande annulée.',remove:p+' a été retiré de tes amis.',block:p+' est bloqué.',unblock:p+' est débloqué.'}[op],'ok');
      await loadFriends(true);
    }catch(e){frMsg('Action impossible, réessaie.');await loadFriends(true)}
  },
  avopen(){const i=document.getElementById('acpseudo');if(i){pendPs=i.value;avMode='pseudo'}else avMode='acct';avModal()},
  avdone(){if(avMode==='pseudo')pseudoModal();else acctModal()},
  avpick(d){const i=+d.i;if(!avOk(i))return;
    if(avMode==='pseudo')pendAv=i;
    else{state.av=i;save(true);pushAvatar();acctBtn();setTimeout(refreshAll,700)}
    document.querySelectorAll('[data-act="avpick"]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.i===i)))},
  acps(){if(cloudUser&&cloudProfile!==undefined)pseudoModal()},
  async acpseudo(){
    if(cloudBusy)return;
    const v=((document.getElementById('acpseudo')||{}).value||'').trim().replace(/\s+/g,' ');
    if(!PSEUDO_RE.test(v)){pseudoModal('Pseudo : 3 à 16 caractères (lettres, chiffres, espace, _ ou -)');return}
    const av=pendAv!=null?pendAv:myAv();
    if(av==null){const mg=document.getElementById('acmsg');if(mg){mg.textContent='Choisis un avatar';mg.style.cssText='margin:12px 0 0;font-weight:700;color:#ff7a8a'}return}
    cloudBusy=true;
    try{
      const{error}=await sb.rpc('set_pseudo',{p:v});if(error)throw error;
      state.av=av;pendAv=null;pendPs='';save(true);
      cloudProfile={pseudo:v};lsSet('kartopia.pseudo',v);closeModal();toast('Pseudo enregistré : '+v,'gold');acctBtn();syncBests();pushAvatar();loadFriends(true);
      if(ui.tab==='rank')render();
    }catch(e){
      const m=String(e&&e.message||'');
      pseudoModal(e&&e.code==='23505'||/duplicate|unique/i.test(m)?'Ce pseudo est déjà pris':/invalid_pseudo/.test(m)?'Pseudo : 3 à 16 caractères (lettres, chiffres, espace, _ ou -)':/schema cache|find the function/i.test(m)?'Le classement n’est pas encore installé sur le serveur':acErr(e));
    }
    cloudBusy=false;
  },
  async acforgot(){
    if(cloudBusy)return;
    const em=((document.getElementById('acmail')||{}).value||'').trim();lastMail=em;
    if(!em){acctModal('Écris d’abord ton e-mail, puis clique sur « Mot de passe oublié ? »');return}
    cloudBusy=true;
    try{
      const back=/^https?:$/.test(location.protocol)&&!/^(localhost|127\.)/.test(location.hostname)?location.origin+location.pathname:undefined;
      const{error}=await sb.auth.resetPasswordForEmail(em,back?{redirectTo:back}:{});
      if(error)throw error;
      acctModal('Si un compte existe avec cet e-mail, un message vient d’être envoyé. Regarde aussi dans les spams.','ok');
    }catch(e){acctModal(acErr(e))}
    cloudBusy=false;
  },
  async acnew(){
    if(cloudBusy)return;
    const a=(document.getElementById('acnew1')||{}).value||'',b=(document.getElementById('acnew2')||{}).value||'';
    if(a.length<6){resetModal('Mot de passe : 6 caractères minimum');return}
    if(a!==b){resetModal('Les deux mots de passe sont différents');return}
    cloudBusy=true;
    try{
      const{error}=await sb.auth.updateUser({password:a});
      if(error)throw error;
      recovering=false;
      try{history.replaceState(null,'',location.pathname+location.search.replace(/[?&]type=recovery/,''))}catch(e){}
      const{data}=await sb.auth.getSession();
      cloudUser=null;await cloudSession(data&&data.session);
      if(!modalBusy()){closeModal();toast('Mot de passe changé, te voilà connecté','gold')}
    }catch(e){resetModal(acErr(e))}
    cloudBusy=false;
  },
  async acin(){if(cloudBusy)return;const c=await acCreds();if(!c)return;cloudBusy=true;try{const{data,error}=await sb.auth.signInWithPassword(c);if(error)throw error;await cloudSession(data.session);if(!modalBusy()){closeModal();toast('Connecté','gold')}}catch(e){acctModal(acErr(e))}cloudBusy=false},
  async acup(){if(cloudBusy)return;const c=await acCreds();if(!c)return;cloudBusy=true;try{const{data,error}=await sb.auth.signUp(c);if(error)throw error;if(data.session){await cloudSession(data.session);if(!modalBusy()){closeModal();toast('Compte créé','gold')}}else acctModal('Compte créé : confirme ton e-mail (lien reçu), puis connecte-toi','ok')}catch(e){acctModal(acErr(e))}cloudBusy=false},
  kpcloud(){const r=cloudChoice;if(!r)return;cloudChoice=null;applyRemote(r);setLink();remoteRef=cloudAdapter();closeModal();toast('Sauvegarde du compte chargée','gold');syncBests();ensurePseudo()},
  kplocal(){const r=cloudChoice;if(!r)return;cloudChoice=null;try{localStorage.setItem('kartopia.cloud.backup',JSON.stringify(r))}catch(e){}setLink();remoteRef=cloudAdapter();save(true);closeModal();toast('Sauvegarde de cet appareil envoyée au compte','gold');syncBests();ensurePseudo()},
  async acout(){cloudChoice=null;try{await sb.auth.signOut()}catch(e){}cloudSession(null);closeModal();toast('Déconnecté','')}
});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target&&e.target.id==='fradd'){e.preventDefault();actions.fradd()}else if(e.key==='Enter'&&e.target&&e.target.id==='chatin'){e.preventDefault();actions.chatsend()}});
modal.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target){if(e.target.id==='acpass'){e.preventDefault();actions.acin()}else if(e.target.id==='acnew1'||e.target.id==='acnew2'){e.preventDefault();actions.acnew()}else if(e.target.id==='acpseudo'){e.preventDefault();actions.acpseudo()}}});
if(cloudOn()){
  try{
    sb=window.supabase.createClient(CL.url,CL.key,{auth:{persistSession:true,autoRefreshToken:true}});
    sb.auth.getSession().then(({data})=>{const ss=data&&data.session;cloudSession(ss);if(recovering&&ss)resetModal()}).catch(()=>{});
    sb.auth.onAuthStateChange((ev,session)=>{if(ev==='PASSWORD_RECOVERY'){recovering=true;setTimeout(()=>{cloudSession(session);resetModal()},0)}else if(ev==='SIGNED_OUT')setTimeout(()=>cloudSession(null),0);else if(ev==='SIGNED_IN')setTimeout(()=>cloudSession(session),0)});
    const autoSync=()=>{if(document.visibilityState==='visible'&&cloudUser&&remoteRef&&!remoteDirty&&!inflight&&!saveT&&stage.hidden&&!cloudBusy&&!cloudChoice&&!modalBusy())cloudPull().then(r=>{if(r==='pulled')toast('Synchronisé depuis ton autre appareil','gold')}).catch(()=>{})};
    document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')autoSync();else if(remoteDirty)pushRemote()});
    window.addEventListener('focus',autoSync);window.addEventListener('online',()=>{if(remoteDirty)pushRemote();autoSync()});
    setInterval(autoSync,15000);
    setInterval(()=>{if(avDirty&&document.visibilityState==='visible')pushAvatar()},20000);
    setInterval(()=>{if(frOk()&&document.visibilityState==='visible')loadFriends()},30000);
  }catch(e){sb=null}
}
acctBtn();
{const rt=document.getElementById('tab-rank');if(rt)rt.hidden=!cloudOn();if(!cloudOn()&&ui.tab==='rank'){ui._keep='rank';ui.tab=CARDS_ON?'shop':'games'}}
{const ft=document.getElementById('tab-friends');if(ft)ft.hidden=!cloudOn();if(!cloudOn()&&ui.tab==='friends'){ui._keep='friends';ui.tab=CARDS_ON?'shop':'games'}}

/* ---------- Démarrage ---------- */
const coinsBefore=state.coins;
if(!CARDS_ON){document.querySelectorAll('.tab[data-t=shop],.tab[data-t=col],.tab[data-t=market]').forEach(b=>{b.hidden=true});const f=document.getElementById('free');if(f)f.hidden=true}
tick();
dailyLogin();
render();
setInterval(tick,1000);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')tick();else if(remoteDirty)pushRemote()});
initRemote();
})();
