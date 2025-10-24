async function addToCart(pid) {
  try {
    let cid = localStorage.getItem("cartId");
    if (!cid) {
      const res = await fetch("/api/carts", { method: "POST" });
      if (!res.ok) throw new Error("No se pudo crear carrito");
      const data = await res.json();
      cid = data._id || data._id || data.id || data._id;
      localStorage.setItem("cartId", cid);
    }

    const res2 = await fetch(`/api/carts/${cid}/product/${pid}`, { method: "POST" });
    if (!res2.ok) throw new Error("Error al agregar producto al carrito");

    showCheckoutButton(cid);
  } catch (err) {
    console.error(err);
  }
}

function showCheckoutButton(cid) {
  const container = document.getElementById("checkoutContainer");
  if (!container) return;
  container.innerHTML = `<a href="/carts/${cid}"><button class="btn-finalizar"> Finalizar compra</button></a>`;
}

document.addEventListener("click", (e) => {
  if (e.target.classList && e.target.classList.contains("add-to-cart-btn")) {
    const pid = e.target.dataset.id;
    addToCart(pid);
  }
});
