const grid=document.querySelector("#products");
const statusEl=document.querySelector("#api-status");
const languageSelect=document.querySelector("#language");
const translations={
 en:{store:"Store",features:"Features",support:"Support",account:"Account",eyebrow:"NEXT-GEN DIGITAL MARKETPLACE",headline:"POWER YOUR<br><span>NEXT LEVEL.</span>",intro:"Discover premium digital products, tools and gaming essentials.",explore:"Explore Store",feature1:"Curated products",feature1d:"Digital essentials in one place.",feature2:"Protected experience",feature2d:"Built on Cloudflare infrastructure.",feature3:"Made for mobile",feature3d:"A clean experience on every screen.",collection:"THE COLLECTION",featured:"Featured products",connecting:"Connecting…",loading:"Loading products…",help:"NEED HELP?",helpTitle:"We're here to help.",helpText:"Contact and support options will be added before launch.",online:"Store online",empty:"No products published yet.",category:"DIGITAL",defaultDescription:"Premium digital product.",error:"The store API is not connected yet."},
 ar:{store:"المتجر",features:"المميزات",support:"الدعم",account:"الحساب",eyebrow:"متجر رقمي من الجيل الجديد",headline:"ارتقِ بتجربتك<br><span>إلى المستوى التالي.</span>",intro:"اكتشف منتجات رقمية وأدوات ومستلزمات ألعاب مميزة.",explore:"اكتشف المتجر",feature1:"منتجات مختارة",feature1d:"كل احتياجاتك الرقمية في مكان واحد.",feature2:"تجربة محمية",feature2d:"مبني على بنية Cloudflare.",feature3:"مصمم للهاتف",feature3d:"تجربة سلسة على جميع الشاشات.",collection:"مجموعتنا",featured:"منتجات مميزة",connecting:"جاري الاتصال…",loading:"جاري تحميل المنتجات…",help:"هل تحتاج للمساعدة؟",helpTitle:"نحن هنا لمساعدتك.",helpText:"ستتم إضافة وسائل التواصل والدعم قبل الإطلاق.",online:"المتجر متصل",empty:"لا توجد منتجات منشورة حالياً.",category:"رقمي",defaultDescription:"منتج رقمي مميز.",error:"واجهة المنتجات غير متصلة حالياً."},
 fr:{store:"Boutique",features:"Fonctionnalités",support:"Assistance",account:"Compte",eyebrow:"MARCHÉ NUMÉRIQUE NOUVELLE GÉNÉRATION",headline:"PASSEZ<br><span>AU NIVEAU SUPÉRIEUR.</span>",intro:"Découvrez des produits numériques, outils et essentiels gaming premium.",explore:"Explorer la boutique",feature1:"Produits sélectionnés",feature1d:"L'essentiel du numérique au même endroit.",feature2:"Expérience protégée",feature2d:"Propulsé par l'infrastructure Cloudflare.",feature3:"Conçu pour mobile",feature3d:"Une expérience fluide sur tous les écrans.",collection:"LA COLLECTION",featured:"Produits en vedette",connecting:"Connexion…",loading:"Chargement des produits…",help:"BESOIN D'AIDE ?",helpTitle:"Nous sommes là pour vous aider.",helpText:"Les options de contact et d'assistance seront ajoutées avant le lancement.",online:"Boutique en ligne",empty:"Aucun produit publié pour le moment.",category:"NUMÉRIQUE",defaultDescription:"Produit numérique premium.",error:"L'API de la boutique n'est pas encore connectée."}
};
function setLanguage(lang){
 const t=translations[lang]||translations.en;
 document.documentElement.lang=lang;
 document.documentElement.dir=lang==="ar"?"rtl":"ltr";
 document.querySelectorAll("[data-i18n]").forEach(el=>{const key=el.dataset.i18n;if(t[key])el.innerHTML=t[key];});
 try{localStorage.setItem("enzo-language",lang);}catch{}
 loadProducts();
}
const money=cents=>new Intl.NumberFormat(languageSelect?.value==="fr"?"fr-FR":languageSelect?.value==="ar"?"ar-MA":"en-US",{style:"currency",currency:"USD"}).format((cents||0)/100);
async function loadProducts(){
 const lang=languageSelect?.value||"en";const t=translations[lang]||translations.en;
 const base=window.ENZO_CONFIG?.API_BASE||"";
 if(!base||base.includes("REPLACE-WITH")){statusEl.textContent=t.connecting;grid.innerHTML='<div class="empty">'+t.error+'</div>';return;}
 try{
  const response=await fetch(`${base}/api/products`);if(!response.ok)throw new Error("API unavailable");
  const data=await response.json();statusEl.textContent=t.online;
  grid.innerHTML=(data.products||[]).map(p=>`<article class="product"><small>${escapeHtml(p.category||t.category)}</small><h3>${escapeHtml(p.name)}</h3><p>${escapeHtml(p.description||t.defaultDescription)}</p><div class="price">${money(p.price_cents)}</div></article>`).join("")||'<div class="empty">'+t.empty+'</div>';
 }catch(e){statusEl.textContent=t.error;grid.innerHTML='<div class="empty">'+t.error+'</div>';}
}
function escapeHtml(value){return String(value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
let saved="en";try{saved=localStorage.getItem("enzo-language")||"en";}catch{}
if(languageSelect){languageSelect.value=translations[saved]?saved:"en";languageSelect.addEventListener("change",()=>setLanguage(languageSelect.value));}
setLanguage(languageSelect?.value||"en");
