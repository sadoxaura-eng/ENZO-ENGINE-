// ENZO ENGINE X anime intro: deliberate 10-second staged loading, then enter.
(()=>{const screen=document.querySelector("#ee-intro"),button=document.querySelector("#ee-enter"),fill=document.querySelector("#ee-progress-fill"),number=document.querySelector("#ee-progress-number"),status=document.querySelector("#ee-loading-status");if(!screen||!button)return;const start=performance.now(),duration=10000;const tick=now=>{if(!screen.isConnected)return;const p=Math.min(100,Math.floor(((now-start)/duration)*100));if(fill)fill.style.width=p+"%";if(number)number.textContent=p;if(status)status.textContent=p<28?"SUMMONING THE ENZO GUARDIAN...":p<62?"CHARGING ANIME CORE...":p<92?"SYNCHRONIZING MARKETPLACE...":"SYSTEM READY — ENTER WHEN READY";if(p<100)requestAnimationFrame(tick);else{button.disabled=false;button.classList.add("is-ready");}};requestAnimationFrame(tick);const finish=()=>{if(button.disabled||screen.classList.contains("is-leaving"))return;screen.classList.add("is-leaving");document.body.classList.remove("ee-intro-active");document.querySelector("main")?.classList.add("ee-main-reveal");window.setTimeout(()=>screen.remove(),900);};button.addEventListener("click",finish);})();
const grid=document.querySelector("#products");
const statusEl=document.querySelector("#api-status");
const languageSelect=document.querySelector("#language");
const translations={
 en:{store:"Store",features:"Features",support:"Support",account:"Account",trackNav:"Track order",trackEyebrow:"ORDER STATUS",trackTitle:"Track your order.",trackIntro:"Enter the reference from your order confirmation and the email used at checkout.",trackButton:"Track order",trackNow:"Track this order",trackLoading:"Checking your order…",trackNotFound:"We could not find an order with those details.",trackError:"Unable to check your order right now. Please try again.",trackStatus:"Order status",trackReference:"Reference",trackDate:"Created",eyebrow:"NEXT-GEN DIGITAL MARKETPLACE",headline:"POWER YOUR<br><span>NEXT LEVEL.</span>",intro:"Discover premium digital products, tools and gaming essentials.",explore:"Explore Store",feature1:"Curated products",feature1d:"Digital essentials in one place.",feature2:"Protected experience",feature2d:"Built on Cloudflare infrastructure.",feature3:"Made for mobile",feature3d:"A clean experience on every screen.",collection:"THE COLLECTION",featured:"Featured products",connecting:"Connecting…",loading:"Loading products…",help:"NEED HELP?",helpTitle:"We're here to help.",helpText:"Contact and support options will be added before launch.",online:"Store online",empty:"No products published yet.",category:"DIGITAL",defaultDescription:"Premium digital product.",error:"The store API is not connected yet.",order:"Request this product",orderTitle:"Place an order request",yourName:"Your name",yourEmail:"Email address",yourPhone:"Phone (optional)",yourNote:"Note (optional)",sendOrder:"Send request",cancel:"Cancel",sending:"Sending…",orderSuccess:"Your order request was received. No online payment was taken. We will contact you with manual payment instructions. Reference: ",paymentNotice:"This is an order request only. Do not send money until the store confirms the payment method and details.",orderError:"Could not send your request. Please try again.",outOfStock:"Out of stock",stockLeft:"left in stock",stockAvailable:"Available: ",unlimited:"Available"},
 ar:{store:"المتجر",features:"المميزات",support:"الدعم",account:"الحساب",trackNav:"تتبع الطلب",trackEyebrow:"حالة الطلب",trackTitle:"تتبع طلبك.",trackIntro:"أدخل رقم الطلب والبريد الإلكتروني المستخدم عند الشراء.",trackButton:"تتبع الطلب",trackNow:"تتبع هذا الطلب",trackLoading:"جارٍ البحث عن طلبك…",trackNotFound:"لم نعثر على طلب بهذه البيانات.",trackError:"تعذر التحقق من الطلب حالياً. حاول مرة أخرى.",trackStatus:"حالة الطلب",trackReference:"رقم الطلب",trackDate:"تاريخ الطلب",eyebrow:"متجر رقمي من الجيل الجديد",headline:"ارتقِ بتجربتك<br><span>إلى المستوى التالي.</span>",intro:"اكتشف منتجات رقمية وأدوات ومستلزمات ألعاب مميزة.",explore:"اكتشف المتجر",feature1:"منتجات مختارة",feature1d:"كل احتياجاتك الرقمية في مكان واحد.",feature2:"تجربة محمية",feature2d:"مبني على بنية Cloudflare.",feature3:"مصمم للهاتف",feature3d:"تجربة سلسة على جميع الشاشات.",collection:"مجموعتنا",featured:"منتجات مميزة",connecting:"جاري الاتصال…",loading:"جاري تحميل المنتجات…",help:"هل تحتاج للمساعدة؟",helpTitle:"نحن هنا لمساعدتك.",helpText:"ستتم إضافة وسائل التواصل والدعم قبل الإطلاق.",online:"المتجر متصل",empty:"لا توجد منتجات منشورة حالياً.",category:"رقمي",defaultDescription:"منتج رقمي مميز.",error:"واجهة المنتجات غير متصلة حالياً.",order:"اطلب هذا المنتج",orderTitle:"إرسال طلب شراء",yourName:"الاسم الكامل",yourEmail:"البريد الإلكتروني",yourPhone:"الهاتف (اختياري)",yourNote:"ملاحظة (اختياري)",sendOrder:"إرسال الطلب",cancel:"إلغاء",sending:"جارٍ الإرسال…",orderSuccess:"تم استلام طلبك. لم يتم سحب أي مبلغ عبر الإنترنت. سنتواصل معك لتأكيد طريقة الدفع اليدوي. رقم الطلب: ",paymentNotice:"هذا طلب شراء فقط. لا ترسل أي أموال حتى يؤكد المتجر طريقة الدفع والتفاصيل.",orderError:"تعذر إرسال الطلب. حاول مرة أخرى.",outOfStock:"نفدت الكمية",stockLeft:"متبقية في المخزون",stockAvailable:"المتوفر: ",unlimited:"متوفر"},
 fr:{store:"Boutique",features:"Fonctionnalités",support:"Assistance",account:"Compte",trackNav:"Suivre la commande",trackEyebrow:"ÉTAT DE LA COMMANDE",trackTitle:"Suivez votre commande.",trackIntro:"Saisissez la référence de commande et l’adresse e-mail utilisée lors de l’achat.",trackButton:"Suivre",trackNow:"Suivre cette commande",trackLoading:"Vérification de votre commande…",trackNotFound:"Aucune commande trouvée avec ces informations.",trackError:"Impossible de vérifier la commande. Réessayez.",trackStatus:"Statut",trackReference:"Référence",trackDate:"Date de création",eyebrow:"MARCHÉ NUMÉRIQUE NOUVELLE GÉNÉRATION",headline:"PASSEZ<br><span>AU NIVEAU SUPÉRIEUR.</span>",intro:"Découvrez des produits numériques, outils et essentiels gaming premium.",explore:"Explorer la boutique",feature1:"Produits sélectionnés",feature1d:"L'essentiel du numérique au même endroit.",feature2:"Expérience protégée",feature2d:"Propulsé par l'infrastructure Cloudflare.",feature3:"Conçu pour mobile",feature3d:"Une expérience fluide sur tous les écrans.",collection:"LA COLLECTION",featured:"Produits en vedette",connecting:"Connexion…",loading:"Chargement des produits…",help:"BESOIN D'AIDE ?",helpTitle:"Nous sommes là pour vous aider.",helpText:"Les options de contact et d'assistance seront ajoutées avant le lancement.",online:"Boutique en ligne",empty:"Aucun produit publié pour le moment.",category:"NUMÉRIQUE",defaultDescription:"Produit numérique premium.",error:"L'API de la boutique n'est pas encore connectée.",order:"Commander ce produit",orderTitle:"Demande de commande",yourName:"Votre nom",yourEmail:"Adresse e-mail",yourPhone:"Téléphone (facultatif)",yourNote:"Note (facultatif)",sendOrder:"Envoyer la demande",cancel:"Annuler",sending:"Envoi…",orderSuccess:"Votre demande a été reçue. Aucun paiement en ligne n’a été effectué. Nous vous contacterons pour confirmer le paiement manuel. Référence : ",paymentNotice:"Il s’agit uniquement d’une demande. N’envoyez aucun paiement avant la confirmation du moyen et des détails par la boutique.",orderError:"Impossible d'envoyer la demande. Réessayez.",outOfStock:"Rupture de stock",stockLeft:"en stock",stockAvailable:"Disponible : ",unlimited:"Disponible"},
 es:{store:"Tienda",features:"Funciones",support:"Ayuda",account:"Cuenta",trackNav:"Seguir pedido",trackEyebrow:"ESTADO DEL PEDIDO",trackTitle:"Sigue tu pedido.",trackButton:"Seguir pedido",explore:"Explorar tienda",featured:"Productos destacados",helpTitle:"Estamos aquí para ayudarte.",online:"Tienda disponible",empty:"Aún no hay productos publicados.",order:"Solicitar este producto",yourName:"Tu nombre",yourEmail:"Correo electrónico",sendOrder:"Enviar solicitud",cancel:"Cancelar",outOfStock:"Agotado"},
 hi:{store:"स्टोर",features:"विशेषताएँ",support:"सहायता",account:"खाता",trackNav:"ऑर्डर ट्रैक करें",trackTitle:"अपना ऑर्डर ट्रैक करें।",trackButton:"ट्रैक करें",explore:"स्टोर देखें",featured:"विशेष उत्पाद",helpTitle:"हम मदद के लिए यहाँ हैं।",online:"स्टोर ऑनलाइन",empty:"अभी कोई उत्पाद प्रकाशित नहीं है।",order:"इस उत्पाद का अनुरोध करें",yourName:"आपका नाम",yourEmail:"ईमेल पता",sendOrder:"अनुरोध भेजें",cancel:"रद्द करें",outOfStock:"स्टॉक खत्म"},
 tr:{store:"Mağaza",features:"Özellikler",support:"Destek",account:"Hesap",trackNav:"Sipariş takibi",trackTitle:"Siparişini takip et.",trackButton:"Takip et",explore:"Mağazayı keşfet",featured:"Öne çıkan ürünler",helpTitle:"Yardım etmek için buradayız.",online:"Mağaza çevrimiçi",empty:"Henüz ürün yayınlanmadı.",order:"Bu ürünü iste",yourName:"Adınız",yourEmail:"E-posta adresi",sendOrder:"Talep gönder",cancel:"İptal",outOfStock:"Stokta yok"},
 zh:{store:"商店",features:"功能",support:"支持",account:"账户",trackNav:"查询订单",trackTitle:"查询您的订单。",trackButton:"查询订单",explore:"浏览商店",featured:"推荐产品",helpTitle:"我们随时为您提供帮助。",online:"商店在线",empty:"暂无已发布产品。",order:"申请此产品",yourName:"您的姓名",yourEmail:"电子邮箱",sendOrder:"提交申请",cancel:"取消",outOfStock:"缺货"},
 pt:{store:"Loja",features:"Recursos",support:"Suporte",account:"Conta",trackNav:"Rastrear pedido",trackTitle:"Acompanhe seu pedido.",trackButton:"Rastrear pedido",explore:"Explorar loja",featured:"Produtos em destaque",helpTitle:"Estamos aqui para ajudar.",online:"Loja online",empty:"Nenhum produto publicado ainda.",order:"Solicitar este produto",yourName:"Seu nome",yourEmail:"E-mail",sendOrder:"Enviar solicitação",cancel:"Cancelar",outOfStock:"Esgotado"},
 id:{store:"Toko",features:"Fitur",support:"Dukungan",account:"Akun",trackNav:"Lacak pesanan",trackTitle:"Lacak pesanan Anda.",trackButton:"Lacak pesanan",explore:"Jelajahi toko",featured:"Produk unggulan",helpTitle:"Kami siap membantu.",online:"Toko online",empty:"Belum ada produk diterbitkan.",order:"Minta produk ini",yourName:"Nama Anda",yourEmail:"Alamat email",sendOrder:"Kirim permintaan",cancel:"Batal",outOfStock:"Stok habis"},
 ru:{store:"Магазин",features:"Возможности",support:"Поддержка",account:"Аккаунт",trackNav:"Отследить заказ",trackTitle:"Отследите свой заказ.",trackButton:"Отследить",explore:"Открыть магазин",featured:"Популярные продукты",helpTitle:"Мы готовы помочь.",online:"Магазин онлайн",empty:"Пока нет опубликованных продуктов.",order:"Запросить продукт",yourName:"Ваше имя",yourEmail:"Электронная почта",sendOrder:"Отправить запрос",cancel:"Отмена",outOfStock:"Нет в наличии"}

};
let productsCache=[];
let selectedProduct=null;
function setLanguage(lang){
 const t={...translations.en,...(translations[lang]||{})};
 document.documentElement.lang=lang;
 document.documentElement.dir=lang==="ar"?"rtl":"ltr";
 document.querySelectorAll("[data-i18n]").forEach(el=>{const key=el.dataset.i18n;if(t[key])el.innerHTML=t[key];});
 try{localStorage.setItem("enzo-language",lang);}catch{}
 loadProducts();
}
const money=cents=>new Intl.NumberFormat(languageSelect?.value==="fr"?"fr-FR":languageSelect?.value==="ar"?"ar-MA":"en-US",{style:"currency",currency:"USD"}).format((cents||0)/100);
async function loadProducts(){
 const lang=languageSelect?.value||"en";const t={...translations.en,...(translations[lang]||{})};
 const base=window.ENZO_CONFIG?.API_BASE||"";
 if(!base||base.includes("REPLACE-WITH")){statusEl.textContent=t.connecting;grid.innerHTML='<div class="empty">'+t.error+'</div>';return;}
 try{
  const response=await fetch(`${base}/api/products`);if(!response.ok)throw new Error("API unavailable");
  const data=await response.json();productsCache=data.products||[];statusEl.textContent=t.online;
  grid.innerHTML=productsCache.map(p=>`<article class="product"><small>${escapeHtml(p.category||t.category)}</small><h3>${escapeHtml(p.name)}</h3><p>${escapeHtml(p.description||t.defaultDescription)}</p><div class="price">${money(p.price_cents)}</div><div class="stock-note ${Number(p.stock_unlimited)===1?"stock-unlimited":Number(p.stock)>0?"stock-in":"stock-out"}">${Number(p.stock_unlimited)===1?t.unlimited:(Number(p.stock)>0?escapeHtml(t.stockAvailable)+escapeHtml(p.stock)+" "+escapeHtml(t.stockLeft):t.outOfStock)}</div><button class="order-button" data-product-id="${escapeHtml(p.id)}" ${Number(p.stock_unlimited)!==1&&Number(p.stock)<=0?"disabled":""}>${t.order}</button></article>`).join("")||'<div class="empty">'+t.empty+'</div>';
 }catch(e){statusEl.textContent=t.error;grid.innerHTML='<div class="empty">'+t.error+'</div>';}
}
function escapeHtml(value){return String(value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function renderOrderForm(product){
 const lang=languageSelect?.value||"en";const t={...translations.en,...(translations[lang]||{})};
 selectedProduct=product;
 let panel=document.querySelector("#order-panel");
 if(!panel){panel=document.createElement("section");panel.id="order-panel";panel.className="order-panel";grid.after(panel);}
 panel.innerHTML=`<h2>${t.orderTitle}: ${escapeHtml(product.name)}</h2><form id="order-form"><input name="customer_name" placeholder="${t.yourName}" required maxlength="100"><input name="customer_email" type="email" placeholder="${t.yourEmail}" required maxlength="190"><input name="customer_phone" placeholder="${t.yourPhone}" maxlength="40"><textarea name="note" placeholder="${t.yourNote}" maxlength="1000"></textarea><div class="order-actions"><button type="submit">${t.sendOrder}</button><button type="button" class="order-cancel">${t.cancel}</button></div><p id="order-message" role="status"></p></form>`;
 panel.scrollIntoView({behavior:"smooth",block:"center"});
 panel.querySelector(".order-cancel").addEventListener("click",()=>panel.remove());
 panel.querySelector("#order-form").addEventListener("submit",async e=>{
  e.preventDefault();const form=e.currentTarget;const button=form.querySelector('[type="submit"]');const message=form.querySelector("#order-message");
  button.disabled=true;button.textContent=t.sending;
  const values=new FormData(form);
  try{
   const response=await fetch(`${window.ENZO_CONFIG.API_BASE}/api/orders`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({product_id:product.id,customer_name:values.get("customer_name"),customer_email:values.get("customer_email"),customer_phone:values.get("customer_phone"),note:values.get("note")})});
   const data=await response.json();if(!response.ok)throw new Error(data.error||t.orderError);
   form.innerHTML=`<div class="order-success"><p>${t.orderSuccess}<strong>${escapeHtml(data.reference)}</strong></p><p class="payment-notice">${t.paymentNotice}</p><button type="button" class="order-track-link">${t.trackNow}</button></div>`;form.querySelector(".order-track-link").addEventListener("click",()=>{const tracker=document.querySelector("#track-form");tracker.elements.reference.value=data.reference;tracker.elements.email.value=String(values.get("customer_email")||"").trim();document.querySelector("#track").scrollIntoView({behavior:"smooth",block:"center"});});
  }catch(err){message.textContent=err.message||t.orderError;button.disabled=false;button.textContent=t.sendOrder;}
 });
}
grid.addEventListener("click",e=>{
 const button=e.target.closest("[data-product-id]");if(!button)return;
 const product=productsCache.find(p=>p.id===button.dataset.productId);if(product)renderOrderForm(product);
});
let saved="en";try{saved=localStorage.getItem("enzo-language")||"en";}catch{}
if(languageSelect){languageSelect.value=translations[saved]?saved:"en";languageSelect.addEventListener("change",()=>{setLanguage(languageSelect.value);fetch("/api/auth/account",{method:"PATCH",credentials:"same-origin",headers:{"Content-Type":"application/json"},body:JSON.stringify({preferred_language:languageSelect.value})}).catch(()=>{});});}
setLanguage(languageSelect?.value||"en");
fetch("/api/auth/account",{credentials:"same-origin",cache:"no-store"}).then(r=>r.ok?r.json():null).then(d=>{const preferred=d?.user?.preferred_language;if(preferred&&translations[preferred]&&languageSelect){languageSelect.value=preferred;setLanguage(preferred);}}).catch(()=>{});

const trackForm=document.querySelector("#track-form");
if(trackForm){
 trackForm.addEventListener("submit",async e=>{
  e.preventDefault();
  const lang=languageSelect?.value||"en",t={...translations.en,...(translations[lang]||{})};
  const button=trackForm.querySelector('button[type="submit"]');
  const result=document.querySelector("#track-result");
  const values=new FormData(trackForm);
  const reference=String(values.get("reference")||"").trim().toUpperCase();
  const email=String(values.get("email")||"").trim().toLowerCase();
  button.disabled=true;button.textContent=t.trackLoading;result.textContent="";
  try{
   const base=window.ENZO_CONFIG?.API_BASE||"";
   const url=new URL(base+"/api/orders/track",location.origin);
   url.searchParams.set("reference",reference);url.searchParams.set("email",email);
   const response=await fetch(url.toString());const data=await response.json();
   if(!response.ok){if(response.status===404)throw new Error(t.trackNotFound);throw new Error(data.error||t.trackError);}
   const order=data.order;
   const labels={pending:lang==="ar"?"في انتظار الدفع":lang==="fr"?"En attente de paiement":"Awaiting payment",processing:lang==="ar"?"تم تأكيد الدفع / قيد التجهيز":lang==="fr"?"Paiement confirmé / préparation":"Payment confirmed / processing",completed:lang==="ar"?"مكتمل":lang==="fr"?"Terminée":"Completed",cancelled:lang==="ar"?"ملغى":lang==="fr"?"Annulée":"Cancelled"};
   result.innerHTML='<article class="track-card"><div class="track-card-top"><span>'+escapeHtml(t.trackReference)+'</span><strong>'+escapeHtml(order.reference)+'</strong></div><h3>'+escapeHtml(order.product_name)+'</h3><div class="track-meta"><span>'+escapeHtml(t.trackStatus)+'</span><b class="status-'+escapeHtml(order.status)+'">'+escapeHtml(labels[order.status]||order.status)+'</b></div><div class="track-meta"><span>'+escapeHtml(t.trackDate)+'</span><b>'+escapeHtml(order.created_at)+'</b></div></article>';
  }catch(err){result.textContent=err.message||t.trackError;}
  finally{button.disabled=false;button.textContent=t.trackButton;}
 });
}
