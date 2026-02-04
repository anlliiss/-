function formatPriceCents(cents) {
  const eur = (cents / 100).toFixed(2);
  return eur.replace(".", ",") + " €";
}

function pill(text) {
  return `<span class="badge">${text}</span>`;
}

async function loadCatalog() {
  const grid = document.getElementById("catalogGrid");
  if (!grid) return;

  const products = await API.request("/api/products", { auth: false });

  grid.innerHTML = products.map(p => `
    <article class="card gallery-item">
      <img src="${p.imageUrl}" alt="${p.name}">
      <h3>${p.name}</h3>
      <p>${pill(formatPriceCents(p.priceCents))} ${pill(p.modelKey.toUpperCase())}</p>
      <div style="margin-top:10px; display:flex; gap:10px; flex-wrap:wrap;">
        <a class="btn btn-secondary" href="/constructor.html?product=${encodeURIComponent(p.id)}">Конструктор</a>
      </div>
    </article>
  `).join("");
}

async function loadDesignsIfLoggedIn() {
  try {
    await API.me();
  } catch {
    return;
  }

  const section = document.getElementById("designsSection");
  const grid = document.getElementById("designsGrid");
  if (!section || !grid) return;

  const designs = await API.request("/api/designs");
  section.style.display = "";

  if (!designs.length) {
    grid.innerHTML = `<div class="card">Пока нет сохранённых дизайнов. Создай дизайн в конструкторе и сохрани его.</div>`;
    return;
  }

  grid.innerHTML = designs.map(d => `
    <article class="card gallery-item">
      <img src="${d.productImageUrl}" alt="${d.title}">
      <h3>${d.title}</h3>
      <p>${pill(d.productName)} ${pill(d.color)} ${pill(d.sticker)}</p>
      <p style="color:#bbb; font-size:12px;">${new Date(d.createdAt).toLocaleString()}</p>
    </article>
  `).join("");
}

document.addEventListener("DOMContentLoaded", () => {
  loadCatalog().catch(console.error);
  loadDesignsIfLoggedIn().catch(console.error);
});
