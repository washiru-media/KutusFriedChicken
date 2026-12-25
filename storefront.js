(() => {
 const cfg=window.KUTUS_CONFIG||{}, localMenu=window.KUTUS_MENU||[];
 const $=s=>document.querySelector(s); let menu=[...localMenu],cart=[],active="All",client=null;
 const cash=n=>`${cfg.currency||"KSh"} ${Number(n||0).toLocaleString("en-KE")}`;
 const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 const phone=String(cfg.whatsappNumber||"").replace(/\D/g,"");
 const supaReady=()=>window.supabase&&cfg.supabaseUrl&&!cfg.supabaseUrl.includes("YOUR-PROJECT")&&cfg.supabaseAnonKey&&!cfg.supabaseAnonKey.includes("YOUR_SUPABASE");
 if(supaReady()){client=window.supabase.createClient(cfg.supabaseUrl,cfg.supabaseAnonKey);loadRemoteMenu();}
 async function loadRemoteMenu(){try{const {data,error}=await client.from("menu_items").select("*").eq("is_available",true).order("sort_order");if(!error&&data?.length){menu=data.map(x=>({id:x.id,name:x.name,category:x.category,description:x.description,price:Number(x.price),tag:x.badge||"",size:x.portion||"",image:x.image_url||localMenu[0]?.image,available:x.is_available}));renderFilters();renderMenu();}}catch(e){console.warn("Using local menu fallback",e);}}
 function renderFilters(){const cats=["All",...new Set(menu.map(x=>x.category))];$("#filters").innerHTML=cats.map(c=>`<button class="filter ${active===c?"active":""}" data-filter="${esc(c)}">${esc(c)}</button>`).join("");$("#filters").querySelectorAll("button").forEach(b=>b.onclick=()=>{active=b.dataset.filter;renderFilters();renderMenu();});}
 function renderMenu(){const q=$("#search").value.toLowerCase().trim();const items=menu.filter(x=>(active==="All"||x.category===active)&&`${x.name} ${x.description} ${x.category}`.toLowerCase().includes(q));$("#products").innerHTML=items.length?items.map(x=>`<article class="product"><div class="product-image"><img src="${esc(x.image)}" alt="${esc(x.name)}" loading="lazy">${x.tag?`<span class="product-badge">${esc(x.tag)}</span>`:""}</div><div class="product-content"><div class="product-category">${esc(x.category)}</div><h3>${esc(x.name)}</h3><p>${esc(x.description)}</p><div class="product-bottom"><span class="price">${cash(x.price)}</span><button class="add-button" data-add="${esc(x.id)}">+ ADD TO ORDER</button></div></div></article>`).join(""):`<div class="empty">No matching menu items found.</div>`;$("#products").querySelectorAll("[data-add]").forEach(b=>b.onclick=()=>add(b.dataset.add));}
 function add(id){const x=menu.find(m=>String(m.id)===String(id));if(!x)return;const found=cart.find(m=>String(m.id)===String(id));found?found.qty++:cart.push({...x,qty:1});renderCart();toast(`${x.name} added to your order`);}
 function qty(id,d){const x=cart.find(m=>String(m.id)===String(id));if(!x)return;x.qty+=d;if(x.qty<1)cart=cart.filter(m=>String(m.id)!==String(id));renderCart();}
 function renderCart(){const count=cart.reduce((a,x)=>a+x.qty,0);$("#cartCount").textContent=count;$("#cartLines").innerHTML=cart.length?cart.map(x=>`<div class="cart-line"><div><strong>${esc(x.name)}</strong><small>${cash(x.price)} each</small></div><div class="qty"><button data-q="${esc(x.id)}" data-d="-1">−</button><span>${x.qty}</span><button data-q="${esc(x.id)}" data-d="1">+</button></div></div>`).join(""):`<div class="empty"><span>✦</span><h4>Something delicious?</h4><p>Your order starts with a favourite from the menu.</p></div>`;$("#cartLines").querySelectorAll("[data-q]").forEach(b=>b.onclick=()=>qty(b.dataset.q,Number(b.dataset.d)));}
 function openCart(){ $("#cartPanel").classList.add("show");$("#scrim").classList.add("show");$("#cartPanel").setAttribute("aria-hidden","false");document.body.style.overflow="hidden";}
 function closeCart(){ $("#cartPanel").classList.remove("show");$("#scrim").classList.remove("show");$("#cartPanel").setAttribute("aria-hidden","true");document.body.style.overflow="";}
 function toast(t){const el=$("#toast");el.textContent=t;el.classList.add("show");clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove("show"),2300);}
 async function sendOrder(){if(!cart.length)return toast("Please add an item to your order.");if(!phone||phone.length<10)return toast("Restaurant WhatsApp number needs configuration.");const name=$("#customerName").value.trim(),customerPhone=$("#customerPhone").value.trim(),fulfilment=$("#fulfilment").value,address=$("#deliveryAddress").value.trim(),notes=$("#orderNotes").value.trim();if(!name){$("#customerName").focus();return toast("Please enter your name.");}if(!customerPhone){$("#customerPhone").focus();return toast("Please enter your phone number.");}if(fulfilment==="Home delivery"&&!address){$("#deliveryAddress").focus();return toast("Please enter your delivery location.");}
 const total=cart.reduce((s,x)=>s+Number(x.price)*x.qty,0);const lines=cart.map(x=>`• ${x.name} x ${x.qty} — ${cash(x.price)}`);const msg=[`Hello ${cfg.restaurantName}! I'd like to place an order.`,`Name: ${name}`,`Customer phone: ${customerPhone}`,"","ORDER:",...lines,"",`Food subtotal: ${cash(total)}`,`Fulfilment: ${fulfilment}`,fulfilment==="Home delivery"?`Delivery location: ${address}`:"",`Payment: Cash (${fulfilment==="Home delivery"?"on delivery":"on collection"})`,notes?`Notes: ${notes}`:"",`Restaurant: ${cfg.location}`,"Please confirm availability, delivery fee and final total."].filter(Boolean).join("\n");
 // Save a copy when Supabase is configured. WhatsApp remains the actual customer order handoff.
 if(client){try{await client.from("orders").insert({customer_name:name,customer_phone:customerPhone,fulfilment,delivery_address:fulfilment==="Home delivery"?address:null,notes:notes||null,items:cart.map(x=>({id:x.id,name:x.name,quantity:x.qty,unit_price:x.price})),subtotal:total,payment_method:"cash",status:"pending",source:"website"});}catch(e){console.warn("Order log unavailable; continuing to WhatsApp",e);}}
 window.open(`https://wa.me/${phone}?text=${encodeURIComponent(msg)}`,"_blank","noopener");toast("WhatsApp opened. Please send your order to confirm.");}
 $("#search").addEventListener("input",renderMenu);$("#openCart").onclick=openCart;$("#closeCart").onclick=closeCart;$("#scrim").onclick=closeCart;$("#sendOrder").onclick=sendOrder;$("#fulfilment").onchange=()=>{$("#addressWrap").style.display=$("#fulfilment").value==="Home delivery"?"block":"none";};$("#year").textContent=new Date().getFullYear();
 const wa=`https://wa.me/${phone}?text=${encodeURIComponent("Hello Kutus Fried Chicken & Chips. I'd like to make an enquiry.")}`;$("#contactWhatsApp").href=wa;$("#whatsappFloat").href=wa;
 $("#navToggle").onclick=()=>$("#nav").classList.toggle("open");$("#nav").querySelectorAll("a").forEach(a=>a.onclick=()=>$("#nav").classList.remove("open"));
 const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add("visible");observer.unobserve(e.target);}}),{threshold:.12});document.querySelectorAll(".reveal").forEach(el=>observer.observe(el));
 
renderFilters();
renderMenu();
renderCart();

/* PREMIUM PRODUCT SCROLL ANIMATIONS */

const productMotionObserver = new IntersectionObserver(
  entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-in-view");
        productMotionObserver.unobserve(entry.target);
      }
    });
  },
  {
    threshold: 0.12,
    rootMargin: "0px 0px -30px 0px"
  }
);

function watchProductCards() {
  document
    .querySelectorAll("#products .product:not(.motion-ready)")
    .forEach(card => {
      card.classList.add("motion-ready");
      productMotionObserver.observe(card);
    });
}

/* Watch products created by JavaScript */
const productListObserver = new MutationObserver(
  watchProductCards
);

productListObserver.observe(
  document.querySelector("#products"),
  { childList: true }
);

/* Observe the initial menu products */
watchProductCards();

})();
