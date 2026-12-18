// Shared page chrome: mock banner, Naidapa rail, navbar. Usage: <body data-screen="02" data-crumbs="Selling|Quotation|SAL-QTN-2026-00042">
(function () {
  const SCREENS = [
    ["00", "index.html", "Overview"],
    ["01", "01-quotation-new.html", "New quotation"],
    ["02", "02-pick-specs.html", "Pick the machine step by step"],
    ["03", "03-quotation-ready.html", "Quotation ready"],
    ["04", "04-technical-offer-print.html", "Technical offer (print)"],
    ["05", "05-price-list-import.html", "Price list (Excel import)"],
  ];
  // Team-only screens: kept for the stories, left out of the BRN walkthrough.
  const EXTRA = { x1: "Standard packages (optional, E6)", x2: "Delivery: serial & warranty (E5)", x3: "Setup: Sullair AS product (E2)" };
  window.BRN_SCREENS = SCREENS;

  const MENU = [["⌂", "Home"], ["✎", "Quotation", "quotation"], ["₹", "Equipment Price List", "pricelist"]];

  function render() {
    const body = document.body;
    const id = body.dataset.screen || "00";
    const active = body.dataset.menu || "quotation";
    const crumbs = (body.dataset.crumbs || "Selling|Quotation").split("|");
    const i = SCREENS.findIndex((s) => s[0] === id);
    const prev = SCREENS[i - 1], next = SCREENS[i + 1];
    const cur = SCREENS[i] || [id, "", EXTRA[id] || ""];

    const bar = `<div class="mock-bar no-print"><span class="mock-tag">MOCK</span>
      <span>${id === "00" ? "<b>Overview</b>" : i >= 0 ? `Step <b>${cur[0]}</b> of ${SCREENS.length - 1}` : "<b>Team reference</b>, not part of the BRN walkthrough"}${id === "00" ? "" : ` · <b>${cur[2]}</b>`} · sample data and SAMPLE prices, not BRN's live system</span>
      <span class="mock-nav">${prev ? `<a href="${prev[1]}">← ${prev[2]}</a>` : ""}<a href="index.html">All screens</a>${next ? `<a href="${next[1]}">${next[2]} →</a>` : ""}</span></div>`;

    const menu = MENU.map(([ico, label, key]) => `<li><a href="#" class="${key && key === active ? "active" : ""}"><span class="ico">${ico}</span>${label}</a></li>`).join("");
    const rail = `<aside class="rail no-print"><div class="brand"><div class="logo">BRN</div><div class="name">Blue Ray National<small>LLC · Oman</small></div></div><ul>${menu}</ul></aside>`;
    const nav = `<header class="navbar no-print"><span class="toggle">☰</span><nav class="crumbs">${crumbs
      .map((c, k) => (k ? `<span class="sep">/</span>` : "") + `<a href="#">${c}</a>`).join("")}</nav>
      <div class="search">Search or type a command (Ctrl + G)</div><span class="bell">🔔</span><div class="avatar">R</div></header>`;

    const content = body.querySelector(".content");
    const app = document.createElement("div");
    app.className = "app";
    app.innerHTML = rail + `<div class="main">${nav}</div>`;
    body.insertAdjacentHTML("afterbegin", bar);
    body.insertBefore(app, body.children[1]);
    if (content) app.querySelector(".main").appendChild(content);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", render); else render();
})();
