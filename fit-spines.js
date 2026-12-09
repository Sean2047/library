(()=>{
let scheduled=false;
function fitText(el,max,min=6){if(!el||!el.clientWidth||!el.clientHeight)return;let lo=min,hi=max;for(let i=0;i<9;i++){const size=(lo+hi)/2;el.style.fontSize=size+'px';if(el.scrollWidth<=el.clientWidth+1&&el.scrollHeight<=el.clientHeight+1)lo=size;else hi=size;}let final=Math.max(4,Math.floor((lo-.15)*100)/100);el.style.fontSize=final+'px';while(final>4&&(el.scrollWidth>el.clientWidth+1||el.scrollHeight>el.clientHeight+1)){final=Math.max(4,final-.2);el.style.fontSize=final.toFixed(2)+'px';}}

function fitCharacterGrid(el,max,bottom=false){
if(!el)return;const text=el.textContent;
if(el.dataset.gridText!==text){el.dataset.gridText=text;const chars=Array.from(text);el.replaceChildren(...chars.map(ch=>{const span=document.createElement('span');span.className='spine-character';span.textContent=ch;return span;}));}
el.classList.add('character-grid');el.style.writingMode='horizontal-tb';el.style.direction='rtl';el.style.justifyContent=bottom?'end':'start';el.style.alignContent=bottom?'end':'start';
let size=Math.max(4,Math.floor(max)),rows=1,cols=1;
for(;size>=4;size-=2){rows=Math.max(1,Math.floor(el.clientHeight/Math.ceil(size*1.18)));cols=Math.max(1,Math.floor(el.clientWidth/size));if(rows*cols>=el.children.length)break;}
size=Math.max(4,size);rows=Math.max(1,Math.floor(el.clientHeight/Math.ceil(size*1.18)));cols=Math.max(1,Math.ceil(el.children.length/rows));
el.style.fontSize=size+'px';el.style.gridTemplateRows='repeat('+rows+','+Math.ceil(size*1.18)+'px)';el.style.gridTemplateColumns='repeat('+cols+','+size+'px)';
for(const [i,span]of [...el.children].entries()){span.style.gridColumn=Math.floor(i/rows)+1;span.style.gridRow=(bottom?rows-Math.min(rows,el.children.length-Math.floor(i/rows)*rows):0)+i%rows+1;}
}

function layout(){scheduled=false;if(!document.body.classList.contains('library-mode'))return;const height=Math.max(105,Math.min((Math.max(innerHeight,768)-190)/3,Math.max(innerWidth,1024)*.32,320));document.body.style.setProperty('--book-h',height+'px');document.body.style.setProperty('--book-w',(height*70/312)+'px');document.body.style.setProperty('--directory-h',(height/2)+'px');
for(const spine of document.querySelectorAll('.book-spine')){
const w=spine.clientWidth,h=spine.clientHeight,pad=Math.max(4,w*.13),inner=w-pad*2,aw=inner/3,tw=inner*2/3;
const seal=Math.max(13,w*.5),top=11,bottom=h-seal-18,space=bottom-top;
const title=spine.querySelector('strong'),author=spine.querySelector('.spine-author'),stamp=spine.querySelector('.spine-seal');
if(stamp){stamp.style.width=seal+'px';stamp.style.height=seal+'px';stamp.style.fontSize=seal*.79+'px';}
const latin=spine.classList.contains('english-spine');
if(title){title.style.right='auto';title.style.bottom='auto';title.style.top=top+'px';
if(latin){title.style.left=(pad+inner)+'px';title.style.width=(space*.86)+'px';title.style.height=tw+'px';fitText(title,Math.min(13,h*.058,tw*.46),5);}
else{title.style.left=(pad+aw)+'px';title.style.width=tw+'px';title.style.height=(space*.86)+'px';fitCharacterGrid(title,Math.min(14,h*.066,tw*.72));}}
if(author){author.style.right='auto';author.style.bottom='auto';
if(latin){author.style.left=(pad+aw)+'px';author.style.top=(bottom-space*.68)+'px';author.style.width=(space*.68)+'px';author.style.height=aw+'px';fitText(author,Math.min(9,h*.042,aw*.8),4);}
else{author.style.left=pad+'px';author.style.top=(bottom-space*.68)+'px';author.style.width=aw+'px';author.style.height=(space*.68)+'px';fitCharacterGrid(author,Math.min(9,h*.043,aw*.86),true);}}
}
for(const spine of document.querySelectorAll('.directory-spine')){const title=spine.querySelector('strong');if(title){title.style.height=Math.max(20,spine.clientHeight-24)+'px';title.style.width=Math.max(16,spine.clientWidth-16)+'px';fitCharacterGrid(title,Math.min(20,height*.08));}}
}
function queue(){if(!scheduled){scheduled=true;requestAnimationFrame(layout);}}
const grid=document.getElementById('library-books'),directories=document.getElementById('directory-overview');if(grid){new MutationObserver(queue).observe(grid,{childList:true});new ResizeObserver(queue).observe(grid);}new MutationObserver(queue).observe(document.getElementById('library'),{childList:true,subtree:true});window.addEventListener('resize',queue);window.addEventListener('hashchange',queue);document.fonts.ready.then(queue);queue();
})();
