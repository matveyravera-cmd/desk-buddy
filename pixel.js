const $=id=>document.getElementById(id);
let tasks=[],end=0,listening=false;
try{tasks=JSON.parse(localStorage.getItem('tasks'))||[]}catch(e){})
function draw(){
  const ul=$('list');ul.innerHTML='';tasks.forEach((x,i)=>{
    const li=document.createElement('li');li.textContent=x;li.onclick=()=>{tasks.splice(i,1);draw()};ul.append(li)});
  try{localStorage.setItem('tasks',JSON.stringify(tasks))}catch(e){}}
let emoTimer;
function emo(e,ms=4000){clearTimeout(emoTimer);$('eyes').dataset.e=e;emoTimer=setTimeout(()=>{$('eyes').dataset.e=''},ms)}
const words={happy:/ulyb|raduy|molodec/,sad:/grust/,angry:/zliz|zloy/,wow:/udiv/,sleep:/spi|usni/,love:/lyubly|lyubov/};
function hear(t){
  const m=t.match(/пиксел[ьяю]?[\s,.!?]*(.*)/i);
  if(!m)return;
  if(m[1].trim())run(m[1]);else{emo('wow',1500);speak('Да?')}}
function speak(s){$('say').textContent=s;if(window.speechSynthesis){const u=new SpeechSynthesisUtterance(s);u.lang='ru-RU';speechSynthesis.speak(u)}}
function run(text){
  const c=text.toLowerCase().trim();let m;
  if(AI.test(c))return ask(text.trim());
  const search=/^(найди|поищи|загугли)/.test(c);
  if(search)return ask(text);
  for(const k in words)if(words[k].test(c))return emo(k);
  if(c.includes('таймер')){
    if(c.includes('стоп')||c.includes('отмен')){end=0;return speak('Таймер отменён')}
    m=c.match(/(\d+)\s*(сек|мин|час)?/);
    const n=m?+m[1]:1,u=m&&m[2]||'мин';
    end=Date.now()+n*(u==='сек'?1:u==='час'?3600:60)*1000;
    return speak('Таймер запущен: '+n+' '+u);}
  if(m=c.match(/^(?:\u0434обавь|добавить|запиши)\s+(.+)/)){tasks.push(m[1]);emo('happy');draw();return speak('Добавил: '+m[1])}
  if(c.includes('очисти')){tasks=[];draw();return speak('Список пуст')}
  if(c.includes('список')||c.includes('дела'))return speak(tasks.length?tasks.join(', '):'Список пуст')
  if(c.includes('час')||c.includes('время'))return speak('Сейчас '+new Date().toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit'}));
  ask(text);}
setInterval(()=>{
  const d=new Date();
  $('clock').textContent=d.toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit'});
  $('date').textContent=d.toLocaleDateString('ru-RU',{weekday:'long',day:'numeric',month:'long'});
  if(!end){$('timer').textContent='';return}
  const s=Math.ceil((end-d)/1000);
  if(s<=0){end=0;emo('wow',6000);speak('Время вышло')}else $('timer').textContent=Math.floor(s/60)+':'+String(s%60).padStart(2,'0');},250);
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
let rec;
if(SR){
  rec=new SR();rec.lang='ru-RU';rec.continuous=true;
  rec.onresult=e=>{if(!speechSynthesis.speaking)hear(e.results[e.results.length-1][0].transcript)};
  rec.onerror=e=>{if(e.error==='not-allowed'||e.error==='service-not-allowed'){listening=false;$('mic').textContent='Включить голос';$('say').textContent='Нет доступа к микрофону. Разрешите его в настройках браузера.'}};
  rec.onend=()=>{if(listening)setTimeout(()=>{try{rec.start()}catch(e){}},500)};}
$('mic').onclick=()=>{
  if(!rec){$('say').textContent='Этот браузер не распознаёт речь. Откройте в Chrome.';return}
  listening=!listening;$('mic').textContent=listening?'Выключить голос':'Включить голос';
  try{listening?rec.start():rec.stop()}catch(e){}if(listening&&navigator.wakeLock)navigator.wakeLock.request('screen').catch(()=>{});};$('f').onsubmit=e=>{e.preventDefault();if($('t').value)run($('t').value);$('t').value=''};draw();
const tails=Array.from({length:0},(_,i)=>i+1).map(i=>{const g=$('eyes').cloneNode(true);g.removeAttribute('id');g.className='tail';const r=$('eyes').offsetTop;g.style.cssText=`top:${r}px;opacity:1;transition-delay:0ms`;document.body.append(g);return g});
let tx=0,ty=0,x=0,y=0,vx=0,vy=0;const path=[];
const look=(a,b)=>{tx=a;ty=b};function frame(t){vx=(vx+(tx-x)*.09)*.5;vy=(vy+(ty-y)*.09)*.5;x+=vx;y+=vy;path.unshift([x,y]);path.length=Math.min(path.length,30);[$('eyes'),...tails].forEach((e,i)=>{const q=path[i]||path[0];e.style.transform=`translate(${q[0]}vw,${q[1]}vh)`});document.querySelectorAll('#eyes i').forEach(d=>d.style.scale=`1 ${squint}`);tails.forEach((g,i)=>{for(const d of g.children)d.style.scale=`${1-(i+1)/(tails.length+1)}`});requestAnimationFrame(frame);}requestAnimationFrame(frame);
let squint=1;let touched=0;
const blink=()=>document.querySelectorAll('#eyes i').forEach(d=>d.animate([{transform:'scaleY(1)'},{transform:'scaleY(.2)',offset:.5},{transform:'scaleY(1)'}],{duration:260,easing:'ease-in-out'}));
function wander(){if(Date.now()-touched>2000){const spots=[[0,0],[0,0],[-6,3],[6,-2],[-5,-2],[5,3]];look(...spots[Math.random()*spots.length|0]);if(Math.random()<.7)blink()}setTimeout(wander,1500+Math.random()*2000)}wander();
addEventListener('pointermove',e=>{touched=Date.now();look((e.clientX/innerWidth-.5)*40,(e.clientY/innerHeight-.5)*14)});
setInterval(()=>{$('eyes').className=window.speechSynthesis&&speechSynthesis.speaking?'talk':listening?'on':''},150);
$('eyes').onclick=()=>emo('happy',2000);
const AI=/^спроси\s+(?:у\s+)?(gpt|гпт|джипити|чат\s?гпт|chatgpt|claude|клода|клод)[\s,:.]*/i;
const load=n=>{try{return localStorage.getItem(n)||''}catch(e){return ''}};
const keys={key:load('key'),key2:load('key2')};