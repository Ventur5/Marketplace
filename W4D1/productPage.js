const API_URL = "https://striveschool-api.herokuapp.com/api/product/";
const TOKEN =
  "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJfaWQiOiI2OTAxZGQ0OTZlNjUyMDAwMTUzMzEyMzEiLCJpYXQiOjE3NjE3Mjk4NjUsImV4cCI6MTc2MjkzOTQ2NX0.Q7IUrKSVwXOT1LgS4gJ5FKnDdPtLRQDm9vRpad3_JkI";

const params = new URLSearchParams(window.location.search);
const productId = params.get("id");
const container = document.getElementById("product-details");

const getProduct = async () => {
  if (!productId) {
    container.innerHTML = "<p>❌ Nessun ID prodotto specificato.</p>";
    return null;
  }

  try {
    const res = await fetch(`${API_URL}${productId}`, {
      headers: { Authorization: TOKEN },
    });

    if (res.status === 404) {
      container.innerHTML = "<p>⚠️ Prodotto non trovato o eliminato.</p>";
      return null;
    }

    if (!res.ok) throw new Error("Errore nel caricamento del prodotto");

    return await res.json();
  } catch (err) {
    console.error("❌ Errore fetch:", err);
    container.innerHTML = "<p>⚠️ Impossibile caricare il prodotto.</p>";
    return null;
  }
};

// Funzione per mostrare il prodotto
const showProduct = async () => {
  container.innerHTML = "<p>Caricamento prodotto...</p>";

  const product = await getProduct();
  if (!product) return;

  container.innerHTML = `
    <div class="card mb-4 shadow-sm product-card" data-id="${product._id}">
      <div class="row g-0">
        <div class="col-md-5 d-flex justify-content-center align-items-center">
          <img src="${product.imageUrl}" class="w-75 img-fluid rounded-start" alt="${product.name}" />
        </div>
        <div class="col-md-7">
          <div class="card-body">
            <h3 class="card-title">${product.name}</h3>
            <h5 class="text-muted">${product.brand}</h5>
            <p>${product.description}</p>
            <p><strong>${product.price} €</strong></p>
            <a href="frontPage.html" class="btn btn-outline-secondary">⬅️ Torna indietro</a>
            <button class="btn btn-info text-white ms-2 add-to-cart">Aggiungi al carrello</button>
          </div>
        </div>
      </div>
    </div>
  `;
};

document.addEventListener("DOMContentLoaded", showProduct);

// Carrello
const cartItemsEl = document.getElementById("cart-items");
const cartCountEl = document.getElementById("cart-count");
const cartTotalEl = document.getElementById("cart-total");
const clearBtn = document.getElementById("clear-cart");
const checkoutBtn = document.getElementById("checkout");
const cartEmptyEl = document.getElementById("cart-empty");

// Recupera carrello da localStorage
let cart = JSON.parse(localStorage.getItem("cart")) || {};

function saveCart() {
  localStorage.setItem("cart", JSON.stringify(cart));
}

function formatEuro(v) {
  return "€" + v.toFixed(2);
}

function updateCartUI() {
  cartItemsEl.innerHTML = "";
  const ids = Object.keys(cart);

  if (ids.length === 0) {
    cartItemsEl.appendChild(cartEmptyEl);
    cartEmptyEl.style.display = "block";
    clearBtn.disabled = true;
    checkoutBtn.disabled = true;
  } else {
    cartEmptyEl.style.display = "none";
    clearBtn.disabled = false;
    checkoutBtn.disabled = false;

    ids.forEach((id) => {
      const item = cart[id];
      const li = document.createElement("li");
      li.className =
        "list-group-item d-flex justify-content-between align-items-start";

      const left = document.createElement("div");
      left.className = "ms-2 me-auto";
      const title = document.createElement("div");
      title.className = "fw-bold";
      title.textContent = item.title;
      const meta = document.createElement("small");
      meta.className = "text-muted";
      meta.textContent = `${item.qty} × ${formatEuro(item.price)}`;
      left.appendChild(title);
      left.appendChild(meta);

      const right = document.createElement("div");
      const subtotal = document.createElement("span");
      subtotal.className = "badge bg-secondary rounded-pill me-2";
      subtotal.textContent = formatEuro(item.qty * item.price);

      const removeBtn = document.createElement("button");
      removeBtn.className = "btn btn-sm btn-outline-danger";
      removeBtn.textContent = "Rimuovi";
      removeBtn.addEventListener("click", () => removeFromCart(id));

      right.appendChild(subtotal);
      right.appendChild(removeBtn);

      li.appendChild(left);
      li.appendChild(right);
      cartItemsEl.appendChild(li);
    });
  }

  const totalQty = ids.reduce((sum, id) => sum + cart[id].qty, 0);
  const totalPrice = ids.reduce(
    (sum, id) => sum + cart[id].qty * cart[id].price,
    0
  );

  cartCountEl.textContent = totalQty;
  cartTotalEl.textContent = formatEuro(totalPrice);
  saveCart();
}

function addToCart(id, title, price) {
  if (!cart[id]) {
    cart[id] = { id, title, price, qty: 0 };
  }
  cart[id].qty += 1;
  updateCartUI();
}

function removeFromCart(id) {
  if (!cart[id]) return;
  cart[id].qty -= 1;
  if (cart[id].qty <= 0) delete cart[id];
  updateCartUI();
}

function clearCart() {
  cart = {};
  updateCartUI();
}

clearBtn.addEventListener("click", clearCart);

checkoutBtn.addEventListener("click", () => {
  if (Object.keys(cart).length === 0) return;
  alert("Pagamento effettuato! Totale: " + cartTotalEl.textContent);
  clearCart();
});

document.addEventListener("click", (e) => {
  if (e.target.classList.contains("add-to-cart")) {
    const card = e.target.closest(".product-card");
    const id = card.dataset.id;
    const title = card.querySelector(".card-title").textContent;
    const priceText = card
      .querySelector("strong")
      .textContent.replace("€", "")
      .trim();
    const price = parseFloat(priceText);
    addToCart(id, title, price);
  }
});

document.addEventListener("DOMContentLoaded", updateCartUI);
