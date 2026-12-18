// Sample catalogue + rule engine for the mock. Specs are SAMPLE values shaped like the Sullair brochures
// (AS55 @ 10.6 bar = 8.6 m3/min, 1,410 kg, Rc2 is from BRN's offer); prices are SAMPLE, OMR, 3 decimals.
(function () {
  const AS = [ // model, kW, HP, base flow m3/min at lowest pressure, weight kg, connection, L x W x H mm, dB(A)
    ["AS04", 4, 5, 0.62, 160, "G 3/4", "660 x 560 x 860", 64],
    ["AS05", 5.5, 7.5, 0.85, 175, "G 3/4", "660 x 560 x 860", 65],
    ["AS07", 7.5, 10, 1.15, 190, "G 3/4", "660 x 560 x 860", 66],
    ["AS11", 11, 15, 1.75, 255, "G 3/4", "820 x 700 x 1050", 67],
    ["AS15", 15, 20, 2.35, 275, "G 3/4", "820 x 700 x 1050", 68],
    ["AS18", 18.5, 25, 3.3, 420, "G 1", "1150 x 790 x 1310", 68],
    ["AS22", 22, 30, 4.0, 440, "G 1", "1150 x 790 x 1310", 69],
    ["AS30", 30, 40, 5.5, 690, "G 1 1/2", "1400 x 900 x 1500", 69],
    ["AS37", 37, 50, 6.8, 720, "G 1 1/2", "1400 x 900 x 1500", 70],
    ["AS45", 45, 60, 8.4, 1290, "Rc 2", "1750 x 1100 x 1700", 71],
    ["AS55", 55, 75, 10.5, 1410, "Rc 2", "1750 x 1100 x 1700", 72],
    ["AS75", 75, 100, 13.6, 1650, "Rc 2", "1950 x 1200 x 1800", 73],
    ["AS90", 90, 125, 16.8, 2400, "DN 65", "2300 x 1450 x 1950", 74],
    ["AS110", 110, 150, 20.2, 2600, "DN 65", "2300 x 1450 x 1950", 75],
  ];
  const SMALL = ["AS04", "AS05", "AS07", "AS11", "AS15"];
  const FLOW_FACTOR = { "7.6": 1, "8.6": 0.905, "10.6": 0.82, "12.6": 0.724, "8.0": 1, "10.0": 0.87, "13.0": 0.72 };
  const AS_PRICE = { AS04: 1450, AS05: 1650, AS07: 1890, AS11: 2480, AS15: 2950, AS18: 3650, AS22: 4120, AS30: 5350,
    AS37: 6180, AS45: 8150, AS55: 9450, AS75: 11980, AS90: 15400, AS110: 17900 };

  const RFE = [ // model, capacity m3/min (ref. conditions), power kW, weight kg, connection, built-in filters
    ["RFE-150", 4.2, 0.9, 62, "G 1", true], ["RFE-200", 5.7, 1.1, 70, "G 1 1/2", true],
    ["RFE-300", 8.5, 1.5, 88, "G 1 1/2", true], ["RFE-375", 10.6, 1.9, 110, "G 2", true],
    ["RFE-459", 13.0, 2.3, 125, "G 2", true], ["RFE-555", 15.7, 2.8, 160, "G 2 1/2", false],
    ["RFE-667", 18.9, 3.4, 185, "G 2 1/2", false], ["RFE-834", 23.6, 4.1, 230, "DN 80", false],
  ];
  const RFE_PRICE = { "RFE-150": 690, "RFE-200": 820, "RFE-300": 1040, "RFE-375": 1260, "RFE-459": 1480, "RFE-555": 1890, "RFE-667": 2210, "RFE-834": 2690 };

  const asRow = (m) => AS.find((r) => r[0] === m);

  const PRODUCTS = {
    "Sullair AS": {
      group: "Compressor", series: "AS", template: "SUL-AS", image: "compressor",
      tagline: "Rotary screw air compressor, 4–110 kW",
      warranty: "Air end 5 years · rest 1 year",
      attrs: [
        { name: "Model", values: AS.map((r) => r[0]), labels: Object.fromEntries(AS.map((r) => [r[0], `${r[0]} · ${r[1]} kW`])) },
        { name: "Pressure", unit: "bar", values: ["7.6", "8.0", "8.6", "10.0", "10.6", "12.6", "13.0"] },
        { name: "Control", values: ["Fixed speed", "VSD"] },
        { name: "Cooling", values: ["Air", "Water"] },
      ],
      // Option rules: when the condition matches, only these values are allowed (same idea as Panel Option Rule).
      option_rules: [
        { when: { Model: SMALL }, attr: "Pressure", allow: ["8.0", "10.0", "13.0"], why: "AS04–AS15 come in 8 / 10 / 13 bar only" },
        { when: { Model: AS.map((r) => r[0]).filter((m) => !SMALL.includes(m)) }, attr: "Pressure", allow: ["7.6", "8.6", "10.6", "12.6"], why: "AS18 and up come in 7.6 / 8.6 / 10.6 / 12.6 bar" },
        { when: { Model: ["AS04", "AS05", "AS07", "AS11", "AS15", "AS18", "AS22"] }, attr: "Control", allow: ["Fixed speed"], why: "VSD starts at AS30" },
        { when: { Model: AS.map((r) => r[0]).filter((m) => !["AS90", "AS110"].includes(m)) }, attr: "Cooling", allow: ["Air"], why: "Water cooling only on AS90 / AS110" },
      ],
      specs(sel) {
        const r = asRow(sel.Model); if (!r) return [];
        const flow = sel.Pressure && FLOW_FACTOR[sel.Pressure] ? (r[3] * FLOW_FACTOR[sel.Pressure]) : null;
        const vsd = sel.Control === "VSD";
        return [
          ["Motor power", `${r[1]} kW / ${r[2]} HP`],
          ["Free air delivery", flow ? `${flow.toFixed(1)} m³/min` : "—"],
          ["Working pressure", sel.Pressure ? `${sel.Pressure} bar` : "—"],
          ["Weight", `${(r[4] + (vsd ? 100 : 0)).toLocaleString("en")} kg`],
          ["Dimensions (L × W × H)", `${r[6]} mm`],
          ["Discharge connection", r[5]],
          ["Noise level", `${r[7]} dB(A)`],
          ["Power supply", "415 V / 3 ph / 50 Hz"],
        ];
      },
      price(sel) {
        const base = AS_PRICE[sel.Model] || 0; const out = [[`${sel.Model} base unit`, base]];
        if (sel.Control === "VSD") out.push(["VSD drive (+18%)", Math.round(base * 0.18)]);
        if (sel.Cooling === "Water") out.push(["Water-cooled version", 850]);
        if (sel.Pressure === "12.6" || sel.Pressure === "13.0") out.push(["High-pressure air end", 240]);
        return out;
      },
      code: (s) => `AS${s.Model.slice(2)}-${s.Pressure}-${s.Control === "VSD" ? "VSD" : "FIX"}${s.Cooling === "Water" ? "-W" : ""}`,
      name: (s) => `Sullair ${s.Model} Rotary Screw Air Compressor, ${s.Pressure} bar, ${s.Control}, ${s.Cooling}-cooled`,
    },

    "Sullair WS": {
      group: "Compressor", series: "WS", template: "SUL-WS", image: "compressor",
      tagline: "Quiet rotary screw compressor, 18–75 kW, IE3 motor", warranty: "Air end 5 years · rest 1 year",
      attrs: [
        { name: "Model", values: ["WS18", "WS22", "WS30", "WS37", "WS45", "WS55", "WS75"] },
        { name: "Pressure", unit: "bar", values: ["7.6", "8.6", "10.6", "12.6"] },
        { name: "Control", values: ["Fixed speed", "VSD", "Spiral valve"] },
        { name: "Cooling", values: ["Air", "Water"] },
      ],
      option_rules: [
        { when: { Model: ["WS18", "WS22", "WS30", "WS37"] }, attr: "Control", allow: ["Fixed speed", "VSD"], why: "Spiral valve only on WS45–WS75" },
        { when: { Model: ["WS18", "WS22", "WS30", "WS37"] }, attr: "Cooling", allow: ["Air"], why: "Water cooling only on WS45–WS75" },
      ],
      specs(sel) { const kw = parseInt((sel.Model || "WS0").slice(2)); const f = (kw * 0.17 * (FLOW_FACTOR[sel.Pressure] || 1)).toFixed(1);
        return [["Motor power", `${kw} kW`], ["Free air delivery", sel.Pressure ? `${f} m³/min` : "—"], ["Working pressure", sel.Pressure ? `${sel.Pressure} bar` : "—"], ["Noise level", "67 dB(A)"], ["Motor", "IE3, Modbus ready"]]; },
      price(sel) { const kw = parseInt((sel.Model || "WS0").slice(2)); const base = Math.round(kw * 190 + 1200); const out = [[`${sel.Model} base unit`, base]];
        if (sel.Control === "VSD") out.push(["VSD drive (+18%)", Math.round(base * 0.18)]);
        if (sel.Control === "Spiral valve") out.push(["Spiral valve", 1150]);
        if (sel.Cooling === "Water") out.push(["Water-cooled version", 850]); return out; },
      code: (s) => `${s.Model}-${s.Pressure}-${{ "Fixed speed": "FIX", VSD: "VSD", "Spiral valve": "SV" }[s.Control]}${s.Cooling === "Water" ? "-W" : ""}`,
      name: (s) => `Sullair ${s.Model} Rotary Screw Air Compressor, ${s.Pressure} bar, ${s.Control}, ${s.Cooling}-cooled`,
    },

    "Sullair LS": {
      group: "Compressor", series: "LS", template: "SUL-LS", image: "compressor",
      tagline: "Industrial screw compressor, 90–110 kW", warranty: "Diamond: air end 10 years, motor/fan/coolers 5 years",
      attrs: [
        { name: "Model", values: ["LS90", "LS110"] },
        { name: "Pressure", unit: "bar", values: ["7", "8", "10"] },
        { name: "Control", values: ["Fixed speed", "Spiral valve (S)", "VSD (V)"] },
        { name: "Cooling", values: ["Air", "Water"] },
      ],
      option_rules: [],
      specs(sel) { const kw = sel.Model === "LS110" ? 110 : 90; const f = ({ "7": 1, "8": 0.93, "10": 0.82 }[sel.Pressure] || 1) * (kw === 110 ? 20.5 : 17.0);
        return [["Motor power", `${kw} kW`], ["Free air delivery", sel.Pressure ? `${f.toFixed(1)} m³/min` : "—"], ["Working pressure", sel.Pressure ? `${sel.Pressure} bar` : "—"], ["Weight", kw === 110 ? "3,050 kg" : "2,900 kg"], ["Warranty", "10-year Diamond (air end)"]]; },
      price(sel) { const base = sel.Model === "LS110" ? 21400 : 18900; const out = [[`${sel.Model} base unit`, base]];
        if ((sel.Control || "").startsWith("Spiral")) out.push(["Spiral valve (S)", 1600]);
        if ((sel.Control || "").startsWith("VSD")) out.push(["VSD (V)", Math.round(base * 0.2)]);
        if (sel.Cooling === "Water") out.push(["Water-cooled version", 1100]); return out; },
      code: (s) => `${s.Model}${(s.Control || "").startsWith("Spiral") ? "S" : (s.Control || "").startsWith("VSD") ? "V" : ""}-${s.Pressure}${s.Cooling === "Water" ? "-W" : ""}`,
      name: (s) => `Sullair ${s.Model} Industrial Screw Air Compressor, ${s.Pressure} bar, ${s.Control}, ${s.Cooling}-cooled`,
    },

    "Sullair RFE Dryer": {
      group: "Air Dryer", series: "RFE", template: "SUL-RFE", image: "dryer",
      tagline: "Refrigerated air dryer, max 16 bar", warranty: "2 years",
      attrs: [{ name: "Model", values: RFE.map((r) => r[0]), labels: Object.fromEntries(RFE.map((r) => [r[0], `${r[0]} · ${r[1]} m³/min`])) }],
      option_rules: [],
      specs(sel) { const r = RFE.find((x) => x[0] === sel.Model); if (!r) return [];
        return [["Capacity", `${r[1]} m³/min (ref.)`], ["Max pressure", "16 bar"], ["Power", `${r[2]} kW`], ["Weight", `${r[3]} kg`], ["Connection", r[4]], ["Filters", r[5] ? "Built-in FXF + FXH" : "Separate pre/after filters"]]; },
      price: (sel) => [[`${sel.Model} dryer`, RFE_PRICE[sel.Model] || 0]],
      code: (s) => s.Model,
      name: (s) => `Sullair ${s.Model} Refrigerated Air Dryer`,
    },
  };

  // Standard packages (presets): one click fills every choice; the salesperson can still change any of them.
  const PACKAGES = [
    { id: "PKG-55", title: "55 kW workshop package", note: "Compressor + matching dryer, as in your recent 55 kW offer.",
      lines: [{ product: "Sullair AS", sel: { Model: "AS55", Pressure: "10.6", Control: "Fixed speed", Cooling: "Air" }, qty: 1 },
              { product: "Sullair RFE Dryer", sel: { Model: "RFE-459" }, qty: 1 }] },
    { id: "PKG-37V", title: "37 kW energy-saver package", note: "VSD for plants with changing air demand.",
      lines: [{ product: "Sullair AS", sel: { Model: "AS37", Pressure: "8.6", Control: "VSD", Cooling: "Air" }, qty: 1 },
              { product: "Sullair RFE Dryer", sel: { Model: "RFE-375" }, qty: 1 }] },
    { id: "PKG-22", title: "22 kW garage package", note: "Small workshops, car service centres.",
      lines: [{ product: "Sullair AS", sel: { Model: "AS22", Pressure: "8.6", Control: "Fixed speed", Cooling: "Air" }, qty: 1 },
              { product: "Sullair RFE Dryer", sel: { Model: "RFE-200" }, qty: 1 }] },
    { id: "PKG-LS90", title: "90 kW industrial package", note: "Factories; 10-year Diamond warranty.",
      lines: [{ product: "Sullair LS", sel: { Model: "LS90", Pressure: "8", Control: "VSD (V)", Cooling: "Air" }, qty: 1 },
              { product: "Sullair RFE Dryer", sel: { Model: "RFE-834" }, qty: 1 }] },
  ];

  // BRN's price list: one price per valid combination (the sample numbers above only seed it).
  for (const [pname, p] of Object.entries(PRODUCTS)) {
    const seed = p.price;
    p.price = (sel) => [[`Price list row: ${p.attrs.map((a) => sel[a.name] + (a.unit ? " " + a.unit : "")).join(" · ")}`,
      seed(sel).reduce((t, [, v]) => t + v, 0)]];
  }

  function combos(productName) {
    const p = PRODUCTS[productName]; let out = [{}];
    for (const a of p.attrs) {
      const next = [];
      for (const sel of out) for (const v of allowed(productName, a.name, sel).values) next.push(Object.assign({}, sel, { [a.name]: v }));
      out = next;
    }
    return out;
  }

  function allowed(productName, attrName, sel) {
    const p = PRODUCTS[productName]; const a = p.attrs.find((x) => x.name === attrName);
    let vals = a.values.slice(); const reasons = [];
    for (const r of p.option_rules) {
      if (r.attr !== attrName) continue;
      const hit = Object.entries(r.when).every(([k, list]) => sel[k] && list.includes(sel[k]));
      if (hit) { vals = vals.filter((v) => r.allow.includes(v)); reasons.push(r.why); }
    }
    return { values: vals, reasons };
  }
  const complete = (productName, sel) => PRODUCTS[productName].attrs.every((a) => sel[a.name]);
  const amount = (productName, sel) => PRODUCTS[productName].price(sel).reduce((t, [, v]) => t + v, 0);
  const omr = (v) => "OMR " + Number(v).toLocaleString("en", { minimumFractionDigits: 3, maximumFractionDigits: 3 });

  window.BRN = { PRODUCTS, PACKAGES, allowed, combos, complete, amount, omr, VAT_RATE: 0.05,
    CUSTOMER: { name: "Al Noor Fabrication LLC (sample)", contact: "Mr. Khalid", city: "Sohar Industrial Estate", site: "DDP Sohar site" },
    QUOTE_NO: "BRN-RA-2026-00048", SALES_PERSON: "Sales Engineer (sample)" };
})();
