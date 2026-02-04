const path = require("path");
const fs = require("fs");
const Datastore = require("nedb-promises");

const dataDir = path.join(__dirname, "data");
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });

const users = Datastore.create({ filename: path.join(dataDir, "users.db"), autoload: true });
const products = Datastore.create({ filename: path.join(dataDir, "products.db"), autoload: true });
const designs = Datastore.create({ filename: path.join(dataDir, "designs.db"), autoload: true });


users.ensureIndex({ fieldName: "email", unique: true }).catch(() => {});
products.ensureIndex({ fieldName: "id", unique: true }).catch(() => {});
designs.ensureIndex({ fieldName: "id", unique: true }).catch(() => {});

function nowIso() { return new Date().toISOString(); }

async function seedProducts() {
  const count = await products.count({});
  if (count > 0) return;

  const seed = [
    {
      id: 1,
      modelKey: "skate1",
      name: "Type Street Classic",
      priceCents: 6999,
      // локальные картинки (замени public/img/1.jpg на свою)
      imageUrl: "file:///C:/Users/user/OneDrive/фак/public/img/5359787708882031545.jpg",
    },
    {
      id: 2,
      modelKey: "skate2",
      name: "Red Flame Pro",
      priceCents: 7999,
      // локальные картинки (замени public/img/2.jpg на свою)
      imageUrl: "/img/2.jpg",
    },
    {
      id: 3,
      modelKey: "skate3",
      name: "Minimal White",
      priceCents: 6499,
      imageUrl: "https://images.unsplash.com/photo-1520975958225-6d21b3c0017b?auto=format&fit=crop&w=1200&q=50",
    },
    {
      id: 4,
      modelKey: "skate1",
      name: "Urban Blue",
      priceCents: 7299,
      imageUrl: "https://images.unsplash.com/photo-1520975958225-6d21b3c0017b?auto=format&fit=crop&w=1200&q=45",
    },
    {
      id: 5,
      modelKey: "skate2",
      name: "Green Park Edition",
      priceCents: 7599,
      imageUrl: "https://images.unsplash.com/photo-1520975958225-6d21b3c0017b?auto=format&fit=crop&w=1200&q=40",
    },
    {
      id: 6,
      modelKey: "skate3",
      name: "Yellow Pop",
      priceCents: 6899,
      imageUrl: "https://images.unsplash.com/photo-1520975958225-6d21b3c0017b?auto=format&fit=crop&w=1200&q=35",
    },
  ].map(p => ({ ...p, createdAt: nowIso() }));

  await products.insert(seed);
}

module.exports = { users, products, designs, seedProducts, nowIso };
