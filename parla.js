/* Capisce frasi come: "segnami 3 ore e mezza nel cantiere di via Verdi ieri con descrizione: posa piastrelle" */
const Parla=(()=>{
const nz=s=>s.normalize('NFC').toLowerCase().replace(/[^\x00-\x7f]/g,c=>{const b=c.normalize('NFD')[0];return /[’‘`´]/.test(c)?"'":b.length===1&&/[a-z]/.test(b)?b:c});
const NUM={un:1,una:1,due:2,tre:3,quattro:4,cinque:5,sei:6,sette:7,otto:8,nove:9,dieci:10,undici:11,dodici:12};
const N='(\\d+(?:[.,]\\d+)?|un|una|due|tre|quattro|cinque|sei|sette|otto|nove|dieci|undici|dodici)';
const num=x=>NUM[x]??+String(x).replace(',','.');
const MESI=['gennaio','febbraio','marzo','aprile','maggio','giugno','luglio','agosto','settembre','ottobre','novembre','dicembre'];
const GG=['domenica','lunedi','martedi','mercoledi','giovedi','venerdi','sabato'];
const p2=n=>String(n).padStart(2,'0'),iso=d=>d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate());
const piu=(t,n)=>{const d=new Date(t+'T12:00:00');d.setDate(d.getDate()+n);return iso(d)};
const lev=(a,b)=>{let p=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){const q=[i];for(let j=1;j<=b.length;j++)q[j]=Math.min(p[j]+1,q[j-1]+1,p[j-1]+(a[i-1]!==b[j-1]));p=q}return p[b.length]};
const rx=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const PRE="(?:(?:\\b(?:nel|sul|al|per il|del|dal|in)\\s+)?\\bcantiere\\s+(?:(?:di|in|a)\\s+)?(?:via\\s+)?|\\b(?:a|in|su|per|di|da|al|alla)\\s+(?:via\\s+)?)?";
function durata(n){let m,s;
 if(m=n.match(/\bdalle?\s+(?:ore\s+)?(\d{1,2})(?:[:.](\d{2}))?\s+alle?\s+(?:ore\s+)?(\d{1,2})(?:[:.](\d{2}))?/)){s=(m[3]-m[1])*60+(+(m[4]||0)-(m[2]||0));if(s>0&&s<=1440)return{s:s*60,i:m.index,l:m[0].length}}
 if(m=n.match(/\b(mezza giornata|giornata intera|tutta la giornata|tutto il giorno)\b/))return{s:(m[1][0]==='m'?4:8)*3600,i:m.index,l:m[0].length};
 if(m=n.match(/\btre quarti d'ora\b/))return{s:2700,i:m.index,l:m[0].length};
 if(m=n.match(/\b(?:un )?quarto d'ora\b/))return{s:900,i:m.index,l:m[0].length};
 if(m=n.match(new RegExp("(?:\\b|^)"+N+"\\s*'?\\s*(ore|ora|h)(?![a-z])(?:\\s*e\\s+(mezz[ao]|un quarto|tre quarti)(?:'?\\s*ora)?|\\s*(?:e\\s+)?(\\d{1,2})\\s*(?:minuti|min|m)\\b|\\s+e\\s+([1-5][05])\\b|\\s?([0-5]\\d)(?!\\d))?"))){s=num(m[1])*60;if(m[3])s+=m[3][0]==='m'?30:m[3][0]==='u'?15:45;s+=+(m[4]||m[5]||(m[2]==='h'?m[6]:0)||0);let l=m[0].length;if(m[6]&&m[2]!=='h')l-=m[6].length;return{s:Math.round(s)*60,i:m.index,l}}
 if(m=n.match(/\bmezz(?:'|a )?\s?ora\b/))return{s:1800,i:m.index,l:m[0].length};
 if(m=n.match(/\b(\d{1,2}):([0-5]\d)\b/))return{s:m[1]*3600+m[2]*60,i:m.index,l:m[0].length};
 if(m=n.match(new RegExp('\\b'+N+'\\s*(?:minuti|min)\\b')))return{s:Math.round(num(m[1]))*60,i:m.index,l:m[0].length};
 return null}
function data(n,oggi){let m;const o=new Date(oggi+'T12:00:00');
 if(m=n.match(/\b(?:l'\s?altro ieri|altro ieri|altroieri)\b/))return{d:piu(oggi,-2),i:m.index,l:m[0].length};
 if(m=n.match(/\b(?:di )?ieri\b/))return{d:piu(oggi,-1),i:m.index,l:m[0].length};
 if(m=n.match(/\b(?:di )?oggi\b/))return{d:oggi,i:m.index,l:m[0].length};
 const ok=(g,me,a,m)=>{let y=a?(+a<100?2000+ +a:+a):o.getFullYear(),d=new Date(y,me-1,g,12);if(d.getMonth()!==me-1)return null;if(!a&&iso(d)>oggi)d=new Date(y-1,me-1,g,12);return{d:iso(d),i:m.index,l:m[0].length}};
 if(m=n.match(new RegExp('\\b(?:(?:il|del|di)\\s+(?:giorno\\s+)?)?(\\d{1,2})\\s+('+MESI.join('|')+')(?:\\s+(20\\d\\d))?\\b')))return ok(+m[1],MESI.indexOf(m[2])+1,m[3],m);
 if(m=n.match(/\b(?:(?:il|del)\s+)?(\d{1,2})[\/-](\d{1,2})(?:[\/-](\d{4}|\d{2}))?\b/))if(+m[2]>=1&&+m[2]<=12&&+m[1]>=1&&+m[1]<=31)return ok(+m[1],+m[2],m[3],m);
 if(m=n.match(new RegExp("\\b(?:di\\s+)?("+GG.join('|')+")(?:\\s+(?:scorso|scorsa))?(?![a-z'])"))){const k=GG.indexOf(m[1]),q=(o.getDay()-k+7)%7;return{d:piu(oggi,/scors/.test(m[0])&&!q?-7:-q),i:m.index,l:m[0].length}}
 if(m=n.match(/\b(?:il|del)\s+(?:giorno\s+)?(\d{1,2})\b(?!\s*(?:ore|ora|h|minuti|min|euro|€|[.,:]\d))/)){const g=+m[1];if(g>=1&&g<=31){let d=new Date(o.getFullYear(),o.getMonth(),g,12);if(iso(d)>oggi||d.getDate()!==g)d=new Date(o.getFullYear(),o.getMonth()-1,g,12);if(d.getDate()===g)return{d:iso(d),i:m.index,l:m[0].length}}}
 return null}
function cantiere(n,S){const f=[];for(const s of S){const full=nz(s.name).trim(),base=full.replace(/\s*\d+\s*[a-z]?$/,'')||full;if(!base)continue;
  let m=n.match(new RegExp(PRE+'\\b'+rx(full)+'(?![a-z0-9])'));if(m){f.push({s,i:m.index,l:m[0].length,w:3,c:/cantiere/.test(m[0]),b:base});continue}
  m=n.match(new RegExp(PRE+'\\b'+rx(base)+'(?![a-z])'));if(m){f.push({s,i:m.index,l:m[0].length,w:2,c:/cantiere/.test(m[0]),b:base});continue}
  if(base.length>=5&&!base.includes(' '))for(const w of n.matchAll(/[a-z]{4,}/g))if(Math.abs(w[0].length-base.length)<=1&&lev(w[0],base)===1){const r=n.match(new RegExp(PRE+'\\b'+w[0]+'\\b(?:\\s+'+(full.match(/\d+/)||['~'])[0]+'\\b)?'));f.push({s,i:r.index,l:r[0].length,w:1,c:/cantiere/.test(r[0]),b:base});break}}
 if(!f.length)return null;f.sort((a,b)=>b.c-a.c||(b.w>1)-(a.w>1)||a.i-b.i||b.w-a.w);const t=f[0],amb=f.filter(x=>x.b===t.b);return amb.length>1&&amb.filter(x=>x.w===3).length!==1?{amb:amb.map(x=>x.s),i:t.i,l:t.l}:{...(amb.find(x=>x.w===3)||t)}}
const INIZIO=/^(?:[\s,.;:\-–]+|(?:per favore|puoi|segna(?:mi|re|ti|melo|to|te)?|aggiungi(?:mi)?|metti(?:mi)?|registra(?:mi|re)?|inserisci(?:mi)?|scrivi(?:mi)?|ho\s+(?:fatto|lavorato|speso|pagato)|speso|pagato|spes[ae]|ore|nel|sul|al|in|a|di|da|del|per|cantiere|con|e|il|una?)(?=[\s,.;:]|$))/i;
function una(t,S,oggi){t=t.normalize('NFC').trim();const n=nz(t);let head=n,desc='',m=n.match(/(?:\bcon\s+)?(?:\b(?:la|una)\s+)?\b(?:descrizione|causale|nota|note)\b\s*[:,\-]?\s*/);
 if(m){head=n.slice(0,m.index);desc=t.slice(m.index+m[0].length)}else if((m=n.match(/:\s+(?=\D)/))&&(durata(n.slice(0,m.index))||cantiere(n.slice(0,m.index),S))){head=n.slice(0,m.index);desc=t.slice(m.index+m[0].length)}
 let orig=t.slice(0,head.length);const via=x=>{const z=' '.repeat(x.l);head=head.slice(0,x.i)+z+head.slice(x.i+x.l);orig=orig.slice(0,x.i)+z+orig.slice(x.i+x.l)};
 const r={siteId:null,seconds:null,amountCents:null,date:oggi,description:''};
 const s=cantiere(head,S);if(s){if(s.amb)r.scelte=s.amb;else r.siteId=s.s.id;via(s)}
 const e=head.match(/(?:\b(?:di|da)\s+)?(?:€\s*(\d[\d.]*(?:,\d{1,2})?)|(\d[\d.]*(?:,\d{1,2})?)\s*(?:€|euro\b))/);if(e){let v=e[1]||e[2];v=/^\d+\.\d{1,2}$/.test(v)?+v:+v.replace(/\./g,'').replace(',','.');r.amountCents=Math.round(v*100);via({i:e.index,l:e[0].length})}
 const g=data(head,oggi);if(g){r.date=g.d;r.dataDetta=true;via(g)}
 const d=durata(head);if(d&&d.s>0&&d.s<=86400){r.seconds=d.s;via(d)}
 r.type=r.amountCents&&!r.seconds||/\b(spesa|speso|scontrino)\b/.test(head)&&!r.seconds?'expense':'time';if(r.type==='time')r.amountCents=null;
 if(!desc){let x=orig.replace(/\s+/g,' ').trim(),y;do{y=x;x=x.replace(INIZIO,'').trim()}while(x!==y);desc=x.replace(/[\s,;:\-]+(?:a|in|di|nel|per|con|e|il)?$/i,'')}
 desc=desc.trim().replace(/^["“«]|["”»]$/g,'');r.description=desc?desc[0].toUpperCase()+desc.slice(1):'';return r}
function leggi(t,S,oggi){const righe=t.split(/\n+/).map(x=>x.trim()).filter(Boolean),bl=[];for(const r of righe){const n=nz(r);if(!bl.length||(durata(n)||/€|euro/.test(n))&&cantiere(n,S))bl.push(r);else bl[bl.length-1]+='\n'+r}return bl.map(b=>una(b,S,oggi))}
return{leggi,durata:t=>durata(nz(t))?.s||null,cantiere:(t,S)=>cantiere(nz(t),S),nz,MESI,data:(t,o)=>data(nz(t),o)?.d}})();
if(typeof module!=='undefined')module.exports=Parla;
