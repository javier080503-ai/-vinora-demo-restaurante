import {loadData, images, fallback, escapeHTML as esc} from './data.js';
const $ = s => document.querySelector(s);
const original = Object.fromEntries([...document.querySelectorAll('[data-t]')].map(el => [el.dataset.t, el.innerHTML]));
const extra = {
  es:{ingredients:'Ingredientes de ejemplo',copied:'Contraseña copiada.',copyFailed:'No se pudo copiar. Selecciona la contraseña y cópiala manualmente.',details:'Ver detalle',missing:'No encontramos este platillo.',open:'Abrir',loadError:'No se pudo cargar el menú. Abre el sitio mediante un servidor local.',unknown:'Vista no encontrada. Vuelve al inicio.'},
  en:{ingredients:'Example ingredients',copied:'Password copied.',copyFailed:'Could not copy. Select the password above and copy it manually.',details:'View details',missing:'We could not find this dish.',open:'Open',loadError:'The menu could not be loaded. Use a local web server.',unknown:'Page not found. Return home.'}
};
let data, en={}, links={}, lang='es', category, route='inicio', dishId='';
try { if (localStorage.getItem('vinora-language') === 'en') lang='en'; } catch {}
const t = key => lang==='en' ? (en[key] ?? extra.en[key] ?? original[key] ?? key) : (original[key] ?? extra.es[key] ?? key);
const money = n => Number(n).toLocaleString(lang==='es'?'es-MX':'en-US',{maximumFractionDigits:2});
function photo(p){return `<img src="${images[p.image] || fallback}" alt="" loading="lazy">`;}
function imageFallbacks(root){root.querySelectorAll('img').forEach(img=>img.addEventListener('error',()=>{if(!img.src.endsWith('/food-fallback.svg'))img.src=fallback;}));}
function safeLink(key){try{const url=new URL(links[key]);return ['https:','http:'].includes(url.protocol)?url.href:'';}catch{return '';}}
function renderLinks(){
  const names=[['instagram','Instagram'],['facebook','Facebook'],['tiktok','TikTok'],['reviews',t('reviews')]];
  $('#social-list').innerHTML=names.map(([id,name])=>{const href=safeLink(id);return href?`<a href="${esc(href)}" target="_blank" rel="noopener noreferrer"><span>${esc(name)}</span><small>${esc(t('open'))} ↗</small></a>`:`<div><span>${esc(name)}</span><small>${esc(t('configure'))}</small></div>`;}).join('');
  for(const [id,key,label] of [['maps','mapPending',lang==='es'?'Abrir mapa':'Open map'],['whatsapp','whatsappPending','WhatsApp']]){
    const element=document.querySelector(`[data-link="${id}"]`),href=safeLink(id);
    element.innerHTML=href?`<a href="${esc(href)}" target="_blank" rel="noopener noreferrer">${esc(label)} ↗</a>`:`<span>${esc(t(key))}</span>`;
  }
  const shortcut=$('.review-shortcut'), review=safeLink('reviews');
  shortcut.setAttribute('href',review || '#contacto');
  if(review){shortcut.setAttribute('target','_blank');shortcut.setAttribute('rel','noopener noreferrer');}
  else{shortcut.removeAttribute('target');shortcut.removeAttribute('rel');}
}
function render(){
  document.documentElement.lang=lang; $('#language').value=lang;
  document.querySelectorAll('[data-t]').forEach(el=>{el.innerHTML=t(el.dataset.t);});
  $('#categories').setAttribute('aria-label',lang==='es'?'Categorías del menú':'Menu categories');
  if(data){
    $('#categories').innerHTML=data.categories.map(c=>`<button type="button" data-category="${esc(c.id)}" aria-pressed="${category===c.id}">${esc(c[lang])}</button>`).join('');
    const list=$('#products');
    list.innerHTML=data.products.filter(p=>p.category===category).map(p=>`<a class="product" href="#platillo/${encodeURIComponent(p.id)}" aria-label="${esc(p.name[lang])} · ${esc(t('details'))}">${photo(p)}<span><span class="product-name">${esc(p.name[lang])}</span><span class="product-description">${esc(p.description[lang])}</span></span><span class="product-price">$${money(p.price)}</span></a>`).join('');
    imageFallbacks(list);
    $('#promotion-list').innerHTML=data.promotions.map((p,i)=>`<article class="promotion"><span class="promotion-number">0${i+1}</span><div><h2>${esc(p.title[lang])}</h2><p>${esc(p.text[lang])}</p></div></article>`).join('');
    renderDetail();
  }
  renderLinks();
}
function renderDetail(){
  const p=data?.products.find(x=>x.id===dishId),root=$('#detail-content');
  if(!p){root.innerHTML=`<h1>${esc(t('missing'))}</h1>`;return;}
  root.innerHTML=`${photo(p)}<div class="detail-body"><p class="eyebrow">${esc(data.categories.find(c=>c.id===p.category)?.[lang] || '')}</p><h1>${esc(p.name[lang])}</h1><p class="detail-price">$${money(p.price)} MXN</p><p>${esc(p.description[lang])}</p><p><strong>${esc(t('ingredients'))}:</strong> ${esc(p.ingredients[lang])}</p><a class="button dark" href="#menu">${esc(t('backMenu'))}</a></div>`;imageFallbacks(root);
}
function showRoute(){
  const parts=location.hash.slice(1).split('/'); let next=parts[0] || 'inicio';
  const known=['inicio','menu','platillo','promociones','wifi','ubicacion','nosotros','contacto'];
  if(!known.includes(next)) next='inicio';
  route=next; try{dishId=decodeURIComponent(parts[1] || '');}catch{dishId='';}
  if(route==='platillo' && data){const p=data.products.find(x=>x.id===dishId);if(p)category=p.category;}
  document.querySelectorAll('[data-view]').forEach(el=>{el.hidden=el.dataset.view!==route;});
  document.querySelectorAll('[data-nav]').forEach(el=>{const active=el.dataset.nav===(route==='platillo'?'menu':route);if(active)el.setAttribute('aria-current','page');else el.removeAttribute('aria-current');});
  render(); window.scrollTo(0,0);
}
$('#language').addEventListener('change',e=>{lang=e.target.value==='en'?'en':'es';try{localStorage.setItem('vinora-language',lang);}catch{}render();});
$('#categories').addEventListener('click',e=>{const button=e.target.closest('[data-category]');if(button){category=button.dataset.category;render();document.querySelector(`[data-category="${CSS.escape(category)}"]`)?.focus();}});
$('#copy-wifi').addEventListener('click',async()=>{try{await navigator.clipboard.writeText($('#wifi-password').textContent);$('#copy-status').textContent=t('copied');}catch{$('#copy-status').textContent=t('copyFailed');}});
window.addEventListener('hashchange',showRoute);
try{
  const [loaded,translation,linkData]=await Promise.all([loadData(),fetch('./data/en.json').then(r=>{if(!r.ok)throw Error();return r.json();}),fetch('./data/links.json').then(r=>r.ok?r.json():{}).catch(()=>({}))]);
  data=loaded;en=translation;links=linkData;category=data.categories[0]?.id;showRoute();
}catch{showRoute();$('#products').textContent=t('loadError');}
