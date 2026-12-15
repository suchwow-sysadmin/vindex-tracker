import { describe, expect, test } from "bun:test";
import { Database } from "bun:sqlite";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { validateDir } from "../src/validate";
import { buildAll } from "../src/build";

const FIXTURES = join(import.meta.dir, "fixtures", "valid");

async function built() {
  const out = mkdtempSync(join(tmpdir(), "vindex-build-"));
  const { records } = await validateDir(FIXTURES);
  await buildAll(records, out);
  return { out, records };
}

describe("build", () => {
  test("every inline script in the records page parses", async () => {
    const { out } = await built();
    const html = readFileSync(join(out, "vindex.html"), "utf8");
    const scripts = [...html.matchAll(/<script(?![^>]*application\/json)[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
    expect(scripts.length).toBeGreaterThan(0);
    for (const code of scripts) expect(() => new Function(code)).not.toThrow();
  });

  test("a web address in a record renders as an outbound link", async () => {
    const { out } = await built();
    const html = readFileSync(join(out, "vindex.html"), "utf8");
    expect(html).toContain(`v.startsWith("https://")`);
    expect(html).toContain(`target:"_blank",rel:"noopener noreferrer"`);
  });

  test("database holds one row per record and every reference as a link", async () => {
    const { out, records } = await built();
    const db = new Database(join(out, "vindex.db"), { readonly: true });
    const n = db.query("select count(*) as n from records").get() as { n: number };
    expect(n.n).toBe(records.length);
    const vio = records.find((r) => r.kind === "Violation")!;
    const links = db.query("select to_id from links where from_id = ?").all(vio.id) as { to_id: string }[];
    for (const ref of vio.data.sources) expect(links.map((l) => l.to_id)).toContain(ref);
    const row = db.query("select kind, title, status, legal_status from records where id = ?").get(vio.id) as any;
    expect(row).toEqual({ kind: "Violation", title: vio.data.title, status: vio.data.verification.status, legal_status: vio.data.legal_status });
  });

  test("index lists every record id", async () => {
    const { out, records } = await built();
    const md = readFileSync(join(out, "INDEX.md"), "utf8");
    for (const r of records) expect(md).toContain(r.id);
  });

  test("html page carries every record, loads nothing from the network, and escapes markup", async () => {
    const { out, records } = await built();
    const html = readFileSync(join(out, "vindex.html"), "utf8");
    for (const r of records) expect(html).toContain(r.id);
    expect(html).not.toMatch(/<script[^>]+src=/i);
    expect(html).not.toMatch(/<link[^>]+href=["']https?:/i);
    // embedded data must not be able to close the script tag
    const data = html.split('<script id="data" type="application/json">')[1].split("</script>")[0];
    expect(data).not.toContain("<");
  });
});

// Search ranking is checked against the real records: what a reader types, and
// the record that must come first. The ranking code is the same string the page embeds.
import { SEARCH_JS, titleOf } from "../src/build";

describe("record search", async () => {
  const { records } = await validateDir(join(import.meta.dir, "..", "records"));
  const rows = records.map((r) => ({ id: r.id, kind: r.kind, title: titleOf(r), data: r.data }));
  const { search } = new Function(`${SEARCH_JS}; return { search };`)() as {
    search: (rows: unknown[], q: string) => { id: string }[];
  };
  const first = (q: string) => search(rows, q)[0]?.id;

  test.each([
    ["hegseth", "ACT-pete-hegseth"],
    ["Hegseth", "ACT-pete-hegseth"],
    ["p hegseth", "ACT-pete-hegseth"],
    ["Hegseth, Pete", "ACT-pete-hegseth"],
    ["pete hegseth", "ACT-pete-hegseth"],
    ["richardson", "ACT-cardell-k-richardson-sr"],
    ["department of war", "ACT-us-department-of-war"],
    ["Department of War", "ACT-us-department-of-war"],
    ["federal bureau of investigation", "ACT-fbi"],
    ["fbi", "ACT-fbi"],
    ["war", "ACT-us-department-of-war"],
  ])("%p puts %p first", (q, id) => {
    expect(first(q)).toBe(id);
  });

  // Records that name a person as an actor, found from the real data rather than a fixed list.
  const linkedTo = (actorId: string) =>
    rows
      .filter((r) => ((r.data as { actors?: { actor: string }[] }).actors ?? []).some((a) => a.actor === actorId))
      .map((r) => r.id);

  test("a name search lists the person, then every record naming them as an actor", () => {
    const hits = search(rows, "hegseth").map((r) => r.id);
    const linked = linkedTo("ACT-pete-hegseth");
    expect(linked.length).toBeGreaterThan(5);
    expect(hits[0]).toBe("ACT-pete-hegseth");
    expect(new Set(hits.slice(1, 1 + linked.length))).toEqual(new Set(linked));
  });

  test("a person who only mentions the name in passing is not returned", () => {
    const people = search(rows, "hegseth").filter((r) => (r as { kind?: string }).kind === "Actor");
    expect(people.map((r) => r.id)).toEqual(["ACT-pete-hegseth"]);
  });

  test("a record ID inside another record is not a match", () => {
    // ACT-charles-q-brown-jr cites a source whose ID contains "hegseth"; its text never names him.
    const brown = rows.find((r) => r.id === "ACT-charles-q-brown-jr");
    expect(brown).toBeDefined();
    expect(search(rows, "hegseth").map((r) => r.id)).not.toContain("ACT-charles-q-brown-jr");
  });

  test("a short query matches whole words, not letters inside other words", () => {
    const hits = search(rows, "ice");
    expect(hits.length).toBeGreaterThan(0);
    for (const r of hits) expect(JSON.stringify(r)).toMatch(/\bice\b/i);
  });

  test("an empty query returns every record", () => {
    expect(search(rows, "  ").length).toBe(rows.length);
  });
});
