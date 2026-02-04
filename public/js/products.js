function formatPriceCents(cents) {
  const eur = (cents / 100).toFixed(2);
  return eur.replace(".", ",") + " €";
}

async function renderProducts(targetId, limit = 6) {
  const grid = document.getElementById(targetId);
  if (!grid) return;
  grid.innerHTML = "";

  const items = await API.request("/api/products", { auth: false });
  const shown = items.slice(0, limit);

  grid.innerHTML = shown.map(p => `
    <article class="card product-card">
      <img src="${p.imageUrl}" alt="${p.name}">
      <h3>${p.name}</h3>
      <div class="meta">
        <span class="price">${formatPriceCents(p.priceCents)}</span>
        <a class="btn btn-secondary" href="/constructor.html?product=${encodeURIComponent(p.id)}">Настроить</a>
      </div>
    </article>
  `).join("");
}

document.addEventListener("DOMContentLoaded", () => {
  renderProducts("productsGrid", 6).catch(err => console.error(err));
});

