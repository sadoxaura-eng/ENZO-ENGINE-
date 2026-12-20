const grid=document.querySelector("#products");
const statusEl=document.querySelector("#api-status");
const money=cents=>new Intl.NumberFormat("en-US",{style:"currency",currency:"USD"}).format((cents||0)/100);
async function loadProducts(){
  const base=window.ENZO_CONFIG?.API_BASE||"";
  if(!base||base.includes("REPLACE-WITH")){
    statusEl.textContent="Preview mode";
    grid.innerHTML='<div class="empty">Your product collection will appear here after connecting the Cloudflare Worker API.</div>';
    return;
  }
  try{
    const response=await fetch(`${base}/api/products`);
    if(!response.ok)throw new Error("API unavailable");
    const data=await response.json();
    statusEl.textContent="Store online";
    grid.innerHTML=(data.products||[]).map(p=>`<article class="product"><small>${escapeHtml(p.category||"DIGITAL")}</small><h3>${escapeHtml(p.name)}</h3><p>${escapeHtml(p.description||"Premium digital product.")}</p><div class="price">${money(p.price_cents)}</div></article>`).join("")||'<div class="empty">No products published yet.</div>';
  }catch(e){statusEl.textContent="Store connection pending";grid.innerHTML='<div class="empty">The store API is not connected yet.</div>';}
}
function escapeHtml(value){return String(value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
loadProducts();
