// script.js — carga products.json y renderiza la tienda básica
const PRODUCTS_URL = 'products.json';
const productsContainer = document.getElementById('products');
const toast = document.getElementById('cart-toast');

async function loadProducts(){
  try{
    const res = await fetch(PRODUCTS_URL, {cache: "no-store"});
    if(!res.ok) throw new Error('No se pudo cargar products.json');
    const products = await res.json();
    renderProducts(products);
  }catch(err){
    productsContainer.innerHTML = `<p style="color:#c00">Error cargando productos. Asegúrate de que products.json exista y esté servido por un servidor (no works with file://).</p>`;
    console.error(err);
  }
}

function renderProducts(list){
  if(!Array.isArray(list) || list.length===0){
    productsContainer.innerHTML = `<p>No hay productos aún. Edita products.json para añadirlos.</p>`;
    return;
  }
  productsContainer.innerHTML = '';
  list.forEach(p => {
    const card = document.createElement('article');
    card.className = 'card';
    card.innerHTML = `
      <img src="${p.image}" alt="${escapeHtml(p.title)}" onerror="this.src='images/placeholder.jpg'">
      <h4>${escapeHtml(p.title)}</h4>
      <p class="desc">${escapeHtml(p.description)}</p>
      <div class="price">$${formatNumber(p.price)}</div>
      <div style="display:flex;gap:8px;align-items:center">
        <button class="btn" data-id="${p.id}">Agregar</button>
        <small style="color:var(--muted)">${p.stock>0? p.stock+' en stock' : 'Agotado'}</small>
      </div>
    `;
    productsContainer.appendChild(card);

    const btn = card.querySelector('button');
    btn.addEventListener('click', ()=> addToCart(p));
    if(p.stock<=0) btn.disabled = true;
  });
}

function addToCart(product){
  // guardamos en localStorage (puedes cambiar esto por backend después)
  const cart = JSON.parse(localStorage.getItem('tn_cart')||'[]');
  const existing = cart.find(i=> i.id===product.id);
  if(existing) existing.qty++;
  else cart.push({id:product.id, title:product.title, price:product.price, qty:1});
  localStorage.setItem('tn_cart', JSON.stringify(cart));
  showToast('Producto agregado al carrito');
}

function showToast(msg){
  toast.textContent = msg;
  toast.classList.remove('hidden');
  setTimeout(()=> toast.classList.add('hidden'), 2000);
}

function formatNumber(n){ return n.toLocaleString('es-CO'); }
function escapeHtml(s){ return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }

// start
loadProducts();
