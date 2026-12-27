// Firebase bağlantısı, giriş ekranı ve yetki kontrolü. baglanti.js bundan üretilir (npm run build).
import {initializeApp} from 'firebase/app';
import {initializeAuth,indexedDBLocalPersistence,browserLocalPersistence,inMemoryPersistence,onAuthStateChanged,signInWithEmailAndPassword,createUserWithEmailAndPassword,updateProfile,sendEmailVerification,sendPasswordResetEmail,signOut,connectAuthEmulator} from 'firebase/auth';
import {initializeFirestore,memoryLocalCache,doc,collection,query,limit,getDoc,setDoc,deleteDoc,onSnapshot,writeBatch} from 'firebase/firestore';
// Bu değerler gizli değildir. Verileri firestore.rules korur.
const app=initializeApp({apiKey:'AIzaSyB7gDu2EtxYonTIozT_QWNo_wsO9va9Ja0',authDomain:'mizan-atolye.firebaseapp.com',projectId:'mizan-atolye',storageBucket:'mizan-atolye.firebasestorage.app',messagingSenderId:'668186242569',appId:'1:668186242569:web:48749c1d6266def74052d8'});
const auth=initializeAuth(app,{persistence:[indexedDBLocalPersistence,browserLocalPersistence,inMemoryPersistence]});auth.languageCode='tr';
if(typeof TEST_AUTH!=='undefined')connectAuthEmulator(auth,TEST_AUTH,{disableWarnings:true});
const fs=initializeFirestore(app,{localCache:memoryLocalCache()});
const $=i=>document.getElementById(i),mailOf=u=>(u?.email||'').toLowerCase();
const wait=(p,ms=15000)=>navigator.onLine===false?Promise.reject({code:'unavailable'}):Promise.race([p,new Promise((_,r)=>setTimeout(()=>r({code:'unavailable'}),ms))]);
const db={doc:p=>({set:d=>wait(setDoc(doc(fs,p),d)),delete:()=>wait(deleteDoc(doc(fs,p)))}),
 collection:c=>({limit:n=>({onSnapshot:(ok,no)=>onSnapshot(query(collection(fs,c),limit(n)),{includeMetadataChanges:true},s=>ok({docs:s.docs.map(d=>({id:d.id,data:()=>d.data()})),metadata:s.metadata}),no)})}),
 async batch(list){for(let i=0;i<list.length;i+=400){const b=writeBatch(fs);list.slice(i,i+400).forEach(([p,d])=>b.set(doc(fs,p),d));await wait(b.commit(),30000)}}};
const pics={},assets={async upload(blob){const d=await new Promise((r,x)=>{const f=new FileReader;f.onload=()=>r(f.result);f.onerror=x;f.readAsDataURL(blob)});if(d.length>900000)throw{code:'big',message:'Fotoğraf çok büyük, daha küçük bir tane dene.'};const id=crypto.randomUUID();await wait(setDoc(doc(fs,'photos/'+id),{d,at:new Date().toISOString()}),30000);pics[id]=Promise.resolve(d);return{id}},
 photo:id=>pics[id]??=getDoc(doc(fs,'photos/'+id)).then(s=>/^data:image\/(jpeg|png|webp);base64,/.test(s.data()?.d||'')?s.data().d:'').catch(()=>{delete pics[id];return''})};
const downloads={async save({filename,data}){const u=URL.createObjectURL(data),a=document.createElement('a');a.href=u;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000)}};
let open;const ready=new Promise(r=>open=r);
window.mizan={mail:'',photo:assets.photo,out:async()=>{await signOut(auth);location.reload()}};
window.claude={use:n=>n==='db'?ready.then(()=>db):n==='assets'?ready.then(()=>assets):n==='downloads'?Promise.resolve(downloads):Promise.resolve(null)};

/* Giriş ekranı */
const ERR={'auth/invalid-credential':'E-posta veya şifre hatalı.','auth/wrong-password':'E-posta veya şifre hatalı.','auth/user-not-found':'E-posta veya şifre hatalı.','auth/invalid-email':'E-posta adresini kontrol et.','auth/missing-password':'Şifreni yaz.','auth/email-already-in-use':'Bu e-postayla zaten hesap var. "Giriş yap" bölümünü kullan.','auth/weak-password':'Şifre en az 8 karakter olmalı.','auth/password-does-not-meet-requirements':'Daha güçlü bir şifre seç.','auth/too-many-requests':'Çok fazla deneme oldu. Biraz bekleyip tekrar dene.','auth/network-request-failed':'İnternet bağlantısı yok.','auth/operation-not-allowed':'E-posta ile giriş henüz açılmamış.','auth/user-disabled':'Bu hesap kapatılmış.'};
let mode='in',busy=false,inside=false;
const say=(t,ok)=>{const e=$('g-msg');if(e){e.textContent=t;e.className=ok?'good':'bad'}};
function view(m,u){mode=m;const g=$('gate');g.hidden=false;const B={
 load:'<p>Açılıyor</p>',
 in:`<h1>Mizan Atölye</h1><form id="g-f"><label>E-posta<input id="g-mail" type="email" autocomplete="username" required></label><label>Şifre<input id="g-pass" type="password" autocomplete="current-password" required></label><p id="g-msg" role="alert"></p><button class="p">Giriş yap</button></form><button class="s" data-g="up">İlk girişim, hesap oluştur</button><button data-g="reset">Şifremi unuttum</button>`,
 up:`<h1>Hesap oluştur</h1><p>Ekibin seni eklediği e-posta adresini yaz.</p><form id="g-f"><label>Adın<input id="g-name" autocomplete="given-name" required maxlength="40"></label><label>E-posta<input id="g-mail" type="email" autocomplete="username" required></label><label>Yeni şifre, en az 8 karakter<input id="g-pass" type="password" autocomplete="new-password" minlength="8" required></label><p id="g-msg" role="alert"></p><button class="p">Hesap oluştur</button></form><button class="s" data-g="in">Hesabım var, giriş yap</button>`,
 mail:`<h1>E-postanı onayla</h1><p><b id="g-to"></b> adresine bir bağlantı gönderdik. Bağlantıya dokun, sonra buraya dön. Gelmediyse spam klasörüne bak.</p><p id="g-msg" role="alert"></p><button class="p" data-g="check">Onayladım, devam et</button><button class="s" data-g="again">Tekrar gönder</button><button data-g="out">Başka hesapla gir</button>`,
 no:`<h1>Henüz ekli değilsin</h1><p><b id="g-to"></b> adresi kişi listesinde yok. Ekipten birine bu adresi söyle, Menü altındaki Kişiler bölümünden seni eklesin.</p><p id="g-msg" role="alert"></p><button class="p" data-g="check">Tekrar dene</button><button data-g="out">Başka hesapla gir</button>`,
 err:`<h1>Bağlanamadık</h1><p>İnternetini kontrol edip tekrar dene.</p><p id="g-msg" role="alert"></p><button class="p" data-g="check">Tekrar dene</button><button data-g="out">Başka hesapla gir</button>`};
 $('g-in').innerHTML=B[m];if($('g-to'))$('g-to').textContent=u?.email||''}
async function enter(u){const mail=mailOf(u);if(!u.emailVerified)return view('mail',u);
 try{const ref=doc(fs,'members/'+mail);let s=await wait(getDoc(ref)),d=s.data();
  if(!d||d.del){// Yalnızca kurallarda adı geçen yönetici kendini ekleyebilir.
   try{await wait(setDoc(ref,{name:(u.displayName||mail.split('@')[0]).replace(/\./g,''),role:'ekip',by:'',at:new Date().toISOString()}))}catch(e){if(e.code==='permission-denied')return view('no',u);throw e}}
  window.mizan.mail=mail;inside=true;$('gate').hidden=true;open()}catch(e){view(e.code==='permission-denied'?'no':'err',u)}}
const run=async f=>{if(busy)return;busy=true;say('');$('g-in').querySelectorAll('button').forEach(b=>b.disabled=true);try{await f()}catch(e){say(ERR[e.code]||'Olmadı, tekrar dene.')}busy=false;$('g-in').querySelectorAll('button').forEach(b=>b.disabled=false)};
document.addEventListener('submit',e=>{if(e.target.id!=='g-f')return;e.preventDefault();const m=$('g-mail').value.trim().toLowerCase(),p=$('g-pass').value,n=$('g-name')?.value.trim();
 run(async()=>{if(mode==='in'){await signInWithEmailAndPassword(auth,m,p)}else{if(p.length<8)throw{code:'auth/weak-password'};making=true;try{const c=await createUserWithEmailAndPassword(auth,m,p);await updateProfile(c.user,{displayName:n});await sendEmailVerification(c.user).catch(()=>{});view('mail',c.user)}finally{making=false}}})});
document.addEventListener('click',e=>{const t=e.target.closest('[data-g]');if(!t)return;const g=t.dataset.g,u=auth.currentUser,m=$('g-mail')?.value||'';
 if(g==='in'||g==='up'){view(g);$('g-mail').value=m;return}
 run(async()=>{if(g==='reset'){if(!m)return say('Önce e-posta adresini yaz, sonra buraya dokun.');await sendPasswordResetEmail(auth,m.trim());say('Bu adresle hesap varsa şifre yenileme bağlantısı gönderildi.',true)}
  if(g==='again'){await sendEmailVerification(u);say('Tekrar gönderildi.',true)}
  if(g==='check'){await u.reload();if(!auth.currentUser.emailVerified){if(mode==='mail')say('Onay henüz görünmüyor. E-postadaki bağlantıya dokun.');return}await auth.currentUser.getIdToken(true);await enter(auth.currentUser)}
  if(g==='out')await window.mizan.out()})});
let making=false;
const boot=()=>{view('load');onAuthStateChanged(auth,u=>{if(making)return;if(!u){if(inside)location.reload();else view('in')}else if(!inside)enter(u)})};
document.readyState==='loading'?addEventListener('DOMContentLoaded',boot):boot();
