let cart = JSON.parse(localStorage.getItem("cart")) || [];

const token = localStorage.getItem("token");
if (!token) {
  window.location.href = "login.html";
}

function isAdminUser() {
  const username = (localStorage.getItem("username") || "").toLowerCase();
  return username.includes("admin") || username === "mor_2314";
}

function updateCartCount() {
  const cartCountEl = document.getElementById("cart-count");
  if (cartCountEl) cartCountEl.textContent = cart.length;
}

function addToCart(product) {
  const existingItem = cart.find((item) => item.id === product.id);
  if (existingItem) {
    existingItem.quantity = (existingItem.quantity || 1) + 1;
  } else {
    cart.push({ ...product, quantity: 1 });
  }
  localStorage.setItem("cart", JSON.stringify(cart));
  updateCartCount();
  alert(`${product.title} a été ajouté au panier!`);
}

updateCartCount();

let productDetail = document.getElementById("product-detail");
let btnSection = document.getElementById("form-section");
let btnProduit = document.getElementById("btnProduit");
let btnAdmin = document.getElementById("btnAdmin");
let adminSection = document.getElementById("admin-section");
let adminContent = document.getElementById("admin-content");
let btnAdminTabUsers = document.getElementById("admin-tab-users");
let btnAdminTabProducts = document.getElementById("admin-tab-products");
let btnAdminRefresh = document.getElementById("admin-refresh");
let productsData = [];

function hideAdminPanel() {
  if (adminSection) adminSection.style.display = "none";
}

function showMainView() {
  hideAdminPanel();
  const cards = document.querySelector(".cards");
  if (cards) cards.style.display = "";
  const searchRow = searchInput && searchInput.closest("div");
  if (searchRow) searchRow.style.display = "";
  const productGrid = document.getElementById("product-grid");
  if (productGrid) productGrid.style.display = "";
  const categoriesContainer = document.getElementById("categories-container");
  if (categoriesContainer) categoriesContainer.style.display = "";
}

function showAdminPanel() {
  if (!adminSection) return;
  if (!isAdminUser()) {
    alert("Accès réservé aux administrateurs.");
    return;
  }

  const header = document.querySelector(".header");
  if (header) header.textContent = "Admin";

  const cards = document.querySelector(".cards");
  if (cards) cards.style.display = "none";
  const searchRow = searchInput && searchInput.closest("div");
  if (searchRow) searchRow.style.display = "none";
  const productGrid = document.getElementById("product-grid");
  if (productGrid) productGrid.style.display = "none";
  const categoriesContainer = document.getElementById("categories-container");
  if (categoriesContainer) categoriesContainer.style.display = "none";

  adminSection.style.display = "block";
  renderAdminUsers();
}

function renderAdminUsers() {
  if (!adminContent) return;
  adminContent.dataset.active = "users";
  adminContent.innerHTML = "<p>Chargement des utilisateurs...</p>";

  fetch("https://fakestoreapi.com/users")
    .then((res) => res.json())
    .then((users) => {
      const rows = users
        .map(
          (u) => `
            <tr>
              <td>${u.id}</td>
              <td>${u.username}</td>
              <td>${u.email || ""}</td>
              <td><button class="btn" data-user-id="${u.id}">Supprimer</button></td>
            </tr>
          `,
        )
        .join("");

      adminContent.innerHTML = `
            <table class="admin-table">
              <thead>
                <tr><th>ID</th><th>Utilisateur</th><th>Email</th><th>Actions</th></tr>
              </thead>
              <tbody>${rows}</tbody>
            </table>
          `;

      adminContent.querySelectorAll("button[data-user-id]").forEach((btn) => {
        btn.addEventListener("click", () => deleteUser(btn.dataset.userId));
      });
    })
    .catch((err) => {
      console.error("Unable to load admin users", err);
      adminContent.innerHTML = "<p>Impossible de charger les utilisateurs.</p>";
    });
}

function deleteUser(userId) {
  if (!confirm("Supprimer cet utilisateur ?")) return;
  fetch(`https://fakestoreapi.com/users/${userId}`, { method: "DELETE" })
    .then((res) => res.json())
    .then(() => renderAdminUsers())
    .catch((err) => {
      console.error("Unable to delete user", err);
      alert("Erreur lors de la suppression.");
    });
}

function renderAdminProducts() {
  if (!adminContent) return;
  adminContent.dataset.active = "products";
  adminContent.innerHTML = "<p>Chargement des produits...</p>";

  const show = () => {
    const rows = (productsData || [])
      .map(
        (p) => `
          <tr>
            <td>${p.id}</td>
            <td>${p.title}</td>
            <td>$${p.price}</td>
            <td>${p.category}</td>
            <td><button class="btn" data-product-id="${p.id}">Supprimer</button></td>
          </tr>
        `,
      )
      .join("");

    adminContent.innerHTML = `
          <table class="admin-table">
            <thead>
              <tr><th>ID</th><th>Produit</th><th>Prix</th><th>Catégorie</th><th>Actions</th></tr>
            </thead>
            <tbody>${rows}</tbody>
          </table>
        `;

    adminContent.querySelectorAll("button[data-product-id]").forEach((btn) => {
      btn.addEventListener("click", () => deleteProduct(btn.dataset.productId));
    });
  };

  if (!productsData || productsData.length === 0) {
    fetch("https://fakestoreapi.com/products")
      .then((res) => res.json())
      .then((products) => {
        productsData = products;
        show();
      })
      .catch((err) => {
        console.error("Unable to load products for admin", err);
        adminContent.innerHTML = "<p>Impossible de charger les produits.</p>";
      });
  } else {
    show();
  }
}

function deleteProduct(productId) {
  if (!confirm("Supprimer ce produit ?")) return;
  fetch(`https://fakestoreapi.com/products/${productId}`, { method: "DELETE" })
    .then((res) => res.json())
    .then(() => {
      productsData = productsData.filter((p) => p.id !== Number(productId));
      renderAdminProducts();
    })
    .catch((err) => {
      console.error("Unable to delete product", err);
      alert("Erreur lors de la suppression du produit.");
    });
}

function setupAdminButtons() {
  if (btnAdmin) btnAdmin.addEventListener("click", showAdminPanel);
  if (btnAdminTabUsers)
    btnAdminTabUsers.addEventListener("click", renderAdminUsers);
  if (btnAdminTabProducts)
    btnAdminTabProducts.addEventListener("click", renderAdminProducts);
  if (btnAdminRefresh)
    btnAdminRefresh.addEventListener("click", () => {
      if (adminContent && adminContent.dataset.active === "products") {
        renderAdminProducts();
      } else {
        renderAdminUsers();
      }
    });

  hideAdminPanel();
  if (btnAdmin && !isAdminUser()) {
    btnAdmin.style.display = "none";
  }
}

setupAdminButtons();

function populateCategories(products) {
  const sel = document.getElementById("category-filter");
  const cats = Array.from(new Set(products.map((p) => p.category)));

  sel.innerHTML =
    '<option value="">Toutes les catégories</option>' +
    cats.map((c) => `<option value="${c}">${c}</option>`).join("");
}

function renderProducts(filter = {}) {
  const container = document.getElementById("product-grid");
  container.innerHTML = "";
  const q = (filter.q || "").toLowerCase();
  const category = filter.category || "";
  const list = productsData.filter((p) => {
    const matchesQ =
      !q ||
      (p.title && p.title.toLowerCase().includes(q)) ||
      (p.description && p.description.toLowerCase().includes(q));
    const matchesCat = !category || p.category === category;
    return matchesQ && matchesCat;
  });
  list.forEach((product) => container.appendChild(cardProduct(product)));

  const totalProductsEl = document.getElementById("total-products");
  if (totalProductsEl) totalProductsEl.textContent = productsData.length;
}

const searchInput = document.getElementById("product-search");
const categorySelect = document.getElementById("category-filter");
if (searchInput)
  searchInput.addEventListener("input", () =>
    renderProducts({ q: searchInput.value, category: categorySelect.value }),
  );
if (categorySelect)
  categorySelect.addEventListener("change", () =>
    renderProducts({ q: searchInput.value, category: categorySelect.value }),
  );

btnProduit.addEventListener("click", () => {
  showMainView();
  if (productsData.length > 0) {
    renderProducts({});
    return;
  }
  fetch("https://fakestoreapi.com/products")
    .then((res) => res.json())
    .then((products) => {
      productsData = products;
      populateCategories(productsData);
      renderProducts({});
    })
    .catch((err) => {
      console.log(err);
    });

  let btnForm = document.getElementById("form");
  btnForm.addEventListener("click", () => {
    btnSection.classList.replace("close-modal", "show-modal");
  });
  btnForm.style.display = "flex";
});

const btnCategories = document.querySelector('li[data-page="categories"]');
if (btnCategories) {
  btnCategories.addEventListener("click", () => {
    showMainView();
    const showCategories = () => {
      populateCategories(productsData);
      renderProducts({});
      const catEl = document.getElementById("category-filter");
      if (catEl) catEl.focus();
    };

    if (!productsData || productsData.length === 0) {
      fetch("https://fakestoreapi.com/products")
        .then((res) => res.json())
        .then((products) => {
          productsData = products;
          showCategories();
        })
        .catch((err) =>
          console.error("Unable to load products for categories", err),
        );
    } else {
      showCategories();
    }
  });
}
function cardProduct(product) {
  let div = document.createElement("div");
  div.className = "product-card";

  let img = document.createElement("img");
  img.src = product.image;
  img.alt = product.title;

  let h4 = document.createElement("h4");
  h4.textContent = product.title;

  let span = document.createElement("span");
  span.textContent = "$" + product.price;

  let desc = document.createElement("p");
  desc.className = "product-desc";
  const short = (product.description || "").trim().slice(0, 100);
  desc.textContent =
    short +
    (product.description && product.description.length > 100 ? "..." : "");

  let btnDetail = document.createElement("button");
  btnDetail.type = "button";
  btnDetail.textContent = "Voir plus";
  btnDetail.className = "btn";
  btnDetail.addEventListener("click", () => {
    console.log("Voir plus clicked", product.id);
    showModalDetail(product.id);
  });

  let btnAddCart = document.createElement("button");
  btnAddCart.type = "button";
  btnAddCart.textContent = "Add to Cart";
  btnAddCart.className = "btn";
  btnAddCart.addEventListener("click", () => {
    console.log("Add to Cart clicked", product.id);
    addToCart(product);
  });

  let btnClose1 = document.getElementById("close-form");
  btnClose1.addEventListener("click", () => {
    resetform();
  });

  div.appendChild(img);
  div.appendChild(h4);
  div.appendChild(span);
  div.appendChild(desc);
  div.appendChild(btnDetail);
  div.appendChild(btnAddCart);

  return div;
}
function showModalDetail(productId) {
  fetch("https://fakestoreapi.com/products/" + productId)
    .then((res) => res.json())
    .then((product) => {
      console.log(product);
      document.getElementById("detail-image").src = product.image;
      document.getElementById("detail-title").textContent = product.title;
      document.getElementById("detail-price").textContent = "$" + product.price;
      document.getElementById("detail-description").textContent =
        product.description;
      document.getElementById("detail-category").textContent = product.category;

      productDetail.classList.replace("close-modal", "show-modal");
    })
    .catch((err) => console.log(err));
}
let btnCloseDetail = document.getElementById("close-detail");
btnCloseDetail.addEventListener("click", () => {
  productDetail.classList.replace("show-modal", "close-modal");
  document.getElementById("detail-image").src = "";
  document.getElementById("detail-title").textContent = "";
  document.getElementById("detail-price").textContent = "";
  document.getElementById("detail-description").textContent = "";
  document.getElementById("detail-category").textContent = "";
});

let formAddProduct = document.getElementById("formAddProduct");
formAddProduct.addEventListener("submit", function (event) {
  let name = document.getElementById("title").value;
  let category = document.getElementById("category").value;
  let price = document.getElementById("price").value;
  let description = document.getElementById("description").value;
  let image = document.getElementById("image").value;

  event.preventDefault();

  if (name === "") {
    alert("Veuiller entre le nom du produit!");
    return;
  }
  if (category === "") {
    alert("Veuiller entre le nom de la categorie !");
    return;
  }
  if (price === "") {
    alert("Veuiller entre le prix svp !");
    return;
  }
  if (image === "") {
    alert("Veuiller entre l'URL de l'image!");
    return;
  }
  if (description === "") {
    alert("Veuiller entre la description svp !");
    return;
  }

  const data = Object.fromEntries(new FormData(formAddProduct));
  const product = {
    id: 0,
    category: data.category,
    title: data.title,
    price: +data.price,
    image: data.image,
    description: data.description,
  };

  fetch("https://fakestoreapi.com/products", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(product),
  })
    .then((res) => res.json())
    .then((product) => {
      console.log(product);
      alert("Produit a ete ajouter avec succes!");
      resetform();
    })
    .catch((err) => console.log(err));
});

function resetform() {
  btnSection.classList.replace("show-modal", "close-modal");
  formAddProduct.reset();
}

let btnCart = document.getElementById("btnCart");
if (btnCart) btnCart.addEventListener("click", () => openCartModal());

(function tryLoadUserCart() {
  const storedUserId = localStorage.getItem("userId");
  if (!storedUserId) return;
  if (cart && cart.length > 0) return;

  fetch(`https://fakestoreapi.com/carts/user/${storedUserId}`)
    .then((res) => res.json())
    .then((carts) => {
      if (!Array.isArray(carts) || carts.length === 0) return;

      const latest = carts[carts.length - 1];
      const products = latest.products || [];

      return Promise.all(
        products.map((p) =>
          fetch(`https://fakestoreapi.com/products/${p.productId}`)
            .then((r) => r.json())
            .then((prod) => ({
              id: prod.id,
              title: prod.title,
              price: prod.price,
              image: prod.image,
              quantity: p.quantity,
            })),
        ),
      );
    })
    .then((items) => {
      if (items && items.length) {
        cart = items;
        localStorage.setItem("cart", JSON.stringify(cart));
        updateCartCount();
      }
    })
    .catch((err) => console.warn("Could not load user cart", err));
})();

const cartModal = document.getElementById("cart-modal");
const cartItemsEl = document.getElementById("cart-items");
const cartTotalEl = document.getElementById("cart-total");
const btnCloseCart = document.getElementById("close-cart");
if (btnCloseCart)
  btnCloseCart.addEventListener("click", () =>
    cartModal.classList.replace("show-modal", "close-modal"),
  );

function openCartModal() {
  renderCartItems();
  cartModal.classList.replace("close-modal", "show-modal");
}

function renderCartItems() {
  cartItemsEl.innerHTML = "";
  if (!cart || cart.length === 0) {
    cartItemsEl.innerHTML = "<p>Votre panier est vide.</p>";
    if (cartTotalEl) cartTotalEl.textContent = "$0.00";
    return;
  }

  cart.forEach((item) => {
    const row = document.createElement("div");
    row.style.display = "flex";
    row.style.justifyContent = "space-between";
    row.style.alignItems = "center";
    row.style.padding = "8px 0";
    row.style.borderBottom = "1px solid #eee";

    const left = document.createElement("div");
    left.style.display = "flex";
    left.style.alignItems = "center";
    left.style.gap = "10px";

    const img = document.createElement("img");
    img.src = item.image || "https://via.placeholder.com/60";
    img.style.width = "60px";
    img.style.height = "60px";
    img.style.objectFit = "contain";
    img.style.border = "1px solid #eee";

    const info = document.createElement("div");
    info.innerHTML = `<strong>${item.title}</strong><div style="color:#666;font-size:14px">$${item.price}</div>`;

    left.appendChild(img);
    left.appendChild(info);

    const controls = document.createElement("div");
    controls.style.display = "flex";
    controls.style.alignItems = "center";
    controls.style.gap = "8px";

    const decr = document.createElement("button");
    decr.textContent = "-";
    const qty = document.createElement("span");
    qty.textContent = item.quantity;
    qty.style.minWidth = "24px";
    qty.style.textAlign = "center";
    const incr = document.createElement("button");
    incr.textContent = "+";
    const remove = document.createElement("button");
    remove.textContent = "Supprimer";
    remove.style.marginLeft = "8px";

    decr.addEventListener("click", () => {
      updateCartItem(item.id, -1);
      renderCartItems();
    });
    incr.addEventListener("click", () => {
      updateCartItem(item.id, 1);
      renderCartItems();
    });
    remove.addEventListener("click", () => {
      removeCartItem(item.id);
      renderCartItems();
    });

    controls.appendChild(decr);
    controls.appendChild(qty);
    controls.appendChild(incr);
    controls.appendChild(remove);

    row.appendChild(left);
    row.appendChild(controls);

    cartItemsEl.appendChild(row);
  });

  updateCartTotal();
}

function updateCartItem(productId, delta) {
  const idx = cart.findIndex((i) => i.id === productId);
  if (idx === -1) return;
  cart[idx].quantity = Math.max(0, (cart[idx].quantity || 1) + delta);
  if (cart[idx].quantity === 0) cart.splice(idx, 1);
  localStorage.setItem("cart", JSON.stringify(cart));
  updateCartCount();
}

function removeCartItem(productId) {
  cart = cart.filter((i) => i.id !== productId);
  localStorage.setItem("cart", JSON.stringify(cart));
  updateCartCount();
}

function updateCartTotal() {
  const total = cart.reduce(
    (sum, item) => sum + item.price * (item.quantity || 0),
    0,
  );
  if (cartTotalEl) cartTotalEl.textContent = "$" + total.toFixed(2);
}

const btnLogout = document.getElementById("btnLogout");
if (btnLogout) {
  btnLogout.addEventListener("click", () => {
    if (!confirm("Voulez-vous vous déconnecter ?")) return;
    localStorage.removeItem("token");
    localStorage.removeItem("userId");
    localStorage.removeItem("username");
    localStorage.removeItem("cart");
    window.location.href = "login.html";
  });
}

const btnOverview = document.querySelector('li[data-page="overview"]');
if (btnOverview) {
  btnOverview.addEventListener("click", () => {
    showMainView();
    const header = document.querySelector(".header");
    if (header) header.textContent = "Overview";

    const showTotals = () => {
      const totalProductsEl = document.getElementById("total-products");
      if (totalProductsEl)
        totalProductsEl.textContent = (productsData || []).length;
      const totalCategoriesEl = document.getElementById("total-categories");
      const cats = productsData
        ? Array.from(new Set(productsData.map((p) => p.category)))
        : [];
      if (totalCategoriesEl) totalCategoriesEl.textContent = cats.length;
      const grid = document.getElementById("product-grid");
      if (grid) grid.innerHTML = "";
    };

    if (!productsData || productsData.length === 0) {
      fetch("https://fakestoreapi.com/products")
        .then((res) => res.json())
        .then((products) => {
          productsData = products;
          showTotals();
        })
        .catch((err) =>
          console.error("Unable to load products for overview", err),
        );
    } else {
      showTotals();
    }
  });
}
