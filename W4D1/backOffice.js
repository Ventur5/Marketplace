const API_URL = "https://striveschool-api.herokuapp.com/api/product/";
const TOKEN =
  "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJfaWQiOiI2OTAxZGQ0OTZlNjUyMDAwMTUzMzEyMzEiLCJpYXQiOjE3NjE3Mjk4NjUsImV4cCI6MTc2MjkzOTQ2NX0.Q7IUrKSVwXOT1LgS4gJ5FKnDdPtLRQDm9vRpad3_JkI";
// Funzione per ottenere tutti i prodotti
const getProducts = async () => {
  try {
    const res = await fetch(API_URL, { headers: { Authorization: TOKEN } });
    if (!res.ok) throw new Error(`Errore nel caricamento: ${res.status}`);
    return await res.json();
  } catch (err) {
    console.error("❌ Errore nel getProducts:", err);
  }
};
// Funzione per inviare un nuovo prodotto
const sendProduct = async (data) => {
  try {
    const res = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: TOKEN,
      },
      body: JSON.stringify(data),
    });

    if (!res.ok) throw new Error(`Errore HTTP: ${res.status}`);
    const result = await res.json();
    console.log("✅ Prodotto aggiunto:", result);
    return result;
  } catch (err) {
    console.error("❌ Errore nel salvataggio:", err);
  }
};
// Funzione per aggiornare un prodotto
const updateProduct = async (id, data) => {
  try {
    const res = await fetch(`${API_URL}${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: TOKEN,
      },
      body: JSON.stringify(data),
    });

    if (!res.ok) throw new Error(`Errore HTTP: ${res.status}`);
    const result = await res.json();
    console.log("✏️ Prodotto modificato:", result);
    return result;
  } catch (err) {
    console.error("❌ Errore nell'aggiornamento:", err);
  }
};
// Funzione per eliminare un prodotto
const deleteProduct = async (id) => {
  if (!confirm("Sei sicuro di voler eliminare questo prodotto?")) return;
  try {
    const res = await fetch(`${API_URL}${id}`, {
      method: "DELETE",
      headers: { Authorization: TOKEN },
    });
    if (!res.ok) throw new Error(`Errore HTTP: ${res.status}`);
    console.log(`🗑️ Prodotto ${id} eliminato con successo`);
    await showProducts();
  } catch (err) {
    console.error("❌ Errore nella cancellazione:", err);
  }
};
// Funzione per ottenere i dati dal form
const getFormData = () => ({
  name: document.getElementById("name").value,
  description: document.getElementById("description").value,
  brand: document.getElementById("brand").value,
  imageUrl: document.getElementById("imageUrl").value,
  price: parseFloat(document.getElementById("price").value),
});
// Funzione per mostrare i prodotti nel backoffice
const showProducts = async () => {
  const container = document.getElementById("product-list");
  container.innerHTML = "<p>Caricamento...</p>";

  const products = await getProducts();

  if (!products || products.length === 0) {
    container.innerHTML = "<p>Nessun prodotto presente.</p>";
    return;
  }
  // Creazione delle card prodotto
  container.innerHTML = "";
  products.forEach((p) => {
    const col = document.createElement("div");
    col.className = "fullCard col-6 col-sm-6 col-md-4 col-lg-3";
    col.innerHTML = `
      <div class="card h-100 shadow-sm">
        <img src="${p.imageUrl}" class="card-img-top" alt="${p.name}" />
        <div class="card-body d-flex flex-column justify-content-between">
          <div>
            <h5 class="card-title">${p.name}</h5>
            <p class="card-text">${p.description}</p>
            <p class="text-muted">${p.brand}</p>
            <strong>${p.price} €</strong>
          </div>
          <div class="mt-3 d-flex justify-content-between">
            <button class="btn btn-outline-primary btn-sm edit-btn" data-id="${p._id}">
              ✏️ Modifica
            </button>
            <button class="utility-btn btn btn-outline-danger btn-sm delete-btn" data-id="${p._id}">
              ❌ Elimina
            </button>
          </div>
        </div>
      </div>`;
    container.appendChild(col);
  });
};
// Funzione per caricare i dati di un prodotto nel form per la modifica
const editProduct = async (id) => {
  try {
    const res = await fetch(`${API_URL}${id}`, {
      headers: {
        Authorization: TOKEN,
      },
    });
    if (!res.ok) throw new Error(`Errore HTTP: ${res.status}`);

    const prodotto = await res.json();

    document.getElementById("name").value = prodotto.name;
    document.getElementById("brand").value = prodotto.brand;
    document.getElementById("price").value = prodotto.price;
    document.getElementById("imageUrl").value = prodotto.imageUrl;
    document.getElementById("description").value = prodotto.description;

    form.setAttribute("data-edit-id", prodotto._id);

    document.getElementById("send-form-btn").textContent = "💾 Salva modifiche";
  } catch (err) {
    console.error("❌ Errore nel caricamento prodotto per modifica:", err);
  }
};

const form = document.getElementById("product-form");

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const data = getFormData();
  const editId = form.getAttribute("data-edit-id");

  if (editId) {
    const res = await updateProduct(editId, data);
    if (res) {
      alert("✅ Prodotto aggiornato con successo!");
      form.reset();
      form.removeAttribute("data-edit-id");
      document.getElementById("send-form-btn").textContent = "Invia prodotto";
      await showProducts();
    }
  } else {
    const res = await sendProduct(data);
    if (res) {
      alert("✅ Prodotto aggiunto con successo!");
      form.reset();
      await showProducts();
    }
  }
});

document.addEventListener("click", async (event) => {
  if (event.target.classList.contains("delete-btn")) {
    const id = event.target.getAttribute("data-id");
    await deleteProduct(id);
  }

  if (event.target.classList.contains("edit-btn")) {
    const id = event.target.getAttribute("data-id");
    await editProduct(id);
  }
});

document.addEventListener("DOMContentLoaded", showProducts);
