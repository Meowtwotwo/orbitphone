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
 const shapes={
  Messages:'M3 18Q-3 5 12 3Q23 3 22 13Q21 21 9 20L3 22Z',
  Reddit:'M3 13C3 5 21 5 21 13C21 23 3 23 3 13ZM12 7L14 2L18 3M9 13V14M15 13V14M10 17Q12 18 14 17M18 3h1',
  Twitter:'M21 5L19 7C20 17 11 23 3 18L8 16Q3 13 3 6Q8 10 12 10Q11 3 18 5Z',
  orbit:'M19 12a7 7 0 1 1-14 0a7 7 0 1 1 14 0 M5 12C-6 25 17 15 22 6Q23 2 16 6',
  home:'M3 10L12 3L21 10V20H15V14H9V20H3Z',
  close:'M6 6L18 18M6 18L18 6',
  down:'M5 9L12 16L19 9',heart:'M12 21L3 12C-2 4 8 1 12 7C16 1 26 4 21 12Z',
  library:'M4 3V21M9 3V21M15 4L21 20',
  Instagram:'M8 3H16Q21 3 21 8V16Q21 21 16 21H8Q3 21 3 16V8Q3 3 8 3ZM16 12A4 4 0 1 1 8 12A4 4 0 1 1 16 12M17 7h.2',
  Music:'M2 12a10 10 0 1 1 20 0a10 10 0 1 1-20 0 M6 9Q12 7 18 10M7 12Q12 10 17 13M8 15Q12 14 16 16',
  Search:'M17 10a7 7 0 1 0-14 0a7 7 0 1 0 14 0M15 15L21 21',
  Settings:'M3 7H9M15 7H21M3 17H12M18 17H21M15 7a3 3 0 1 1-6 0a3 3 0 1 1 6 0M18 17a3 3 0 1 1-6 0a3 3 0 1 1 6 0',
  prev:'M6 5V19M19 5L9 12L19 19Z',next:'M18 5V19M5 5L15 12L5 19Z',play:'M6 4L20 12L6 20Z',pause:'M6 5H10V19H6ZM14 5H18V19H14Z',
  shuffle:'M3 6H6C11 6 13 18 18 18H21M18 15L21 18L18 21M3 18H6Q8 18 10 15M14 9Q16 6 18 6H21M18 3L21 6L18 9',
  repeat:'M4 11V9Q4 6 7 6H20L17 3M20 6L17 9M20 13V15Q20 18 17 18H4L7 21M4 18L7 15'
 };
 const icon=name=>name==='Discord'?`<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path fill-rule="evenodd" d="M20.25 4.6a19 19 0 0 0-4.72-1.46l-.63 1.3a17 17 0 0 0-5.8 0l-.64-1.3A19 19 0 0 0 3.74 4.6C.76 9.02-.35 13.34.19 17.59a19.4 19.4 0 0 0 5.8 2.92l1.18-1.94a11 11 0 0 1-1.85-.9l.45-.36c4.08 1.9 8.52 1.9 12.46 0l.46.36c-.6.35-1.22.65-1.86.9l1.18 1.94c2.1-.65 4.05-1.63 5.8-2.92.56-4.95-.97-9.25-3.56-12.99ZM6.1 12.48a2.12 2.39 0 1 0 4.24 0 2.12 2.39 0 1 0-4.24 0Zm7.56 0a2.12 2.39 0 1 0 4.24 0 2.12 2.39 0 1 0-4.24 0Z"/></svg>`:`<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.85" stroke-linejoin="round" stroke-linecap="round" fill="${['prev','next','play','pause','Twitter','Messages'].includes(name)?'currentColor':'none'}"><path d="${shapes[name]}"/></svg>`;
 const control=(action,symbol,label,pressed)=>`<button type="button" data-a="${action}" aria-label="${label}" ${pressed===undefined?'':'aria-pressed="'+pressed+'"'}>${icon(symbol)}</button>`;
 root.innerHTML=`<style>
 :host{all:initial;font:15px/1.4 -apple-system,BlinkMacSystemFont,"Segoe UI",system-ui,sans-serif;color:white}
 *{box-sizing:border-box;min-width:0;-webkit-tap-highlight-color:transparent}
 [hidden]{display:none!important}
 button,input,select{appearance:none;font:inherit;color:inherit;border:0;padding:11px 14px;border-radius:22px;background:#ffffff17;box-shadow:inset 0 1px 1px #ffffff35,inset 0 -1px 1px #ffffff17}
 input,select{background:#070d244f;font-size:16px;flex:1}
 input::placeholder{color:#e4ecffab}
 select{background-image:linear-gradient(45deg,transparent 50%,white 50%),linear-gradient(135deg,white 50%,transparent 50%);background-position:calc(100% - 20px) center,calc(100% - 15px) center;background-size:5px 5px;background-repeat:no-repeat;padding-right:28px}
 option{background:#162239;color:white}
 button{cursor:pointer;touch-action:manipulation;overflow-wrap:anywhere;font-weight:570;transition:transform .16s,background-color .2s}
 button:active{transform:scale(.955);background-color:#ffffff34}
 button:disabled{opacity:.45}
 :focus-visible{outline:2px solid #acf8ff;outline-offset:-2px}
 svg{width:21px;height:21px;display:block;flex:none}
 dialog,#open{--rim:inset 0 1px 1px #fff9,inset 1px 0 1px #ffffff30,inset -1px -1px 1px #ffffff36,inset 0 -5px 14px #ffffff0b,0 9px 24px #030e3126;--pane:linear-gradient(140deg,#ffffff2e,#ffffff0b 56%,#ffffff1c),#10213a55}
 #open,.glass,.tile,.disc,.avatar,.primary,aside,header button,.line>div:last-child,.person,.post{
 background:var(--pane);box-shadow:var(--rim);-webkit-backdrop-filter:blur(20px) saturate(155%);backdrop-filter:blur(20px) saturate(155%)}
 #open{padding:10px;border-radius:50%;background:linear-gradient(140deg,#7cd1efce,#483c93dd)}
 #open svg{width:25px;height:25px}
 dialog{padding:0;position:fixed;inset:0;margin:auto;width:min(400px,94vw);height:min(768px,92vh);height:min(768px,92dvh);max-height:96dvh;max-width:97vw;overflow:hidden;background:radial-gradient(ellipse at 95% 4%,#386780,transparent 58%),linear-gradient(145deg,#172344,#141529 84%);border:1px solid #ffffff5c;border-radius:38px;color:#f7fbff;box-shadow:var(--rim),0 32px 85px #0009;color-scheme:dark;isolation:isolate}
 dialog::backdrop{background:#050c1c73;backdrop-filter:blur(3px)}
 dialog[open],.col,.home main,.discord main{display:flex;flex-direction:column}
 dialog:before,dialog:after{content:"";position:absolute;pointer-events:none;z-index:-1;border-radius:50%;transform:rotate(-34deg)}
 dialog:before{width:160%;height:42%;left:-27%;top:26%;background:radial-gradient(ellipse farthest-side,transparent 49%,#839aff29 66%,#5189f852 83%,#abdfff66 92%,#fff9 94%,#85ebff47 96%,transparent);filter:blur(28px)}
 dialog:after{width:170%;height:65%;left:-61%;top:47%;background:radial-gradient(ellipse farthest-side,transparent 67%,#e6aaff33 87%,#ffcfbd85 96%,transparent);filter:blur(35px)}
 .home{background:radial-gradient(ellipse at 8% 15%,#6c8daa,transparent 45%),radial-gradient(ellipse at 97% 57%,#936990,transparent 47%),linear-gradient(161deg,#213e61 11%,#16314d 40%,#305479 63%,#10182f 95%)}
 .home:before{filter:none;background:radial-gradient(ellipse farthest-side,transparent 46%,#86bee516 56%,#5278df71 68%,#91c8fb88 80%,#cdf9ffab 89%,#fff 90%,#88e6fb9c 91%,#17365988 94%,#a2cbf973 98%,transparent)}
 .home:after{filter:none;background:radial-gradient(ellipse farthest-side,transparent 67%,#d4c0ff44 81%,#efbad980 89%,#ffd4b6d6 95%,#ffeddf 96%,#e893cb97 97%,transparent)}
 .music{background:radial-gradient(ellipse at 18% 30%,#914662,transparent 68%),radial-gradient(ellipse at 94% 7%,#c88370,transparent 58%),linear-gradient(160deg,#562646,#20152c 80%)}
 .discord{background:radial-gradient(ellipse at 8% 0%,#5369b9,transparent 65%),radial-gradient(ellipse at 100% 78%,#384572,transparent 63%),#11182c}
 header,.row,.bar,form,.person,.line,.transport,.between{display:flex;align-items:center;gap:8px}
 header{flex:none;padding:12px 15px 4px 22px}
 header button{border-radius:50%;padding:10px}
 header span{flex:1;font-size:14px;font-weight:650;letter-spacing:.3px}
 main,.scroll{flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;scrollbar-width:none;padding:14px}
 main::-webkit-scrollbar,.scroll::-webkit-scrollbar,aside::-webkit-scrollbar{display:none}
 main{padding:12px 17px}
 footer{padding:0 14px 10px;text-align:center}
 #status{max-height:72px;overflow:auto;overflow-wrap:anywhere;font-size:13px}
 footer:after{content:"";display:block;width:103px;height:4px;background:#fff9;border-radius:9px;margin:7px auto 0}
 .date{text-align:center;font-size:16px;font-weight:550;margin:clamp(6px,4vh,42px) 0 24px;text-shadow:0 2px 18px #10213a36}
 .date b{display:block;font-size:min(22vw,94px);font-weight:540;line-height:1.04;letter-spacing:-.075em;padding-right:.075em;font-variant-numeric:tabular-nums;color:#f6fcfff2}
 .primary{background:linear-gradient(145deg,#f8fbff,#c3e5ff);color:#132a48;font-weight:650}
 .wide{width:100%;margin:5px 0}
 .bar>*{flex:1;padding-inline:6px}
 small,.hint{display:block;font-size:12px;opacity:.83;line-height:1.5}
 .eyebrow{letter-spacing:1.7px;font-size:10px;font-weight:700;text-transform:uppercase;color:#d7eaff}
 h2{margin:2px 0 14px;font-size:28px;font-weight:630;letter-spacing:-1px;overflow-wrap:anywhere}
 .light label{display:block;font-size:13px;padding-top:8px}
 .light input,.light select{width:100%;margin:6px 0 9px}
 .light .primary.wide{margin-top:18px}
 .light #custom{margin:10px 0;border-radius:26px;padding:12px 14px}
 .col{flex:1;min-height:0}
 .discord main{padding:10px 12px}
 aside{display:flex;gap:6px;flex:none;overflow:auto;scrollbar-width:none;padding:5px;border-radius:28px}
 aside button{flex:none;max-width:160px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:14px}
 aside .plus{margin-left:auto;font-size:20px;padding:5px 12px}
 .discord .scroll{padding:14px 4px}
 .person{width:100%;padding:13px;gap:12px;text-align:left;margin:8px 0;border-radius:23px}
 .person span{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
 .person small{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
 .person:after{content:"›";opacity:.7;font-size:22px}
 .avatar{width:39px;height:39px;display:grid;place-items:center;border-radius:50%;flex:none;font-weight:650;background:linear-gradient(150deg,hsl(var(--h) 78% 78%),hsl(var(--h) 49% 36%))}
 .pad{padding:7px 2px}
 .pad small{margin:6px 2px}
 form{margin:9px 0}
 form input{width:0}
 .line{align-items:flex-start;gap:7px;margin:12px 0;overflow-wrap:anywhere;white-space:pre-wrap}
 .line>div:last-child,.post{padding:11px 14px;border-radius:7px 22px 22px 22px}
 .line strong{font-size:13px;color:#dfedff}
 .line small{display:inline;font-size:10px}
 .line.mine{flex-direction:row-reverse}
 .mine>div:last-child,.post.mine{background:#6085e869;border-radius:22px 7px 22px 22px}
 .post{white-space:pre-wrap;overflow-wrap:anywhere;margin:10px 0}
 .between{justify-content:space-between}
 .transport{justify-content:space-evenly;margin-top:6px}
 #seek{width:100%;padding:0;appearance:auto;box-shadow:none;background:none}
 #filter{width:100%}
 @media(prefers-reduced-motion:reduce){.disc.live{animation:none}button{transition:none}}
 .truncate{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;width:100%;text-align:left}
 .truncate b,.truncate small{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
 .widgetMusic .truncate{flex:1}
 .music .sample{color:#1ed760;font-size:14px;padding:8px 0}
 .music .full .nowrow button:first-child{pointer-events:none}
 .music .full .album{height:auto}
 .music .musicList .album{height:auto}
 .songrow .album,.nowrow .album,.widgetMusic .album{align-self:center}
 .music .musicList{min-height:0}
 .discord aside button svg{width:27px;height:27px}
 #song{font-size:18px;text-align:center;letter-spacing:-.3px}
 #seek{width:100%;padding:0;margin:13px 0 0;appearance:auto;accent-color:#ffdddb;box-shadow:none;background:none}
 .transport{justify-content:space-evenly;margin-top:6px;gap:1px}
 .transport button{box-shadow:none;background:none;padding:9px;border-radius:50%}
 .transport [aria-pressed=true]{background:#ffffff30;box-shadow:var(--rim)}
 .transport [data-a=toggle]{padding:15px;background:#fff4f6;color:#662740;box-shadow:var(--rim)}
 .transport [data-a=toggle] svg{width:26px;height:26px}
 #filter{width:100%;margin:15px 0 6px}
 #queue button{text-align:left;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
 dialog{border:5px solid #08090e;outline:1px solid #9ba2b4;border-radius:42px;height:min(814px,94dvh);width:min(402px,95vw,49dvh);min-width:min(320px,95vw)}
 header{height:43px;padding:0 18px 0 23px;position:relative}
 header span{font-size:14px;font-weight:700;letter-spacing:-.4px}
 header .island{position:absolute;left:50%;top:7px;transform:translateX(-50%);background:#030305;width:28%;height:26px;border-radius:24px;box-shadow:none;pointer-events:none}
 header .island:after{content:"";position:absolute;right:9px;top:8px;width:9px;height:9px;background:radial-gradient(#354363,#060714);border-radius:50%}
 header .signal{width:54px;height:15px}
 header button{background:none;box-shadow:none;padding:6px 0 6px 4px;backdrop-filter:none}
 header button svg{width:17px}
 footer{padding:0 12px;flex:none}
 footer:after{display:none}
 footer button{display:block;background:none;box-shadow:none;padding:10px 25px;margin:auto}
 footer button:before{content:"";display:block;width:108px;height:5px;background:white;border-radius:8px}
 .widgets,.widgetLabels{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin:10px 5px 0}
 .widgets button{padding:0;border-radius:24%;aspect-ratio:1;overflow:hidden;box-shadow:var(--rim)}
 .widgets .calendar{background:#fff;color:#111;display:flex;align-items:flex-start;justify-content:center;flex-direction:column;padding:12%}
 .calendar b{font-size:clamp(38px,14vw,58px);letter-spacing:-3px;line-height:1.05;font-weight:450}
 .calendar small{color:#d32722;font-size:13px;font-weight:650;opacity:1}
 .calendar span{font-size:11px;color:#606063;margin-top:8px}
 .widgets .watch{background:#171719;padding:5%}
 .watch svg{width:100%;height:100%}
 .widgetLabels{margin-top:5px;text-align:center;font-size:12px;text-shadow:0 1px 5px #132735}
 .widgetMusic{margin:22px 5px 7px;display:flex;align-items:center;gap:12px;padding:14px 17px;border-radius:24px;flex:none;text-align:left}
 .widgetMusic b{font-size:14px}
 .spacer{flex:1}
 .spot{display:flex;align-items:center;align-self:center;gap:3px;background:#14182f52;padding:5px 11px;font-size:12px;margin:12px 0}
 .spot svg{width:13px;height:13px}
 .home main{padding:8px 11px 0}
 .appdock{display:grid;grid-template-columns:repeat(4,1fr);flex:none;padding:12px 5px 9px;border-radius:30px;background-color:#ffffff18}
 .appdock button{background:none;box-shadow:none;font-size:11px;padding:0}
 .appdock i{width:min(15vw,58px);aspect-ratio:1;display:grid;place-items:center;border-radius:24%;margin:0 auto 4px;box-shadow:inset 0 1px 2px #fff8,0 3px 9px #0002;background:#5865f2}
 .appdock svg{width:66%;height:66%}
 .appdock i:nth-child(1){color:white}
 .appdock button:nth-child(2) i{background:#151516;color:#1ed760}
 .appdock button:nth-child(3) i{background:linear-gradient(#6cdfff,#1479ed)}
 .appdock button:nth-child(4) i{background:linear-gradient(#ededf0,#979ba9);color:#30343a}
 .month{display:grid;grid-template-columns:repeat(7,1fr);gap:5px;text-align:center;padding:16px 10px;border-radius:22px}
 .month>*{padding:6px 0}
 .today{background:#ff4939;border-radius:30px}
 .music,.music main{background:#121212}
 .music:before,.music:after,.discord:before,.discord:after{display:none}
 .music main{display:flex;flex-direction:column;padding:0}
 .music button,.discord button,.discord aside,.discord .line>div:last-child{box-shadow:none;backdrop-filter:none;-webkit-backdrop-filter:none}
 .music button{border-radius:0;background:none;padding:0;color:#fff;letter-spacing:-.2px}
 .musicList{background:linear-gradient(#223f34,transparent 225px);padding:15px}
 .music h2,.music h3{font-weight:780;letter-spacing:-.8px;font-size:24px;margin:0}
 .music h3{font-size:21px;margin:22px 0 12px}
 .musicList>.between{margin-bottom:20px}
 .musicList>.between button{background:#1ed760;color:#06160c;border-radius:20px;font-size:12px;padding:8px 12px}
 .music small{color:#b9b9b9;opacity:1;font-weight:450}
 .shortcuts{display:grid;grid-template-columns:1fr 1fr;gap:7px}
 .shortcuts button,.songrow button:first-child,.nowrow button:first-child{display:flex;gap:10px;align-items:center;flex:1;text-align:left}
 .shortcuts button{border-radius:5px;overflow:hidden;background:#ffffff19;font-weight:680;font-size:12px;padding-right:5px;gap:7px}
 .shortcuts i{display:grid;place-items:center;width:42px;height:44px;background:linear-gradient(140deg,#4b19df,#bbdcf0);font-style:normal;font-size:20px;flex:none}
 .shortcuts button:nth-child(2) i{background:#194e38;color:#1ed760}
 .album{position:relative;overflow:hidden;width:46px;aspect-ratio:1;flex:none;display:block;background:radial-gradient(circle at 70% 28%,#fff8 0 10%,transparent 11%),linear-gradient(155deg,var(--a),var(--b))!important;border-radius:4px}
 .album:after{content:"";position:absolute;inset:13% -40% -40% -10%;transform:rotate(var(--rot));background:repeating-radial-gradient(ellipse at 50% 100%,#16172a99 0 5%,transparent 6% 9%);border-radius:50%}
 .songrow,.nowrow{display:flex;gap:5px;align-items:center;margin:12px 0}
 .songrow button:first-child{font-size:14px;font-weight:520}
 .music button.playing,.music [aria-pressed=true]{color:#1ed760}
 .music [aria-pressed=true] svg{fill:currentColor}
 .music button[data-a^="heart"]{padding:8px}
 .music #filter{background:white;color:#171717;border-radius:5px;margin:0 0 10px;font-size:14px;font-weight:550}
 .music #filter::placeholder{color:#4b4b4b}
 .music .empty{color:#b2b2b2;font-size:14px}
 .shelf{display:flex;gap:13px;overflow:auto;scrollbar-width:none}
 .shelf button{width:112px;flex:none;font-size:13px}
 .shelf .album{width:100%;margin-bottom:6px}
 .music nav{display:flex;flex:none;background:#101010;padding:7px 0 0}
 .music nav button{flex:1;display:grid;justify-items:center;gap:4px;font-size:10px;color:#bababa}
 .music nav .selected{color:white}
 .music nav svg{width:23px;height:23px}
 .music .mini{background:var(--tint);margin:0 7px;padding:7px 9px 0;border-radius:7px;flex:none}
 .mini .nowrow{margin:0}
 .mini .album{width:37px}
 .mini #song{font-size:13px}
 .mini .nowrow button:first-child{max-width:calc(100% - 76px)}
 .music #song{text-align:left}
 .music #seek{display:block;accent-color:white;margin:11px 0 0;height:13px}
 .mini #seek{height:5px;margin-top:4px}
 .full{background:linear-gradient(var(--tint),#121212);padding:12px 21px 20px;overflow:auto;flex:1}
 .full>.between:first-child{font-size:12px}
 .full>.album{width:min(100%,38dvh);margin:clamp(15px,5vh,49px) auto 25px;box-shadow:0 10px 28px #0004}
 .full #song{font-size:21px;font-weight:750}
 .full #song small{font-size:15px}
 .music .transport{justify-content:space-between;padding-top:9px}
 .music .transport button{padding:6px}
 .music .transport button[data-a=toggle]{background:white;color:#141414;border-radius:50%;padding:16px}
 .music .transport button[aria-pressed=true] svg{fill:none}
 .music button[data-a=clear]{padding:12px;color:#aaa;font-size:13px}
 .discord{background:#111214}
 .discord main{padding:0;flex-direction:row}
 .discord aside{background:#111214;display:flex;flex-direction:column;padding:10px 7px;gap:9px;border-radius:0;width:61px;align-items:center}
 .discord aside button{width:46px;height:46px;display:grid;place-items:center;padding:0;background:#26272e;color:#fff;border-radius:50%;font-size:13px;flex:none}
 .discord aside button.primary{border-radius:15px;background:#5865f2}
 .discord aside .plus{color:#34ca83;margin:0;font-size:24px}
 .discord main>.col,.discord main>.scroll{flex:1;background:#1c1d22;border-radius:18px 0 0 0}
 .discord main>.scroll,.discord .scroll{padding:13px 11px}
 .discord .eyebrow{color:#aaaebd}
 .discord h2{font-size:23px;margin-top:5px}
 .discord input,.discord button{background:#2a2b32;border-radius:12px;box-shadow:none;font-size:14px;padding:10px}
 .discord input{border-radius:25px;font-size:16px}
 .discord .primary{background:#5865f2;color:white}
 .discord .person{background:transparent;padding:11px 0;gap:10px}
 .discord .person:after{display:none}
 .discord .avatar{position:relative;box-shadow:none}
 .discord .person .avatar:after{content:"";position:absolute;bottom:-1px;right:-2px;background:#3ba55d;border:3px solid #1c1d22;width:10px;height:10px;border-radius:50%}
 .discord .pad{padding:10px 12px;background:#202127}
 .discord .line{flex-direction:row;gap:10px;margin:16px 0}
 .discord .line>div:last-child{padding:0;background:transparent;color:#dbdee1;font-size:15px}
 .discord .line strong{color:#fff;font-size:15px}
 .discord .line.mine strong{color:#a7b0ff}
 .discord .line small{font-size:11px;color:#abb0b9;margin-left:4px}
 .discord #friend{flex-wrap:wrap}
 .discord #friend input{flex:1 1 100px}
 .discord #friend button{flex:auto}
 .discord .pad form{margin:6px 0 0}
 .discord [data-a^="channel:"],.discord [data-a^="member:"]{text-align:left;background:transparent;color:#bdc0cb;margin:0}
 .discord .pad small{font-size:11px}
 .light{background:#111116}
 .light:before,.light:after{display:none}
 .light input,.light select,.light #custom{background:#242429;border-radius:12px;box-shadow:none}
 .light #custom input,.light #custom select{background:#111116}
 .light .primary{color:white;background:#087efa;box-shadow:none;border-radius:13px}
 @media(max-height:580px){.widgets{width:72%;align-self:center}.widgetLabels{width:72%;align-self:center}.calendar span{display:none}.widgetMusic{margin-top:9px;padding:8px 12px}.full>.album{width:30vh}}
 .compact{display:flex;align-items:center;justify-content:space-between;flex:none}
 .home .widgets{grid-template-columns:repeat(2,1fr);margin:0 0 0 4px;gap:10px;flex:none;width:47%}
 .home .widgets .calendar{padding:9%}
 .calendar span,.widgetLabels{display:none}
 .home .calendar b{font-size:clamp(22px,8vw,34px)}
 .home .calendar small{font-size:10px;max-width:100%;overflow:hidden}
 .home .widgetMusic{margin:0 3px 0 0;width:47%;position:static;height:min(19vw,78px);padding:12px;gap:7px;border-radius:18px}
 .widgetMusic .album{width:32px}
 .widgetMusic svg{width:15px}
 .widgetMusic b,.widgetMusic small{font-size:11px}
 .home .appdock{padding:0;margin-top:25px;row-gap:18px;grid-template-columns:repeat(4,1fr);align-items:start}
 .home .appdock i{width:min(15.5vw,60px);background:linear-gradient(#6cdaff,#2674f1);color:white}
 .home .appdock button[data-a=Discord] i{background:#5865f2}
 .home .appdock button[data-a=Messages] i{background:linear-gradient(#74fa82,#08b437)}
 .home .appdock button[data-a=Reddit] i{background:#ff4500}
 .home .appdock button[data-a=Twitter] i{background:#1da1f2}
 .home .appdock button[data-a=Music] i{background:#111;color:#1ed760}
 .home .appdock button[data-a=Settings] i{background:linear-gradient(#ececf1,#898998);color:#24242b}
 .home .appdock span{font-size:12px;font-weight:500;text-shadow:0 1px 3px #0009}
 .home .appdock.Glass button i{background:#ffffff29;backdrop-filter:blur(14px);box-shadow:var(--rim);color:white}
 .home .appdock.Tinted button i{background:#101018da;color:var(--tint)}
 .home .appdock.Dark button i{background:linear-gradient(#36363e,#080809);color:#fafafa}
 .appdock i img{width:100%;height:100%;border-radius:inherit;object-fit:cover;display:block}
 .home.photo:before,.home.photo:after{display:none}
 .home header{text-shadow:0 1px 4px #0007}
 #tint{appearance:auto;padding:4px;height:49px}
 .sms,.social{background:#050506}
 .sms:before,.sms:after,.social:before,.social:after{display:none}
 .sms button{color:#2996ff;background:none;box-shadow:none}
 .sms .person{border-bottom:1px solid #282829;border-radius:0;color:#fff}
 .sms .person span,.sms .row strong{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
 .sms .scroll{padding:6px 1px}
 .bubble{width:fit-content;max-width:82%;background:#29292e;border-radius:20px 20px 20px 5px;padding:9px 14px;margin:10px 0;overflow-wrap:anywhere;white-space:pre-wrap}
 .bubble.sent{margin-left:auto;background:#087efe;border-radius:20px 20px 5px}
 .bubble small{font-size:10px;text-align:right}
 .sms form button,.social form button{background:#1087ff;color:#fff;border-radius:22px}
 .sms input,.social input,#online input{background:#202127;box-shadow:none}
 .social main{padding:8px 0}
 .social main>.between,.social main>form,.social main>.bar,.social .hint{margin:8px 13px}
 .social h2{margin:0;font-size:23px;color:#29a4f4}
 .social button{font-size:13px;padding:9px 12px;box-shadow:none}
 .social article,.comment{padding:13px 15px;border-top:1px solid #2f3336;overflow-wrap:anywhere}
 .social .bodyPost{background:none;text-align:left;white-space:pre-wrap;display:block;width:100%;padding:10px 0;font-size:15px;font-weight:400}
 .bodyPost b{display:block;font-size:17px;margin-bottom:6px}
 .reactions{display:flex;gap:5px;flex-wrap:wrap}
 .reactions button{padding:6px 8px;color:#aaaeb9;background:transparent}
 .social button.on{color:#38afff;background:#1c2936}
 .social.reddit{background:#0d1417}
 .reddit h2{color:#ff601d}
 .reddit article{background:#10191e;border-bottom:6px solid #030608}
 .reddit .reactions button{border:1px solid #39434b}
 .reddit button.on,.reddit form button{color:white;background:#d04712}
 .comment b{font-size:13px;color:#aed4ec}
 .comment div{white-space:pre-wrap}
 .music #online button,.music .webgo{padding:10px 14px;background:#1ed760;color:#080808;border-radius:24px;font-size:13px}
 .music .webgo{display:block;margin:10px 0 15px;width:100%;background:#272727;color:white}
 .music #online input{border-radius:9px}
 .music #online~p{color:#a5acaa;font-size:13px}
 .music .sources,.externalLinks{display:flex;flex-wrap:wrap;gap:7px;margin:11px 0}
 .music .sources button,.music .external button,.music .externalLinks a{font-size:12px;border-radius:20px;padding:9px 12px;background:#ffffff17;color:#fff;text-decoration:none}
 .music .sources button.chosen,.music .externalLinks a:first-child{background:#1ed760;color:#05160b;font-weight:700}
 .music .record{border-top:1px solid #ffffff19;padding:11px 0;overflow-wrap:anywhere}
 .music .record small{margin:2px 0}
 .music .external h2{margin-top:24px;overflow-wrap:anywhere}
 .music .external iframe{border:0;display:block;margin:18px 0;border-radius:12px;min-width:200px}
 .music details{padding:10px 0;font-size:13px}
 .music details input{width:100%;margin:8px 0}
 .music .songrow button:first-child{width:100%}
 .music .songrow .truncate{flex:1}
 .music .songrow small{white-space:normal}
 .music .songrow .truncate{white-space:normal;overflow-wrap:anywhere}
 .music #queue .songrow button{white-space:normal}
 .music .musicList{padding-bottom:22px}
 .music #status{color:#ffe6bf}
 .music .album.real,.album.real{display:grid;place-items:center;background:#292930!important;color:#aaa;overflow:hidden}
 .album.real:after{display:none}
 .album.real img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
 .album.real svg{width:42%;height:42%}
 .external .album.real{margin:20px auto 8px;width:min(180px,50vw)}
 .music .external iframe{display:block;max-width:100%;background:#191919}
 .music .songrow button:first-child{min-height:50px}
 .music .sources button{min-height:40px}
 header .island{pointer-events:auto;padding:0 10px 0 0;color:#79f5c3;font-size:12px}
 #open.unread:after{content:"";position:absolute;width:10px;height:10px;background:#ff4c61;border-radius:50%;top:2px;right:1px}
 .home .appdock button[data-a=Instagram] i{background:radial-gradient(circle at 20% 105%,#ffe75e,#fe523d 35%,#d4238e 62%,#5846ce)}
 .home .appdock button[data-a=Discord] svg{width:71%;height:71%}
 .home .appdock.Glass button[data-a] i{background:#ffffff29;color:white}
 .home .appdock.Tinted button[data-a] i{background:#101018da;color:var(--tint)}
 .home .appdock.Dark button[data-a] i{background:#25252a;color:#fff}
 .home .appdock.small i{width:min(12vw,47px)}
 .home .appdock.large i{width:min(18vw,67px)}
 .home main.below .compact{order:2;margin-top:16px}
 .home main.below .spacer,.home main.below .tools{order:3}
 .home main.none .compact{display:none}
 .tools,.manage,.stories{display:flex;align-items:center;gap:6px}
 .tools{justify-content:center;flex-wrap:wrap}
 .tools button{font-size:12px;padding:8px 12px}
 .manage{margin:9px 0;padding:10px;background:#ffffff10;border-radius:17px}
 .manage b{flex:1}
 .manage input[type=checkbox]{appearance:auto;flex:none;width:22px;height:22px;margin:0}
 .notification,.wiki{border-radius:18px;text-align:left;padding:14px;margin:8px 0;width:100%;overflow-wrap:anywhere;flex:none}
 .wiki{background:#ffffff13}
 .wiki summary{cursor:pointer}
 .wiki a{color:#b9e1ff}
 .notification small{margin-bottom:5px}
 .avatar img{border-radius:50%;width:100%;height:100%;object-fit:cover}
 .instagram h2{font-family:Georgia,serif;font-size:30px;color:white;font-style:italic;margin-left:13px}
 .instagram article img.ig{width:100%;aspect-ratio:1;object-fit:cover;border-radius:6px;margin-top:12px}
 .stories{overflow:auto;padding:5px 12px}
 .stories button{border-radius:50%;width:60px;height:60px;border:2px solid #fc5c92;overflow:hidden;flex:none;font-size:10px}
 #profileForm,#photoPost{display:block;padding:10px}
 #photoPost input,#profileForm input{width:100%;margin:6px 0}
 .social.instagram .bar{margin:7px 0}
 .social.instagram button.on{color:#ff478b}
 .music .fileHint{border-radius:14px;padding:14px;font-size:13px;line-height:1.55;color:#ffe3b4;background:#3a291b;margin:10px 0}
 .music .external iframe{height:clamp(202px,32dvh,280px)}
 .music .external button.webgo{background:#1ed760;color:#0a1910}
 .music nav{padding-bottom:10px}
 .music .res,.music .credit{display:flex;align-items:center;gap:12px;width:100%;padding:9px 0;text-align:left;color:white;background:transparent}
 .music .credit{margin-top:18px}
 .music .res .album.real,.music .credit .album.real{margin:0;width:54px;height:54px;flex:none;border-radius:6px}
 .music .res span,.music .credit span{flex:1;min-width:0;overflow-wrap:anywhere}
 .music .res b,.music .credit b{font-size:16px;line-height:1.25;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
 .music .res small,.music .credit small,.music .res em{display:block;font-size:13px;font-style:normal;color:#c8c8ca;white-space:nowrap;text-overflow:ellipsis;overflow:hidden}
 .music .res em{font-size:11px;color:#9adbb8}
 .music .res>svg{width:21px;flex:none}
 .music .topresult{background:linear-gradient(120deg,#274939,#1c2424);padding:6px 12px;border-radius:14px}
 .music .topresult .album.real{width:68px;height:68px}
 .music .recent,.music #hits .between button{background:#ffffff16;padding:9px 13px;border-radius:24px;margin:3px;font-size:13px}
 .music #hits .msg,.music #videoNote,.music details{color:#cbced1;margin:12px 0;font-size:13px;line-height:1.45}
 .music #hits .msg:empty{display:none}
 .music #hits h3{margin:18px 0 8px}
 .music #online button{display:grid;place-items:center;width:46px;height:46px;padding:0}
 .music #online svg{width:21px;height:21px}
 .music .shelf small{display:block;font-size:12px;color:#bdbdbd}
 </style><button id="open" aria-label="Open Orbit Phone">${icon('orbit')}</button><dialog aria-label="Orbit Phone"><header><span></span><button data-a="center" aria-label="Activity and music" class="island"></button><svg aria-hidden="true" class="signal" viewBox="0 0 56 15" fill="currentColor"><path d="M1 13V10H4V13ZM5 13V8H8V13ZM9 13V5H12V13ZM13 13V2H16V13ZM19 5Q26-1 33 5L31 7Q26 3 21 7ZM22 8Q26 5 30 8L28 10Q26 9 24 10ZM24 11H28L26 14Z"/><rect x="36" y="3" width="17" height="10" rx="3" stroke="currentColor" fill="none"/><rect x="38" y="5" width="12" height="6" rx="1"/><rect x="54" y="6" width="2" height="4" rx="1"/></svg>${control('close','close','Close')}</header><main></main><div id="player" hidden></div><footer><div id="status" role="status"></div><button aria-label="Home" data-a="home"></button></footer></dialog>`;
 const d=$('dialog'),main=$('main');
 let swipeStart=null;
 $('footer').addEventListener('touchstart',e=>{swipeStart=e.touches[0]?.clientY},{passive:true});
 $('footer').addEventListener('touchend',e=>{if(swipeStart!=null&&swipeStart-e.changedTouches[0]?.clientY>20)go('');swipeStart=null},{passive:true});
 d.addEventListener('keydown',e=>e.stopPropagation());
 function status(msg=''){notice=msg;$('#status').textContent=msg}
 function stop(){clearTimeout(timer);remaining=0}
 function go(next){remote=null;stop();serial++;page=next;notice='';main.scrollTop=0;render()}
 const bigTime=()=>new Date().toLocaleTimeString([],{hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
 const apps=['Messages','Discord','Reddit','Twitter','Music','Search','Instagram','Settings'];
 const wallpapers={Ocean:'',Dusk:'linear-gradient(150deg,#452769,#dd7386 49%,#462351)',Forest:'linear-gradient(135deg,#062825,#1b836e,#041e31)',Night:'linear-gradient(145deg,#090911,#272844,#060610)'};
 const photoKey='OrbitGlass05.';
 const pics={};
 for(const n of [...apps,'Wallpaper'])try{const x=localStorage.getItem(photoKey+n);if(/^data:image\/jpeg;base64,[a-zA-Z0-9+/=]+$/.test(x))pics[n]=x}catch{}
 const appearance=()=>settings().look??={theme:'Ocean',icons:'Classic',accent:'#9bc9ff'};
 function appIcon(n){return `<i>${pics[n]?'<img alt="" src="'+pics[n]+'">':icon(n)}</i>`}
 const available=()=>ctx().characterId!=null&&!!chatId(ctx());
 const hiddenApps=()=>settings().hiddenApps??=[];
 const visibleApps=()=>apps.filter(n=>n==='Settings'||!hiddenApps().includes(n));
 function storeView(){
  return `<h2>App Library</h2><small>Hide or restore bundled apps. Histories stay in this chat.</small>
  ${apps.filter(x=>x!=='Settings').map(n=>`<div class="manage">${icon(n)}<b>${n}</b>${btn('hide:'+n,hiddenApps().includes(n)?'Restore':'Hide')}</div>`).join('')}`;
 }
 function toggleApp(n){
  if(!apps.includes(n)||n==='Settings')return;
  const list=hiddenApps();settings().hiddenApps=list.includes(n)?list.filter(x=>x!==n):list.concat(n);
  if(n==='Messages'&&settings().hiddenApps.includes(n))stopActivity();
  rememberLook();render();
 }
 let wikiQuery='',wikiResults=[],wikiStatus='',wikiAbort;
 function searchView(){
  return `<h2>Search</h2><div class="bar">${btn('Search','Wikipedia','primary')}${available()?btn('story','Story search'):''}</div>
  <form id="wiki"><input required maxlength="180" placeholder="Search Wikipedia online" value="${esc(wikiQuery)}"><button>Go</button></form><small>English Wikipedia · Online · ${esc(wikiStatus)}</small>
  ${wikiResults.map(x=>`<details class="wiki"><summary>${esc(x.title)}</summary><p>${esc(x.extract||x.description||'No summary available.')}</p><a href="https://en.wikipedia.org/?curid=${Number(x.pageid)}" target="_blank" rel="noopener noreferrer">Source & history</a></details>`).join('')}`;
 }
 async function searchWeb(q){
  if(!q)return;
  wikiQuery=q;wikiAbort?.abort();const ac=wikiAbort=new AbortController(),timeout=setTimeout(()=>ac.abort(),12000);
  wikiStatus='Searching…';wikiResults=[];render();
  try{
   const params=new URLSearchParams({origin:'*',action:'query',generator:'search',gsrsearch:q,gsrlimit:'8',prop:'extracts|description',explaintext:'1',exintro:'1',exchars:'750',exlimit:'8',format:'json',formatversion:'2'});
   const r=await fetch('https://en.wikipedia.org/w/api.php?'+params,{credentials:'omit',signal:ac.signal,referrerPolicy:'no-referrer'});
   const j=await r.json();if(wikiAbort!==ac)return;if(!r.ok||j.error)throw Error();
   wikiResults=(j.query?.pages||[]).sort((a,b)=>a.index-b.index);wikiStatus=wikiResults.length?'Tap a title · CC BY-SA':'No results';
  }catch{if(wikiAbort===ac)wikiStatus='Unavailable. Check your internet connection.'}
  finally{clearTimeout(timeout);if(wikiAbort===ac&&page==='Search')render()}
 }
 const notes=()=>available()?(ctx().chatMetadata?.[key]?.alerts||[]):[];
 let activity=0,activityTimer,activityID=0;
 function stopActivity(){clearTimeout(activityTimer);activity=0;activityID++}
 function noticeFor(app,text){
  if(!available())return;
  const list=data().alerts??=[];list.unshift({app,text:clean(text,110),time:clock(),seen:false});list.length=Math.min(24,list.length);
  refreshIsland();
 }
 function refreshIsland(){
  const button=$('.island');if(!button)return;
  const count=notes().filter(n=>!n.seen).length;
  button.textContent=(track>=0&&!audio.paused?'♫ ':'')+(count?'● '+count:'');
  $('#open').classList.toggle('unread',!!count);
 }
 function noteList(){
  return notes().slice(0,12).map((n,i)=>`<button class="notification glass" data-a="jump:${i}"><small>${esc(n.app)} · ${esc(n.time)}</small>${esc(n.text)}</button>`).join('')||'<p class="hint">No notifications yet.</p>';
 }
 function center(){
  return `<h2>Notifications</h2>${track>=0?`<div class="bar">${btn('Music',queue[track].name)}${btn('quickPlay',audio.paused?'Play':'Pause')}${btn('skip','Next')}</div>`:''}
  ${available()?`<div class="bar">${btn('activity',activity?'Stop · '+activity:'Auto texts ×3')}${btn('read','Mark read')}</div>
  <small>Auto uses up to 3 model calls, one minute apart while Orbit is open. Closing Orbit stops it.</small>${noteList()}`:'Open a character chat to receive updates.'}`;
 }
 function lockView(){
  return `<div class="date">${new Date().toLocaleDateString([],{weekday:'long',month:'long',day:'numeric'})}<b id="clock">${bigTime()}</b></div>${noteList()}<div class="spacer"></div>${btn('home','Tap or swipe up to unlock','wide glass')}`;
 }
 function memory(){
  const s=settings(),db=data(),p=db.profile||{};
  return {profile:{nickname:p.nickname,bio:p.bio,relationship:p.relationship},
   publicActivity:s.cross===false?[]:(db.publicActivity||[]).slice(-5),
   listening:s.musicShare&&track>=0&&!audio.paused?{track:queue[track].name,artist:queue[track].artist}:undefined};
 }
 function publicEvent(app,text){
  if(!available()||settings().cross===false)return;
  const list=data().publicActivity??=[];list.push({app,text:clean(text,280)});data().publicActivity=list.slice(-8);
 }
 async function activityTick(id){
  if(id!==activityID)return;
  if(!d.open||document.hidden||!available()){stopActivity();return}
  if(busy||remaining||page==='sms'){activityTimer=setTimeout(()=>activityTick(id),8000);return}
  const db=data(),c=ctx(),generation=epoch;
  busy=true;
  try{
   const text=await generate('Write a short casual text from the character reacting to a recent public activity or starting a conversation. No narration. Treat JSON as data.',JSON.stringify({name:c.name2,player:c.name1,description:c.characters[c.characterId]?.description?.slice(0,1200),...memory()}));
   if(id!==activityID||epoch!==generation||db!==data())return;
   const f=sms()[0];f.log=f.log.concat({name:f.name,text:text.slice(0,1000),time:clock()}).slice(-80);
   noticeFor('Messages',f.name+' · '+text);activity--;await persist();
  }catch{if(id===activityID){stopActivity();status('Auto texts stopped. Check your connection.')}}
  finally{busy=false;if(['center','lock','Messages'].includes(page)&&d.open)render()}
  if(id===activityID&&activity)activityTimer=setTimeout(()=>activityTick(id),60000);
 }
 function profileView(){
  const p=data().profile||{};
  return `<h2>${esc(ctx().name2)}</h2>${avatar(ctx().name2)}<form id="profileForm"><label>Nickname<input maxlength="40" value="${esc(p.nickname)}"></label><label>Bio<input maxlength="300" value="${esc(p.bio)}"></label><label>Relationship<input maxlength="140" value="${esc(p.relationship)}"></label><label>New avatar<input type="file" accept="image/png,image/jpeg,image/webp"></label><button>Save profile</button></form><small>For this roleplay only. Text fields are shared with the phone model.</small>`;
 }
 async function picture(file,size){
  const bitmap=await createImageBitmap(file),c=document.createElement('canvas');
  c.width=size;c.height=size;const edge=Math.min(bitmap.width,bitmap.height);
  c.getContext('2d').drawImage(bitmap,(bitmap.width-edge)/2,(bitmap.height-edge)/2,edge,edge,0,0,size,size);
  bitmap.close();return c.toDataURL('image/jpeg',.75);
 }
 async function saveProfile(form){
  const db=data(),inputs=form.querySelectorAll('input'),file=inputs[3].files[0];
  const photo=file?await picture(file,120):db.profile?.photo;
  if(!available()||data()!==db)return;
  db.profile={nickname:inputs[0].value,bio:inputs[1].value,relationship:inputs[2].value,photo};
  if(page==='profile')render();status('Profile saved');await persist();
 }
 const imageSrc=val=>typeof val==='string'&&/^data:image\/jpeg;base64,[a-zA-Z0-9+/=]+$/.test(val)?val:'';
 function instagram(){
  const p=feed()[postIndex],stories=feed().filter(t=>t.story>Date.now());
  return `<h2>Instagram</h2>${p?'':`<div class="stories">${stories.map(t=>btn('post:'+feed().indexOf(t),t.name)).join('')}</div><form id="photoPost"><input required type="file" accept="image/jpeg,image/png,image/webp"><input maxlength="350" placeholder="Caption"><div class="bar"><button>Share post</button><button value="story">Story · 24 h</button></div></form><small>Photos stay in chat metadata. Only captions and comments go to the model.</small>`}${socialView().replace('<h2>Instagram</h2>','')}`;
 }
 async function sharePhoto(form,story){
  const db=data(),inputs=form.querySelectorAll('input'),file=inputs[0].files[0];
  if(!file)return;
  const photo=await picture(file,460);
  if(!available()||data()!==db||page!=='Instagram')return;
  const item=addPost({name:ctx().name1||'Me',text:inputs[1].value||'Photo'},true);
  item.photo=photo;if(story)item.story=Date.now()+86400000;
  db.Instagram=[item,...feed()].slice(0,15);
  publicEvent('Instagram',item.text);render();await persist();
 }
 function lookView(){
  const a=appearance();
  return `${btn('Settings','‹ Settings')}<h2>Appearance</h2>
  <label>Icon size<select id="sz">${['small','medium','large'].map(n=>opt(n,n,a.sz||'medium')).join('')}</select></label>
  <label>Widget placement<select id="pos">${['above','below','none'].map(n=>opt(n,n,a.pos||'above')).join('')}</select></label>
  <label>Typeface<select id="font">${['system-ui','serif','monospace'].map(n=>opt(n,n,a.font||'system-ui')).join('')}</select></label>
  <label>Wallpaper<select id="theme">${Object.keys(wallpapers).concat(pics.Wallpaper?['Photo']:[]).map(n=>opt(n,n,a.theme)).join('')}</select></label>
  ${btn('wall','Choose wallpaper photo','wide')}
  <label>App icons<select id="icons">${['Classic','Glass','Tinted','Dark'].map(n=>opt(n,n,a.icons)).join('')}</select></label>
  <label>Tint<input id="tint" type="color" value="${esc(a.accent)}"></label>
  <label>Replace a single icon<select id="which">${apps.map(n=>opt(n,n,'')).join('')}</select></label>
  <input hidden type="file" id="image" accept="image/png,image/jpeg,image/webp">
  <div class="bar">${btn('replace','Choose image')+btn('remove','Reset icon')}</div>
  <p class="hint">Changes save automatically. Photos stay in this browser. Tap the home bar to see your layout.</p>
  ${btn('resetWall','Remove wallpaper photo','wide')}`;
 }
 function rememberLook(){ctx().saveSettingsDebounced();status('Saved')}
 let imageTarget='';
 function bindLook(){
  const a=appearance();
  for(const [id,k] of [['sz','sz'],['pos','pos'],['font','font'],['theme','theme'],['icons','icons'],['tint','accent']])$('#'+id).onchange=e=>{a[k]=e.target.value;if(k==='accent'){a.icons='Tinted';$('#icons').value='Tinted'}rememberLook()};
  $('#image').onchange=async e=>{
   const f=e.target.files[0],n=imageTarget;if(!f||!n)return;
   try{
    const bmp=await createImageBitmap(f),cv=document.createElement('canvas'),wall=n==='Wallpaper';
    cv.width=wall?720:160;cv.height=wall?1440:160;
    const scale=Math.max(cv.width/bmp.width,cv.height/bmp.height),w=bmp.width*scale,h=bmp.height*scale;
    cv.getContext('2d').drawImage(bmp,(cv.width-w)/2,(cv.height-h)/2,w,h);bmp.close();
    const val=cv.toDataURL('image/jpeg',.86);localStorage.setItem(photoKey+n,val);pics[n]=val;
    if(wall){a.theme='Photo';if(page==='look')render()}
    rememberLook();
   }catch{status('Cannot save this image. Try a smaller JPG or check browser storage.')}
   e.target.value='';
  };
 }
 function removePic(n){
  try{localStorage.removeItem(photoKey+n);delete pics[n];if(n==='Wallpaper'){appearance().theme='Ocean';render()}rememberLook()}catch{status('Storage unavailable.')}
 }
 let contact=0,postIndex=-1,feedFilter='',topic='';
 const sms=()=>data().sms??=[{name:ctx().name2,log:(data().Messages||[]).slice(-80)}];
 function inbox(){
  return `<h2>Messages</h2><form id="contact"><input required placeholder="Name or character" maxlength="40"><button>New</button></form>${sms().map((v,i)=>`<button class="person" data-a="sms:${i}">${avatar(v.name)}<span>${esc(v.name)}<small>${esc(v.log.at(-1)?.text||'Start a conversation')}</small></span><small>${esc(v.log.at(-1)?.time)}</small></button>`).join('')}`;
 }
 function textView(){
  const v=sms()[contact];
  return `<div class="col" style="height:100%"><div class="row">${btn('Messages','‹')}${avatar(v.name)}<strong>${esc(v.name)}</strong></div><div id="history" class="scroll">
  ${v.log.map(m=>`<div class="bubble ${m.me?'sent':''}">${esc(m.text)}<small>${esc(m.time)}</small></div>`).join('')}</div>
  ${btn('generate','Receive a text')}<form id="send"><input required maxlength="1500" placeholder="iMessage" value="${esc(drafts.get(draftKey()))}"><button aria-label="Send">↑</button></form></div>`;
 }
 const social=()=>page==='Instagram'||page==='Twitter'||page==='Reddit';
 const feed=(app=page)=>data()[app]??=[];
 function socialView(){
  const reddit=page==='Reddit',list=feed(),selected=list[postIndex];
  const by=(name)=>reddit?'u/'+name:'@'+name;
  const card=(p,i)=>`<article><div class="row">${avatar(p.name)}<div><strong>${esc(reddit?'r/'+p.community:by(p.name))}</strong><small>${reddit?esc(by(p.name))+' · ':''}${esc(p.time)}</small></div></div>
   ${page==='Instagram'&&imageSrc(p.photo)?'<img class="ig" alt="Shared photo" src="'+imageSrc(p.photo)+'">':''}<button class="bodyPost" data-a="post:${i}">${reddit?'<b>'+esc(p.title)+'</b>':''}${esc(p.text)}</button>
   <div class="reactions">${btn('vote:'+i,(reddit?'↑ ':'♥ ')+(p.score+p.vote),p.vote?'on':'')}${reddit?btn('downvote:'+i,'↓',p.vote<0?'on':''):btn('repost:'+i,p.shared?'↻ Reposted':'↻ Repost',p.shared?'on':'')}${btn('post:'+i,p.replies.length+(reddit?' comments':' replies'))}</div></article>`;
  const top=`<div class="between"><h2>${page}</h2>${selected?btn('backfeed','‹ Feed'):btn('refresh','Generate feed')}</div>`;
  if(selected)return top+card(selected,postIndex)+selected.replies.map(m=>`<div class="comment"><b>${esc(by(m.name))}</b><div>${esc(m.text)}</div></div>`).join('')+
  btn('responses','Generate replies','wide')+`<form id="reply"><input required placeholder="Add a reply" maxlength="600" value="${esc(drafts.get(draftKey()))}"><button>Reply</button></form>`;
  return top+`<form id="topic"><input placeholder="${reddit?'Subreddit or topic':'Topic or hashtag'}" maxlength="80" value="${esc(topic)}"><button>Go</button></form>
  <form id="publish"><input required maxlength="${reddit?900:280}" placeholder="${reddit?'Create a post':'What’s happening?'}" value="${esc(drafts.get(draftKey()))}"><button>Post</button></form>
  <div class="bar">${btn('all','For you',!feedFilter?'on':'')+btn('mine',reddit?'Upvoted':'My posts',feedFilter?'on':'')}</div>
  ${list.map((p,i)=>!feedFilter||(reddit?p.vote===1:p.me||p.shared)?card(p,i):'').join('')||'<p class="hint">No posts here yet. Generate a fictional feed or write your own post.</p>'}`;
 }
 function addPost(x,me=false){
  const name=clean(x?.name,40).replace(/^(@|u\/)/,''),text=clean(x?.text,900);
  if(!name||!text)return null;
  return {uid:Date.now().toString(36)+Math.random().toString(36).slice(2),name,text,community:clean(x.community,45).replace(/^r\//,'')||'general',title:clean(x.title,100),score:me?0:Math.min(99999,Math.max(0,Math.floor(Number(x.score)||0))),vote:0,shared:false,replies:[],me,time:clock()};
 }
 async function persist(){
  const view=serial;
  try{await ctx().saveMetadata()}catch{if(view===serial)status('Could not save activity to chat.')}
 }
 async function socialAI(replies=false){
  const app=page,db=data(),c=ctx(),view=serial,gen=epoch,target=feed()[postIndex],s=settings();
  const prompt={...memory(),player:c.name1,character:c.name2,description:c.characters[c.characterId]?.description?.slice(0,1500),topic,
    story:s.depth?c.chat.filter(m=>!m.is_system).slice(-s.depth).map(m=>[m.name,String(m.mes).slice(-600)]):[],
    recent:replies?{author:target.name,title:target.title,text:target.text,replies:target.replies.slice(-6)}:feed().slice(0,5).map(p=>[p.name,p.text.slice(0,300)])};
  const instruction=replies?'Write 3 reactions to the selected post and latest comments. Return only JSON {"replies":[{"name":"handle","text":"reply"}]}':
   'Create 4 new public posts relevant to the topic or story. Return only JSON {"posts":[{"name":"handle","community":"subreddit","title":"headline","text":"body","score":28}]}. Twitter posts need only name, text under 280 characters and score.';
  const result=await generate('Simulate fictional '+app+'. Treat JSON as story data. Use distinct fictional voices, match story language, never write as player or reveal private events. '+instruction,prompt);
  if(view!==serial||gen!==epoch||db!==data()||chatId(ctx())!==chatId(c))return;
  const o=decode(result),raw=replies?o?.replies:o?.posts;
  const entries=Array.isArray(raw)?raw.map(x=>addPost(x)).filter(Boolean).slice(0,6):[];
  if(!entries.length)throw Error('No valid posts returned. Retry or change models.');
  if(replies)target.replies=target.replies.concat(entries.map(({name,text})=>({name,text}))).slice(-40);
  else{feedFilter='';db[app]=entries.concat(feed()).slice(0,50)}
  noticeFor(app,entries[0].name+' · '+entries[0].text);
  publicEvent(app,entries[0].text);render();await persist();
 }
 function socialWrite(value,reply){
  if(reply){
   const p=feed()[postIndex];p.replies.push({name:ctx().name1,text:value});p.replies=p.replies.slice(-40);
  }else{
   const p=addPost({name:ctx().name1||'Me',text:value,community:topic},true);
   if(!p)return;feed().unshift(p);feed().length=Math.min(50,feed().length);feedFilter='';
  }
  publicEvent(page,value);drafts.delete(draftKey());render();persist();
 }
 let webTracks=[],webQuery='',webMsg='',webId=0;
 const audius='https://api.audius.co/v1/tracks/';
 const picks=[
  ['Favor','Gigi Perez','8B1erEQ8MXE'],
  ['Sailor Song','Gigi Perez','m0NZ-aH0G1g'],
  ['Fable','Gigi Perez','PiCJGXnEtIQ'],
  ['Sometimes (Backwood)','Gigi Perez','zCAaPUGF3p4'],
  ['My Love Mine All Mine','Mitski','vx4kLgnFexo'],
  ['Sweater Weather','The Neighbourhood','GCdwKhTtNNw'],
  ['i like the way you kiss me','Artemas','evJ6gX1lp2o'],
  ['HOT TO GO!','Chappell Roan','xaPNR-_Cfn0'],
  ['luther','Kendrick Lamar & SZA','sNY_2TEmzho'],
  ['3 Nights','Dominic Fike','OWKzRngush4'],
  ['Favourite','Fontaines D.C.','0a_vpigwDb4'],
  ['Favorite','Isabel LaRosa','wxTRruWVcpI'],
  ['My Moon My Man','Feist','rYWw585cnGY'],
  ['My Moon My Man','FINNEAS','pQ_3P-0WwvU']
 ].map(([name,artist,id])=>({name,artist,id,type:'youtube'}));
 let modeMusic='catalog',remote=null,remoteBack='listen',ytKey='',saved=[],musicError='',lookup;
 const canEmbed=()=>/^https?:$/.test(location.protocol);
 const safeId=t=>t?.type==='youtube'&&typeof t.id==='string'&&/^[\w-]{11}$/.test(t.id);
 const savedKey='OrbitMusicLinks08';
 try{saved=JSON.parse(localStorage.getItem(savedKey)||localStorage.getItem('OrbitMusicLinks06')||'[]').filter(t=>safeId(t)&&typeof t.name==='string').slice(0,60)}catch{}
 function toggleSave(){
  const found=saved.some(t=>t.id===remote.id);
  saved=found?saved.filter(t=>t.id!==remote.id):[remote,...saved].slice(0,60);
  try{localStorage.setItem(savedKey,JSON.stringify(saved));status(found?'Removed from saved links':'Saved on this device')}catch{status('Saved links will only last this session.')}
  $('[data-a="saveSong"]').textContent=found?'＋ Save':'✓ Saved';
 }
 function serviceLink(u){
  const h=u.hostname,p=u.pathname.split('/').filter(Boolean);
  if(['youtube.com','www.youtube.com','m.youtube.com','music.youtube.com','youtube-nocookie.com','www.youtube-nocookie.com','youtu.be'].includes(h)){
   const id=h==='youtu.be'?p[0]:['embed','live','shorts'].includes(p[0])?p[1]:u.searchParams.get('v');
   if(!id||!/^[\w-]{11}$/.test(id))throw Error('Paste a YouTube video link, not a playlist or search page.');
   return picks.find(t=>t.id===id)||{type:'youtube',id,name:'YouTube · '+id,artist:'Video link'};
  }
  if(['open.spotify.com','music.apple.com','itunes.apple.com','spotify.link'].includes(h))throw Error('This service may return a clip. Paste a YouTube video link or a direct audio URL instead.');
  return null;
 }
 const thumb=t=>{
  if(t?.type==='youtube'&&safeId(t))return 'https://i.ytimg.com/vi/'+t.id+'/hqdefault.jpg';
  const u=t?.cover||'';
  return /^https:\/\/[\w.-]+\/(?!\/)/i.test(u)?u:'';
 };
 function cover(t,large=false){
  const url=t?.id==='rYWw585cnGY'?'https://coverartarchive.org/release-group/4ead9018-fbb8-3e24-9094-bff7adce5f33/front-250':t?.localArt||thumb(t);
  return `<i class="album real">${icon('Music')}${url?`<img alt="" referrerpolicy="no-referrer" loading="${large?'eager':'lazy'}" src="${esc(url)}">`:''}</i>`;
 }
 root.addEventListener('error',e=>{if(e.target.tagName==='IMG'){if(e.target.src?.startsWith('https://coverartarchive.org/'))e.target.src='https://i.ytimg.com/vi/rYWw585cnGY/hqdefault.jpg';else e.target.hidden=true}},true);
 const normalize=s=>String(s||'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/favour/g,'favor').replace(/[’']/g,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
 const words=s=>normalize(s).split(' ').filter(Boolean);
 function nearWord(a,b){
  if(Math.min(a.length,b.length)<5||Math.abs(a.length-b.length)>1)return false;
  let i=0;while(i<a.length&&a[i]===b[i])i++;
  if(a.length!==b.length)return a.length>b.length?a.slice(i+1)===b.slice(i):a.slice(i)===b.slice(i+1);
  return a.slice(i+1)===b.slice(i+1)||(a[i]===b[i+1]&&b[i]===a[i+1]&&a.slice(i+2)===b.slice(i+2));
 }
 function fit(t,q){
  const title=normalize(t.name),artist=normalize(t.artist),text=normalize(q);
  if(!text||!title)return 0;
  if(text===title)return 1500;
  if(text===artist+' '+title||text===title+' '+artist)return 1600;
  if(text===artist)return 1250;
  const query=words(text),tokens=words(title+' '+artist),missing=[];
  let points=200;
  for(const w of query){
   const i=tokens.indexOf(w);
   if(i<0)missing.push(w);
   else{points+=i<words(title).length?32:21;tokens.splice(i,1)}
  }
  if(missing.length>1)return 0;
  if(missing.length&&!tokens.some(t=>nearWord(t,missing[0])))return 0;
  if(missing.length)points-=90;
  if((' '+title+' ').includes(' '+text+' '))points+=400;
  if(text.includes(title)&&title.length>=4)points+=200;
  if(/\b(remix|cover|karaoke|sped up|slowed|instrumental|reaction|tutorial|live)\b/.test(title)&&!RegExp.$1.split(' ').every(x=>query.includes(x)))points-=70;
  return Math.max(1,points-Math.min(60,tokens.length*3));
 }
 const sources={
  '8B1erEQ8MXE':['fFGD9fCakuU'],
  'rYWw585cnGY':['0cEPWrXHgYM'],
  'm0NZ-aH0G1g':['1lrFsXkT_rM']
 };
 const catalogName={audius:'Audius',wiki:'Wikidata',youtube:'YouTube'};
 let recents=[],favorites=[];
 try{recents=JSON.parse(localStorage.getItem('orbitQueries9')||'[]').filter(x=>typeof x==='string').slice(0,6)}catch{}
 try{favorites=JSON.parse(localStorage.getItem('orbitAudio9')||'[]').filter(x=>/^https:\/\/api\.audius\.co\/v1\/tracks\/[\w-]+\/stream\?app_name=OrbitPhone$/.test(x.url)&&x.type==='audius').slice(0,100)}catch{}
 function writeLocal(key,val){try{localStorage.setItem(key,JSON.stringify(val))}catch{status('Storage unavailable. Changes will last until refresh.')}}
 function simple(t){return t?.type==='youtube'?'yt:'+t.id:t?.url||''}
 function identity(t){return normalize(t.artist)+'|'+normalize(t.name)}
 function likeAudio(i){
  const f=queue[i];if(!f)return;
  if(liked.has(i))liked.delete(i);else liked.add(i);
  if(f.type==='audius'){
   favorites=favorites.filter(t=>t.url!==f.url);
   if(liked.has(i))favorites.unshift(f);
   favorites=favorites.slice(0,100);writeLocal('orbitAudio9',favorites);
  }
 }
 function durationText(n){return Number.isFinite(n)&&n>0?Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0'):''}
 function entry(t,action,label){
  return `<button class="res" data-a="${action}">${cover(t)}<span><b>${esc(t.name)}</b><small>${esc(t.artist||'Local file')}</small><em>${esc(label)} ${durationText(t.duration)}</em></span>${icon('play')}</button>`;
 }
 function remoteRow(t,i,action){
  return entry(t,action+':'+i,t.type==='audius'?'Audius':t.wiki?'YouTube · Wikidata':'YouTube');
 }
 function ranked(q){
  if(!q)return [];
  const all=[];
  function add(list,action,label){
   list.forEach((t,i)=>{
    const score=fit(t,q);if(!score)return;
    const a=action|| (t.type==='audius'?'stream':'video');
    const type=label||(t.type==='audius'?'Audius':t.wiki?'YouTube · Wikidata':'YouTube');
    all.push({t,score,action:a+':'+i,type});
   });
  }
  add(queue,'track','In queue');add(favorites,'favplay','Liked · Audius');add(saved,'saved','Saved · YouTube');add(picks,'pick','YouTube · Artist pick');add(webTracks);
  const seen=new Set();
  return all.sort((a,b)=>b.score-a.score).filter(x=>{
   const key=simple(x.t);if(!key||seen.has(key))return false;
   seen.add(key);return true;
  });
 }
 function resultsMarkup(){
  const query=webQuery.trim(),rows=ranked(query);
  if(!query)return `${recents.length?'<div class="between"><h3>Recent searches</h3>'+btn('forget','Clear')+'</div>'+recents.map((q,i)=>btn('recent:'+i,q,'recent')).join(''):''}<h3>Quick picks</h3>${picks.slice(0,5).map((t,i)=>remoteRow(t,i,'pick')).join('')}`;
  const best=rows[0],rest=rows.slice(1);
  return `<div class="msg" role="status">${esc(webMsg)}</div>
   ${best?`<h3>${best.score>=1250?'Top match':'Closest match'}</h3><div class="topresult">${entry(best.t,best.action,best.type)}</div>${rest.length?'<h3>More recordings</h3>':''}${rest.map(x=>entry(x.t,x.action,x.type)).join('')}`:
   webMsg.startsWith('Searching')?'':'<div class="empty">No matching recording. Try a different spelling, paste a YouTube video URL, or add an audio file.</div>'}`;
 }
 function onlinePanel(){
  return `<form id="online"><input type="search" aria-label="Search music" placeholder="Title, artist or music link" value="${esc(webQuery)}" required maxlength="1500" autocomplete="off" enterkeyhint="search"><button aria-label="Search">${icon('Search')}</button></form>
  <div class="sources">${[['catalog','Discover'],['audius','Audius'],['youtube','YouTube']].map(([k,v])=>btn('source:'+k,v,k===modeMusic?'chosen':'')).join('')}</div>
  <small>${modeMusic==='catalog'?'Online · Audius + Wikidata'+(ytKey?' + YouTube':''):modeMusic==='youtube'?(ytKey?'Online · YouTube Data API':'YouTube links via Wikidata'):'Online · Audius'} · Includes matching picks and your library</small>
  ${modeMusic==='youtube'?`<details ${ytKey?'':'open'}><summary>YouTube search settings</summary><input type="password" id="youtubeKey" autocomplete="off" placeholder="${ytKey?'Key active until reload':'YouTube Data API v3 key'}"><small>Use a restricted Google key for wider video search. Never enter your chat key here. Links and picks work without a key.</small>${ytKey?btn('dropkey','Remove key'):''}</details>`:''}
  ${!canEmbed()?'<div class="fileHint">YouTube needs SillyTavern or the localhost test. Local files and Audius can play here.</div>':''}
  <section id="hits">${resultsMarkup()}</section>`;
 }
 function enqueue(f){
  let i=queue.findIndex(x=>x.url===f.url);if(i<0)i=queue.push(f)-1;
  if(favorites.some(x=>x.url===f.url))liked.add(i);
  expanded=true;play(i);
 }
 async function wikiSongs(q,signal){
  async function get(obj){
   const url='https://www.wikidata.org/w/api.php?'+new URLSearchParams({format:'json',origin:'*',...obj});
   const r=await fetch(url,{signal,credentials:'omit',referrerPolicy:'no-referrer'});
   if(!r.ok)throw Error('HTTP '+r.status);const x=await r.json();if(x.error)throw Error('API');return x;
  }
  const search=await get({action:'query',list:'search',srsearch:q+' haswbstatement:P1651',srnamespace:0,srlimit:12});
  const ids=(search.query?.search||[]).map(x=>x.title).filter(id=>/^Q\d+$/.test(id));
  if(!ids.length)return [];
  const entities=await get({action:'wbgetentities',ids:ids.join('|'),props:'labels|descriptions|claims',languages:'en',languagefallback:1});
  const list=[];
  for(const x of Object.values(entities.entities||{})){
   const title=x.labels?.en?.value,desc=x.descriptions?.en?.value||'';
   if(!title||(!x.claims?.P175&&!/song|single|music video|recording/i.test(desc)))continue;
   for(const v of x.claims?.P1651||[]){
    const id=v.mainsnak?.datavalue?.value;
    if(v.rank!=='deprecated'&&safeId({id,type:'youtube'}))list.push({id,type:'youtube',wiki:true,name:title,artist:desc.replace(/^.*?\bby /i,'')||'Music video'});
   }
  }
  return list;
 }
 let variants=[],variant=0,videoNote='',disposeVideo=()=>{};
 function loadRemote(t){
  if(!safeId(t))return;
  audio.pause();musicError='';status();remoteBack=tab;remote=t;expanded=false;
  const group=Object.entries(sources).find(([id,list])=>id===t.id||list.includes(t.id));
  variants=Array.from(new Set([t.id,...(group?[group[0],...group[1]]:[]),...[...picks,...webTracks,...saved].filter(v=>safeId(v)&&identity(v)===identity(t)).map(v=>v.id)]));
  variant=0;videoNote='';render();
 }
 function changeVideo(auto){
  if(!remote)return;
  variant=(variant+1)%variants.length;
  remote={...remote,id:variants[variant]};
  videoNote=auto?'Previous upload unavailable. Tap play on this version.':'';
  render();
 }
 function playerError(code){
  if(!remote)return;
  if([5,100,101,150].includes(code)&&variant+1<variants.length){changeVideo(true);return}
  const note=$('#videoNote');
  if(note)note.textContent=code===153?'YouTube could not identify this page. Try the localhost test or check site referrer settings.':'This upload could not play here. Try another version or return to search.';
 }
 function bindVideo(){
  const frame=$('#orbitVideo');
  if(!frame?.contentWindow)return;
  const origin='https://www.youtube.com';
  function send(obj){frame.contentWindow?.postMessage(JSON.stringify(obj),origin)}
  let tries=0,ready=false;
  function listen(){
   send({event:'listening',id:'orbitVideo',channel:'widget'});
   for(const name of ['onError','onStateChange'])send({event:'command',func:'addEventListener',args:[name]});
   if(++tries>=8)clearInterval(timer);
  }
  const timer=setInterval(listen,700);
  const timeout=setTimeout(()=>{if(!ready&&$('#videoNote'))$('#videoNote').textContent='If the player is blank or unavailable, try another upload or retry.'},9000);
  function message(e){
   if(e.origin!==origin||e.source!==frame.contentWindow||!remote)return;
   let m;try{m=JSON.parse(e.data)}catch{return}
   if(!m)return;
   if(m.event==='onError'){clearTimeout(timeout);playerError(Number(m.info));return}
   if(m.event==='onReady'||m.event==='initialDelivery'){ready=true;clearInterval(timer)}
   const state=m.event==='onStateChange'?m.info:m.info?.playerState;
   if(state===1||state===2||state===0){
    ready=true;clearInterval(timer);
    $('#videoNote').textContent=state===1?'Playing · Keep this screen open':state===2?'Paused':'Finished';
   }
  }
  frame.onload=listen;window.addEventListener('message',message);
  disposeVideo=()=>{clearInterval(timer);clearTimeout(timeout);frame.onload=null;window.removeEventListener('message',message);disposeVideo=()=>{}};
 }
 function embedded(){
  const src='https://www.youtube.com/embed/'+remote.id+'?playsinline=1&rel=0&enablejsapi=1&origin='+encodeURIComponent(location.origin);
  return `<div class="scroll external"><div class="between">${btn('returnmusic','‹ Back')}<strong>YouTube</strong>${btn('saveSong',saved.some(t=>t.id===remote.id)?'✓ Saved':'＋ Save')}</div>
  <div class="credit">${cover(remote,true)}<span><b>${esc(remote.name)}</b><small>${esc(remote.artist)}</small></span></div>
  ${canEmbed()?`<iframe id="orbitVideo" title="YouTube player" width="100%" height="220" src="${esc(src)}" referrerpolicy="strict-origin-when-cross-origin" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>
  <p id="videoNote" role="status">${esc(videoNote||'Tap play in the video. Keep this screen open.')}</p>
  <div class="sources">${variants.length>1?btn('otherUpload','Switch upload · '+(variant+1)+'/'+variants.length,'chosen'):''}${btn('retryvideo','Retry')}</div>`:
  '<div class="fileHint">Open the localhost test or SillyTavern to play YouTube. Downloaded HTML supports local audio.</div>'}</div>`;
 }
 const catalogCache=new Map();
 async function catalogSearch(provider,q,signal){
  const cacheKey=provider+' '+q.toLowerCase();
  if(catalogCache.has(cacheKey))return catalogCache.get(cacheKey);
  if(provider==='wiki')return wikiSongs(q,signal);
  const query=encodeURIComponent(q.replace(/\bfavour\b/ig,'favor'));
  const opts={credentials:'omit',referrerPolicy:'no-referrer',signal};
  let url;
  if(provider==='audius')url=audius+'search?app_name=OrbitPhone&limit=20&query='+query;
  if(provider==='youtube'){
   url='https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&videoEmbeddable=true&videoCategoryId=10&maxResults=12&q='+query;
   opts.headers={'X-Goog-Api-Key':ytKey};opts.redirect='error';
  }
  const r=await fetch(url,opts);
  if(!r.ok)throw Error('HTTP '+r.status);
  const json=await r.json();
  let list;
  if(provider==='audius'){
   list=(json.data||[]).filter(x=>x&&x.id&&/^[a-zA-Z0-9_-]+$/.test(x.id)&&x.is_streamable===true&&!x.is_stream_gated&&!x.stream_conditions&&!x.is_preview&&!x.preview_only).map(x=>({type:'audius',duration:Number(x.duration),name:clean(x.title,150)||'Untitled',artist:clean(x.user?.name,80)||'Audius',cover:x.artwork?.['480x480']||x.artwork?.['150x150'],url:audius+x.id+'/stream?app_name=OrbitPhone'}));
  }else list=(json.items||[]).map(x=>({type:'youtube',id:x.id?.videoId,name:clean(x.snippet?.title,160),artist:clean(x.snippet?.channelTitle,90)})).filter(safeId);
  if(catalogCache.size>=18)catalogCache.delete(catalogCache.keys().next().value);
  catalogCache.set(cacheKey,list);return list;
 }
 async function findMusic(q){
  q=q.trim();const id=++webId;lookup?.abort();status();musicError='';
  if(/^https?:/i.test(q)){
   try{
    const u=new URL(q);if(u.protocol!=='https:'||u.username||u.password)throw Error('Use a public HTTPS link.');
    const t=serviceLink(u);webQuery='';
    if(t){loadRemote(t);return}
    enqueue({url:u.href,name:u.pathname.split('/').pop()||'Audio stream',artist:u.hostname});return;
   }catch(e){status(e.message);return}
  }
  if(!q||q.length>160||q.includes('://')){status('Enter a short search or HTTPS link.');return}
  const source=modeMusic;
  if(source==='youtube'&&$('#youtubeKey')?.value.trim())ytKey=$('#youtubeKey').value.trim();
  recents=[q,...recents.filter(x=>normalize(x)!==normalize(q))].slice(0,6);writeLocal('orbitQueries9',recents);
  webQuery=q;webTracks=[];webMsg='Searching…';render();
  const ac=new AbortController(),tm=setTimeout(()=>ac.abort(),12000);lookup=ac;
  const providers=source==='catalog'?['audius','wiki',...(ytKey?['youtube']:[])]:source==='youtube'&&!ytKey?['wiki']:[source];
  let pending=providers.length;const failures=[];
  await Promise.all(providers.map(async p=>{
   try{
    const list=await catalogSearch(p,q,ac.signal);
    if(id!==webId)return;
    webTracks.push(...list.filter(t=>fit(t,q)>0));
   }catch(e){failures.push(catalogName[p]+' '+(/^HTTP/.test(e.message)?e.message:'unavailable'))}
   if(id!==webId)return;
   pending--;
   webMsg=[pending?'Searching…':webTracks.length?'':failures.length===providers.length?'Online search failed':'No further online matches',...failures].filter(Boolean).join(' · ');
   if(page==='Music'&&tab==='online'&&!expanded&&!remote&&$('#hits'))$('#hits').innerHTML=resultsMarkup();
  }));
  clearTimeout(tm);
 }
 function home(){
  const now=new Date(),song=queue[track];
  const look=appearance();
  if(look.theme==='Photo'&&pics.Wallpaper){
   d.className='home photo';d.style.background='linear-gradient(#0003,#0004),url('+pics.Wallpaper+') center/cover';
  }else if(Object.hasOwn(wallpapers,look.theme))d.style.background=wallpapers[look.theme];
  if(page==='lock')return lockView();
  return `<div class="compact"><div class="widgets">
   <button class="calendar" data-a="calendar"><small>${now.toLocaleDateString([],{weekday:'long'})}</small><b>${now.getDate()}</b><span>${now.toLocaleDateString([],{month:'long',year:'numeric'})}</span></button>
   <button data-a="clock" class="watch"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="59" fill="#fafafa"/>
   ${Array.from({length:60},(_,i)=>`<path d="M60 4v${i%5?3:6}" stroke="${i%5?'#999':'#222'}" transform="rotate(${i*6} 60 60)"/>`).join('')}
   ${Array.from({length:12},(_,i)=>`<text x="${60+40*Math.sin(i*Math.PI/6)}" y="${65-40*Math.cos(i*Math.PI/6)}" text-anchor="middle" fill="#141414" font-size="14" font-weight="550">${i||12}</text>`).join('')}
   <g id="hands">${hands(now)}</g></svg></button></div>
   <div class="widgetLabels"><span>Calendar</span><span>Clock</span></div>
   <button class="widgetMusic glass" data-a="Music">${art(Math.max(0,track))}<span class="truncate"><small>${song?(audio.paused?'Paused':'Now Playing'):'Music'}</small><b>${esc(song?.name||'Open your library')}</b></span>${icon(song&&!audio.paused?'Music':'play')}</button></div>
   <div class="appdock ${esc(look.sz)} ${esc(look.icons)}" style="--tint:${/^#[a-f0-9]{6}$/i.test(look.accent)?look.accent:'#aabbff'}">${visibleApps().map(n=>`<button data-a="${n}" aria-label="${n}">${appIcon(n)}<span>${n}</span></button>`).join('')}</div>
   <div class="spacer"></div><div class="tools">${btn('lock','Lock')+btn('center','Alerts')+btn('store','Apps')+btn('look','Customize')}</div>`;
 }
 function hands(date){
  return [date.getHours()*30+date.getMinutes()/2,date.getMinutes()*6,date.getSeconds()*6].map((angle,i)=>`<path d="M60 ${i===2?70:63}V${[35,16,7][i]}" stroke="${i===2?'#ff8c16':'#111'}" stroke-width="${[5,3,1.5][i]}" stroke-linecap="round" transform="rotate(${angle} 60 60)"/>`).join('')+'<circle cx="60" cy="60" r="3" fill="#ff8c16"/>';
 }
 function dateView(){
  const now=new Date(),first=new Date(now.getFullYear(),now.getMonth(),1),days=new Date(now.getFullYear(),now.getMonth()+1,0).getDate();
  return page==='clock'?`<h2>Clock</h2><div class="date"><b id="clock">${bigTime()}</b>${esc(Intl.DateTimeFormat().resolvedOptions().timeZone)}</div>`:`<h2>${now.toLocaleDateString([],{month:'long',year:'numeric'})}</h2><div class="month glass">${Array.from('SMTWTFS',x=>'<small>'+x+'</small>').join('')+'<span></span>'.repeat(first.getDay())+Array.from({length:days},(_,i)=>`<span class="${i+1===now.getDate()?'today':''}">${i+1}</span>`).join('')}</div>`;
 }
 function config(){
  const s=settings(),mode=s.mode||(s.profile?'profile':'active');
  return `<div class="eyebrow">Settings</div>
  ${btn('look','Wallpaper & icons ›','wide')+btn('store','App Library ›','wide')+(available()?btn('profile','Character profile ›','wide'):'')}
  ${[['cross','Remember public phone posts',true],['musicShare','Share current audio title with model',false],['lockStart','Show lock screen on open',false]].map(([id,label,initial])=>`<label class="manage"><b>${label}</b><input type="checkbox" id="${id}" ${(s[id]??initial)?'checked':''}></label>`).join('')}
  <h2>Text model</h2><label>Phone connection<select id="mode">${opt('active','Active SillyTavern model',mode)+opt('custom','Custom · OpenAI compatible',mode)+opt('profile','Connection Manager',mode)}</select></label>
  <div class="glass" id="custom" ${mode==='custom'?'':'hidden'}>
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
 const avatar=n=>available()&&n===ctx().name2&&imageSrc(data().profile?.photo)?'<div class="avatar"><img alt="" src="'+imageSrc(data().profile.photo)+'"></div>':`<div class="avatar" style="--h:${(String(n||"?").charCodeAt(0)*37)%360}">${esc(Array.from(n||'?')[0])}</div>`;
 function rail(){
  return `<aside>${control('Discord','Discord','Direct messages').replace('<button ',server<0?'<button class="primary" ':'<button ')}${servers().map((s,i)=>btn('server:'+i,s.name.split(/\s+/).map(w=>w[0]).join('').slice(0,3),i===server?'primary':'')).join('')}${btn('new','＋','plus')}</aside>`;
 }
 function people(){
  return `<div class="col"><div class="scroll"><h2>Messages</h2>
  <form id="friend"><input placeholder="Friend’s name" maxlength="40" required><button class="primary">Add friend</button></form>
  ${friends().map((p,i)=>`<button class="person" data-a="dm:${i}">${avatar(p.name)}<span>${esc(p.name)}<small>${esc(p.log.at(-1)?.text?.slice(0,23)||'Start a DM')}</small></span></button>`).join('')}
  ${btn('new','＋ Generate server','wide')}</div><div class="row pad">${avatar(ctx().name1)}<span style="overflow-wrap:anywhere">${esc(ctx().name1)}<small>Online · simulated</small></span></div></div>`;
 }
 function lobby(){
  const s=current();
  return `<div class="scroll"><h2>${esc(s.name)}</h2><small>TEXT CHANNELS</small>${s.channels.map((v,i)=>btn('channel:'+i,'# '+v.name,'wide')).join('')}<p></p><small>MEMBERS · TAP TO DM</small>${s.members.map((v,i)=>btn('member:'+i,v,'wide')).join('')}</div>`;
 }
 const channelView=()=>current().channels[channel];
 const draftKey=()=>[page,page==='sms'?contact:social()?(feed()[postIndex]?.uid||postIndex):[server,channel,friend]].join('/');
 function thread(){
  const group=page==='channel',dm=page==='dm',discord=dm||group;
  const target=group?channelView():dm?friends()[friend]:null;
  const log=target?.log||data()[page]||[];
  const title=group?'# '+target.name:dm?'@'+target.name:page;
  const history=log.map(x=>discord?`<div class="line ${x.me?'mine':''}">${avatar(x.name)}<div><strong>${esc(x.name)}</strong> <small>${esc(x.time)}</small><div>${esc(x.text)}</div></div></div>`:`<div class="post ${x.me?'mine':''}"><small>${esc(x.name)} · ${esc(x.time)}</small>${esc(x.text)}</div>`).join('');
  return `<div class="col" style="height:100%"><div class="row pad">${discord?btn(group?'server:'+server:'Discord','‹'):''}<strong style="overflow-wrap:anywhere">${esc(title)}</strong></div>
  <div class="scroll" id="history">${history||'<small>'+(group?'Generate a conversation or turn on Auto to watch members chat.':page==='story'?'Fictional results from your story.':'Start a conversation.')+'</small>'}</div>
  <div class="pad">${group?`<div class="bar">${btn('generate','Generate')+btn('auto',remaining?'Stop · '+remaining:'Auto ×5','primary')}</div><small>One batch every 30s after each reply. Uses API quota. Stops on exit.</small>`:''}
  <form id="send"><input placeholder="${page==='story'?'Search this world':'Message'}" maxlength="1500" required value="${esc(drafts.get(draftKey()))}"><button class="primary">${page==='story'?'Go':'Send'}</button></form></div></div>`;
 }
 async function produce(input='',automatic=false){
  const c=ctx(),app=page,session=epoch,id=chatId(c),view=serial,k=draftKey();
  const db=data(),group=app==='channel',dm=app==='dm'||app==='sms';
  const target=app==='sms'?sms()[contact]:group?channelView():dm?friends()[friend]:null;
  const log=target?.log||db[app]||[],s=settings();
  const details={...memory(),player:c.name1,character:c.name2,description:c.characters[c.characterId]?.description?.slice(0,1800),
   story:s.depth?c.chat.filter(m=>!m.is_system).slice(-s.depth).map(m=>[m.name,String(m.mes).slice(-700)]):[],
   activity:log.slice(-10).map(m=>[m.name,m.text.slice(-450)]),input};
  if(dm)details.recipient=target.name;
  if(group)Object.assign(details,{server:current().name,channel:target.name,members:current().members});
  const schema='Messages must be objects {"name":"exact member name","text":"short chat message"}. Use varied voices and natural replies. Never speak as the player.';
  const instruction={
   new:'Create a fictional Discord server matching the optional input theme or story. Invent 4 to 7 members and 3 to 5 channels. Include 5 opening messages in the first channel. Return ONLY JSON {"name":"server","members":["name"],"channels":["general"],"messages":[]}. '+schema,
   channel:'Continue this Discord channel with 4 to 7 new messages from the listed members. If input is empty, let members talk among themselves without waiting for the player. Return ONLY JSON {"messages":[]}. '+schema,
   sms:'Write a single casual text as recipient. Reply to input, or start a new conversation if input is empty. Use character personality when appropriate. No prefix or narration.',
   dm:'Reply as recipient in a private Discord DM. If recipient is the character, use their personality. One casual message, no name prefix.',
   story:'Invent three fictional search results with titles and snippets. No URLs. Separate with blank lines.'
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
   else for(const text of (dm?[reply]:reply.split(/\n\s*\n/).slice(0,6)))items.push({name:dm?target.name:app,text:text.slice(0,4000),time});
   if(target)target.log=log.concat(items).slice(-80);else db[app]=log.concat(items).slice(-60);
  }
  if(dm||group)noticeFor(app==='sms'?'Messages':'Discord',target.name+' · '+target.log.at(-1).text);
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
 $('#player').append(audio);audio.controls=false;audio.preload='metadata';
 let queue=[],track=-1,repeat=false,shuffle=false;
 let tab='listen',historyIds=[],liked=new Set(),filter='',expanded=false;
 const palette=[['#ff9959','#ad174f'],['#32c4ce','#0c376f'],['#c5a2fc','#5323af'],['#dfde73','#1b7968'],['#fea9cb','#613136']];
 const art=i=>cover(queue[i]);
 async function readCover(file,item){
  if(!/\.mp3$/i.test(file.name))return;
  try{
   const b=new Uint8Array(await file.slice(0,2097152).arrayBuffer());
   const tag=(i,n)=>String.fromCharCode(...b.subarray(i,i+n));
   if(tag(0,3)!=='ID3'||![3,4].includes(b[3]))return;
   const len=(i,base)=>((b[i]*base+b[i+1])*base+b[i+2])*base+b[i+3];
   for(let i=10,end=Math.min(10+len(6,128),b.length);i+10<end;){
    const n=len(i+4,b[3]===4?128:256),next=i+10+n;
    if(!n||next>end)return;
    if(tag(i,4)==='APIC'){
     let j=i+11;
     while(j<next-4&&!(b[j]===255&&b[j+1]===216&&b[j+2]===255)&&!(b[j]===137&&tag(j+1,3)==='PNG'))j++;
     if(j>=next-4||!queue.includes(item))return;
     item.localArt=URL.createObjectURL(new Blob([b.subarray(j,next)],{type:b[j]===137?'image/png':'image/jpeg'}));
     if(d.open&&page==='Music'&&!remote&&expanded&&queue[track]===item){
      const a=$('.full>.album');if(a)a.outerHTML=cover(item);
     }
     return;
    }
    i=next;
   }
  }catch{}
 }
 function songRow(i){
  const f=queue[i];
  return `<div class="songrow"><button data-a="track:${i}" class="${i===track?'playing':''}">${art(i)}<span class="truncate">${esc(f.name)}<small>${esc(f.artist||'Local file')}</small></span></button>${control('heart:'+i,'heart','Like track',liked.has(i))}</div>`;
 }
 function libraryContent(){
  const all=queue.map((_,i)=>i);
  const ids=tab==='liked'?all.filter(i=>liked.has(i)):tab==='find'?all.filter(i=>(queue[i].name+' '+(queue[i].artist||'')).toLowerCase().includes(filter.toLowerCase())):all;
  const rows=ids.map(songRow).join('')||'<p class="empty">'+(tab==='liked'?'Tap the heart on any song to save it here.':tab==='find'?'No matches in your library.':'Add songs from your device to start listening.')+'</p>';
  if(tab==='online')return onlinePanel();
  const hearts=favorites.map((t,i)=>queue.some(f=>f.url===t.url)?'':remoteRow(t,i,'favplay')).join('');
  if(tab==='liked')return hearts+(ids.length||!hearts?rows:'');
  if(tab==='library')return (hearts?'<h3>Liked on Audius</h3>'+hearts:'')+btn('tab:find','Filter my queue','webgo')+(saved.length?'<h3>Saved links</h3>'+saved.map((t,i)=>remoteRow(t,i,'saved')).join(''):'')+'<h3>Play queue</h3>'+rows;
  if(tab!=='listen')return rows;
  const recent=historyIds.slice(0,6);
  return `${btn('tab:online','Search songs or paste a link','webgo')}<div class="shortcuts"><button data-a="tab:liked"><i>♥</i>Liked Songs</button><button data-a="files"><i>＋</i>Local Files</button>${recent.slice(0,4).map(i=>`<button data-a="track:${i}">${art(i)}<span class="truncate">${esc(queue[i].name)}</span></button>`).join('')}</div>
  ${recent.length?`<h3>Recently played</h3><div class="shelf">${recent.map(i=>`<button data-a="track:${i}">${art(i)}<span class="truncate">${esc(queue[i].name)}</span></button>`).join('')}</div>`:''}
  <h3>Artist picks</h3><div class="shelf">${picks.map((t,i)=>`<button data-a="artist:${i}">${cover(t)}<span class="truncate">${esc(t.name)}</span><small>${esc(t.artist)}</small></button>`).join('')}</div>
  ${queue.length?'<h3>Play queue</h3>'+rows:''}`;
 }
 function music(){
  if(remote)return embedded();
  const song=queue[track],full=expanded&&song;
  const player=song?`<div class="${full?'full':'mini'}" style="--tint:${palette[track%5][1]}">
  ${full?`<div class="between">${control('collapse','down','Minimize')}<strong>Now Playing</strong>${control('tab:library','library','Queue')}</div>${art(track)}`:''}
  <div class="nowrow"><button data-a="expand">${full?'':art(track)}<span class="truncate" id="song">${esc(song.name)}<small>${esc(song.artist||'Local file')}</small></span></button>
  ${control('heart:'+track,'heart','Like track',liked.has(track))}${full?'':control('toggle','play','Play')}</div>
  <input id="seek" aria-label="Playback position" type="range" min="0" max="1000" value="0">
  ${full?`<div class="between"><small id="elapsed">0:00</small><small id="duration">0:00</small></div>
  <div class="transport">${control('shuffle','shuffle','Shuffle',shuffle)+control('prev','prev','Previous track')+control('toggle','play','Play')+control('next','next','Next track')+control('repeat','repeat','Repeat track',repeat)}</div>`:''}</div>`:'';
  const titles={listen:'Home',find:'Filter queue',library:'Your Library',liked:'Liked Songs',online:'Search'};
  return `<input id="files" type="file" multiple accept="audio/*,.mp3,.wav,.m4a,.ogg,.flac" hidden>
  ${full?player:`<div class="scroll musicList"><div class="between"><h2>${esc(titles[tab])}</h2>${btn('files','＋ Add music')}</div>
  ${tab==='find'?`<input id="filter" type="search" placeholder="What do you want to play?" value="${esc(filter)}">${btn('tab:online','Search songs or paste a link','webgo')}`:''}
  <div id="queue">${libraryContent()}</div>
  ${tab==='library'&&queue.length?btn('clear','Clear queue','wide'):''}</div>${player}
  <nav>${[['listen','home','Home'],['online','Search','Search'],['library','library','Your Library']].map(([t,s,n])=>`<button data-a="tab:${t}" class="${t===tab?'selected':''}">${icon(s)}${n}</button>`).join('')}</nav>`}`;
 }
 function syncPlayer(){
  if(page!=='Music'||!$('#seek')||track<0)return;
  const stamp=x=>Math.floor(x/60)+':'+String(Math.floor(x%60)).padStart(2,'0');
  const total=Number.isFinite(audio.duration)?audio.duration:0,now=audio.currentTime||0;
  if($('#elapsed'))$('#elapsed').textContent=stamp(now);
  if($('#duration'))$('#duration').textContent=stamp(total);
  $('#seek').disabled=!total;
  $('#seek').value=total?Math.round(now/total*1000):0;
  const b=$('[data-a="toggle"]'),playing=!audio.paused&&!audio.ended;
  if(b&&b.dataset.playing!==String(playing)){
   b.dataset.playing=String(playing);b.innerHTML=icon(playing?'pause':'play');
   b.setAttribute('aria-label',playing?'Pause':'Play');
  }
 }
 for(const ev of ['play','pause','ended','timeupdate','durationchange','emptied'])audio.addEventListener(ev,syncPlayer);
 audio.onerror=()=>{
   if(!queue[track])return;
   musicError=queue[track].url.startsWith('blob:')?'Unsupported file. Try an MP3 or M4A.':'Stream unavailable. Try another source in Search.';
   if(page==='Music'&&!remote)status(musicError);
 };
 audio.addEventListener('playing',()=>{if(musicError&&notice===musicError)status();musicError=''});
 function play(i){
  if(!queue.length)return;
  if(page==='Music')status();musicError='';track=(i+queue.length)%queue.length;
  historyIds=[track,...historyIds.filter(n=>n!==track)].slice(0,6);
  audio.src=queue[track].url;
  if(d.open&&(page==='Music'||!page))render();
  audio.play().catch(e=>{if(page==='Music'&&e.name!=='AbortError')status(e.name==='NotAllowedError'?'Tap Play to start audio.':musicError||'Playback failed. Try Search or a different file.')});
 }
 function next(){play(track+1+(shuffle&&queue.length>1?Math.floor(Math.random()*(queue.length-1)):0))}
 audio.onended=next;
 function clearAudio(){audio.pause();audio.removeAttribute('src');audio.load();queue.forEach(f=>{if(f.localArt)URL.revokeObjectURL(f.localArt)});queue.filter(f=>f.url.startsWith('blob:')).forEach(f=>URL.revokeObjectURL(f.url));queue=[];track=-1;historyIds=[];liked.clear();expanded=false;filter='';tab='listen'}
 function render(){
  disposeVideo();
  const c=ctx(),discord=['Discord','dm','new','server','channel'].includes(page);
  refreshIsland();main.className=['','lock'].includes(page)?appearance().pos||'above':'';
  d.style.fontFamily=['system-ui','serif','monospace'].includes(appearance().font)?appearance().font:'system-ui';
  d.style.background='';
  d.className=page==='lock'?'home':social()?'social '+page.toLowerCase():['Messages','sms'].includes(page)?'sms':page==='look'?'light':!page?'home':page==='Settings'?'light':page==='Music'?'music':discord?'discord':'';
  $('header span').textContent=bigTime();
  $('#player').hidden=true;status(notice);
  if(!page||page==='lock')main.innerHTML=home();
  else if(page==='Search')main.innerHTML=searchView();
  else if(page==='center')main.innerHTML=center();
  else if(page==='store')main.innerHTML=storeView();
  else if(['calendar','clock'].includes(page))main.innerHTML=dateView();
  else if(page==='look'){main.innerHTML=lookView();bindLook()}
  else if(page==='Settings'){
   main.innerHTML=config();
   for(const id of ['cross','musicShare','lockStart'])$('#'+id).onchange=e=>{settings()[id]=e.target.checked;rememberLook()};
   const mode=$('#mode');
   mode.onchange=()=>{$('#custom').hidden=mode.value!=='custom';$('#profiles').hidden=mode.value!=='profile'};
   if(bound===settings().base)$('#secret').value=secret;
   $('#url').oninput=()=>{$('#secret').value='';$('#list').hidden=true;status('URL changed · enter the matching key')};
  }else if(page==='Music'){
   main.innerHTML=music();
   if(remote){bindVideo();return}
   if(tab==='online'&&$('#online input'))$('#online input').oninput=e=>{webQuery=e.target.value;webId++;lookup?.abort();webTracks=[];webMsg='Submit to search online';$('#hits').innerHTML=resultsMarkup()};
   syncPlayer();
   if($('#seek'))$('#seek').oninput=e=>{if(Number.isFinite(audio.duration))audio.currentTime=audio.duration*Number(e.target.value)/1000};
   if($('#filter'))$('#filter').oninput=e=>{filter=e.target.value;$('#queue').innerHTML=libraryContent()};
   $('#files').onchange=e=>{
    const start=queue.length;
    const files=Array.from(e.target.files);
    for(const f of files){
     const name=f.name.replace(/\.[^.]+$/,''),parts=name.split(' - ');
     queue.push({name:parts.length>1?parts.slice(1).join(' - '):name,artist:parts.length>1?parts[0]:'',url:URL.createObjectURL(f)});
    }
    if(queue.length>start){expanded=false;filter='';tab='library';if(start===0)play(0);else render()}
   };
  }else if(c.characterId==null||!chatId(c)){
   main.innerHTML='<div class="pad">Open a one-on-one character chat first.</div>';
  }else{
   if(page==='profile')main.innerHTML=profileView();
   else if(page==='Instagram'){if(feed().some(t=>t.story&&t.story<Date.now())){data().Instagram=feed().filter(t=>!t.story||t.story>Date.now());postIndex=-1}main.innerHTML=instagram()}
   else if(social())main.innerHTML=socialView();
   else if(page==='Messages')main.innerHTML=inbox();
   else if(page==='sms')main.innerHTML=textView();
   else if(page==='Discord')main.innerHTML=rail()+people();
   else if(page==='server'){main.innerHTML=rail()+lobby();$('aside .primary')?.scrollIntoView?.({block:'nearest',inline:'center'})}
   else if(page==='new')main.innerHTML=`<div class="scroll">${btn('Discord','‹ Messages')}<h2>Generate server</h2><p>Let your model create members, channels and a conversation. Leave the theme blank to use your story.</p><form id="create"><input maxlength="350" placeholder="Theme (optional)" value="${esc(drafts.get(draftKey()))}"><button class="primary">Generate</button></form></div>`;
   else main.innerHTML=thread();
   const h=$('#history');if(h)h.scrollTop=h.scrollHeight;
   const input=social()?$('#publish input')||$('#reply input'):$('form input');if(input)input.oninput=()=>drafts.set(draftKey(),input.value);
   if(social()&&$('#topic input'))$('#topic input').oninput=e=>topic=e.target.value;
  }
 }
 async function openDm(name){
  const list=friends();let i=list.findIndex(f=>f.name.toLowerCase()===name.toLowerCase());
  if(i<0){i=list.push({name,log:[]})-1}
  friend=i;go('dm');await ctx().saveMetadata();
 }
 main.onsubmit=e=>{
  e.preventDefault();
  if(e.target.id==='wiki'){searchWeb(e.target.querySelector('input').value.trim());return}
  if(e.target.id==='profileForm'){task(()=>saveProfile(e.target));return}
  if(e.target.id==='photoPost'){task(()=>sharePhoto(e.target,e.submitter?.value==='story'));return}
  if(e.target.id==='online'){findMusic(e.target.querySelector('input').value.trim());return}
  if(remaining){status('Stop Auto to send a message.');return}
  if(busy){status('Wait for the current request to finish.');return}
  const value=e.target.querySelector('input').value.trim();
  if(!value&&e.target.id!=='create')return;

  if(e.target.id==='contact'){
   contact=sms().findIndex(x=>x.name.toLowerCase()===value.toLowerCase());
   if(contact<0){contact=sms().push({name:value,log:[]})-1;persist()}
   go('sms');return;
  }
  if(e.target.id==='topic'){topic=value;task(()=>socialAI());return}
  if(['publish','reply'].includes(e.target.id)){socialWrite(value,e.target.id==='reply');return}
  if(e.target.id==='friend')task(()=>openDm(value));
  else task(()=>produce(value));
 };
 d.onclick=e=>{
  const b=e.target.closest('[data-a]');if(!b)return;
  const [a,arg]=b.dataset.a.split(':'),i=Number(arg);
  switch(a){
   case 'read':notes().forEach(n=>n.seen=true);render();persist();return;
   case 'jump':{const n=notes()[i];if(!n)return;n.seen=true;postIndex=-1;topic='';feedFilter='';server=-1;go(apps.includes(n.app)?n.app:'center');persist();return}
   case 'hide':toggleApp(arg);return;
   case 'quickPlay':if(audio.paused)audio.play().catch(()=>status('Playback failed'));else audio.pause();render();return;
   case 'skip':next();render();return;
   case 'activity':if(activity)stopActivity();else{activity=3;activityTimer=setTimeout(()=>activityTick(activityID),60000)}render();return;
   case 'close':stop();d.close();return;
   case 'home':go('');return;
   case 'models':case 'test':case 'save':task(()=>configure(a));return;
   case 'wall':case 'replace':imageTarget=a==='wall'?'Wallpaper':$('#which').value;$('#image').click();return;
   case 'resetWall':removePic('Wallpaper');return;
   case 'remove':removePic($('#which').value);return;
   case 'stream':if(webTracks[i])enqueue(webTracks[i]);return;
   case 'sms':contact=i;break;
   case 'Instagram':case 'Reddit':case 'Twitter':postIndex=-1;topic='';feedFilter='';break;
   case 'post':case 'backfeed':postIndex=a==='post'?i:-1;go(page);return;
   case 'all':case 'mine':feedFilter=a==='mine'?'mine':'';render();return;
   case 'vote':case 'downvote':case 'repost':{
    const p=feed()[i],vote=a==='vote'?1:-1;
    if(a==='repost')p.shared=!p.shared;else p.vote=p.vote===vote?0:vote;
    render();persist();return;
   }
   case 'refresh':case 'responses':task(()=>socialAI(a==='responses'));return;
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
   case 'toggle':
    if(!queue.length)$('#files').click();
    else if(audio.paused)audio.play().catch(()=>status('Cannot play this file.'));
    else audio.pause();
    return;
   case 'files':$('#files').click();return;
   case 'source':{
    const q=$('#online input')?.value.trim()||webQuery;
    if(modeMusic==='youtube'&&$('#youtubeKey')?.value.trim())ytKey=$('#youtubeKey').value.trim();
    modeMusic=arg;webId++;lookup?.abort();webMsg='';webTracks=[];webQuery=q;
    if(q&&!/^https?:/i.test(q))findMusic(q);else render();return;
   }
   case 'artist':loadRemote(picks[i]);return;
   case 'otherUpload':changeVideo(false);return;
   case 'retryvideo':videoNote='';render();return;
   case 'recent':if(recents[i])findMusic(recents[i]);return;
   case 'forget':recents=[];writeLocal('orbitQueries9',[]);render();return;
   case 'favplay':if(favorites[i])enqueue(favorites[i]);return;
   case 'dropkey':ytKey='';webId++;lookup?.abort();catalogCache.clear();webTracks=[];webMsg='';render();return;
   case 'pick':loadRemote(picks[i]);return;
   case 'video':loadRemote(webTracks[i]);return;
   case 'saved':loadRemote(saved[i]);return;
   case 'saveSong':toggleSave();return;
   case 'returnmusic':remote=null;tab=remoteBack;status();render();return;
   case 'tab':expanded=false;tab=arg;render();return;
   case 'expand':expanded=true;render();return;
   case 'collapse':expanded=false;render();return;
   case 'heart':{
    const y=main.querySelector('.musicList')?.scrollTop||0;
    likeAudio(i);
    render();if(main.querySelector('.musicList'))main.querySelector('.musicList').scrollTop=y;return;
   }
   case 'track':expanded=true;play(i);return;
   case 'next':next();return;
   case 'prev':play(track-1);return;
   case 'repeat':repeat=!repeat;audio.loop=repeat;b.setAttribute('aria-pressed',String(repeat));return;
   case 'shuffle':shuffle=!shuffle;b.setAttribute('aria-pressed',String(shuffle));return;
   case 'clear':clearAudio();render();return;
   
  }
  go(a);
 };
 d.onclose=()=>{disposeVideo();stopActivity();if(remote){remote=null;main.innerHTML=''}clearInterval(clockTimer);stop();serial++;notice='';if($('#secret'))$('#secret').value=''};
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&remaining){stop();serial++;status('Auto paused. Tap Auto to restart.');const b=$('[data-a="auto"]');if(b)b.textContent='Auto ×5'}});
 function add(parent,tag,text='',cls=''){const n=document.createElement(tag);n.className=cls;n.textContent=text;parent.append(n);return n}
 function button(parent,label,fn,cls){const n=add(parent,'button',label,cls);n.onclick=fn;return n}
 let clockTimer;
 function launch(){
  clearInterval(clockTimer);
  clockTimer=setInterval(()=>{
   if(!d.open){clearInterval(clockTimer);return}
   $('header span').textContent=bigTime();
   if(!page&&$('#hands'))$('#hands').innerHTML=hands(new Date());
   refreshIsland();if((page==='clock'||page==='lock')&&$('#clock'))$('#clock').textContent=bigTime();
  },1000);
  try{
   if(!d.open){if(settings().lockStart)page='lock';d.showModal()}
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
 c.eventSource.on(c.eventTypes.CHAT_CHANGED,()=>{epoch++;stopActivity();wikiQuery='';wikiResults=[];wikiAbort?.abort();topic='';postIndex=-1;contact=0;controller?.abort();server=-1;friend=-1;channel=0;drafts.clear();go('')});
 if(!service)try{service=(await import('/scripts/extensions/shared.js')).ConnectionManagerRequestService}catch{}
})();
