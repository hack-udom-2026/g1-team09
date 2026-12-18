const list = document.getElementById("list");
const input = document.getElementById("titleInput");
const addButton = document.getElementById("addButton");

async function loadItems() {
  const res = await fetch("/api/items");
  const items = await res.json();
  list.innerHTML = "";
  for (const item of items) {
    const li = document.createElement("li");
    li.textContent = item.title;

    const editButton = document.createElement("button");
    editButton.textContent = "แก้ไข";
    editButton.addEventListener("click", async () => {
      const title = prompt("ชื่อการบ้านใหม่", item.title);
      if (title === null) return;
      await fetch(`/api/items/${item.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: title.trim() }),
      });
      loadItems();
    });

    const deleteButton = document.createElement("button");
    deleteButton.textContent = "ลบ";
    deleteButton.addEventListener("click", async () => {
      await fetch(`/api/items/${item.id}`, { method: "DELETE" });
      loadItems();
    });

    li.append(editButton, deleteButton);
    list.appendChild(li);
  }
}

addButton.addEventListener("click", async () => {
  const title = input.value.trim();
  if (!title) return;
  await fetch("/api/items", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title }),
  });
  input.value = "";
  loadItems();
});

loadItems();
