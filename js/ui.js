export const $=s=>document.querySelector(s);
export const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function shortVi(v,n=2){return v.split('; ').slice(0,n).join('; ')}
export function fmt(d){return d<30?d+' ngày':d<365?Math.round(d/30)+' tháng':'1 năm'}
