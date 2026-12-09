(()=>{
const key='library-reading-font-size';let size=24;try{size=Math.min(48,Math.max(14,Number(localStorage.getItem(key))||24));}catch{}

window.ccRailTitle=(section,title)=>{
let name=String(section.title||'').split('/').pop();
name=name.replace(/ · [魏蜀吳]書[一二三四五六七八九十百]+ · /,' · ');
if(title&&name.startsWith(title))name=name.slice(title.length).trim();
name=[...new Set(name.split(' · '))].join(' · ');
const volume=String(section.id||'').match(/\/卷(\d+)/);
if(volume&&!/^卷/.test(name))name='卷'+volume[1]+' · '+name;
return name||'序';
};
window.ccReadingScale=size/24;
const style=document.createElement('style');style.textContent='.intro>h1{font-size:var(--cc-reading-size,24px)!important;letter-spacing:.12em!important}.intro>.eyebrow{display:none}.cc-font-controls{display:inline-flex;align-items:center;gap:5px}.cc-font-controls button{min-width:40px}.cc-font-controls output{font:11px system-ui;min-width:34px;text-align:center}.toolbar>div{flex-wrap:wrap}header h1{font-size:var(--cc-reading-size,24px)!important}';document.head.append(style);style.textContent+='\n/* Page furniture follows annotation size plus 3px. */\nbody{font-size:var(--cc-ui-size,16px)!important}\nheader,header *,.intro,.intro *,.toolbar,.toolbar *,.chapter-toolbar,.chapter-toolbar *,.hint,.source,.source *,.search-results,.search-results *,.rail,.rail *,.cc-font-controls,.cc-font-controls *,main>.slider,main>.slider *{font-size:var(--cc-ui-size,16px)!important;line-height:1.45}\n.intro>h1,header h1{font-size:var(--cc-reading-size,24px)!important}\n.rail{width:calc(var(--cc-ui-size,16px)*2 + 8px);justify-content:flex-start;overflow:hidden;padding:14px 3px;min-height:0;box-sizing:border-box}\n.rail #rail-book,.rail #folio,.rail>span:first-child:not(#rail-chapter),.rail>span:last-child:not(#rail-chapter){display:none!important}\n.rail #rail-chapter,.rail>span:nth-child(2){display:block;max-height:100%;writing-mode:vertical-rl;letter-spacing:.08em;white-space:normal}\n.sheet{align-items:flex-start}.toolbar,.toolbar>div,.chapter-toolbar{flex-wrap:wrap}.chapter-toolbar select,.toolbar select{max-width:min(90vw,460px)}\n';

const page=document.getElementById('page'),rail=document.querySelector('.rail');
if(page&&rail){const align=()=>{rail.style.height=page.offsetHeight+'px';};align();new ResizeObserver(align).observe(page);}
const prev=document.getElementById('prev');if(!prev)return;
const group=document.createElement('span');group.className='cc-font-controls';group.setAttribute('aria-label','閱讀字號');const plus=document.createElement('button'),minus=document.createElement('button'),value=document.createElement('output');plus.textContent='A+';minus.textContent='A-';plus.type=minus.type='button';plus.setAttribute('aria-label','放大字號');minus.setAttribute('aria-label','縮小字號');group.append(plus,minus,value);prev.before(group);
function apply(){window.ccReadingScale=size/24;document.documentElement.style.setProperty('--cc-reading-size',size+'px');document.documentElement.style.setProperty('--cc-ui-size',(size*13/24+3)+'px');value.textContent=size+'px';plus.disabled=size>=48;minus.disabled=size<=14;const select=document.getElementById('size');if(select&&document.getElementById('frame')){if(![...select.options].some(o=>Number(o.value)===size)){const option=document.createElement('option');option.value=size;option.textContent=size+'px';select.append(option);}select.value=size;select.dispatchEvent(new Event('change'));select.closest('label').hidden=true;}if(window.ccResizeReading)window.ccResizeReading();try{localStorage.setItem(key,String(size));}catch{}}
plus.onclick=()=>{size=Math.min(48,size+2);apply();};minus.onclick=()=>{size=Math.max(14,size-2);apply();};apply();
})();
