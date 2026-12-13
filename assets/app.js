const products=[
{id:1,name:"گوشی هوشمند نوا X",category:"موبایل",desc:"نمایشگر چشم‌نواز، عملکرد روان و طراحی مینیمال.",price:28900000,icon:"▯",tag:"پرفروش"},
{id:2,name:"هدفون بی‌سیم ایرپالس",category:"صوتی",desc:"صدای شفاف با طراحی سبک و راحت.",price:4250000,icon:"◖",tag:"ویژه"},
{id:3,name:"ساعت هوشمند نکس‌فیت",category:"گجت",desc:"پایش فعالیت روزانه با ظاهری مدرن.",price:3790000,icon:"◷",tag:"جدید"},
{id:4,name:"لپ‌تاپ پرو استودیو",category:"کامپیوتر",desc:"همراهی قدرتمند برای کار و خلاقیت.",price:58900000,icon:"▱",tag:"منتخب"},
{id:5,name:"اسپیکر پرتابل ویو",category:"صوتی",desc:"موسیقی با صدایی پرقدرت در هر مکان.",price:2190000,icon:"◉",tag:""},
{id:6,name:"تبلت نوا پد",category:"موبایل",desc:"نمایشگر بزرگ برای مطالعه و سرگرمی.",price:16400000,icon:"▣",tag:"جدید"},
{id:7,name:"ماوس بی‌سیم فلو",category:"کامپیوتر",desc:"دقت بالا با فرم ارگونومیک.",price:890000,icon:"⌁",tag:""},
{id:8,name:"ردیاب هوشمند تگ",category:"گجت",desc:"وسایل مهمت را ساده‌تر پیدا کن.",price:1250000,icon:"◎",tag:""}
];
const fa=n=>new Intl.NumberFormat('fa-IR').format(n);
const money=n=>fa(n)+" تومان";
let cart=JSON.parse(localStorage.getItem('nexoraCart')||'[]');
const grid=document.getElementById('productGrid');
function render(){
 let list=[...products],q=document.getElementById('searchInput').value.trim().toLowerCase(),cat=document.getElementById('categoryFilter').value,sort=document.getElementById('sortFilter').value;
 if(q)list=list.filter(p=>(p.name+p.category+p.desc).toLowerCase().includes(q));
 if(cat)list=list.filter(p=>p.category===cat);
 if(sort==='low')list.sort((a,b)=>a.price-b.price);if(sort==='high')list.sort((a,b)=>b.price-a.price);
 document.getElementById('resultCount').textContent=fa(list.length)+' محصول';
 grid.innerHTML=list.length?list.map(p=>`<article class="product"><div class="product-visual"><span>${p.icon}</span>${p.tag?`<small>${p.tag}</small>`:''}</div><div class="product-info"><h3>${p.name}</h3><p>${p.desc}</p><div class="product-bottom"><span class="price">${money(p.price)}</span><button class="add-btn" data-add="${p.id}">افزودن +</button></div></div></article>`).join(''):'<div class="empty">محصولی با این مشخصات پیدا نشد.</div>';
}
function saveCart(){localStorage.setItem('nexoraCart',JSON.stringify(cart));document.getElementById('cartCount').textContent=fa(cart.reduce((s,x)=>s+x.qty,0));}
function toast(t){let el=document.getElementById('toast');el.textContent=t;el.classList.add('show');setTimeout(()=>el.classList.remove('show'),2100)}
function renderCart(){let el=document.getElementById('cartItems');if(!cart.length){el.innerHTML='<p class="muted">سبد خریدت هنوز خالیه.</p>';document.getElementById('cartTotal').textContent=money(0);return}
 el.innerHTML=cart.map(x=>{let p=products.find(p=>p.id===x.id);return `<div class="cart-row"><span>${p.name} × ${fa(x.qty)}</span><span>${money(p.price*x.qty)} <button data-remove="${x.id}">حذف</button></span></div>`}).join('');
 document.getElementById('cartTotal').textContent=money(cart.reduce((s,x)=>s+products.find(p=>p.id===x.id).price*x.qty,0));}
grid.addEventListener('click',e=>{let b=e.target.closest('[data-add]');if(!b)return;let id=+b.dataset.add,item=cart.find(x=>x.id===id);item?item.qty++:cart.push({id,qty:1});saveCart();toast('به سبد خرید اضافه شد');});
document.getElementById('searchInput').addEventListener('input',render);document.getElementById('categoryFilter').addEventListener('change',render);document.getElementById('sortFilter').addEventListener('change',render);
document.querySelectorAll('[data-category]').forEach(b=>b.addEventListener('click',()=>{document.getElementById('categoryFilter').value=b.dataset.category;render();document.getElementById('shop').scrollIntoView({behavior:'smooth'});}));
document.getElementById('searchFocus').addEventListener('click',()=>{document.getElementById('shop').scrollIntoView({behavior:'smooth'});setTimeout(()=>document.getElementById('searchInput').focus(),400)});
const backdrop=document.getElementById('modalBackdrop');document.getElementById('cartOpen').onclick=()=>{renderCart();backdrop.classList.add('open')};document.getElementById('cartClose').onclick=()=>backdrop.classList.remove('open');backdrop.addEventListener('click',e=>{if(e.target===backdrop)backdrop.classList.remove('open')});
document.getElementById('cartItems').addEventListener('click',e=>{let b=e.target.closest('[data-remove]');if(!b)return;cart=cart.filter(x=>x.id!==+b.dataset.remove);saveCart();renderCart()});
document.getElementById('demoCheckout').onclick=()=>toast('این نسخه نمایشی است؛ پرداخت فعال نیست.');
saveCart();render();
const chat=document.getElementById('chatPanel');document.getElementById('chatLaunch').onclick=()=>chat.classList.add('open');document.getElementById('chatClose').onclick=()=>chat.classList.remove('open');
const messages=document.getElementById('chatMessages');
function sendChat(text){let u=document.createElement('div');u.className='user-msg';u.textContent=text;messages.appendChild(u);let answer='برای اطلاعات دقیق‌تر محصول، می‌تونی از بخش فروشگاه نام محصول رو جست‌وجو کنی. این پاسخ در نسخه نمایشی و از پیش تعریف‌شده است.';
let t=text.toLowerCase();if(t.includes('خرید')||t.includes('سفارش'))answer='در نسخه نمایشی می‌تونی محصول رو به سبد خرید اضافه کنی؛ پرداخت واقعی هنوز فعال نشده است.';
else if(t.includes('محصول')||t.includes('دارید'))answer='در NEXORA نمونه‌هایی از موبایل، هدفون، ساعت هوشمند و لوازم کامپیوتر قرار داده‌ایم.';
else if(t.includes('ارسال'))answer='روش‌های ارسال پس از اتصال فروشگاه واقعی و تنظیم شرکت حمل‌ونقل مشخص می‌شوند.';
let b=document.createElement('div');b.className='bot-msg';b.textContent=answer;messages.appendChild(b);messages.scrollTop=messages.scrollHeight;}
document.getElementById('chatForm').addEventListener('submit',e=>{e.preventDefault();let i=document.getElementById('chatInput'),v=i.value.trim();if(v){sendChat(v);i.value=''}});
document.querySelectorAll('.quick-asks button').forEach(b=>b.addEventListener('click',()=>sendChat(b.textContent)));
document.getElementById('menuBtn').onclick=()=>toast('برای پیمایش، از لینک‌های صفحه استفاده کن.');
