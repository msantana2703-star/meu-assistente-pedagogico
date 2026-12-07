const navItems = [...document.querySelectorAll(".nav-item")];
const pages = [...document.querySelectorAll(".page")];
const crumb = document.getElementById("crumb");
const sidebar = document.getElementById("sidebar");
const scrim = document.getElementById("scrim");

function showPage(name) {
  pages.forEach(page => page.classList.toggle("active", page.id === `page-${name}`));
  navItems.forEach(item => item.classList.toggle("active", item.dataset.page === name));
  const selected = navItems.find(item => item.dataset.page === name);
  crumb.textContent = selected ? selected.textContent.trim() : "Início";
  sidebar.classList.remove("open");
  scrim.classList.remove("show");
  window.scrollTo({top: 0, behavior: "smooth"});
}
navItems.forEach(item => item.addEventListener("click", () => showPage(item.dataset.page)));
document.querySelectorAll("[data-go]").forEach(item => item.addEventListener("click", () => showPage(item.dataset.go)));
document.getElementById("menuToggle").addEventListener("click", () => {
  sidebar.classList.add("open"); scrim.classList.add("show");
});
scrim.addEventListener("click", () => { sidebar.classList.remove("open"); scrim.classList.remove("show"); });
const now = new Date();
document.getElementById("today").textContent = new Intl.DateTimeFormat("pt-BR", {weekday:"short", day:"2-digit", month:"short"}).format(now);
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  window.addEventListener("load", () => navigator.serviceWorker.register("./sw.js").catch(() => {}));
}
