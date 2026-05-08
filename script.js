const STORAGE_KEY = "lixingyue-wishes";
const defaults = [
  { id: makeId(), text: "看一次很亮很亮的满月", done: false },
  { id: makeId(), text: "收集一瓶夏夜的星光", done: true },
  { id: makeId(), text: "给未来的自己写一封温柔的信", done: false }
];

const form = document.querySelector("#wishForm");
const input = document.querySelector("#wishInput");
const list = document.querySelector("#wishList");
const template = document.querySelector("#wishTemplate");
const count = document.querySelector("#wishCount");
const clearDone = document.querySelector("#clearDone");
const filters = Array.from(document.querySelectorAll(".filter"));

let wishes = loadWishes();
let currentFilter = "all";

function makeId() {
  if (window.crypto && typeof window.crypto.randomUUID === "function") {
    return window.crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function loadWishes() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) return defaults;

  try {
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed : defaults;
  } catch (error) {
    return defaults;
  }
}

function saveWishes() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(wishes));
}

function visibleWishes() {
  if (currentFilter === "active") return wishes.filter((wish) => !wish.done);
  if (currentFilter === "done") return wishes.filter((wish) => wish.done);
  return wishes;
}

function render() {
  list.innerHTML = "";
  const shown = visibleWishes();

  if (shown.length === 0) {
    const empty = document.createElement("li");
    empty.className = "empty";
    empty.textContent = currentFilter === "done" ? "还没有实现的星光记录。" : "今晚先写下第一个愿望吧。";
    list.appendChild(empty);
  } else {
    shown.forEach((wish) => {
      const node = template.content.firstElementChild.cloneNode(true);
      node.classList.toggle("done", wish.done);
      node.querySelector(".wish-text").textContent = wish.text;
      node.querySelector(".toggle").addEventListener("click", () => toggleWish(wish.id));
      node.querySelector(".delete").addEventListener("click", () => deleteWish(wish.id));
      list.appendChild(node);
    });
  }

  const activeCount = wishes.filter((wish) => !wish.done).length;
  count.textContent = `${wishes.length} 个愿望，${activeCount} 个还在闪光`;
  clearDone.disabled = !wishes.some((wish) => wish.done);
}

function addWish(text) {
  wishes = [{ id: makeId(), text, done: false }].concat(wishes);
  saveWishes();
  render();
}

function toggleWish(id) {
  wishes = wishes.map((wish) => wish.id === id ? Object.assign({}, wish, { done: !wish.done }) : wish);
  saveWishes();
  render();
}

function deleteWish(id) {
  wishes = wishes.filter((wish) => wish.id !== id);
  saveWishes();
  render();
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = input.value.trim();
  if (!text) return;
  addWish(text);
  input.value = "";
  input.focus();
});

filters.forEach((button) => {
  button.addEventListener("click", () => {
    currentFilter = button.dataset.filter;
    filters.forEach((item) => item.classList.toggle("active", item === button));
    render();
  });
});

clearDone.addEventListener("click", () => {
  wishes = wishes.filter((wish) => !wish.done);
  saveWishes();
  render();
});

render();
