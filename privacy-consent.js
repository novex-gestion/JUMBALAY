/* Casa Natural privacy v1. Necessary shopping functions never depend on measurement consent. */
(()=>{'use strict';
if(window.CasaPrivacy)return;
const script=document.currentScript, measure=new URLSearchParams(location.search).get('prueba_embudo')!=='1'&&script?.dataset.measure!=='0', ga='G-0KWGE3QME7', ads='', pixel='1551619602829857';
const endpoint='https://panel.tucasaesnatural.com/api/privacy-consent.php', signal='casa_privacy_changed_v1';
let state={chosen:false,analytics:false,marketing:false}, ready=false, pending=false, box, status, opener;
let googleLoaded=false, gaConfigured=false, adsConfigured=false, metaLoaded=false;
let resolveReady;const readyPromise=new Promise(r=>resolveReady=r);
const allowed=category=>ready&&state.chosen&&measure&&(category!=='marketing'||script?.dataset.marketing!=='0')&&state[category]===true;
window.dataLayer=window.dataLayer||[];
const rawGtag=function(){window.dataLayer.push(arguments);};
rawGtag('consent','default',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
window['ga-disable-'+ga]=true;
window.gtag=function(){
 const args=Array.from(arguments), cmd=args[0], target=cmd==='get'||cmd==='config'?args[1]:args[2]?.send_to||ga;
 if(cmd==='consent')return; // Only this module owns consent transitions.
 const category=String(target).startsWith('AW-')?'marketing':'analytics';
 if(!allowed(category))return;
 rawGtag.apply(null,args);
};
// Meta's standard queue, with an explicit gate retained after the SDK loads.
const fb=function(){if(!allowed('marketing'))return;if(fb.callMethod)fb.callMethod.apply(fb,arguments);else fb.queue.push(arguments);};
fb.push=fb;fb.loaded=true;fb.version='2.0';fb.queue=[];window.fbq=window._fbq=fb;
function clearCookies(){
 const names=document.cookie.split(';').map(c=>c.trim().split('=')[0]);
 for(const name of names){if((!state.analytics&&/^_ga(?:_|$)|^_gid$|^_gat/.test(name))||(!state.marketing&&/^_fb[pc]$|^_gcl_/.test(name))){
  for(const domain of ['',location.hostname,'.tucasaesnatural.com','tucasaesnatural.com'])document.cookie=name+'=; Max-Age=0; Path=/; SameSite=Lax'+(domain?'; Domain='+domain:'')+'; Secure';
 }}
}
function load(src){const s=document.createElement('script');s.async=true;s.src=src;document.head.append(s);}
function update(next){
 state={chosen:next.chosen===true,analytics:next.analytics===true,marketing:next.marketing===true,expires:Number(next.expires)||0};ready=true;
 window['ga-disable-'+ga]=!allowed('analytics');
 rawGtag('consent','update',{analytics_storage:allowed('analytics')?'granted':'denied',ad_storage:allowed('marketing')?'granted':'denied',ad_user_data:allowed('marketing')?'granted':'denied',ad_personalization:allowed('marketing')?'granted':'denied'});
 clearCookies();
 if(allowed('marketing')&&!metaLoaded&&new URLSearchParams(location.search).get('meta_debug')!=='1'){
  metaLoaded=true;fb('consent','grant');fb('init',pixel);fb('trackSingle',pixel,'PageView');load('https://connect.facebook.net/en_US/fbevents.js');
 }else if(metaLoaded){if(allowed('marketing'))fb('consent','grant');else{fb.queue=[];if(fb.callMethod)fb.callMethod('consent','revoke');}}
 if(measure&&state.analytics){
  if(!googleLoaded){googleLoaded=true;rawGtag('js',new Date());load('https://www.googletagmanager.com/gtag/js?id='+(state.analytics?ga:ads));}
  // No query strings: account, checkout and private order links must never leak tokens.
  const clean={page_location:location.origin+location.pathname,page_referrer:'',allow_google_signals:state.marketing,allow_ad_personalization_signals:state.marketing};
  // Only known paid Meta labels on public landing pages. Never forward raw URLs or identifiers.
  const tags=new URLSearchParams(location.search);
  const source=(tags.get('utm_source')||'').toLowerCase();
  const medium=(tags.get('utm_medium')||'').toLowerCase();
  const campaign=(tags.get('utm_campaign')||'').toLowerCase();
  if (/^\/(?:index\.html|combos\.html|productos\/[a-z0-9-]+\/(?:index\.html)?)?$/.test(location.pathname) &&
      /^(meta|ig|fb|facebook|instagram|facebook_ads|meta_ads)$/.test(source) &&
      /^(paid|paid[s_ -]?social|ads?|cpc|ppc|cpm|pauta|paid_media|social_paid)$/.test(medium)) {
    clean.campaign_source=source;
    clean.campaign_medium='paid_social';
    if (campaign==='cn_cuotas_fiestas') clean.campaign_name=campaign;
  }
  if(state.analytics&&!gaConfigured){gaConfigured=true;rawGtag('config',ga,clean);}
  if(ads&&state.marketing&&!adsConfigured){adsConfigured=true;rawGtag('config',ads,clean);}
 }
 if(box){box.querySelector('[name="analytics"]').checked=state.analytics;box.querySelector('[name="marketing"]').checked=state.marketing;}
 document.dispatchEvent(new CustomEvent('casa:privacy-change',{detail:{analytics:state.analytics,marketing:state.marketing}}));
}
async function request(method,body){
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),7000);
 try{const r=await fetch(endpoint,{method,priority:'high',credentials:'include',cache:'no-store',headers:body?{'Content-Type':'application/json'}:{},body:body?JSON.stringify(body):undefined,signal:controller.signal});if(!r.ok)throw Error('save');const j=await r.json();if(typeof j.chosen!=='boolean'||typeof j.analytics!=='boolean'||typeof j.marketing!=='boolean')throw Error('data');return j;}finally{clearTimeout(timer);}
}
// Ignore stale reads if a newer choice was made in this or another tab.
let revision=0;
async function sync(){
 const id=++revision;
 try{const next=await request('GET');if(id===revision)update(next);}
 catch{if(id===revision)update({});}
 finally{resolveReady();if(id===revision&&box)box.hidden=state.chosen;}
}
async function choose(analytics,marketing){
 if(pending)return;++revision;pending=true;box.querySelectorAll('button').forEach(b=>b.disabled=true);status.textContent='Guardando tu elección…';
 // A withdrawal takes effect in this tab immediately, even if the server is unavailable.
 if(!analytics||!marketing)update({...state,analytics:state.analytics&&analytics,marketing:state.marketing&&marketing});
 try{const next=await request('POST',{analytics,marketing});if(!next.chosen||next.analytics!==analytics||next.marketing!==marketing)throw Error('preferences');++revision;update(next);box.hidden=true;status.textContent='';try{localStorage.setItem(signal,String(Date.now()));}catch{}opener.focus({preventScroll:true});}
 catch{status.textContent='No pudimos guardar la elección. La medición quedó desactivada en esta página. Reintentá para actualizar también el servidor.';update({});box.hidden=false;}
 finally{pending=false;box.querySelectorAll('button').forEach(b=>b.disabled=false);}
}
function build(){
 const css=document.createElement('link');css.rel='stylesheet';css.href='https://tucasaesnatural.com/privacy-consent.css?v=compact16';if(!document.querySelector('link[href*=\"privacy-consent.css?v=compact16\"]'))document.head.append(css);
 box=document.createElement('section');box.id='casa-privacy';box.setAttribute('aria-label','Preferencias de cookies');box.className='np-compact';box.hidden=true;
 box.innerHTML='<p id="np-title">Con tu permiso, Google mide visitas y compras, y Meta mide y personaliza anuncios con cookies. <a href="https://tucasaesnatural.com/cookies.html">Más info</a></p><div id="np-settings" hidden><label><input type="checkbox" checked disabled><span>Necesarias <small>Seguridad, cuenta, carrito y tu elección de privacidad. Siempre activas.</small></span></label><label><input type="checkbox" name="analytics"><span>Analítica <small>Google Analytics: visitas, uso de la tienda y medición de compras.</small></span></label><label><input type="checkbox" name="marketing"><span>Publicidad <small>Meta: rendimiento publicitario y personalización.</small></span></label></div><div class="np-actions"><button type="button" data-choice="all">Aceptar todas</button><button type="button" data-choice="necessary">Solo necesarias</button><button type="button" data-choice="configure" aria-controls="np-settings">Personalizar</button><button type="button" data-choice="save" hidden>Guardar elección</button><button type="button" data-choice="close" hidden>Cerrar</button></div><p id="casa-privacy-status" role="status" aria-live="polite"></p>';
 opener=document.createElement('button');opener.id='casa-privacy-open';opener.type='button';opener.textContent='Preferencias de cookies';opener.setAttribute('aria-controls',box.id);
 opener.onclick=()=>{box.hidden=false;configure();box.querySelector('[name="analytics"]').focus();};
 function configure(){
  box.querySelector('[name="analytics"]').checked=state.analytics;
  box.querySelector('[name="marketing"]').checked=state.marketing;
  box.classList.add('np-expanded');
  box.querySelector('#np-settings').hidden=false;box.querySelector('[data-choice="configure"]').hidden=true;box.querySelector('[data-choice="save"]').hidden=false;box.querySelector('[data-choice="close"]').hidden=false;}
 box.addEventListener('click',e=>{const choice=e.target.closest('[data-choice]')?.dataset.choice;if(choice==='all')choose(true,true);if(choice==='necessary')choose(false,false);if(choice==='configure'){configure();box.querySelector('[name="analytics"]').focus();}if(choice==='save')choose(box.querySelector('[name="analytics"]').checked,box.querySelector('[name="marketing"]').checked);if(choice==='close'){box.hidden=true;opener.focus({preventScroll:true});}});
 box.addEventListener('keydown',e=>{if(e.key==='Escape'){box.hidden=true;opener.focus({preventScroll:true});}});
 document.body.append(box);
 // Keep preferences accessible without a floating control over WhatsApp or the cart.
 opener.style.cssText='position:static;inset:auto;z-index:auto;display:block;width:auto;min-height:44px;margin:8px 0;padding:10px 0;border:0;border-radius:0;background:transparent;color:inherit;box-shadow:none;font:inherit;font-size:13px;text-align:left;text-decoration:underline;cursor:pointer';
 const footer=document.querySelector('footer,[role="contentinfo"]');
 const help=footer&&Array.from(footer.querySelectorAll('nav,section,div')).find(el=>el.querySelector('a[href*="cambios-devoluciones"]')&&!el.querySelector('footer')&&el.querySelectorAll('a').length<10);
 if(footer)(help||footer).append(opener);
 else{const preferences=document.createElement('div');preferences.setAttribute('aria-label','Privacidad');preferences.style.cssText='padding:16px 24px 100px;text-align:left';preferences.append(opener);document.body.append(preferences);}
 status=box.querySelector('#casa-privacy-status');box.querySelector('[name="analytics"]').checked=state.analytics;box.querySelector('[name="marketing"]').checked=state.marketing;if(ready&&!state.chosen)box.hidden=false;
}
window.CasaPrivacy={allowed,ready:readyPromise,open:()=>opener?.click()};
window.addEventListener('storage',e=>{if(e.key===signal){update({});sync();}});
window.addEventListener('pageshow',e=>{if(e.persisted){update({});sync();}});
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',build,{once:true});else build();
sync();
})();


/* Contadores diarios propios. Sin identificador, persistencia ni datos del formulario. */
;(()=>{try{
 const cn=true, q=new URLSearchParams(location.search), path=location.pathname;
 if(q.get('prueba_embudo')==='1'){
   fetch(cn?'https://panel.tucasaesnatural.com/api/embudo-agregado.php':'/api/embudo-agregado.php',{method:'POST',body:'check',credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',redirect:'error'}).then(r=>{document.documentElement.dataset.embudoPrueba=r.status===204?'ok':'error'}).catch(()=>{document.documentElement.dataset.embudoPrueba='error'});return;
 }
 if(window.shopCount16 || document.currentScript?.dataset.measure==='0' ||
    !(cn?['tucasaesnatural.com','www.tucasaesnatural.com']:['www.tiendanocta.online','tiendanocta.online']).includes(location.hostname) ||
    window.nfQuiet || /(?:^|\/)(?:admin|api|staging|qa-|pedido\.php|mi-cuenta|pago-|gracias|prueba)/i.test(path) ||
    ['order','payment_id','collection_id','preview','test','qa','nocta_qa','casa_qa','meta_debug','analytics_debug'].some(k=>q.has(k)&&q.get(k)!=='0') ||
    /(?:test|prueba|_qa)/i.test(q.get('utm_campaign')||'') || /bot\b|crawler|spider|facebookexternalhit|headlesschrome|lighthouse/i.test(navigator.userAgent))return;
 const once=new Set(),url=cn?'https://panel.tucasaesnatural.com/api/embudo-agregado.php':'/api/embudo-agregado.php';
 const count=stage=>{try{
   if(!['page','entry','ad','view','cart','checkout','data','shipping','payment'].includes(stage)||once.has(stage))return;
   if(stage!=='cart')once.add(stage);
   fetch(url,{method:'POST',credentials:'omit',referrerPolicy:'no-referrer',mode:'cors',cache:'no-store',redirect:'error',keepalive:true,body:stage}).catch(()=>{});
 }catch{}};
 window.shopCount16=count;
 function init(){try{
   let same=false;
   try{same=!!document.referrer&&new URL(document.referrer).hostname.replace(/^www\./,'')===location.hostname.replace(/^www\./,'');}catch{}
   const campaign=(q.get('utm_campaign')||'').toLowerCase(),src=(q.get('utm_source')||'').toLowerCase(),medium=(q.get('utm_medium')||'').toLowerCase();
   const ad=/^(nocta_ventas(_v2)?|nocta_club_ventas_web)$/.test(campaign) ||
     (/^(meta|ig|fb|facebook|instagram|facebook_ads|meta_ads)$/.test(src)&&/^(paid|paid[s_ -]?social|ads?|cpc|ppc|cpm|pauta|paid_media|social_paid)$/.test(medium));
   const nav=performance.getEntriesByType?.('navigation')?.[0]?.type;
   const entry=!same&&nav!=='reload'&&nav!=='back_forward';
   count(entry?(ad?'ad':'entry'):'page');
   if(cn?/^\/productos\/[^/]+\/(?:index\.html)?$/.test(path):/^\/producto-[^/]+(?:\.html)?$/.test(path))count('view');
   const check=()=>{try{
     if(cn){
       const page=document.getElementById('checkout-page'), review=page?.querySelector('.checkout-review');
       if(!page||page.hidden||!review||review.hidden||page.querySelector('#checkout-fields')?.hidden)return;
       count('checkout');
       const field=id=>document.getElementById('customer-'+id);
       if(field('name')?.value.trim().length>=2&&/^\d{8,15}$/.test(field('phone')?.value.replace(/\D/g,'')||'')&&field('email')?.validity.valid&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field('email')?.value.trim()||''))count('data');
       if(document.getElementById('delivery-locality')?.value&&/^(?:Envío gratis|Gratis|\$|ARS)/i.test(document.getElementById('shipping-total')?.textContent?.trim()||''))count('shipping');
     }else{
       const form=document.querySelector('select[name=payment_method]')?.form;
       if(!form||!Array.from(form.querySelectorAll('input[name^="cantidad["]')).some(i=>Number(i.value)>0&&Number(i.value)<=Number(i.max||999)))return;
       count('checkout');
       if(['nombre','email','telefono'].every(k=>form.elements[k]?.value.trim()&&form.elements[k].validity.valid))count('data');
     }
   }catch{}};
   const later=()=>queueMicrotask(check);
   for(const ev of ['cn:cart-updated','input','change','submit'])document.addEventListener(ev,later,true);
   window.addEventListener('pageshow',later);window.addEventListener('popstate',later);
   if(cn){const page=document.getElementById('checkout-page');if(page)new MutationObserver(later).observe(page,{attributes:true,subtree:true,attributeFilter:['hidden'],childList:true});}
   check();
 }catch{}}
 if(document.prerendering)document.addEventListener('prerenderingchange',init,{once:true});
 else if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
}catch{}})();
