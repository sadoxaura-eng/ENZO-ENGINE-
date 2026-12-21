// Administrator-managed storefront settings. Text is applied after each language switch.
let enzoManagedSettings={};
function applyEnzoManagedSettings(){
 const s=enzoManagedSettings,lang=document.querySelector("#language")?.value||"en";
 let layout=s.store_layout;if(typeof layout==="string"){try{layout=JSON.parse(layout)}catch{layout={}}}
 const sectionMap={hero:".hero",features:"#features",store:"#store",track:"#track",support:"#support"};
 for(const [key,selector] of Object.entries(sectionMap)){const el=document.querySelector(selector);if(el)el.hidden=!!layout&&layout[key]===false;}
 if(layout&&Array.isArray(layout.order)){const main=document.querySelector("main");if(main){const nodes=layout.order.map(k=>document.querySelector(sectionMap[k])).filter(Boolean);for(const node of nodes)main.append(node);}}
 const put=(selector,value)=>{if(value!==undefined&&value!==null&&String(value)!==""){document.querySelectorAll(selector).forEach(el=>{el.textContent=String(value);});}};
 put(".hero h1",s.hero_title);put(".hero .hero-overline .eyebrow",s.hero_eyebrow);put(".hero .hero-intro,.hero .intro,.hero > p",s.hero_subtitle);put(".hero .cta span",s.hero_cta);
 put(".store .section-head .eyebrow",s.collection_label);put(".store .section-head h2",s.featured_title);
 put(".feature-premium h3",s.feature1_title);put(".feature-premium p",s.feature1_text);put(".feature-fast h3",s.feature3_title);put(".feature-fast p",s.feature3_text);
 put("#support h2",s.support_title);put("#support .support-caption",s.support_caption||s.support_text);put("footer small",s.footer_text);
 if(s.hero_image){try{const u=new URL(s.hero_image,location.href);if(["https:","http:"].includes(u.protocol))document.querySelectorAll(".hero-art,.ee-intro-art").forEach(img=>img.src=u.href);}catch{}}
 if(s.accent_color&&/^#[0-9a-f]{6}$/i.test(s.accent_color))document.documentElement.style.setProperty("--ee-admin-accent",s.accent_color);
 if(s.background_color&&/^#[0-9a-f]{6}$/i.test(s.background_color)){document.documentElement.style.setProperty("--ee-admin-background",s.background_color);document.body.style.backgroundColor=s.background_color;}
 let theme=document.querySelector("#ee-admin-theme");if(!theme){theme=document.createElement("style");theme.id="ee-admin-theme";document.head.append(theme);}
 const accent=s.accent_color&&/^#[0-9a-f]{6}$/i.test(s.accent_color)?s.accent_color:"#d946ef";theme.textContent=".ee-admin-announcement{background:"+accent+"!important}.hero .cta,.topbar .account{border-color:"+accent+"!important}.hero .eyebrow,.store .section-head .eyebrow{color:"+accent+"!important}";
 if(Object.prototype.hasOwnProperty.call(s,"announcement")){let bar=document.querySelector(".ee-admin-announcement");if(s.announcement){if(!bar){bar=document.createElement("div");bar.className="ee-admin-announcement";document.querySelector(".topbar")?.after(bar);}if(bar){bar.textContent=String(s.announcement);bar.style.cssText="padding:10px 16px;text-align:center;font-weight:700;background:var(--ee-admin-accent,#d946ef);color:#fff";}}else if(bar)bar.remove();}

 // Admin-managed custom sections are rendered with textContent to keep content safe.
 let custom=s.custom_sections;if(typeof custom==="string"){try{custom=JSON.parse(custom)}catch{custom=[]}}
 const main=document.querySelector("main");
 if(main&&Array.isArray(custom)){
   main.querySelectorAll("[data-enzo-custom-section]").forEach(el=>el.remove());
   for(const item of custom){if(!item||item.active===false||!item.title||!item.text)continue;
     const section=document.createElement("section");section.className="ee-custom-section";section.dataset.enzoCustomSection=item.id||"custom";
     section.style.cssText="margin:28px auto;padding:clamp(22px,4vw,42px);max-width:1100px;border:1px solid #ffffff22;border-radius:22px;background:linear-gradient(145deg,#151827dd,#0c1020dd);color:inherit;overflow:hidden";
     const heading=document.createElement("h2");heading.textContent=String(item.title).slice(0,120);heading.style.cssText="font-size:clamp(22px,4vw,34px);margin:0 0 14px";
     const paragraph=document.createElement("p");paragraph.textContent=String(item.text).slice(0,1500);paragraph.style.cssText="line-height:1.8;white-space:pre-wrap;opacity:.86;margin:0";
     section.append(heading);
     if(typeof item.image==="string"&&/^https?:\/\//i.test(item.image)){const img=document.createElement("img");img.src=item.image;img.alt=String(item.title).slice(0,120);img.loading="lazy";img.style.cssText="display:block;width:100%;max-height:360px;object-fit:cover;border-radius:16px;margin:16px 0";section.append(img)}
     section.append(paragraph);
     if(typeof item.button==="string"&&item.button.trim()&&typeof item.link==="string"&&/^https?:\/\//i.test(item.link)){const link=document.createElement("a");link.href=item.link;link.target="_blank";link.rel="noopener noreferrer";link.textContent=item.button.slice(0,60);link.style.cssText="display:inline-flex;margin-top:18px;padding:11px 18px;border-radius:10px;background:var(--ee-admin-accent,#d946ef);color:white;text-decoration:none;font-weight:700";section.append(link)}
     main.append(section);
   }
 }
 const channel=document.querySelector(".social-channel"),profile=document.querySelector(".social-profile");
 for(const [el,value] of [[channel,s.telegram_channel_url],[profile,s.telegram_profile_url]])if(el&&value){try{const u=new URL(value);if(["https:","http:"].includes(u.protocol))el.href=u.href;}catch{}}
 let overrides=s.language_overrides;if(typeof overrides==="string"){try{overrides=JSON.parse(overrides);}catch{overrides={};}}
 const selected=overrides&&typeof overrides==="object"&&!Array.isArray(overrides)?overrides[lang]:null;
 if(selected&&typeof selected==="object"&&!Array.isArray(selected))document.querySelectorAll("[data-i18n]").forEach(el=>{const key=el.dataset.i18n;if(Object.prototype.hasOwnProperty.call(selected,key)&&typeof selected[key]==="string")el.textContent=selected[key];});
}
(async()=>{try{const response=await fetch((window.ENZO_CONFIG?.API_BASE||"")+"/api/site-settings",{cache:"no-store"});if(!response.ok)return;const data=await response.json();enzoManagedSettings=data.settings||{};applyEnzoManagedSettings();}catch{}})();
const grid=document.querySelector("#products");
const statusEl=document.querySelector("#api-status");
const languageSelect=document.querySelector("#language");
const translations={
 en:{liveStatsTitle:"LIVE STORE ACTIVITY",last24Hours:"LAST 24 HOURS",siteVisits:"Website visits",uniqueVisitors:"Unique visitors",newRegistrations:"New registrations",statsAutoRefresh:"Automatically updated · Rolling 24-hour period",store:"Store",features:"Features",support:"Support",account:"Account",trackNav:"Track order",trackEyebrow:"ORDER STATUS",trackTitle:"Track your order.",trackIntro:"Enter the reference from your order confirmation and the email used at checkout.",trackButton:"Track order",trackNow:"Track this order",trackLoading:"Checking your order…",trackNotFound:"We could not find an order with those details.",trackError:"Unable to check your order right now. Please try again.",trackStatus:"Order status",trackReference:"Reference",trackDate:"Created",eyebrow:"NEXT-GEN DIGITAL MARKETPLACE",headline:"POWER YOUR<br><span>NEXT LEVEL.</span>",intro:"Discover premium digital products, tools and gaming essentials.",explore:"Explore Store",feature1:"Curated products",feature1d:"Digital essentials in one place.",feature2:"Protected experience",feature2d:"Built on Cloudflare infrastructure.",feature3:"Made for mobile",feature3d:"A clean experience on every screen.",collection:"THE COLLECTION",featured:"Featured products",connecting:"Connecting…",loading:"Loading products…",help:"NEED HELP?",helpTitle:"We're here to help.",helpText:"Contact and support options will be added before launch.",online:"Store online",empty:"No products published yet.",category:"DIGITAL",defaultDescription:"Premium digital product.",error:"The store API is not connected yet.",order:"Request this product",addToCart:"Add to cart",cartTitle:"Your cart",cartEmpty:"Your cart is empty.",cartCheckout:"Send order requests",cartContinue:"Continue shopping",cartRemove:"Remove",cartQty:"Qty",cartTotal:"Total",cartName:"Your name",cartEmail:"Email address",cartPhone:"Phone (optional)",cartNote:"Note (optional)",cartSending:"Sending requests…",cartDone:"Your requests were received. Each item has its own reference:",cartPartial:"Some requests were sent, but one or more items failed:",cartError:"Could not send cart requests. Please try again.",orderTitle:"Place an order request",yourName:"Your name",yourEmail:"Email address",yourPhone:"Phone (optional)",yourNote:"Note (optional)",sendOrder:"Send request",cancel:"Cancel",sending:"Sending…",orderSuccess:"Your order request was received. No online payment was taken. We will contact you with manual payment instructions. Reference: ",paymentNotice:"This is an order request only. Do not send money until the store confirms the payment method and details.",orderError:"Could not send your request. Please try again.",outOfStock:"Out of stock",stockLeft:"left in stock",stockAvailable:"Available: ",unlimited:"Available"},
 ar:{liveStatsTitle:"إحصائيات المتجر المباشرة",last24Hours:"آخر 24 ساعة",siteVisits:"عدد زيارات الموقع",uniqueVisitors:"الزوار الفريدون",newRegistrations:"التسجيلات الجديدة",statsAutoRefresh:"تحديث تلقائي · إحصائيات آخر 24 ساعة",store:"المتجر",features:"المميزات",support:"الدعم",account:"الحساب",trackNav:"تتبع الطلب",trackEyebrow:"حالة الطلب",trackTitle:"تتبع طلبك.",trackIntro:"أدخل رقم الطلب والبريد الإلكتروني المستخدم عند الشراء.",trackButton:"تتبع الطلب",trackNow:"تتبع هذا الطلب",trackLoading:"جارٍ البحث عن طلبك…",trackNotFound:"لم نعثر على طلب بهذه البيانات.",trackError:"تعذر التحقق من الطلب حالياً. حاول مرة أخرى.",trackStatus:"حالة الطلب",trackReference:"رقم الطلب",trackDate:"تاريخ الطلب",eyebrow:"متجر رقمي من الجيل الجديد",headline:"ارتقِ بتجربتك<br><span>إلى المستوى التالي.</span>",intro:"اكتشف منتجات رقمية وأدوات ومستلزمات ألعاب مميزة.",explore:"اكتشف المتجر",feature1:"منتجات مختارة",feature1d:"كل احتياجاتك الرقمية في مكان واحد.",feature2:"تجربة محمية",feature2d:"مبني على بنية Cloudflare.",feature3:"مصمم للهاتف",feature3d:"تجربة سلسة على جميع الشاشات.",collection:"مجموعتنا",featured:"منتجات مميزة",connecting:"جاري الاتصال…",loading:"جاري تحميل المنتجات…",help:"هل تحتاج للمساعدة؟",helpTitle:"نحن هنا لمساعدتك.",helpText:"ستتم إضافة وسائل التواصل والدعم قبل الإطلاق.",online:"المتجر متصل",empty:"لا توجد منتجات منشورة حالياً.",category:"رقمي",defaultDescription:"منتج رقمي مميز.",error:"واجهة المنتجات غير متصلة حالياً.",order:"اطلب هذا المنتج",addToCart:"أضف إلى السلة",cartTitle:"سلة المشتريات",cartEmpty:"السلة فارغة حالياً.",cartCheckout:"إرسال طلبات الشراء",cartContinue:"متابعة التسوق",cartRemove:"حذف",cartQty:"الكمية",cartTotal:"المجموع",cartName:"الاسم الكامل",cartEmail:"البريد الإلكتروني",cartPhone:"الهاتف (اختياري)",cartNote:"ملاحظة (اختياري)",cartSending:"جارٍ إرسال الطلبات…",cartDone:"توصلنا بطلباتك. لكل منتج رقم طلب خاص به:",cartPartial:"تم إرسال بعض الطلبات، لكن تعذر إرسال طلب أو أكثر:",cartError:"تعذر إرسال طلبات السلة. حاول مرة أخرى.",orderTitle:"إرسال طلب شراء",yourName:"الاسم الكامل",yourEmail:"البريد الإلكتروني",yourPhone:"الهاتف (اختياري)",yourNote:"ملاحظة (اختياري)",sendOrder:"إرسال الطلب",cancel:"إلغاء",sending:"جارٍ الإرسال…",orderSuccess:"تم استلام طلبك. لم يتم سحب أي مبلغ عبر الإنترنت. سنتواصل معك لتأكيد طريقة الدفع اليدوي. رقم الطلب: ",paymentNotice:"هذا طلب شراء فقط. لا ترسل أي أموال حتى يؤكد المتجر طريقة الدفع والتفاصيل.",orderError:"تعذر إرسال الطلب. حاول مرة أخرى.",outOfStock:"نفدت الكمية",stockLeft:"متبقية في المخزون",stockAvailable:"المتوفر: ",unlimited:"متوفر"},
 fr:{store:"Boutique",features:"Fonctionnalités",support:"Assistance",account:"Compte",trackNav:"Suivre la commande",trackEyebrow:"ÉTAT DE LA COMMANDE",trackTitle:"Suivez votre commande.",trackIntro:"Saisissez la référence de commande et l’adresse e-mail utilisée lors de l’achat.",trackButton:"Suivre",trackNow:"Suivre cette commande",trackLoading:"Vérification de votre commande…",trackNotFound:"Aucune commande trouvée avec ces informations.",trackError:"Impossible de vérifier la commande. Réessayez.",trackStatus:"Statut",trackReference:"Référence",trackDate:"Date de création",eyebrow:"MARCHÉ NUMÉRIQUE NOUVELLE GÉNÉRATION",headline:"PASSEZ<br><span>AU NIVEAU SUPÉRIEUR.</span>",intro:"Découvrez des produits numériques, outils et essentiels gaming premium.",explore:"Explorer la boutique",feature1:"Produits sélectionnés",feature1d:"L'essentiel du numérique au même endroit.",feature2:"Expérience protégée",feature2d:"Propulsé par l'infrastructure Cloudflare.",feature3:"Conçu pour mobile",feature3d:"Une expérience fluide sur tous les écrans.",collection:"LA COLLECTION",featured:"Produits en vedette",connecting:"Connexion…",loading:"Chargement des produits…",help:"BESOIN D'AIDE ?",helpTitle:"Nous sommes là pour vous aider.",helpText:"Les options de contact et d'assistance seront ajoutées avant le lancement.",online:"Boutique en ligne",empty:"Aucun produit publié pour le moment.",category:"NUMÉRIQUE",defaultDescription:"Produit numérique premium.",error:"L'API de la boutique n'est pas encore connectée.",order:"Commander ce produit",orderTitle:"Demande de commande",yourName:"Votre nom",yourEmail:"Adresse e-mail",yourPhone:"Téléphone (facultatif)",yourNote:"Note (facultatif)",sendOrder:"Envoyer la demande",cancel:"Annuler",sending:"Envoi…",orderSuccess:"Votre demande a été reçue. Aucun paiement en ligne n’a été effectué. Nous vous contacterons pour confirmer le paiement manuel. Référence : ",paymentNotice:"Il s’agit uniquement d’une demande. N’envoyez aucun paiement avant la confirmation du moyen et des détails par la boutique.",orderError:"Impossible d'envoyer la demande. Réessayez.",outOfStock:"Rupture de stock",stockLeft:"en stock",stockAvailable:"Disponible : ",unlimited:"Disponible"},
 es:{store:"Tienda",features:"Funciones",support:"Ayuda",account:"Cuenta",trackNav:"Seguir pedido",trackEyebrow:"ESTADO DEL PEDIDO",trackTitle:"Sigue tu pedido.",trackButton:"Seguir pedido",explore:"Explorar tienda",featured:"Productos destacados",helpTitle:"Estamos aquí para ayudarte.",online:"Tienda disponible",empty:"Aún no hay productos publicados.",order:"Solicitar este producto",yourName:"Tu nombre",yourEmail:"Correo electrónico",sendOrder:"Enviar solicitud",cancel:"Cancelar",outOfStock:"Agotado"},
 hi:{store:"स्टोर",features:"विशेषताएँ",support:"सहायता",account:"खाता",trackNav:"ऑर्डर ट्रैक करें",trackTitle:"अपना ऑर्डर ट्रैक करें।",trackButton:"ट्रैक करें",explore:"स्टोर देखें",featured:"विशेष उत्पाद",helpTitle:"हम मदद के लिए यहाँ हैं।",online:"स्टोर ऑनलाइन",empty:"अभी कोई उत्पाद प्रकाशित नहीं है।",order:"इस उत्पाद का अनुरोध करें",yourName:"आपका नाम",yourEmail:"ईमेल पता",sendOrder:"अनुरोध भेजें",cancel:"रद्द करें",outOfStock:"स्टॉक खत्म"},
 tr:{store:"Mağaza",features:"Özellikler",support:"Destek",account:"Hesap",trackNav:"Sipariş takibi",trackTitle:"Siparişini takip et.",trackButton:"Takip et",explore:"Mağazayı keşfet",featured:"Öne çıkan ürünler",helpTitle:"Yardım etmek için buradayız.",online:"Mağaza çevrimiçi",empty:"Henüz ürün yayınlanmadı.",order:"Bu ürünü iste",yourName:"Adınız",yourEmail:"E-posta adresi",sendOrder:"Talep gönder",cancel:"İptal",outOfStock:"Stokta yok"},
 zh:{store:"商店",features:"功能",support:"支持",account:"账户",trackNav:"查询订单",trackTitle:"查询您的订单。",trackButton:"查询订单",explore:"浏览商店",featured:"推荐产品",helpTitle:"我们随时为您提供帮助。",online:"商店在线",empty:"暂无已发布产品。",order:"申请此产品",yourName:"您的姓名",yourEmail:"电子邮箱",sendOrder:"提交申请",cancel:"取消",outOfStock:"缺货"},
 pt:{store:"Loja",features:"Recursos",support:"Suporte",account:"Conta",trackNav:"Rastrear pedido",trackTitle:"Acompanhe seu pedido.",trackButton:"Rastrear pedido",explore:"Explorar loja",featured:"Produtos em destaque",helpTitle:"Estamos aqui para ajudar.",online:"Loja online",empty:"Nenhum produto publicado ainda.",order:"Solicitar este produto",yourName:"Seu nome",yourEmail:"E-mail",sendOrder:"Enviar solicitação",cancel:"Cancelar",outOfStock:"Esgotado"},
 id:{store:"Toko",features:"Fitur",support:"Dukungan",account:"Akun",trackNav:"Lacak pesanan",trackTitle:"Lacak pesanan Anda.",trackButton:"Lacak pesanan",explore:"Jelajahi toko",featured:"Produk unggulan",helpTitle:"Kami siap membantu.",online:"Toko online",empty:"Belum ada produk diterbitkan.",order:"Minta produk ini",yourName:"Nama Anda",yourEmail:"Alamat email",sendOrder:"Kirim permintaan",cancel:"Batal",outOfStock:"Stok habis"},
 ru:{store:"Магазин",features:"Возможности",support:"Поддержка",account:"Аккаунт",trackNav:"Отследить заказ",trackTitle:"Отследите свой заказ.",trackButton:"Отследить",explore:"Открыть магазин",featured:"Популярные продукты",helpTitle:"Мы готовы помочь.",online:"Магазин онлайн",empty:"Пока нет опубликованных продуктов.",order:"Запросить продукт",yourName:"Ваше имя",yourEmail:"Электронная почта",sendOrder:"Отправить запрос",cancel:"Отмена",outOfStock:"Нет в наличии"}

};
// Complete storefront UI translations (including sections and order flow).
Object.assign(translations.es,{
 trackIntro:"Introduce la referencia del pedido y el correo usado al comprar.",trackNow:"Seguir este pedido",trackLoading:"Comprobando tu pedido…",trackNotFound:"No encontramos ningún pedido con esos datos.",trackError:"No se pudo comprobar el pedido. Inténtalo de nuevo.",trackStatus:"Estado",trackReference:"Referencia",trackDate:"Fecha",feature1d:"Todo lo digital en un solo lugar.",feature2d:"Protección con infraestructura Cloudflare.",feature3:"Diseñado para móviles",feature3d:"Una experiencia fluida en cualquier pantalla.",collection:"LA COLECCIÓN",connecting:"Conectando…",loading:"Cargando productos…",help:"¿NECESITAS AYUDA?",helpText:"Las opciones de contacto estarán disponibles antes del lanzamiento.",category:"DIGITAL",defaultDescription:"Producto digital premium.",error:"La tienda no está conectada todavía.",orderTitle:"Solicitar un pedido",yourPhone:"Teléfono (opcional)",yourNote:"Nota (opcional)",sending:"Enviando…",orderSuccess:"Recibimos tu solicitud. No se realizó ningún pago. Te contactaremos para confirmar el pago manual. Referencia: ",paymentNotice:"Esta es solo una solicitud. No envíes dinero hasta que la tienda confirme el método y los detalles de pago.",orderError:"No se pudo enviar la solicitud.",stockLeft:"disponibles",stockAvailable:"Disponibles: ",unlimited:"Disponible"
});
Object.assign(translations.hi,{
 trackEyebrow:"ऑर्डर की स्थिति",trackIntro:"ऑर्डर रेफ़रेंस और खरीदारी के समय इस्तेमाल किया गया ईमेल दर्ज करें।",trackNow:"यह ऑर्डर ट्रैक करें",trackLoading:"ऑर्डर जाँचा जा रहा है…",trackNotFound:"इन विवरणों से कोई ऑर्डर नहीं मिला।",trackError:"अभी ऑर्डर जाँचा नहीं जा सका।",trackStatus:"स्थिति",trackReference:"रेफ़रेंस",trackDate:"बनाने की तारीख",eyebrow:"नई पीढ़ी का डिजिटल मार्केटप्लेस",intro:"प्रीमियम डिजिटल उत्पाद, टूल और गेमिंग ज़रूरतें खोजें।",feature1d:"सभी डिजिटल ज़रूरतें एक ही जगह।",feature2d:"Cloudflare सुरक्षा पर आधारित।",feature3:"मोबाइल के लिए बनाया गया",feature3d:"हर स्क्रीन पर आसान अनुभव।",collection:"हमारा संग्रह",connecting:"कनेक्ट हो रहा है…",loading:"उत्पाद लोड हो रहे हैं…",help:"मदद चाहिए?",helpText:"लॉन्च से पहले संपर्क विकल्प जोड़े जाएँगे।",category:"डिजिटल",defaultDescription:"प्रीमियम डिजिटल उत्पाद।",error:"स्टोर API अभी कनेक्ट नहीं है।",orderTitle:"ऑर्डर अनुरोध",yourPhone:"फ़ोन (वैकल्पिक)",yourNote:"नोट (वैकल्पिक)",sending:"भेजा जा रहा है…",orderSuccess:"आपका अनुरोध मिल गया। ऑनलाइन भुगतान नहीं लिया गया। भुगतान निर्देशों के लिए हम संपर्क करेंगे। रेफ़रेंस: ",paymentNotice:"यह केवल ऑर्डर अनुरोध है। भुगतान विवरण की पुष्टि होने से पहले पैसे न भेजें।",orderError:"अनुरोध नहीं भेजा जा सका।",stockLeft:"स्टॉक में शेष",stockAvailable:"उपलब्ध: ",unlimited:"उपलब्ध"
});
Object.assign(translations.tr,{
 trackEyebrow:"SİPARİŞ DURUMU",trackIntro:"Sipariş referansını ve ödeme sırasında kullandığınız e-postayı girin.",trackNow:"Bu siparişi takip et",trackLoading:"Sipariş kontrol ediliyor…",trackNotFound:"Bu bilgilerle sipariş bulunamadı.",trackError:"Sipariş şu anda kontrol edilemiyor.",trackStatus:"Durum",trackReference:"Referans",trackDate:"Oluşturulma",eyebrow:"YENİ NESİL DİJİTAL MAĞAZA",intro:"Premium dijital ürünleri, araçları ve oyun ihtiyaçlarını keşfedin.",feature1d:"Dijital ihtiyaçlar tek yerde.",feature2d:"Cloudflare altyapısıyla korunur.",feature3:"Mobil için tasarlandı",feature3d:"Her ekranda akıcı deneyim.",collection:"KOLEKSİYON",connecting:"Bağlanıyor…",loading:"Ürünler yükleniyor…",help:"YARDIM MI GEREKİYOR?",helpText:"İletişim seçenekleri açılıştan önce eklenecek.",category:"DİJİTAL",defaultDescription:"Premium dijital ürün.",error:"Mağaza API'si henüz bağlı değil.",orderTitle:"Sipariş talebi oluştur",yourPhone:"Telefon (isteğe bağlı)",yourNote:"Not (isteğe bağlı)",sending:"Gönderiliyor…",orderSuccess:"Sipariş talebiniz alındı. Çevrimiçi ödeme alınmadı. Manuel ödeme bilgileri için sizinle iletişime geçeceğiz. Referans: ",paymentNotice:"Bu yalnızca sipariş talebidir. Mağaza ödeme yöntemini doğrulamadan para göndermeyin.",orderError:"Talep gönderilemedi.",stockLeft:"stokta kaldı",stockAvailable:"Mevcut: ",unlimited:"Mevcut"
});
Object.assign(translations.zh,{
 trackEyebrow:"订单状态",trackIntro:"请输入订单编号和结账时使用的电子邮箱。",trackNow:"跟踪此订单",trackLoading:"正在查询订单…",trackNotFound:"未找到符合这些信息的订单。",trackError:"暂时无法查询订单，请稍后重试。",trackStatus:"状态",trackReference:"订单编号",trackDate:"创建时间",eyebrow:"新一代数字商城",intro:"探索优质数字产品、工具和游戏必备品。",feature1d:"所有数字必需品尽在一处。",feature2d:"基于 Cloudflare 基础设施保护。",feature3:"专为手机打造",feature3d:"适配各种屏幕的流畅体验。",collection:"产品系列",connecting:"正在连接…",loading:"正在加载产品…",help:"需要帮助？",helpText:"上线前将添加联系和支持方式。",category:"数字产品",defaultDescription:"优质数字产品。",error:"商城 API 尚未连接。",orderTitle:"提交订单申请",yourPhone:"电话（选填）",yourNote:"备注（选填）",sending:"正在发送…",orderSuccess:"已收到您的订单申请。未进行在线付款。我们将联系您确认手动付款方式。订单编号：",paymentNotice:"这只是订单申请。在商城确认付款方式和详情前，请勿转账。",orderError:"无法发送申请，请重试。",stockLeft:"件库存",stockAvailable:"库存：",unlimited:"有货"
});
Object.assign(translations.pt,{
 trackEyebrow:"STATUS DO PEDIDO",trackIntro:"Informe a referência do pedido e o e-mail usado na compra.",trackNow:"Acompanhar este pedido",trackLoading:"Verificando seu pedido…",trackNotFound:"Não encontramos um pedido com esses dados.",trackError:"Não foi possível verificar o pedido agora.",trackStatus:"Status",trackReference:"Referência",trackDate:"Criado em",eyebrow:"MERCADO DIGITAL DE NOVA GERAÇÃO",intro:"Descubra produtos digitais premium, ferramentas e itens para jogos.",feature1d:"Tudo o que é digital em um só lugar.",feature2d:"Protegido pela infraestrutura Cloudflare.",feature3:"Feito para celular",feature3d:"Experiência fluida em qualquer tela.",collection:"A COLEÇÃO",connecting:"Conectando…",loading:"Carregando produtos…",help:"PRECISA DE AJUDA?",helpText:"As opções de contato serão adicionadas antes do lançamento.",category:"DIGITAL",defaultDescription:"Produto digital premium.",error:"A API da loja ainda não está conectada.",orderTitle:"Solicitar pedido",yourPhone:"Telefone (opcional)",yourNote:"Observação (opcional)",sending:"Enviando…",orderSuccess:"Seu pedido foi recebido. Nenhum pagamento online foi realizado. Entraremos em contato com instruções de pagamento manual. Referência: ",paymentNotice:"Este é apenas um pedido. Não envie dinheiro antes da confirmação do método e dos dados de pagamento.",orderError:"Não foi possível enviar sua solicitação.",stockLeft:"em estoque",stockAvailable:"Disponível: ",unlimited:"Disponível"
});
Object.assign(translations.id,{
 trackEyebrow:"STATUS PESANAN",trackIntro:"Masukkan referensi pesanan dan email yang digunakan saat checkout.",trackNow:"Lacak pesanan ini",trackLoading:"Memeriksa pesanan…",trackNotFound:"Pesanan tidak ditemukan dengan data tersebut.",trackError:"Pesanan belum dapat diperiksa. Coba lagi.",trackStatus:"Status",trackReference:"Referensi",trackDate:"Dibuat",eyebrow:"PASAR DIGITAL GENERASI BARU",intro:"Temukan produk digital premium, alat, dan kebutuhan gaming.",feature1d:"Semua kebutuhan digital di satu tempat.",feature2d:"Dilindungi infrastruktur Cloudflare.",feature3:"Dibuat untuk ponsel",feature3d:"Pengalaman lancar di setiap layar.",collection:"KOLEKSI",connecting:"Menghubungkan…",loading:"Memuat produk…",help:"BUTUH BANTUAN?",helpText:"Opsi kontak akan ditambahkan sebelum peluncuran.",category:"DIGITAL",defaultDescription:"Produk digital premium.",error:"API toko belum terhubung.",orderTitle:"Ajukan pesanan",yourPhone:"Telepon (opsional)",yourNote:"Catatan (opsional)",sending:"Mengirim…",orderSuccess:"Permintaan pesanan diterima. Tidak ada pembayaran online. Kami akan menghubungi Anda untuk instruksi pembayaran manual. Referensi: ",paymentNotice:"Ini hanya permintaan pesanan. Jangan kirim uang sebelum metode dan detail pembayaran dikonfirmasi toko.",orderError:"Permintaan tidak dapat dikirim.",stockLeft:"tersisa",stockAvailable:"Tersedia: ",unlimited:"Tersedia"
});
Object.assign(translations.ru,{
 trackEyebrow:"СТАТУС ЗАКАЗА",trackIntro:"Введите номер заказа и электронную почту, использованную при покупке.",trackNow:"Отследить этот заказ",trackLoading:"Проверяем заказ…",trackNotFound:"Заказ с такими данными не найден.",trackError:"Не удалось проверить заказ. Попробуйте позже.",trackStatus:"Статус",trackReference:"Номер",trackDate:"Создан",eyebrow:"ЦИФРОВОЙ МАРКЕТПЛЕЙС НОВОГО ПОКОЛЕНИЯ",intro:"Откройте для себя премиальные цифровые продукты, инструменты и игровые товары.",feature1d:"Все цифровые товары в одном месте.",feature2d:"Защита на инфраструктуре Cloudflare.",feature3:"Для мобильных устройств",feature3d:"Удобно на любом экране.",collection:"КОЛЛЕКЦИЯ",connecting:"Подключение…",loading:"Загрузка товаров…",help:"НУЖНА ПОМОЩЬ?",helpText:"Контактные данные появятся до запуска.",category:"ЦИФРОВОЙ",defaultDescription:"Премиальный цифровой продукт.",error:"API магазина пока не подключен.",orderTitle:"Запрос заказа",yourPhone:"Телефон (необязательно)",yourNote:"Примечание (необязательно)",sending:"Отправка…",orderSuccess:"Ваш запрос получен. Онлайн-оплата не производилась. Мы свяжемся с вами для инструкций по оплате. Номер: ",paymentNotice:"Это только запрос заказа. Не отправляйте деньги до подтверждения способа и реквизитов оплаты.",orderError:"Не удалось отправить запрос.",stockLeft:"осталось",stockAvailable:"Доступно: ",unlimited:"В наличии"
});
let productsCache=[];
let selectedProduct=null;
function setLanguage(lang){
 const t={...translations.en,...(translations[lang]||{})};
 document.documentElement.lang=lang;
 document.documentElement.dir=lang==="ar"?"rtl":"ltr";
 const dropNavLabels={en:"ENZO DROP",ar:"إصدارات ENZO",fr:"ENZO DROP",es:"ENZO DROP",hi:"ENZO DROP",tr:"ENZO DROP",zh:"ENZO 限时发布",pt:"ENZO DROP",id:"ENZO DROP",ru:"ENZO DROP"};
 const dropNav=document.querySelector('a[href="#enzo-drop"]');if(dropNav)dropNav.textContent=dropNavLabels[lang]||dropNavLabels.en;
 document.querySelectorAll("[data-i18n]").forEach(el=>{const key=el.dataset.i18n;if(t[key])el.innerHTML=t[key];});
 const track= document.querySelector("#track-form"); if(track){track.elements.reference.placeholder=lang==="ar"?"رقم الطلب (EE-XXXXXXXX)":lang==="fr"?"Référence de commande (EE-XXXXXXXX)":lang==="es"?"Referencia del pedido (EE-XXXXXXXX)":lang==="hi"?"ऑर्डर रेफ़रेंस (EE-XXXXXXXX)":lang==="tr"?"Sipariş referansı (EE-XXXXXXXX)":lang==="zh"?"订单编号 (EE-XXXXXXXX)":lang==="pt"?"Referência do pedido (EE-XXXXXXXX)":lang==="id"?"Referensi pesanan (EE-XXXXXXXX)":lang==="ru"?"Номер заказа (EE-XXXXXXXX)":"Order reference (EE-XXXXXXXX)";track.elements.email.placeholder=lang==="ar"?"البريد الإلكتروني":lang==="fr"?"Adresse e-mail":lang==="es"?"Correo electrónico":lang==="hi"?"ईमेल पता":lang==="tr"?"E-posta adresi":lang==="zh"?"电子邮箱":lang==="pt"?"Endereço de e-mail":lang==="id"?"Alamat email":lang==="ru"?"Электронная почта":"Email address";}
 try{localStorage.setItem("enzo-language",lang);}catch{}
 applyEnzoManagedSettings();
  loadProducts();
 renderDropSection();
}
const money=cents=>new Intl.NumberFormat(languageSelect?.value==="fr"?"fr-FR":languageSelect?.value==="ar"?"ar-MA":"en-US",{style:"currency",currency:"USD"}).format((cents||0)/100);
const demoProducts=[
 {name:"NOVA AIM PRO",category:"GAMING TOOLS",description:"A futuristic gaming utility concept with a clean, competitive look.",art:"aim",mark:"N",tone:"violet",price:"SHOWCASE"},
 {name:"NEON BOOST KIT",category:"PERFORMANCE",description:"A neon-styled collection of device and gaming optimization concepts.",art:"boost",mark:"↗",tone:"cyan",price:"SHOWCASE"},
 {name:"VOID ICON PACK",category:"DIGITAL ASSETS",description:"A premium-inspired set of dark interface icons and visual elements.",art:"icons",mark:"✧",tone:"pink",price:"SHOWCASE"},
 {name:"CYBER UI KIT",category:"DESIGN",description:"A futuristic interface concept for creators and digital builders.",art:"ui",mark:"▣",tone:"blue",price:"SHOWCASE"},
 {name:"PULSE SOUND FX",category:"AUDIO",description:"A bold sound-effects concept made for gaming edits and creator projects.",art:"sound",mark:"♫",tone:"orange",price:"SHOWCASE"},
 {name:"ORBIT GAME TOOLS",category:"GAMING",description:"A collection concept for a next-generation gaming setup.",art:"orbit",mark:"◎",tone:"green",price:"SHOWCASE"}
];
function renderDemoProducts(){
 const lang=languageSelect?.value||"en";
 const copy={
  en:{label:"DEMO • NOT FOR SALE",desc:"Fictional showcase item. No purchase or payment is available.",soon:"COMING SOON",categories:["TOOLS","GAMING","ASSETS","DESIGN","AUDIO","GAMING"]},
  ar:{label:"عرض تجريبي • غير متاح للبيع",desc:"منتج تجريبي للعرض فقط. الشراء والدفع غير متاحين.",soon:"قريباً",categories:["أدوات","ألعاب","ملفات","تصميم","صوتيات","ألعاب"]},
  fr:{label:"APERÇU • NON DISPONIBLE À L’ACHAT",desc:"Produit fictif de démonstration. Aucun achat ni paiement n’est disponible.",soon:"BIENTÔT",categories:["OUTILS","JEUX","RESSOURCES","DESIGN","AUDIO","JEUX"]},
  es:{label:"MUESTRA • NO ESTÁ A LA VENTA",desc:"Producto ficticio de muestra. No se aceptan compras ni pagos.",soon:"PRÓXIMAMENTE",categories:["HERRAMIENTAS","JUEGOS","RECURSOS","DISEÑO","AUDIO","JUEGOS"]},
  hi:{label:"डेमो • बिक्री के लिए नहीं",desc:"यह केवल प्रदर्शन के लिए काल्पनिक उत्पाद है। खरीद और भुगतान उपलब्ध नहीं हैं।",soon:"जल्द आ रहा है",categories:["टूल्स","गेमिंग","एसेट्स","डिज़ाइन","ऑडियो","गेमिंग"]},
  tr:{label:"ÖNİZLEME • SATILIK DEĞİL",desc:"Bu yalnızca tanıtım amaçlı örnek bir üründür. Satın alma ve ödeme yapılamaz.",soon:"YAKINDA",categories:["ARAÇLAR","OYUN","DOSYALAR","TASARIM","SES","OYUN"]},
  zh:{label:"演示 • 不出售",desc:"这是仅供展示的虚拟产品，不提供购买或付款。",soon:"即将推出",categories:["工具","游戏","素材","设计","音频","游戏"]},
  pt:{label:"DEMO • NÃO ESTÁ À VENDA",desc:"Produto fictício para demonstração. Não há compras nem pagamentos.",soon:"EM BREVE",categories:["FERRAMENTAS","JOGOS","RECURSOS","DESIGN","ÁUDIO","JOGOS"]},
  id:{label:"DEMO • TIDAK DIJUAL",desc:"Produk contoh fiktif untuk pratinjau. Pembelian dan pembayaran tidak tersedia.",soon:"SEGERA HADIR",categories:["ALAT","GAME","ASET","DESAIN","AUDIO","GAME"]},
  ru:{label:"ДЕМО • НЕ ПРОДАЁТСЯ",desc:"Демонстрационный вымышленный продукт. Покупка и оплата недоступны.",soon:"СКОРО",categories:["ИНСТРУМЕНТЫ","ИГРЫ","РЕСУРСЫ","ДИЗАЙН","АУДИО","ИГРЫ"]}
 };
 const t=copy[lang]||copy.en;
 return demoProducts.map((p,i)=>'<article class="product demo-product"><div class="demo-art demo-'+p.tone+'"><span class="demo-art-orbit"></span><span class="demo-art-mark">'+p.mark+'</span><span class="demo-art-word">ENZO <b>ENGINE X</b></span><span class="demo-art-code">/'+p.art.toUpperCase()+'_X</span></div><div class="demo-product-meta"><small>'+t.categories[i]+'</small><span class="demo-pill">'+t.label+'</span></div><div class="demo-product-heading"><h3>'+p.name+'</h3><span class="demo-brand-tag">ENZO ENGINE <b>X</b></span></div><p>'+p.description+' '+t.desc+'</p><div class="demo-preview-price">'+t.soon+' <span>✦</span></div></article>').join("");
}

// ENZO DROP — fictional launch showcase with real-time expiry countdowns.
const dropCopy={
 en:{eyebrow:"LIMITED DIGITAL RELEASES",title:"ENZO DROP",intro:"Discover the latest drops before their timers run out.",live:"TIME LEFT",ended:"DROP ENDED",released:"Released",expires:"Expires",demo:"DEMO • NOT FOR SALE",day:"d",hour:"h",minute:"m",second:"s",endedAt:"Expired",soon:"Ending soon"},
 ar:{eyebrow:"إصدارات رقمية محدودة",title:"إصدارات ENZO",intro:"اكتشف أحدث الإصدارات قبل انتهاء وقتها.",live:"الوقت المتبقي",ended:"انتهى الإصدار",released:"تاريخ الإصدار",expires:"ينتهي في",demo:"عرض تجريبي • غير متاح للبيع",day:"ي",hour:"س",minute:"د",second:"ث",endedAt:"انتهى",soon:"شارف على الانتهاء"},
 fr:{eyebrow:"SORTIES NUMÉRIQUES LIMITÉES",title:"ENZO DROP",intro:"Découvrez les nouveautés avant la fin du compte à rebours.",live:"TEMPS RESTANT",ended:"OFFRE TERMINÉE",released:"Publié le",expires:"Expire le",demo:"DÉMO • NON DISPONIBLE À L’ACHAT",day:"j",hour:"h",minute:"m",second:"s",endedAt:"Terminé",soon:"Bientôt terminé"},
 es:{eyebrow:"LANZAMIENTOS DIGITALES LIMITADOS",title:"ENZO DROP",intro:"Descubre las novedades antes de que termine el contador.",live:"TIEMPO RESTANTE",ended:"LANZAMIENTO FINALIZADO",released:"Publicado",expires:"Finaliza",demo:"DEMO • NO ESTÁ A LA VENTA",day:"d",hour:"h",minute:"m",second:"s",endedAt:"Finalizado",soon:"Termina pronto"},
 hi:{eyebrow:"सीमित डिजिटल रिलीज़",title:"ENZO DROP",intro:"काउंटडाउन समाप्त होने से पहले नए रिलीज़ देखें।",live:"बाकी समय",ended:"रिलीज़ समाप्त",released:"जारी किया गया",expires:"समाप्ति",demo:"डेमो • बिक्री के लिए नहीं",day:"दि",hour:"घं",minute:"मि",second:"से",endedAt:"समाप्त",soon:"जल्द समाप्त"},
 tr:{eyebrow:"SINIRLI DİJİTAL YAYINLAR",title:"ENZO DROP",intro:"Sayaç bitmeden en yeni yayınları keşfet.",live:"KALAN SÜRE",ended:"YAYIN SONA ERDİ",released:"Yayınlandı",expires:"Bitiş",demo:"DEMO • SATILIK DEĞİL",day:"g",hour:"s",minute:"d",second:"sn",endedAt:"Sona erdi",soon:"Yakında bitiyor"},
 zh:{eyebrow:"限时数字新品",title:"ENZO DROP",intro:"在倒计时结束前探索最新发布。",live:"剩余时间",ended:"发布已结束",released:"发布时间",expires:"结束时间",demo:"演示 • 不出售",day:"天",hour:"时",minute:"分",second:"秒",endedAt:"已结束",soon:"即将结束"},
 pt:{eyebrow:"LANÇAMENTOS DIGITAIS LIMITADOS",title:"ENZO DROP",intro:"Descubra as novidades antes que a contagem termine.",live:"TEMPO RESTANTE",ended:"LANÇAMENTO ENCERRADO",released:"Publicado",expires:"Termina em",demo:"DEMO • NÃO ESTÁ À VENDA",day:"d",hour:"h",minute:"m",second:"s",endedAt:"Encerrado",soon:"Termina em breve"},
 id:{eyebrow:"RILIS DIGITAL TERBATAS",title:"ENZO DROP",intro:"Temukan rilisan terbaru sebelum hitung mundur berakhir.",live:"SISA WAKTU",ended:"RILIS BERAKHIR",released:"Dirilis",expires:"Berakhir",demo:"DEMO • TIDAK DIJUAL",day:"h",hour:"j",minute:"m",second:"d",endedAt:"Berakhir",soon:"Segera berakhir"},
 ru:{eyebrow:"ОГРАНИЧЕННЫЕ ЦИФРОВЫЕ РЕЛИЗЫ",title:"ENZO DROP",intro:"Откройте новинки до окончания обратного отсчёта.",live:"ОСТАЛОСЬ",ended:"РЕЛИЗ ЗАВЕРШЁН",released:"Опубликовано",expires:"Завершится",demo:"ДЕМО • НЕ ПРОДАЁТСЯ",day:"д",hour:"ч",minute:"м",second:"с",endedAt:"Завершено",soon:"Скоро завершится"}
};
const dropSamples=[
 {name:"NOVA AIM PRO — X EDITION",category:"GAMING TOOLS",art:"aim",mark:"N",tone:"violet",start:"2026-12-21T09:00:00Z",end:"2026-12-23T09:00:00Z"},
 {name:"NEON BOOST KIT — LIMITED",category:"PERFORMANCE",art:"boost",mark:"↗",tone:"cyan",start:"2026-12-20T10:00:00Z",end:"2026-12-23T10:00:00Z"},
 {name:"VOID ICON PACK — VOL. 01",category:"DIGITAL ASSETS",art:"icons",mark:"✧",tone:"pink",start:"2026-12-16T10:00:00Z",end:"2026-12-18T10:00:00Z"},
 {name:"CYBER UI KIT — CLASSIC",category:"DESIGN",art:"ui",mark:"▣",tone:"blue",start:"2026-12-13T10:00:00Z",end:"2026-12-19T10:00:00Z"}
].map(p=>({...p,start:Date.parse(p.start),end:Date.parse(p.end)}));
let dropClock=null;
async function renderDropSection(){
 const lang=languageSelect?.value||"en",t=dropCopy[lang]||dropCopy.en;
 let section=document.querySelector("#enzo-drop");
 if(!section){section=document.createElement("section");section.id="enzo-drop";section.className="ee-drop-section";document.querySelector("#store")?.before(section);}
 const dateFmt=new Intl.DateTimeFormat(lang==="ar"?"ar-MA":lang==="fr"?"fr-FR":lang==="es"?"es-ES":lang==="hi"?"hi-IN":lang==="tr"?"tr-TR":lang==="zh"?"zh-CN":lang==="pt"?"pt-PT":lang==="id"?"id-ID":lang==="ru"?"ru-RU":"en-US",{year:"numeric",month:"short",day:"numeric",hour:"2-digit",minute:"2-digit"});
 let records=dropSamples,loadedFromApi=false;
 try{
  const base=window.ENZO_CONFIG?.API_BASE||"";
  if(base){const response=await fetch(base+"/api/drops");if(response.ok){const data=await response.json();records=(data.drops||[]).map(p=>({id:p.id,name:p.title,category:p.subtitle||"ENZO DROP",description:p.description||"",image:p.image_url||"",start:p.release_at?Date.parse(p.release_at):Date.now(),end:p.expires_at?Date.parse(p.expires_at):Date.now()+315360000000,fromDatabase:true}));loadedFromApi=true;}}
 }catch{}
 const cards=records.map((p,i)=>{
  const artwork=p.image?'<img class="ee-drop-custom-art" src="'+escapeHtml(p.image)+'" alt="'+escapeHtml(p.name)+'" loading="lazy">':'<span class="demo-art-orbit"></span><span class="demo-art-mark">'+(p.mark||"✦")+'</span><span class="demo-art-word">ENZO <b>ENGINE X</b></span><span class="demo-art-code">/DROP_'+escapeHtml(p.art||"CUSTOM")+'</span>';
  const badge=p.fromDatabase?"ENZO DROP":t.demo;
  const end=Number.isFinite(p.end)?p.end:Date.now()+315360000000;
  return '<article class="ee-drop-card" data-drop-index="'+i+'"><div class="ee-drop-art '+(p.tone?'demo-art demo-'+p.tone:'')+'">'+artwork+'<span class="ee-drop-demo">'+badge+'</span></div><div class="ee-drop-card-body"><div class="ee-drop-category">'+escapeHtml(p.category||"ENZO DROP")+'</div><h3>'+escapeHtml(p.name)+'</h3>'+(p.description?'<p>'+escapeHtml(p.description)+'</p>':'')+'<div class="ee-drop-dates"><span>'+t.released+': <b>'+dateFmt.format(new Date(p.start))+'</b></span><span>'+t.expires+': <b>'+dateFmt.format(new Date(end))+'</b></span></div><div class="ee-drop-count-label"></div><div class="ee-drop-countdown" aria-live="off"></div></div></article>';
 }).join("");
 section.innerHTML='<div class="ee-drop-heading"><div><span class="ee-drop-eyebrow">✦ '+t.eyebrow+'</span><h2>'+t.title+'</h2><p>'+t.intro+'</p></div><span class="ee-drop-brand">ENZO ENGINE <b>X</b></span></div><div class="ee-drop-grid">'+(cards||'<p class="ee-drop-empty">'+(lang==="ar"?"لا توجد إصدارات متاحة حالياً.":"No active drops right now.")+'</p>')+'</div>';
 const update=()=>{
  section.querySelectorAll("[data-drop-index]").forEach(card=>{
   const p=records[Number(card.dataset.dropIndex)],left=p.end-Date.now(),label=card.querySelector(".ee-drop-count-label"),timer=card.querySelector(".ee-drop-countdown");
   if(left<=0){label.textContent=t.ended;timer.textContent=t.endedAt;card.classList.add("is-expired");return;}
   card.classList.remove("is-expired");label.textContent=t.live;
   const total=Math.floor(left/1000),d=Math.floor(total/86400),h=Math.floor(total%86400/3600),m=Math.floor(total%3600/60),ss=total%60;
   timer.innerHTML='<span>'+d+'<small>'+t.day+'</small></span><i>:</i><span>'+String(h).padStart(2,"0")+'<small>'+t.hour+'</small></span><i>:</i><span>'+String(m).padStart(2,"0")+'<small>'+t.minute+'</small></span><i>:</i><span>'+String(ss).padStart(2,"0")+'<small>'+t.second+'</small></span>';
   if(left<86400000)card.classList.add("is-ending");
  });
 };
 update();if(dropClock)clearInterval(dropClock);dropClock=setInterval(update,1000);
}
async function loadProducts(){
 const lang=languageSelect?.value||"en";const t={...translations.en,...(translations[lang]||{})};
 const base=window.ENZO_CONFIG?.API_BASE||"";
 if(!base||base.includes("REPLACE-WITH")){productsCache=[];statusEl.textContent=lang==="ar"?"معاينة المتجر": "Store preview";grid.innerHTML=renderDemoProducts();return;}
 try{
  const response=await fetch(`${base}/api/products`);if(!response.ok)throw new Error("API unavailable");
  const data=await response.json();productsCache=data.products||[];statusEl.textContent=productsCache.length?t.online:(lang==="ar"?"معاينة المتجر":"Store preview");
  const liveCards=productsCache.map(p=>`<article class="product"><small>${escapeHtml(p.category||t.category)}</small><h3>${escapeHtml(p.name)}</h3><p>${escapeHtml(p.description||t.defaultDescription)}</p><div class="price">${money(p.price_cents)}</div><div class="stock-note ${Number(p.stock_unlimited)===1?"stock-unlimited":Number(p.stock)>0?"stock-in":"stock-out"}">${Number(p.stock_unlimited)===1?t.unlimited:(Number(p.stock)>0?escapeHtml(t.stockAvailable)+escapeHtml(p.stock)+" "+escapeHtml(t.stockLeft):t.outOfStock)}</div><button class="add-cart-button" data-add-cart="${escapeHtml(p.id)}" ${Number(p.stock_unlimited)!==1&&Number(p.stock)<=0?"disabled":""}>${t.addToCart}</button><button class="order-button" data-product-id="${escapeHtml(p.id)}" ${Number(p.stock_unlimited)!==1&&Number(p.stock)<=0?"disabled":""}>${t.order}</button></article>`).join("");
  grid.innerHTML=liveCards+renderDemoProducts();
 }catch(e){productsCache=[];statusEl.textContent=lang==="ar"?"معاينة المتجر":"Store preview";grid.innerHTML=renderDemoProducts();}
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
   const customerName=String(values.get("customer_name")||"").trim();
   const customerEmail=String(values.get("customer_email")||"").trim();
   const customerPhone=String(values.get("customer_phone")||"").trim();
   const customerNote=String(values.get("note")||"").trim();
   const orderMessage=[
    "Hello ENZO ENGINE, I want to complete this order.",
    "Product: "+product.name,
    "Price: "+money(product.price_cents),
    "Order reference: "+data.reference,
    "Name: "+customerName,
    "Email: "+customerEmail,
    customerPhone?"Phone: "+customerPhone:"",
    customerNote?"Note: "+customerNote:"",
    "Please send me the manual payment instructions."
   ].filter(Boolean).join("\n");
   const telegramUrl="https://t.me/enzosaad?text="+encodeURIComponent(orderMessage);
   form.innerHTML=`<div class="order-success"><p>${t.orderSuccess}<strong>${escapeHtml(data.reference)}</strong></p><p class="payment-notice">${t.paymentNotice}</p><a class="order-track-link telegram-order-link" href="${telegramUrl}" target="_blank" rel="noopener noreferrer">✈ Send order to Telegram</a><button type="button" class="order-track-link">${t.trackNow}</button></div>`;
   form.querySelector(".order-track-link:not(.telegram-order-link)").addEventListener("click",()=>{const tracker=document.querySelector("#track-form");tracker.elements.reference.value=data.reference;tracker.elements.email.value=customerEmail;document.querySelector("#track").scrollIntoView({behavior:"smooth",block:"center"});});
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
   const statusCopy={
    en:{pending:"Request received",processing:"Being prepared",completed:"Completed",cancelled:"Cancelled",steps:["Request received","Processing","Completed"],amount:"Order total",cancelNote:"This order was cancelled."},
    ar:{pending:"تم استلام الطلب",processing:"قيد التجهيز",completed:"مكتمل",cancelled:"ملغى",steps:["تم استلام الطلب","قيد المعالجة","مكتمل"],amount:"مجموع الطلب",cancelNote:"تم إلغاء هذا الطلب."},
    fr:{pending:"Demande reçue",processing:"En préparation",completed:"Terminée",cancelled:"Annulée",steps:["Demande reçue","Traitement","Terminée"],amount:"Total",cancelNote:"Cette commande a été annulée."},
    es:{pending:"Solicitud recibida",processing:"En preparación",completed:"Completado",cancelled:"Cancelado",steps:["Solicitud recibida","Procesando","Completado"],amount:"Total del pedido",cancelNote:"Este pedido fue cancelado."},
    hi:{pending:"अनुरोध प्राप्त",processing:"तैयारी जारी",completed:"पूरा हुआ",cancelled:"रद्द",steps:["अनुरोध प्राप्त","प्रोसेसिंग","पूरा हुआ"],amount:"कुल राशि",cancelNote:"यह ऑर्डर रद्द कर दिया गया।"},
    tr:{pending:"Talep alındı",processing:"Hazırlanıyor",completed:"Tamamlandı",cancelled:"İptal edildi",steps:["Talep alındı","İşleniyor","Tamamlandı"],amount:"Sipariş toplamı",cancelNote:"Bu sipariş iptal edildi."},
    zh:{pending:"已收到申请",processing:"处理中",completed:"已完成",cancelled:"已取消",steps:["已收到申请","处理中","已完成"],amount:"订单总额",cancelNote:"此订单已取消。"},
    pt:{pending:"Pedido recebido",processing:"Em preparação",completed:"Concluído",cancelled:"Cancelado",steps:["Pedido recebido","Processando","Concluído"],amount:"Total do pedido",cancelNote:"Este pedido foi cancelado."},
    id:{pending:"Permintaan diterima",processing:"Sedang diproses",completed:"Selesai",cancelled:"Dibatalkan",steps:["Permintaan diterima","Diproses","Selesai"],amount:"Total pesanan",cancelNote:"Pesanan ini dibatalkan."},
    ru:{pending:"Заявка получена",processing:"В обработке",completed:"Завершён",cancelled:"Отменён",steps:["Заявка получена","Обработка","Завершён"],amount:"Сумма заказа",cancelNote:"Этот заказ отменён."}
   };
   const c=statusCopy[lang]||statusCopy.en;
   const status=["pending","processing","completed","cancelled"].includes(order.status)?order.status:"pending";
   const stage=status==="completed"?3:status==="processing"?2:1;
   const timeline=status==="cancelled"?' <p class="track-cancel-note">'+escapeHtml(c.cancelNote)+'</p>': '<ol class="track-steps">'+c.steps.map((label,i)=>'<li class="'+(i+1<stage?'is-done':i+1===stage?'is-current':'')+'"><span class="track-step-dot">'+(i+1<stage?'✓':String(i+1))+'</span><span>'+escapeHtml(label)+'</span></li>').join("")+'</ol>';
   result.innerHTML='<article class="track-card"><div class="track-card-top"><span>'+escapeHtml(t.trackReference)+'</span><strong>'+escapeHtml(order.reference)+'</strong></div><h3>'+escapeHtml(order.product_name)+'</h3><div class="track-meta"><span>'+escapeHtml(t.trackStatus)+'</span><b class="status-'+status+'">'+escapeHtml(c[status])+'</b></div>'+timeline+'<div class="track-meta"><span>'+escapeHtml(c.amount)+'</span><b>'+escapeHtml(money(order.price_cents))+'</b></div><div class="track-meta"><span>'+escapeHtml(t.trackDate)+'</span><b>'+escapeHtml(order.created_at)+'</b></div></article>';
  }catch(err){result.textContent=err.message||t.trackError;}
  finally{button.disabled=false;button.textContent=t.trackButton;}
 });
}


// ENZO ENGINE X shopping cart. Demo showcase items remain non-purchasable.
const CART_KEY="enzo-engine-cart-v1";
let cartItems=[];try{cartItems=JSON.parse(localStorage.getItem(CART_KEY)||"[]");if(!Array.isArray(cartItems))cartItems=[];}catch{cartItems=[];}
const saveCart=()=>{try{localStorage.setItem(CART_KEY,JSON.stringify(cartItems));}catch{};updateCartBadge();};
const currentTexts=()=>({...translations.en,...(translations[languageSelect?.value||"en"]||{})});
const cartProduct=id=>productsCache.find(p=>String(p.id)===String(id));
const updateCartBadge=()=>{const count=cartItems.reduce((n,x)=>n+Math.max(0,Number(x.qty)||0),0);const b=document.querySelector("#ee-cart-count");if(b)b.textContent=count;};
const cartRoot=document.createElement("div");cartRoot.id="ee-cart-root";document.body.append(cartRoot);
const cartButton=document.createElement("button");cartButton.type="button";cartButton.className="ee-cart-trigger";cartButton.innerHTML='🛒 <span data-cart-label>Cart</span> <b id="ee-cart-count">0</b>';
document.querySelector(".header-actions")?.insertBefore(cartButton,document.querySelector(".header-actions .account"));
const closeCart=()=>cartRoot.innerHTML="";
const openCart=()=>{
 const t=currentTexts();const usable=cartItems.map(x=>({...x,product:cartProduct(x.id)})).filter(x=>x.product);
 cartRoot.innerHTML='<div class="ee-cart-backdrop" data-cart-close></div><aside class="ee-cart-drawer" role="dialog" aria-modal="true" aria-label="'+escapeHtml(t.cartTitle)+'"><div class="ee-cart-head"><div><small>ENZO ENGINE X</small><h2>'+escapeHtml(t.cartTitle)+'</h2></div><button type="button" class="ee-cart-close" data-cart-close aria-label="Close">×</button></div><div class="ee-cart-content">'+(usable.length?usable.map(x=>'<article class="ee-cart-item"><div class="ee-cart-item-info"><strong>'+escapeHtml(x.product.name)+'</strong><span>'+money(x.product.price_cents)+'</span></div><div class="ee-cart-qty"><button type="button" data-cart-minus="'+escapeHtml(x.id)+'">−</button><b>'+Math.max(1,Number(x.qty)||1)+'</b><button type="button" data-cart-plus="'+escapeHtml(x.id)+'">+</button><button type="button" class="ee-cart-remove" data-cart-remove="'+escapeHtml(x.id)+'">'+escapeHtml(t.cartRemove)+'</button></div></article>').join("") : '<p class="ee-cart-empty">'+escapeHtml(t.cartEmpty)+'</p>')+'</div>'+(usable.length?'<div class="ee-cart-foot"><div class="ee-cart-total"><span>'+escapeHtml(t.cartTotal)+'</span><strong>'+money(usable.reduce((n,x)=>n+Number(x.product.price_cents||0)*Math.max(1,Number(x.qty)||1),0))+'</strong></div><form id="ee-cart-checkout"><input name="customer_name" placeholder="'+escapeHtml(t.cartName)+'" required maxlength="100"><input name="customer_email" type="email" placeholder="'+escapeHtml(t.cartEmail)+'" required maxlength="190"><input name="customer_phone" placeholder="'+escapeHtml(t.cartPhone)+'" maxlength="40"><textarea name="note" placeholder="'+escapeHtml(t.cartNote)+'" maxlength="1000"></textarea><button type="submit" class="ee-cart-submit">'+escapeHtml(t.cartCheckout)+'</button><p class="ee-cart-message" id="ee-cart-message" role="status"></p></form></div>':'<button type="button" class="ee-cart-continue" data-cart-close>'+escapeHtml(t.cartContinue)+'</button>')+'</aside>';
 cartRoot.querySelectorAll("[data-cart-close]").forEach(el=>el.addEventListener("click",closeCart));
 cartRoot.querySelectorAll("[data-cart-minus],[data-cart-plus],[data-cart-remove]").forEach(el=>el.addEventListener("click",()=>{
  const id=el.dataset.cartMinus||el.dataset.cartPlus||el.dataset.cartRemove;const item=cartItems.find(x=>String(x.id)===String(id));if(!item)return;
  if(el.dataset.cartRemove!==undefined||el.dataset.cartMinus!==undefined&&item.qty<=1)cartItems=cartItems.filter(x=>String(x.id)!==String(id));else item.qty=Math.min(20,Math.max(1,Number(item.qty)||1)+(el.dataset.cartPlus!==undefined?1:-1));
  saveCart();openCart();
 }));
 const form=cartRoot.querySelector("#ee-cart-checkout");
 if(form)form.addEventListener("submit",async e=>{
  e.preventDefault();const submit=form.querySelector('[type="submit"]'),msg=form.querySelector("#ee-cart-message"),values=new FormData(form);submit.disabled=true;submit.textContent=t.cartSending;msg.textContent="";
  const refs=[],failed=[],remaining=[];const base=window.ENZO_CONFIG?.API_BASE||"";
  for(const item of usable){let failedQty=0;
   for(let i=0;i<Math.max(1,Number(item.qty)||1);i++){
    try{
     const response=await fetch(base+"/api/orders",{method:"POST",credentials:"same-origin",headers:{"Content-Type":"application/json"},body:JSON.stringify({product_id:item.product.id,customer_name:values.get("customer_name"),customer_email:values.get("customer_email"),customer_phone:values.get("customer_phone"),note:values.get("note")})});
     const data=await response.json();if(!response.ok)throw new Error(data.error||t.cartError);refs.push(data.reference);
    }catch(err){failedQty++;failed.push(item.product.name+": "+(err.message||t.cartError));}
   }
   if(failedQty)remaining.push({id:item.id,qty:failedQty});
  }
  if(refs.length){cartItems=remaining;saveCart();msg.innerHTML='<strong>'+escapeHtml(failed.length?t.cartPartial:t.cartDone)+'</strong><ul>'+refs.map(ref=>'<li>'+escapeHtml(ref)+'</li>').join("")+'</ul>'+(failed.length?'<p>'+failed.map(escapeHtml).join("<br>")+'</p>':'')+'<p class="payment-notice">'+escapeHtml(t.paymentNotice)+'</p>';if(!remaining.length)form.querySelectorAll("input,textarea,button").forEach(x=>x.disabled=true);else{submit.disabled=false;submit.textContent=t.cartCheckout;}const tracker=document.querySelector("#track-form");if(tracker){tracker.elements.email.value=String(values.get("customer_email")||"").trim();} }
  else{msg.textContent=failed.join(" · ")||t.cartError;submit.disabled=false;submit.textContent=t.cartCheckout;}
 });
};
cartButton.addEventListener("click",openCart);
grid?.addEventListener("click",e=>{
 const button=e.target.closest("[data-add-cart]");if(!button)return;
 const product=cartProduct(button.dataset.addCart);if(!product)return;
 const item=cartItems.find(x=>String(x.id)===String(product.id));
 if(item)item.qty=Math.min(20,(Number(item.qty)||1)+1);else cartItems.push({id:product.id,qty:1});
 saveCart();const original=button.textContent;button.textContent=currentTexts().addedToCart||"Added ✓";window.setTimeout(()=>{if(button.isConnected)button.textContent=original;},1100);
});
updateCartBadge();


// ENZO ENGINE X — lightweight storefront search, favourites, support and feedback.
(()=>{
 const grid=document.querySelector("#products");
 if(!grid)return;
 const lang=()=>document.querySelector("#language")?.value||"en";
 const words={
  en:{search:"Search products…",all:"All products",saved:"Favourites",empty:"No matching products.",category:"Category",sort:"Sort",featured:"Featured",az:"Name: A–Z",za:"Name: Z–A",support:"Chat with ENZO",savedToast:"Added to favourites",removedToast:"Removed from favourites",cartToast:"Added to cart"},
  ar:{search:"ابحث عن منتج…",all:"جميع المنتجات",saved:"المفضلة",empty:"لم يتم العثور على منتجات مطابقة.",category:"الفئة",sort:"ترتيب حسب",featured:"الأبرز",az:"الاسم: أ–ي",za:"الاسم: ي–أ",support:"تواصل مع ENZO",savedToast:"أُضيف إلى المفضلة",removedToast:"أُزيل من المفضلة",cartToast:"أُضيف إلى السلة"},
  fr:{search:"Rechercher des produits…",all:"Tous les produits",saved:"Favoris",empty:"Aucun produit trouvé.",category:"Catégorie",sort:"Trier",featured:"En vedette",az:"Nom : A–Z",za:"Nom : Z–A",support:"Contacter ENZO",savedToast:"Ajouté aux favoris",removedToast:"Retiré des favoris",cartToast:"Ajouté au panier"}
 };
 const t=()=>({...words.en,...(words[lang()]||{})});
 let favourites=[];try{favourites=JSON.parse(localStorage.getItem("ee-favourites-v1")||"[]");if(!Array.isArray(favourites))favourites=[];}catch{}
 let onlySaved=false,query="",sortMode="featured";
 const toolbar=document.createElement("div");
 toolbar.className="ee-discovery";
 toolbar.innerHTML='<label class="ee-search-wrap"><span aria-hidden="true">⌕</span><input id="ee-product-search" type="search" autocomplete="off"></label><select id="ee-category-filter" class="ee-discovery-select" aria-label="Category"></select><select id="ee-sort-products" class="ee-discovery-select" aria-label="Sort products"></select><button type="button" class="ee-fav-filter" id="ee-fav-filter">♡ <span></span></button>';
 grid.parentNode.insertBefore(toolbar,grid);
 const search=toolbar.querySelector("input"),filter=toolbar.querySelector("button"),categorySelect=toolbar.querySelector("#ee-category-filter"),sortSelect=toolbar.querySelector("#ee-sort-products");
 const toast=document.createElement("div");toast.className="ee-toast";toast.setAttribute("role","status");toast.setAttribute("aria-live","polite");document.body.append(toast);
 const quickLabels={
  en:{button:"Quick view",close:"Close",category:"CATEGORY",details:"PRODUCT DETAILS",demo:"DEMO • NOT FOR SALE"},
  ar:{button:"عرض سريع",close:"إغلاق",category:"الفئة",details:"تفاصيل المنتج",demo:"عرض تجريبي • غير متاح للبيع"},
  fr:{button:"Aperçu rapide",close:"Fermer",category:"CATÉGORIE",details:"DÉTAILS DU PRODUIT",demo:"APERÇU • NON DISPONIBLE À L’ACHAT"},
  es:{button:"Vista rápida",close:"Cerrar",category:"CATEGORÍA",details:"DETALLES DEL PRODUCTO",demo:"MUESTRA • NO ESTÁ A LA VENTA"},
  hi:{button:"त्वरित दृश्य",close:"बंद करें",category:"श्रेणी",details:"उत्पाद विवरण",demo:"डेमो • बिक्री के लिए नहीं"},
  tr:{button:"Hızlı görünüm",close:"Kapat",category:"KATEGORİ",details:"ÜRÜN DETAYLARI",demo:"ÖNİZLEME • SATILIK DEĞİL"},
  zh:{button:"快速查看",close:"关闭",category:"类别",details:"产品详情",demo:"演示 • 不出售"},
  pt:{button:"Visualização rápida",close:"Fechar",category:"CATEGORIA",details:"DETALHES DO PRODUTO",demo:"DEMO • NÃO ESTÁ À VENDA"},
  id:{button:"Lihat cepat",close:"Tutup",category:"KATEGORI",details:"DETAIL PRODUK",demo:"DEMO • TIDAK DIJUAL"},
  ru:{button:"Быстрый просмотр",close:"Закрыть",category:"КАТЕГОРИЯ",details:"ИНФОРМАЦИЯ О ТОВАРЕ",demo:"ДЕМО • НЕ ПРОДАЁТСЯ"}
 };
 const quickView=document.createElement("div");
 quickView.className="ee-quickview";quickView.hidden=true;
 quickView.setAttribute("role","dialog");quickView.setAttribute("aria-modal","true");quickView.setAttribute("aria-labelledby","ee-quickview-title");
 quickView.innerHTML='<div class="ee-quickview-backdrop" data-qv-close></div><section class="ee-quickview-panel"><button type="button" class="ee-quickview-close" data-qv-close aria-label="Close">×</button><div class="ee-quickview-art"></div><div class="ee-quickview-content"><span class="ee-quickview-eyebrow"></span><h2 id="ee-quickview-title"></h2><div class="ee-quickview-category"></div><p class="ee-quickview-description"></p><div class="ee-quickview-price"></div><div class="ee-quickview-footer">ENZO ENGINE <b>X</b></div></div></section>';
 document.body.append(quickView);
 const qvClose=()=>{quickView.hidden=true;document.body.classList.remove("ee-quickview-open");};
 const qvText=()=>quickLabels[lang()]||quickLabels.en;
 function openQuickView(card){
  const labels=qvText(),title=card.querySelector("h3")?.textContent?.trim()||"ENZO ENGINE X";
  const category=card.querySelector("small")?.textContent?.trim()||labels.category;
  const description=card.querySelector("p")?.textContent?.trim()||"Premium digital product.";
  const isDemo=card.classList.contains("demo-product");
  const art=card.querySelector(".demo-art");
  const artBox=quickView.querySelector(".ee-quickview-art");artBox.replaceChildren();
  if(art)artBox.append(art.cloneNode(true));
  else{const monogram=document.createElement("div");monogram.className="ee-quickview-live-art";monogram.textContent="ENZO ENGINE X";artBox.append(monogram);}
  quickView.querySelector(".ee-quickview-eyebrow").textContent=isDemo?labels.demo:labels.details;
  quickView.querySelector("#ee-quickview-title").textContent=title;
  quickView.querySelector(".ee-quickview-category").textContent=labels.category+" / "+category;
  quickView.querySelector(".ee-quickview-description").textContent=description;
  quickView.querySelector(".ee-quickview-price").textContent=card.querySelector(".demo-preview-price,.price")?.textContent?.trim()||"";
  quickView.querySelector(".ee-quickview-close").setAttribute("aria-label",labels.close);
  quickView.hidden=false;document.body.classList.add("ee-quickview-open");
  quickView.querySelector(".ee-quickview-close").focus();
 }
 quickView.addEventListener("click",e=>{if(e.target.closest("[data-qv-close]"))qvClose();});
 document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!quickView.hidden)qvClose();});

 let toastTimer;
 function notify(message){toast.textContent=message;toast.classList.add("is-visible");clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.classList.remove("is-visible"),1900);}
 function paintControls(){
  const labels=t();search.placeholder=labels.search;filter.querySelector("span").textContent=onlySaved?labels.all:labels.saved;filter.classList.toggle("active",onlySaved);
  categorySelect.setAttribute("aria-label",labels.category);sortSelect.setAttribute("aria-label",labels.sort);
  const selectedCategory=categorySelect.value;
  const categories=[...new Set([...grid.querySelectorAll(".product")].map(card=>card.querySelector("small")?.textContent?.trim()).filter(Boolean))].sort((a,b)=>a.localeCompare(b));
  categorySelect.innerHTML='<option value="">'+labels.all+'</option>'+categories.map(c=>'<option value="'+escapeHtml(c.toLowerCase())+'">'+escapeHtml(c)+'</option>').join("");
  if(categories.some(c=>c.toLowerCase()===selectedCategory))categorySelect.value=selectedCategory;
  sortSelect.innerHTML='<option value="featured">'+labels.featured+'</option><option value="az">'+labels.az+'</option><option value="za">'+labels.za+'</option>';
  sortSelect.value=sortMode;
 }
 function decorate(){
  const cards=[...grid.querySelectorAll(".product")];
  cards.forEach(card=>{
   const title=card.querySelector("h3")?.textContent?.trim();if(!title)return;
   const id=card.dataset.eeFavId||(card.dataset.eeFavId=card.querySelector("[data-product-id]")?.dataset.productId||"demo:"+title);
   let button=card.querySelector(".ee-fav-button");
   if(!button){button=document.createElement("button");button.type="button";button.className="ee-fav-button";button.setAttribute("aria-label","Toggle favourite");card.prepend(button);}
   const active=favourites.includes(String(id));button.textContent=active?"♥":"♡";button.classList.toggle("is-active",active);button.setAttribute("aria-pressed",String(active));
   let quickButton=card.querySelector(".ee-quickview-trigger");
   if(!quickButton){quickButton=document.createElement("button");quickButton.type="button";quickButton.className="ee-quickview-trigger";quickButton.textContent=(quickLabels[lang()]||quickLabels.en).button;card.append(quickButton);}
   else quickButton.textContent=(quickLabels[lang()]||quickLabels.en).button;
   const category=card.querySelector("small")?.textContent?.trim().toLowerCase()||"";
   card.hidden=(onlySaved&&!active)||(query&&!card.textContent.toLowerCase().includes(query))||(categorySelect.value&&category!==categorySelect.value);
   card.style.order=String(cards.indexOf(card));
  });
  if(sortMode!=="featured"){
   const sorted=cards.slice().sort((a,b)=>{const x=a.querySelector("h3")?.textContent?.trim().toLowerCase()||"",y=b.querySelector("h3")?.textContent?.trim().toLowerCase()||"";return sortMode==="za"?y.localeCompare(x):x.localeCompare(y);});
   sorted.forEach((card,index)=>card.style.order=String(index));
  }
  let empty=grid.querySelector(".ee-search-empty");
  const visible=cards.some(card=>!card.hidden);
  if(!visible){if(!empty){empty=document.createElement("div");empty.className="ee-search-empty";grid.append(empty);}empty.textContent=t().empty;}else empty?.remove();
  paintControls();
 }
 search.addEventListener("input",()=>{query=search.value.trim().toLowerCase();decorate();});
 categorySelect.addEventListener("change",decorate);
 sortSelect.addEventListener("change",()=>{sortMode=sortSelect.value;decorate();});
 filter.addEventListener("click",()=>{onlySaved=!onlySaved;decorate();});
 grid.addEventListener("click",e=>{
  const quickButton=e.target.closest(".ee-quickview-trigger");
  if(quickButton){const card=quickButton.closest(".product");if(card)openQuickView(card);return;}
  const button=e.target.closest(".ee-fav-button");if(!button)return;
  const card=button.closest(".product"),id=String(card?.dataset.eeFavId||"");if(!id)return;
  if(favourites.includes(id)){favourites=favourites.filter(x=>x!==id);notify(t().removedToast);}
  else{favourites.push(id);notify(t().savedToast);}
  try{localStorage.setItem("ee-favourites-v1",JSON.stringify(favourites));}catch{}
  decorate();
 });
 const observer=new MutationObserver(()=>decorate());observer.observe(grid,{childList:true,subtree:false});
 decorate();
 // Removed the extra floating Telegram "Chat with ENZO" pill; official Telegram links remain in the footer section.
 document.addEventListener("click",e=>{if(e.target.closest("[data-add-cart]"))notify(t().cartToast);});
 const successObserver=new MutationObserver(()=>{
  if(document.querySelector("#order-panel .order-success"))notify(lang()==="ar"?"توصلنا بطلبك بنجاح":lang()==="fr"?"Demande envoyée":"Order request received");
  const msg=document.querySelector("#ee-cart-message");if(msg?.textContent?.includes(t().cartDone))notify(lang()==="ar"?"تم إرسال طلباتك":"Cart requests sent");
 });
 successObserver.observe(document.body,{childList:true,subtree:true});
})();

 // Public storefront analytics: rolling 24-hour totals with animated live counters.
 (()=>{const visits=document.getElementById("ee-visits-count"),visitors=document.getElementById("ee-visitors-count"),registrations=document.getElementById("ee-registrations-count");if(!visits||!visitors||!registrations)return;
 const counters=[visits,visitors,registrations];
 const animateCount=(el,target,locale)=>{const from=Number(el.dataset.currentValue||0);const to=Math.max(0,Number(target)||0);const duration=1100;const start=performance.now();el.classList.remove("is-counting");void el.offsetWidth;el.classList.add("is-counting");const frame=now=>{const progress=Math.min(1,(now-start)/duration);const eased=1-Math.pow(1-progress,3);const value=Math.round(from+(to-from)*eased);el.textContent=value.toLocaleString(locale);if(progress<1)requestAnimationFrame(frame);else{el.dataset.currentValue=String(to);el.textContent=to.toLocaleString(locale);el.classList.remove("is-counting");}};requestAnimationFrame(frame);};
 const refresh=async()=>{try{const response=await fetch((window.ENZO_CONFIG?.API_BASE||"")+"/api/analytics/stats",{cache:"no-store"});if(!response.ok)throw new Error("stats unavailable");const data=await response.json();const lang=document.documentElement.lang||"en";const locale=lang==="ar"?"ar":lang==="fr"?"fr-FR":lang==="hi"?"hi-IN":lang==="zh"?"zh-CN":lang==="pt"?"pt-BR":lang==="ru"?"ru-RU":lang==="tr"?"tr-TR":lang==="es"?"es-ES":lang==="id"?"id-ID":"en-US";[data.visits,data.visitors,data.registrations].forEach((value,index)=>animateCount(counters[index],value,locale));}catch{counters.forEach(el=>{if(!el.dataset.currentValue)el.textContent="—";});}};refresh();window.setInterval(refresh,60000);})();
