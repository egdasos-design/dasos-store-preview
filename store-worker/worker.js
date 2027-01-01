const DZ_JS=`(function(){if(window.top!==window.self)return;var css='html,body{background:#fff!important}.dz-bd{position:fixed;inset:0;background:rgba(0,0,0,.35);opacity:0;pointer-events:none;transition:opacity 800ms ease;z-index:9998}.dz-bd.on{opacity:1;pointer-events:auto}.dz-dr{position:fixed;top:0;bottom:0;width:min(380px,90vw);background:#fff;color:#111;display:flex;flex-direction:column;box-shadow:0 0 40px rgba(0,0,0,.2);z-index:9999;transition:transform 800ms cubic-bezier(.22,1,.36,1),border-radius 800ms ease}.dz-m{left:0;transform:translateX(-100%);border-radius:0 80px 80px 0}.dz-c{right:0;transform:translateX(100%);border-radius:80px 0 0 80px}.dz-m.on,.dz-c.on{transform:translateX(0);border-radius:0}.dz-h{display:flex;align-items:center;justify-content:space-between;padding:20px;border-bottom:1px solid #e5e5e5;font:600 18px system-ui,sans-serif}.dz-x{border:0;background:none;font-size:24px;cursor:pointer;color:#111;width:36px;height:36px;border-radius:999px}.dz-n{display:flex;flex-direction:column;padding:12px;overflow-y:auto}.dz-n a{padding:12px;border-radius:10px;color:#111;text-decoration:none;font:15px system-ui,sans-serif}.dz-n a:hover{background:#f2f2f2}.dz-f{flex:1;width:100%;border:0}@media (prefers-reduced-motion:reduce){.dz-dr,.dz-bd{transition:none}}';var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);var bd=document.createElement('div');bd.className='dz-bd';var links=[['الرئيسية','#home'],['المنتجات','#shop'],['السلة','#cart'],['متابعة الطلب','#track'],['حسابي والمكافآت','#me'],['طلبات الجملة','#wholesale'],['السياسات','#policies'],['اتصل بينا','#contact'],['تسجيل الدخول','#login']];var nav=links.map(function(l){return '<a href="'+l[1]+'">'+l[0]+'</a>'}).join('');var m=document.createElement('aside');m.className='dz-dr dz-m';m.innerHTML='<div class="dz-h"><span>القائمة</span><button class="dz-x" aria-label="إغلاق">&times;</button></div><nav class="dz-n">'+nav+'</nav>';var c=document.createElement('aside');c.className='dz-dr dz-c';c.innerHTML='<div class="dz-h"><span>السلة</span><button class="dz-x" aria-label="إغلاق">&times;</button></div><iframe class="dz-f" src="/#cart" title="السلة"></iframe>';document.body.appendChild(bd);document.body.appendChild(m);document.body.appendChild(c);var cur=null;function shut(){if(!cur)return;cur.classList.remove('on');bd.classList.remove('on');cur=null;var fx=c.querySelector('.dz-f');setTimeout(function(){fx.src='/#cart'},900)}function show(el){shut();el.classList.add('on');bd.classList.add('on');cur=el}bd.addEventListener('click',shut);document.addEventListener('keydown',function(e){if(e.key==='Escape')shut()});m.querySelector('.dz-x').addEventListener('click',shut);c.querySelector('.dz-x').addEventListener('click',shut);m.querySelectorAll('a').forEach(function(a){a.addEventListener('click',shut)});var fr=c.querySelector('.dz-f');fr.addEventListener('load',function(){try{fr.contentWindow.addEventListener('hashchange',function(){var h=fr.contentWindow.location.hash;if(h&&h!=='#cart'){shut();location.hash=h}})}catch(x){}});document.addEventListener('click',function(e){var t=e.target&&e.target.closest?e.target.closest('a,button'):null;if(!t)return;var label=(t.getAttribute('aria-label')||'')+' '+(t.textContent||'');var href=t.getAttribute('href')||'';if(href==='#cart'||/السلة/.test(label)){e.preventDefault();e.stopPropagation();show(c);return}if(/القائمة|☰/.test(label)&&!m.contains(t)&&!c.contains(t)){e.preventDefault();e.stopPropagation();show(m);return}},true)})();`;
const ORIGIN='https://precious-banoffee-74addc.netlify.app',KEY='AIzaSyDlvN0cCLv62ylTRu7eVOrc0SbB4HAYxeo',ADMIN='egdasos@gmail.com';
const CLIENT=`<script>(()=>{const o=window.claude&&claude.use;if(!o)return;claude.use=async n=>n!=='assets'?o(n):{upload:async f=>{const t=await DZFB.auth.currentUser.getIdToken();const r=await fetch('/upload',{method:'POST',headers:{Authorization:'Bearer '+t,'Content-Type':f.type},body:f});if(!r.ok)throw new Error(r.status);return r.json()}}})()</script>`;
const json=(o,s=200)=>new Response(JSON.stringify(o),{status:s,headers:{'Content-Type':'application/json'}});
async function upload(req,env){
 const idToken=(req.headers.get('Authorization')||'').slice(7); if(!idToken)return json({e:'auth'},401);
 const who=await fetch('https://identitytoolkit.googleapis.com/v1/accounts:lookup?key='+KEY,{method:'POST',headers:{'Content-Type':'application/json',Referer:new URL(req.url).origin+'/'},body:JSON.stringify({idToken})});
 if(!who.ok)return json({e:'auth'},401);
 const user=(await who.json()).users[0],admin=(user.email||'').toLowerCase()===ADMIN;
 const type=(req.headers.get('Content-Type')||'').split(';')[0];
 if(!admin&&await limited(req,env,'up',15))return json({e:'rate'},429);
 const ok=admin?/^(image\/(jpeg|png|webp|gif)|video\/(mp4|webm|quicktime))$/:/^image\/(jpeg|png|webp)$/;
 if(!ok.test(type))return json({e:'type'},415);
 const body=await req.arrayBuffer(); if(body.byteLength>(admin?25:8)*1048576)return json({e:'size'},413);
 const key=crypto.randomUUID();
 await env.MEDIA.put(key,body,{metadata:{type},...(admin?{}:{expirationTtl:7776000})});
 return json({url:'/media/'+key});
}
async function notify(req,env){
 const body=await req.text();
 if(body.length>20000)return json({e:'size'},413);
 if(await limited(req,env,'nf',20))return json({e:'rate'},429);
 const self='https://store.dasos-eg.workers.dev';
 let r=await fetch('https://formsubmit.co/ajax/'+ADMIN,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json',Origin:self,Referer:self+'/'},body});
 if(!r.ok){
  let o={};try{o=JSON.parse(body)}catch(e){}
  const fd=new URLSearchParams();
  for(const k in o)fd.set(k,String(o[k]));
  r=await fetch('https://formsubmit.co/'+ADMIN,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded',Accept:'text/html'},body:fd.toString()});
 }
 return json({ok:r.ok,s:r.status},r.ok?200:502);
}
async function media(req,env,key){
 const r=await env.MEDIA.getWithMetadata(key,{type:'arrayBuffer',cacheTtl:3600}); if(!r.value)return new Response('Not found',{status:404});
 const size=r.value.byteLength,h={'Content-Type':r.metadata.type,'Accept-Ranges':'bytes','Cache-Control':'public, max-age=31536000, immutable','X-Content-Type-Options':'nosniff'};
 const m=/^bytes=(\d*)-(\d*)$/.exec(req.headers.get('Range')||'');
 if(m&&(m[1]||m[2])){const a=m[1]?+m[1]:size-+m[2],b=m[1]&&m[2]?Math.min(+m[2],size-1):size-1;
  return new Response(r.value.slice(a,b+1),{status:206,headers:{...h,'Content-Range':'bytes '+a+'-'+b+'/'+size}});}
 return new Response(r.value,{headers:h});
}
async function limited(req,env,kind,max){const r=await env.STOCK.get(env.STOCK.idFromName('main')).fetch('https://do/',{method:'POST',body:JSON.stringify({op:'rate',k:kind+':'+(req.headers.get('CF-Connecting-IP')||''),max})});return (await r.json()).over}
function secure(res){const h=new Headers(res.headers);h.set('Strict-Transport-Security','max-age=31536000');h.set('X-Content-Type-Options','nosniff');h.set('Referrer-Policy','strict-origin-when-cross-origin');h.set('Content-Security-Policy',"frame-ancestors 'self'; object-src 'none'; base-uri 'self'");h.set('Permissions-Policy','camera=(), microphone=(), geolocation=()');return new Response(res.body,{status:res.status,headers:h})}
export default { async fetch(req,env){const u=new URL(req.url);if(u.pathname==='/dasos-drawers.js')return new Response(DZ_JS,{headers:{'Content-Type':'application/javascript; charset=utf-8','Cache-Control':'public, max-age=300'}});if(u.protocol==='http:'){u.protocol='https:';return Response.redirect(u,301)}return secure(await handle(req,env))}};
async function handle(req,env) {
 const u=new URL(req.url);
 if(u.pathname==='/upload'&&req.method==='POST')return upload(req,env);
 if(u.pathname==='/notify'&&req.method==='POST')return notify(req,env);
 if(u.pathname==='/stock'||u.pathname==='/stock/order')return stock(req,env,u);
 if(req.method!=='GET'&&req.method!=='HEAD')return new Response('Method not allowed',{status:405});
 if(u.pathname.startsWith('/media/'))return media(req,env,u.pathname.slice(7));
 return env.ASSETS.fetch(req);
}
async function who(req){const t=(req.headers.get('Authorization')||'').slice(7);if(!t)return null;const r=await fetch('https://identitytoolkit.googleapis.com/v1/accounts:lookup?key='+KEY,{method:'POST',headers:{'Content-Type':'application/json',Referer:new URL(req.url).origin+'/'},body:JSON.stringify({idToken:t})});return r.ok?{...(await r.json()).users[0],token:t}:null}
async function stock(req,env,u){
 const call=b=>env.STOCK.get(env.STOCK.idFromName('main')).fetch('https://do/',{method:'POST',body:JSON.stringify(b)});
 if(req.method==='GET')return call({op:'all'});
 const user=await who(req);if(!user)return json({e:'auth'},401);
 const b=await req.json();
 if(req.method!=='PUT'&&await limited(req,env,'ord',10))return json({e:'rate'},429);
 if(req.method==='PUT'){if((user.email||'').toLowerCase()!==ADMIN)return json({e:'admin'},403);return call({op:'set',id:String(b.id),map:b.map})}
 const r=await fetch('https://firestore.googleapis.com/v1/projects/egdasos-27e2b/databases/(default)/documents/orders/'+user.localId+'?key='+KEY,{headers:{Authorization:'Bearer '+user.token,Referer:u.origin+'/'}});
 if(!r.ok)return json({e:'read',s:r.status},404);
 const o=((await r.json()).fields||{})[b.no];if(!o)return json({e:'order'},404);
 const items=(o.mapValue.fields.items.arrayValue.values||[]).map(v=>{const f=v.mapValue.fields,g=k=>(f[k]||{}).stringValue||'';return{pid:g('pid'),cn:g('cn'),s:g('s'),q:Math.max(0,+((f.q||{}).integerValue||0))}});
 return call({op:'order',no:user.localId+':'+b.no,items});
}
export class Stock{constructor(s){this.s=s}async fetch(r){const b=await r.json(),st=this.s.storage,all=(await st.get('all'))||{};
 if(b.op==='rate'){const key='r:'+b.k,h=Math.floor(Date.now()/36e5),v=await st.get(key),n=v&&v.h===h?v.n+1:1;await st.put(key,{h,n});return new Response(JSON.stringify({over:n>b.max}))}
 if(b.op==='set'){if(Object.keys(b.map).length)all[b.id]=b.map;else delete all[b.id];await st.put('all',all)}
 if(b.op==='order'&&!(await st.get('o:'+b.no))){for(const i of b.items){const m=all[i.pid],k=i.cn+'|'+i.s;if(m&&k in m)m[k]=Math.max(0,m[k]-i.q)}await st.put({all,['o:'+b.no]:1})}
 return new Response(JSON.stringify(all),{headers:{'Content-Type':'application/json','Cache-Control':'no-store'}})}}