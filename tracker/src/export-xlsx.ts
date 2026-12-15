import { Database } from "bun:sqlite";
import ExcelJS from "exceljs";
const [dbPath, out] = process.argv.slice(2);
const db = new Database(dbPath, { readonly: true });
const rows = db.query("select id, kind, title, json from records").all() as any[];
const byId = new Map(rows.map(r => [r.id, { ...r, j: JSON.parse(r.json) }]));
const name = (id: string) => byId.get(id)?.title ?? id;
const BASE = "https://suchwow-sysadmin.github.io/vindex-tracker/vindex.html#";
const nice = (s?: string) => (s ?? "").replace(/_/g, " ");
const wb = new ExcelJS.Workbook(); wb.creator = "VINDEX";
const HEAD = { font: { bold: true, color: { argb: "FFFFFFFF" } }, fill: { type: "pattern", pattern: "solid", fgColor: { argb: "FF1C1C22" } } } as const;

// Start here
const s = wb.addWorksheet("Start here", { properties: { tabColor: { argb: "FFFFAA3C" } } });
s.getColumn(1).width = 110;
const lines: [string, any?][] = [
  ["VINDEX: a public record of alleged constitutional violations and breaches of duty and norms by federal officials", { bold: true, size: 16, color: { argb: "FFB8FA3C" } }],
  [""],
  ["Use of this workbook", { bold: true, size: 13 }],
  ["1. The tabs at the bottom hold Violations, Court decisions, Payments, and People & institutions."],
  ["2. Each column may be filtered (for example, so that only \"found by court\" is shown) or sorted with the arrow in its header."],
  ["3. Any name, law or word may be located with Ctrl+F (Windows) or Cmd+F (Mac)."],
  ["4. The \"Open record\" link on each row leads to the full record, with its sources, on the VINDEX website."],
  [""],
  ["What the labels mean", { bold: true, size: 13 }],
  ["Legal status: by whom the conduct has been alleged or found to be a violation. alleged · contested · found by official body · found by court · found by court precedent overruled. Alleged: a named member of Congress, party to a legal proceeding or organization has called the conduct unlawful or improper on the record. Contested: a case on the conduct is currently pending before a federal court."],
  ["Verification: whether the record has been checked. draft · cited · verified. Verified may be set only by a named reviewer."],
  ["Status: whether the conduct continues. ongoing · resolved · contested · ignored."],
  [""],
  ["Every claim rests on an official source. Allegations remain labeled as allegations until a court or official body has ruled."],
  ["This file is a snapshot, rebuilt from the records. It is not legal advice."],
  [""],
  [`Records in this file: ${rows.length}. Generated ${new Date().toISOString().slice(0, 10)}.`, { italic: true, color: { argb: "FF5D5D68" } }],
];
s.getRow(1).height = 34;
lines.forEach(([t, f]) => { const c = s.addRow([t]).getCell(1); c.alignment = { wrapText: true, vertical: "top" }; if (f) c.font = f; });

const TAB: Record<string,string> = { "Violations":"FFE11D48", "Court decisions":"FF7C3AED", "Payments":"FF059669", "People & institutions":"FF2563EB" };
const LEGAL: Record<string,string> = { "found by court":"FF86EFAC", "found by court precedent overruled":"FFC4B5FD", "found by official body":"FFBEF264", "contested":"FFFDE047", "alleged":"FFFDBA74" };
const VER: Record<string,string> = { "verified":"FF86EFAC", "cited":"FFFDE68A", "draft":"FFE4E4E7" };
function sheet(title: string, cols: { header: string; key: string; width: number }[], data: any[]) {
  const ws = wb.addWorksheet(title, { views: [{ state: "frozen", ySplit: 1 }], properties: { tabColor: { argb: TAB[title] } } });
  ws.columns = [...cols, { header: "Open record", key: "link", width: 14 }];
  data.forEach(d => {
    const r = ws.addRow({ ...d, link: { text: "Open record", hyperlink: BASE + encodeURIComponent(d.id) } });
    r.getCell("link").font = { color: { argb: "FF0563C1" }, underline: true };
    r.alignment = { vertical: "top", wrapText: true };
    if (r.number % 2 === 1) r.eachCell({ includeEmpty: true }, c => { c.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFF4F4F5" } }; });
    r.eachCell({ includeEmpty: true }, c => { c.border = { bottom: { style: "hair", color: { argb: "FFE4E4E7" } } }; });
    for (const [key, map] of [["legal", LEGAL], ["ver", VER]] as const) {
      if (!cols.some(c => c.key === key)) continue;
      const c = r.getCell(key); const f = map[String(c.value ?? "")];
      if (f) c.fill = { type: "pattern", pattern: "solid", fgColor: { argb: f } };
    }
  });
  ws.getRow(1).height = 26;
  ws.getRow(1).eachCell(c => { c.font = { bold: true, size: 12, color: { argb: "FFFFFFFF" } }; c.fill = { type: "pattern", pattern: "solid", fgColor: { argb: TAB[title] ?? "FF1C1C22" } }; c.alignment = { vertical: "middle" }; });
  ws.autoFilter = { from: { row: 1, column: 1 }, to: { row: 1, column: ws.columnCount } };
  ws.getColumn("id").hidden = true;
}
const of = (k: string) => [...byId.values()].filter(r => r.kind === k);

sheet("Violations", [
  { header: "id", key: "id", width: 10 }, { header: "Date", key: "date", width: 12 }, { header: "What happened", key: "title", width: 60 },
  { header: "Who acted", key: "who", width: 28 }, { header: "Category", key: "cat", width: 20 }, { header: "Laws involved", key: "laws", width: 34 },
  { header: "Legal status", key: "legal", width: 20 }, { header: "Status", key: "status", width: 12 }, { header: "Verification", key: "ver", width: 12 },
], of("Violation").map(r => ({ id: r.id, date: r.j.date_occurred, title: r.j.title,
  who: (r.j.actors ?? []).filter((a: any) => a.role !== "target").map((a: any) => name(a.actor)).join("; "),
  cat: name(r.j.category ?? "").replace(/^CAT-/, ""), laws: (r.j.provisions ?? []).map(name).join("; "),
  legal: nice(r.j.legal_status), status: nice(r.j.status), ver: r.j.verification?.status })).sort((a, b) => (b.date ?? "").localeCompare(a.date ?? "")));

sheet("Court decisions", [
  { header: "id", key: "id", width: 10 }, { header: "Date", key: "date", width: 12 }, { header: "Case", key: "title", width: 50 },
  { header: "Docket", key: "docket", width: 14 }, { header: "Type", key: "type", width: 16 }, { header: "Summary", key: "sum", width: 80 }, { header: "Verification", key: "ver", width: 12 },
], of("Decision").map(r => ({ id: r.id, date: r.j.decision_date, title: r.j.case_name, docket: r.j.docket_number,
  type: nice(r.j.docket_type), sum: (r.j.summary ?? "").slice(0, 600), ver: r.j.verification?.status })).sort((a, b) => (b.date ?? "").localeCompare(a.date ?? "")));

sheet("Payments", [
  { header: "id", key: "id", width: 10 }, { header: "From", key: "payer", width: 30 }, { header: "To", key: "payee", width: 30 },
  { header: "Amount", key: "amount", width: 16 }, { header: "Currency", key: "cur", width: 9 }, { header: "Period", key: "period", width: 22 },
  { header: "What for", key: "purpose", width: 60 }, { header: "Verification", key: "ver", width: 12 },
], of("Payment").map(r => ({ id: r.id, payer: name(r.j.payer), payee: name(r.j.payee), amount: r.j.amount, cur: r.j.currency,
  period: [r.j.period_start, r.j.period_end].filter(Boolean).join(" to "), purpose: r.j.purpose, ver: r.j.verification?.status })));
wb.getWorksheet("Payments")!.getColumn("amount").numFmt = "#,##0";

sheet("People & institutions", [
  { header: "id", key: "id", width: 10 }, { header: "Name", key: "title", width: 40 }, { header: "Type", key: "type", width: 14 },
  { header: "Office", key: "office", width: 60 },
], of("Actor").map(r => ({ id: r.id, title: r.j.name ?? r.title, type: r.j.actor_type,
  office: (r.j.offices ?? []).map((o: any) => [o.title, o.body].filter(Boolean).join(", ")).join("; ") })).sort((a, b) => a.title.localeCompare(b.title)));

await wb.xlsx.writeFile(out);
console.log("wrote", out, rows.length, "records");

const st = wb.getWorksheet("Start here")!;
st.getCell("A1").fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF0F0F14" } };
st.getCell("A1").alignment = { vertical: "middle", indent: 1 };
for (const r of [3, 9]) st.getCell("A" + r).font = { bold: true, size: 13, color: { argb: "FFE11D48" } };
await wb.xlsx.writeFile(out);
