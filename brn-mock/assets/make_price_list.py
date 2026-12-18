#!/usr/bin/env python3
"""Build BRN-equipment-price-list-SAMPLE.xlsx from the mock catalogue in data.js (SAMPLE prices)."""
import json
import pathlib
import subprocess

from openpyxl import Workbook
from openpyxl.comments import Comment
from openpyxl.styles import Alignment, Font, PatternFill

HERE = pathlib.Path(__file__).resolve().parent
OUT = HERE / "BRN-equipment-price-list-SAMPLE.xlsx"
# Left blank on purpose so the import screen can show "Missing price".
UNPRICED = {("Sullair AS", "AS110", "12.6", "VSD", "Water"), ("Sullair LS", "LS110", "10", "VSD (V)", "Water")}

JS = """
var window = {};
eval($.NSString.stringWithContentsOfFileEncodingError('%s', $.NSUTF8StringEncoding, null).js);
var B = window.BRN, rows = [];
Object.keys(B.PRODUCTS).forEach(function (p) {
  B.combos(p).forEach(function (s) { rows.push([p, s.Model, s.Pressure || "", s.Control || "", s.Cooling || "", B.amount(p, s)]); });
});
JSON.stringify(rows);
""" % (HERE / "data.js")

# Run data.js's own combos()/amount() so the sheet matches the mock exactly.
rows = json.loads(subprocess.run(["osascript", "-l", "JavaScript", "-e", JS], capture_output=True, text=True, check=True).stdout)

wb = Workbook()
ws = wb.active
ws.title = "Price List"
head = ["Product", "Model", "Pressure (bar)", "Control", "Cooling", "Price (OMR, excl. VAT)", "Notes"]
ws.append(head)
for prod, model, bar, ctrl, cool, price in rows:
    blank = (prod, model, bar, ctrl, cool) in UNPRICED
    ws.append([prod, model, bar or "—", ctrl or "—", cool or "—", None if blank else price,
               "No price yet: cannot be quoted" if blank else ""])

teal = PatternFill("solid", fgColor="0F626A")
for c in ws[1]:
    c.font = Font(bold=True, color="FFFFFF")
    c.fill = teal
    c.alignment = Alignment(vertical="center")
ws["A1"].comment = Comment("SAMPLE prices — replace with BRN prices", "BRN")
for r in ws.iter_rows(min_row=2, min_col=6, max_col=6):
    r[0].number_format = "0.000"
ws.freeze_panes = "A2"
for col, w in zip("ABCDEFG", [20, 10, 15, 18, 10, 24, 32]):
    ws.column_dimensions[col].width = w

how = wb.create_sheet("How to use")
how["A1"] = "How to use this price list"
how["A1"].font = Font(bold=True, size=13, color="0F626A")
for i, line in enumerate([
    "• Fill only the Price column.",
    "• Do not add or rename rows — the row list comes from the system.",
    "• Leave a price blank = that machine cannot be quoted.",
    "• Save, then import it on the Equipment Price List screen.",
    "• Prices are excluding 5% VAT.",
    "",
    "SAMPLE prices — replace with BRN prices.",
], start=3):
    how.cell(row=i, column=1, value=line)
how.column_dimensions["A"].width = 70

wb.save(OUT)
print(f"{OUT.name}: {len(rows)} rows, {len(rows) - len(UNPRICED)} priced")
