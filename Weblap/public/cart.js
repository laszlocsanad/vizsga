// Schmeider Kft. - Bevásárlókosár Funkcionalitás

// Kosár inicializálása localStorage-ból
let cart = JSON.parse(localStorage.getItem('schmeider-cart')) || [];

// Kosár mennyiség frissítése a navigációban
function updateCartCount() {
  const cartCountElements = document.querySelectorAll('#cart-count');
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  
  cartCountElements.forEach(el => {
    if (totalItems > 0) {
      el.textContent = totalItems;
      el.style.display = 'flex';
    } else {
      el.textContent = '';
      el.style.display = 'none';
    }
  });
}

// Kosár mentése localStorage-ba
function saveCart() {
  localStorage.setItem('schmeider-cart', JSON.stringify(cart));
  updateCartCount();
}

// Toast értesítés megjelenítése
function showToast(message) {
  const toast = document.getElementById('toast');
  if (toast) {
    toast.textContent = message;
    toast.classList.add('show');
    
    setTimeout(() => {
      toast.classList.remove('show');
    }, 3000);
  }
}

// Termék hozzáadása a kosárhoz
function addToCart(id, name, price, category) {
  const existingItem = cart.find(item => item.id === id);
  
  if (existingItem) {
    existingItem.quantity += 1;
    showToast(`${name} mennyisége növelve: ${existingItem.quantity} db`);
  } else {
    cart.push({
      id: id,
      name: name,
      price: price,
      category: category,
      quantity: 1
    });
    showToast(`${name} hozzáadva a kosárhoz!`);
  }
  
  saveCart();
  
  // Gomb animáció
  const btn = event.target;
  btn.classList.add('added');
  btn.textContent = 'Hozzáadva!';
  
  setTimeout(() => {
    btn.classList.remove('added');
    btn.textContent = 'Kosárba';
  }, 1500);
}

// Termék eltávolítása a kosárból
function removeFromCart(id) {
  const itemIndex = cart.findIndex(item => item.id === id);
  if (itemIndex > -1) {
    const removedItem = cart[itemIndex];
    cart.splice(itemIndex, 1);
    saveCart();
    showToast(`${removedItem.name} eltávolítva a kosárból`);
    renderCartPage();
  }
}

// Mennyiség módosítása
function updateQuantity(id, change) {
  const item = cart.find(item => item.id === id);
  if (item) {
    item.quantity += change;
    
    if (item.quantity <= 0) {
      removeFromCart(id);
    } else {
      saveCart();
      renderCartPage();
    }
  }
}

// Kosár oldal renderelése
function renderCartPage() {
  const cartItemsEl = document.getElementById('cart-items');
  const cartEmptyEl = document.getElementById('cart-empty');
  const cartSummaryEl = document.getElementById('cart-summary');
  
  if (!cartItemsEl) return;
  
  if (cart.length === 0) {
    cartItemsEl.style.display = 'none';
    cartEmptyEl.style.display = 'block';
    cartSummaryEl.style.display = 'none';
    return;
  }
  
  cartItemsEl.style.display = 'block';
  cartEmptyEl.style.display = 'none';
  cartSummaryEl.style.display = 'block';
  
  // Termékek renderelése
  let itemsHTML = '';
  
  cart.forEach(item => {
    const itemTotal = item.price * item.quantity;
    
    itemsHTML += `
      <div class="cart-item">
        <div class="cart-item-image">
          <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            ${getIconForCategory(item.category)}
          </svg>
        </div>
        <div class="cart-item-details">
          <h3>${item.name}</h3>
          <p>${formatPrice(item.price)} / db</p>
        </div>
        <div class="cart-item-quantity">
          <button class="qty-btn" onclick="updateQuantity('${item.id}', -1)">-</button>
          <span class="qty-value">${item.quantity}</span>
          <button class="qty-btn" onclick="updateQuantity('${item.id}', 1)">+</button>
        </div>
        <div class="cart-item-price">${formatPrice(itemTotal)}</div>
        <button class="cart-item-remove" onclick="removeFromCart('${item.id}')" aria-label="Eltávolítás">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2M10 11v6M14 11v6"/>
          </svg>
        </button>
      </div>
    `;
  });
  
  cartItemsEl.innerHTML = itemsHTML;
  
  // Összesítő számítás
  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const shipping = subtotal > 50000 ? 0 : 1990; // Ingyenes szállítás 50000 Ft felett
  const tax = Math.round(subtotal * 0.27);
  const total = subtotal + shipping + tax;
  
  document.getElementById('subtotal').textContent = formatPrice(subtotal);
  document.getElementById('shipping').textContent = shipping === 0 ? 'Ingyenes' : formatPrice(shipping);
  document.getElementById('tax').textContent = formatPrice(tax);
  document.getElementById('total').textContent = formatPrice(total);
}

// Kategória alapú ikon
function getIconForCategory(category) {
  const icons = {
    'mikrovezerlok': '<path d="M9 2v2H7v2H5v2H3v8h2v2h2v2h2v2h6v-2h2v-2h2v-2h2V8h-2V6h-2V4h-2V2H9z"/>',
    'tapegysegek': '<path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>',
    'szenzorok': '<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z"/>',
    'csatlakozok': '<path d="M12 2v6m0 8v6M4.93 4.93l4.24 4.24m5.66 5.66l4.24 4.24M2 12h6m8 0h6M4.93 19.07l4.24-4.24m5.66-5.66l4.24-4.24"/>',
    'kijelzok': '<rect x="2" y="3" width="20" height="14" rx="2" ry="2"/><path d="M8 21h8M12 17v4"/>'
  };
  
  return icons[category] || icons['mikrovezerlok'];
}

// Árformázás
function formatPrice(price) {
  return price.toLocaleString('hu-HU') + ' Ft';
}

// Megrendelés
function checkout() {
  if (cart.length === 0) {
    showToast('A kosara üres!');
    return;
  }
  
  showToast('Köszönjük rendelését! Hamarosan felvesszük Önnel a kapcsolatot.');
  cart = [];
  saveCart();
  
  setTimeout(() => {
    renderCartPage();
  }, 1000);
}

// Kosár számláló frissítése oldalbetöltéskor
document.addEventListener('DOMContentLoaded', function() {
  updateCartCount();
});
