"use strict";

const one = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const menu = one("#menu");
const nav = one("#nav");
const service = one("#service");
const area = one("#area");
const notes = one("#notes");
const message = one("#message");
const statusText = one("#status");
const whatsapp = one("#contact-chat").href;
for (const link of [one("#quick-chat"), one("#draft-chat")]) {
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.href = whatsapp;
}
let language = "en";

const titles = {
  en: document.title,
  id: "Pembuatan Kolam Renang & Pengolahan Air di Bali | Cikal Karya"
};
const descriptions = {
  en: one('meta[name="description"]').content,
  id: "Cikal Karya melayani pembuatan dan perawatan kolam renang, pengolahan air, serta instalasi filter air untuk rumah dan vila di Bali."
};
const hints = {
  build: ["Approximate pool size and available space", "Perkiraan ukuran kolam dan luas lahan"],
  care: ["Pool size, current condition and cleaning schedule", "Ukuran, kondisi kolam, dan jadwal pembersihan"],
  treat: ["Water source and the changes you’ve noticed", "Sumber air dan keluhan Anda"],
  filter: ["Water source and the areas you want to cover", "Sumber air dan titik pemasangan filter"],
  other: ["Describe what you’d like to improve", "Ceritakan kondisi yang ingin Anda perbaiki"]
};
const translations = [
  ["[data-id]", "textContent", "id"],
  ["[data-label-id]", "aria-label", "labelId"],
  ["[data-alt-id]", "alt", "altId"],
  ["[data-placeholder-id]", "placeholder", "placeholderId"]
].flatMap(([selector, prop, key]) => all(selector).map(element => ({
  element, prop, en: prop === "textContent" ? element.textContent : element.getAttribute(prop),
  id: element.dataset[key]
})));

function setLanguage(next) {
  language = next === "id" ? "id" : "en";
  document.documentElement.lang = language;
  document.title = titles[language];
  one('meta[name="description"]').content = descriptions[language];
  for (const item of translations) {
    if (item.prop === "textContent") item.element.textContent = item[language];
    else item.element.setAttribute(item.prop, item[language]);
  }
  all("[data-lang]").forEach(button => {
    button.setAttribute("aria-pressed", String(button.dataset.lang === language));
  });
  updateDraft();
}

all("[data-lang]").forEach(button => button.addEventListener("click", () => {
  setLanguage(button.dataset.lang);
  const url = new URL(location.href);
  if (language === "id") url.searchParams.set("lang", "id");
  else url.searchParams.delete("lang");
  // Some browsers prohibit changing the query in a local file preview.
  if (url.protocol === "https:" || url.protocol === "http:") history.replaceState(null, "", url);
}));

function setMenu(open) {
  nav.classList.toggle("is-open", open);
  menu.setAttribute("aria-expanded", String(open));
}
menu.addEventListener("click", () => {
  const open = !nav.classList.contains("is-open");
  setMenu(open);
  if (open) nav.querySelector("a").focus({preventScroll: true});
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && nav.classList.contains("is-open")) {
    setMenu(false);
    menu.focus();
  }
});
document.addEventListener("click", event => {
  if (!menu.contains(event.target)) setMenu(false);
});
document.addEventListener("focusin", event => {
  if (!event.target.closest("header")) setMenu(false);
});
matchMedia("(min-width: 901px)").addEventListener("change", () => setMenu(false));

const masthead = one("#masthead");
function updateHeader() {
  masthead.classList.toggle("scrolled", window.scrollY > 24);
}
updateHeader();
window.addEventListener("scroll", updateHeader, {passive: true});
window.addEventListener("pageshow", updateHeader);

// A visitor can change the reference photo with the arrows or swipe.
const slides = all("#photos img");
let current = 0;
function moveSlide(step) {
  current = (current + step + slides.length) % slides.length;
  slides.forEach((slide, i) => {
    slide.classList.toggle("current", i === current);
    slide.setAttribute("aria-hidden", String(i !== current));
  });
  one("#counter").textContent = String(current + 1).padStart(2, "0");
  one(".track").style.setProperty("--progress", (100 * (current + 1) / slides.length) + "%");
  one("#photo-description").textContent = slides[current].alt;
}
one("#prev").addEventListener("click", () => moveSlide(-1));
one("#next").addEventListener("click", () => moveSlide(1));
one(".slideshow").addEventListener("keydown", event => {
  if (event.key === "ArrowLeft") moveSlide(-1);
  if (event.key === "ArrowRight") moveSlide(1);
});
let startTouch;
one(".hero").addEventListener("touchstart", event => {
  startTouch = event.touches.length === 1 ? event.touches[0] : null;
}, {passive: true});
one(".hero").addEventListener("touchend", event => {
  if (!startTouch) return;
  const dx = event.changedTouches[0].clientX - startTouch.clientX;
  const dy = event.changedTouches[0].clientY - startTouch.clientY;
  if (Math.abs(dx) > Math.max(55, Math.abs(dy) * 1.5)) moveSlide(dx < 0 ? 1 : -1);
  startTouch = null;
}, {passive: true});

all("[data-service]").forEach(link => {
  link.addEventListener("click", () => {
    service.value = link.dataset.service;
    updateDraft();
  });
});

// Only a visitor opening the WhatsApp link hands the draft to WhatsApp.
function updateDraft() {
  const id = language === "id";
  const location = area.value.trim();
  const option = service.selectedOptions[0].textContent.toLowerCase();
  const unknown = service.value === "other";
  const subject = id
    ? (unknown ? "Saya mau berkonsultasi soal kolam atau sistem air" : "Saya ingin bertanya tentang " + option)
    : (unknown ? "I’d like some advice about a pool or water system" : "I’m interested in " + option);
  const place = location ? (id ? " di " : " in ") + location : "";
  notes.placeholder = hints[service.value][id ? 1 : 0];
  message.textContent = [
    id ? "Halo Cikal Karya," : "Hi Cikal Karya,",
    subject + place + ".",
    notes.value.trim(),
    id ? "Apa langkah selanjutnya? Terima kasih." : "What would be the next step? Thank you."
  ].filter(Boolean).join("\n\n");
  one("#draft-chat").href = whatsapp + "?text=" + encodeURIComponent(message.textContent);
  statusText.textContent = "";
}
one("#brief").addEventListener("input", updateDraft);
one("#brief").addEventListener("submit", event => event.preventDefault());
one("#copy-button").addEventListener("click", async () => {
  let copied = false;
  try {
    await navigator.clipboard.writeText(message.textContent);
    copied = true;
  } catch {
    const range = document.createRange();
    range.selectNodeContents(message);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    try { copied = document.execCommand("copy"); } catch { /* Leave text selected for manual copy. */ }
    if (copied) selection.removeAllRanges();
  }
  statusText.textContent = copied
    ? (language === "id" ? "Pesan disalin." : "Message copied.")
    : (language === "id" ? "Pilih Salin pada teks yang disorot." : "Choose Copy on the highlighted text.");
});
one("#save-button").addEventListener("click", () => {
  const url = URL.createObjectURL(new Blob([message.textContent], {type: "text/plain;charset=utf-8"}));
  const link = document.createElement("a");
  link.href = url;
  link.download = "cikal-karya-" + language + ".txt";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
});

setLanguage(new URLSearchParams(location.search).get("lang"));
window.addEventListener("pageshow", updateDraft);
