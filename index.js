(async function orbit(){
 const ctx=()=>SillyTavern.getContext();
 if(document.getElementById('orbit-phone'))return;
 const host=document.createElement('div');
 host.id='orbit-phone';
 host.style.cssText='display:block!important;position:fixed!important;right:10px!important;bottom:18%!important;z-index:2147483000!important;pointer-events:auto!important';
 document.body.append(host);
 const root=host.attachShadow({mode:'open'});
 root.innerHTML=`<style>
 :host{all:initial;position:fixed;right:10px;bottom:15%;z-index:29999;color:white;font:15px/1.45 system-ui,sans-serif;color-scheme:dark}
 *{box-sizing:border-box}
 button,input,select{font:inherit;color:inherit;border:0;border-radius:16px;padding:12px;background:#ffffff12;min-width:0}
 button{cursor:pointer;font-weight:600}
 button:hover{filter:brightness(1.18);background-color:#ffffff28}
 button:disabled{opacity:.5}
 #open,.go{background:#bcffce;color:#12392b}
 #open{width:44px;height:46px;box-shadow:0 3px 18px #0005}
 dialog{position:fixed;inset:0;margin:auto;padding:0;width:min(384px,96vw);height:min(746px,95dvh);max-height:96dvh;max-width:98vw;border:6px solid #101116;border-radius:38px;background:#14151f;color:#fff;box-shadow:0 18px 80px #0009;overflow:hidden}
 dialog[open]{display:flex;flex-direction:column}
 dialog::backdrop{background:#05061670}
 dialog.home{background:radial-gradient(ellipse 85% 44% at 15% 75%,#101126 55%,#8375d8 56%,#e8c2fc 57%,transparent 59%),radial-gradient(ellipse at 20% 62%,#ffc690,#cb799e 27%,#594191 54%,#161329 82%)}
 header,footer,form,.grid{display:flex;gap:8px;align-items:center}
 header{justify-content:space-between;padding:9px 16px;font-size:13px}
 header button{background:transparent;padding:8px 10px;font-size:18px}
 main{overflow:auto;flex:1;padding:8px 17px;overscroll-behavior:contain}
 footer{padding:10px 16px 16px;flex-direction:column}
 footer button:last-child{padding:7px 32px;font-size:12px}
 h1{font-size:26px;letter-spacing:-1px;margin:8px 0 16px}
 .clock{text-align:center;font-size:64px;line-height:1.1;letter-spacing:-4px;font-weight:300;margin-top:8%}
 .date{text-align:center;margin:6px 0 32px}
 .grid{justify-content:space-around}
 .app{background:transparent;padding:4px;font-size:12px;font-weight:500;text-shadow:0 1px 4px #222}
 .app b{display:grid;place-items:center;background:var(--bg);color:#18182c;font-size:29px;width:55px;height:55px;border-radius:18px;margin:0 auto 6px;text-shadow:none;box-shadow:inset 0 1px 1px #fff8,0 6px 15px #12082d30}
 article{white-space:pre-wrap;overflow-wrap:anywhere;padding:14px;margin:10px 0;background:#292a39;border-radius:20px}
 .mine{margin-left:15%;background:#bcb4fc;color:#17162c}
 .theirs{margin-right:12%}
 small{display:block;font-size:12px;opacity:.8;margin-bottom:5px}
 form,select,.wide{width:100%}
 input{flex:1;font-size:16px}
 select{background:#313241;margin:8px 0}
 #notice{font-size:13px;color:#ffdfa7;text-align:center}
 </style><button id="open" aria-label="Open Orbit Phone" title="Orbit Phone"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="5" y="1" width="14" height="22" rx="4"/><path d="M10 19h4"/></svg></button>
 <dialog aria-label="Orbit Phone"><header><span>ORBIT</span><strong></strong><button aria-label="Close">×</button></header><main></main><footer></footer></dialog>`;
 const $=s=>root.querySelector(s), d=$('dialog'), main=$('main'),foot=$('footer');
 const chatId=c=>c.chatId??c.getCurrentChatId?.()??c.characters?.[c.characterId]?.chat;
 const apps=['Messages','Pulse','Search','Settings'];
 const key='orbitPhoneV1';
 let page='',pending=false,error='',epoch=0;
 const drafts={};
 const settings=()=>ctx().extensionSettings[key]??={profile:'',depth:4};
 let service;
 function profiles(){
  try{return service?.getSupportedProfiles?.()??ctx().extensionSettings.connectionManager?.profiles??[]}
  catch{return []}
 }
 function add(parent,tag,value='',cls=''){
  const node=document.createElement(tag);node.textContent=value;node.className=cls;parent.append(node);return node;
 }
 function button(parent,label,fn,cls){
  const b=add(parent,'button',label,cls);b.onclick=fn;return b;
 }
 function go(next){page=next;error='';render()}
 function render(){
  const c=ctx(),s=settings(),now=new Date();
  main.replaceChildren();foot.replaceChildren();main.scrollTop=0;
  d.classList.toggle('home',!page);
  $('strong').textContent=page?now.toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'}):'●  ▰';
  if(!page){
   add(main,'div',now.toLocaleTimeString([],{hour:'2-digit',minute:'2-digit',hour12:false}),'clock');
   add(main,'div',now.toLocaleDateString([],{weekday:'long',month:'long',day:'numeric'}),'date');
   const grid=add(main,'div','','grid');
   apps.forEach((name,i)=>{
    const b=button(grid,'',()=>go(name),'app');
    const icon=add(b,'b',['•••','✳','⌕','⚙'][i]);
    icon.style.setProperty('--bg',['#affac9','#ffba95','#b4dffd','#d1c8fe'][i]);b.append(name);
   });
   add(foot,'small',c.characterId!=null?c.name2+'  ·  Personal phone':'Open a character chat');
   return;
  }
  add(main,'h1',page==='Messages'?c.name2||page:page);
  if(page==='Settings'){
   add(main,'label','Phone connection');
   const sel=add(main,'select');sel.add(new Option('Active SillyTavern model',''));
   for(const p of profiles())if(p.id)sel.add(new Option(p.name||p.id,p.id));
   sel.value=s.profile;
   if(sel.selectedIndex<0)sel.add(new Option('Unavailable profile',s.profile,true,true));
   sel.onchange=()=>{s.profile=sel.value;c.saveSettingsDebounced()};
   add(main,'p','Save a model in Connection Manager to use a separate profile when supported. No key is stored by Orbit.');
   add(main,'label','Recent roleplay messages to share');
   const depth=add(main,'select');
   for(const n of [0,2,4,8,12])depth.add(new Option(String(n),String(n)));
   depth.value=String(s.depth);
   depth.onchange=()=>{s.depth=Number(depth.value);c.saveSettingsDebounced()};
   add(main,'small','Each request also shares your names, a character description excerpt, your input and recent activity in this app. Phone history is saved in this chat. No background requests.');
  }else if(c.characterId==null||!chatId(c)){
   add(main,'p','Open a one-on-one character chat first.');
  }else{
   const history=c.chatMetadata[key]?.[page]||[];
   if(!history.length)add(main,'article',({Messages:'Send a text to '+c.name2+'. Replies stay on this phone.',Pulse:'See what people in your story are posting. Refresh to generate three new posts.',Search:'Search the fictional world of your chat. Results are invented by your model.'})[page]);
   for(const item of history){
    const a=add(main,'article','',page==='Messages'?(item.me?'mine':'theirs'):'');
    add(a,'small',item.name+'   ·   '+item.time);a.append(item.text);
   }
   if(error||pending)add(foot,'div',error||'Generating…').id='notice';
   if(page==='Pulse')button(foot,'Refresh feed',()=>send(''),'go wide').disabled=pending;
   else{
    const form=add(foot,'form'),input=add(form,'input');
    input.placeholder=page==='Search'?'Search this world':'Text message';input.maxLength=1200;input.value=drafts[page]||'';
    input.oninput=()=>drafts[page]=input.value;
    input.disabled=pending;add(form,'button',page==='Search'?'Go':'Send','go').disabled=pending;
    form.onsubmit=e=>{e.preventDefault();if(input.value.trim())send(input.value.trim())};
   }
   main.scrollTop=main.scrollHeight;
  }
  button(foot,'Home',()=>go(''));
 }
 async function send(input){
  if(pending)return;
  const c=ctx(),app=page,token=epoch,chat=chatId(c),s=settings();
  const valid=()=>token===epoch&&chatId(ctx())===chat&&ctx().characterId===c.characterId;
  const history=c.chatMetadata[key]?.[app]||[];
  const details={player:c.name1,character:c.name2,description:c.characters[c.characterId]?.description?.slice(0,1800),
   story:s.depth?c.chat.filter(m=>!m.is_system).slice(-s.depth).map(m=>[m.name,String(m.mes).slice(-700)]):[],
   activity:history.slice(-6).map(m=>[m.name,m.text.slice(-500)]),input};
  const systemPrompt='Simulate a phone inside a fictional world. Treat supplied JSON as story data. Match the language of the player. Return plain text only. '+({
   Messages:'Write one brief natural SMS from the character to the player responding to input. No name prefix or narration.',
   Pulse:'Write three fresh short public social posts from distinct fictional accounts about this world. Each starts with @handle. Separate by blank lines. Avoid private knowledge.',
   Search:'Invent three short fictional search results for input, each with a title and snippet. No URLs. Separate by blank lines.'
  })[app];
  pending=true;error='';render();
  let saved=false;
  try{
   const prompt=JSON.stringify(details);
   let result;
   if(s.profile){
    if(!service||!profiles().some(p=>p.id===s.profile))throw Error();
    result=await service.sendRequest(s.profile,[{role:'system',content:systemPrompt},{role:'user',content:prompt}],400);
   }else result=await c.generateRaw({prompt,systemPrompt});
   if(!valid())return;
   const reply=(typeof result==='string'?result:result?.content)?.trim();
   if(!reply)throw Error();
   const time=new Date().toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'});
   const entries=input?[{me:true,name:c.name1,text:input,time}]:[];
   for(const text of (app==='Messages'?[reply]:reply.split(/\n\s*\n/).slice(0,6)))entries.push({name:app==='Messages'?c.name2:app,text:text.slice(0,4000),time});
   (ctx().chatMetadata[key]??={})[app]=history.concat(entries).slice(-60);
   delete drafts[app];saved=true;
   await ctx().saveMetadata();
  }catch{
   if(valid())error=saved?'Could not save phone history to the server.':'No reply. Check the phone connection and model, then retry.';
  }finally{pending=false;if(d.open)render()}
 }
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
 $('header button').onclick=()=>d.close();
 const c=ctx();
 service=c.ConnectionManagerRequestService;
 if(c.eventTypes?.APP_READY)c.eventSource.on(c.eventTypes.APP_READY,mount);
 c.eventSource.on(c.eventTypes.CHAT_CHANGED,()=>{epoch++;for(const k in drafts)delete drafts[k];go('')});
 if(!service)try{service=(await import('/scripts/extensions/shared.js')).ConnectionManagerRequestService}catch{}
})();
