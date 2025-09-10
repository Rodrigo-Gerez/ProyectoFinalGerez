let registros = JSON.parse(localStorage.getItem("registros")) || [];
let chart;
let indiceEdicion = -1;

function login() {
  let usuario = document.getElementById("usuario").value;
  let clave = document.getElementById("clave").value;
  let error = document.getElementById("mensaje-error");
  if (usuario === "paciente" && clave === "1234") {
    document.getElementById("login-container").classList.add("oculto");
    document.getElementById("main-container").classList.remove("oculto");
    actualizarTabla();
    actualizarGrafico();
    actualizarCartCount();
  } else {
    error.textContent = "Usuario o contraseña incorrectos";
  }
}

function logout() {
  document.getElementById("login-container").classList.remove("oculto");
  document.getElementById("main-container").classList.add("oculto");
  document.getElementById("usuario").value = "";
  document.getElementById("clave").value = "";
  document.getElementById("mensaje-error").textContent = "";
}

function agregarPeso() {
  let fecha = document.getElementById("fecha").value;
  let peso = document.getElementById("peso").value;
  if (fecha === "" || peso === "") {
    alert("Debe ingresar fecha y peso");
    return;
  }
  if (indiceEdicion === -1) {
    registros.push({ fecha, peso: parseFloat(peso) });
  } else {
    registros[indiceEdicion] = { fecha, peso: parseFloat(peso) };
    indiceEdicion = -1;
  }
  localStorage.setItem("registros", JSON.stringify(registros));
  actualizarTabla();
  actualizarGrafico();
  document.getElementById("fecha").value = "";
  document.getElementById("peso").value = "";
}

function actualizarTabla() {
  let tbody = document.querySelector("#tabla-pesos tbody");
  tbody.innerHTML = "";
  registros.forEach((r, i) => {
    tbody.innerHTML += `<tr>
      <td>${r.fecha}</td>
      <td>${r.peso} kg</td>
      <td><button onclick="editarRegistro(${i})">Editar</button></td>
    </tr>`;
  });
}

function editarRegistro(indice) {
  document.getElementById("fecha").value = registros[indice].fecha;
  document.getElementById("peso").value = registros[indice].peso;
  indiceEdicion = indice;
}

function actualizarGrafico() {
  let ctx = document.getElementById("graficoPeso").getContext("2d");
  let etiquetas = registros.map((r) => r.fecha);
  let datos = registros.map((r) => r.peso);
  if (chart) chart.destroy();
  chart = new Chart(ctx, {
    type: "line",
    data: {
      labels: etiquetas,
      datasets: [
        {
          label: "Peso (kg)",
          data: datos,
          borderColor: "#56ab2f",
          backgroundColor: "rgba(86,171,47,0.2)",
          fill: true,
          tension: 0.3,
        },
      ],
    },
    options: { responsive: true, plugins: { legend: { display: true } } },
  });
}

const products = [
  {
    id: "p1",
    name: "Proteína Vegana 500g",
    price: 28.0,
    desc: "Proteína vegetal, sin gluten.",
    img: "./imagenes final/protvegan.avif",
  },
  {
    id: "p2",
    name: "Barrita Low Carb",
    price: 3.0,
    desc: "Snack bajo en azúcares.",
    img: "./imagenes final/barrita.jpg",
  },
  {
    id: "p3",
    name: "Meal Replace Shake",
    price: 6.0,
    desc: "Sustituto de comida balanceado.",
    img: "./imagenes final/shake.avif",
  },
  {
    id: "p4",
    name: "Omega 3 60 caps",
    price: 18.0,
    desc: "Ácidos grasos esenciales.",
    img: "./imagenes final/omega3.webp",
  },
  {
    id: "p5",
    name: "Té Detox 30 unidades",
    price: 5.0,
    desc: "Infusión para acompañar dietas.",
    img: "./imagenes final/tedetox.jpg",
  },
  {
    id: "p6",
    name: "Snack Proteico Mix",
    price: 3.0,
    desc: "Mezcla de frutos secos y proteína.",
    img: "./imagenes final/snack.png",
  },
];

let cart = JSON.parse(localStorage.getItem("dietCart")) || {};
function $(sel) {
  return document.querySelector(sel);
}
function renderProducts() {
  const productsEl = $("#products");
  productsEl.innerHTML = products
    .map(
      (p) => `
    <article class="product-card" data-id="${p.id}">
      <img src="${p.img}" alt="${p.name}">
      <h4>${p.name}</h4>
      <p>${p.desc}</p>
      <div class="product-bottom">
        <div>$${p.price.toFixed(2)}</div>
        <div style="display:flex;gap:6px;align-items:center">
          <input class="qty-input" type="number" min="1" value="1">
          <button class="add-btn">Agregar</button>
        </div>
      </div>
    </article>`
    )
    .join("");
}

function saveCart() {
  localStorage.setItem("dietCart", JSON.stringify(cart));
}
function totalItems() {
  return Object.values(cart).reduce((s, q) => s + q, 0);
}
function actualizarCartCount() {
  $("#cart-count").textContent = totalItems();
}
function addToCart(id, qty = 1) {
  qty = Math.max(1, parseInt(qty) || 1);
  cart[id] = (cart[id] || 0) + qty;
  saveCart();
  actualizarCartCount();
}
function renderCart() {
  const cartItemsEl = $("#cart-items");
  const cartTotalEl = $("#cart-total");
  cartItemsEl.innerHTML = "";
  const ids = Object.keys(cart);
  if (ids.length === 0) {
    cartItemsEl.innerHTML =
      '<li style="padding:12px;color:#666">Carrito vacío.</li>';
    cartTotalEl.textContent = "0.00";
    return;
  }
  let total = 0;
  ids.forEach((id) => {
    const qty = cart[id];
    const p = products.find((prod) => prod.id === id);
    const subtotal = p.price * qty;
    total += subtotal;
    const li = document.createElement("li");
    li.className = "cart-item";
    li.dataset.id = id;
    li.innerHTML = `<img src="${p.img}" alt="${p.name}">
      <div class="meta">
        <h5>${p.name}</h5>
        <small>$${p.price.toFixed(2)} c/u — Subtotal $${subtotal.toFixed(
      2
    )}</small>
      </div>
      <div class="controls">
        <input class="qty-input cart-qty" type="number" min="1" value="${qty}" style="width:60px">
        <button class="remove-item">Eliminar</button>
      </div>`;
    cartItemsEl.appendChild(li);
  });
  cartTotalEl.textContent = total.toFixed(2);
}

document.addEventListener("DOMContentLoaded", () => {
  renderProducts();

  $("#products").addEventListener("click", (e) => {
    if (e.target.classList.contains("add-btn")) {
      const card = e.target.closest(".product-card");
      const id = card.dataset.id;
      const qty = card.querySelector(".qty-input").value || 1;
      addToCart(id, qty);
    }
  });

  $("#cart-btn").addEventListener("click", () => {
    $("#cart-modal").classList.remove("hidden");
    renderCart();
  });
  $("#close-cart").addEventListener("click", () => {
    $("#cart-modal").classList.add("hidden");
  });
  $("#clear-cart").addEventListener("click", () => {
    cart = {};
    saveCart();
    renderCart();
    actualizarCartCount();
  });
  $("#cart-items").addEventListener("click", (e) => {
    if (e.target.classList.contains("remove-item")) {
      const id = e.target.closest(".cart-item").dataset.id;
      delete cart[id];
      saveCart();
      renderCart();
      actualizarCartCount();
    }
  });
});
