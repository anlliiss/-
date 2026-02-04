const path = require("path");
const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const bcrypt = require("bcryptjs");

const { users, products, designs, seedProducts, nowIso } = require("./db");
const { sign, auth } = require("./auth");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json({ limit: "1mb" }));
app.use(morgan("dev"));


const publicDir = path.join(__dirname, "..", "public");
app.use(express.static(publicDir));

app.get("/", (req, res) => res.redirect("/index.html"));

//айпи
app.post("/api/auth/register", async (req, res) => {
  const { email, password, nickname } = req.body || {};
  if (!email || !password || !nickname) return res.status(400).json({ error: "email, password, nickname required" });

  const normalizedEmail = String(email).trim().toLowerCase();
  if (!normalizedEmail.includes("@")) return res.status(400).json({ error: "Invalid email" });
  if (String(password).length < 4) return res.status(400).json({ error: "Password too short" });

  try {
    const hash = await bcrypt.hash(String(password), 10);
    const user = await users.insert({
      email: normalizedEmail,
      nickname: String(nickname).trim().slice(0, 40),
      passwordHash: hash,
      createdAt: nowIso(),
    });
    const token = sign({ id: user._id, email: user.email, nickname: user.nickname });
    res.json({ token });
  } catch (e) {
    if (String(e).includes("unique")) return res.status(409).json({ error: "eady registered" });
    console.error(e);
    res.status(500).json({ error: "Server error" });
  }
});

app.post("/api/auth/login", async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) return res.status(400).json({ error: "email, password required" });

  const normalizedEmail = String(email).trim().toLowerCase();
  const user = await users.findOne({ email: normalizedEmail });
  if (!user) return res.status(401).json({ error: "Wrong email or password" });

  const ok = await bcrypt.compare(String(password), user.passwordHash || "");
  if (!ok) return res.status(401).json({ error: "Wrong email or password" });

  const token = sign({ id: user._id, email: user.email, nickname: user.nickname });
  res.json({ token });
});

app.get("/api/me", auth, async (req, res) => {
  res.json({ id: req.user.id, email: req.user.email, nickname: req.user.nickname });
});

app.get("/api/products", async (req, res) => {
  await seedProducts();
  const list = await products.find({}).sort({ id: 1 });
  res.json(list.map(p => ({
    id: p.id,
    modelKey: p.modelKey,
    name: p.name,
    priceCents: p.priceCents,
    imageUrl: p.imageUrl,
  })));
});

app.post("/api/designs", auth, async (req, res) => {
  const { productId, title, modelKey, color, sticker } = req.body || {};
  if (!productId || !title || !modelKey || !color || !sticker) {
    return res.status(400).json({ error: "productId, title, modelKey, color, sticker required" });
  }

  await seedProducts();
  const product = await products.findOne({ id: Number(productId) });
  if (!product) return res.status(404).json({ error: "Product not found" });

  const doc = await designs.insert({
    userId: req.user.id,
    productId: product.id,
    title: String(title).slice(0, 120),
    modelKey: String(modelKey),
    color: String(color),
    sticker: String(sticker),
    createdAt: nowIso(),
  });

  res.json({ ok: true, id: doc._id });
});

app.get("/api/designs", auth, async (req, res) => {
  await seedProducts();
  const list = await designs.find({ userId: req.user.id }).sort({ createdAt: -1 });

  
  const prods = await products.find({});
  const byId = new Map(prods.map(p => [p.id, p]));
  const out = list.map(d => {
    const p = byId.get(d.productId);
    return {
      id: d._id,
      title: d.title,
      color: d.color,
      sticker: d.sticker,
      createdAt: d.createdAt,
      productId: d.productId,
      productName: p ? p.name : "Product",
      productImageUrl: p ? p.imageUrl : "",
    };
  });

  res.json(out);
});


app.use("/api", (req, res) => res.status(404).json({ error: "Not found" }));

app.listen(PORT, () => {
  console.log(`Type Skate running on http://localhost:${PORT}`);
});
