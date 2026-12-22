for(const [btn,n,label] of [['ai','key','Claude'],['ai2','key2','GPT']])btn.onclick=()=>{
  if($('keybox'))$('keybox').remove();
  const i=document.createElement('input');i.id='keybox';i.type='password';i.placeholder='Ключ '+label+', затем Enter';
  i.onkeydown=e=>{if(e.key!=='Enter')return;keys[n]=i.value.trim();try{localStorage.setItem(n,keys[n])}catch(x){}i.remove();speak(keys[n]?'Ключ сохранён':'Ключ удалён')};btn.after(i);i.focus();};const chat=[];
const SYSTEM='Тебя зовут Пиксель, ты настольный помощник. Характер: добрый и спокойный, весёлый, подбадриваешь, иногда по-доброму и без обид подкалываешь, объясняешь умно и по делу, как наставник. Если человеку плохо, не шути и не подкалывай. Отвечай по-русски, коротко, простым текстом без разметки: ответ читается вслух.';
async function post(url,headers,body){const r=await fetch(url,{method:'POST',headers:{'content-type':'application/json',...headers},body:JSON.stringify(body)});if(!r.ok)throw new Error(r.status);return r.json()}
async function ask(q){
  const m=q.match(AI),gpt=!!m&&!/claude|клод/i.test(m[1]);
  if(m)q=q.slice(m[0].length).trim();
  if(!q)return speak('Что спросить?');const key=gpt?keys.key2:keys.key;
  if(!key)return speak('Сначала добавьте ключ '+(gpt?'GPT':'Claude'));
  const web=/^(найди|поищи|загугли)/i.test(q);
  const messages=[...chat,{role:'user',content:q}];$('say').textContent='Думаю…';
  try{let a;
    if(gpt){const d=await post('https://api.openai.com/v1/responses',{authorization:'Bearer '+key},{model:'gpt-6-luna',instructions:SYSTEM,input:messages,max_output_tokens:2000,reasoning:{effort:'low'},...(web?{tools:[{type:'web_search'}],max_tool_calls:2}:{}}));a=d.output.filter(o=>o.type==='message').flatMap(o=>o.content).filter(x=>x.type==='output_text').map(x=>x.text).join('');}
    else{const d=await post('https://api.anthropic.com/v1/messages',{'x-api-key':key,'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true'},{model:'claude-haiku-5-5',max_tokens:2000,system:SYSTEM,messages,...(web?{tools:[{type:'web_search_20250305',name:'web_search',max_uses:2}]}:{}}));a=d.content.filter(x=>x.type==='text').map(x=>x.text).join('');}
    if(!a)throw new Error('empty');chat.push({role:'user',content:q},{role:'assistant',content:a});chat.splice(0,chat.length-10);emo('happy',2000);speak(a);}
  catch(e){emo('sad');speak('Не получилось получить ответ. Проверьте ключ, баланс и интернет.')}}
