(async function orbit(){
 const ctx=()=>SillyTavern.getContext();
 if(document.getElementById('orbit-phone'))return;
 const host=document.createElement('div');
 host.id='orbit-phone';
 host.style.cssText='display:block!important;position:fixed!important;right:10px!important;bottom:18%!important;z-index:2147483000!important;pointer-events:auto!important';
 document.body.append(host);
 const root=host.attachShadow({mode:'open'});
 const $=q=>root.querySelector(q),key='orbitPhoneV1';
 const settings=()=>ctx().extensionSettings[key]??={profile:'',depth:4};
 const data=()=>ctx().chatMetadata[key]??={};
 const chatId=c=>c.chatId??c.getCurrentChatId?.()??c.characters?.[c.characterId]?.chat;
 const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const btn=(action,label,cls='')=>`<button type="button" data-a="${esc(action)}" class="${cls}">${esc(label)}</button>`;
 const opt=(v,n,s)=>`<option value="${esc(v)}" ${String(s)===String(v)?'selected':''}>${esc(n)}</option>`;
 const clock=()=>new Date().toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'});
 let page='',epoch=0,service,secret='',bound='',server=-1,channel=0,friend=-1;
 let busy=false,notice='',timer,remaining=0,controller,serial=0;
 const drafts=new Map();
 const profiles=()=>{try{return service?.getSupportedProfiles?.()??ctx().extensionSettings.connectionManager?.profiles??[]}catch{return []}};
 root.innerHTML=`<style>
 :host{all:initial;font:15px/1.4 system-ui,sans-serif;color:#fff}
 *{box-sizing:border-box;min-width:0}
 [hidden]{display:none!important}
 button,input,select{font:inherit;color:inherit;border:0;border-radius:13px;padding:11px;background:#ffffff12}
 button{cursor:pointer;font-weight:580;overflow-wrap:anywhere;touch-action:manipulation}
 button:active{filter:brightness(.78)}
 button:disabled{opacity:.5}
 #open{background:#acffd3;color:#092624;box-shadow:0 4px 24px #0006;font-size:22px;padding:8px 13px}
 dialog{position:fixed;inset:0;margin:auto;padding:0;width:min(395px,94vw);height:min(725px,90vh);height:min(725px,90dvh);max-height:96dvh;max-width:98vw;border:1px solid #fff3;border-radius:30px;background:#171920;color:#fafaff;box-shadow:0 20px 70px #0008;overflow:hidden;color-scheme:dark}
 dialog[open],.col{display:flex;flex-direction:column}
 dialog::backdrop{background:#04061168}
 header,.row,.bar,form{display:flex;align-items:center;gap:7px}
 header{background:linear-gradient(115deg,#808dff33,#ffffff08);padding:7px 11px;flex:none}
 header button{padding:7px 12px;font-size:17px}
 header span,.grow,input,select{flex:1}
 header span{font-size:13px;font-weight:600;padding-left:6px}
 header:before{content:'';position:absolute;width:46px;height:4px;top:12px;left:44%;border-radius:8px;background:#888c}
 main,.scroll{flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;padding:12px}
 footer{padding:5px 12px 10px;text-align:center}
 footer:after{content:'';display:block;width:115px;height:4px;border-radius:10px;background:currentColor;margin:9px auto 0;opacity:.72}
 .home{background:radial-gradient(ellipse 120% 66% at 18% 99%,#103540 48%,#76d6d5 49%,#6dadbc 50%,transparent 51%),radial-gradient(ellipse at 90% 82%,#ffc299,#8d769c 28%,#315464 53%,#09222e 85%)}
 .home main{display:flex;flex-direction:column}
 .date{text-align:center;margin:7% 0 22px}
 .date b{display:block;font-size:53px;font-weight:300;letter-spacing:-3px}
 .grid{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}
 .tile{padding:4px 0;background:none;font-weight:500;font-size:12px;text-shadow:0 1px 3px #0005}
 .tile b,.avatar{display:grid;place-items:center;color:white;background:linear-gradient(150deg,var(--a),var(--b));box-shadow:inset 0 1px 2px #fff5;width:min(15vw,62px);aspect-ratio:1;border-radius:28%;margin:0 auto 6px;font-size:30px;font-weight:650;text-shadow:none}
 .tile svg{width:56%;height:auto}
 .dock{grid-template-columns:repeat(3,1fr);margin-top:auto;background:#ffffff30;border-radius:24px;padding:7px 5px;backdrop-filter:blur(16px)}
 .light{color:#17191e;background:#f0f1f7;color-scheme:light}
 .light button,.light input,.light select,.card{background:white;color:#1378db}
 .light input,.light select{display:block;width:100%;margin:5px 0 12px;color:#16191e;padding:14px}
 .light label{font-size:13px;color:#565b69}
 .light .primary{background:#087df5;color:white}
 .primary{background:#5865f2;color:white}
 .wide{width:100%;margin:5px 0}
 .bar>*{flex:1}
 small,.hint{display:block;opacity:.72;font-size:12px;line-height:1.5}
 h2{margin:6px 0 13px;font-size:23px;letter-spacing:-.6px;overflow-wrap:anywhere}
 .discord main{display:flex;padding:0;background:#1c1d22}
 aside{background:#101114;padding:10px 6px;overflow:auto;width:58px;flex:none}
 aside button{width:44px;min-height:44px;padding:4px;margin-bottom:8px;border-radius:16px}
 .plus{color:#5cecac;font-size:24px}
 .col{flex:1;min-height:0}
 .pad{padding:10px}
 .avatar{--a:#8a91fc;--b:#4854ce;width:35px;height:35px;flex:none;border-radius:50%;font-size:15px;margin:0}
 .person{display:flex;align-items:center;text-align:left;gap:10px;background:#ffffff08;width:100%;margin:6px 0}
 .person span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
 .row input,form input{width:0;font-size:16px}
 select{max-width:100%;background:#30313b}
 .post{white-space:pre-wrap;overflow-wrap:anywhere;margin:10px 0;padding:12px;border-radius:17px;background:#292c37}
 .mine{background:#376bdb;margin-left:13%}
 .line{display:flex;gap:8px;margin:14px 0;align-items:flex-start;overflow-wrap:anywhere;white-space:pre-wrap}
 .line strong{color:#bbc1ff}
 .line small{display:inline;font-size:10px}
 #status{font-size:12px;max-height:75px;overflow:auto;overflow-wrap:anywhere}
 .music main{padding-top:4px}
 .music{background:linear-gradient(#542948,#18151c 57%)}
 .cover{margin:10px auto;width:min(38vw,165px);aspect-ratio:1;border-radius:20px;background:repeating-radial-gradient(#201527 0 4px,#362335 5px 6px);display:grid;place-items:center;box-shadow:0 12px 35px #0006}
 .cover b{padding:14px 23px;border-radius:50%;background:#ff839b;color:#4c1531;font-size:28px}
 audio{width:100%;height:42px}
 .music .primary{background:#ff8fa9;color:#30101f}
 </style><button id="open" aria-label="Open Orbit Phone">📱</button><dialog aria-label="Orbit Phone"><header><span></span>${btn('home','⌂')}${btn('close','×')}</header><main></main><div id="player" hidden></div><footer><div id="status" role="status"></div></footer></dialog>`;
 const d=$('dialog'),main=$('main');
 d.addEventListener('keydown',e=>e.stopPropagation());
 const paths={
 Discord:'M5 6Q12 3 19 6L22 17L17 20L15 17H9L7 20L2 17Z M8 12v1 M16 12v1',
 Music:'M8 17V6L20 3V15 M8 17a3 3 0 1 1-3-3h3 M20 15a3 3 0 1 1-3-3h3',
 Pulse:'M2 12H7L10 5L14 19L17 12H22',
 Messages:'M4 17Q-2 5 12 4Q22 4 22 12Q22 21 9 20L4 22Z',
 Search:'M18 10a8 8 0 1 0-16 0a8 8 0 1 0 16 0M16 16L22 22',
 Settings:'M12 2V5M12 19V22M2 12H5M19 12H22M5 5L7 7M17 17L19 19M5 19L7 17M17 7L19 5M19 12a7 7 0 1 0-14 0a7 7 0 1 0 14 0M14 12a2 2 0 1 0-4 0a2 2 0 1 0 4 0'};
 function tile(name,a,b,action=name){
  return `<button class="tile" data-a="${action}"><b style="--a:#${a};--b:#${b}"><svg viewBox="0 0 24 24" stroke="white" stroke-width="2.1" stroke-linejoin="round" stroke-linecap="round" fill="none"><path d="${paths[name]}"/></svg></b>${action==='dm:0'?'DM':name}</button>`;
 }
 function status(msg=''){notice=msg;$('#status').textContent=msg}
 function stop(){clearTimeout(timer);remaining=0}
 function go(next){stop();serial++;page=next;notice='';render()}
 function home(){
  return `<div class="date">${new Date().toLocaleDateString([],{weekday:'long',day:'numeric',month:'long'})}<b>${clock()}</b></div>
  <div class="grid">${tile('Discord','8494ff','4951e1')+tile('Music','ff8297','e42154')+tile('Pulse','ffcadf','c16e97')+tile('Search','6bdfff','006deb')}</div>
  <div class="grid dock">${tile('Messages','7bf984','0caf43')+tile('Discord','8591ff','4e54eb','dm:0')+tile('Settings','c6cfda','596370')}</div>`;
 }
 function config(){
  const s=settings(),mode=s.mode||(s.profile?'profile':'active');
  return `<h2>Text model</h2><label>Phone connection<select id="mode">${opt('active','Active SillyTavern model',mode)+opt('custom','Custom · OpenAI compatible',mode)+opt('profile','Connection Manager',mode)}</select></label>
  <div id="custom" ${mode==='custom'?'':'hidden'}>
  <label>API base URL<input id="url" type="url" placeholder="https://your-provider.example/v1" value="${esc(s.base)}"></label>
  <label>Model ID<input id="model" autocapitalize="off" spellcheck="false" placeholder="Type a model or tap Models" value="${esc(s.model)}"></label>
  <select id="list" hidden></select>
  <label>API key · kept until reload<input id="secret" type="password" autocomplete="new-password" placeholder="Optional for local providers"></label>
  <div class="bar">${btn('models','Models')+btn('test','Test')+btn('save','Save','primary')}</div>
  <p class="hint">Test sends only a short ping. Use a trusted endpoint that accepts browser requests. Re-enter your key after reloading or changing the URL.</p></div>
  <div id="profiles" ${mode==='profile'?'':'hidden'}><select id="profile">${opt('','Choose a profile',s.profile)+profiles().map(p=>opt(p.id,p.name,s.profile)).join('')}</select></div>
  <label>Recent roleplay messages<select id="depth">${[0,2,4,8,12].map(n=>opt(n,n,s.depth)).join('')}</select></label>
  <small>Generation also shares names, a character description excerpt and recent messages in this thread. Phone requests run one at a time. The main chat is independent.</small>
  ${btn('save','Save settings','wide primary')}`;
 }
 function endpoint(url){
  let u;try{u=new URL(url.trim())}catch{throw Error('Enter a complete API URL including https://')}
  if(u.username||u.password||u.search||u.hash||!/^https?:$/.test(u.protocol))throw Error('Use a plain API base URL without credentials or query parameters.');
  if(u.protocol!=='https:'&&!['localhost','127.0.0.1','[::1]'].includes(u.hostname))throw Error('Use HTTPS or a local endpoint on this device.');
  return u.href.replace(/\/+$/,'').replace(/\/(chat\/completions|models)$/,'');
 }
 function fields(needsModel=true){
  const base=endpoint($('#url').value),model=$('#model').value.trim();
  if(needsModel&&!model)throw Error('Enter a model ID first.');
  return {base,model,token:$('#secret').value.trim()};
 }
 async function request({base,model,token},messages,limit){
  const abort=new AbortController();controller=abort;
  const timeout=setTimeout(()=>abort.abort(),90000);
  try{
   const headers={Accept:'application/json'};
   if(token)headers.Authorization='Bearer '+token;
   const opts={headers,signal:abort.signal,credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',cache:'no-store'};
   if(messages){
    headers['Content-Type']='application/json';opts.method='POST';
    opts.body=JSON.stringify({model,messages,stream:false,max_tokens:limit});
   }
   const r=await fetch(base+(messages?'/chat/completions':'/models'),opts);
   if(!r.ok)throw Error('HTTP '+r.status+' · '+({401:'Check your key.',403:'Access denied.',404:'Check the base URL and model ID.',429:'Rate limit or quota reached.'}[r.status]||'Check provider settings.'));
   const json=await r.json();
   if(!messages){
    const ids=(json.data||[]).map(m=>m.id).filter(x=>typeof x==='string'&&x.length);
    if(!ids.length)throw Error('No models returned. Enter an ID manually.');
    return ids.sort();
   }
   const text=json.choices?.[0]?.message?.content;
   if(typeof text!=='string'||!text.trim())throw Error('Empty reply. Check model support for Chat Completions.');
   return text.trim();
  }catch(e){
   if(e.name==='AbortError')throw Error('Request stopped or timed out.');
   if(e instanceof TypeError)throw Error('Connection failed. Check URL, browser CORS and HTTPS. Try a SillyTavern profile instead.');
   if(e instanceof SyntaxError)throw Error('Expected JSON. Check your API base URL.');
   throw e;
  }finally{clearTimeout(timeout);if(controller===abort)controller=null}
 }
 async function configure(action){
  const mode=$('#mode').value,s=settings(),view=serial;
  if(action==='save'){
   const profile=$('#profile').value;
   if(mode==='profile'&&!profile)throw Error('Select a saved connection.');
   if(mode==='custom'){
    const f=fields();secret=f.token;s.keyRequired=!!secret;bound=f.base;s.base=f.base;s.model=f.model;
   }else{secret='';bound='';$('#secret').value=''}
   Object.assign(s,{mode,profile:mode==='profile'?profile:'',depth:Number($('#depth').value)});
   ctx().saveSettingsDebounced();status('Saved · '+(mode==='custom'?s.model:mode));return;
  }
  const f=fields(action==='test');
  const reply=await request(f,action==='test'?[{role:'user',content:'Reply with OK.'}]:null,128);
  if(view!==serial||$('#url').value.trim()==='')return;
  if(action==='test')status('Connected · '+f.model);
  else{
   const list=$('#list');list.hidden=false;
   list.innerHTML=opt('','Choose model','')+reply.map(m=>opt(m,m,'')).join('');
   list.onchange=()=>{if(list.value)$('#model').value=list.value};
   status(reply.length+' models found');
  }
 }
 async function generate(systemPrompt,details){
  const c=ctx(),s=settings(),prompt=JSON.stringify(details);
  const messages=[{role:'system',content:systemPrompt},{role:'user',content:prompt}];
  if(s.mode==='custom'){
   if(s.keyRequired&&(!secret||bound!==s.base))throw Error('Re-enter your key in Settings and save.');
   return request({base:endpoint(s.base),model:s.model,token:bound===s.base?secret:''},messages,1200);
  }
  let r;
  if(s.profile){
   if(!service||!profiles().some(p=>p.id===s.profile))throw Error('Choose another profile in Settings.');
   r=await service.sendRequest(s.profile,messages,1200);
  }else r=await c.generateRaw({prompt,systemPrompt});
  const t=typeof r==='string'?r:r?.content;
  if(!t?.trim())throw Error('No reply. Check your SillyTavern connection.');
  return t.trim();
 }
 function decode(t){
  try{return JSON.parse(t.replace(/^\s*```(?:json)?/i,'').replace(/```\s*$/,''))}
  catch{throw Error('The model returned invalid JSON. Retry or use a different model.')}
 }
 const clean=(x,n=50)=>typeof x==='string'?x.trim().slice(0,n):'';
 function names(a,n){return Array.isArray(a)?[...new Set(a.map(x=>clean(x,32)).filter(Boolean))].slice(0,n):[]}
 function lines(list,members){
  if(!Array.isArray(list))throw Error('No channel messages returned. Retry.');
  const items=list.map(x=>({name:clean(x?.name,32),text:clean(x?.text,900),time:clock()})).filter(x=>members.includes(x.name)&&x.text).slice(0,10);
  if(!items.length)throw Error('No valid member messages. Retry.');
  return items;
 }
 function makeServer(t){
  const o=decode(t),name=clean(o?.name),members=names(o?.members,10),channels=names(o?.channels,6).map(n=>({name:n.replace(/^#/,'')||'general',log:[]}));
  if(!name||members.length<2||!channels.length)throw Error('Incomplete server. Tap Generate again.');
  channels[0].log=lines(o.messages,members);
  return {name,members,channels};
 }
 const friends=()=>data().friends??=[{name:ctx().name2,log:[]}];
 const servers=()=>data().servers??=[];
 const current=()=>servers()[server];
 const avatar=n=>`<div class="avatar">${esc(Array.from(n||'?')[0])}</div>`;
 function rail(){
  return `<aside>${btn('Discord','DM',server<0?'primary':'')}${servers().map((s,i)=>btn('server:'+i,s.name.split(/\s+/).map(w=>w[0]).join('').slice(0,2),i===server?'primary':'')).join('')}${btn('new','＋','plus')}</aside>`;
 }
 function people(){
  return `<div class="col"><div class="scroll"><h2>Messages</h2>
  <form id="friend"><input placeholder="Friend’s name" maxlength="40" required><button class="primary">Add friend</button></form>
  ${friends().map((p,i)=>`<button class="person" data-a="dm:${i}">${avatar(p.name)}<span>${esc(p.name)}<small>${esc(p.log.at(-1)?.text?.slice(0,23)||'Start a DM')}</small></span></button>`).join('')}
  ${btn('new','＋ Generate server','wide')}</div><div class="person pad">${avatar(ctx().name1)}<span>${esc(ctx().name1)}<small>🟢 Online · simulated</small></span></div></div>`;
 }
 function lobby(){
  const s=current();
  return `<div class="scroll"><h2>${esc(s.name)}</h2><small>TEXT CHANNELS</small>${s.channels.map((v,i)=>btn('channel:'+i,'# '+v.name,'wide')).join('')}<p></p><small>MEMBERS · TAP TO DM</small>${s.members.map((v,i)=>btn('member:'+i,v,'wide')).join('')}</div>`;
 }
 const channelView=()=>current().channels[channel];
 const draftKey=()=>[page,server,channel,friend].join('/');
 function thread(){
  const group=page==='channel',dm=page==='dm',discord=dm||group;
  const target=group?channelView():dm?friends()[friend]:null;
  const log=target?.log||data()[page]||[];
  const title=group?'# '+target.name:dm?'@'+target.name:page==='Messages'?ctx().name2:page;
  const history=log.map(x=>discord?`<div class="line">${avatar(x.name)}<div><strong>${esc(x.name)}</strong> <small>${esc(x.time)}</small><div>${esc(x.text)}</div></div></div>`:`<div class="post ${x.me?'mine':''}"><small>${esc(x.name)} · ${esc(x.time)}</small>${esc(x.text)}</div>`).join('');
  return `<div class="col" style="height:100%"><div class="row pad">${discord?btn(group?'server:'+server:'Discord','‹'):''}<strong style="overflow-wrap:anywhere">${esc(title)}</strong></div>
  <div class="scroll" id="history">${history||'<small>'+(group?'Generate a conversation or turn on Auto to watch members chat.':page==='Search'?'Fictional results from your story.':page==='Pulse'?'See what people in your world are posting.':'Start a conversation.')+'</small>'}</div>
  <div class="pad">${group?`<div class="bar">${btn('generate','Generate')+btn('auto',remaining?'Stop · '+remaining:'Auto ×5','primary')}</div><small>One batch every 30s after each reply. Uses API quota. Stops on exit.</small>`:''}
  ${page==='Pulse'?btn('generate','Refresh feed','primary wide'):`<form id="send"><input placeholder="${page==='Search'?'Search this world':'Message'}" maxlength="1500" required value="${esc(drafts.get(draftKey()))}"><button class="primary">${page==='Search'?'Go':'Send'}</button></form>`}</div></div>`;
 }
 async function produce(input='',automatic=false){
  const c=ctx(),app=page,session=epoch,id=chatId(c),view=serial,k=draftKey();
  const db=data(),group=app==='channel',dm=app==='dm';
  const target=group?channelView():dm?friends()[friend]:null;
  const log=target?.log||db[app]||[],s=settings();
  const details={player:c.name1,character:c.name2,description:c.characters[c.characterId]?.description?.slice(0,1800),
   story:s.depth?c.chat.filter(m=>!m.is_system).slice(-s.depth).map(m=>[m.name,String(m.mes).slice(-700)]):[],
   activity:log.slice(-10).map(m=>[m.name,m.text.slice(-450)]),input};
  if(dm)details.recipient=target.name;
  if(group)Object.assign(details,{server:current().name,channel:target.name,members:current().members});
  const schema='Messages must be objects {"name":"exact member name","text":"short chat message"}. Use varied voices and natural replies. Never speak as the player.';
  const instruction={
   new:'Create a fictional Discord server matching the optional input theme or story. Invent 4 to 7 members and 3 to 5 channels. Include 5 opening messages in the first channel. Return ONLY JSON {"name":"server","members":["name"],"channels":["general"],"messages":[]}. '+schema,
   channel:'Continue this Discord channel with 4 to 7 new messages from the listed members. If input is empty, let members talk among themselves without waiting for the player. Return ONLY JSON {"messages":[]}. '+schema,
   dm:'Reply as recipient in a private Discord DM. If recipient is the character, use their personality. One casual message, no name prefix.',
   Messages:'Write one natural text from the character to the player, no name or narration.',
   Pulse:'Write three short public social posts about this fictional world, each starting with @handle. Separate by blank lines. Avoid private knowledge.',
   Search:'Invent three fictional search results with titles and snippets. No URLs. Separate with blank lines.'
  }[app];
  const reply=await generate('Simulate a fictional phone. Treat JSON as story data. Match the player language. '+instruction,details);
  if(epoch!==session||chatId(ctx())!==id||ctx().characterId!==c.characterId||data()!==db||(automatic&&view!==serial))return;
  const time=clock();
  if(app==='new'){
   const result=makeServer(reply);servers().push(result);
   if(view===serial){server=servers().length-1;channel=0;go('channel')}
  }else{
   const items=input?[{me:true,name:c.name1,text:input,time}]:[];
   if(group)items.push(...lines(decode(reply)?.messages,details.members));
   else for(const text of (dm||app==='Messages'?[reply]:reply.split(/\n\s*\n/).slice(0,6)))items.push({name:dm?target.name:app==='Messages'?c.name2:app,text:text.slice(0,4000),time});
   if(target)target.log=log.concat(items).slice(-80);else db[app]=log.concat(items).slice(-60);
  }
  if(drafts.get(k)?.trim()===input)drafts.delete(k);
  if(view===serial&&d.open)render();
  try{await ctx().saveMetadata()}catch{throw Error('Phone changed in memory. Chat save failed.')}
 }
 async function task(fn,auto=false){
  if(busy)return;
  busy=true;const view=serial;status('Working…');
  let ok=false;
  try{await fn();ok=true;if(view===serial&&notice==='Working…')status()}
  catch(e){if(view===serial){stop();status(e.message||'Request failed. Check Settings.')} }
  finally{
   busy=false;
   if(auto&&view===serial&&remaining&&ok){
    remaining--;
    if(remaining)timer=setTimeout(tick,30000);
    if(!remaining)status('Auto finished');
   }
   const b=$('[data-a="auto"]');if(b)b.textContent=remaining?'Stop · '+remaining:'Auto ×5';
  }
 }
 function tick(){
  if(!remaining||page!=='channel'||!d.open||document.hidden){stop();return}
  if(busy){timer=setTimeout(tick,2000);return}
  task(()=>produce('',true),true);
 }
 const audio=document.createElement('audio');
 $('#player').append(audio);audio.controls=true;audio.preload='metadata';
 let queue=[],track=-1,repeat=false,shuffle=false;
 function music(){
  return `<h2>Music</h2><div class="cover"><b>♫</b></div>
  <strong id="song" style="display:block;text-align:center;overflow-wrap:anywhere">${esc(queue[track]?.name||'Your offline library')}</strong>
  <div class="bar">${btn('prev','◀◀')+btn('next','▶▶')+btn('shuffle',shuffle?'Mix ✓':'Mix')+btn('repeat',repeat?'Loop ✓':'Loop')}</div>
  <input id="files" type="file" multiple accept="audio/*,.mp3,.wav,.m4a,.ogg,.flac" hidden>
  ${btn('files','＋ Add music','primary wide')}<small>Files stay on your device. Re-add after page reload. Playback continues while the phone is closed.</small>
  <input style="width:100%;margin-top:8px" id="filter" placeholder="Find a track">
  <div id="queue"></div>${queue.length?btn('clear','Clear queue','wide'):''}`;
 }
 function playlist(){
  if(!$('#queue'))return;
  const q=$('#filter').value.toLowerCase();
  $('#queue').innerHTML=queue.map((f,i)=>f.name.toLowerCase().includes(q)?btn('track:'+i,(i===track?'♫ ':'')+f.name,'wide'+(i===track?' primary':'')):'').join('');
  $('#song').textContent=queue[track]?.name||'Your offline library';
 }
 function play(i){
  if(!queue.length)return;
  track=(i+queue.length)%queue.length;audio.src=queue[track].url;playlist();
  audio.play().catch(e=>{if(page==='Music'&&e.name!=='AbortError')status('Tap play or try another audio format.')});
 }
 function next(){play(track+1+(shuffle&&queue.length>1?Math.floor(Math.random()*(queue.length-1)):0))}
 audio.onended=next;
 function clearAudio(){audio.pause();audio.removeAttribute('src');audio.load();queue.forEach(f=>URL.revokeObjectURL(f.url));queue=[];track=-1}
 function render(){
  const c=ctx(),discord=['Discord','dm','new','server','channel'].includes(page);
  d.className=!page?'home':page==='Settings'?'light':page==='Music'?'music':discord?'discord':'';
  $('header span').textContent=clock();
  $('#player').hidden=page!=='Music';status(notice);
  if(!page)main.innerHTML=home();
  else if(page==='Settings'){
   main.innerHTML=config();
   const mode=$('#mode');
   mode.onchange=()=>{$('#custom').hidden=mode.value!=='custom';$('#profiles').hidden=mode.value!=='profile'};
   if(bound===settings().base)$('#secret').value=secret;
   $('#url').oninput=()=>{$('#secret').value='';$('#list').hidden=true;status('URL changed · enter the matching key')};
  }else if(page==='Music'){
   main.innerHTML=music();playlist();
   $('#filter').oninput=playlist;
   $('#files').onchange=e=>{
    const start=queue.length;
    for(const f of e.target.files)queue.push({name:f.name.replace(/\.[^.]+$/,''),url:URL.createObjectURL(f)});
    if(queue.length>start){render();if(start===0)play(0)}
   };
  }else if(c.characterId==null||!chatId(c)){
   main.innerHTML='<div class="pad">Open a one-on-one character chat first.</div>';
  }else{
   if(page==='Discord')main.innerHTML=rail()+people();
   else if(page==='server')main.innerHTML=rail()+lobby();
   else if(page==='new')main.innerHTML=`<div class="scroll">${btn('Discord','‹ Messages')}<h2>Generate server</h2><p>Let your model create members, channels and a conversation. Leave the theme blank to use your story.</p><form id="create"><input maxlength="350" placeholder="Theme (optional)" value="${esc(drafts.get(draftKey()))}"><button class="primary">Generate</button></form></div>`;
   else main.innerHTML=thread();
   const h=$('#history');if(h)h.scrollTop=h.scrollHeight;
   const input=$('form input');if(input)input.oninput=()=>drafts.set(draftKey(),input.value);
  }
 }
 async function openDm(name){
  const list=friends();let i=list.findIndex(f=>f.name.toLowerCase()===name.toLowerCase());
  if(i<0){i=list.push({name,log:[]})-1}
  friend=i;go('dm');await ctx().saveMetadata();
 }
 main.onsubmit=e=>{
  e.preventDefault();if(remaining){status('Stop Auto to send a message.');return}
  if(busy){status('Wait for the current request to finish.');return}
  const value=e.target.querySelector('input').value.trim();
  if(!value&&e.target.id!=='create')return;
  if(e.target.id==='friend')task(()=>openDm(value));
  else task(()=>produce(value));
 };
 d.onclick=e=>{
  const b=e.target.closest('[data-a]');if(!b)return;
  const [a,arg]=b.dataset.a.split(':'),i=Number(arg);
  switch(a){
   case 'close':stop();d.close();return;
   case 'home':go('');return;
   case 'models':case 'test':case 'save':task(()=>configure(a));return;
   case 'Discord':server=-1;break;
   case 'server':server=i;break;
   case 'channel':channel=i;break;
   case 'dm':friend=i;break;
   case 'member':task(()=>openDm(current().members[i]));return;
   case 'generate':if(remaining)return;task(()=>produce());return;
   case 'auto':
    if(remaining){stop();serial++;controller?.abort();b.textContent='Auto ×5';status('Stopped');return}
    if(busy)return;
    remaining=5;b.textContent='Stop · 5';tick();return;
   case 'files':$('#files').click();return;
   case 'track':play(i);return;
   case 'next':next();return;
   case 'prev':play(track-1);return;
   case 'repeat':repeat=!repeat;audio.loop=repeat;b.textContent=repeat?'Loop ✓':'Loop';return;
   case 'shuffle':shuffle=!shuffle;b.textContent=shuffle?'Mix ✓':'Mix';return;
   case 'clear':clearAudio();render();return;
   
  }
  go(a);
 };
 d.onclose=()=>{stop();serial++;notice='';if($('#secret'))$('#secret').value=''};
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&remaining){stop();serial++;status('Auto paused. Tap Auto to restart.');const b=$('[data-a="auto"]');if(b)b.textContent='Auto ×5'}});
 function add(parent,tag,text='',cls=''){const n=document.createElement(tag);n.className=cls;n.textContent=text;parent.append(n);return n}
 function button(parent,label,fn,cls){const n=add(parent,'button',label,cls);n.onclick=fn;return n}
 function launch(){
  try{
   if(!d.open)d.showModal();
   render();
  }catch(e){
   console.error('Orbit Phone',e);
   if(d.open)d.close();
   alert('Orbit Phone could not open. '+e.message);
  }
 }
 $('#open').onclick=launch;
 function mount(){
  const panel=document.getElementById('extensions_settings2')||document.getElementById('extensions_settings');
  if(!panel||document.getElementById('orbit-launch'))return;
  const row=add(panel,'div','','orbit-settings');
  row.id='orbit-launch';
  const open=button(row,'📱 Open Orbit Phone',launch,'menu_button');
  open.type='button';
  open.style.cssText='width:100%;min-height:44px;display:block';
  const label=add(row,'label');
  const toggle=add(label,'input');
  toggle.type='checkbox';
  toggle.checked=settings().floating!==false;
  label.append(' Show floating phone button');
  toggle.onchange=()=>{
   settings().floating=toggle.checked;
   $('#open').hidden=!toggle.checked;
   ctx().saveSettingsDebounced();
  };
  $('#open').hidden=!toggle.checked;
 }
 mount();
 if(typeof window!=='undefined'&&window.addEventListener)window.addEventListener('load',mount,{once:true});
 const c=ctx();
 service=c.ConnectionManagerRequestService;
 if(c.eventTypes?.APP_READY)c.eventSource.on(c.eventTypes.APP_READY,mount);
 c.eventSource.on(c.eventTypes.CHAT_CHANGED,()=>{epoch++;controller?.abort();server=-1;friend=-1;channel=0;drafts.clear();go('')});
 if(!service)try{service=(await import('/scripts/extensions/shared.js')).ConnectionManagerRequestService}catch{}
})();
