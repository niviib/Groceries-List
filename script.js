const input = document.getElementById("itemInput");
const button = document.getElementById("addBtn");
const list = document.getElementById("list");

// Wczytaj produkty z serwera i wyświetl
async function loadItems() {
  const res = await fetch("/items");
  const items = await res.json();

  list.innerHTML = "";

  items.forEach(item => {
    const li = document.createElement("li");

    // Nazwa produktu
    const nameSpan = document.createElement("span");
    nameSpan.classList.add("text");
    nameSpan.textContent = item.name;

    // Ilość produktu
    const qtySpan = document.createElement("span");
    qtySpan.classList.add("qty");
    qtySpan.textContent = item.qty || 1;

    // ❌ usuń
    const removeBtn = document.createElement("button");
    removeBtn.textContent = "❌";
    removeBtn.addEventListener("click", async () => {
      await fetch("/items", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ remove: item.name })
      });
      loadItems();
    });

    // ✏️ edytuj
    const editBtn = document.createElement("button");
    editBtn.textContent = "✏️";
    editBtn.addEventListener("click", () => {
      const inputEdit = document.createElement("input");
      inputEdit.type = "text";
      inputEdit.value = item.name;

      li.replaceChild(inputEdit, nameSpan);
      inputEdit.focus();

      // Enter przy edycji
      inputEdit.addEventListener("keydown", async (e) => {
        if (e.key === "Enter") {
          const newName = inputEdit.value.trim();
          if (!newName) return;

          await fetch("/items", {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ oldName: item.name, newName })
          });

          loadItems();
        }
      });

      inputEdit.addEventListener("blur", () => {
        li.replaceChild(nameSpan, inputEdit);
      });
    });

    // ➖ zmniejsz ilość
    const minusBtn = document.createElement("button");
    minusBtn.textContent = "-";
    minusBtn.addEventListener("click", async () => {
      await fetch("/items", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ oldName: item.name, qty: (item.qty || 1) - 1 })
      });
      loadItems();
    });

    // ➕ zwiększ ilość
    const plusBtn = document.createElement("button");
    plusBtn.textContent = "+";
    plusBtn.addEventListener("click", async () => {
      await fetch("/items", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ oldName: item.name, qty: (item.qty || 1) + 1 })
      });
      loadItems();
    });

    // Składanie elementów w li
    li.appendChild(nameSpan);
    li.appendChild(minusBtn);
    li.appendChild(qtySpan);
    li.appendChild(plusBtn);
    li.appendChild(editBtn);
    li.appendChild(removeBtn);

    list.appendChild(li);
  });
}

// Dodaj nowy produkt
async function addItem() {
  const itemText = input.value.trim();
  if (!itemText) return alert("Wpisz coś!");

  await fetch("/items", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: itemText, qty: 1 })
  });

  input.value = "";
  loadItems();
}

// Dodawanie wielu produktów
window.addMultipleItems = async function(itemsArray) {
  const data = itemsArray.map(name => ({ name, qty: 1 }));
  await fetch("/items", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data)
  });
  loadItems();
}

// Event listener przycisku
button.addEventListener("click", addItem);

// Enter do dodawania
input.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    addItem();
  }
});

// Wczytaj produkty przy starcie
loadItems();
