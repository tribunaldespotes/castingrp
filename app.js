import {initializeApp} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import {getAuth,onAuthStateChanged,createUserWithEmailAndPassword,signInWithEmailAndPassword,signOut,sendEmailVerification,sendPasswordResetEmail,updatePassword,reauthenticateWithCredential,EmailAuthProvider,deleteUser,GoogleAuthProvider,signInWithPopup,reauthenticateWithPopup,linkWithCredential} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
import {getFirestore,collection,doc,onSnapshot,query,where,getDoc,setDoc,updateDoc,deleteDoc,writeBatch} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';

/* ---------- config ---------- */
const firebaseConfig={apiKey:'AIzaSyAlx-0Q4LiQJjFN1qca3AaydOQ82-NJLzY',authDomain:'casting-rp.firebaseapp.com',projectId:'casting-rp',storageBucket:'casting-rp.firebasestorage.app',messagingSenderId:'746817694649',appId:'1:746817694649:web:a8186578b96a98b2562468'};
/* UID du créateur du site : seul compte administrateur (à remplir après son inscription) */
const ADMINS=['Y9Sh0XYGxHZyDcBuQ3cSgnYUsOB2'];
const app=initializeApp(firebaseConfig);
const auth=getAuth(app);auth.languageCode='fr';
const db=getFirestore(app);

/* ---------- helpers ---------- */
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const DAY=864e5;
const ymd=t=>{const x=new Date(t);return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0')};
const MOIS=['janv.','févr.','mars','avr.','mai','juin','juil.','août','sept.','oct.','nov.','déc.'];
const fdate=s=>{if(!s)return'';const [y,m,d]=s.split('-').map(Number);return d+' '+MOIS[m-1]+(y!==new Date().getFullYear()?' '+y:'')};
const daysTo=s=>{if(!s)return null;const [y,m,d]=s.split('-').map(Number);const b=new Date();b.setHours(0,0,0,0);return Math.round((new Date(y,m-1,d)-b)/DAY)};
const opens=s=>{const n=daysTo(s);if(n==null||n<0)return'';return n===0?'Ouvre aujourd’hui':n===1?'Ouvre demain':'Ouvre dans '+n+' j'};
const ago=t=>{const m=Math.round((Date.now()-(t||0))/6e4);if(m<1)return'à l’instant';if(m<60)return'il y a '+m+' min';const h=Math.round(m/60);if(h<24)return'il y a '+h+' h';const d=Math.round(h/24);return d<2?'hier':'il y a '+d+' j'};
const pl=(n,s,p)=>n+' '+(n>1?p:s);
const ROLE={serveur:'Serveur',joueur:'Joueur',staff:'Staff',streamer:'Streamer'};
const RC={serveur:'sv',joueur:'jo',staff:'st',streamer:'sm'};
const RI={serveur:'srv',joueur:'jo',staff:'st',streamer:'sm'};
const RDESC={serveur:'Je recrute pour mon serveur',joueur:'Je cherche un serveur ou un groupe',staff:'Je veux rejoindre une équipe',streamer:'Je streame du RP'};
const TAGS=['Whitelist','Semi-whitelist','Sérieux','Fun','Légal','Illégal','Débutants acceptés','18+'];
const POSTES=['Modérateur','Support','Développeur','Mapping / MLO','Admin','Community manager'];
const PJ=['Légal','Illégal','Débutants acceptés','Expérimentés','Groupes et gangs'];
const DISPO=['Journée','Soir','Nuit','Week-end'];
const STYLE={legal:'Légal',illegal:'Illégal',both:'Les deux'};
const EXP=['Débutant','Moins d’un an','1 à 3 ans','Plus de 3 ans'];
const PLAT=['Twitch','Kick','TikTok','YouTube'];
const STATUT={collab:'Ouvert aux collabs',cherche:'Cherche un serveur',partenaire:'En partenariat',indispo:'Pas dispo'};
const CHERCHE={joueurs:'Joueurs',staff:'Staff',streamers:'Streamers'};
const C2R={joueurs:'joueur',staff:'staff',streamers:'streamer'};
const REASONS=['Arnaque ou faux serveur','Usurpation d’identité','Contenu choquant','Spam ou pub sauvage','Autre'];
const COLS=['#c2410c','#be185d','#0f766e','#5b2153','#8a5a00','#0b6e4f','#1d4ed8','#b42318'];
const col=id=>{let h=7;for(const c of String(id))h=(h*31+c.charCodeAt(0))>>>0;return COLS[h%COLS.length]};
const ini=p=>((p||'').split(/[\s._-]+/).filter(Boolean).slice(0,2).map(w=>[...w][0]).join('')||'?').toUpperCase();
const I={srv:'<rect x="3" y="4" width="18" height="7" rx="1.5"/><rect x="3" y="13" width="18" height="7" rx="1.5"/><path d="M7 7.5h.01M7 16.5h.01M11 7.5h6M11 16.5h6"/>',jo:'<path d="M7 8h10a4 4 0 0 1 3.9 4.9l-.8 3.5a2.3 2.3 0 0 1-4 .9L14.5 16h-5l-1.6 1.3a2.3 2.3 0 0 1-4-.9l-.8-3.5A4 4 0 0 1 7 8z"/><path d="M8 11v3M6.5 12.5h3M15.5 12h.01M17.5 13.5h.01"/>',st:'<path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>',sm:'<rect x="3" y="6" width="13" height="12" rx="2"/><path d="M16 10l5-3v10l-5-3z"/>',home:'<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>',ann:'<path d="M4 10v4h3l7 4V6L7 10z"/><path d="M18 9a4 4 0 0 1 0 6"/>',users:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14.5a6.5 6.5 0 0 1 3.5 5.5"/>',msg:'<path d="M4 5h16v11H9l-5 4z"/>',crown:'<path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z"/>',heart:'<path d="M12 20s-7.5-4.6-7.5-10A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 7.5 3c0 5.4-7.5 10-7.5 10z"/>',flag:'<path d="M5 21V4h12l-2 4 2 4H5"/>',star:'<path d="M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8 6.6 19.7l1.1-6.1L3.2 9.4l6.1-.8z"/>',book:'<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5M8 7h7"/>',target:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r=".8"/>',arrow:'<path d="M5 12h14M13 6l6 6-6 6"/>',lock:'<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',chevL:'<path d="M15 5l-7 7 7 7"/>',chevR:'<path d="M9 5l7 7-7 7"/>',bell:'<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 21h4"/>',check:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',share:'<circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="M8.2 10.8l7.6-4.4M8.2 13.2l7.6 4.4"/>',play:'<path d="M7 4.5v15l12-7.5z"/>',discord:'<path d="M8 7.5c2.6-.8 5.4-.8 8 0M8 16.5c2.6.8 5.4.8 8 0"/><path d="M7.5 7.8C6 9.8 5.2 12.3 5.3 15.6c1 1.3 2.3 2.1 3.8 2.6l1-1.7M16.5 7.8c1.5 2 2.3 4.5 2.2 7.8-1 1.3-2.3 2.1-3.8 2.6l-1-1.7"/><circle cx="9.6" cy="12.6" r="1.1"/><circle cx="14.4" cy="12.6" r="1.1"/>',eye:'<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',eyeOff:'<path d="M3 3l18 18"/><path d="M10.6 5.1A10 10 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4M6.6 6.6C3.8 8.4 2 12 2 12s3.6 7 10 7a9.7 9.7 0 0 0 5.4-1.6"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',copy:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>',up:'<path d="M12 19V5M6 11l6-6 6 6"/>',img:'<rect x="3" y="4" width="18" height="16" rx="2.5"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5L6 20"/>',phone:'<rect x="6.5" y="2.5" width="11" height="19" rx="2.5"/><path d="M11 18.5h2"/>'};
const ic=(k,cls='')=>`<svg class="ic ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[k]}</svg>`;
const SEAL='<svg viewBox="0 0 20 20" aria-hidden="true"><path fill="currentColor" d="M10 .8l2.3 1.7 2.9-.1.9 2.7 2.3 1.7-.9 2.7.9 2.7-2.3 1.7-.9 2.7-2.9-.1L10 19.2l-2.3-1.7-2.9.1-.9-2.7-2.3-1.7.9-2.7-.9-2.7 2.3-1.7.9-2.7 2.9.1z"/><path d="M6.4 10.3l2.4 2.4 4.8-4.9" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const CHECK='<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="9" fill="currentColor" opacity=".16"/><path d="M5.8 10.4l2.8 2.8 5.6-5.8" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const DOT='<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8" fill="none" stroke="currentColor" stroke-width="1.6" stroke-dasharray="3 2.4"/></svg>';
const MINI=(()=>{let s=99,x=0,r='';const rnd=()=>(s=s*16807%2147483647)/2147483647;while(x<330){const w=10+rnd()*16,h=8+rnd()*26;r+=`<rect x="${x.toFixed(1)}" y="${(40-h).toFixed(1)}" width="${(w-1.5).toFixed(1)}" height="${h.toFixed(1)}"/>`;x+=w}return`<svg class="mini" viewBox="0 0 320 40" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><g fill="rgba(20,6,16,.32)">${r}</g></svg>`})();

/* ---------- state ---------- */
const EQUIPE={id:'equipe',pseudo:'Équipe Casting RP',roles:[],system:true,certif:'oui'};

/* ---------- profils d'exemple (étiquetés, non certifiés, retirables depuis l'admin) ---------- */
const NOW0=Date.now();
const exU=(id,pseudo,roles,d,o)=>({id:'ex-'+id,ex:true,pseudo,pseudoLower:pseudo.toLowerCase(),roles,discord:'',bio:'',certif:'non',featured:false,banned:false,at:NOW0-d*DAY,...o});
const EXU=[
exU('s1','Nova City RP',['serveur'],12,{bio:'Serveur whitelist sérieux, économie réaliste et scripts maison. Trois mois de développement avant l’ouverture.',srv:{pointe:64,slots:128,connect:'',ouverture:ymd(NOW0+7*DAY),tags:['Whitelist','Sérieux','Légal','Illégal'],reglement:true}}),
exU('s2','Riviera Life',['serveur'],40,{bio:'Serveur semi-whitelist ouvert depuis l’été, ambiance bord de mer et gros pôle légal : police, hôpital, entreprises.',srv:{pointe:41,slots:64,connect:'',ouverture:'',tags:['Semi-whitelist','Légal','Débutants acceptés'],reglement:true}}),
exU('s3','Dust Valley RP',['serveur'],4,{bio:'Nouveau serveur orienté illégal dans le désert : gangs, trafics et organisations.',srv:{pointe:18,slots:64,connect:'',ouverture:ymd(NOW0+24*DAY),tags:['Whitelist','Illégal','Sérieux','18+'],reglement:true}}),
exU('s4','Bay Side RP',['serveur'],2,{bio:'Petit serveur chill pour débuter le RP sans pression. Les anciens forment les nouveaux.',srv:{pointe:9,slots:48,connect:'',ouverture:'',tags:['Fun','Débutants acceptés','Légal'],reglement:false}}),
exU('s5','Lumen RP',['serveur'],90,{bio:'Serveur installé depuis un an, sans whitelist, événements chaque week-end et un pôle illégal encadré.',srv:{pointe:120,slots:200,connect:'',ouverture:'',tags:['Semi-whitelist','Fun','Légal','Illégal','Débutants acceptés'],reglement:true}}),
exU('s6','Northwind RP',['serveur'],1,{bio:'Ville du nord, hiver permanent, RP lent et immersif. Ouverture dans quelques jours avec 60 places.',srv:{pointe:0,slots:60,connect:'',ouverture:ymd(NOW0+3*DAY),tags:['Whitelist','Sérieux','Légal'],reglement:true}}),
exU('u1','Kenzo_Rossi',['joueur'],30,{bio:'Trois ans de RP illégal, spécialiste des scénarios de gang qui durent. Je cherche un serveur whitelist avec une vraie économie.',joueur:{style:'illegal',exp:'Plus de 3 ans',dispo:['Soir','Nuit']}}),
exU('u2','Lina.Mtz',['joueur','staff'],9,{bio:'Joueuse côté légal (médecin, avocate) et support sur deux serveurs. Patiente avec les nouveaux.',joueur:{style:'legal',exp:'1 à 3 ans',dispo:['Soir','Week-end']},staff:{postes:['Support','Modérateur'],exp:'Support pendant 8 mois sur un serveur de 100 slots'}}),
exU('u3','Doc_Hayden',['staff'],21,{bio:'Développeur Lua : je monte des scripts sur mesure et je répare ce qui casse la veille de l’ouverture.',staff:{postes:['Développeur'],exp:'4 ans en Lua, ESX et QBCore'}}),
exU('u4','Mapsy_MLO',['staff'],6,{bio:'Intérieurs (MLO) et mapping extérieur. Portfolio envoyé sur demande.',staff:{postes:['Mapping / MLO'],exp:'2 ans, une trentaine d’intérieurs livrés'}}),
exU('u5','Lukas_Ombre',['streamer','joueur'],15,{bio:'Streamer RP en semaine, je joue surtout des flics un peu trop zélés. Ouvert aux partenariats avec des serveurs sérieux.',joueur:{style:'legal',exp:'1 à 3 ans',dispo:['Soir']},stream:{plat:'Twitch',lien:'',viewers:85,statut:'collab',live:false}}),
exU('u6','Mira_Neon',['streamer'],3,{bio:'Je reprends le RP après une pause : je cherche un serveur qui accepte les streamers et un bon groupe.',stream:{plat:'Kick',lien:'',viewers:40,statut:'cherche',live:false}}),
exU('u7','Tito_Clips',['streamer'],50,{bio:'Lives courts et clips RP sur TikTok. Partenaire de Riviera Life en ce moment.',stream:{plat:'TikTok',lien:'',viewers:220,statut:'partenaire',live:false}}),
exU('u8','Yaya_RP',['joueur'],1,{bio:'Je débute ! Deux semaines sur un serveur public, je cherche un endroit pour apprendre.',joueur:{style:'legal',exp:'Débutant',dispo:['Week-end']}}),
exU('u9','Nora_Kaze',['staff','streamer'],8,{bio:'Community manager : annonces, events et réseaux d’un serveur. Je streame aussi sur YouTube le dimanche.',staff:{postes:['Community manager','Support'],exp:'CM d’un serveur de 150 joueurs pendant un an'},stream:{plat:'YouTube',lien:'',viewers:60,statut:'collab',live:false}}),
exU('u10','Bastos_13',['joueur'],5,{bio:'Je joue des deux côtés selon le scénario. Gros fan des courses-poursuites et des braquages bien préparés.',joueur:{style:'both',exp:'1 à 3 ans',dispo:['Nuit','Week-end']}})];
const exA=(id,by,cherche,titre,texte,postes,d)=>({id:'ex-'+id,ex:true,by:'ex-'+by,cherche,titre,texte,postes,at:NOW0-d*DAY,featured:false});
const EXA=[
exA('a1','s1','staff','On recrute 4 modérateurs et 2 supports pour l’ouverture','Disponibles le soir, majeurs, déjà passés par un staff de préférence. Formation et règlement interne fournis.',['Modérateur','Support'],.3),
exA('a2','s1','streamers','Partenariat streamers : 3 places','File d’attente prioritaire et un véhicule perso. On demande au moins deux lives RP par semaine sur le serveur.',['Twitch','Kick'],1),
exA('a3','s3','joueurs','Leaders de gangs et d’organisations','On cherche des joueurs expérimentés pour lancer les premiers groupes illégaux. Candidature écrite sur le Discord.',['Illégal','Expérimentés','Groupes et gangs'],.6),
exA('a4','s3','staff','Un développeur Lua et un mappeur','Un dev QBCore pour finir les scripts de trafic, et un mappeur pour deux intérieurs.',['Développeur','Mapping / MLO'],2),
exA('a5','s2','joueurs','La police et l’hôpital recrutent','10 places côté police et 6 à l’hôpital. Débutants acceptés, on vous forme en jeu.',['Légal','Débutants acceptés'],3),
exA('a6','s4','joueurs','Premier serveur ? Viens apprendre avec nous','Pas de whitelist, des anciens qui guident les nouveaux et des soirées événements le samedi.',['Débutants acceptés'],1.5),
exA('a7','s2','streamers','Streamers TikTok et Twitch bienvenus','Tu streames du RP ? On met ta chaîne en avant sur notre Discord et dans le jeu.',['TikTok','Twitch'],5),
exA('a8','s6','joueurs','60 premiers citoyens pour l’ouverture','RP lent et immersif, pas de course à l’argent. Whitelist courte à l’oral sur le Discord.',['Légal','Expérimentés'],.2),
exA('a9','s5','staff','Community manager pour nos events','Tu organises les événements du week-end avec l’équipe et tu tiens nos réseaux.',['Community manager'],4)];
const S={users:[],annonces:[],messages:[],team:[],reports:[],favs:[],site:{banner:'',bannerOn:false},me:null,ready:{users:false,annonces:false,auth:false},loadErr:''};
let AUTH=null,OWNER=false;
const exOn=()=>S.site.examples!==false;
const isEx=id=>String(id||'').startsWith('ex-');
const ALLU=()=>exOn()?S.users.concat(EXU):S.users;
const ALLA=()=>exOn()?S.annonces.concat(EXA):S.annonces;
const byId=id=>id==='equipe'?EQUIPE:isEx(id)?(exOn()?EXU.find(u=>u.id===id):undefined):S.users.find(u=>u.id===id);
const me=()=>S.me?byId(S.me)||null:null;
const has=(u,r)=>(u.roles||[]).includes(r);
const pub=u=>!!u&&!u.system&&(!u.banned||OWNER);
const isLive=u=>!!(u.stream?.live&&Date.now()-(u.stream.liveAt||0)<6*36e5);
const annOk=a=>pub(byId(a.by));
const F={};const resetF=()=>Object.assign(F,{q:'',cherche:'tous',tags:[],certif:false,style:'tous',poste:'tous',statut:'tous',plat:'tous'});resetF();
const Q={niveau:'',style:'',wl:'',stream:''};
const T={thread:null,auth:'new',adm:'apercu',admq:'',admf:'tous',tthread:null,after:''};
const R={route:'accueil',param:''};
const ROUTES=['accueil','annonces','serveurs','joueurs','staff','streamers','trouver','guide','inscription','moi','publier','messages','admin','legal'];
let last='',dirty=false,pending=false;
const go=h=>{if(location.hash==='#'+h)render();else location.hash=h};
const newId=c=>doc(collection(db,c));
const safeUrl=u=>/^https:\/\/[^\s"<>]+$/i.test(u||'')?u:'';
const unread=()=>S.me?S.messages.filter(m=>m.to===S.me&&!m.lu).length:0;
const teamUnread=()=>S.team.filter(m=>m.to==='equipe'&&!m.lu).length;
const favd=id=>S.favs.includes(id);
const pwScore=p=>{let s=0;if(p.length>=8)s++;if(p.length>=12)s++;if(/\d/.test(p))s++;if(/[A-Z]/.test(p)&&/[a-z]/.test(p))s++;if(/[^A-Za-z0-9]/.test(p))s++;return Math.min(4,s)};
const PWL=['Trop faible','Trop faible','Moyen','Bon','Très solide'],PWC=['#e5484d','#e5484d','#f5a524','#30a46c','#0f7a47'],PWH='8 caractères minimum, avec un chiffre et une majuscule c’est mieux.';
const checkMail=m=>/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(m)?'':'Ton e-mail n’a pas l’air valide.';
const checkPw=(a,b)=>a.length<8?'Ton mot de passe doit faire au moins 8 caractères.':a!==b?'Les deux mots de passe ne sont pas identiques.':pwScore(a)<2?'Mot de passe trop simple : ajoute un chiffre ou une majuscule.':'';
const pwField=(id,label,ac,meter)=>`<div class="field"><label for="${id}">${label}</label><div class="pw"><input id="${id}" name="${id}" type="password" autocomplete="${ac}" maxlength="64"><button type="button" class="eye" data-act="eye" data-for="${id}" aria-label="Afficher le mot de passe">${ic('eye')}</button></div>${meter?`<div class="pwm" id="${id}-m"><div class="meter"><i style="width:0"></i></div><span class="small">${PWH}</span></div>`:''}</div>`;
const ERR={'auth/email-already-in-use':'Cet e-mail est déjà utilisé : connecte-toi (avec Google si tu t’es inscrit comme ça).','auth/invalid-email':'Ton e-mail n’a pas l’air valide.','auth/weak-password':'Mot de passe trop faible.','auth/invalid-credential':'E-mail ou mot de passe incorrect.','auth/wrong-password':'Mot de passe incorrect.','auth/user-not-found':'E-mail ou mot de passe incorrect.','auth/invalid-login-credentials':'E-mail ou mot de passe incorrect.','auth/too-many-requests':'Trop d’essais. Attends un peu avant de réessayer.','auth/network-request-failed':'Pas de connexion internet.','auth/requires-recent-login':'Reconnecte-toi puis recommence.','permission-denied':'Action refusée.','unavailable':'Connexion impossible pour le moment, réessaie.'};
const errMsg=e=>ERR[e?.code]||'Oups, ça n’a pas marché. Réessaie.';

function parse(){const h=decodeURIComponent(location.hash.slice(1));let m;
 if((m=h.match(/^profil-([\w-]+)$/))){R.route='profil';R.param=m[1]}
 else if((m=h.match(/^inscription-(serveur|joueur|staff|streamer)$/))){R.route='inscription';R.param=m[1]}
 else if((m=h.match(/^annonces-(joueurs|staff|streamers)$/))){R.route='annonces';R.param=m[1]}
 else{R.route=ROUTES.includes(h)?h:'accueil';R.param=''}}

const IMGRE=/^data:image\/(jpeg|webp);base64,[A-Za-z0-9+/=]+$/;
const imgOk=v=>typeof v==='string'&&v.length<=40000&&IMGRE.test(v);
const avatar=(u,sz='')=>`<span class="av ${has(u,'serveur')?'sq':'rd'} ${sz}${u.img||u.system?' im':''}" style="background:${col(u.id)}" aria-hidden="true">${u.system?'<img src="icon-192.png" alt="">':u.img?`<img src="${esc(u.img)}" alt="" decoding="async">`:esc(ini(u.pseudo))}${isLive(u)?'<i class="lv"></i>':''}</span>`;
const SITE_URL='https://tribunaldespotes.github.io/castingrp/';
const dInvite=v=>{const m=String(v||'').trim().match(/^(?:https?:\/\/)?(?:www\.)?(?:discord\.gg|discord(?:app)?\.com\/invite)\/([A-Za-z0-9-]{2,40})\/?$/i);return m?'https://discord.gg/'+m[1]:''};
const cfxJoin=v=>{const m=String(v||'').trim().match(/^(?:https?:\/\/)?cfx\.re\/join\/([a-z0-9]{3,12})\/?$/i);return m?'https://cfx.re/join/'+m[1]:''};
async function share(url,text){try{if(navigator.share){await navigator.share({title:'Casting RP',text,url});return}}catch(e){if(e&&e.name==='AbortError')return}
 try{await navigator.clipboard.writeText(text+' '+url);toast('Lien copié : colle-le où tu veux.')}catch(e){openSheet(`<h2>Partager</h2><p class="small">Copie ce lien :</p><input readonly value="${esc(url)}" onfocus="this.select()"><button type="button" class="btn" data-act="close" style="align-self:flex-start">Fermer</button>`)}}
const exP=u=>u&&u.ex?'<span class="pill exm">Exemple</span>':'';
const ownerP=u=>u&&ADMINS.includes(u.id)?`<span class="feat">${ic('crown')}Créateur du site</span>`:'';
const cert=u=>u.certif==='oui'?`<span class="cert" title="Vérifié par le créateur du site">${SEAL}Certifié</span>`:'';
const typeL=(r,solid=1,label)=>`<span class="type r-${RC[r]}${solid?' solid':''}">${ic(RI[r])}${label||ROLE[r]}</span>`;
const chip=(name,val,label=val,checked=false,type='checkbox')=>`<label class="chip"><input type="${type}" name="${name}" value="${esc(val)}"${checked?' checked':''}><span>${esc(label)}</span></label>`;
const tags=a=>a&&a.length?`<div class="tags">${a.map(t=>`<span class="tag">${esc(t)}</span>`).join('')}</div>`:'';
const favB=id=>isEx(id)?'':`<button type="button" class="icb${favd(id)?' on':''}" data-act="fav" data-id="${esc(id)}" aria-label="${favd(id)?'Retirer des favoris':'Ajouter aux favoris'}" aria-pressed="${favd(id)}">${ic('heart')}</button>`;
const recrute=s=>[...new Set(ALLA().filter(a=>a.by===s.id).map(a=>a.cherche))];
const roleList=u=>(u.roles||[]).map(x=>ROLE[x]).join(', ');

/* ---------- Google, appli, photos, activité ---------- */
const TITLE=document.title;
const UA=navigator.userAgent||'';
const STANDALONE=(()=>{try{return matchMedia('(display-mode: standalone)').matches||navigator.standalone===true}catch(e){return false}})();
const IOS=/iPhone|iPad|iPod/.test(UA)||(/Macintosh/.test(UA)&&navigator.maxTouchPoints>1);
const INAPP=!STANDALONE&&(/FBAN|FBAV|FB_IAB|Instagram|musical_ly|Bytedance|TikTok|trill|Snapchat|Line\/|Twitter|; wv\)/i.test(UA)||(IOS&&!/Safari\//.test(UA)));
const MOBILE=IOS||/Android/i.test(UA);
const provs=()=>(AUTH?.providerData||[]).map(x=>x.providerId);
const hasPw=()=>provs().includes('password');
const viaG=()=>provs().includes('google.com');
const gProv=()=>{const x=new GoogleAuthProvider();x.setCustomParameters({prompt:'select_account'});return x};
const GSOFT=['auth/popup-closed-by-user','auth/cancelled-popup-request'];
const GOFF='La connexion avec Google n’est pas encore activée. Inscris-toi avec ton e-mail en attendant.';
const GERR={'auth/popup-blocked':'Ton navigateur a bloqué la fenêtre Google. Autorise les pop-ups pour ce site, puis réessaie.','auth/unauthorized-domain':GOFF,'auth/operation-not-allowed':GOFF,'auth/account-exists-with-different-credential':'Un compte existe déjà avec cet e-mail : connecte-toi avec ton mot de passe.','auth/web-storage-unsupported':'Ton navigateur bloque la connexion Google. Ouvre le site dans Chrome ou Safari.','auth/user-mismatch':'Ce n’est pas le même compte Google. Choisis celui que tu utilises sur Casting RP.'};
const gErr=e=>IOS&&STANDALONE?'Dans l’appli installée sur iPhone, Google ne marche pas toujours. Connecte-toi avec ton e-mail, ou ouvre le site dans Safari.':GERR[e?.code]||errMsg(e);
const gBlock=()=>INAPP?`<p class="gnote">${ic('lock')}<span>Pour te connecter avec Google, ouvre ce site dans Chrome ou Safari (menu ⋯ puis « Ouvrir dans le navigateur »). Ici, utilise ton e-mail.</span></p>`:`<button type="button" class="btn gg" data-act="google">Continuer avec Google</button><div class="or"><span>ou avec ton e-mail</span></div>`;
async function googleIn(){let cred;
 try{cred=await signInWithPopup(auth,gProv())}catch(e){console.warn(e);if(GSOFT.includes(e?.code)&&!(IOS&&STANDALONE))return;const m=gErr(e);const el=$('#lg-err')||$('#new-err');if(el)el.textContent=m;return toast(m)}
 dirty=false;const prof=S.users.some(u=>u.id===cred.user.uid);
 if(!prof){toast('Plus qu’une étape : crée ton profil.');scrollTo(0,0);return render()}
 toast('Content de te revoir !');const to=T.after||'accueil';T.after='';return go(to)}

/* activité : « Actif aujourd’hui », mis à jour au plus toutes les 3 h */
const day0=()=>{const d=new Date();d.setHours(0,0,0,0);return d.getTime()};
const act=u=>{const t=u&&u.seen||0;return!t?'':t>=day0()?'Actif aujourd’hui':Date.now()-t<7*DAY?'Actif cette semaine':''};
const actP=u=>{const a=act(u);return a?`<span class="pill act${a.endsWith('semaine')?' wk':''}">${a}</span>`:''};
const recency=u=>Math.max(u.seen||0,u.at||0);
let seenTry=0;
function touchSeen(){const u=me();if(!u||u.banned||document.hidden)return;const n=Date.now();if(n-(u.seen||0)<3*36e5||n-seenTry<3*36e5)return;seenTry=n;updateDoc(userDoc(u.id),{seen:n}).catch(e=>console.warn('seen',e?.code||e))}

/* photo ou logo : recadré en carré, 96 px, compressé (moins de 38 000 caractères) */
async function shrinkImg(file,bg){const src=URL.createObjectURL(file);
 try{const im=await new Promise((ok,ko)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>ko(new Error('decode'));i.src=src});
  const w0=im.naturalWidth,h0=im.naturalHeight,sq=Math.min(w0,h0),N=96;if(!sq)throw new Error('vide');
  const cv0=(n)=>{const c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d');x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';return[c,x]};
  let sz=Math.min(sq,N*4);let [cv,cx]=cv0(sz);cx.drawImage(im,(w0-sq)/2,(h0-sq)/2,sq,sq,0,0,sz,sz);
  while(sz>N*2){const n2=Math.max(N,Math.round(sz/2));const [c2,x2]=cv0(n2);x2.drawImage(cv,0,0,sz,sz,0,0,n2,n2);cv=c2;sz=n2}
  const [c,x]=cv0(N);x.fillStyle=bg;x.fillRect(0,0,N,N);x.drawImage(cv,0,0,sz,sz,0,0,N,N);
  for(const t of ['image/webp','image/jpeg'])for(let q=.82;q>.3;q-=.12){const d=c.toDataURL(t,q);if(d.startsWith('data:'+t+';')&&d.length<=38000&&IMGRE.test(d))return d}
  throw new Error('lourd')}finally{URL.revokeObjectURL(src)}}
async function setImg(file){const u=me();if(!u)return;
 if(file.type&&!/^image\//.test(file.type))return toast('Choisis une image (JPG ou PNG).');
 if(file.size>20e6)return toast('Image trop lourde : 20 Mo maximum.');
 let url;try{url=await shrinkImg(file,col(u.id))}catch(e){console.warn(e);return toast('Impossible de lire cette image. Essaie une autre, en JPG ou PNG.')}
 try{await updateDoc(userDoc(u.id),{img:url})}catch(e){console.warn(e);return toast(e?.code==='permission-denied'?'Les images ne sont pas encore activées. Réessaie un peu plus tard.':errMsg(e))}
 toast('Image enregistrée.')}
function photoBox(u){const srv=has(u,'serveur');return`<div class="card"><h2 class="h">${ic('img')}${srv?'Logo de ton serveur':'Ta photo de profil'}</h2><div class="avimg">${avatar(u,'xl')}<div class="row"><label class="btn sm pri" for="img-in" role="button" tabindex="0">${u.img?'Changer':'Ajouter une image'}</label>${u.img?'<button type="button" class="btn sm" data-act="imgdel">Retirer</button>':''}</div></div><input id="img-in" class="vh" type="file" accept="image/*" tabindex="-1"><p class="small">${srv?'Ton logo apparaît sur ta fiche, tes annonces et dans les messages.':'Ta photo apparaît sur ton profil, dans les listes et dans les messages.'} Elle est recadrée en carré automatiquement.</p></div>`}

/* nouveaux messages : bandeau en haut, et alerte du navigateur sur ordinateur */
let pingT;
function ping(m,team){const el=$('#ping');if(!el)return;
 const watching=!document.hidden&&(team?R.route==='admin'&&T.adm==='boite'&&T.tthread===m.from:R.route==='messages'&&T.thread===m.from);if(watching)return;
 const f=byId(m.from)||ghost(m.from);
 el.innerHTML=`<button type="button" class="pg" data-act="pingopen" data-id="${esc(m.from)}"${team?' data-team="1"':''}>${avatar(f,'s')}<span class="tx"><b>${team?'Pour l’équipe · ':''}${esc(f.pseudo)}</b><small>${esc(m.text)}</small></span><span class="go">Lire</span></button><button type="button" class="icb" data-act="pingx" aria-label="Fermer">${ic('x')}</button>`;
 el.classList.add('on');clearTimeout(pingT);pingT=setTimeout(()=>el.classList.remove('on'),9000);
 if(document.hidden&&'Notification' in window&&Notification.permission==='granted'){try{const n=new Notification(f.pseudo,{body:String(m.text).slice(0,160),icon:'icon-192.png',tag:'crp-'+m.from});n.onclick=()=>{try{focus()}catch(e){}openPing(m.from,team);n.close()}}catch(e){}}}
function openPing(id,team){$('#ping')?.classList.remove('on');if(team){T.adm='boite';T.tthread=id;go('admin')}else{T.thread=id;go('messages')}}
function notifBox(){if(MOBILE||!('Notification' in window)||Notification.permission!=='default')return'';return`<div class="card"><h2 class="h">${ic('bell')}Alertes de messages</h2><p class="small">Reçois une alerte sur ton ordinateur quand quelqu’un t’écrit, même si l’onglet est en arrière-plan.</p><button type="button" class="btn sm pri" data-act="notif" style="align-self:flex-start">Activer les alertes</button></div>`}

/* appli sur l'écran d'accueil */
let DEFP=null;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();DEFP=e;if(['moi','accueil'].includes(R.route))refresh()});
addEventListener('appinstalled',()=>{DEFP=null;toast('Casting RP est sur ton écran d’accueil.');refresh()});
const instHidden=()=>{try{return localStorage.getItem('crp-inst')==='x'}catch(e){return false}};
const HOWI=()=>INAPP?['Ouvre ce site dans Chrome ou Safari : menu ⋯ puis « Ouvrir dans le navigateur ».','Ensuite, reviens ici et suis les étapes pour l’ajouter à ton écran d’accueil.']:IOS?['Touche le bouton Partager de ton navigateur (le carré avec une flèche vers le haut).','Choisis « Sur l’écran d’accueil », puis « Ajouter ».','Ouvre l’appli Casting RP et connecte-toi une fois.']:['Ouvre le menu de ton navigateur (les trois points).','Choisis « Installer l’application » ou « Ajouter à l’écran d’accueil ».','Confirme : l’icône Casting RP apparaît avec tes applis.'];
const howSheet=()=>openSheet(`<h2>Installer l’appli</h2><ol class="isteps">${HOWI().map(x=>`<li>${x}</li>`).join('')}</ol><button type="button" class="btn pri" data-act="close" style="align-self:flex-start">Compris</button>`);
const instCard=(x)=>`<div class="card inst"><img src="icon-192.png" alt="" width="52" height="52"><div class="grow"><b>L’appli Casting RP</b><span class="small">Mets le site sur ton écran d’accueil : il s’ouvre en plein écran, comme une vraie appli.</span></div><div class="row">${DEFP?'<button type="button" class="btn sm pri" data-act="install">Installer</button>':'<button type="button" class="btn sm" data-act="install">Comment faire</button>'}${x?`<button type="button" class="icb" data-act="instx" aria-label="Masquer">${ic('x')}</button>`:''}</div></div>`;
const installBox=()=>STANDALONE||(!MOBILE&&!DEFP)?'':instCard(0);
const instStrip=()=>STANDALONE||!MOBILE||instHidden()?'':`<section class="wrap" style="margin-top:12px">${instCard(1)}</section>`;

/* accueil : vrais chiffres dès 10 membres, et les derniers arrivés */
function hstats(link){const L=S.users.filter(u=>pub(u)&&!u.banned);if(L.length<10)return'';const n=r=>L.filter(u=>has(u,r)).length;
 const st=[['serveurs',n('serveur'),'serveur','serveurs'],['joueurs',n('joueur'),'joueur','joueurs'],['staff',n('staff'),'staff','staff'],['streamers',n('streamer'),'streamer','streamers']];
 return`<div class="hstats">${st.map(([h,v,a,b])=>link?`<a href="#${h}"><b>${v}</b><span>${v>1?b:a}</span></a>`:`<div><b>${v}</b><span>${v>1?b:a}</span></div>`).join('')}</div>`}
function newcomers(){const l=S.users.filter(u=>pub(u)&&!u.banned).sort((a,b)=>(b.at||0)-(a.at||0)).slice(0,12);if(l.length<3)return'';
 return`<section class="wrap sec"><div class="sechead"><div><h2>Ils viennent d’arriver</h2><p>Les derniers inscrits sur Casting RP. Passe leur dire bonjour.</p></div></div><div class="nwl">${l.map(u=>`<a class="nw" href="#profil-${esc(u.id)}">${avatar(u,'lg')}<b>${esc(u.pseudo)}</b><small>${esc(roleList(u))}</small></a>`).join('')}</div></section>`}
const BUMP=20*36e5;

/* ---------- top bar ---------- */
function renderTop(){
 const cur=R.route==='profil'?'':R.route;document.body.classList.toggle('out',!AUTH);
 const tabs=[['accueil','Accueil'],['annonces','Annonces'],['serveurs','Serveurs'],['joueurs','Joueurs'],['staff','Staff'],['streamers','Streamers'],['guide','Guide']];
 $('#nav').innerHTML=!AUTH?'':tabs.map(([k,l])=>`<a href="#${k}" class="${cur===k?'on':''}"${cur===k?' aria-current="page"':''}>${l}</a>`).join('');
 const u=me(),n=unread(),tn=OWNER?teamUnread()+S.reports.filter(r=>!r.done).length+S.users.filter(x=>x.certif==='attente').length:0;
 const tc=n+(OWNER?teamUnread():0);document.title=(tc?'('+tc+') ':'')+TITLE;
 const adm=OWNER?`<a class="ibtn adm hide-s" href="#admin" aria-label="Administration" title="Administration">${ic('crown')}${tn?`<span class="badge">${tn}</span>`:''}</a>`:'';
 const meIc=u?avatar(u,'s'):`<span class="av rd s" style="background:#6d5562" aria-hidden="true">?</span>`;
 $('#right').innerHTML=adm+(AUTH?`<a class="ibtn hide-s" href="#messages" aria-label="Messages${n?', '+n+' non lus':''}">${ic('msg')}${n?`<span class="badge">${n}</span>`:''}</a><a href="#moi" aria-label="Mon profil" style="text-decoration:none">${meIc}</a>`:`<a class="btn sm hide-s" href="#inscription" data-act="auth" data-v="login" data-go="1">Connexion</a><a class="btn pri sm" href="#inscription" data-act="auth" data-v="new" data-go="1">S’inscrire</a>`);
 const tal=['joueurs','staff','streamers'].includes(cur);
 const tb=[['accueil','home','Accueil',cur==='accueil'],['annonces','ann','Annonces',cur==='annonces'],['serveurs','srv','Serveurs',cur==='serveurs'],['joueurs','users','Talents',tal],[AUTH?'messages':'inscription','msg','Messages',cur==='messages'],...(OWNER?[['admin','crown','Admin',cur==='admin']]:[])];
 const tbe=$('#tabbar');tbe.style.setProperty('--n',tb.length);tbe.classList.toggle('n6',tb.length>5);tbe.innerHTML=!AUTH?'':tb.map(([h,i,l,on])=>`<a href="#${h}" class="${on?'on':''}"${on?' aria-current="page"':''}>${ic(i)}${l}${i==='msg'&&n?`<span class="badge">${n}</span>`:''}${i==='crown'&&tn?`<span class="badge">${tn}</span>`:''}</a>`).join('');
 $('#banner').innerHTML=(S.loadErr?`<div class="sitebanner err"><div class="wrap">${ic('bell')}<span>${esc(S.loadErr)}</span></div></div>`:'')+(S.site.bannerOn&&S.site.banner?`<div class="sitebanner"><div class="wrap">${ic('bell')}<span>${esc(S.site.banner)}</span></div></div>`:'');
}

function scene(){let s=1234567;const rnd=()=>(s=s*16807%2147483647)/2147483647;let city='',win='';
 for(let x=0;x<1200;){const w=24+rnd()*36,mid=Math.abs(x-650)<260,h=(mid?62:26)+rnd()*(mid?108:58),top=196-h;
  city+=`<rect x="${x.toFixed(0)}" y="${top.toFixed(0)}" width="${(w-3).toFixed(0)}" height="${(h+8).toFixed(0)}"/>`;
  for(let wy=top+8;wy<188;wy+=12)for(let wx=x+5;wx<x+w-9;wx+=9)if(rnd()<.26)win+=`<rect x="${wx.toFixed(0)}" y="${wy.toFixed(0)}" width="4" height="5"/>`;x+=w}
 const palm=(x,sc,fl)=>`<use href="#palm" transform="translate(${x} 214) scale(${fl?-sc:sc} ${sc})"/>`;
 return`<svg viewBox="0 0 1200 220" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="sunG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe680"/><stop offset="1" stop-color="#ff8a3d"/></linearGradient><mask id="sunM"><rect width="1200" height="220" fill="#fff"/>${[118,134,148,161,173,184].map((y,i)=>`<rect y="${y}" width="1200" height="${(2+i*1.3).toFixed(1)}" fill="#000"/>`).join('')}</mask><g id="palm" fill="#1a0814"><path d="M-3 0C-2-40 0-80 8-120L12-119C6-80 5-40 5 0Z"/><g transform="translate(10 -120)">${[-25,10,45,135,170,205,-70,250].map(a=>`<path transform="rotate(${a})" d="M0 0C16-12 38-12 58 6C38-1 18 2 0 6Z"/>`).join('')}</g></g></defs><circle cx="660" cy="150" r="104" fill="url(#sunG)" mask="url(#sunM)"/><path d="M0 196V150Q120 118 240 140T470 128T720 150T960 122T1200 140V196Z" fill="#b3325c" opacity=".7"/><g fill="#4a1236">${city}</g><g fill="#ffcf6b" opacity=".8">${win}</g><rect y="200" width="1200" height="20" fill="#1a0814"/>${palm(60,1,0)}${palm(150,.78,1)}${palm(430,.95,1)}${palm(880,1.05,0)}${palm(960,.8,1)}${palm(1140,1,0)}</svg>`}
const SCENE=scene();


/* ---------- serveurs connus, pas encore inscrits (infos publiques de leur page Discord officielle) ---------- */
const kn=(id,pseudo,desc,tags,extra,wl,discord,site)=>({id:'k-'+id,known:true,pseudo,desc,tags,extra,wl,discord,site:site||'',roles:['serveur'],srv:{tags}});
const KNOWN=[
kn('gprp','Grand Paris RP','Serveur GTA RP français sous whitelist, avec une ville inspirée de Paris.',['Whitelist'],['16 ans et plus'],true,'https://discord.com/servers/grand-paris-rp-549641888634896394'),
kn('flashworld','FlashWorld','Serveur FiveM français qui se présente comme sérieux et immersif, avec une très grosse communauté Discord.',['Sérieux'],[],null,'https://discord.com/servers/flashworld-1053786700167520276'),
kn('diamond','Diamond City','Serveur GTA RP français qui met en avant une ville vivante où chaque joueur a son rôle, avec une très grosse communauté Discord.',[],[],null,'https://discord.com/servers/diamond-city-gta-rp-886289732986871819'),
kn('spirit','Spirit Roleplay','Serveur GTA RP français en accès libre, pour les nostalgiques du vrai roleplay. Marche sur FiveM et FiveM Enhanced.',[],['Sans whitelist','16 ans et plus'],false,'https://discord.com/servers/spirit-roleplay-1045651841888813076','https://spirit-rp.fr'),
kn('stalya','Stalya RP','Serveur RP francophone fondé en 2020, en accès libre : sans whitelist et sans pay-to-win.',[],['Sans whitelist'],false,'https://discord.com/servers/stalyarp-783819843895427083'),
kn('tropicalife','TropicaLife','Serveur serious RP sous whitelist, réservé aux 18 ans et plus. Les nouveaux sont acceptés s’ils sont accompagnés.',['Whitelist','Sérieux','18+'],[],true,'https://discord.com/servers/tropicalife-1003894415204548750'),
kn('ljlife','LJ Life','Serveur whitelist avec du RP civil, des entreprises et de l’illégal, et une économie très travaillée.',['Whitelist','Légal','Illégal'],[],true,'https://discord.com/servers/lj-life-whitelist-924274917489381426'),
kn('gtaworld','GTA World Roleplay France','Serveur de roleplay écrit en français sur GTA V.',[],['RP écrit'],null,'https://discord.com/servers/gta-world--roleplay-france-331558608070377486')];
const knownOn=()=>S.site.known!==false;
const KN=()=>knownOn()?KNOWN.filter(k=>!(S.site.knownHidden||[]).includes(k.id)):[];
const KNOTE='Infos tirées de leur page Discord publique. Casting RP n’est pas lié à ces serveurs.';
function cKnown(k){return`<article class="card kn"><div class="who">${avatar(k,'lg')}<span class="tx"><b>${esc(k.pseudo)}</b><small>${ic('srv')}Serveur connu</small></span></div><div class="pills"><span class="pill nr">Pas encore inscrit</span>${k.extra.map(x=>`<span class="pill">${esc(x)}</span>`).join('')}</div>${tags(k.tags)}<p>${esc(k.desc)}</p><footer><button type="button" class="linkb" data-act="claim" data-id="${esc(k.id)}">Je suis le fondateur</button><a class="btn sm dsc sp" href="${esc(k.discord)}" target="_blank" rel="noopener nofollow">${ic('discord')}Leur Discord</a></footer></article>`}

/* ---------- cards ---------- */
function cServer(u){const sv=u.srv||{};const pct=sv.slots?Math.min(100,Math.round((sv.pointe||0)/sv.slots*100)):0;const op=opens(sv.ouverture);const rec=recrute(u);
 return`<article class="card srv"><div class="ban" style="--bc:${col(u.id)}">${MINI}<span class="type">${ic('srv')}Serveur</span>${u.featured?`<span class="feat">${ic('star')}À la une</span>`:''}</div><div class="sb"><a class="who sid" href="#profil-${esc(u.id)}">${avatar(u,'lg')}<span class="tx"><h3>${esc(u.pseudo)}</h3>${cert(u)}</span></a>
 <div class="pills">${exP(u)}${ownerP(u)}${op?`<span class="pill soon">${op}</span>`:`<span class="pill ok">En ligne</span>`}${u.banned?'<span class="pill bad">Suspendu</span>':''}${rec.map(c=>typeL(C2R[c],1,'Recrute '+CHERCHE[c].toLowerCase())).join('')}${actP(u)}</div>
 ${tags(sv.tags)}<div><div class="meta" style="display:flex;justify-content:space-between;gap:8px"><span>${op?(sv.pointe?`Objectif : ${sv.pointe} joueurs`:''):`${sv.pointe||0} en pointe`}</span><span>${sv.slots||'?'} slots</span></div><div class="meter" role="img" aria-label="${pct} % des slots ${op?'visés':'remplis en pointe'}"><i style="width:${pct}%"></i></div></div>
 <p class="clamp">${esc(u.bio)}</p><footer>${favB(u.id)}${OWNER&&!u.ex?`<button type="button" class="icb une${u.featured?' on':''}" data-act="a-feat" data-id="${esc(u.id)}" aria-label="${u.featured?'Retirer de la une':'Mettre à la une'}" title="${u.featured?'Retirer de la une':'Mettre à la une'}">${ic('star')}</button>`:''}<a class="btn sm sp" href="#profil-${esc(u.id)}">Voir</a><button type="button" class="btn sm pri" data-act="contact" data-to="${esc(u.id)}">Contacter</button></footer></div></article>`}

function cPerson(u,role){let sub='',body='';
 if(role==='joueur'){const j=u.joueur||{};sub=esc(j.exp||'');body=`<div class="pills"><span class="pill ${j.style==='illegal'?'bad':j.style==='both'?'':'ok'}">RP ${(STYLE[j.style]||'Légal').toLowerCase()}</span>${(j.dispo||[]).map(d=>`<span class="tag">${esc(d)}</span>`).join('')}</div>`}
 if(role==='staff'){const st=u.staff||{};sub=esc((st.postes||[]).join(', '));body=`<p class="meta">${esc(st.exp||'')}</p>`}
 if(role==='streamer'){const sm=u.stream||{};sub=`${esc(sm.plat)}, ~${Number(sm.viewers)||0} viewers`;body=`<div class="pills">${isLive(u)?'<span class="pill live">En live</span>':''}<span class="pill ${esc(sm.statut)}">${STATUT[sm.statut]||''}</span></div>`}
 const others=(u.roles||[]).filter(r=>r!==role&&r!=='serveur');
 return`<article class="card"><div class="ptop">${typeL(role)}${others.map(r=>typeL(r,0)).join('')}${u.banned?'<span class="pill bad">Suspendu</span>':''}${ownerP(u)}${actP(u)}</div><a class="who" href="#profil-${esc(u.id)}">${avatar(u,'lg')}<span class="tx"><b>${esc(u.pseudo)} ${cert(u)}${exP(u)}</b><small>${sub}</small></span></a>${body}<p class="clamp">${esc(u.bio)}</p><footer>${favB(u.id)}<a class="btn sm sp" href="#profil-${esc(u.id)}">Profil</a><button type="button" class="btn sm pri" data-act="contact" data-to="${esc(u.id)}">Contacter</button></footer></article>`}

function cAnnonce(a){const s=byId(a.by);const r=C2R[a.cherche]||'joueur';
 return`<article class="card"><a class="who" href="#profil-${esc(s.id)}">${avatar(s)}<span class="tx"><b>${esc(s.pseudo)} ${cert(s)}${exP(s)}</b><small>${ic('srv')}Serveur, ${ago(a.at)}</small></span></a><div class="ptop">${typeL(r,1,'Cherche : '+(CHERCHE[a.cherche]||''))}${a.featured?`<span class="feat">${ic('star')}À la une</span>`:''}${opens(s.srv?.ouverture)?`<span class="pill soon">${opens(s.srv.ouverture)}</span>`:''}</div><h3>${esc(a.titre)}</h3><p>${esc(a.texte)}</p>${tags(a.postes)}<footer><button type="button" class="icb" data-act="report" data-kind="annonce" data-id="${esc(a.id)}" aria-label="Signaler cette annonce">${ic('flag')}</button><span class="meta sp">${s.srv?.pointe?(opens(s.srv.ouverture)?'Objectif '+s.srv.pointe+' joueurs':s.srv.pointe+' en pointe'):''}</span><button type="button" class="btn sm pri" data-act="contact" data-to="${esc(s.id)}" data-ref="${esc(a.id)}">Contacter</button></footer></article>`}

const carousel=(id,title,sub,items,more)=>items.length?`<section class="wrap sec"><div class="sechead"><div><h2>${title}</h2>${sub?`<p>${sub}</p>`:''}</div><div class="row">${more||''}<div class="cbtns"><button type="button" class="icb" data-act="car" data-id="${id}" data-d="-1" aria-label="Précédent">${ic('chevL')}</button><button type="button" class="icb" data-act="car" data-id="${id}" data-d="1" aria-label="Suivant">${ic('chevR')}</button></div></div></div><div class="car" id="${id}" tabindex="0" aria-label="${title}">${items.map(h=>`<div>${h}</div>`).join('')}</div></section>`:'';

/* ---------- home ---------- */
function hero(){
 const tiles=[['serveur','Un serveur','Recrute joueurs, staff et streamers','publier'],['joueur','Un joueur','Trouve le serveur fait pour toi','trouver'],['staff','Futur staff','Postule aux annonces staff','annonces-staff'],['streamer','Un streamer','Décroche des collabs','annonces-streamers']];
 return`<section class="hero"><div class="wrap hero-in"><div><h1>Trouve ton serveur.<br>Trouve ton équipe.</h1><p>Les nouveaux serveurs FiveM recrutent ici. Joueurs, staff et streamers affichent leur profil. Tu filtres, tu contactes, c’est fait.</p>${hstats(1)||`<p class="new"><b>Le site vient d’ouvrir.</b> Partage-le à ton serveur et à tes potes : plus il y a de monde, plus tu trouves vite. <button type="button" class="linkb" data-act="share" data-id="">Partager le site</button></p>`}</div><div><p class="hq">Tu es…</p><div class="tiles">${tiles.map(([r,t,s,h])=>`<a class="tile r-${RC[r]}" href="#${h}"><span class="ti">${ic(RI[r])}</span><span class="tx"><b>${t}</b><small>${s}</small></span>${ic('arrow','ar')}</a>`).join('')}</div></div></div><div class="scene">${SCENE}</div></section>`}

function pct(u){const c=[!!u.discord,(u.bio||'').length>=40,(u.roles||[]).length>0,!!u.img];
 if(has(u,'serveur'))c.push(/cfx\.re\/join\//i.test(u.srv?.connect||''),(u.srv?.tags||[]).length>0,!!u.srv?.slots);
 if(has(u,'joueur'))c.push((u.joueur?.dispo||[]).length>0);
 if(has(u,'staff'))c.push((u.staff?.postes||[]).length>0,!!u.staff?.exp);
 if(has(u,'streamer'))c.push(!!safeUrl(u.stream?.lien));
 return Math.round(c.filter(Boolean).length/c.length*100)}

function meBar(u){if(AUTH&&!AUTH.emailVerified)return`<section class="wrap"><div class="card mebar">${avatar(u,'lg')}<div class="grow"><b>Salut ${esc(u.pseudo)}, vérifie ton e-mail</b><span class="small">On t’a envoyé un lien à ${esc(AUTH.email)}. Regarde aussi dans les spams.</span></div><a class="btn pri" href="#moi">${ic('mail')}Voir</a></div></section>`;
 const p=pct(u);const next=p<100?['Compléter mon profil','#moi']:u.certif==='non'?['Demander mon badge','#moi']:has(u,'serveur')?['Publier une annonce','#publier']:['Trouver un serveur','#trouver'];
 return`<section class="wrap"><div class="card mebar">${avatar(u,'lg')}<div class="grow"><b>Salut ${esc(u.pseudo)}, ton profil est complété à ${p} %</b><div class="meter"><i style="width:${p}%"></i></div><span class="small">${p<100?'Un profil complet sort en premier dans les recherches.':u.certif==='oui'?'Ton badge Certifié est actif.':u.certif==='attente'?'Ta demande de badge est en cours de vérification.':'Tu peux maintenant demander ton badge Certifié.'}</span></div><a class="btn pri" href="${next[1]}">${next[0]}</a></div></section>`}

function vHome(){const u=me();const today=ymd(Date.now());
 const servers=ALLU().filter(x=>pub(x)&&has(x,'serveur'));
 const feat=servers.filter(x=>x.featured).sort((a,b)=>b.at-a.at);
 const soon=servers.filter(x=>x.srv?.ouverture&&x.srv.ouverture>=today).sort((a,b)=>(!!a.ex-!!b.ex)||a.srv.ouverture.localeCompare(b.srv.ouverture));
 const ann=ALLA().filter(annOk).sort((a,b)=>(!!a.ex-!!b.ex)||(!!b.featured-!!a.featured)||b.at-a.at);
 const strm=ALLU().filter(x=>pub(x)&&has(x,'streamer')&&(isLive(x)||x.stream?.statut==='collab'||x.stream?.statut==='cherche')).sort((a,b)=>(!!a.ex-!!b.ex)||isLive(b)-isLive(a)||(b.stream?.viewers||0)-(a.stream?.viewers||0));
 const beg=servers.filter(x=>(x.srv?.tags||[]).includes('Débutants acceptés')).sort((a,b)=>(!!a.ex-!!b.ex)||(b.certif==='oui')-(a.certif==='oui')).slice(0,3);
 return hero()+(u?meBar(u)+instStrip():'')
 +carousel('c-feat','À la une','Les serveurs mis en avant par l’équipe.',feat.map(cServer))
 +(OWNER&&!feat.length?`<section class="wrap" style="margin-top:16px"><div class="card admbox unehint"><span class="grow"><b>${ic('star')}À la une</b><span class="small">Aucun serveur à la une, donc cette section est cachée. Toi seul vois ce message.</span></span><button type="button" class="btn sm pri" data-act="adm" data-v="une">Choisir les serveurs</button></div></section>`:'')
 +newcomers()
 +carousel('c-soon','Ils ouvrent bientôt','Sois là dès le premier jour, les places partent vite.',soon.map(cServer))
 +carousel('c-known','Les grands serveurs de la commu','Pas encore inscrits sur Casting RP : voici leur Discord officiel. Tu en es le fondateur ? Réclame ta fiche.',KN().map(cKnown))
 +`<section class="wrap sec"><div class="sechead"><div><h2>Dernières annonces</h2><p>Ce que les serveurs cherchent en ce moment.</p></div><a class="btn sm" href="#annonces">Toutes les annonces (${ann.length})</a></div><div class="grid">${ann.slice(0,6).map(cAnnonce).join('')||`<div class="empty">Aucune annonce pour l’instant. Tu as un serveur ? <a href="#publier">Publie la première</a>.</div>`}</div></section>`
 +carousel('c-strm','Streamers dispo pour une collab','Ceux en live apparaissent en premier.',strm.map(x=>cPerson(x,'streamer')),'<a class="btn sm" href="#streamers">Tous</a>')
 +`<section class="band"><div class="wrap sec newb"><div><h2>Nouveau sur FiveM ?</h2><p>Réponds à 4 questions et on te montre les serveurs qui te correspondent. Le guide t’explique le vocabulaire et comment réussir ta première whitelist.</p><div class="row"><a class="btn pri" href="#trouver">${ic('target')}Trouver mon serveur</a><a class="btn" href="#guide">${ic('book')}Lire le guide</a></div></div>${beg.length?`<div class="minilist">${beg.map(s=>`<a class="card who" href="#profil-${esc(s.id)}">${avatar(s)}<span class="tx" style="flex:1"><b>${esc(s.pseudo)} ${cert(s)}${exP(s)}</b><small>${ic('srv')}Serveur, accepte les débutants</small></span>${ic('chevR')}</a>`).join('')}</div>`:''}</div></section>`
 +howCert()+(AUTH?'':joinCta())}

function howCert(){return`<section class="wrap sec"><div class="sechead"><div><h2>Le badge Certifié</h2><p>Le badge vert veut dire que le créateur du site a vérifié le profil à la main. Fini les faux serveurs et les comptes usurpés.</p></div><a class="btn sm" href="#moi">Demander mon badge</a></div><div class="how-g">${[['serveur','Serveurs',['Discord officiel et adresse cfx.re renseignés','Règlement publié','On rejoint le Discord et on se connecte au serveur']],['streamer','Streamers',['Lien de la chaîne renseigné','Code CRP à mettre dans la bio de ta chaîne','On vérifie que le code est bien là']],['joueur','Joueurs et staff',['Discord et présentation complète','Disponibilités, postes ou expérience indiqués','On contacte un ancien serveur que tu cites']]].map(([r,t,l])=>`<div class="card how"><h3>${typeL(r,1,t)}</h3><ul class="crit">${l.map(x=>`<li class="ok">${CHECK}${x}</li>`).join('')}</ul></div>`).join('')}</div></section>`}

function joinCta(){return`<section class="join"><div class="wrap sec"><div><h2>Ton prochain serveur t’attend</h2><ul><li>${ic('check')}Gratuit, deux minutes pour créer ton profil</li><li>${ic('check')}Les serveurs te contactent directement</li><li>${ic('check')}Badge Certifié contre les arnaques</li></ul></div><div class="tiles">${['serveur','joueur','staff','streamer'].map(r=>`<a class="tile r-${RC[r]}" href="#inscription-${r}"><span class="ti">${ic(RI[r])}</span><span class="tx"><b>Je m’inscris</b><small>en tant que ${ROLE[r].toLowerCase()}</small></span>${ic('arrow','ar')}</a>`).join('')}</div></div></section>`}

/* ---------- lists ---------- */
function filters(r){
 const seg=(k,opts)=>`<div class="seg" role="group">${opts.map(([v,l])=>`<button type="button" class="fchip" data-act="f" data-k="${k}" data-v="${esc(v)}" aria-pressed="${F[k]===v}">${esc(l)}</button>`).join('')}</div>`;
 const trow=list=>list.map(t=>`<button type="button" class="fchip" data-act="ftag" data-v="${esc(t)}" aria-pressed="${F.tags.includes(t)}">${esc(t)}</button>`).join('');
 let g='';
 if(r==='annonces')g=seg('cherche',[['tous','Tout'],['joueurs','Joueurs'],['staff','Staff'],['streamers','Streamers']])+trow(['Whitelist','Légal','Illégal','Débutants acceptés']);
 if(r==='serveurs')g=seg('style',[['tous','Tous'],['soon','Ouvrent bientôt'],['open','Déjà ouverts']])+trow(TAGS);
 if(r==='joueurs')g=seg('style',[['tous','Tous les styles'],['legal','Légal'],['illegal','Illégal']]);
 if(r==='staff')g=seg('poste',[['tous','Tous les postes'],...POSTES.map(p=>[p,p])]);
 if(r==='streamers')g=seg('statut',[['tous','Tous'],['live','En live'],...Object.entries(STATUT)])+seg('plat',[['tous','Toutes plateformes'],...PLAT.map(p=>[p,p])]);
 return`<div class="filters"><input class="search" id="q" type="search" placeholder="Rechercher un nom, un mot…" value="${esc(F.q)}" aria-label="Rechercher"><div class="frow">${g}<button type="button" class="fchip" data-act="fcert" aria-pressed="${F.certif}"><span class="cert">${SEAL}</span>Certifiés</button></div></div>`}

const HEAD={annonces:['Annonces','Ce que les serveurs cherchent : joueurs, staff ou streamers.'],serveurs:['Serveurs','Nouveaux ou installés. Les certifiés ont été vérifiés à la main.'],joueurs:['Joueurs','Des joueurs qui cherchent un serveur ou un groupe.'],staff:['Candidats staff','Modos, supports, devs et mappeurs prêts à rejoindre une équipe.'],streamers:['Streamers RP','Leur statut te dit tout de suite qui est ouvert à une collab.']};

function vList(r){const tal=['joueurs','staff','streamers'].includes(r);const n=role=>ALLU().filter(u=>pub(u)&&has(u,role)).length;
 const head=`<div class="sechead"><div><h1>${HEAD[r][0]}</h1><p>${HEAD[r][1]}</p></div>${r==='annonces'?'<a class="btn pri sm" href="#publier">+ Publier une annonce</a>':me()?'':`<a class="btn sm" href="#inscription-${r==='serveurs'?'serveur':C2R[r]}">Apparaître ici</a>`}</div>`;
 const tb=tal?`<div class="talents">${[['joueurs','joueur','Joueurs'],['staff','staff','Staff'],['streamers','streamer','Streamers']].map(([h,role,l])=>`<a href="#${h}" class="r-${RC[role]}${r===h?' on':''}">${ic(RI[role])}${l}<b>${n(role)}</b></a>`).join('')}</div>`:'';
 return`<section class="wrap sec">${tb}${head}${filters(r)}<p class="count" id="count"></p><div class="grid" id="list"></div>${r==='serveurs'?'<div id="known"></div>':''}</section>`}

function match(...xs){const q=F.q.trim().toLowerCase();return!q||xs.join(' ').toLowerCase().includes(q)}
const certFirst=(a,b)=>(!!a.ex-!!b.ex)||(!!b.featured-!!a.featured)||(b.certif==='oui')-(a.certif==='oui')||recency(b)-recency(a);

function renderList(){const r=R.route,el=$('#list');if(!el)return;let items=[],html='';
 if(r==='annonces'){items=ALLA().filter(a=>{if(!annOk(a))return false;const s=byId(a.by);const all=[...(s.srv?.tags||[]),...(a.postes||[])];return(F.cherche==='tous'||a.cherche===F.cherche)&&F.tags.every(t=>all.includes(t))&&(!F.certif||s.certif==='oui')&&match(a.titre,a.texte,s.pseudo,all.join(' '))}).sort((a,b)=>(!!a.ex-!!b.ex)||(!!b.featured-!!a.featured)||b.at-a.at);html=items.map(cAnnonce).join('')}
 else{const role={serveurs:'serveur',joueurs:'joueur',staff:'staff',streamers:'streamer'}[r];const today=ymd(Date.now());
  items=ALLU().filter(u=>pub(u)&&has(u,role)&&(!F.certif||u.certif==='oui')&&match(u.pseudo,u.bio,(u.srv?.tags||[]).join(' '),(u.staff?.postes||[]).join(' '),u.stream?.plat||''));
  if(r==='serveurs'){items=items.filter(u=>F.tags.every(t=>(u.srv?.tags||[]).includes(t)));if(F.style==='soon')items=items.filter(u=>u.srv?.ouverture>=today);if(F.style==='open')items=items.filter(u=>!(u.srv?.ouverture>=today))}
  if(r==='joueurs'&&F.style!=='tous')items=items.filter(u=>u.joueur?.style===F.style||u.joueur?.style==='both');
  if(r==='staff'&&F.poste!=='tous')items=items.filter(u=>(u.staff?.postes||[]).includes(F.poste));
  if(r==='streamers')items=items.filter(u=>(F.statut==='tous'||(F.statut==='live'?isLive(u):u.stream?.statut===F.statut))&&(F.plat==='tous'||u.stream?.plat===F.plat));
  items.sort(r==='streamers'?(a,b)=>(!!a.ex-!!b.ex)||isLive(b)-isLive(a)||certFirst(a,b):certFirst);html=items.map(u=>r==='serveurs'?cServer(u):cPerson(u,role)).join('')}
 if(r==='serveurs'){const kl=F.style==='soon'||F.certif?[]:KN().filter(k=>match(k.pseudo,k.desc,k.tags.join(' '),k.extra.join(' '))&&F.tags.every(t=>k.tags.includes(t)));const ke=$('#known');if(ke)ke.innerHTML=kl.length?`<div class="sechead" style="margin-top:36px"><div><h2>Serveurs connus, pas encore inscrits</h2><p>Tu peux déjà rejoindre leur Discord officiel. Fondateur ? Touche « Je suis le fondateur ».</p></div></div><div class="grid">${kl.map(cKnown).join('')}</div><p class="small" style="margin-top:12px">${KNOTE}</p>`:''}
 const word={annonces:['annonce','annonces'],serveurs:['serveur','serveurs'],joueurs:['joueur','joueurs'],staff:['candidat','candidats'],streamers:['streamer','streamers']}[r];
 $('#count').textContent=pl(items.length,word[0],word[1]);
 const any=r==='annonces'?ALLA().length:ALLU().length;
 el.innerHTML=html||`<div class="empty">${any?'Personne ne correspond pour l’instant. Retire un filtre.':r==='annonces'?'Aucune annonce pour l’instant. <a href="#publier">Publie la première</a>.':'Personne ici pour l’instant. <a href="#inscription">Sois le premier</a>.'}</div>`}

/* ---------- quiz & guide ---------- */
function scoreSrv(s){const t=s.srv?.tags||[];let sc=0,max=0;const why=[];const add=(w,ok,txt)=>{max+=w;if(ok){sc+=w;why.push(txt)}};
 if(Q.niveau==='debutant')add(3,t.includes('Débutants acceptés'),'Accepte les débutants');
 if(Q.niveau==='confirme')add(2,t.includes('Sérieux')||t.includes('Whitelist'),'RP sérieux');
 if(Q.style==='legal')add(3,t.includes('Légal'),'Pôle légal');
 if(Q.style==='illegal')add(3,t.includes('Illégal'),'Pôle illégal');
 if(Q.style==='both')add(3,t.includes('Légal')&&t.includes('Illégal'),'Légal et illégal');
 if(Q.wl==='oui')add(2,s.known?s.wl===true:t.includes('Whitelist'),'Whitelist');
 if(Q.wl==='non')add(2,s.known?s.wl===false:!t.includes('Whitelist'),'Sans whitelist');
 if(Q.stream==='oui')add(2,ALLA().some(a=>a.by===s.id&&a.cherche==='streamers'),'Cherche des streamers');
 add(1,s.certif==='oui','Certifié');
 return{s,p:max?Math.round(sc/max*100):0,why}}

function vTrouver(){const qs=[['niveau','Ton niveau en RP',[['debutant','Je débute'],['confirme','J’ai de l’expérience']]],['style','Ton style',[['legal','Légal'],['illegal','Illégal'],['both','Les deux']]],['wl','La whitelist',[['oui','Je veux un serveur whitelist'],['non','Je veux jouer tout de suite'],['egal','Peu importe']]],['stream','Tu streames ?',[['oui','Oui'],['non','Non']]]];
 const done=Object.values(Q).filter(Boolean).length;const servers=ALLU().filter(u=>pub(u)&&has(u,'serveur')).concat(KN());
 const res=done?servers.map(scoreSrv).sort((a,b)=>(!!a.s.ex-!!b.s.ex)||b.p-a.p||(!!a.s.known-!!b.s.known)).slice(0,5):[];
 const right=!servers.length?`<div class="empty">Aucun serveur inscrit pour l’instant. Reviens vite, ou partage le site à ton serveur préféré.</div>`:done?res.map(({s,p,why})=>s.known?`<div class="card kn"><div class="match"><span class="pct">${p}%</span><div class="who">${avatar(s)}<span class="tx"><b>${esc(s.pseudo)}</b><small>${ic('srv')}Serveur connu, pas encore inscrit</small></span></div></div><div class="pills">${why.map(w=>`<span class="pill ok">${ic('check')}${w}</span>`).join('')}</div><footer><a class="btn sm dsc sp" href="${esc(s.discord)}" target="_blank" rel="noopener nofollow">${ic('discord')}Leur Discord</a></footer></div>`:`<div class="card"><div class="match"><span class="pct">${p}%</span><a class="who" href="#profil-${esc(s.id)}">${avatar(s)}<span class="tx"><b>${esc(s.pseudo)} ${cert(s)}${exP(s)}</b><small>${ic('srv')}Serveur${opens(s.srv?.ouverture)?', '+opens(s.srv.ouverture).toLowerCase():''}</small></span></a></div><div class="pills">${why.map(w=>`<span class="pill ok">${ic('check')}${w}</span>`).join('')}</div><footer><a class="btn sm sp" href="#profil-${esc(s.id)}">Voir</a><button type="button" class="btn sm pri" data-act="contact" data-to="${esc(s.id)}">Contacter</button></footer></div>`).join(''):`<div class="empty">Réponds à une question pour voir tes serveurs compatibles.</div>`;
 return`<section class="wrap sec"><div class="sechead"><div><h1>Trouve ton serveur</h1><p>Quatre questions, et les serveurs les plus compatibles remontent tout seuls.</p></div></div><div class="quiz"><div class="card">${qs.map(([k,t,o])=>`<div class="qq"><b>${t}</b><div class="chips">${o.map(([v,l])=>`<button type="button" class="fchip" data-act="q" data-k="${k}" data-v="${v}" aria-pressed="${Q[k]===v}">${l}</button>`).join('')}</div></div>`).join('')}<button type="button" class="btn sm" data-act="qreset" style="align-self:flex-start">Recommencer</button></div><div class="side">${right}</div></div></section>`}

function vGuide(){const lex=[['RP','Roleplay : tu incarnes un personnage et tu restes dans son rôle.'],['HRP','Hors roleplay : ce qui concerne le joueur, pas le personnage.'],['Whitelist','Entretien ou questionnaire à passer avant de pouvoir jouer sur le serveur.'],['FearRP','Ton personnage tient à sa vie : face à une arme, il obéit.'],['PowerGaming','Forcer une action irréaliste ou impossible pour gagner.'],['MetaGaming','Utiliser en jeu une info apprise hors du jeu (stream, Discord).'],['Freekill','Tuer quelqu’un sans raison RP valable. Sanctionné partout.'],['VDM','Écraser volontairement quelqu’un avec un véhicule sans raison RP.'],['Wipe','Remise à zéro des personnages et de l’argent du serveur.'],['Ticket','Demande d’aide au staff, souvent sur le Discord du serveur.']];
 const tips=(r,t,l)=>`<div class="card">${typeL(r)}<h3>${t}</h3><ul class="crit">${l.map(x=>`<li class="ok">${CHECK}${x}</li>`).join('')}</ul></div>`;
 return`<section class="wrap sec"><div class="sechead"><div><h1>Guide du débutant</h1><p>Tout ce qu’il faut savoir pour commencer le RP sur FiveM sans galérer.</p></div><a class="btn pri sm" href="#trouver">${ic('target')}Trouver mon serveur</a></div>
 <h2 style="font-size:22px;margin:8px 0 12px">Commencer en 4 étapes</h2><ol class="steps"><li><b>Avoir GTA V sur PC</b><span class="meta">FiveM marche avec la version PC du jeu (Steam, Epic ou Rockstar). Pas sur console.</span></li><li><b>Installer FiveM</b><span class="meta">Le lanceur gratuit se télécharge sur le site officiel fivem.net.</span></li><li><b>Choisir ton serveur</b><span class="meta">Fais le test de compatibilité ici, puis rejoins le Discord du serveur.</span></li><li><b>Lire le règlement</b><span class="meta">Passe la whitelist si besoin, crée ton personnage et lance-toi.</span></li></ol>
 <h2 style="font-size:22px;margin:32px 0 12px">Le vocabulaire</h2><div class="lex">${lex.map(([t,d])=>`<div><b>${t}</b><span>${d}</span></div>`).join('')}</div>
 <div class="how-g" style="margin-top:32px">${tips('joueur','Réussir ta première whitelist',['Écris un vrai passé à ton personnage : d’où il vient, ce qu’il veut','Connais le règlement par cœur, on te posera des questions dessus','Un micro correct et un endroit calme','Reste poli et patient, même si on te refuse la première fois'])}${tips('streamer','Trouver une collab',['Mets ton statut sur « Ouvert aux collabs »','Active « En live » quand tu streames pour remonter en premier','Contacte les serveurs qui ont une annonce streamers','Demande ton badge avec ton code CRP'])}${tips('serveur','Bien recruter',['Une annonce par besoin : staff, joueurs ou streamers','Donne tes conditions et ce que tu offres','Indique ta date d’ouverture pour apparaître dans « Ils ouvrent bientôt »','Fais certifier ton serveur pour inspirer confiance'])}</div></section>`}

function vLegal(){const sec=(t,b)=>`<div class="card"><h2 class="h">${t}</h2>${b}</div>`;
 return`<section class="wrap sec narrow"><div class="sechead"><div><h1>Mentions légales et confidentialité</h1><p>Mis à jour le 15 décembre 2026.</p></div></div><div class="side">
 ${sec('Qui édite le site',`<p>Casting RP est un site communautaire édité à titre non professionnel par son créateur. Pour toute question, écris à l’« Équipe Casting RP » depuis la messagerie du site.</p><p>Casting RP n’est pas affilié à Rockstar Games, Take-Two Interactive ni Cfx.re. GTA V et FiveM appartiennent à leurs propriétaires.</p><p>Les « serveurs connus » sont présentés à partir de leurs pages Discord publiques. Casting RP n’est pas lié à ces serveurs. Un fondateur peut faire modifier ou retirer sa fiche avec le bouton « Je suis le fondateur », ou en écrivant à l’équipe.</p>`)}
 ${sec('Hébergement',`<p>Pages du site : GitHub Pages, GitHub, Inc., 88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, États-Unis.</p><p>Comptes et données : Firebase (Google), données stockées dans l’Union européenne.</p>`)}
 ${sec('Les données qu’on garde',`<ul class="crit"><li class="ok">${CHECK}Ton e-mail et ton mot de passe, gérés et chiffrés par Firebase. Ton e-mail n’est jamais affiché.</li><li class="ok">${CHECK}Si tu te connectes avec Google : seulement ton adresse e-mail Google, jamais affichée. On ne voit ni ton mot de passe Google ni tes contacts.</li><li class="ok">${CHECK}Ta photo ou ton logo, si tu en ajoutes un. Tu peux le retirer quand tu veux.</li><li class="ok">${CHECK}La date de ta dernière visite, pour afficher « Actif aujourd’hui » sur ton profil.</li><li class="ok">${CHECK}Ton profil public : pseudo, Discord, présentation et infos de jeu. Tout le monde peut le voir.</li><li class="ok">${CHECK}Tes messages, visibles seulement par toi et la personne à qui tu écris.</li><li class="ok">${CHECK}Tes favoris et tes signalements.</li></ul><p>Ces données servent uniquement à faire marcher le site. Elles ne sont ni vendues ni utilisées pour de la pub.</p>`)}
 ${sec('Tes droits',`<p>Tu peux modifier ton profil à tout moment, et supprimer ton compte depuis « Mon profil » : ton profil, tes annonces et tes favoris sont alors effacés. Pour toute autre demande (accès, correction, effacement), écris à l’équipe depuis la messagerie. Tu peux aussi saisir la CNIL (cnil.fr).</p>`)}
 ${sec('Âge minimum',`<p>Il faut avoir au moins 15 ans pour créer un compte, ou l’accord d’un parent.</p>`)}
 ${sec('Charte',`<ul class="crit"><li class="ok">${CHECK}Respect de tout le monde, pas d’insultes ni de harcèlement.</li><li class="ok">${CHECK}Pas d’arnaque, pas de faux serveur, pas d’usurpation.</li><li class="ok">${CHECK}Pas de pub sauvage en message privé.</li></ul><p>Le créateur du site peut retirer un badge, suspendre ou supprimer un compte qui ne respecte pas la charte.</p>`)}
 ${sec('Cookies',`<p>Le site n’utilise pas de cookies publicitaires. Firebase garde ta session de connexion dans ton navigateur.</p>`)}
 </div></section>`}

/* ---------- profile ---------- */
function vProfil(id){const u=byId(id);const nf=`<section class="wrap sec narrow"><div class="card form"><h1>Profil introuvable</h1><p>Il a peut-être été supprimé ou suspendu.</p><a class="btn" href="#accueil" style="align-self:flex-start">Retour à l’accueil</a></div></section>`;
 if(!pub(u))return nf;
 const f=[];const add=(t,v)=>{if(v!==''&&v!=null)f.push(`<div><dt>${t}</dt><dd>${v}</dd></div>`)};const srv=has(u,'serveur');
 if(srv){const s=u.srv||{};add('Statut',opens(s.ouverture)?`${opens(s.ouverture)} (${fdate(s.ouverture)})`:'En ligne');{const pt=Number(s.pointe)||0,sl=Number(s.slots)||'?',up=!!opens(s.ouverture);add(up?(pt?'Objectif de joueurs':'Places'):'Joueurs en pointe',up&&!pt?`${sl} slots`:`${pt} sur ${sl} slots`)}add('Connexion',cfxJoin(s.connect)?`<a href="${esc(cfxJoin(s.connect))}" target="_blank" rel="noopener nofollow">${esc(s.connect)}</a>`:esc(s.connect||'Pas encore communiquée'));add('Style',esc((s.tags||[]).join(', ')||'Non précisé'));add('Règlement',s.reglement?'Publié':'Pas encore publié')}
 if(has(u,'joueur')){const j=u.joueur||{};add('Style de RP',STYLE[j.style]||'Légal');add('Expérience',esc(j.exp));add('Disponibilités',esc((j.dispo||[]).join(', ')||'Non précisé'))}
 if(has(u,'staff')){const st=u.staff||{};add('Postes visés',esc((st.postes||[]).join(', ')||'Non précisé'));add('Expérience staff',esc(st.exp||'Non précisée'))}
 if(has(u,'streamer')){const sm=u.stream||{};add('Statut streamer',`${isLive(u)?'<span class="pill live">En live</span> ':''}<span class="pill ${esc(sm.statut)}">${STATUT[sm.statut]||''}</span>`);add('Plateforme',esc(sm.plat));add('Viewers moyens','~'+(Number(sm.viewers)||0));const l=safeUrl(sm.lien);if(l)add('Chaîne',`<a href="${esc(l)}" target="_blank" rel="noopener nofollow">${esc(l.replace(/^https:\/\/(www\.)?/,''))}</a>`)}
 add('Discord',u.ex?'Profil d’exemple':dInvite(u.discord)?`<a href="${esc(dInvite(u.discord))}" target="_blank" rel="noopener nofollow">${esc(u.discord)}</a>`:esc(u.discord||'Non renseigné'));
 const mine=u.id===S.me;const ann=ALLA().filter(a=>a.by===u.id).sort((a,b)=>b.at-a.at);
 const backTo=srv?'serveurs':has(u,'streamer')?'streamers':has(u,'staff')?'staff':'joueurs';
 const adminBox=OWNER&&!mine&&!u.ex?`<div class="card admbox" style="margin-top:16px"><b>${ic('crown')}Admin</b><div class="row">${u.certif==='oui'?`<button type="button" class="btn sm" data-act="a-cert" data-id="${esc(u.id)}">Retirer le badge</button>`:`<button type="button" class="btn sm ok" data-act="a-cert" data-id="${esc(u.id)}">Certifier</button>`}${srv?`<button type="button" class="btn sm" data-act="a-feat" data-id="${esc(u.id)}">${u.featured?'Retirer de la une':'Mettre à la une'}</button>`:''}${u.img?`<button type="button" class="btn sm" data-act="a-img" data-id="${esc(u.id)}">Retirer la photo</button>`:''}<button type="button" class="btn sm bad" data-act="a-ban" data-id="${esc(u.id)}">${u.banned?'Réactiver':'Suspendre'}</button></div></div>`:'';
 return`<section class="wrap sec"><a class="back" href="#${backTo}">← ${HEAD[backTo][0]}</a>${u.ex?`<div class="exban">${ic('bell')}<span><b>Profil d’exemple.</b> Il montre à quoi ressemble un profil sur Casting RP. Il n’est pas certifié et on ne peut pas lui écrire.</span></div>`:''}<div class="card idcard ${srv?'':'per'}">${srv?`<div class="ban" style="--bc:${col(u.id)}">${MINI}<span class="type">${ic('srv')}Serveur</span>${u.featured?`<span class="feat">${ic('star')}À la une</span>`:''}</div>`:''}<div class="idin"><div class="id-top">${avatar(u,'xl')}<div><h1>${esc(u.pseudo)}</h1><div class="pills" style="margin-top:8px">${srv?'':(u.roles||[]).map(r=>typeL(r)).join('')}${cert(u)}${ownerP(u)}${exP(u)}${actP(u)}${u.banned?'<span class="pill bad">Suspendu</span>':''}</div></div></div><p class="bio">${esc(u.bio||'Pas encore de présentation.')}</p><dl class="facts">${f.join('')}</dl><div class="row">${!u.ex&&dInvite(u.discord)&&srv?`<a class="btn dsc" href="${esc(dInvite(u.discord))}" target="_blank" rel="noopener nofollow">${ic('discord')}Rejoindre le Discord</a>`:''}${!u.ex&&cfxJoin(u.srv?.connect)?`<a class="btn" href="${esc(cfxJoin(u.srv.connect))}" target="_blank" rel="noopener nofollow">${ic('play')}Se connecter au serveur</a>`:''}${u.ex?'':`<button type="button" class="btn" data-act="share" data-id="${esc(u.id)}">${ic('share')}Partager</button>`}${mine?'<a class="btn pri" href="#moi">Modifier mon profil</a>':`<button type="button" class="btn pri" data-act="contact" data-to="${esc(u.id)}">Contacter ${esc(u.pseudo)}</button>${favB(u.id)}<button type="button" class="btn sm" data-act="report" data-kind="user" data-id="${esc(u.id)}">${ic('flag')}Signaler</button>`}</div></div></div>${adminBox}${ann.length?`<div class="sechead" style="margin-top:32px"><h2>Ses annonces</h2></div><div class="grid">${ann.map(cAnnonce).join('')}</div>`:''}</section>`}

/* ---------- forms ---------- */
function profileFields(u){const r=u.roles||[],j=u.joueur||{},st=u.staff||{},sv=u.srv||{},sm=u.stream||{};const sec=k=>`data-sec="${k}"${r.includes(k)?'':' hidden'}`;
 return`<fieldset class="field"><legend>Tu es… (plusieurs choix possibles)</legend><div class="roles">${Object.entries(ROLE).map(([k,l])=>`<label class="chip rolec r-${RC[k]}"><input type="checkbox" name="roles" value="${k}"${r.includes(k)?' checked':''}><span><span class="ti">${ic(RI[k])}</span><span class="tx"><b>${l}</b><small>${RDESC[k]}</small></span></span></label>`).join('')}</div></fieldset>
<div class="field"><label for="pf-pseudo">Pseudo, ou nom du serveur</label><input id="pf-pseudo" name="pseudo" maxlength="24" value="${esc(u.pseudo)}" autocomplete="nickname"></div>
<div class="field"><label for="pf-discord">Discord</label><input id="pf-discord" name="discord" maxlength="60" value="${esc(u.discord)}" placeholder="Ton pseudo Discord ou discord.gg/ton-serveur"></div>
<div class="field"><label for="pf-bio">Présentation</label><textarea id="pf-bio" name="bio" rows="3" maxlength="300" placeholder="Ton style de RP, ce que tu cherches, ce que tu proposes">${esc(u.bio)}</textarea></div>
<fieldset class="sub r-sv" ${sec('serveur')}><legend>Ton serveur</legend><div class="two"><div class="field"><label for="pf-pointe">Joueurs en pointe (ou objectif)</label><input id="pf-pointe" name="pointe" type="number" inputmode="numeric" min="0" max="2048" value="${esc(sv.pointe??'')}"></div><div class="field"><label for="pf-slots">Slots</label><input id="pf-slots" name="slots" type="number" inputmode="numeric" min="1" max="2048" value="${esc(sv.slots??'')}"></div></div><div class="field"><label for="pf-connect">Adresse de connexion</label><input id="pf-connect" name="connect" maxlength="60" value="${esc(sv.connect)}" placeholder="cfx.re/join/abc123"></div><div class="field"><label for="pf-ouv">Date d’ouverture, si pas encore ouvert</label><input id="pf-ouv" name="ouverture" type="date" value="${esc(sv.ouverture)}"></div><div class="field"><span class="lab">Style du serveur</span><div class="chips">${TAGS.map(t=>chip('tags',t,t,(sv.tags||[]).includes(t))).join('')}</div></div><label class="check"><input type="checkbox" name="reglement"${sv.reglement?' checked':''}> Le règlement est publié sur notre Discord</label></fieldset>
<fieldset class="sub r-jo" ${sec('joueur')}><legend>Toi en jeu</legend><div class="field"><span class="lab">Style de RP</span><div class="chips">${Object.entries(STYLE).map(([k,l])=>chip('style',k,l,(j.style||'legal')===k,'radio')).join('')}</div></div><div class="field"><label for="pf-exp">Expérience</label><select id="pf-exp" name="exp">${EXP.map(e=>`<option${(j.exp||EXP[0])===e?' selected':''}>${e}</option>`).join('')}</select></div><div class="field"><span class="lab">Disponibilités</span><div class="chips">${DISPO.map(d=>chip('dispo',d,d,(j.dispo||[]).includes(d))).join('')}</div></div></fieldset>
<fieldset class="sub r-st" ${sec('staff')}><legend>Candidature staff</legend><div class="field"><span class="lab">Postes visés</span><div class="chips">${POSTES.map(p=>chip('postes',p,p,(st.postes||[]).includes(p))).join('')}</div></div><div class="field"><label for="pf-sexp">Expérience staff</label><input id="pf-sexp" name="sexp" maxlength="120" value="${esc(st.exp)}" placeholder="Ex. Modo 6 mois sur un serveur de 64 slots"></div></fieldset>
<fieldset class="sub r-sm" ${sec('streamer')}><legend>Ta chaîne</legend><div class="field"><span class="lab">Plateforme</span><div class="chips">${PLAT.map(p=>chip('plat',p,p,(sm.plat||'Twitch')===p,'radio')).join('')}</div></div><div class="field"><label for="pf-lien">Lien de ta chaîne</label><input id="pf-lien" name="lien" type="url" maxlength="120" value="${esc(sm.lien)}" placeholder="https://twitch.tv/tonpseudo"></div><div class="two"><div class="field"><label for="pf-viewers">Viewers moyens</label><input id="pf-viewers" name="viewers" type="number" inputmode="numeric" min="0" value="${esc(sm.viewers??'')}"></div><div class="field"><label for="pf-statut">Statut</label><select id="pf-statut" name="statut">${Object.entries(STATUT).map(([k,l])=>`<option value="${k}"${(sm.statut||'collab')===k?' selected':''}>${l}</option>`).join('')}</select></div></div></fieldset>`}

function readProfile(f,old={}){const d=new FormData(f),g=k=>String(d.get(k)||'').trim(),all=k=>d.getAll(k).map(String);
 const int=(k,mx)=>Math.min(mx,Math.max(0,Math.round(+g(k)||0)));
 return{pseudo:g('pseudo'),discord:g('discord').slice(0,60),bio:g('bio').slice(0,300),roles:all('roles').filter(r=>ROLE[r]),
 srv:{pointe:int('pointe',2048),slots:int('slots',2048),connect:g('connect').slice(0,60),ouverture:g('ouverture'),tags:all('tags'),reglement:d.has('reglement')},
 joueur:{style:g('style')||'legal',exp:g('exp')||EXP[0],dispo:all('dispo')},
 staff:{postes:all('postes'),exp:g('sexp').slice(0,120)},
 stream:{live:!!old.stream?.live,liveAt:old.stream?.liveAt||0,plat:g('plat')||'Twitch',lien:g('lien').slice(0,120),viewers:int('viewers',1e6),statut:g('statut')||'collab'}}}

function checkProfile(o,selfId){
 if(!o.roles.length)return'Choisis au moins un rôle : serveur, joueur, staff ou streamer.';
 if(o.pseudo.length<3)return'Ton pseudo doit faire au moins 3 caractères.';
 if(!/^[\p{L}\p{N} ._'-]{3,24}$/u.test(o.pseudo)||o.pseudo.startsWith('__'))return'Ton pseudo ne peut contenir que des lettres, des chiffres, des espaces et . _ \' -';
 if(S.users.some(u=>u.id!==selfId&&u.pseudoLower===o.pseudo.toLowerCase()))return'Ce pseudo est déjà pris.';
 if(!o.discord)return'Ajoute ton Discord : c’est par là que les gens te retrouvent aussi.';
 if(o.roles.includes('streamer')&&o.stream.lien&&!safeUrl(o.stream.lien))return'Le lien de ta chaîne doit commencer par https://';
 return''}

function gate(t,sub){return`<section class="wrap sec narrow"><div class="card form"><h1>${t}</h1><p>${sub}</p><div class="row"><a class="btn pri" href="#inscription" data-act="auth" data-v="new" data-go="1">Créer mon profil</a><a class="btn" href="#inscription" data-act="auth" data-v="login" data-go="1">J’ai déjà un compte</a></div></div></section>`}

function vFinish(){return`<section class="wrap sec narrow"><form id="f-finish" class="card form" novalidate><h1>Termine ton profil</h1><p class="lead">${viaG()?`Tu es connecté avec Google (${esc(AUTH.email||'')}).`:`Ton compte ${esc(AUTH.email||'')} est créé.`} Il ne manque que ton profil pour apparaître sur le site.</p>${profileFields(R.param?{roles:[R.param]}:{})}<label class="check"><input type="checkbox" id="fin-charte"><span>J’accepte la <a href="#legal" target="_blank">charte et la politique de confidentialité</a>, et j’ai au moins 15 ans (ou l’accord d’un parent).</span></label><p class="err" id="fin-err"></p><button class="btn pri">Créer mon profil</button><button type="button" class="linkb" data-act="logout">Se déconnecter</button></form></section>`}

function vInscription(){const u=me();
 if(AUTH&&!u)return vFinish();
 if(u)return`<section class="wrap sec narrow"><div class="card form"><h1>Tu es connecté</h1><p>En tant que ${esc(u.pseudo)}.</p><div class="row"><a class="btn pri" href="#moi">Mon profil</a><button type="button" class="btn" data-act="logout">Se déconnecter</button></div></div></section>`;
 const tab=`<div class="tabs2">${[['new','Créer un compte'],['login','J’ai déjà un compte']].map(([k,l])=>`<button type="button" class="fchip" data-act="auth" data-v="${k}" aria-pressed="${T.auth===k}">${l}</button>`).join('')}</div>`;
 if(T.auth==='login')return`<section class="wrap sec narrow">${tab}<form id="f-login" class="card form" novalidate><h1>Connexion</h1>${gBlock()}<div class="field"><label for="lg-mail">E-mail</label><input id="lg-mail" name="mail" type="email" autocomplete="email"></div>${pwField('lg-pw','Mot de passe','current-password',0)}<p class="err" id="lg-err"></p><button class="btn pri">Me connecter</button><button type="button" class="linkb" data-act="forgot">Mot de passe oublié ?</button></form></section>`;
 const pre=R.param?{roles:[R.param]}:{};
 return`<section class="wrap sec narrow">${tab}<form id="f-new" class="card form" novalidate><h1>Crée ton profil</h1><p class="lead">Gratuit, deux minutes. Tu pourras tout modifier ensuite.</p>${gBlock()}${profileFields(pre)}<fieldset class="sub acc"><legend>${ic('lock')} Ton compte</legend><div class="field"><label for="pf-mail">E-mail</label><input id="pf-mail" name="mail" type="email" autocomplete="email" maxlength="120" placeholder="toi@exemple.fr"><span class="small">Jamais affiché sur le site. Il sert à te connecter et à récupérer ton compte.</span></div>${pwField('pw1','Mot de passe','new-password',1)}${pwField('pw2','Confirme le mot de passe','new-password',0)}</fieldset><label class="check"><input type="checkbox" id="pf-charte"><span>J’accepte la <a href="#legal" target="_blank">charte et la politique de confidentialité</a>, et j’ai au moins 15 ans (ou l’accord d’un parent).</span></label><p class="err" id="new-err"></p><button class="btn pri">Créer mon profil</button><p class="note">Ton mot de passe est chiffré par Firebase (Google) : personne ne peut le lire, même pas le créateur du site.</p></form></section>`}

function crit(u){const L=[{t:'Discord renseigné',ok:!!u.discord},{t:'Présentation d’au moins 40 caractères',ok:(u.bio||'').length>=40}];
 if(has(u,'serveur'))L.push({t:'Adresse de connexion cfx.re/join/…',ok:/cfx\.re\/join\/\w+/i.test(u.srv?.connect||'')},{t:'Règlement publié',ok:!!u.srv?.reglement});
 if(has(u,'streamer'))L.push({t:'Lien de ta chaîne',ok:!!safeUrl(u.stream?.lien)});
 if(has(u,'staff'))L.push({t:'Postes visés et expérience staff',ok:(u.staff?.postes||[]).length>0&&!!u.staff?.exp});
 if(has(u,'joueur')&&!has(u,'staff'))L.push({t:'Au moins une disponibilité',ok:(u.joueur?.dispo||[]).length>0});
 return L}
const vcode=id=>{let h=5;for(const c of id)h=(h*33+c.charCodeAt(0))>>>0;return'CRP-'+h.toString(36).slice(-4).toUpperCase()};
function manual(u){const m=[];if(has(u,'serveur'))m.push('rejoindre son Discord et se connecter au serveur');if(has(u,'streamer'))m.push(`voir le code <b>${vcode(u.id)}</b> dans la bio de sa chaîne`);if(has(u,'joueur')||has(u,'staff'))m.push('contacter un ancien serveur cité');return m.join(' ; ')||'vérifier le profil'}

function certBox(u){const L=crit(u),verified=!!AUTH?.emailVerified;const L2=[...L,{t:'E-mail vérifié',ok:verified}];const ok=L2.every(x=>x.ok);
 const st={non:['Pas encore certifié','Coche tous les points puis envoie ta demande au créateur du site.'],attente:['Vérification en cours','Le créateur du site regarde ton profil, en général sous 48 h.'],oui:['Profil certifié','Ton badge apparaît sur ton profil et sur tes annonces.']}[u.certif||'non'];
 return`<div class="card certbox ${esc(u.certif)}"><div class="cb-head">${SEAL}<div><h2 class="h">${st[0]}</h2><p class="small">${st[1]}</p></div></div>${u.certif==='oui'?'':`<ul class="crit">${L2.map(x=>`<li class="${x.ok?'ok':''}">${x.ok?CHECK:DOT}${esc(x.t)}</li>`).join('')}</ul>${has(u,'streamer')?`<p class="small">Ton code à mettre dans la bio de ta chaîne : <b>${vcode(u.id)}</b></p>`:''}`}${u.certif==='non'?`<button type="button" class="btn pri" data-act="certif"${ok?'':' disabled'}>Demander la certification</button>${ok?'':'<p class="small">Complète les points manquants.</p>'}`:''}</div>`}

function verifyBox(){if(!AUTH||AUTH.emailVerified)return'';return`<div class="card" style="border-color:var(--c-sv)"><h2 class="h">${ic('mail')}Vérifie ton e-mail</h2><p>On t’a envoyé un lien à <b>${esc(AUTH.email)}</b>. Clique dessus, puis reviens ici. Regarde aussi dans les spams.</p><div class="row"><button type="button" class="btn pri sm" data-act="verified">J’ai cliqué sur le lien</button><button type="button" class="btn sm" data-act="resend">Renvoyer l’e-mail</button></div></div>`}

function secBox(){const pw=hasPw();return`<form id="${pw?'f-sec':'f-addpw'}" class="card form" novalidate><h2 class="h">${ic('lock')}Connexion et sécurité</h2><div class="facts"><div><dt>E-mail</dt><dd>${esc(AUTH.email)} ${AUTH.emailVerified?'<span class="cert">'+SEAL+'Vérifié</span>':''}</dd></div>${viaG()?`<div><dt>Connexion</dt><dd>Avec Google${pw?' ou avec ton mot de passe':''}</dd></div>`:''}<div><dt>Ton identifiant (UID)</dt><dd style="display:flex;gap:8px;align-items:center"><code style="font-size:13px;overflow-wrap:anywhere">${esc(AUTH.uid)}</code><button type="button" class="icb" data-act="copyuid" aria-label="Copier mon identifiant">${ic('copy')}</button></dd></div></div>${pw?`<b>Changer de mot de passe</b>${pwField('sc-old','Mot de passe actuel','current-password',0)}${pwField('sc-new','Nouveau mot de passe','new-password',1)}${pwField('sc-new2','Confirme le nouveau mot de passe','new-password',0)}<p class="err" id="sec-err"></p><button class="btn pri" style="align-self:flex-start">Changer le mot de passe</button>`:`<b>Ajouter un mot de passe</b><p class="small">Pour te connecter aussi avec ton e-mail, par exemple depuis TikTok ou Instagram où Google ne marche pas.</p>${pwField('sc-new','Mot de passe','new-password',1)}${pwField('sc-new2','Confirme le mot de passe','new-password',0)}<p class="err" id="sec-err"></p><button class="btn pri" style="align-self:flex-start">Ajouter le mot de passe</button>`}</form>`}

function dangerBox(){return`<div class="card" style="border-color:var(--red)"><h2 class="h">Supprimer mon compte</h2><p>Ton profil, tes annonces et tes favoris seront effacés pour de bon.</p><button type="button" class="btn bad sm" data-act="delacc" style="align-self:flex-start">Supprimer mon compte</button></div>`}

function vMoi(){if(AUTH&&!me())return vFinish();const u=me();if(!u)return gate('Ton profil','Crée ton profil pour apparaître dans les recherches des serveurs.');
 const ann=S.annonces.filter(a=>a.by===u.id).sort((a,b)=>b.at-a.at);const p=pct(u);const favs=S.favs.map(byId).filter(pub);
 return`<section class="wrap sec"><div class="hello">${avatar(u,'xl')}<div><h1>Salut ${esc(u.pseudo)}</h1><div class="pills" style="margin:6px 0 10px">${(u.roles||[]).map(r=>typeL(r)).join('')}${cert(u)}${OWNER?`<span class="feat">${ic('crown')}Admin</span>`:''}</div><div class="row"><a class="btn sm" href="#profil-${esc(u.id)}">Mon profil public</a><button type="button" class="btn sm" data-act="logout">Se déconnecter</button></div></div></div>
 ${u.banned?`<div class="card" style="border-color:var(--red);margin-bottom:16px"><b style="color:var(--red)">Ton compte est suspendu.</b><p>Tu ne peux plus publier ni contacter. Écris à l’équipe pour en savoir plus.</p></div>`:''}
 <div class="moi"><div class="side">${verifyBox()}<div class="card"><b>Profil complété à ${p} %</b><div class="meter"><i style="width:${p}%"></i></div><p class="small">${p<100?(!u.img?'Ajoute ta photo ou ton logo juste en dessous'+(pct({...u,img:'x'})<100?', puis complète le formulaire.':'.'):'Complète les champs du formulaire pour sortir en premier.'):'Parfait, ton profil est complet.'}</p></div>${photoBox(u)}${certBox(u)}
 ${has(u,'streamer')?`<div class="card"><h2 class="h">Ton statut streamer</h2><label class="check"><input type="checkbox" id="quick-live"${isLive(u)?' checked':''}> Je suis en live maintenant</label><select id="quick-statut" aria-label="Statut streamer">${Object.entries(STATUT).map(([k,l])=>`<option value="${k}"${u.stream?.statut===k?' selected':''}>${l}</option>`).join('')}</select><p class="small">En live, tu remontes en premier chez les streamers pendant 6 h.</p></div>`:''}
 ${has(u,'serveur')?`<div class="card"><div class="row" style="justify-content:space-between"><h2 class="h">Mes annonces</h2><a class="btn sm pri" href="#publier">+ Publier</a></div><div>${ann.length?ann.map(a=>{const left=(a.at||0)+BUMP-Date.now();return`<div class="it"><span><b>${esc(a.titre)}</b><br><span class="small">${CHERCHE[a.cherche]}, ${ago(a.at)}</span></span><span class="row" style="gap:6px">${left>0?`<span class="small">Remontable dans ${Math.ceil(left/36e5)} h</span>`:`<button type="button" class="btn sm pri" data-act="bump" data-id="${esc(a.id)}">${ic('up')}Remonter</button>`}<button type="button" class="btn sm" data-act="del" data-id="${esc(a.id)}">Supprimer</button></span></div>`}).join('')+'<p class="small">« Remonter » remet ton annonce en haut de la liste, une fois toutes les 20 h.</p>':'<p class="small">Aucune annonce pour l’instant.</p>'}</div></div>`:''}
 <div class="card invite"><h2 class="h">${ic('share')}${has(u,'serveur')?'Reçois plus de candidatures':'Fais venir tes potes'}</h2><p class="small">${has(u,'serveur')?'Partage la fiche de ton serveur sur ton Discord et tes réseaux : les joueurs, le staff et les streamers pourront t’écrire ici.':'Plus il y a de monde, plus tu trouves vite ton serveur, ton groupe ou ta collab.'}</p><div class="row"><button type="button" class="btn pri sm" data-act="share" data-id="${has(u,'serveur')?esc(u.id):''}">${has(u,'serveur')?'Partager ma fiche':'Inviter des amis'}</button><button type="button" class="btn sm" data-act="share" data-id="">Lien du site</button></div></div>
 ${installBox()}${notifBox()}
 <div class="card"><h2 class="h">Mes favoris</h2><div>${favs.length?favs.map(f=>`<div class="it"><a class="who" href="#profil-${esc(f.id)}">${avatar(f,'s')}<span class="tx"><b>${esc(f.pseudo)}</b><small>${roleList(f)}</small></span></a>${favB(f.id)}</div>`).join(''):'<p class="small">Touche le cœur sur un serveur ou un profil pour le garder ici.</p>'}</div></div>
 ${secBox()}${dangerBox()}
 </div><form id="f-edit" class="card form" novalidate><h2 style="font:400 28px/1.1 Anton,Impact,sans-serif;text-transform:uppercase">Modifier mon profil</h2>${profileFields(u)}<p class="err" id="edit-err"></p><button class="btn pri">Enregistrer</button></form></div></section>`}

function vPublier(){if(AUTH&&!me())return vFinish();const u=me();if(!u)return gate('Publie ton annonce','Crée d’abord le profil de ton serveur, c’est gratuit et ça prend deux minutes.');
 if(u.banned)return`<section class="wrap sec narrow"><div class="card form"><h1>Compte suspendu</h1><p>Tu ne peux pas publier pour le moment.</p></div></section>`;
 if(!has(u,'serveur'))return`<section class="wrap sec narrow"><div class="card form"><h1>Réservé aux serveurs</h1><p>Ajoute le rôle Serveur à ton profil pour publier des annonces de recrutement.</p><a class="btn pri" href="#moi" style="align-self:flex-start">Modifier mon profil</a></div></section>`;
 const grp=(k,l,list,hid)=>`<fieldset class="field" data-c="${k}"${hid?' hidden':''}><legend>${l}</legend><div class="chips">${list.map(p=>chip('p-'+k,p,p)).join('')}</div></fieldset>`;
 return`<section class="wrap sec narrow"><a class="back" href="#annonces">← Annonces</a><form id="f-annonce" class="card form" novalidate><h1>Nouvelle annonce</h1><p class="lead">Elle apparaîtra en haut de la liste, au nom de ${esc(u.pseudo)}.</p><fieldset class="field"><legend>Tu cherches</legend><div class="chips">${Object.entries(CHERCHE).map(([k,l],i)=>chip('cherche',k,l,i===0,'radio')).join('')}</div></fieldset><div class="field"><label for="an-titre">Titre</label><input id="an-titre" name="titre" maxlength="80" placeholder="Ex. On recrute 4 modérateurs pour l’ouverture"></div>${grp('joueurs','Profils recherchés',PJ,0)}${grp('staff','Postes',POSTES,1)}${grp('streamers','Plateformes',PLAT,1)}<div class="field"><label for="an-texte">Détails</label><textarea id="an-texte" name="texte" rows="5" maxlength="500" placeholder="Conditions, horaires, ce que tu offres en échange"></textarea></div><p class="err" id="an-err"></p><button class="btn pri">Publier l’annonce</button></form></section>`}

/* ---------- messages ---------- */
function threadsOf(list,selfId){const map={};for(const m of list){if(m.from!==selfId&&m.to!==selfId)continue;const o=m.from===selfId?m.to:m.from;(map[o]=map[o]||[]).push(m)}return Object.entries(map).map(([o,ms])=>({o,ms:ms.sort((a,b)=>a.at-b.at),last:ms[ms.length-1].at,un:ms.filter(m=>m.to===selfId&&!m.lu).length})).sort((a,b)=>b.last-a.last)}
const ghost=id=>({id,pseudo:'Compte supprimé',roles:[]});
function msgPanel(th,cur,self,actOpen,formId){
 const list=th.length?th.map(t=>{const o=byId(t.o)||ghost(t.o);const lm=t.ms[t.ms.length-1];return`<button type="button" class="th${cur&&t.o===cur.o?' on':''}" data-act="${actOpen}" data-id="${esc(t.o)}">${avatar(o,'s')}<span class="tx"><b>${esc(o.pseudo)}</b><small>${lm.from===self?'Toi : ':''}${esc(lm.text)}</small></span>${t.un?'<i class="dot" aria-label="Non lu"></i>':''}</button>`}).join(''):'<p class="small" style="padding:8px">Aucune conversation pour l’instant.</p>';
 let thread='<p class="small">Choisis une conversation.</p>';
 if(cur){const real=byId(cur.o);const o=real||ghost(cur.o);const mine=[...cur.ms].reverse().find(m=>m.from===self);thread=`<div class="row" style="justify-content:space-between"><button type="button" class="btn sm" data-act="back">← Retour</button>${o.system||!real?`<b>${esc(o.pseudo)}</b>`:`<a class="who" href="#profil-${esc(o.id)}">${avatar(o,'s')}<b>${esc(o.pseudo)} ${cert(o)}</b></a>`}</div><div class="bubbles" id="bubbles">${cur.ms.map(m=>`<div class="bub${m.from===self?' me':''}">${esc(m.text)}<time>${ago(m.at)}${m===mine&&m.lu?' · Vu':''}</time></div>`).join('')}</div>${real?`<form id="${formId}" class="reply" data-to="${esc(o.id)}"><textarea name="msg" rows="2" maxlength="600" placeholder="Ta réponse" aria-label="Ta réponse"></textarea><button class="btn pri">Envoyer</button></form>`:''}`}
 return`<div class="mgrid${cur?' has-t':''}"><div class="card mlist">${list}</div><div class="card mthread">${thread}</div></div>`}
function vMessages(){if(AUTH&&!me())return vFinish();const u=me();if(!u)return gate('Messages','Inscris-toi pour contacter les serveurs, joueurs et streamers.');
 const th=threadsOf(S.messages,S.me);if(!th.some(t=>t.o==='equipe'))th.push({o:'equipe',ms:[{id:'w',from:'equipe',to:S.me,text:'Bienvenue sur Casting RP ! Complète ton profil puis demande ton badge Certifié depuis « Mon profil ». Les serveurs te contacteront ici. Une question ? Réponds à ce message.',at:u.at||Date.now(),lu:true}],last:u.at,un:0});
 const cur=th.find(t=>t.o===T.thread);
 return`<section class="wrap sec"><div class="sechead"><h1>Messages</h1></div>${msgPanel(th,cur,S.me,'thread','f-reply')}</section>`}

/* ---------- admin (owner only) ---------- */
const w=(v,a,b)=>v>1?b:a;
const ADMF=[['tous','Tous'],['new','Nouveaux (7 j)'],['serveur','Serveurs'],['joueur','Joueurs'],['staff','Staff'],['streamer','Streamers'],['attente','Badge demandé'],['oui','Certifiés'],['banned','Suspendus']];
function memberList(){const q=T.admq.toLowerCase(),f=T.admf,wk=Date.now()-7*DAY;return S.users.filter(u=>(!q||u.pseudo.toLowerCase().includes(q)||(u.discord||'').toLowerCase().includes(q))&&(f==='tous'||(f==='new'?(u.at||0)>wk:(f==='attente'||f==='oui')?u.certif===f:f==='banned'?!!u.banned:has(u,f)))).sort((a,b)=>(b.at||0)-(a.at||0))}
const bcTargets=tg=>S.users.filter(u=>tg==='tous'||(tg==='noncert'?u.certif!=='oui':has(u,tg)));
function memberRow(u){return`<div class="arow"><a class="who" href="#profil-${esc(u.id)}">${avatar(u,'s')}<span class="tx"><b>${esc(u.pseudo)} ${cert(u)}${u.certif==='attente'?'<span class="pill soon">Badge demandé</span>':''}${u.banned?'<span class="pill bad">Suspendu</span>':''}</b><small>${roleList(u)}, inscrit ${ago(u.at)}${u.seen?', vu '+ago(u.seen):''}, profil ${pct(u)} %</small><small>Discord : ${esc(u.discord||'non renseigné')}</small></span></a><div class="aact"><button type="button" class="btn sm" data-act="a-write" data-id="${esc(u.id)}">${ic('msg')}Écrire</button><button type="button" class="btn sm${u.certif==='oui'?'':' ok'}" data-act="a-cert" data-id="${esc(u.id)}">${u.certif==='oui'?'Retirer le badge':'Certifier'}</button>${has(u,'serveur')?`<button type="button" class="btn sm" data-act="a-feat" data-id="${esc(u.id)}">${u.featured?'Retirer de la une':'À la une'}</button>`:''}${u.img?`<button type="button" class="btn sm" data-act="a-img" data-id="${esc(u.id)}">Retirer la photo</button>`:''}<button type="button" class="btn sm" data-act="a-ban" data-id="${esc(u.id)}">${u.banned?'Réactiver':'Suspendre'}</button><button type="button" class="btn sm bad" data-act="a-del" data-id="${esc(u.id)}">Supprimer</button></div></div>`}

function repRow(r){const by=byId(r.by);let tgt='';if(r.kind==='user'){const u=byId(r.target);tgt=u?`<a class="who" href="#profil-${esc(u.id)}">${avatar(u,'s')}<span class="tx"><b>${esc(u.pseudo)}</b><small>Profil signalé</small></span></a>`:'<p class="small">Profil déjà supprimé.</p>'}else{const a=S.annonces.find(x=>x.id===r.target);tgt=a?`<div><b>${esc(a.titre)}</b><p class="small">Annonce de ${esc(byId(a.by)?.pseudo||'?')}</p></div>`:'<p class="small">Annonce déjà supprimée.</p>'}
 return`<article class="card" style="border-color:var(--orange)"><div class="ptop"><span class="pill bad">${ic('flag')}${esc(r.reason)}</span><span class="small">${ago(r.at)}</span></div>${tgt}${r.note?`<p>« ${esc(r.note)} »</p>`:''}<p class="small">Signalé par ${esc(by?by.pseudo:'un membre')}</p><footer><button type="button" class="btn sm" data-act="a-rep" data-v="ok" data-id="${esc(r.id)}">Classer</button><button type="button" class="btn sm bad sp" data-act="a-rep" data-v="${r.kind==='user'?'ban':'del'}" data-id="${esc(r.id)}">${r.kind==='user'?'Suspendre le profil':'Supprimer l’annonce'}</button></footer></article>`}


function exStatus(){const nS=EXU.filter(u=>has(u,'serveur')).length;return exOn()?`${pl(nS,'serveur','serveurs')}, ${pl(EXU.length-nS,'profil','profils')} et ${pl(EXA.length,'annonce','annonces')} d’exemple`:''}
function vAdmin(){if(!OWNER)return`<section class="wrap sec narrow"><div class="card form"><h1>${ic('lock')}Accès réservé</h1><p>Cet espace est réservé au créateur du site.</p><a class="btn" href="#accueil" style="align-self:flex-start">Retour à l’accueil</a></div></section>`;
 const users=S.users,pend=users.filter(u=>u.certif==='attente'),reps=S.reports.filter(r=>!r.done);const n=r=>users.filter(u=>has(u,r)).length;const tu=teamUnread();
 const wk=Date.now()-7*DAY,newWk=users.filter(u=>(u.at||0)>wk).length,actToday=users.filter(u=>(u.seen||0)>=day0()).length;
 const nfeat=users.filter(u=>u.featured&&has(u,'serveur')).length;
 const tabs=[['apercu','Aperçu'],['une','À la une'+(nfeat?' ('+nfeat+')':'')],['certifs','Certifications'+(pend.length?' ('+pend.length+')':'')],['boite','Boîte équipe'+(tu?' ('+tu+')':'')],['membres','Membres ('+users.length+')'],['annonces','Annonces'],['signalements','Signalements'+(reps.length?' ('+reps.length+')':'')],['exemples','Exemples'+(exOn()?' (affichés)':'')],['connus','Serveurs connus'],['site','Site']];
 let body='';
 const certRow=u=>`<article class="card"><a class="who" href="#profil-${esc(u.id)}">${avatar(u)}<span class="tx"><b>${esc(u.pseudo)}</b><small>${roleList(u)}, demandé ${ago(u.certifAt||u.at)}</small></span></a><ul class="crit">${crit(u).map(x=>`<li class="${x.ok?'ok':''}">${x.ok?CHECK:DOT}${esc(x.t)}</li>`).join('')}</ul><p class="small"><b>À vérifier toi-même :</b> ${manual(u)}.</p><p class="small">Discord : <b>${esc(u.discord)}</b>${safeUrl(u.stream?.lien)?` · <a href="${esc(u.stream.lien)}" target="_blank" rel="noopener nofollow">chaîne</a>`:''}</p><div class="field"><label for="rs-${esc(u.id)}">Motif si tu refuses</label><select id="rs-${esc(u.id)}"><option>Informations incomplètes</option><option>Impossible de vérifier le Discord ou le serveur</option><option>Code CRP absent de la chaîne</option><option>Profil suspect</option></select></div><footer><button type="button" class="btn sm" data-act="a-write" data-id="${esc(u.id)}">${ic('msg')}Écrire</button><button type="button" class="btn sm bad sp" data-act="a-refuse" data-id="${esc(u.id)}">Refuser</button><button type="button" class="btn sm ok" data-act="a-cert" data-id="${esc(u.id)}">Certifier</button></footer></article>`;
 if(T.adm==='apercu'){
  const t0=new Date();t0.setHours(0,0,0,0);const days=[];for(let i=13;i>=0;i--){const st=t0.getTime()-i*DAY;days.push({n:users.filter(u=>(u.at||0)>=st&&(u.at||0)<st+DAY).length,l:new Date(st).getDate()})}
  const tot=days.reduce((a,d)=>a+d.n,0),mx=Math.max(1,...days.map(d=>d.n)),today=days[13].n;
  const roles=['serveur','joueur','staff','streamer'],rmax=Math.max(1,...roles.map(n)),RL={serveur:'Serveurs',joueur:'Joueurs',staff:'Staff',streamer:'Streamers'};
  const ev=[...users.map(u=>({t:u.at||0,i:'users',h:`<a href="#profil-${esc(u.id)}">${esc(u.pseudo)}</a> s’est inscrit (${esc(roleList(u).toLowerCase())})`})),...S.annonces.map(a=>({t:a.at||0,i:'ann',h:`<a href="#profil-${esc(a.by)}">${esc(byId(a.by)?.pseudo||'?')}</a> a publié « ${esc(a.titre)} »`})),...users.filter(u=>u.certifAt).map(u=>({t:u.certifAt,i:'st',h:`<a href="#profil-${esc(u.id)}">${esc(u.pseudo)}</a> a demandé le badge`}))].sort((a,b)=>b.t-a.t).slice(0,10);
  body=`<div class="kpis"><div class="${pend.length?'hot':''}"><b>${pend.length}</b><span>${w(pend.length,'badge à valider','badges à valider')}</span></div><div class="${reps.length?'hot':''}"><b>${reps.length}</b><span>${w(reps.length,'signalement','signalements')}</span></div><div class="${tu?'hot':''}"><b>${tu}</b><span>${w(tu,'message','messages')} pour l’équipe</span></div><div><b>${users.length}</b><span>${w(users.length,'vrai membre','vrais membres')}${newWk?`, +${newWk} en 7 j`:''}</span></div><div><b>${actToday}</b><span>${w(actToday,'actif','actifs')} aujourd’hui</span></div><div><b>${n('serveur')}</b><span>${w(n('serveur'),'vrai serveur','vrais serveurs')}</span></div><div><b>${S.annonces.length}</b><span>${w(S.annonces.length,'vraie annonce','vraies annonces')}</span></div><div><b>${users.filter(u=>u.certif==='oui').length}</b><span>${w(users.filter(u=>u.certif==='oui').length,'certifié','certifiés')}</span></div></div>
  ${exOn()?`<div class="card exbox on" style="margin-bottom:16px;flex-direction:row;align-items:center;flex-wrap:wrap"><span style="flex:1 1 240px"><b>Profils d’exemple affichés.</b> <span class="small">${exStatus()} remplissent le site. Retire-les quand il y aura du monde.</span></span><button type="button" class="btn sm" data-act="adm" data-v="exemples">Gérer les exemples</button></div>`:''}
  <div class="adm2"><div class="side"><div class="card"><h2 class="h">${tot?pl(tot,'inscription','inscriptions')+' en 14 jours':'Pas encore d’inscription en 14 jours'}</h2><p class="small">${today?pl(today,'nouveau membre','nouveaux membres')+' aujourd’hui.':'Personne aujourd’hui pour l’instant.'}</p><div class="bars" role="img" aria-label="Inscriptions par jour sur 14 jours">${days.map((d,i)=>`<div class="bar${i===13?' now':''}"><span class="v">${d.n||''}</span><div class="col"><i style="height:${d.n?Math.max(4,Math.round(d.n/mx*100)):0}%"></i></div><span class="d">${d.l}</span></div>`).join('')}</div></div>
  <div class="card"><h2 class="h">Qui s’inscrit</h2>${roles.map(r=>`<div class="hrow r-${RC[r]}">${typeL(r,0,RL[r])}<div class="hb"><i style="width:${Math.round(n(r)/rmax*100)}%"></i></div><b>${n(r)}</b></div>`).join('')}<p class="small">Un membre peut avoir plusieurs rôles.</p></div></div>
  <div class="card"><h2 class="h">Activité récente</h2><ul class="feed">${ev.map(e=>`<li>${ic(e.i)}<span>${e.h}</span><time>${ago(e.t)}</time></li>`).join('')||'<li><span class="small">Rien pour l’instant. Partage le lien du site pour faire venir du monde.</span></li>'}</ul></div></div>
  <div class="sechead"><h2>À faire</h2></div><div class="grid">${pend.length||reps.length?(pend.slice(0,3).map(certRow).join('')+reps.slice(0,3).map(repRow).join('')):'<div class="empty">Rien à traiter, tout est propre.</div>'}</div>`}
 if(T.adm==='certifs'){const done=users.filter(u=>u.certif==='oui');body=`<div class="grid">${pend.length?pend.map(certRow).join(''):'<div class="empty">Aucune demande en attente.</div>'}</div><div class="sechead" style="margin-top:28px"><h2>Déjà certifiés (${done.length})</h2></div><div class="card">${done.map(u=>`<div class="arow"><a class="who" href="#profil-${esc(u.id)}">${avatar(u,'s')}<span class="tx"><b>${esc(u.pseudo)} ${cert(u)}</b><small>${roleList(u)}</small></span></a><button type="button" class="btn sm" data-act="a-cert" data-id="${esc(u.id)}">Retirer le badge</button></div>`).join('')||'<p class="small">Personne pour l’instant.</p>'}</div>`}
 if(T.adm==='boite'){const th=threadsOf(S.team,'equipe');const cur=th.find(t=>t.o===T.tthread);body=`<p class="small" style="margin-bottom:12px">Les messages envoyés à « Équipe Casting RP ». Tes réponses partent au nom de l’équipe. Pour écrire à quelqu’un, va dans Membres et touche « Écrire ».</p>${msgPanel(th,cur,'equipe','tthread','f-treply')}`}
 if(T.adm==='membres'){const list=memberList();body=`<input class="search" id="admq" type="search" placeholder="Chercher un pseudo ou un Discord" value="${esc(T.admq)}" aria-label="Chercher un membre" style="margin-bottom:12px"><div class="frow" style="margin-bottom:12px">${ADMF.map(([k,l])=>`<button type="button" class="fchip" data-act="admf" data-v="${k}" aria-pressed="${T.admf===k}">${l}</button>`).join('')}</div><p class="count">${pl(list.length,'membre','membres')}</p><div class="card" id="admlist">${list.map(memberRow).join('')||'<p class="small">Aucun membre dans ce filtre.</p>'}</div><p class="small" style="margin-top:10px">« Supprimer » efface son profil et ses annonces. Pour l’empêcher de revenir, préfère « Suspendre ».</p>`}
 if(T.adm==='annonces')body=`<div class="card">${S.annonces.slice().sort((a,b)=>b.at-a.at).map(a=>{const s=byId(a.by)||{pseudo:'?'};return`<div class="arow"><span><b>${esc(a.titre)}</b><br><span class="small">${esc(s.pseudo)}, cherche ${(CHERCHE[a.cherche]||'').toLowerCase()}, ${ago(a.at)}</span> ${a.featured?`<span class="feat">${ic('star')}À la une</span>`:''}</span><div class="aact"><button type="button" class="btn sm" data-act="a-annfeat" data-id="${esc(a.id)}">${a.featured?'Retirer de la une':'Mettre à la une'}</button><button type="button" class="btn sm bad" data-act="a-anndel" data-id="${esc(a.id)}">Supprimer</button></div></div>`}).join('')||'<p class="small">Aucune vraie annonce pour l’instant.</p>'}</div>`;
 if(T.adm==='signalements'){const old=S.reports.filter(r=>r.done);body=`<div class="grid">${reps.length?reps.map(repRow).join(''):'<div class="empty">Aucun signalement ouvert.</div>'}</div>${old.length?`<p class="small" style="margin-top:16px">${pl(old.length,'signalement traité','signalements traités')}.</p>`:''}`}
 if(T.adm==='exemples'){const rs=n('serveur');body=`<div class="card exbox${exOn()?' on':''}" style="max-width:760px"><h2 class="h">${exOn()?'Les profils d’exemple sont affichés':'Les profils d’exemple sont retirés'}</h2><p>${exOn()?`${exStatus()} remplissent le site pour qu’il ait l’air vivant. Ils portent l’étiquette « Exemple », ne sont jamais certifiés et on ne peut pas leur écrire. Les vrais membres passent toujours devant eux.`:'Le site n’affiche plus que les vrais membres. Tu peux les remettre à tout moment.'}</p><div class="kpis" style="margin:4px 0"><div><b>${rs}</b><span>${w(rs,'vrai serveur','vrais serveurs')}</span></div><div><b>${users.length}</b><span>${w(users.length,'vrai membre','vrais membres')}</span></div><div><b>${S.annonces.length}</b><span>${w(S.annonces.length,'vraie annonce','vraies annonces')}</span></div></div><p class="small">${rs>=10?'Tu as au moins 10 vrais serveurs : c’est le bon moment pour retirer les exemples.':'Conseil : retire-les quand tu auras une dizaine de vrais serveurs.'}</p>${exOn()?`<button type="button" class="btn bad big" data-act="a-ex" data-v="off" style="align-self:flex-start">Retirer tous les profils d’exemple</button>`:`<button type="button" class="btn big" data-act="a-ex" data-v="on" style="align-self:flex-start">Remettre les profils d’exemple</button>`}</div>`}
 if(T.adm==='une'){const sv=users.filter(u=>has(u,'serveur')&&!u.banned).sort((a,b)=>(!!b.featured-!!a.featured)||recency(b)-recency(a));const an=S.annonces.slice().sort((a,b)=>(!!b.featured-!!a.featured)||b.at-a.at);
  body=`<div class="grid"><div class="card"><h2 class="h">${ic('star')}Serveurs à la une</h2><p class="small">Ils apparaissent dans la section « À la une » de l’accueil, avec un badge jaune, et en tête de la liste des serveurs. Astuce : sur chaque carte serveur, l’étoile fait la même chose.</p>${sv.length?sv.map(u=>`<div class="arow"><a class="who" href="#profil-${esc(u.id)}">${avatar(u,'s')}<span class="tx"><b>${esc(u.pseudo)} ${cert(u)}</b><small>${u.featured?'À la une':'Pas à la une'}</small></span></a><div class="aact"><button type="button" class="btn sm${u.featured?'':' pri'}" data-act="a-feat" data-id="${esc(u.id)}">${u.featured?'Retirer':'Mettre à la une'}</button></div></div>`).join(''):'<p class="small">Aucun vrai serveur inscrit pour l’instant.</p>'}<p class="small">Les profils d’exemple ne peuvent pas être mis à la une.</p></div><div class="card"><h2 class="h">Annonces à la une</h2><p class="small">Elles passent en tête de la liste des annonces, avec un badge jaune.</p>${an.length?an.map(a=>{const o=byId(a.by)||{pseudo:'?'};return`<div class="arow"><span class="tx"><b>${esc(a.titre)}</b><br><span class="small">${esc(o.pseudo)}, ${ago(a.at)}${a.featured?' · À la une':''}</span></span><div class="aact"><button type="button" class="btn sm${a.featured?'':' pri'}" data-act="a-annfeat" data-id="${esc(a.id)}">${a.featured?'Retirer':'Mettre à la une'}</button></div></div>`}).join(''):'<p class="small">Aucune vraie annonce pour l’instant.</p>'}</div></div>`}
 if(T.adm==='connus'){const hid=S.site.knownHidden||[];body=`<div class="card" style="max-width:860px"><h2 class="h">Serveurs connus</h2><p class="small">Fiches de grands serveurs pas encore inscrits, avec leur Discord officiel. Quand un fondateur réclame sa fiche (son message arrive dans Boîte équipe), vérifie que c’est bien lui, certifie son vrai compte, puis masque la fiche connue ici. S’il demande à la retirer, masque-la.</p>${knownOn()?`<button type="button" class="btn sm" data-act="a-known" data-v="off" style="align-self:flex-start">Masquer toute la section</button>`:`<button type="button" class="btn sm ok" data-act="a-known" data-v="on" style="align-self:flex-start">Afficher la section</button>`}<div>${KNOWN.map(k=>{const h=hid.includes(k.id);return`<div class="arow"><span class="who">${avatar(k,'s')}<span class="tx"><b>${esc(k.pseudo)}</b><small>${h?'Masqué':'Affiché'}</small></span></span><div class="aact"><a class="btn sm" href="${esc(k.discord)}" target="_blank" rel="noopener nofollow">Discord</a><button type="button" class="btn sm${h?' ok':''}" data-act="a-knownhide" data-id="${esc(k.id)}">${h?'Afficher':'Masquer'}</button></div></div>`}).join('')}</div></div>`}
 if(T.adm==='site'){const opt=[['tous','Tous les membres'],['serveur','Les serveurs'],['joueur','Les joueurs'],['staff','Le staff'],['streamer','Les streamers'],['noncert','Ceux qui ne sont pas certifiés']];
  body=`<div class="grid"><form id="f-site" class="card form"><h2 class="h">Bandeau d’annonce</h2><p class="small">Un message affiché en haut de toutes les pages.</p><div>${S.site.bannerOn&&S.site.banner?'<span class="pill act">Affiché en ce moment</span>':'<span class="pill nr">Caché en ce moment</span>'}</div>${S.site.bannerOn&&S.site.banner?'':'<p class="small">Pour le montrer : écris ton texte, coche « Afficher le bandeau », puis touche Enregistrer.</p>'}<div class="field"><label for="st-ban">Texte</label><input id="st-ban" name="banner" maxlength="140" value="${esc(S.site.banner)}" placeholder="Ex. Nouveau : le test pour trouver ton serveur est en ligne"></div><label class="check"><input type="checkbox" name="on"${S.site.bannerOn?' checked':''}> Afficher le bandeau</label><button class="btn pri" style="align-self:flex-start">Enregistrer</button></form><form id="f-bc" class="card form"><h2 class="h">Message groupé</h2><p class="small">Envoyé dans la messagerie, signé « Équipe Casting RP ».</p><div class="field"><label for="bc-tg">À qui</label><select id="bc-tg" name="target">${opt.map(([k,l])=>`<option value="${k}">${l} (${bcTargets(k).length})</option>`).join('')}</select></div><div class="field"><label for="bc-msg">Message</label><textarea id="bc-msg" name="msg" rows="4" maxlength="600"></textarea></div><p class="err" id="bc-err"></p><button class="btn pri" style="align-self:flex-start">Envoyer</button></form></div>`}
 return`<section class="wrap sec"><div class="sechead"><div><h1>${ic('crown')}Administration</h1><p>Visible uniquement par toi, le créateur du site.</p></div></div><div class="frow wr" style="margin-bottom:18px">${tabs.map(([k,l])=>`<button type="button" class="fchip" data-act="adm" data-v="${k}" aria-pressed="${T.adm===k}">${l}</button>`).join('')}</div>${body}</section>`}

/* ---------- écran d'entrée (visiteurs non inscrits) ---------- */
function vWall(){
 const pool=[...ALLU().filter(u=>pub(u)&&has(u,'serveur')).sort(certFirst).slice(0,2).map(cServer),...ALLA().filter(annOk).sort((a,b)=>(!!a.ex-!!b.ex)||b.at-a.at).slice(0,1).map(cAnnonce)];
 const tiles=[['serveur','Un serveur','Recrute joueurs, staff et streamers'],['joueur','Un joueur','Trouve le serveur fait pour toi'],['staff','Futur staff','Rejoins une équipe'],['streamer','Un streamer','Décroche des collabs']];
 const feats=[['ann','Annonces de recrutement','Les serveurs disent ce qu’ils cherchent : joueurs, staff ou streamers.'],['target','Trouve ton serveur','Quatre questions et les serveurs qui te correspondent remontent.'],['msg','Messagerie privée','Écris à un serveur ou à un joueur directement sur le site.'],['st','Badge Certifié','Des profils vérifiés à la main, pour éviter les arnaques.']];
 const reg=(cls,label)=>`<a class="btn ${cls}" href="#inscription" data-act="auth" data-v="new" data-go="1">${label}</a>`;
 return`<section class="hero wall"><div class="wrap hero-in"><div><h1>Trouve ton serveur.<br>Trouve ton équipe.</h1><p>Les serveurs FiveM recrutent ici : joueurs, staff et streamers. Crée ton compte gratuit pour entrer.</p><div class="row wbtn" style="margin-top:22px">${reg('pri big','Créer mon compte gratuit')}${INAPP?'':'<button type="button" class="btn gg big" data-act="google">Continuer avec Google</button>'}<a class="btn big" href="#inscription" data-act="auth" data-v="login" data-go="1">J’ai déjà un compte</a></div><p class="wl-note">Gratuit, deux minutes, sans pub.</p>${hstats(0)}</div><div><p class="hq">Je suis…</p><div class="tiles">${tiles.map(([r,t,sub])=>`<a class="tile r-${RC[r]}" href="#inscription-${r}"><span class="ti">${ic(RI[r])}</span><span class="tx"><b>${t}</b><small>${sub}</small></span>${ic('arrow','ar')}</a>`).join('')}</div></div></div><div class="scene">${SCENE}</div></section>
 ${pool.length?`<section class="wrap sec"><div class="sechead"><div><h2>Ce qui t’attend à l’intérieur</h2><p>Annonces, profils et messagerie sont réservés aux membres.</p></div></div><div class="peek"><div class="grid" inert aria-hidden="true">${pool.join('')}</div><div class="lockov"><div class="card lockc">${ic('lock')}<b>Inscris-toi pour tout voir</b><span class="small">Serveurs, annonces, joueurs, staff et streamers.</span>${reg('pri','Créer mon compte')}</div></div></div></section>`:''}
 <section class="band"><div class="wrap sec"><div class="feats">${feats.map(([i,t,sub])=>`<div class="card"><span class="fi">${ic(i)}</span><b>${t}</b><p>${sub}</p></div>`).join('')}</div></div></section>
 ${joinCta()}`}

/* ---------- render ---------- */
const loading=()=>`<section class="wrap sec"><div class="empty">Chargement…</div></section>`;
function render(){parse();const key=R.route+'|'+R.param;
 if(key!==last){resetF();if(R.route==='annonces'&&R.param)F.cherche=R.param;if(R.route!=='messages')T.thread=null;if(R.route==='inscription'&&R.param)T.auth='new';last=key}
 dirty=false;pending=false;renderTop();const r=R.route;let h='';
 const ready=S.ready.users&&S.ready.annonces&&S.ready.auth;
 if(!ready&&!['guide','legal'].includes(r))h=S.loadErr?`<section class="wrap sec narrow"><div class="card form"><h1>Oups</h1><p>${esc(S.loadErr)}</p><button type="button" class="btn pri" onclick="location.reload()" style="align-self:flex-start">Recharger</button></div></section>`:loading();
 else if(!AUTH&&!['guide','legal','inscription'].includes(r)){if(r!=='accueil')T.after=location.hash.slice(1);h=vWall()}
 else if(AUTH&&!me()&&!['guide','legal','inscription','moi'].includes(r))h=vFinish();
 else if(r==='accueil')h=vHome();
 else if(['annonces','serveurs','joueurs','staff','streamers'].includes(r))h=vList(r);
 else if(r==='profil')h=vProfil(R.param);
 else if(r==='trouver')h=vTrouver();
 else if(r==='guide')h=vGuide();
 else if(r==='legal')h=vLegal();
 else if(r==='inscription')h=vInscription();
 else if(r==='moi')h=vMoi();
 else if(r==='publier')h=vPublier();
 else if(r==='messages')h=vMessages();
 else if(r==='admin')h=vAdmin();
 $('#main').innerHTML=h;renderList();
 const b=$('#bubbles');if(b)b.scrollTop=b.scrollHeight;
 markRead();touchSeen()}
const busy=()=>!!$('#sheet .sheet')||dirty;
function refresh(){if(busy()){pending=true;renderTop();return}render()}

let tt;const toast=t=>{const el=$('#toast');el.textContent=t;el.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>el.classList.remove('on'),Math.min(8000,Math.max(3000,t.length*55)))};
const openSheet=h=>{$('#sheet').innerHTML=`<div class="sheet-bg" data-bg="1"><div class="sheet" role="dialog" aria-modal="true">${h}</div></div>`;const f=$('#sheet input,#sheet textarea,#sheet a,#sheet button');if(f)f.focus()};
const closeSheet=()=>{$('#sheet').innerHTML='';if(pending)render()};
const needAccount=t=>openSheet(`<h2>${t}</h2><p>Deux minutes, et ton profil devient visible par les serveurs.</p><div class="row"><a class="btn pri" href="#inscription" data-act="close">Créer mon profil</a><button type="button" class="btn" data-act="close">Plus tard</button></div>`);
const busyBtn=(f,on)=>{const b=f?.querySelector('button.pri');if(b){b.disabled=on;if(on){b.dataset.t=b.textContent;b.textContent='Un instant…'}else if(b.dataset.t)b.textContent=b.dataset.t}};

async function wipeAccount(){const u=me();const el=$('#da-err');
 try{const bt=writeBatch(db);if(u){S.annonces.filter(x=>x.by===u.id).forEach(x=>bt.delete(doc(db,'annonces',x.id)));if(u.pseudoLower)bt.delete(doc(db,'pseudos',u.pseudoLower));bt.delete(userDoc(u.id))}bt.delete(doc(db,'priv',AUTH.uid));await bt.commit();await deleteUser(auth.currentUser)}catch(e){if(el)el.textContent=errMsg(e);return}
 closeSheet();toast('Ton compte est supprimé. À bientôt !');go('accueil')}

/* ---------- Firestore writes ---------- */
const userDoc=uid=>doc(db,'users',uid);
function profileData(o){return{pseudo:o.pseudo,pseudoLower:o.pseudo.toLowerCase(),discord:o.discord,bio:o.bio,roles:o.roles,srv:o.srv,joueur:o.joueur,staff:o.staff,stream:o.stream}}
async function createProfile(uid,o){const pl=o.pseudo.toLowerCase();
 if((await getDoc(doc(db,'pseudos',pl))).exists())throw{code:'pseudo-pris'};
 const b=writeBatch(db);b.set(doc(db,'pseudos',pl),{uid});b.set(userDoc(uid),{...profileData(o),certif:'non',featured:false,banned:false,at:Date.now()});await b.commit()}
async function sendMsg(from,to,text){await setDoc(newId('messages'),{from,to,participants:[from,to],text,at:Date.now(),lu:false})}
let marking=false;
async function markRead(){if(marking)return;let ids=[];
 if(R.route==='messages'&&T.thread&&S.me)ids=S.messages.filter(m=>m.from===T.thread&&m.to===S.me&&!m.lu).map(m=>m.id);
 if(R.route==='admin'&&T.adm==='boite'&&T.tthread&&OWNER)ids=S.team.filter(m=>m.from===T.tthread&&m.to==='equipe'&&!m.lu).map(m=>m.id);
 if(!ids.length)return;marking=true;try{const b=writeBatch(db);ids.forEach(id=>b.update(doc(db,'messages',id),{lu:true}));await b.commit()}catch(e){console.warn(e)}marking=false}

function contact(to,ref){const u=byId(to);if(!u)return;
 if(u.ex)return openSheet(`<h2>Profil d’exemple</h2><p>${esc(u.pseudo)} est un exemple : il montre à quoi ressemble un vrai profil sur Casting RP. On ne peut pas lui écrire.</p><p class="small">Les vrais serveurs, joueurs et streamers passent toujours en premier dans les listes.</p><button type="button" class="btn pri" data-act="close" style="align-self:flex-start">Compris</button>`);
 if(!AUTH)return needAccount('Inscris-toi pour contacter '+esc(u.pseudo));
 if(!me())return go('moi');
 if(me().banned)return toast('Ton compte est suspendu.');
 if(u.id===S.me)return toast('C’est ton propre profil.');
 const a=ref?S.annonces.find(x=>x.id===ref):null;const pre=a?`Salut, ton annonce « ${a.titre} » m’intéresse. `:`Salut ${u.pseudo}, `;
 openSheet(`<h2>Contacter ${esc(u.pseudo)}</h2>${u.discord?`<p class="small">Son Discord : <b>${esc(u.discord)}</b></p>`:''}<form id="f-contact" data-to="${esc(u.id)}" class="form" style="display:flex;flex-direction:column"><div class="field"><label for="ct-msg">Ton message</label><textarea id="ct-msg" name="msg" rows="5" maxlength="600">${esc(pre)}</textarea></div><p class="err" id="ct-err"></p><div class="row"><button class="btn pri">Envoyer</button><button type="button" class="btn" data-act="close">Annuler</button></div><p class="note">Il verra ton pseudo et pourra ouvrir ton profil.</p></form>`);
 const t=$('#ct-msg');if(t){t.focus();t.setSelectionRange(t.value.length,t.value.length)}}

function reportSheet(kind,id){if(isEx(id))return toast('C’est un exemple, rien à signaler.');if(!AUTH)return needAccount('Inscris-toi pour signaler');
 openSheet(`<h2>Signaler</h2><form id="f-report" data-kind="${esc(kind)}" data-id="${esc(id)}" class="form" style="display:flex;flex-direction:column"><fieldset class="field"><legend>Pourquoi ?</legend><div class="chips">${REASONS.map((r,i)=>chip('reason',r,r,i===0,'radio')).join('')}</div></fieldset><div class="field"><label for="rp-note">Détails (facultatif)</label><textarea id="rp-note" name="note" rows="3" maxlength="300"></textarea></div><div class="row"><button class="btn pri">Envoyer le signalement</button><button type="button" class="btn" data-act="close">Annuler</button></div><p class="note">Le créateur du site reçoit ton signalement et décide de la suite.</p></form>`)}

function sure(b,label){if(b.dataset.sure)return true;b.dataset.sure='1';b.textContent=label||'Confirmer';return false}
const run=async(fn,okMsg)=>{try{await fn();if(okMsg)toast(okMsg)}catch(e){console.warn(e);toast(errMsg(e))}};

document.addEventListener('click',async e=>{
 if(e.target.dataset&&e.target.dataset.bg){closeSheet();return}
 const b=e.target.closest('[data-act]');if(!b)return;const a=b.dataset.act,id=b.dataset.id;
 if(a==='close'){closeSheet();return}
 if(a==='google'){googleIn();return}
 if(a==='delaccg'){reauthenticateWithPopup(auth.currentUser,gProv()).then(()=>wipeAccount()).catch(err=>{console.warn(err);if(GSOFT.includes(err?.code))return;const el=$('#da-err');if(el)el.textContent=gErr(err)});return}
 if(a==='pingopen'){openPing(id,!!b.dataset.team);return}
 if(a==='pingx'){$('#ping').classList.remove('on');return}
 if(a==='install'){if(!DEFP)return howSheet();const ev=DEFP;DEFP=null;try{await ev.prompt();const r=await ev.userChoice;if(r&&r.outcome==='accepted')toast('Installation lancée.')}catch(err){console.warn(err)}return render()}
 if(a==='instx'){try{localStorage.setItem('crp-inst','x')}catch(err){}toast('Tu retrouves l’appli dans « Mon profil ».');return render()}
 if(a==='notif'){try{const r=await Notification.requestPermission();toast(r==='granted'?'Alertes activées.':'Alertes refusées. Tu peux changer ça dans les réglages du navigateur.')}catch(err){}return render()}
 if(a==='imgdel'){if(!me())return;return run(()=>updateDoc(userDoc(S.me),{img:''}),'Image retirée.')}
 if(a==='bump'){const x=S.annonces.find(x=>x.id===id);if(!x||x.by!==S.me)return;if(Date.now()-(x.at||0)<BUMP)return toast('Pas encore : une fois toutes les 20 h.');try{await updateDoc(doc(db,'annonces',id),{at:Date.now()})}catch(err){console.warn(err);return toast(err?.code==='permission-denied'?'« Remonter » n’est pas encore activé. Réessaie un peu plus tard.':errMsg(err))}return toast('Annonce remontée en haut de la liste.')}
 if(a==='eye'){const inp=document.getElementById(b.dataset.for);if(!inp)return;const show=inp.type==='password';inp.type=show?'text':'password';b.innerHTML=ic(show?'eyeOff':'eye');b.setAttribute('aria-label',show?'Masquer le mot de passe':'Afficher le mot de passe');return}
 if(a==='forgot')return openSheet(`<h2>Mot de passe oublié</h2><form id="f-forgot" class="form" style="display:flex;flex-direction:column"><p>Entre ton e-mail : tu recevras un lien pour choisir un nouveau mot de passe.</p><div class="field"><label for="fg-mail">E-mail</label><input id="fg-mail" name="mail" type="email" autocomplete="email" value="${esc($('#lg-mail')?.value||'')}"></div><p class="err" id="fg-err"></p><div class="row"><button class="btn pri">Envoyer le lien</button><button type="button" class="btn" data-act="close">Annuler</button></div></form>`);
 if(a==='contact')return contact(b.dataset.to,b.dataset.ref);
 if(a==='report')return reportSheet(b.dataset.kind,id);
 if(a==='f'){F[b.dataset.k]=b.dataset.v;return render()}
 if(a==='ftag'){const v=b.dataset.v;F.tags=F.tags.includes(v)?F.tags.filter(x=>x!==v):[...F.tags,v];return render()}
 if(a==='fcert'){F.certif=!F.certif;return render()}
 if(a==='q'){Q[b.dataset.k]=Q[b.dataset.k]===b.dataset.v?'':b.dataset.v;return render()}
 if(a==='qreset'){Object.keys(Q).forEach(k=>Q[k]='');return render()}
 if(a==='car'){const el=document.getElementById(id);if(el)el.scrollBy({left:(+b.dataset.d)*el.clientWidth*.85,behavior:'smooth'});return}
 if(a==='auth'){T.auth=b.dataset.v;if(b.dataset.go){e.preventDefault();return go('inscription')}return render()}
 if(a==='fav'){if(!AUTH)return needAccount('Inscris-toi pour garder tes favoris');const nf=S.favs.includes(id)?S.favs.filter(x=>x!==id):[...S.favs,id].slice(-200);return run(()=>setDoc(doc(db,'priv',S.me),{favs:nf}),nf.includes(id)?'Ajouté à tes favoris.':'Retiré de tes favoris.')}
 if(a==='logout'){await signOut(auth);toast('Tu es déconnecté.');return go('accueil')}
 if(a==='claim'){const k=KNOWN.find(x=>x.id===id);if(!k)return;if(!AUTH)return needAccount('Inscris-toi pour réclamer ta fiche');if(!me())return go('moi');
  return openSheet(`<h2>${esc(k.pseudo)}</h2><form id="f-claim" data-id="${esc(k.id)}" class="form" style="display:flex;flex-direction:column"><p>Tu es fondateur ou gérant de ce serveur ? Dis-nous ce que tu veux. On vérifie que c’est bien toi (par exemple avec un code à poster dans un salon de ton Discord), puis on s’en occupe.</p><fieldset class="field"><legend>Je veux…</legend><div class="chips">${chip('choix','reclamer','Réclamer la fiche',true,'radio')}${chip('choix','retirer','La retirer du site',false,'radio')}</div></fieldset><div class="field"><label for="cl-note">Ton rôle sur le serveur et ton pseudo Discord</label><textarea id="cl-note" name="note" rows="3" maxlength="300"></textarea></div><p class="small">Pour réclamer : crée d’abord le compte Serveur de ${esc(k.pseudo)}, on le certifiera et on retirera la fiche « connue ».</p><p class="err" id="cl-err"></p><div class="row"><button class="btn pri">Envoyer</button><button type="button" class="btn" data-act="close">Annuler</button></div></form>`)}
 if(a==='share'){const p=id?byId(id):null;return share(p?SITE_URL+'#profil-'+p.id:SITE_URL,p?(has(p,'serveur')?p.pseudo+' recrute sur Casting RP 👇':'Mon profil RP sur Casting RP 👇'):'Les serveurs FiveM recrutent joueurs, staff et streamers sur Casting RP 👇')}
 if(a==='copyuid'){try{await navigator.clipboard.writeText(AUTH.uid);toast('Identifiant copié.')}catch(err){toast('Copie impossible : sélectionne-le à la main.')}return}
 if(a==='resend')return run(()=>sendEmailVerification(auth.currentUser),'E-mail renvoyé à '+AUTH.email+'.');
 if(a==='verified'){try{await auth.currentUser.reload();await auth.currentUser.getIdToken(true);AUTH=auth.currentUser}catch(err){}toast(AUTH.emailVerified?'E-mail vérifié, merci !':'Pas encore vérifié : clique sur le lien dans l’e-mail.');return render()}
 if(a==='certif'){const u=me();if(!u||!crit(u).every(x=>x.ok))return;try{await auth.currentUser.reload();await auth.currentUser.getIdToken(true);AUTH=auth.currentUser}catch(err){}if(!AUTH.emailVerified)return toast('Vérifie d’abord ton e-mail.');return run(()=>updateDoc(userDoc(u.id),{certif:'attente',certifAt:Date.now()}),'Demande envoyée au créateur du site.')}
 if(a==='del'){if(!sure(b))return;return run(()=>deleteDoc(doc(db,'annonces',id)),'Annonce supprimée.')}
 if(a==='thread'){T.thread=id;return render()}
 if(a==='tthread'){T.tthread=id;return render()}
 if(a==='back'){T.thread=null;T.tthread=null;return render()}
 if(a==='adm'){T.adm=b.dataset.v;if(R.route!=='admin')return go('admin');return render()}
 if(a==='admf'){T.admf=b.dataset.v;return render()}
 if(a==='delacc'&&!hasPw())return openSheet(`<h2>Supprimer mon compte</h2><p>C’est définitif : ton profil, tes annonces et tes favoris seront effacés. Google va te demander de confirmer que c’est bien toi.</p><p class="err" id="da-err"></p><div class="row"><button type="button" class="btn pri" data-act="delaccg" style="background:var(--red);border-color:var(--red);color:#fff">Supprimer définitivement</button><button type="button" class="btn" data-act="close">Annuler</button></div>`);
 if(a==='delacc')return openSheet(`<h2>Supprimer mon compte</h2><form id="f-delacc" class="form" style="display:flex;flex-direction:column"><p>C’est définitif : ton profil, tes annonces et tes favoris seront effacés.</p>${pwField('da-pw','Ton mot de passe pour confirmer','current-password',0)}<p class="err" id="da-err"></p><div class="row"><button class="btn pri" style="background:var(--red);border-color:var(--red);color:#fff">Supprimer définitivement</button><button type="button" class="btn" data-act="close">Annuler</button></div></form>`);
 if(a.startsWith('a-')){if(!OWNER)return;const u=byId(id);
  if(a==='a-write'&&u)return openSheet(`<h2>Écrire à ${esc(u.pseudo)}</h2><form id="f-awrite" data-to="${esc(u.id)}" class="form" style="display:flex;flex-direction:column"><p class="small">Le message part au nom de « Équipe Casting RP ». Sa réponse arrivera dans l’onglet Boîte équipe.</p><div class="field"><label for="aw-msg">Message</label><textarea id="aw-msg" name="msg" rows="5" maxlength="600">Salut ${esc(u.pseudo)}, </textarea></div><p class="err" id="aw-err"></p><div class="row"><button class="btn pri">Envoyer</button><button type="button" class="btn" data-act="close">Annuler</button></div></form>`);
  if(a==='a-known'){const on=b.dataset.v==='on';return run(()=>setDoc(doc(db,'site','config'),{known:on},{merge:true}),on?'Section affichée.':'Section masquée.')}
  if(a==='a-knownhide'){const hid=S.site.knownHidden||[];const nh=hid.includes(id)?hid.filter(x=>x!==id):[...hid,id];return run(()=>setDoc(doc(db,'site','config'),{knownHidden:nh},{merge:true}),hid.includes(id)?'Fiche affichée.':'Fiche masquée.')}
  if(a==='a-ex'){const on=b.dataset.v==='on';if(!on&&!sure(b,'Oui, tout retirer'))return;return run(()=>setDoc(doc(db,'site','config'),{examples:on},{merge:true}),on?'Les profils d’exemple sont remis.':'Exemples retirés : il ne reste que les vrais membres.')}
  if(a==='a-cert'&&u){const on=u.certif!=='oui';return run(async()=>{const bt=writeBatch(db);bt.update(userDoc(u.id),{certif:on?'oui':'non'});bt.set(newId('messages'),{from:'equipe',to:u.id,participants:['equipe',u.id],text:on?'Bonne nouvelle : ton profil est certifié. Le badge vert apparaît maintenant partout.':'Ton badge Certifié a été retiré. Réponds à ce message si tu penses que c’est une erreur.',at:Date.now(),lu:false});await bt.commit()},on?u.pseudo+' est certifié.':'Badge retiré.')}
  if(a==='a-refuse'&&u){const sel=document.getElementById('rs-'+id);return run(async()=>{const bt=writeBatch(db);bt.update(userDoc(u.id),{certif:'non'});bt.set(newId('messages'),{from:'equipe',to:u.id,participants:['equipe',u.id],text:'Ta demande de badge n’a pas été acceptée. Motif : '+(sel?sel.value:'informations incomplètes')+'. Corrige ton profil et refais une demande.',at:Date.now(),lu:false});await bt.commit()},'Demande refusée.')}
  if(a==='a-img'&&u)return run(()=>updateDoc(userDoc(u.id),{img:''}),'Photo retirée.');
  if(a==='a-feat'&&u)return run(()=>updateDoc(userDoc(u.id),{featured:!u.featured}),u.featured?'Retiré de la une.':u.pseudo+' est à la une.');
  if(a==='a-ban'&&u){const on=!u.banned;return run(async()=>{const bt=writeBatch(db);bt.update(userDoc(u.id),{banned:on});bt.set(newId('messages'),{from:'equipe',to:u.id,participants:['equipe',u.id],text:on?'Ton compte a été suspendu par l’équipe. Réponds à ce message si tu veux en parler.':'Ton compte est réactivé, bon retour !',at:Date.now(),lu:false});await bt.commit()},on?u.pseudo+' est suspendu.':u.pseudo+' est réactivé.')}
  if(a==='a-del'&&u){if(!sure(b,'Confirmer'))return;return run(async()=>{const bt=writeBatch(db);bt.delete(userDoc(u.id));if(u.pseudoLower)bt.delete(doc(db,'pseudos',u.pseudoLower));S.annonces.filter(x=>x.by===u.id).forEach(x=>bt.delete(doc(db,'annonces',x.id)));await bt.commit()},'Profil supprimé.')}
  if(a==='a-annfeat'){const x=S.annonces.find(x=>x.id===id);if(x)return run(()=>updateDoc(doc(db,'annonces',id),{featured:!x.featured}),x.featured?'Retirée de la une.':'Annonce à la une.')}
  if(a==='a-anndel'){if(!sure(b))return;return run(()=>deleteDoc(doc(db,'annonces',id)),'Annonce supprimée.')}
  if(a==='a-rep'){const r=S.reports.find(x=>x.id===id);if(!r)return;const v=b.dataset.v;return run(async()=>{const bt=writeBatch(db);if(v==='ban'&&byId(r.target))bt.update(userDoc(r.target),{banned:true});if(v==='del'&&S.annonces.some(x=>x.id===r.target))bt.delete(doc(db,'annonces',r.target));bt.update(doc(db,'reports',r.id),{done:true});await bt.commit()},v==='ok'?'Signalement classé.':v==='ban'?'Profil suspendu.':'Annonce supprimée.')}
 }
});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeSheet();if((e.key==='Enter'||e.key===' ')&&e.target.matches?.('label[for=img-in]')){e.preventDefault();$('#img-in')?.click()}if(e.target.classList?.contains('car')&&(e.key==='ArrowRight'||e.key==='ArrowLeft')){e.preventDefault();e.target.scrollBy({left:(e.key==='ArrowRight'?1:-1)*e.target.clientWidth*.85,behavior:'smooth'})}});
document.addEventListener('input',e=>{const t=e.target;
 if(t.id==='q'){F.q=t.value;renderList();return}
 if(t.id==='admq'){T.admq=t.value;const q=t.value.toLowerCase();const el=$('#admlist');if(el)el.innerHTML=memberList().map(memberRow).join('')||'<p class="small">Aucun membre dans ce filtre.</p>';return}
 if(t.closest('#main form'))dirty=true;
 if(t.id==='pw1'||t.id==='sc-new'){const m=document.getElementById(t.id+'-m');if(m){const sc=pwScore(t.value),i=m.querySelector('i');i.style.width=(t.value?Math.max(12,sc*25):0)+'%';i.style.background=PWC[sc];m.querySelector('.small').textContent=t.value?PWL[sc]:PWH}}});
document.addEventListener('change',e=>{const t=e.target,f=t.form;
 if(t.closest&&t.closest('#main form')&&!['quick-live','quick-statut'].includes(t.id))dirty=true;
 if(t.name==='roles'&&f){const r=new FormData(f).getAll('roles');f.querySelectorAll('[data-sec]').forEach(s=>s.hidden=!r.includes(s.dataset.sec))}
 if(t.name==='cherche'&&f){f.querySelectorAll('[data-c]').forEach(s=>s.hidden=s.dataset.c!==t.value)}
 if(t.id==='img-in'&&t.files&&t.files[0]){const fl=t.files[0];t.value='';setImg(fl);return}
 if(t.id==='quick-statut'){const u=me();if(u)run(()=>updateDoc(userDoc(u.id),{stream:{...(u.stream||{}),statut:t.value}}),'Statut mis à jour.')}
 if(t.id==='quick-live'){const u=me();if(u)run(()=>updateDoc(userDoc(u.id),{stream:{...(u.stream||{}),live:t.checked,liveAt:Date.now()}}),t.checked?'Tu es en live : tu remontes en premier.':'Live terminé.')}
});

document.addEventListener('submit',async e=>{const f=e.target;e.preventDefault();if(f.dataset.busy)return;f.dataset.busy='1';busyBtn(f,true);
 try{await onSubmit(f)}catch(err){console.warn(err)}finally{delete f.dataset.busy;busyBtn(f,false)}});

async function onSubmit(f){const d=new FormData(f);const g=k=>String(d.get(k)||'');
 if(f.id==='f-new'){const el=$('#new-err');const o=readProfile(f);const mail=g('mail').trim().toLowerCase(),p1=g('pw1'),p2=g('pw2');
  const err=checkProfile(o,null)||checkMail(mail)||checkPw(p1,p2)||($('#pf-charte').checked?'':'Accepte la charte pour continuer.');if(err){el.textContent=err;return}
  try{if((await getDoc(doc(db,'pseudos',o.pseudo.toLowerCase()))).exists()){el.textContent='Ce pseudo est déjà pris.';return}}catch(e){}
  let cred;try{cred=await createUserWithEmailAndPassword(auth,mail,p1)}catch(e){el.textContent=errMsg(e);return}
  try{await createProfile(cred.user.uid,o)}catch(e){console.warn(e);dirty=false;toast(e.code==='pseudo-pris'?'Ce pseudo vient d’être pris, choisis-en un autre.':'Compte créé, mais le profil n’a pas pu être enregistré. Termine-le.');return go('moi')}
  try{await sendEmailVerification(cred.user)}catch(e){}
  dirty=false;toast('Profil créé, bienvenue '+o.pseudo+' ! Vérifie ton e-mail.');const to=T.after||'accueil';T.after='';return go(to)}
 if(f.id==='f-finish'){const el=$('#fin-err');const o=readProfile(f);const err=checkProfile(o,null)||($('#fin-charte')?.checked?'':'Accepte la charte pour continuer.');if(err){el.textContent=err;return}
  try{await createProfile(AUTH.uid,o)}catch(e){el.textContent=e.code==='pseudo-pris'?'Ce pseudo est déjà pris.':errMsg(e);return}
  dirty=false;toast('Profil créé, bienvenue '+o.pseudo+' !');const to=T.after||'accueil';T.after='';return go(to)}
 if(f.id==='f-login'){const el=$('#lg-err');try{await signInWithEmailAndPassword(auth,g('mail').trim(),g('lg-pw'))}catch(e){el.textContent=errMsg(e)+(!INAPP&&['auth/invalid-credential','auth/invalid-login-credentials','auth/wrong-password','auth/user-not-found'].includes(e?.code)?' Inscrit avec Google ? Touche « Continuer avec Google ».':'');return}dirty=false;toast('Content de te revoir !');const to=T.after||'accueil';T.after='';return go(to)}
 if(f.id==='f-forgot'){const mail=g('mail').trim();if(checkMail(mail)){$('#fg-err').textContent=checkMail(mail);return}try{await sendPasswordResetEmail(auth,mail)}catch(e){if(e?.code!=='auth/user-not-found'){$('#fg-err').textContent=errMsg(e);return}}closeSheet();return toast('Si un compte existe avec cet e-mail, un lien vient de partir.')}
 if(f.id==='f-edit'){const u=me();if(!u)return;const el=$('#edit-err');const o=readProfile(f,u);const err=checkProfile(o,u.id);if(err){el.textContent=err;return}
  const nl=o.pseudo.toLowerCase();
  try{if(nl!==u.pseudoLower){if((await getDoc(doc(db,'pseudos',nl))).exists()){el.textContent='Ce pseudo est déjà pris.';return}const bt=writeBatch(db);bt.set(doc(db,'pseudos',nl),{uid:u.id});if(u.pseudoLower)bt.delete(doc(db,'pseudos',u.pseudoLower));bt.update(userDoc(u.id),profileData(o));await bt.commit()}else await updateDoc(userDoc(u.id),profileData(o))}catch(e){el.textContent=errMsg(e);return}
  dirty=false;toast('Profil enregistré.');return render()}
 if(f.id==='f-sec'){const el=$('#sec-err');const old=g('sc-old'),n1=g('sc-new'),n2=g('sc-new2');const e2=checkPw(n1,n2);if(e2){el.textContent=e2;return}
  try{await reauthenticateWithCredential(auth.currentUser,EmailAuthProvider.credential(AUTH.email,old));await updatePassword(auth.currentUser,n1)}catch(e){el.textContent=errMsg(e);return}
  dirty=false;toast('Mot de passe changé.');return render()}
 if(f.id==='f-delacc'){const el=$('#da-err');
  try{await reauthenticateWithCredential(auth.currentUser,EmailAuthProvider.credential(AUTH.email,g('da-pw')))}catch(e){el.textContent=errMsg(e);return}
  return wipeAccount()}
 if(f.id==='f-addpw'){const el=$('#sec-err');const n1=g('sc-new'),n2=g('sc-new2');const e2=checkPw(n1,n2);if(e2){el.textContent=e2;return}
  try{await linkWithCredential(auth.currentUser,EmailAuthProvider.credential(AUTH.email,n1));await auth.currentUser.reload();AUTH=auth.currentUser}catch(e){el.textContent=e?.code==='auth/provider-already-linked'?'Tu as déjà un mot de passe.':errMsg(e);return}
  dirty=false;toast('Mot de passe ajouté : tu peux aussi te connecter avec ton e-mail.');return render()}
 if(f.id==='f-annonce'){const u=me();const cherche=g('cherche')||'joueurs';const titre=g('titre').trim(),texte=g('texte').trim();const el=$('#an-err');
  if(titre.length<8){el.textContent='Donne un titre un peu plus parlant (8 caractères minimum).';return}
  if(texte.length<20){el.textContent='Ajoute quelques détails (20 caractères minimum).';return}
  try{await setDoc(newId('annonces'),{by:u.id,cherche,titre:titre.slice(0,80),texte:texte.slice(0,500),postes:d.getAll('p-'+cherche).map(String).slice(0,10),at:Date.now(),featured:false})}catch(e){el.textContent=errMsg(e);return}
  dirty=false;toast('Annonce publiée.');return go('annonces')}
 if(f.id==='f-contact'){const text=g('msg').trim();if(text.length<10){$('#ct-err').textContent='Écris au moins une phrase.';return}
  try{await sendMsg(S.me,f.dataset.to,text.slice(0,600))}catch(e){$('#ct-err').textContent=errMsg(e);return}
  closeSheet();const u=byId(f.dataset.to);return toast('Message envoyé à '+(u?u.pseudo:'ce profil')+'.')}
 if(f.id==='f-reply'||f.id==='f-treply'){const text=g('msg').trim();if(!text)return;const from=f.id==='f-treply'?'equipe':S.me;
  try{await sendMsg(from,f.dataset.to,text.slice(0,600))}catch(e){toast(errMsg(e));return}dirty=false;return render()}
 if(f.id==='f-claim'){const k=KNOWN.find(x=>x.id===f.dataset.id);if(!k)return;const ch=g('choix')||'reclamer';const note=g('note').trim();if(note.length<5){$('#cl-err').textContent='Dis-nous ton rôle et ton pseudo Discord.';return}
  try{await sendMsg(S.me,'equipe',`[Serveur connu] Je suis fondateur ou gérant de ${k.pseudo} et je veux ${ch==='retirer'?'retirer la fiche du site':'réclamer la fiche'}. ${note}`.slice(0,600))}catch(e){$('#cl-err').textContent=errMsg(e);return}
  closeSheet();return toast('Demande envoyée. On te répond dans ta messagerie.')}
 if(f.id==='f-report'){try{await setDoc(newId('reports'),{by:S.me,kind:f.dataset.kind,target:f.dataset.id,reason:g('reason')||'Autre',note:g('note').trim().slice(0,300),at:Date.now(),done:false})}catch(e){toast(errMsg(e));return}closeSheet();return toast('Signalement envoyé, merci.')}
 if(f.id==='f-site'){if(!OWNER)return;try{await setDoc(doc(db,'site','config'),{banner:g('banner').trim().slice(0,140),bannerOn:d.has('on')},{merge:true})}catch(e){toast(errMsg(e));return}dirty=false;toast('Bandeau enregistré.');return render()}
 if(f.id==='f-bc'){if(!OWNER)return;const text=g('msg').trim();if(text.length<5){$('#bc-err').textContent='Écris ton message.';return}
  const ids=bcTargets(g('target')||'tous').map(u=>u.id);if(!ids.length){$('#bc-err').textContent='Personne dans ce groupe pour l’instant.';return}
  try{for(let i=0;i<ids.length;i+=400){const bt=writeBatch(db);ids.slice(i,i+400).forEach(uid=>bt.set(newId('messages'),{from:'equipe',to:uid,participants:['equipe',uid],text:text.slice(0,600),at:Date.now(),lu:false}));await bt.commit()}}catch(e){$('#bc-err').textContent=errMsg(e);return}
  dirty=false;toast('Message envoyé à '+pl(ids.length,'membre','membres')+'.');return render()}
 if(f.id==='f-awrite'){if(!OWNER)return;const text=g('msg').trim();if(!text){$('#aw-err').textContent='Écris ton message.';return}
  try{await sendMsg('equipe',f.dataset.to,text.slice(0,600))}catch(e){$('#aw-err').textContent=errMsg(e);return}
  closeSheet();const u=byId(f.dataset.to);return toast('Message envoyé à '+(u?u.pseudo:'ce membre')+'.')}
}

/* ---------- live data ---------- */
const loadFail=e=>{console.warn(e);S.loadErr=e?.code==='permission-denied'?'Le site n’arrive pas à lire les données. Les règles de sécurité Firebase ne sont peut-être pas encore en place.':'Le site n’arrive pas à se connecter. Vérifie ta connexion internet.';render()};
onSnapshot(collection(db,'users'),s=>{S.users=s.docs.map(x=>{const d={id:x.id,...x.data()};if(d.img&&!imgOk(d.img))d.img='';return d});S.ready.users=true;S.loadErr='';refresh()},loadFail);
onSnapshot(collection(db,'annonces'),s=>{S.annonces=s.docs.map(x=>({id:x.id,...x.data()}));S.ready.annonces=true;refresh()},loadFail);
onSnapshot(doc(db,'site','config'),s=>{S.site=s.exists()?{banner:'',bannerOn:false,...s.data()}:{banner:'',bannerOn:false};refresh()},e=>console.warn(e));
let unsubs=[];
onAuthStateChanged(auth,u=>{unsubs.forEach(f=>f());unsubs=[];AUTH=u;S.me=u?u.uid:null;S.messages=[];S.favs=[];S.team=[];S.reports=[];T.thread=null;OWNER=!!u&&ADMINS.includes(u.uid);
 if(u){let seenM=null;unsubs.push(onSnapshot(query(collection(db,'messages'),where('participants','array-contains',u.uid)),s=>{S.messages=s.docs.map(x=>({id:x.id,...x.data()}));const nw=seenM?S.messages.filter(m=>!seenM.has(m.id)&&m.to===u.uid&&m.from!==u.uid&&!m.lu):[];seenM=new Set(S.messages.map(m=>m.id));refresh();if(nw.length)ping(nw.sort((a,b)=>a.at-b.at).pop(),false)},e=>console.warn(e)));
  unsubs.push(onSnapshot(doc(db,'priv',u.uid),s=>{S.favs=s.exists()?(s.data().favs||[]):[];refresh()},e=>console.warn(e)));
  if(OWNER){unsubs.push(onSnapshot(collection(db,'reports'),s=>{S.reports=s.docs.map(x=>({id:x.id,...x.data()}));refresh()},e=>console.warn(e)));
   let seenT=null;unsubs.push(onSnapshot(query(collection(db,'messages'),where('participants','array-contains','equipe')),s=>{S.team=s.docs.map(x=>({id:x.id,...x.data()}));const nw=seenT?S.team.filter(m=>!seenT.has(m.id)&&m.to==='equipe'&&!m.lu):[];seenT=new Set(S.team.map(m=>m.id));refresh();if(nw.length)ping(nw.sort((a,b)=>a.at-b.at).pop(),true)},e=>console.warn(e)))}}
 S.ready.auth=true;dirty=false;render()});
addEventListener('hashchange',()=>{$('#sheet').innerHTML='';render();scrollTo(0,0)});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)touchSeen()});
window.__crpStarted=true;
render();
