import {loadData, images, fallback, escapeHTML as esc} from './data.js';
const $ = s => document.querySelector(s);
const original = Object.fromEntries([...document.querySelectorAll('[data-t]')].map(el => [el.dataset.t, el.innerHTML]));
const extra={
 es:{ingredients:'Ingredientes de ejemplo',copied:'Contraseña copiada.',copyFailed:'No se pudo copiar. Selecciona la contraseña y cópiala manualmente.',details:'Ver detalle',missing:'No encontramos este platillo.',open:'Abrir',loadError:'No se pudo cargar el menú. Abre el sitio mediante un servidor local.',noResults:'Sin resultados. Prueba con otra búsqueda.',quantityExample:'Cantidad ficticia de ejemplo',allCategories:'Todas',categoryLabel:'Categorías del menú',mapOpen:'Abrir mapa',navLabel:'Navegación principal',sectionsLabel:'Secciones',shortcutsLabel:'Accesos rápidos',searchPlaceholder:'Platillos, ingredientes...'},
 en:{ingredients:'Example ingredients',copied:'Password copied.',copyFailed:'Could not copy. Select the password above and copy it manually.',details:'View details',missing:'We could not find this dish.',open:'Open',loadError:'The menu could not be loaded. Use a local web server.',noResults:'No results. Try another search.',quantityExample:'Fictional example portion',allCategories:'All',categoryLabel:'Menu categories',mapOpen:'Open map',navLabel:'Main navigation',sectionsLabel:'Sections',shortcutsLabel:'Quick links',searchPlaceholder:'Dishes, ingredients...',searchLabel:'Search the menu',homeGreeting:'A place to<br><em>savor together.</em>',homeMenuLabel:'FLAVORS OF THE HOUSE',homeMenu:'Explore our menu',homeMenuText:'Discover something delicious.',homePromoLabel:'MADE FOR SHARING',homeAboutLabel:'OUR STORY',homeAbout:'Meet us',locationShort:'Location'}
};
const piece={es:'piezas',en:'pieces',fr:'pièces',it:'pezzi'};
let data, dictionaries={}, links={}, lang='es', category, route='inicio', dishId='', query='';
try { const saved=localStorage.getItem('vinora-language');if(['es','en','fr','it'].includes(saved))lang=saved; } catch {}
const t=key=>lang==='es'?(original[key]??extra.es[key]??key):(dictionaries[lang]?.ui?.[key]??extra[lang]?.[key]??extra.en[key]??original[key]??key);
const money=n=>Number(n).toLocaleString(({es:'es-MX',en:'en-US',fr:'fr-FR',it:'it-IT'})[lang],{maximumFractionDigits:2});
function categoryName(c){return dictionaries[lang]?.categories?.[c.id]||c[lang]||c.es;}
function field(p,key){const idx={name:0,description:1,ingredients:2}[key];return dictionaries[lang]?.products?.[p.id]?.[idx]??p[key]?.[lang]??p[key]?.es??'';}
function promotionField(p,key){const idx=key==='title'?0:1;return dictionaries[lang]?.promotions?.[p.id]?.[idx]??p[key]?.[lang]??p[key]?.es??'';}
function quantity(p){const value=p.quantity;return value?(value==='3'?`3 ${piece[lang]}`:value):'';}
function photo(p){return `<img src="${esc(images[p.image] || fallback)}" alt="" loading="lazy">`;}
function imageFallbacks(root){root.querySelectorAll('img').forEach(img=>img.addEventListener('error',()=>{if(!img.src.endsWith('/food-fallback.svg'))img.src=fallback;}));}
function safeLink(key){try{const url=new URL(links[key]);return ['https:','http:'].includes(url.protocol)?url.href:'';}catch{return '';}}
function renderLinks(){
 const names=[['instagram','Instagram'],['facebook','Facebook'],['tiktok','TikTok'],['reviews',t('reviews')]];
 $('#social-list').innerHTML=names.map(([id,name])=>{const href=safeLink(id);return href?`<a href="${esc(href)}" target="_blank" rel="noopener noreferrer"><span>${esc(name)}</span><small>${esc(t('open'))} ↗</small></a>`:`<div><span>${esc(name)}</span><small>${esc(t('configure'))}</small></div>`;}).join('');
 for(const [id,key,label] of [['maps','mapPending',t('mapOpen')],['whatsapp','whatsappPending','WhatsApp']]){const element=document.querySelector(`[data-link="${id}"]`),href=safeLink(id);element.innerHTML=href?`<a href="${esc(href)}" target="_blank" rel="noopener noreferrer">${esc(label)} ↗</a>`:`<span>${esc(t(key))}</span>`;}
 const shortcut=$('.review-shortcut'),review=safeLink('reviews');shortcut.setAttribute('href',review||'#contacto');if(review){shortcut.setAttribute('target','_blank');shortcut.setAttribute('rel','noopener noreferrer');}else{shortcut.removeAttribute('target');shortcut.removeAttribute('rel');}
}
const normalize=value=>String(value).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase().trim();
function renderProducts(){
 if(!data)return;
 $('#categories').innerHTML=data.categories.map(c=>`<button type="button" data-category="${esc(c.id)}" aria-pressed="${!query&&category===c.id}">${esc(categoryName(c))}</button>`).join('');
 const terms=normalize(query).split(/\s+/).filter(Boolean);
 const products=data.products.filter(p=>{const c=data.categories.find(x=>x.id===p.category);const hay=normalize([field(p,'name'),field(p,'description'),field(p,'ingredients'),c?categoryName(c):''].join(' '));return terms.length?terms.every(term=>hay.includes(term)):p.category===category;});
 const list=$('#products');list.innerHTML=products.length?products.map(p=>`<a class="product" href="#platillo/${encodeURIComponent(p.id)}" aria-label="${esc(field(p,'name'))} · ${esc(t('details'))}">${photo(p)}<span><span class="product-name">${esc(field(p,'name'))}</span><span class="product-description">${esc(field(p,'description'))}</span><span class="product-meta">${esc(quantity(p))} · ${esc(t('quantityExample'))}</span></span><span class="product-price">$${money(p.price)}</span></a>`).join(''):`<p class="empty-search">${esc(t('noResults'))}</p>`;imageFallbacks(list);
}
function render(){
 document.documentElement.lang=lang;$('#language').value=lang;
 document.querySelectorAll('[data-t]').forEach(el=>{el.innerHTML=t(el.dataset.t);});
 document.querySelectorAll('[data-placeholder]').forEach(el=>{el.placeholder=t(el.dataset.placeholder);});
 $('#categories').setAttribute('aria-label',t('categoryLabel'));
 $('.bottom-nav').setAttribute('aria-label',t('navLabel'));$('.mosaic').setAttribute('aria-label',t('sectionsLabel'));$('.home-shortcuts').setAttribute('aria-label',t('shortcutsLabel'));
 if(data){
  renderProducts();
  $('#promotion-list').innerHTML=data.promotions.map((p,i)=>`<article class="promotion">${photo({image:i?'dessert':'avocado'})}<div class="promotion-copy"><h2>${esc(promotionField(p,'title'))}</h2><p>${esc(promotionField(p,'text'))}</p></div></article>`).join('');imageFallbacks($('#promotion-list'));renderDetail();
 }
 renderLinks();
}
function renderDetail(){
 const p=data?.products.find(x=>x.id===dishId),root=$('#detail-content');
 if(!p){root.innerHTML=`<h1>${esc(t('missing'))}</h1>`;return;}
 root.innerHTML=`${photo(p)}<div class="detail-body"><p class="eyebrow">${esc(categoryName(data.categories.find(c=>c.id===p.category)||{es:''}))}</p><h1>${esc(field(p,'name'))}</h1><p class="detail-price">$${money(p.price)} MXN</p><span class="detail-quantity">${esc(quantity(p))} · ${esc(t('quantityExample'))}</span><p>${esc(field(p,'description'))}</p><p><strong>${esc(t('ingredients'))}:</strong> ${esc(field(p,'ingredients'))}</p><a class="button dark" href="#menu">${esc(t('backMenu'))}</a></div>`;imageFallbacks(root);
}
function showRoute(){
 const parts=location.hash.slice(1).split('/');let next=parts[0]||'inicio';if(!['inicio','menu','platillo','promociones','wifi','ubicacion','nosotros','contacto'].includes(next))next='inicio';route=next;try{dishId=decodeURIComponent(parts[1]||'');}catch{dishId='';}
 if(route==='platillo'&&data){const p=data.products.find(x=>x.id===dishId);if(p)category=p.category;}
 document.querySelectorAll('[data-view]').forEach(el=>{el.hidden=el.dataset.view!==route;});document.querySelectorAll('[data-nav]').forEach(el=>{const active=el.dataset.nav===(route==='platillo'?'menu':route);if(active)el.setAttribute('aria-current','page');else el.removeAttribute('aria-current');});render();window.scrollTo(0,0);
}
$('#language').addEventListener('change',e=>{lang=['es','en','fr','it'].includes(e.target.value)?e.target.value:'es';try{localStorage.setItem('vinora-language',lang);}catch{}render();});
$('#menu-search').addEventListener('input',e=>{query=e.target.value;renderProducts();});
$('#categories').addEventListener('click',e=>{const button=e.target.closest('[data-category]');if(button){category=button.dataset.category;query='';$('#menu-search').value='';renderProducts();document.querySelector(`[data-category="${CSS.escape(category)}"]`)?.focus();}});
$('#copy-wifi').addEventListener('click',async()=>{try{await navigator.clipboard.writeText($('#wifi-password').textContent);$('#copy-status').textContent=t('copied');}catch{$('#copy-status').textContent=t('copyFailed');}});
window.addEventListener('hashchange',showRoute);
try{
 const json=async path=>{const r=await fetch(path);if(!r.ok)throw Error(path);return r.json();};
 const [loaded,en,fr,it,linkData]=await Promise.all([loadData(),json('./data/en.json'),json('./data/fr.json'),json('./data/it.json'),json('./data/links.json').catch(()=>({}))]);
 data=loaded;dictionaries={en:{ui:en},fr,it};links=linkData;category=data.categories[0]?.id;showRoute();
}catch{showRoute();$('#products').textContent=t('loadError');}
