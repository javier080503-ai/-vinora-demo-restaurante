const KEY = 'vinora-maiz-demo-v1';
export async function loadData() {
  const read=async path=>{const r=await fetch(path);if(!r.ok)throw Error(path);return r.json();};
  const [defaults,details,wifi]=await Promise.all([read('./data/menu.json'),read('./data/details.json'),read('./data/wifi.json')]);
  let saved;try{saved=JSON.parse(localStorage.getItem(KEY)||'null');}catch{saved=null;}
  const savedProducts=Array.isArray(saved?.products)?saved.products:[], savedPromotions=Array.isArray(saved?.promotions)?saved.promotions:[];
  const deletedPromotions=Array.isArray(saved?.deletedPromotions)?saved.deletedPromotions.filter(id=>typeof id==='string'):[];
  const savedCategories=Array.isArray(saved?.categories)?saved.categories:[];
  const categories=savedCategories.length?[...savedCategories.filter(c=>c&&typeof c.id==='string').map(c=>({...defaults.categories.find(x=>x.id===c.id),...c})),...defaults.categories.filter(c=>!savedCategories.some(x=>x.id===c.id))]:defaults.categories;
  const result={...defaults,categories,deletedPromotions,wifi:{...wifi,...(saved?.wifi||{})},products:[...defaults.products.map(p=>{const old=savedProducts.find(x=>x.id===p.id)||{};return {...p,...old,name:{...p.name,...old.name},description:{...p.description,...old.description},ingredients:{...p.ingredients,...old.ingredients},detail:{...details[p.id],...old.detail}};}),...savedProducts.filter(p=>p&&typeof p.id==='string'&&!defaults.products.some(x=>x.id===p.id))],promotions:[...defaults.promotions.filter(p=>!deletedPromotions.includes(p.id)).map(p=>({...p,...(savedPromotions.find(x=>x.id===p.id)||{})})),...savedPromotions.filter(p=>p&&typeof p.id==='string'&&!deletedPromotions.includes(p.id)&&!defaults.promotions.some(x=>x.id===p.id))]};
  await Promise.all(result.products.filter(p=>p.photoId).map(async p=>{try{const blob=await getPhoto(p.photoId);if(blob)p.photoUrl=URL.createObjectURL(blob);}catch{}}));
  return result;
}
function getPhoto(id){return new Promise((resolve,reject)=>{const request=indexedDB.open('vinora-demo-media',1);request.onupgradeneeded=()=>request.result.createObjectStore('images');request.onerror=()=>reject(request.error);request.onsuccess=()=>{const db=request.result;const tx=db.transaction('images');const get=tx.objectStore('images').get(id);get.onsuccess=()=>resolve(get.result);get.onerror=()=>reject(get.error);tx.oncomplete=()=>db.close();};});}
export function saveData(data) {
  let old={};try{old=JSON.parse(localStorage.getItem(KEY)||'{}')||{};}catch{}
  localStorage.setItem(KEY,JSON.stringify({...old,products:data.products.map(({photoUrl,...p})=>p),categories:data.categories,promotions:data.promotions,deletedPromotions:Array.isArray(data.deletedPromotions)?data.deletedPromotions:(old.deletedPromotions||[]),wifi:data.wifi}));
}
export function resetData() { localStorage.removeItem(KEY); }
export const images = { corn:'https://images.unsplash.com/photo-1551754655-cd27e38d2076?auto=format&fit=crop&w=500&q=75', avocado:'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=500&q=75', tacos:'https://images.unsplash.com/photo-1551504734-5ee1c4a1479b?auto=format&fit=crop&w=500&q=75', plate:'https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=500&q=75', drink:'https://images.unsplash.com/photo-1544145945-f90425340c7e?auto=format&fit=crop&w=500&q=75', coffee:'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=500&q=75', dessert:'https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=500&q=75' };
export const fallback = './images/food-fallback.svg';
export function escapeHTML(value) { return String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
