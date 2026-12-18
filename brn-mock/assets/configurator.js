// "Configure Product" dialog for the BRN mock; wording and flow follow panel_configurator's configurator.js.
(function () {
  const KEY = "brn_mock_lines";
  const B = () => window.BRN;
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const num = (v) => B().omr(v).replace("OMR ", "");
  const SUMMARY_LABELS = ["Motor power", "Free air delivery", "Capacity", "Working pressure", "Weight", "Discharge connection", "Connection"];

  const CSS = `
.pc-dialog .modal { max-width: 880px; flex: 1 1 auto; }
.pc-dialog .modal-header .badge { font-weight: 500; }
.pc-dialog .modal-footer { position: sticky; bottom: 0; z-index: 2; box-shadow: 0 -8px 14px -10px rgba(16,24,40,.18); }
.pc-summary { width: 100%; display: flex; flex-direction: column; gap: 8px; }
.pc-actions { display: flex; gap: 8px; margin-left: auto; flex-wrap: wrap; justify-content: flex-end; }
.pc-start { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; padding-bottom: 14px; border-bottom: 1px solid var(--border-color); }
.pc-start > span { font-weight: 600; color: var(--subtle); margin-right: 2px; }
.pc-start .pc-chip { min-height: 34px; font-size: 13px; }
.pc-step-label .muted { text-transform: none; letter-spacing: 0; font-weight: 400; }
.pc-new { display: inline-block; margin-left: 6px; padding: 1px 8px; border-radius: 10px; background: var(--primary-soft); color: var(--primary); font-size: 10.5px; text-transform: none; letter-spacing: 0; vertical-align: 1px; }
.pc-sub { color: var(--text-muted); font-size: 12px; margin-top: -6px; }
.pc-chip small { opacity: .75; font-weight: 400; }
.pc-specs > div.na b { color: var(--text-muted); font-weight: 400; }
.pc-dim-row { display: flex; gap: 24px; flex-wrap: wrap; align-items: flex-start; }
.pc-dim label { display: block; font-weight: 500; margin-bottom: 6px; }
.pc-input-wrap { display: flex; gap: 6px; align-items: center; }
.pc-step { border: 1px solid var(--border-color); background: #fff; border-radius: var(--radius-sm); cursor: pointer; }
.pc-step:hover { border-color: var(--primary); color: var(--primary); }
.pc-input.pc-qty { width: 76px; text-align: center; }
.pc-input.pc-text { width: 260px; max-width: 100%; font-size: 14px; }
.pc-kpi b.pc-code { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 15px; padding-top: 3px; }
.pc-kpi small { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.pc-breakdown table { width: 100%; border-collapse: collapse; margin-top: 6px; font-size: 12.5px; }
.pc-breakdown td { padding: 5px 8px; border-bottom: 1px solid var(--border-color); }
.pc-breakdown tr.pc-total td { font-weight: 700; border-bottom: 0; }
.pc-pkgs { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 12px; }
.pc-pkg { border: 1px solid var(--border-color); border-radius: 10px; padding: 12px 14px; display: flex; flex-direction: column; gap: 8px; background: #fff; }
.pc-pkg:hover { border-color: var(--primary); box-shadow: var(--shadow); }
.pc-pkg h4 { font-size: 14px; }
.pc-pkg .note { color: var(--text-muted); font-size: 12px; margin-top: -4px; }
.pc-pkg table { width: 100%; border-collapse: collapse; font-size: 12px; }
.pc-pkg td { padding: 4px 8px 4px 0; border-top: 1px dashed var(--border-color); vertical-align: top; }
.pc-pkg td.code { white-space: nowrap; font-weight: 600; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 11.5px; }
.pc-pkg .total { display: flex; align-items: center; gap: 6px; font-weight: 600; }
.pc-pkg .total b { margin-left: auto; }
.pc-pkg .btn { align-self: flex-start; margin-top: auto; }
.pc-pkg-bar { display: flex; align-items: center; gap: 10px; padding: 10px 12px; background: var(--primary-soft); border-radius: 8px; flex-wrap: wrap; }
.pc-pkg-bar .btn { margin-left: auto; }
.pc-line { border: 1px solid var(--border-color); border-radius: 10px; padding: 12px 14px; display: flex; flex-direction: column; gap: 12px; }
.pc-line-head { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; font-weight: 600; }
.pc-line-head .code { margin-left: auto; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 12px; color: var(--subtle); font-weight: 500; }
.pc-changed { display: inline-block; margin-left: 6px; padding: 0 6px; border-radius: 8px; background: var(--orange-soft); color: var(--orange); font-size: 10.5px; font-weight: 600; vertical-align: 1px; }
.pc-toast { position: fixed; right: 20px; bottom: 20px; z-index: 130; background: #fff; border-left: 4px solid var(--green); box-shadow: var(--shadow-lg); padding: 10px 16px; border-radius: 8px; font-weight: 500; transition: opacity .3s, transform .3s; }
.pc-toast.hide { opacity: 0; transform: translateY(8px); }
.modal-backdrop.has-aside { gap: 16px; }
.pc-aside { flex: 0 0 300px; position: sticky; top: 0; align-self: flex-start; }
.demo-hit { outline: 3px solid #f9c123 !important; outline-offset: 2px; }
.callout { display: inline-grid; place-items: center; width: 20px; height: 20px; border-radius: 50%; background: var(--primary); color: #fff; font-size: 11px; font-weight: 700; flex: none; box-shadow: 0 0 0 3px rgba(var(--primary-rgb), .18); }
.q-legend { display: flex; gap: 18px; flex-wrap: wrap; background: #fff; border: 1px solid var(--border-color); border-left: 4px solid var(--primary); border-radius: var(--radius-sm); padding: 10px 14px; margin-bottom: 14px; }
.q-legend div { display: flex; gap: 8px; align-items: flex-start; flex: 1 1 220px; font-size: 12.5px; }
.q-totals { display: flex; gap: 20px; align-items: flex-start; flex-wrap: wrap; }
.q-totals .q-qty { color: var(--text-muted); padding-top: 6px; }
.grid-scroll { overflow-x: auto; }
.field.span-2 { grid-column: span 2; }
@media (max-width: 640px) { .field.span-2 { grid-column: auto; } }
.grid-bottom { display: flex; gap: 8px; margin-top: 8px; }
.btn-configure { height: 34px; padding: 0 14px; font-weight: 600; box-shadow: 0 2px 6px rgba(var(--primary-rgb), .25); }
@media (max-width: 1000px) {
  .modal-backdrop.has-aside { flex-direction: column; align-items: center; }
  .pc-aside { flex: none; width: 100%; max-width: 880px; position: static; }
  .pc-dialog .modal { flex: none; }
}`;

  function injectStyle() {
    if (document.getElementById("pc-mock-style")) return;
    const s = document.createElement("style");
    s.id = "pc-mock-style"; s.textContent = CSS;
    document.head.appendChild(s);
  }

  // Clear picks the rules no longer allow, lock attributes after a gap, auto-pick a single allowed value.
  function settle(product, sel) {
    const P = B().PRODUCTS[product];
    let gap = false;
    for (const a of P.attrs) {
      if (gap) { delete sel[a.name]; continue; }
      const vals = B().allowed(product, a.name, sel).values;
      if (sel[a.name] && !vals.includes(sel[a.name])) delete sel[a.name];
      if (!sel[a.name] && vals.length === 1) sel[a.name] = vals[0];
      if (!sel[a.name]) gap = true;
    }
    return sel;
  }

  function makeLine(product, sel, qty, group, extra) {
    const P = B().PRODUCTS[product];
    const rate = B().amount(product, sel);
    return Object.assign({ product, sel: Object.assign({}, sel), qty, group: group || P.group,
      item_code: P.code(sel), item_name: P.name(sel), specs: P.specs(sel), rate, amount: rate * qty }, extra || {});
  }

  function summary(line) {
    return line.specs.filter(([k, v]) => SUMMARY_LABELS.includes(k) && v !== "—").map(([, v]) => v).join(" · ");
  }

  function stored() { try { return JSON.parse(sessionStorage.getItem(KEY) || "[]"); } catch (e) { return []; } }
  function persist(lines) { try { sessionStorage.setItem(KEY, JSON.stringify(stored().concat(lines))); } catch (e) { /* file:// may block storage */ } }
  function clear() { try { sessionStorage.removeItem(KEY); } catch (e) { /* ignore */ } }

  function toast(msg) {
    const t = document.createElement("div");
    t.className = "pc-toast"; t.textContent = msg;
    document.body.appendChild(t);
    setTimeout(() => t.classList.add("hide"), 2200);
    setTimeout(() => t.remove(), 2600);
  }

  function chipLabel(a, v) {
    if (a.labels && a.labels[v]) { const [m, rest] = a.labels[v].split(" · "); return `${esc(m)} <small>· ${esc(rest)}</small>`; }
    return esc(v) + (a.unit ? ` <small>${esc(a.unit)}</small>` : "");
  }

  function attrRows(product, sel, defaults) {
    const P = B().PRODUCTS[product];
    let gap = false;
    return P.attrs.map((a) => {
      const changed = defaults && defaults[a.name] !== sel[a.name]
        ? `<span class="pc-changed" title="Package default: ${esc(defaults[a.name])}">changed</span>` : "";
      const label = `<label>${esc(a.name)}${changed}</label>`;
      if (gap) return `<div class="pc-attr locked">${label}<div class="pc-chips"><span class="pc-wait">choose the options above first</span></div></div>`;
      const r = B().allowed(product, a.name, sel);
      if (!sel[a.name]) gap = true;
      const chips = r.values.map((v) => `<button type="button" class="pc-chip ${v === sel[a.name] ? "active" : ""}" data-attr="${esc(a.name)}" data-val="${esc(v)}">${chipLabel(a, v)}</button>`).join("");
      const only = r.values.length === 1 ? `<span class="pc-wait">only option</span>` : "";
      const hint = r.reasons.length ? `<div class="pc-hint">${r.reasons.map(esc).join(" · ")}</div>` : "";
      return `<div class="pc-attr">${label}<div><div class="pc-chips">${chips}${only}</div>${hint}</div></div>`;
    }).join("");
  }

  function specGrid(product, sel) {
    if (!sel[B().PRODUCTS[product].attrs[0].name]) return `<div class="pc-muted">Pick the model to see its technical data.</div>`;
    const rows = B().PRODUCTS[product].specs(sel);
    return `<div class="pc-specs">${rows.map(([k, v]) => `<div class="${v === "—" ? "na" : ""}"><span>${esc(k)}</span><b>${esc(v)}</b></div>`).join("")}</div>`;
  }

  function qtyGroup(c, withGroup) {
    const qty = `<div class="pc-dim"><label>Quantity</label><div class="pc-input-wrap">
      <button type="button" class="pc-step" data-step="-1">−</button>
      <input type="number" min="1" inputmode="numeric" class="pc-input pc-qty" data-role="qty" value="${c.qty}">
      <button type="button" class="pc-step" data-step="1">+</button></div><div class="pc-hint">Nos</div></div>`;
    const grp = withGroup ? `<div class="pc-dim pc-group"><label>Group heading (optional)</label>
      <input type="text" class="pc-input pc-text" data-role="group" placeholder="e.g. Compressor" value="${esc(c.group)}">
      <div class="pc-hint">lines with the same heading print together</div></div>` : "";
    return `<div class="pc-dim-row">${qty}${grp}</div>`;
  }

  function breakdown(product, sel) {
    const parts = B().PRODUCTS[product].price(sel);
    return parts.map(([k, v]) => `<tr><td>${esc(k)}</td><td class="num">${B().omr(v)}</td></tr>`).join("");
  }

  function open(opts) {
    opts = opts || {};
    injectStyle();
    const st = { mode: opts.mode === "package" ? "package" : "steps", product: "", sel: {}, qty: 1, group: "",
      pkg: null, pkgLines: null, added: 0, addedCodes: [], open: true };

    const back = document.createElement("div");
    back.className = "modal-backdrop open pc-dialog" + (opts.aside ? " has-aside" : "");
    back.innerHTML = `<div class="modal" role="dialog" aria-label="Configure Product">
      <div class="modal-header"><h3>Configure Product</h3><span class="badge gray">${esc(B().CUSTOMER.name)}</span>
        <button type="button" class="close" data-act="close" aria-label="Close">×</button></div>
      <div class="modal-body"><div class="pc-config"></div></div>
      <div class="modal-footer"><div class="pc-summary"></div><div class="pc-actions">
        <button type="button" class="btn" data-act="add-another" disabled>Add &amp; configure another</button>
        <button type="button" class="btn btn-primary" data-act="add" disabled>Add to Quotation</button></div></div></div>`;
    if (opts.aside) { opts.aside.classList.add("pc-aside"); back.insertBefore(opts.aside, back.firstChild); }
    document.body.appendChild(back);
    const $ = (s) => back.querySelector(s);
    const body = $(".pc-config");

    const ctx = (key) => (key === "s" || key == null ? st : st.pkgLines[Number(key)]);

    function setProduct(name) {
      st.product = name; st.sel = {}; st.qty = 1;
      st.group = name ? B().PRODUCTS[name].group : "";
      if (name) settle(name, st.sel);
      render();
    }

    function usePackage(id) {
      const p = B().PACKAGES.find((x) => x.id === id);
      st.pkg = id;
      st.pkgLines = p.lines.map((l) => ({ product: l.product, sel: Object.assign({}, l.sel), defaults: Object.assign({}, l.sel),
        qty: l.qty, group: B().PRODUCTS[l.product].group }));
      render();
    }

    function stepsBody() {
      const opt = Object.keys(B().PRODUCTS).map((n) => `<option value="${esc(n)}" ${n === st.product ? "selected" : ""}>${esc(n)}</option>`).join("");
      let h = `<div class="pc-step-label">1. Product</div>
        <select class="pc-select" data-role="product" aria-label="Product">${st.product ? "" : `<option value="" disabled selected>Select a product…</option>`}${opt}</select>`;
      if (!st.product) return h + `<div class="pc-muted">Choose the product to see its options.</div>`;
      const P = B().PRODUCTS[st.product];
      h += `<div class="pc-sub">${esc(P.tagline)} · warranty: ${esc(P.warranty)}</div>`;
      h += `<div class="pc-attrs" data-line="s"><div class="pc-step-label">2. Specification</div>${attrRows(st.product, st.sel)}</div>`;
      h += `<div class="pc-step-label">3. Technical data <span class="muted">(looked up, not picked)</span><span class="pc-new">from the Sullair brochure</span></div>
        ${specGrid(st.product, st.sel)}
        <div class="pc-hint">Filled in from the brochure values for the chosen machine. The salesperson never types these.</div>`;
      h += `<div class="pc-step-label">4. Quantity</div><div data-line="s">${qtyGroup(st, true)}</div>`;
      return h;
    }

    function packageBody() {
      let h = `<div class="mock-note" style="margin:0"><b>Optional feature</b> — waiting for BRN to confirm they sell fixed packages.</div>`;
      if (!st.pkg) {
        const cards = B().PACKAGES.map((p) => {
          const rows = p.lines.map((l) => {
            const P = B().PRODUCTS[l.product];
            return `<tr><td class="code">${esc(P.code(l.sel))}</td><td>${esc(l.product)}</td><td class="num">${num(B().amount(l.product, l.sel) * l.qty)}</td></tr>`;
          }).join("");
          const total = p.lines.reduce((t, l) => t + B().amount(l.product, l.sel) * l.qty, 0);
          return `<div class="pc-pkg"><h4>${esc(p.title)}</h4><div class="note">${esc(p.note)}</div>
            <table>${rows}</table>
            <div class="total"><span class="badge orange">SAMPLE</span><span>Package total</span><b>${B().omr(total)}</b></div>
            <button type="button" class="btn btn-sm" data-pkg="${esc(p.id)}">Use this package</button></div>`;
        }).join("");
        return h + `<div class="pc-step-label">1. Standard package</div><div class="pc-pkgs">${cards}</div>`;
      }
      const p = B().PACKAGES.find((x) => x.id === st.pkg);
      h += `<div class="pc-pkg-bar"><b>${esc(p.title)}</b><span class="pc-muted">${esc(p.note)}</span>
        <button type="button" class="btn btn-sm" data-act="change-pkg">Change package</button></div>`;
      h += `<div class="pc-step-label">2. Specification <span class="muted">— filled from the package, change any chip if the customer needs something else</span></div>`;
      h += st.pkgLines.map((l, i) => {
        const done = B().complete(l.product, l.sel);
        return `<div class="pc-line" data-line="${i}">
          <div class="pc-line-head"><span>Line ${i + 1} · ${esc(l.product)}</span><span class="badge gray">${esc(B().PRODUCTS[l.product].group)}</span>
            <span class="code">${done ? esc(B().PRODUCTS[l.product].code(l.sel)) : "incomplete"}</span></div>
          <div class="pc-attrs">${attrRows(l.product, l.sel, l.defaults)}</div>
          <div class="pc-step-label">Technical data <span class="muted">(looked up, not picked)</span><span class="pc-new">from the Sullair brochure</span></div>
          ${specGrid(l.product, l.sel)}
          ${qtyGroup(l, true)}</div>`;
      }).join("");
      return h;
    }

    function ready() {
      if (st.mode === "steps") return !!st.product && B().complete(st.product, st.sel);
      return !!st.pkg && st.pkgLines.every((l) => B().complete(l.product, l.sel));
    }

    function renderFooter() {
      const s = $(".pc-summary");
      const ok = ready();
      $('[data-act="add"]').disabled = !ok;
      const another = $('[data-act="add-another"]');
      another.disabled = !ok; another.style.display = st.mode === "steps" ? "" : "none";
      if (st.mode === "package" && !st.pkg) { s.innerHTML = `<div class="pc-muted">Choose a package to see the price.</div>`; return; }
      if (!ok) { s.innerHTML = `<div class="pc-muted">Pick every option to see the price.</div>`; return; }
      if (st.mode === "steps") {
        const l = makeLine(st.product, st.sel, st.qty, st.group);
        s.innerHTML = `<div class="pc-kpis">
            <div class="pc-kpi"><span>Item code</span><b class="pc-code">${esc(l.item_code)}</b><small title="${esc(l.item_name)}">${esc(l.item_name)}</small></div>
            <div class="pc-kpi"><span>Rate</span><b>${B().omr(l.rate)}</b><small>per unit, before discount and tax</small></div>
            <div class="pc-kpi pc-amount"><span>Amount</span><b>${B().omr(l.amount)}</b><small>${l.qty} × rate, before discount and tax</small></div></div>
          <details class="pc-breakdown"><summary>Where this price comes from</summary>
            <table>${breakdown(st.product, st.sel)}<tr class="pc-total"><td>Rate</td><td class="num">${B().omr(l.rate)}</td></tr></table></details>`;
        return;
      }
      const lines = st.pkgLines.map((l) => makeLine(l.product, l.sel, l.qty, l.group));
      const total = lines.reduce((t, l) => t + l.amount, 0);
      const changed = st.pkgLines.reduce((n, l) => n + Object.keys(l.defaults).filter((k) => l.defaults[k] !== l.sel[k]).length, 0);
      s.innerHTML = `<div class="pc-kpis">
          <div class="pc-kpi"><span>Item codes</span><b class="pc-code">${lines.map((l) => esc(l.item_code)).join(" + ")}</b><small>${lines.length} lines${changed ? ` · ${changed} spec${changed > 1 ? "s" : ""} changed` : " · as packaged"}</small></div>
          <div class="pc-kpi pc-amount"><span>Amount</span><b>${B().omr(total)}</b><small>before discount and tax</small></div></div>
        <details class="pc-breakdown"><summary>Where this price comes from</summary><table>${lines.map((l, i) =>
          breakdown(l.product, l.sel) + `<tr class="pc-total"><td>Line ${i + 1} · ${l.qty} × ${esc(l.item_code)}</td><td class="num">${B().omr(l.amount)}</td></tr>`).join("")}
          <tr class="pc-total"><td>Package amount</td><td class="num">${B().omr(total)}</td></tr></table></details>`;
    }

    function render() {
      // Packages stay hidden unless BRN confirms them (only the package screen opens in that mode).
      const toggle = st.mode !== "package" ? "" : `<div class="pc-start"><span>Start from:</span>
        <button type="button" class="pc-chip ${st.mode === "steps" ? "active" : ""}" data-mode="steps">Pick step by step</button>
        <button type="button" class="pc-chip ${st.mode === "package" ? "active" : ""}" data-mode="package">Standard package</button></div>`;
      body.innerHTML = toggle + (st.mode === "steps" ? stepsBody() : packageBody());
      renderFooter();
      if (opts.onChange) opts.onChange(st, api);
    }

    function add(another) {
      if (!ready()) return;
      const lines = st.mode === "steps"
        ? [makeLine(st.product, st.sel, st.qty, st.group, { source: "steps" })]
        : st.pkgLines.map((l) => makeLine(l.product, l.sel, l.qty, l.group, { source: "package", package_id: st.pkg }));
      persist(lines);
      st.added += lines.length; st.addedCodes = st.addedCodes.concat(lines.map((l) => l.item_code));
      toast(`${lines.map((l) => l.item_code).join(", ")} added`);
      if (another) { st.product = ""; st.sel = {}; st.qty = 1; st.group = ""; render(); back.scrollTop = 0; }
      if (opts.onAdd) opts.onAdd(lines, { closing: !another });
      if (!another) close();
    }

    function close() {
      if (!st.open) return;
      st.open = false; back.remove();
      document.removeEventListener("keydown", onKey);
      if (opts.onClose) opts.onClose(st);
    }
    const onKey = (e) => { if (e.key === "Escape") close(); };
    document.addEventListener("keydown", onKey);

    function setQty(c, v, input) {
      c.qty = Math.max(1, parseInt(v, 10) || 1);
      if (input && String(input.value) !== String(c.qty) && document.activeElement !== input) input.value = c.qty;
      renderFooter();
    }

    back.addEventListener("click", (e) => {
      const t = e.target.closest("button");
      if (!t || t.disabled) return;
      const lineEl = t.closest("[data-line]");
      const key = lineEl ? lineEl.dataset.line : null;
      if (t.dataset.mode) { if (st.mode !== t.dataset.mode) { st.mode = t.dataset.mode; render(); } return; }
      if (t.dataset.attr) {
        const c = ctx(key);
        c.sel[t.dataset.attr] = t.dataset.val;
        settle(c.product, c.sel); render(); return;
      }
      if (t.dataset.step) {
        const c = ctx(key); const inp = lineEl.querySelector('[data-role="qty"]');
        setQty(c, c.qty + Number(t.dataset.step)); inp.value = c.qty; return;
      }
      if (t.dataset.pkg) { usePackage(t.dataset.pkg); return; }
      const act = t.dataset.act;
      if (act === "change-pkg") { st.pkg = null; st.pkgLines = null; render(); }
      else if (act === "add") add(false);
      else if (act === "add-another") add(true);
      else if (act === "close") close();
    });
    back.addEventListener("change", (e) => {
      if (e.target.dataset.role === "product") setProduct(e.target.value);
      if (e.target.dataset.role === "qty") { const c = ctx(e.target.closest("[data-line]").dataset.line); e.target.value = c.qty; }
    });
    back.addEventListener("input", (e) => {
      const role = e.target.dataset.role;
      if (role !== "qty" && role !== "group") return;
      const c = ctx(e.target.closest("[data-line]").dataset.line);
      if (role === "qty") setQty(c, e.target.value, e.target); else c.group = e.target.value;
    });

    const api = {
      el: back, state: st, close, render, setProduct, usePackage,
      setMode(m) { st.mode = m; render(); },
      reset() { Object.assign(st, { product: "", sel: {}, qty: 1, group: "", pkg: null, pkgLines: null }); render(); },
      add,
    };
    if (opts.product && B().PRODUCTS[opts.product]) setProduct(opts.product); else render();
    return api;
  }

  // Quotation form (behind the dialog) shared by screens 01–03.
  function mountQuotation(el, o) {
    o = o || {};
    injectStyle();
    const C = B().CUSTOMER;
    const co = (n) => (o.callouts ? `<span class="callout">${n}</span>` : "");
    const f = (label, val, cls, req) => `<div class="field"><label>${label}${req ? ' <span class="req">*</span>' : ""}</label><div class="control ${cls || ""}">${val}</div></div>`;
    el.innerHTML = `
      ${o.callouts ? `<div class="q-legend no-print">
        <div><span class="callout">1</span><span><b>Customer</b> and subject are filled in like any ERPNext quotation.</span></div>
        <div><span class="callout">2</span><span>Click <b>Configure Product</b> instead of typing an item code. Pick the specs; the item code, rate and technical data are worked out.</span></div>
        <div><span class="callout">3</span><span><b>Save</b> when the compressor and dryer lines are in. The quotation is ready to print.</span></div></div>` : ""}
      <div class="page-head"><h1>New Quotation</h1><span class="pill orange">Not Saved</span>
        <div class="actions"><button class="btn" type="button">⋯</button>${co(3)}<button class="btn btn-primary" type="button" data-q="save">Save <small style="opacity:.7">Ctrl+S</small></button></div></div>
      <div class="tabs"><a href="#" class="active">Details</a><a href="#">Address &amp; Contact</a><a href="#">Terms</a><a href="#">More Info</a></div>
      <div class="form-card">
        <div class="section"><div class="fields">
          ${f("Series", "BRN-RA-.YYYY.-", "", true)}${f("Date", "17-12-2026", "", true)}${f("Valid Till", "16-01-2027")}
          ${f("Quotation To", "Customer", "link", true)}
          <div class="field"><label style="display:flex;gap:6px;align-items:center">Customer <span class="req">*</span>${co(1)}</label><div class="control link"><b>${esc(C.name)}</b></div></div>
          ${f("Kind Attention", esc(C.contact))}
          <div class="field span-2"><label>Subject</label><div class="control">Supply of Rotary Screw Air Compressor with Air Dryer</div></div>
          ${f("Delivery", esc(C.site) + " · " + esc(C.city))}
        </div></div>
        <div class="section"><div class="section-title">Currency and Price List</div><div class="fields">
          ${f("Currency", "OMR", "link", true)}${f("Price List", "Standard Selling", "link", true)}${f("Price List Currency", "OMR", "ro")}</div></div>
        <div class="section">
          <div class="grid-top"><span class="label">Items <span class="req" style="color:var(--red)">*</span></span>
            <div class="tools">${co(2)}<button class="btn btn-primary btn-configure" type="button" data-q="configure">⚙ Configure Product</button></div></div>
          <div class="grid-scroll" data-q="grid"></div>
          <div class="grid-bottom"><button class="btn btn-sm" type="button">Add Row</button><button class="btn btn-sm" type="button">Add Multiple</button></div>
          <div data-q="next"></div>
        </div>
        <div class="section"><div class="section-title">Totals</div><div class="q-totals" data-q="totals"></div></div>
      </div>`;
    const q = (k) => el.querySelector(`[data-q="${k}"]`);
    let current = [];
    function setLines(lines) {
      current = lines || [];
      const groups = [];
      current.forEach((l) => { if (!groups.includes(l.group)) groups.push(l.group); });
      let n = 0;
      const body = groups.map((g) => `<tr class="group-row"><td colspan="6">${esc(g)}</td></tr>` + current.filter((l) => l.group === g).map((l) => {
        n += 1;
        return `<tr><td class="idx">${n}</td><td><div class="item-code">${esc(l.item_code)}</div><span class="badge">Configured</span></td>
          <td><div>${esc(l.item_name)}</div><div class="spec-line">${esc(summary(l))}</div></td>
          <td class="num">${l.qty}</td><td class="num">${num(l.rate)}</td><td class="num">${num(l.amount)}</td></tr>`;
      }).join("")).join("");
      q("grid").innerHTML = current.length
        ? `<table class="grid"><thead><tr><th>No.</th><th>Item Code</th><th>Description</th><th class="text-right">Quantity</th><th class="text-right">Rate (OMR)</th><th class="text-right">Amount (OMR)</th></tr></thead><tbody>${body}</tbody></table>`
        : `<div class="grid-empty">No items yet. Click <b>Configure Product</b> to add the compressor.</div>`;
      const net = current.reduce((t, l) => t + l.amount, 0);
      const vat = net * B().VAT_RATE;
      const qty = current.reduce((t, l) => t + l.qty, 0);
      q("totals").innerHTML = `<div class="q-qty">Total Quantity: <b>${qty}</b></div><table class="pc-statement">
        <tr class="pc-strong"><td>Net Total</td><td>${B().omr(net)}</td></tr>
        <tr><td>VAT 5%</td><td>${B().omr(vat)}</td></tr>
        <tr class="pc-final"><td>Grand Total</td><td>${B().omr(net + vat)}</td></tr></table>`;
      q("next").innerHTML = current.length && o.nextNote !== false
        ? `<div class="mock-note no-print" style="margin:12px 0 0"><b>Next:</b> Save → <a href="03-quotation-ready.html">step 03, quotation ready</a></div>` : "";
    }
    q("save").addEventListener("click", () => {
      if (!current.length) { toast("Add at least one item before saving"); return; }
      location.href = "03-quotation-ready.html";
    });
    if (o.onConfigure) q("configure").addEventListener("click", o.onConfigure);
    setLines([]);
    return { setLines, lines: () => current };
  }

  window.BRNConfigurator = { open, mountQuotation, summary, stored, clear, KEY, _test: { settle, makeLine } };
})();
