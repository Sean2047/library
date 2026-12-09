'use strict';
const $=id=>document.getElementById(id),params=new URL(location.href).searchParams;
let book=null,chapter=0,settings=null,saveTimer=null,renderEpoch=0;
function stored(id){try{return JSON.parse(localStorage.getItem('reader-'+id)||'{}')}catch{return {}}}
function offset(){return settings.layout==='vertical'?Math.abs($('pages').scrollLeft):$('pages').scrollTop}
function extent(){const p=$('pages');return settings.layout==='vertical'?Math.max(0,p.scrollWidth-p.clientWidth):Math.max(0,p.scrollHeight-p.clientHeight)}
function save(){if(!book||!settings)return;settings.chapter=chapter;settings.positions[settings.layout]=offset();settings.y=offset();try{localStorage.setItem('reader-'+book.id,JSON.stringify(settings))}catch{}}
function setMenu(open){document.body.classList.toggle('menu',open);$('shade').hidden=!open;$('menu').setAttribute('aria-expanded',String(open))}
function appearance(){document.body.classList.toggle('dark',settings.dark);document.body.classList.toggle('horizontal',settings.layout==='horizontal');document.documentElement.style.setProperty('--size',settings.size+'px');$('layout').textContent=settings.layout==='vertical'?'切換橫排':'切換直排';$('theme').textContent=settings.dark?'日間':'夜間';$('hint').textContent=settings.layout==='vertical'?'直排由右向左閱讀，可橫向滑動，或按下方「下一頁」。':'橫排由上向下閱讀，可上下捲動，或按下方「下一頁」。';$('previous-page').textContent=settings.layout==='vertical'?'上一頁 →':'↑ 上一頁';$('next-page').textContent=settings.layout==='vertical'?'← 下一頁':'下一頁 ↓'}
function updateProgress(){if(!book)return;const p=$('pages'),size=settings.layout==='vertical'?p.clientWidth:p.clientHeight;const step=Math.max(1,size*.9),end=extent();const pages=Math.max(1,Math.ceil(end/step)+1);const current=offset()>=end-2?pages:Math.min(pages,Math.floor(offset()/step+.01)+1);$('position').textContent=`本節 ${current} / ${pages} 頁`;$('previous-page').disabled=chapter===0&&offset()<2;$('next-page').disabled=chapter===book.chapters.length-1&&offset()>=extent()-2;}
function catalog(query=''){const nav=$('catalog');nav.replaceChildren();let volume=null,count=0;for(const [i,c]of book.chapters.entries()){const matching=query?c.paragraphs.find(t=>t.includes(query)):null;if(query&&!c.title.includes(query)&&!matching)continue;if(c.volume&&c.volume!==volume){volume=c.volume;const h=document.createElement('div');h.className='volume-heading';h.textContent=volume;nav.append(h)}const b=document.createElement('button');b.textContent=c.title;b.dataset.chapter=String(i);b.classList.toggle('active',i===chapter);b.setAttribute('aria-current',i===chapter?'location':'false');if(matching){const small=document.createElement('small'),at=matching.indexOf(query);small.textContent='…'+matching.slice(Math.max(0,at-12),at+35)+'…';b.append(small)}b.onclick=()=>openChapter(i,0,query);nav.append(b);count++;}if(!count){const p=document.createElement('p');p.textContent='沒有符合的章節或文字';nav.append(p)}$('count').textContent=query?count+' 項結果':book.chapters.length+' 節';}

function variantNode(note) {
  if (note.expanded) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'variant-note variant-open';
    button.textContent = '異文';
    button.title = note.source;
    button.onclick = () => {
      $('variant-heading').textContent = note.source;
      $('variant-passage').replaceChildren(...note.text.split('\n').map(text => {
        const paragraph = document.createElement('p');
        paragraph.textContent = text;
        return paragraph;
      }));
      $('variant-dialog').showModal();
    };
    return button;
  }
  const annotation = document.createElement('span');
  annotation.className = 'variant-note variant-inline';
  annotation.setAttribute('role', 'note');
  annotation.title = note.source;
  const characters = Array.from(note.text);
  const middle = Math.ceil(characters.length / 2);
  for (const line of [characters.slice(0, middle), characters.slice(middle)]) {
    if (!line.length) continue;
    const row = document.createElement('span');
    row.textContent = line.join('');
    annotation.append(row);
  }
  return annotation;
}
function renderVariants(nodes, notes) {
  // Insert from the end to keep offsets relative to the original paragraph.
  for (const note of [...notes].reverse()) {
    const walker = document.createTreeWalker(nodes[note.paragraph], NodeFilter.SHOW_TEXT, {
      acceptNode: node => node.parentElement.closest('.variant-note') ?
        NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT
    });
    let offset = note.offset;
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      if (offset <= node.length) {
        const range = document.createRange();
        range.setStart(node, offset);
        range.collapse(true);
        range.insertNode(variantNode(note));
        break;
      }
      offset -= node.length;
    }
  }
}
function applyVariantVisibility() {
  $('variant-toggle').setAttribute('aria-pressed', String(settings.showVariants !== false));
  $('text').classList.toggle('hide-variants', settings.showVariants === false);
}
function openChapter(index,resume=0,needle=''){if(!book)return;if(!Number.isInteger(index)||index<0||index>=book.chapters.length)return;const epoch=++renderEpoch;const changed=index!==chapter;chapter=index;settings.chapter=chapter;if(changed)settings.positions={vertical:0,horizontal:0};const c=book.chapters[chapter];sources(c);$('chapter-title').textContent=c.title;$('volume').textContent=(c.volume?c.volume+' · ':'')+book.title;$('chapter-count').textContent=(chapter+1)+' / '+book.chapters.length;document.title=c.title+' · '+book.title+' · '+book.author+'書庫';const nodes=c.paragraphs.map(t=>{const p=document.createElement('p');p.textContent=t;return p});let found=null;if(needle){found=nodes.find(p=>p.textContent.includes(needle));if(found){const s=found.textContent,k=s.indexOf(needle),mark=document.createElement('mark');mark.textContent=needle;found.replaceChildren(document.createTextNode(s.slice(0,k)),mark,document.createTextNode(s.slice(k+needle.length)))}}if(c.variants?.length)renderVariants(nodes,c.variants);$('text').replaceChildren(...nodes);$('previous-chapter').disabled=chapter===0;$('next-chapter').disabled=chapter===book.chapters.length-1;const u=new URL(location.href);u.searchParams.set('book',book.id);u.searchParams.set('chapter',String(chapter));u.searchParams.delete('reset');history.replaceState(null,'',u.href);setMenu(false);catalog($('search').value.trim());requestAnimationFrame(()=>requestAnimationFrame(()=>{if(epoch!==renderEpoch)return;$('pages').scrollLeft=settings.layout==='vertical'?-resume:0;$('pages').scrollTop=settings.layout==='horizontal'?resume:0;if(found)found.scrollIntoView({block:'nearest',inline:'center'});updateProgress();save()}));}
function turnPage(direction){if(!book)return;const p=$('pages'),distance=(settings.layout==='vertical'?p.clientWidth:p.clientHeight)*.9;const at=offset(),end=extent();if(direction>0&&at>=end-2&&chapter<book.chapters.length-1){openChapter(chapter+1);return}if(direction<0&&at<2&&chapter>0){openChapter(chapter-1,Number.MAX_SAFE_INTEGER);return}if(settings.layout==='vertical')p.scrollBy({left:-direction*distance,behavior:'smooth'});else p.scrollBy({top:direction*distance,behavior:'smooth'});}
function sources(chapter) {
  const node = $('source-info');
  node.replaceChildren();
  const description = document.createElement('p');
  description.textContent = book.version + ' · ' + book.license + ' 本站保留底本文字，按章節提供閱讀。';
  node.append(description);
  if (book.publicationNote) {
    const note = document.createElement('p');
    note.textContent = book.publicationNote;
    node.append(note);
  }
  const reference = document.createElement('p');
  const links = [
    [book.sourceRevisionUrl || book.sourceUrl, '維基文庫底本'],
    [chapter.revision ? 'https://zh.wikisource.org/w/index.php?oldid=' + encodeURIComponent(chapter.revision) : chapter.sourceUrl, '本章來源與署名'],
    ['https://creativecommons.org/licenses/by-sa/4.0/', 'CC BY-SA 4.0'],
  ];
  for (const [url, label] of links) {
    const a = document.createElement('a');
    a.href = url;
    a.textContent = label;
    a.target = '_blank';
    a.rel = 'noopener';
    if (reference.childNodes.length) reference.append(' · ');
    reference.append(a);
  }
  node.append(reference);
}
async function init() {
  const id = params.get('book');
  if (!id || !/^[a-z0-9-]+$/.test(id)) throw Error('找不到這部書，請返回書架選擇。');
  const response = await fetch('literature-' + id + '.json');
  if (!response.ok) throw Error('找不到這部書，請返回書架選擇。');
  book=await response.json();if(book.id!==id||!Array.isArray(book.chapters)||!book.chapters.length)throw Error('書籍資料無效。');const english=book.language==='en';$('text').lang=english?'en':'zh-Hant';$('layout').hidden=english;const old=stored(id);settings={chapter:0,layout:book.defaultWritingMode||'vertical',positions:{vertical:0,horizontal:0},size:22,dark:false,...old};settings.layout=english?'horizontal':['vertical','horizontal'].includes(settings.layout)?settings.layout:'vertical';settings.positions=settings.positions||{vertical:0,horizontal:0};settings.size=Math.min(48,Math.max(14,Number(settings.size)||22));const explicit=params.has('chapter'),requested=explicit?Number(params.get('chapter')):Number(settings.chapter);chapter=Number.isInteger(requested)&&requested>=0&&requested<book.chapters.length?requested:0;const resume=params.has('reset')||explicit&&requested!==Number(settings.chapter)?0:Number(settings.positions[settings.layout]||settings.y)||0;$('book-title').textContent=book.title;$('edition').textContent=book.author+' 著 · '+book.roundLabel+(english?' · 英文原文':' · 繁體原文');for(const link of document.querySelectorAll('a[data-author-link]')){link.href=book.returnUrl;link.textContent='← 返回書架';}$('variant-toggle').hidden=!book.hasVariants;if(book.hasVariants)applyVariantVisibility();appearance();openChapter(chapter,resume);}
$('variant-toggle').onclick=()=>{
  if(!book?.hasVariants)return;
  settings.showVariants=settings.showVariants===false;
  applyVariantVisibility();
  requestAnimationFrame(()=>{updateProgress();save()});
};
$('menu').onclick=()=>setMenu(!document.body.classList.contains('menu'));$('shade').onclick=()=>setMenu(false);$('previous-page').onclick=()=>turnPage(-1);$('next-page').onclick=()=>turnPage(1);$('previous-chapter').onclick=()=>openChapter(chapter-1);$('next-chapter').onclick=()=>openChapter(chapter+1);
$('layout').onclick=()=>{if(!book)return;save();const next=settings.layout==='vertical'?'horizontal':'vertical';const position=settings.positions[next]||0;settings.layout=next;appearance();openChapter(chapter,position)};
for(const [id,delta]of [['smaller',-2],['larger',2]])$(id).onclick=()=>{if(!book)return;settings.size=Math.min(48,Math.max(14,settings.size+delta));appearance();requestAnimationFrame(()=>{updateProgress();save()})};
$('theme').onclick=()=>{if(!book)return;settings.dark=!settings.dark;appearance();save()};let searchTimer;$('search').oninput=()=>{clearTimeout(searchTimer);searchTimer=setTimeout(()=>{if(book)catalog($('search').value.trim())},220)};
$('pages').addEventListener('scroll',()=>{if(!book)return;updateProgress();clearTimeout(saveTimer);saveTimer=setTimeout(save,180)},{passive:true});window.addEventListener('resize',()=>{if(book)updateProgress()});window.addEventListener('pagehide',save);document.addEventListener('keydown',e=>{if(!book||['INPUT','TEXTAREA','SELECT'].includes(e.target.tagName))return;if(e.key==='Escape')setMenu(false);const next=e.key==='PageDown'||settings.layout==='vertical'&&e.key==='ArrowLeft',prev=e.key==='PageUp'||settings.layout==='vertical'&&e.key==='ArrowRight';if(next||prev){e.preventDefault();turnPage(next?1:-1)}});
init().catch(e=>{$('error').hidden=false;$('error').textContent=e.message;$('chapter-title').textContent='暫時無法開啟';});
