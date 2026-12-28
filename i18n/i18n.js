// Language switcher. English is the source text of the pages; each i18n/<code>.js holds one translation,
// as a list in the order of KEYS (i18n/keys.js). In a translation, <1>text</1> stands for the first
// element of the English sentence (link, code, bold…), and <1/> keeps that element unchanged.
(function(){
const LANGS=[['en','English'],['es','Español'],['fr','Français'],['pt-br','Português (Brazil)'],['pt-pt','Português (Portugal)'],['tr','Türkçe'],['de','Deutsch'],['it','Italiano'],['nl','Nederlands'],['pl','Polski'],['cs','Čeština'],['no','Norsk'],['da','Dansk'],['sv','Svenska'],['ru','Русский'],['fil','Filipino'],['ja','日本語'],['ko','한국어'],['zh-cn','简体中文'],['zh-tw','繁體中文'],['vi','Tiếng Việt'],['hi','हिन्दी'],['ar','اَلْعَرَبِيَّةُ']];
const SEL='h1,.band p,.crumb,article h2 a,article h3,article h4,article p:not(.crumb),article li:not(.timeline li),.limits span,.timeline span,.group p,.group a,.support p,.support a,.menu a,#empty h2,#empty p,.servers>p,footer a';
const has=c=>LANGS.some(l=>l[0]===c);
function encode(el){let n=0;return [...el.childNodes].map(c=>{if(c.nodeType===3)return c.data;n++;return c.textContent?`<${n}>${c.textContent}</${n}>`:`<${n}/>`}).join('').replace(/\s+/g,' ').trim()}
const items=[...document.querySelectorAll(SEL)].map(el=>({el,key:encode(el),kids:[...el.children].map(c=>c.cloneNode(true)),nodes:[...el.childNodes].map(c=>c.cloneNode(true))}));
const input=document.getElementById('q'),times=[...document.querySelectorAll('.timeline time')].map(el=>({el,en:el.textContent}));
const official=[...document.querySelectorAll('a[href="https://disboard.org/"],a[href="https://disboard.org/site/guidelines"]')].map(el=>({el,path:el.getAttribute('href').slice(21)}));
window.I18N={};window.I18N_ITEMS=items;

function fill(it,text){
  const out=[],re=/<(\d+)\/>|<(\d+)>([\s\S]*?)<\/\2>/g;let last=0,m;
  while((m=re.exec(text))){
    out.push(text.slice(last,m.index));
    const kid=it.kids[(m[1]||m[2])-1];
    if(kid){const k=kid.cloneNode(true);if(m[3]!==undefined)k.textContent=m[3];out.push(k)}
    last=re.lastIndex;
  }
  out.push(text.slice(last));
  it.el.replaceChildren(...out);
}
const load=src=>new Promise((ok,ko)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=ko;document.head.append(s)});

let wanted;
async function apply(code){
  wanted=code;
  if(code!=='en'&&!I18N[code]){
    try{if(!window.I18N_KEYS)await load('i18n/keys.js');await load(`i18n/${code}.js`)}catch{return}
  }
  if(wanted!==code)return;
  const t=I18N[code];
  items.forEach(it=>{const i=t?I18N_KEYS.indexOf(it.key):-1;
    if(i>-1&&t.s[i])fill(it,t.s[i]);else it.el.replaceChildren(...it.nodes.map(n=>n.cloneNode(true)))});
  // languages with their own support server send readers there instead of the global channels
  if(t&&t.server)items.forEach(it=>it.el.querySelectorAll('a.channel').forEach(c=>{c.href=t.server;c.className=''}));
  if(input){input.placeholder=t?t.search:'Search the docs';input.setAttribute('aria-label',input.placeholder)}
  times.forEach(x=>{const [h,m]=x.en.split(/[: ]/);x.el.textContent=t?`${+h%12+12}:${m}`:x.en});
  official.forEach(x=>x.el.href=`https://disboard.org/${code}${x.path?'/'+x.path:''}`);
  document.documentElement.lang=code;document.documentElement.dir=code==='ar'?'rtl':'ltr';
  badge.textContent=code.split('-')[0].toUpperCase();
  list.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.lang===code));
  if(input&&input.value)input.dispatchEvent(new Event('input'));
}

const box=document.querySelector('.lang-switch'),toggle=box.querySelector('.lang-toggle'),list=box.querySelector('.lang-list'),badge=box.querySelector('b');
LANGS.forEach(([code,name])=>{const b=document.createElement('button');b.type='button';b.lang=code;b.textContent=name;
  b.onclick=()=>{try{localStorage.setItem('lang',code)}catch{}
    const u=new URL(location);u.searchParams.set('lang',code);history.replaceState(null,'',u);open(false);toggle.focus();apply(code)};
  list.append(b)});
function open(v){list.hidden=!v;toggle.setAttribute('aria-expanded',v)}
toggle.onclick=()=>open(list.hidden);
document.addEventListener('click',e=>{if(!box.contains(e.target))open(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!list.hidden){open(false);toggle.focus()}});

function preferred(){
  const q=new URLSearchParams(location.search).get('lang');if(has(q))return q;
  try{const s=localStorage.getItem('lang');if(has(s))return s}catch{}
  for(const n of navigator.languages||[]){
    const l=n.toLowerCase();
    if(l.startsWith('zh'))return /tw|hk|mo|hant/.test(l)?'zh-tw':'zh-cn';
    if(l.startsWith('pt'))return l==='pt-br'?'pt-br':'pt-pt';
    const b=l.split('-')[0],c=b==='nb'||b==='nn'?'no':b==='tl'?'fil':b;
    if(has(c))return c;
  }
  return 'en';
}
apply(preferred());
})();
