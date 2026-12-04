/* ===== Boortje 11 | script.js =====
   Hier pas je de agenda en de fotoalbums aan. De rest hoeft niet te veranderen. */

/* ---------- 1. AGENDA ----------
   AANPASSEN: voeg items toe of verwijder ze. Volgorde maakt niet uit, de site sorteert zelf.
   date = JJJJ-MM-DD (verplicht), time, place en text zijn vrij in te vullen. */
const EVENTS = [
  { date: "2026-11-11", time: "11:11", title: "Elfde van de elfde", place: "Plaats volgt (placeholder)", text: "Het carnavalsseizoen gaat van start. Placeholder-tekst." },
  { date: "2027-01-16", time: "20:00", title: "Kick-off carnaval", place: "Plaats volgt (placeholder)", text: "Samen de laatste voorbereidingen vieren. Placeholder-tekst." },
  { date: "2027-02-06", time: "13:11", title: "Grote optocht Apestad", place: "Centrum IJsselstein (placeholder)", text: "Boortje 11 loopt mee in de optocht. Placeholder-tekst." },
  { date: "2027-02-07", time: "14:00", title: "Carnavalszondag", place: "Plaats volgt (placeholder)", text: "Gezellige middag met muziek. Placeholder-tekst." },
  { date: "2027-02-09", time: "20:11", title: "Afsluiting carnaval", place: "Plaats volgt (placeholder)", text: "We sluiten het seizoen af. Placeholder-tekst." }
];

/* ---------- 2. FOTOALBUMS ----------
   AANPASSEN: per jaar een album. Zet je foto's in de map images/ en vul de paden in bij "photos".
   thumb = miniatuur (mag ook de eerste foto zijn). theme mag leeg blijven ("").
   De placeholder-links hieronder vervang je door echte bestanden, bijv. "images/2026/foto1.jpg". */
const ph = (n, label) => `https://placehold.co/1200x800/${n % 2 ? "FFD700/111111" : "111111/FFD700"}?text=${encodeURIComponent(label)}`;
const makeAlbum = (year, theme, count) => ({
  year, theme,
  thumb: ph(year, `Boortje 11 ${year}`),
  photos: Array.from({ length: count }, (_, i) => ({
    src: ph(year + i, `${year} foto ${i + 1}`),
    alt: `Foto ${i + 1} van de optocht in ${year} (placeholder)`
  }))
});
const ALBUMS = [
  makeAlbum(2026, "Thema volgt", 6),
  makeAlbum(2025, "Thema volgt", 5),
  makeAlbum(2024, "", 4),
  makeAlbum(2023, "", 4),
  makeAlbum(2022, "", 3)
];

/* ---------- Hulpfuncties ---------- */
const $ = (s, el = document) => el.querySelector(s);
const MONTHS = ["jan", "feb", "mrt", "apr", "mei", "jun", "jul", "aug", "sep", "okt", "nov", "dec"];
const todayStr = () => new Date().toISOString().slice(0, 10);
const parse = d => { const [y, m, day] = d.split("-").map(Number); return { y, m: m - 1, day }; };
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

/* ---------- Menu (hamburger) ---------- */
const menuBtn = $("#menuBtn"), nav = $("#nav");
function setMenu(open) {
  nav.classList.toggle("open", open);
  menuBtn.setAttribute("aria-expanded", open);
  menuBtn.setAttribute("aria-label", open ? "Menu sluiten" : "Menu openen");
}
menuBtn.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
nav.addEventListener("click", e => { if (e.target.closest("a")) setMenu(false); });
document.addEventListener("keydown", e => { if (e.key === "Escape") setMenu(false); });

/* ---------- Agenda ---------- */
const sorted = [...EVENTS].sort((a, b) => a.date.localeCompare(b.date));
const today = todayStr();
const nextDate = (sorted.find(e => e.date >= today) || {}).date;

function eventHTML(e) {
  const d = parse(e.date), past = e.date < today, next = e.date === nextDate;
  const label = past ? '<span class="badge past">Geweest</span>' : next ? '<span class="badge">Eerstvolgende</span>' : '<span class="badge">Aankomend</span>';
  return `<li class="event${past ? " is-past" : ""}${next ? " is-next" : ""}">
    <time class="date" datetime="${e.date}"><b>${d.day}</b><small>${MONTHS[d.m]} ${d.y}</small></time>
    <div><h3>${esc(e.title)}</h3>
      <p class="meta">${esc(e.time)} uur, ${esc(e.place)}</p>
      <p>${esc(e.text)}</p></div>
    ${label}</li>`;
}
function renderEvents(filter) {
  const list = sorted.filter(e => filter === "all" || (filter === "past" ? e.date < today : e.date >= today));
  $("#events").innerHTML = list.length ? list.map(eventHTML).join("") : '<li class="empty">Geen evenementen gevonden. Kijk bij "Alles" voor het hele overzicht.</li>';
}
document.querySelectorAll(".chip").forEach(btn => btn.addEventListener("click", () => {
  document.querySelectorAll(".chip").forEach(b => { b.classList.remove("is-on"); b.setAttribute("aria-pressed", "false"); });
  btn.classList.add("is-on"); btn.setAttribute("aria-pressed", "true");
  renderEvents(btn.dataset.filter);
}));
renderEvents("upcoming");

/* Komende activiteiten op de homepage (maximaal 3) */
const soon = sorted.filter(e => e.date >= today).slice(0, 3);
$("#soonList").innerHTML = soon.length
  ? soon.map(e => { const d = parse(e.date); return `<li><strong>${esc(e.title)}</strong>${d.day} ${MONTHS[d.m]} ${d.y}, ${esc(e.time)} uur<br>${esc(e.place)}</li>`; }).join("")
  : "<li>Nieuwe data volgen binnenkort. Volg ons op social media.</li>";

/* ---------- Fotoalbums ---------- */
$("#albums").innerHTML = ALBUMS.map((a, i) => `<li>
  <button class="album" data-album="${i}" aria-label="Open album ${a.year}${a.theme ? ", " + esc(a.theme) : ""}, ${a.photos.length} foto's">
    <img src="${a.thumb}" alt="" loading="lazy" width="400" height="300">
    <span>${a.year}${a.theme ? `<em>${esc(a.theme)}</em>` : ""}<em>${a.photos.length} foto's</em></span>
  </button></li>`).join("");

/* ---------- Lightbox ---------- */
const lb = $("#lightbox"), lbImg = $("#lbImg"), lbCap = $("#lbCap");
let cur = 0, idx = 0, opener = null;

function show() {
  const a = ALBUMS[cur], p = a.photos[idx];
  lbImg.src = p.src; lbImg.alt = p.alt;
  lbCap.textContent = `${a.year}${a.theme ? ", " + a.theme : ""} (${idx + 1} van ${a.photos.length})`;
}
function openLB(albumIndex, trigger) {
  cur = albumIndex; idx = 0; opener = trigger;
  show(); lb.hidden = false; document.body.style.overflow = "hidden";
  $("#lbClose").focus();
}
function closeLB() {
  lb.hidden = true; document.body.style.overflow = "";
  if (opener) opener.focus();
}
const step = d => { const n = ALBUMS[cur].photos.length; idx = (idx + d + n) % n; show(); };

$("#albums").addEventListener("click", e => {
  const b = e.target.closest(".album");
  if (b) openLB(Number(b.dataset.album), b);
});
$("#lbClose").addEventListener("click", closeLB);
$("#lbPrev").addEventListener("click", () => step(-1));
$("#lbNext").addEventListener("click", () => step(1));
lb.addEventListener("click", e => { if (e.target === lb) closeLB(); });
document.addEventListener("keydown", e => {
  if (lb.hidden) return;
  if (e.key === "Escape") closeLB();
  if (e.key === "ArrowLeft") step(-1);
  if (e.key === "ArrowRight") step(1);
  if (e.key === "Tab") { /* focus binnen de lightbox houden */
    const f = [...lb.querySelectorAll("button")];
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }
});
/* Swipe op mobiel */
let x0 = null;
lb.addEventListener("touchstart", e => { x0 = e.touches[0].clientX; }, { passive: true });
lb.addEventListener("touchend", e => {
  if (x0 === null) return;
  const dx = e.changedTouches[0].clientX - x0;
  if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
  x0 = null;
});

/* ---------- Contactformulier ----------
   AANPASSEN: opent nu het mailprogramma. Pas het adres hieronder aan, of gebruik Formspree/Netlify Forms. */
$("#contactForm").addEventListener("submit", e => {
  e.preventDefault();
  const f = e.target;
  const body = `${f.bericht.value}\n\nGroet,\n${f.naam.value}`;
  location.href = `mailto:info@boortje11.nl?subject=${encodeURIComponent("Bericht via boortje11.nl")}&body=${encodeURIComponent(body)}`;
});

/* Jaartal in de footer */
$("#year").textContent = new Date().getFullYear();
