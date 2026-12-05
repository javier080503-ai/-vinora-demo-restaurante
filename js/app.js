import {loadData, images, fallback, escapeHTML as esc} from './data.js?v=20261204-platform1';
const $ = s => document.querySelector(s);
const original = Object.fromEntries([...document.querySelectorAll('[data-t]')].map(el => [el.dataset.t, el.innerHTML]));
const extra={
 es:{configure:'Por configurar',ingredients:'Ingredientes de ejemplo',copied:'Contraseña copiada.',copyFailed:'No se pudo copiar. Selecciona la contraseña y cópiala manualmente.',details:'Ver detalle',missing:'No encontramos este platillo.',open:'Abrir',loadError:'No se pudo cargar el menú. Abre el sitio mediante un servidor local.',noResults:'Sin resultados. Prueba con otra búsqueda.',quantityExample:'Cantidad ficticia de ejemplo',allCategories:'Todas',categoryLabel:'Categorías del menú',mapOpen:'Abrir mapa',navLabel:'Navegación principal',sectionsLabel:'Secciones',shortcutsLabel:'Accesos rápidos',searchPlaceholder:'Platillos, ingredientes...'},
 en:{ingredients:'Example ingredients',copied:'Password copied.',copyFailed:'Could not copy. Select the password above and copy it manually.',details:'View details',missing:'We could not find this dish.',open:'Open',loadError:'The menu could not be loaded. Use a local web server.',noResults:'No results. Try another search.',quantityExample:'Fictional example portion',allCategories:'All',categoryLabel:'Menu categories',mapOpen:'Open map',navLabel:'Main navigation',sectionsLabel:'Sections',shortcutsLabel:'Quick links',searchPlaceholder:'Dishes, ingredients...',searchLabel:'Search the menu',homeGreeting:'A place to<br><em>savor together.</em>',homeMenuLabel:'FLAVORS OF THE HOUSE',homeMenu:'Explore our menu',homeMenuText:'Discover something delicious.',homePromoLabel:'MADE FOR SHARING',homeAboutLabel:'OUR STORY',homeAbout:'Meet us',locationShort:'Location'}
};
const piece={es:'piezas',en:'pieces',fr:'pièces',it:'pezzi'};
let data, dictionaries={}, links={}, premium={ui:{},promotions:{}}, refinement={}, rating=0, lastDetailHref='', lang='es', category, route='inicio', dishId='', query='';
try { const saved=localStorage.getItem('vinora-language');if(['es','en','fr','it'].includes(saved))lang=saved; } catch {}
const t=key=>refinement[lang]?.[key]??premium.ui?.[lang]?.[key]??(lang==='es'?(original[key]??extra.es[key]??key):(dictionaries[lang]?.ui?.[key]??extra[lang]?.[key]??extra.en[key]??original[key]??key));
const money=n=>Number(n).toLocaleString(({es:'es-MX',en:'en-US',fr:'fr-FR',it:'it-IT'})[lang],{maximumFractionDigits:2});
function categoryName(c){return c[lang]||dictionaries[lang]?.categories?.[c.id]||c.es;}
function field(p,key){const idx={name:0,description:1,ingredients:2}[key];return p[key]?.[lang]??dictionaries[lang]?.products?.[p.id]?.[idx]??p[key]?.es??'';}
function promotionField(p,key){const idx=key==='title'?0:1;return p[key]?.[lang]??dictionaries[lang]?.promotions?.[p.id]?.[idx]??p[key]?.es??'';}
function quantity(p){const value=p.quantity;return value?(value==='3'?`3 ${piece[lang]}`:value):'';}
function photo(p){return `<img src="${esc(p.photoUrl || images[p.image] || fallback)}" alt="" loading="lazy">`;}
function imageFallbacks(root){root.querySelectorAll('img').forEach(img=>img.addEventListener('error',()=>{if(!img.src.endsWith('/food-fallback.svg'))img.src=fallback;}));}
function safeLink(key){try{const url=new URL(links[key]);if(!['https:','http:'].includes(url.protocol))return '';if(key==='reviews'&&!/(^|.)google.(com|[a-z]{2}|com.[a-z]{2})$|^maps.app.goo.gl$|^g.page$/i.test(url.hostname))return '';return url.href;}catch{return '';}}
function renderLinks(){
 const names=[['instagram','Instagram'],['facebook','Facebook'],['tiktok','TikTok'],['whatsapp','WhatsApp']];
 $('#social-list').innerHTML=names.map(([id,name])=>{const href=safeLink(id);return href?`<a href="${esc(href)}" target="_blank" rel="noopener noreferrer"><span class="social-identity"><img src="./images/social/${esc(id)}.svg" alt="" width="34" height="34">${esc(name)}</span><small>${esc(t('open'))} ↗</small></a>`:`<div><span class="social-identity"><img src="./images/social/${esc(id)}.svg" alt="" width="34" height="34">${esc(name)}</span><small>${esc(t('configure'))}</small></div>`;}).join('');
 const email=typeof links.email==='string'?links.email.trim():'';if(/^[^s@<>]+@[^s@<>]+.[^s@<>]+$/.test(email))$('#social-list').insertAdjacentHTML('beforeend',`<a href="mailto:${encodeURIComponent(email)}"><span class="social-identity">✉ ${esc(email)}</span><small>${esc(t('open'))} ↗</small></a>`);
for(const [id,key,label] of [['maps','mapPending',t('mapOpen')],['whatsapp','whatsappPending','WhatsApp']]){const element=document.querySelector(`[data-link="${id}"]`),href=safeLink(id);element.innerHTML=href?`<a href="${esc(href)}" target="_blank" rel="noopener noreferrer">${esc(label)} ↗</a>`:`<span>${esc(t(key))}</span>`;}
 const reviews=safeLink('reviews');$('#review-cta').innerHTML=reviews?`<a class="button dark" href="${esc(reviews)}" target="_blank" rel="noopener noreferrer">${esc(t('reviewCta'))}</a>`:`<span class="pending-pill">${esc(t('reviewCta'))} · ${esc(t('configure'))}</span>`;
 const maps=safeLink('maps'),directions=safeLink('directions');document.querySelector('[data-link="maps"]').innerHTML=(maps?`<a class="button dark" href="${esc(maps)}" target="_blank" rel="noopener noreferrer">${esc(t('mapOpen'))} ↗</a>`:`<span class="pending-pill">${esc(t('mapPending'))}</span>`)+(directions?`<a class="button outline" href="${esc(directions)}" target="_blank" rel="noopener noreferrer">${esc(t('directions'))}</a>`:`<span class="pending-pill">${esc(t('directions'))} · ${esc(t('configure'))}</span>`);
 const shortcut=$('.review-shortcut'),review=safeLink('reviews');shortcut.setAttribute('href',review||'#resenas');if(review){shortcut.setAttribute('target','_blank');shortcut.setAttribute('rel','noopener noreferrer');}else{shortcut.removeAttribute('target');shortcut.removeAttribute('rel');}
}
const normalize=value=>String(value).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase().trim();
function renderProducts(){
 if(!data)return;
 $('#categories').innerHTML=data.categories.filter(c=>c.active!==false&&!c.archived).map(c=>`<button type="button" data-category="${esc(c.id)}" aria-pressed="${!query&&category===c.id}">${esc(categoryName(c))}</button>`).join('');
 const terms=normalize(query).split(/\s+/).filter(Boolean);
 const products=data.products.filter(p=>{const c=data.categories.find(x=>x.id===p.category);if(p.active===false||p.archived||!c||c.active===false||c.archived)return false;const hay=normalize([field(p,'name'),field(p,'description'),field(p,'ingredients'),categoryName(c)].join(' '));return terms.length?terms.every(term=>hay.includes(term)):p.category===category;});
 const list=$('#products');list.innerHTML=products.length?products.map(p=>`<a class="product" href="#platillo/${encodeURIComponent(p.id)}" aria-label="${esc(field(p,'name'))} · ${esc(t('details'))}">${photo(p)}<span><span class="product-name">${esc(field(p,'name'))}</span><span class="product-description">${esc(field(p,'description'))}</span><span class="product-meta">${esc(quantity(p))} · ${esc(t('quantityExample'))}</span></span><span class="product-price">$${money(p.price)}</span></a>`).join(''):`<p class="empty-search">${esc(t('noResults'))}</p>`;imageFallbacks(list);
}
function render(){
 document.documentElement.lang=lang;$('#language').value=lang;
 document.querySelectorAll('[data-t]').forEach(el=>{el.innerHTML=t(el.dataset.t);});
 document.querySelectorAll('[data-placeholder]').forEach(el=>{el.placeholder=t(el.dataset.placeholder);});document.querySelectorAll('[data-alt]').forEach(el=>{el.alt=t(el.dataset.alt);});document.querySelectorAll('[data-aria]').forEach(el=>{el.setAttribute('aria-label',t(el.dataset.aria));});
 $('#categories').setAttribute('aria-label',t('categoryLabel'));
 $('.bottom-nav').setAttribute('aria-label',t('navLabel'));$('.mosaic').setAttribute('aria-label',t('sectionsLabel'));$('.home-shortcuts').setAttribute('aria-label',t('shortcutsLabel'));
 if(data){
  $('#wifi-network').textContent=data.wifi.ssid;$('#wifi-password').textContent=data.wifi.password;
  try{qrcode.stringToBytes=value=>Array.from(new TextEncoder().encode(value));const escapeWifi=value=>String(value).replaceAll(String.fromCharCode(92),String.fromCharCode(92,92)).replace(/([;,:"])/g,match=>String.fromCharCode(92)+match);const qr=qrcode(0,'M');qr.addData(`WIFI:T:WPA;S:${escapeWifi(data.wifi.ssid)};P:${escapeWifi(data.wifi.password)};;`);qr.make();$('#wifi-qr').innerHTML=qr.createSvgTag(4,16);}catch{$('#wifi-qr').textContent='QR —';}
  $('.review-stars').innerHTML=[1,2,3,4,5].map(n=>`<label><input type="radio" name="rating" value="${n}" ${rating===n?'checked':''}><span aria-hidden="true">★</span><span class="sr-only">${n} ${esc(t('star'))}</span></label>`).join('');
  renderProducts();
  $('#promotion-list').innerHTML=data.promotions.filter(p=>p.active!==false&&!p.archived).map(p=>{const info=premium.promotions[p.id]||{},amount=typeof info.quantity==='object'?info.quantity[lang]:info.quantity;return `<a class="promotion promo-link" href="#promocion/${encodeURIComponent(p.id)}">${photo(info)}<div class="promotion-copy"><span class="promo-badge">${esc(t('promoBadge'))}</span><h2>${esc(promotionField(p,'title'))}</h2><p>${esc(promotionField(p,'text'))}</p><div class="promo-meta"><strong>$${money(info.price||0)} MXN</strong><span>${esc(amount||'')} · ${esc(t('quantityExample'))}</span><b>↗</b></div></div></a>`;}).join('');imageFallbacks($('#promotion-list'));renderDetail();
 }
 renderLinks();
}
function renderDetail(){
 const isPromotion=route==='promocion',p=isPromotion?data?.promotions.find(x=>x.id===dishId):data?.products.find(x=>x.id===dishId),root=$('#detail-content'),back=$('.detail-view > .back');
 const backHash=isPromotion?'#promociones':'#menu',backText=isPromotion?t('backPromos'):t('backMenu');back.href=backHash;back.textContent=backText;
 if(!p){root.innerHTML=`<h1 id="detail-heading">${esc(t('missing'))}</h1>`;return;}
 const meta=isPromotion?(premium.promotions[p.id]||{}):p;
 const title=isPromotion?promotionField(p,'title'):field(p,'name'),description=isPromotion?promotionField(p,'text'):field(p,'description');
 const ingredients=isPromotion?(meta.ingredients?.[lang]||''):field(p,'ingredients');
 const amount=isPromotion?(typeof meta.quantity==='object'?meta.quantity[lang]:meta.quantity):quantity(p);
 const badge=isPromotion?t('promoBadge'):categoryName(data.categories.find(c=>c.id===p.category)||{es:''});
 root.innerHTML=`<div class="detail-photo">${photo(meta)}<span class="detail-badge">${esc(badge)}</span></div><div class="detail-body"><div class="detail-title"><h1 id="detail-heading">${esc(title)}</h1><strong class="detail-price">$${money(meta.price||0)} MXN</strong></div><span class="detail-quantity">${esc(amount||'')} · ${esc(t('quantityExample'))}</span><p>${esc(description)}</p>${isPromotion?'':`<div class="detail-extra"><strong>${esc(t('detailMore'))}</strong><p>${esc(p.detail?.[lang]||p.detail?.es||'')}</p><small>${esc(t('demoDetails'))}</small></div>`}<div class="ingredients-panel"><strong>${esc(t('ingredients'))}</strong><p>${esc(ingredients)}</p></div><a class="button dark detail-back" href="${backHash}">${esc(backText)}</a></div>`;imageFallbacks(root);
}function showRoute(){
 const parts=location.hash.slice(1).split('/');let next=parts[0]||'inicio';if(!['inicio','menu','platillo','promocion','promociones','wifi','ubicacion','nosotros','contacto','resenas'].includes(next))next='inicio';route=next;try{dishId=decodeURIComponent(parts[1]||'');}catch{dishId='';}
 if(route==='platillo'&&data){const p=data.products.find(x=>x.id===dishId);if(p)category=p.category;}
 const dialog=$('.detail-view'),isDetail=route==='platillo'||route==='promocion',wasOpen=dialog.open;
 if(!isDetail&&wasOpen)dialog.close();
 document.querySelectorAll('[data-view]').forEach(el=>{if(el!==dialog)el.hidden=isDetail?false:el.dataset.view!==route;});
 if(isDetail){document.querySelectorAll('[data-view]').forEach(el=>{if(el!==dialog)el.hidden=el.dataset.view!==(route==='platillo'?'menu':'promociones');});dialog.hidden=false;}else dialog.hidden=true;
 document.querySelectorAll('[data-nav]').forEach(el=>{const active=el.dataset.nav===(route==='platillo'?'menu':route==='promocion'?'promociones':route==='resenas'?'contacto':route);if(active)el.setAttribute('aria-current','page');else el.removeAttribute('aria-current');});render();
 if(isDetail){lastDetailHref=location.hash;if(!dialog.open)dialog.showModal();}
 if(!isDetail&&lastDetailHref&&['menu','promociones'].includes(route))requestAnimationFrame(()=>{const link=[...document.querySelectorAll('a[href]')].find(a=>a.getAttribute('href')===lastDetailHref&&a.getClientRects().length);link?.focus();lastDetailHref='';});
 window.scrollTo(0,0);
}
$('#language').addEventListener('change',e=>{lang=['es','en','fr','it'].includes(e.target.value)?e.target.value:'es';try{localStorage.setItem('vinora-language',lang);}catch{}render();});
$('#menu-search').addEventListener('input',e=>{query=e.target.value;renderProducts();});
$('#categories').addEventListener('click',e=>{const button=e.target.closest('[data-category]');if(button){category=button.dataset.category;query='';$('#menu-search').value='';renderProducts();document.querySelector(`[data-category="${CSS.escape(category)}"]`)?.focus();}});
$('#copy-wifi').addEventListener('click',async()=>{try{await navigator.clipboard.writeText($('#wifi-password').textContent);$('#copy-status').textContent=t('copied');}catch{$('#copy-status').textContent=t('copyFailed');}});
$('#copy-network').addEventListener('click',async()=>{try{await navigator.clipboard.writeText($('#wifi-network').textContent);$('#copy-status').textContent=t('networkCopied');}catch{$('#copy-status').textContent=t('networkFailed');}});
document.addEventListener('click',e=>{const link=e.target.closest('a[href^="#platillo/"],a[href^="#promocion/"]');if(link)lastDetailHref=link.getAttribute('href');});
$('.detail-view').addEventListener('cancel',e=>{e.preventDefault();location.hash=route==='promocion'?'#promociones':'#menu';});
$('.review-stars').addEventListener('change',e=>{rating=Number(e.target.value)||0;});
$('#review-form').addEventListener('submit',e=>{e.preventDefault();const comment=$('#review-comment').value.trim(),status=$('#review-status');if(!rating||!comment){status.textContent=t('reviewNeed');return;}try{let saved=JSON.parse(localStorage.getItem('vinora-demo-reviews-v1')||'[]');if(!Array.isArray(saved))saved=[];saved.push({rating,comment,createdAt:new Date().toISOString()});localStorage.setItem('vinora-demo-reviews-v1',JSON.stringify(saved));status.textContent=t('reviewSaved');$('#review-comment').value='';rating=0;document.querySelectorAll('[name="rating"]').forEach(x=>x.checked=false);}catch{status.textContent=t('reviewError');}});
window.addEventListener('hashchange',showRoute);
try{
 const json=async path=>{const r=await fetch(path);if(!r.ok)throw Error(path);return r.json();};
 const [loaded,en,fr,it,linkData,extras,refined]=await Promise.all([loadData(),json('./data/en.json'),json('./data/fr.json'),json('./data/it.json'),json('./data/links.json').catch(()=>({})),json('./data/premium.json'),json('./data/refinement.json')]);
 data=loaded;dictionaries={en:{ui:en},fr,it};links=linkData;premium=extras;refinement=refined;category=data.categories.find(c=>c.active!==false&&!c.archived)?.id;showRoute();
}catch{showRoute();$('#products').textContent=t('loadError');}
