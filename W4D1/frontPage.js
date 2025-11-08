const API_URL = "https://striveschool-api.herokuapp.com/api/product/";
const TOKEN =
  "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJfaWQiOiI2OTAxZGQ0OTZlNjUyMDAwMTUzMzEyMzEiLCJpYXQiOjE3NjE3Mjk4NjUsImV4cCI6MTc2MjkzOTQ2NX0.Q7IUrKSVwXOT1LgS4gJ5FKnDdPtLRQDm9vRpad3_JkI";

let allProducts = [];

const container = document.getElementById("product-list");
const brandFilter = document.getElementById("brandFilter");
const searchInput = document.getElementById("searchInput");
// Funzioni per il caricamento e visualizzazione prodotti
const getProducts = async () => {
  try {
    const res = await fetch(API_URL, { headers: { Authorization: TOKEN } });
    if (!res.ok) throw new Error("Errore nel caricamento dei prodotti");
    return await res.json();
  } catch (err) {
    console.error("❌ Errore:", err);
  }
};
// Funzione per mostrare i prodotti
const showProducts = (productsToShow) => {
  container.innerHTML = "";

  if (!productsToShow || productsToShow.length === 0) {
    container.innerHTML = "<p>Nessun prodotto disponibile.</p>";
    return;
  }
  // Creazione delle card prodotto
  productsToShow.forEach((p) => {
    const col = document.createElement("div");
    col.className = "fullCard col-6 col-sm-6 col-md-4 col-lg-3";
    // Struttura della card
    col.innerHTML = `
      <div class="card shadow-sm h-100 product-card" data-id="${p._id}" style="cursor:pointer;">
        <img src="${p.imageUrl}" class="card-img-top" alt="${p.name}" />
        <div class="card-body d-flex flex-column">
          <h5 class="card-title">${p.name}</h5>
          <p class="text-muted">${p.brand}</p>
          <p>${p.description}</p>
          <div class="mt-auto">
            <p><strong>${p.price} €</strong></p>
            <button class="btn btn-info btn-sm text-white add-to-cart">Aggiungi al carrello</button>
          </div>
        </div>
      </div>
    `;
    // Navigazione alla pagina prodotto
    col.querySelector(".product-card").addEventListener("click", (e) => {
      if (e.target.classList.contains("add-to-cart")) return;
      window.location.href = "./product.html?id=" + p._id;
    });

    container.appendChild(col);
  });
};
// Filtro brand
const populateBrandFilter = (products) => {
  const brands = [...new Set(products.map((p) => p.brand))];
  brandFilter.innerHTML = `<option value="">Tutti</option>`;
  brands.forEach((brand) => {
    const opt = document.createElement("option");
    opt.value = brand;
    opt.textContent = brand;
    brandFilter.appendChild(opt);
  });
};

const applyFilters = () => {
  let filtered = [...allProducts];

  const brandValue = brandFilter.value;
  const searchValue = searchInput.value.toLowerCase();

  if (brandValue) {
    filtered = filtered.filter((p) => p.brand === brandValue);
  }

  if (searchValue) {
    filtered = filtered.filter((p) =>
      p.name.toLowerCase().includes(searchValue)
    );
  }

  showProducts(filtered);
};

document.addEventListener("DOMContentLoaded", async () => {
  container.innerHTML = "<p>Caricamento prodotti...</p>";

  allProducts = await getProducts();
  if (!allProducts) {
    container.innerHTML = "<p>Errore nel caricamento dei prodotti.</p>";
    return;
  }

  populateBrandFilter(allProducts);
  showProducts(allProducts);

  brandFilter.addEventListener("change", applyFilters);
  searchInput.addEventListener("input", applyFilters);
});

// Carrello
const cart = {};

document.addEventListener("DOMContentLoaded", () => {
  const cartItemsEl = document.getElementById("cart-items");
  const cartCountEl = document.getElementById("cart-count");
  const cartTotalEl = document.getElementById("cart-total");
  const clearBtn = document.getElementById("clear-cart");
  const checkoutBtn = document.getElementById("checkout");
  const cartEmptyEl = document.getElementById("cart-empty");

  function formatEuro(v) {
    // Formatta un numero in euro
    return "€" + v.toFixed(2);
  }
  // Funzione per aggiornare l'interfaccia del carrello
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
        // Creazione struttura elemento carrello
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
    // Calcolo e aggiornamento totali
    const totalQty = ids.reduce((sum, id) => sum + cart[id].qty, 0);
    const totalPrice = ids.reduce(
      (sum, id) => sum + cart[id].qty * cart[id].price,
      0
    );

    cartCountEl.textContent = totalQty;
    cartTotalEl.textContent = formatEuro(totalPrice);
  }
  // Funzione per aggiungere un prodotto al carrello
  function addToCart(id, title, price) {
    if (!cart[id]) {
      cart[id] = { id, title, price, qty: 0 };
    }
    cart[id].qty += 1;
    updateCartUI();
  }
  // Funzione per rimuovere un prodotto dal carrello
  function removeFromCart(id) {
    if (!cart[id]) return;
    cart[id].qty -= 1;
    if (cart[id].qty <= 0) delete cart[id];
    updateCartUI();
  }
  // Funzione per svuotare il carrello
  function clearCart() {
    Object.keys(cart).forEach((id) => delete cart[id]);
    updateCartUI();
  }

  clearBtn.addEventListener("click", clearCart);
  // Funzione per il checkout
  checkoutBtn.addEventListener("click", () => {
    if (Object.keys(cart).length === 0) return;
    alert("Pagamento effettuato! Totale: " + cartTotalEl.textContent);
    clearCart();
  });
  // Aggiunta evento ai bottoni "Aggiungi al carrello"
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

  updateCartUI();
});
