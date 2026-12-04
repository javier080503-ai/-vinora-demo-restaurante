const KEY = 'vinora-maiz-demo-v1';
export async function loadData() {
  const response = await fetch('./data/menu.json');
  if (!response.ok) throw new Error('Menu unavailable');
  const defaults = await response.json();
  let saved;
  try { saved = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch { saved = null; }
  if (!saved || !Array.isArray(saved.products) || !Array.isArray(saved.promotions)) return defaults;
  return { ...defaults, products: defaults.products.map(p => ({...p, ...(saved.products.find(x => x.id === p.id) || {})})), promotions: defaults.promotions.map(p => ({...p, ...(saved.promotions.find(x => x.id === p.id) || {})})) };
}
export function saveData(data) { localStorage.setItem(KEY, JSON.stringify({products:data.products, promotions:data.promotions})); }
export function resetData() { localStorage.removeItem(KEY); }
export const images = { corn:'https://images.unsplash.com/photo-1551754655-cd27e38d2076?auto=format&fit=crop&w=500&q=75', avocado:'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=500&q=75', tacos:'https://images.unsplash.com/photo-1551504734-5ee1c4a1479b?auto=format&fit=crop&w=500&q=75', plate:'https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=500&q=75', drink:'https://images.unsplash.com/photo-1544145945-f90425340c7e?auto=format&fit=crop&w=500&q=75', coffee:'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=500&q=75', dessert:'https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=500&q=75' };
export const fallback = './images/food-fallback.svg';
export function escapeHTML(value) { return String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
