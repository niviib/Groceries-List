const express = require("express");
const fs = require("fs");
const app = express();
const port = 3000;

app.use(express.json());
app.use(express.static("public"));

const DATA_FILE = "data.json";

// Wczytaj dane z pliku (jeśli istnieje)
let items = [];
if (fs.existsSync(DATA_FILE)) {
  const raw = fs.readFileSync(DATA_FILE);
  try {
    items = JSON.parse(raw);
  } catch {
    items = [];
  }
}

// Zapisz dane do pliku
function saveItems() {
  fs.writeFileSync(DATA_FILE, JSON.stringify(items, null, 2));
}

// Pobierz wszystkie produkty
app.get("/items", (req, res) => {
  res.json(items);
});

// Dodaj nowy produkt lub usuń produkt
app.post("/items", (req, res) => {
  const data = req.body;

  if (Array.isArray(data)) {
    data.forEach(obj => {
      items.push({ name: obj.name, qty: obj.qty || 1 });
    });
  } else if (data.name) {
    items.push({ name: data.name, qty: data.qty || 1 });
  } else if (data.remove) {
    items = items.filter(item => item.name !== data.remove);
  }

  saveItems();
  res.json(items);
});

// Edytowanie produktu (nazwa lub ilość)
app.put("/items", (req, res) => {
  const { oldName, newName, qty } = req.body;

  items = items.map(item => {
    if (item.name === oldName) {
      return {
        name: newName || item.name,
        qty: qty !== undefined ? qty : item.qty
      };
    }
    return item;
  });

  saveItems();
  res.json(items);
});

app.listen(port, () =>
  console.log(`Server running at http://localhost:${port}`)
);
