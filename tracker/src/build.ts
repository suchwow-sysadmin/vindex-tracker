import { Database } from "bun:sqlite";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { Rec } from "./validate";

/** Plain-language names for each record type, in the order readers meet them. */
export const KINDS: [kind: string, plural: string, blurb: string][] = [
  ["Violation", "Alleged", "An act by an official, traced to the law it is said to break."],
  ["Category", "Categories", "The kind of alleged violation: emoluments, impoundment, and so on."],
  ["Actor", "People and institutions", "Officeholders and the bodies they act through."],
  ["Provision", "Laws", "Constitutional clauses, statutes and cases, quoted from the primary text."],
  ["Loophole", "Loopholes", "The gap in the law that let the act happen."],
  ["Remediation", "Fixes", "A proposed change that would close a loophole."],
  ["Decision", "Court decisions", "Court rulings, including Supreme Court emergency orders."],
  ["Payment", "Payments", "Money moving from a payer to a payee, through any intermediaries."],
  ["Source", "Sources", "The documents everything rests on, hashed when retrieved."],
];

const ID_RE = /^(CAT|VIO|LOOP|REM|DEC|ACT|PROV|SRC|PAY)-[a-z0-9]+(-[a-z0-9]+)*$/;

export function titleOf(r: Rec): string {
  const d = r.data ?? {};
  return String(d.title ?? d.name ?? d.case_name ?? d.citation ?? r.id);
}

function linksOf(value: unknown, field: string, out: [string, string][]) {
  if (typeof value === "string") { if (ID_RE.test(value)) out.push([field, value]); }
  else if (Array.isArray(value)) value.forEach((v) => linksOf(v, field, out));
  else if (value && typeof value === "object") for (const [k, v] of Object.entries(value)) linksOf(v, field || k, out);
}

function refs(r: Rec): [string, string][] {
  const out: [string, string][] = [];
  for (const [k, v] of Object.entries(r.data ?? {})) if (k !== "id") linksOf(v, k, out);
  return out;
}

export function buildDb(records: Rec[], path: string) {
  rmSync(path, { force: true });
  const db = new Database(path, { create: true });
  db.run(`create table records (id text primary key, kind text not null, title text not null,
    status text, legal_status text, date text, file text not null, json text not null)`);
  db.run(`create table links (from_id text not null, field text not null, to_id text not null)`);
  db.run(`create index links_to on links(to_id)`);
  const rec = db.prepare("insert into records values (?,?,?,?,?,?,?,?)");
  const link = db.prepare("insert into links values (?,?,?)");
  db.transaction(() => {
    for (const r of records) {
      const d = r.data ?? {};
      rec.run(r.id, r.kind, titleOf(r), d.verification?.status ?? null, d.legal_status ?? null,
        d.date_occurred ?? d.decision_date ?? d.date ?? d.published_on ?? null, r.file, JSON.stringify(d));
      for (const [field, to] of refs(r)) link.run(r.id, field, to);
    }
  })();
  db.close();
}

export function buildIndex(records: Rec[]): string {
  const byKind = (k: string) => records.filter((r) => r.kind === k).sort((a, b) => a.id.localeCompare(b.id));
  const lines = [
    "# VINDEX index",
    "",
    "Generated from the records by `bun run build`. Don't edit this file by hand; edit the records and rebuild.",
    "Definitions of every term are in [GUIDE.md](GUIDE.md).",
    "",
  ];
  for (const [k, plural, blurb] of KINDS) {
    const rs = byKind(k);
    if (!rs.length) continue;
    lines.push(`## ${plural}`, "", blurb, "");
    for (const r of rs) {
      const d = r.data;
      const extra = k === "Category" ? ` — ${d.focus}`
        : k === "Violation" ? ` — ${d.date_occurred}, ${d.legal_status}`
        : k === "Actor" && d.offices?.[0] ? ` — ${d.offices[0].title}`
        : k === "Provision" ? ` — ${d.citation}` : "";
      lines.push(`- \`${r.id}\` ${titleOf(r)}${extra} _(${d.verification?.status ?? "no status"})_`);
    }
    lines.push("");
  }
  return lines.join("\n");
}

/**
 * Search for the record browser, as plain JavaScript: the page embeds this string and the
 * tests run the same string. Records whose name matches come first (exact name, then every
 * word of the query starting a word of the name, so "hegseth", "p hegseth" and
 * "Hegseth, Pete" all find Pete Hegseth), then office titles and citations, then every other
 * record that mentions all the query's words. A record that names a matched person as an actor
 * comes right after that person. People match only by name or office, never by a passing
 * mention, and record IDs quoted inside another record are not searched. People and
 * institutions lead among equals.
 */
export const SEARCH_JS = String.raw`
const KIND_ORDER=["Actor","Violation","Category","Provision","Loophole","Remediation","Decision","Payment","Source"];
function norm(s){return String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[^a-z0-9]+/g," ").trim()}
function words(s){return s?s.split(" "):[]}
function prefixAll(ws,toks){return toks.every(t=>ws.some(w=>t.length===1||t.length>3?w.startsWith(t):w===t))}
const PREP=new WeakMap();
function prep(r){
  let p=PREP.get(r);if(p)return p;
  const d=r.data||{},t=norm(r.title);
  const alt=norm([].concat((d.offices||[]).map(o=>(o.title||"")+" "+(o.body||"")),d.citation||"",d.case_name||"").join(" "));
  p={t,tw:words(t),aw:words(alt),id:norm(r.id.replace(/^[A-Z]+-/,"")),all:norm(JSON.stringify(r).replace(/\b[A-Z]{2,4}-[a-z0-9][a-z0-9-]*/g," ")),links:[].concat(d.actors||[]).map(a=>a&&a.actor).filter(Boolean)};PREP.set(r,p);return p;
}
function score(r,q,toks,named){
  const p=prep(r);let s=-1;
  if(p.t===q||p.id===q)s=1000;
  else if(prefixAll(p.tw,toks))s=500;
  else if(q.length>3&&p.t.includes(q))s=400;
  else if(prefixAll(p.aw,toks))s=250;
  else{const long=toks.filter(t=>t.length>1);const a=" "+p.all+" ";if(long.length&&long.every(t=>a.includes(" "+t+(t.length<4?" ":""))))s=0}
  if(s===0&&r.kind==="Actor")s=-1;
  if(named&&s<520&&p.links.some(a=>named.has(a)))s=520;
  if(s>=250&&r.kind==="Actor")s+=50;
  return s;
}
function search(rows,query){
  const q=norm(query),toks=words(q);
  if(!toks.length)return rows.slice();
  const named=new Set(rows.filter(r=>r.kind==="Actor"&&score(r,q,toks)>=500).map(r=>r.id));
  return rows.map(r=>[score(r,q,toks,named),r]).filter(x=>x[0]>=0)
    .sort((a,b)=>b[0]-a[0]||KIND_ORDER.indexOf(a[1].kind)-KIND_ORDER.indexOf(b[1].kind)||a[1].title.localeCompare(b[1].title))
    .map(x=>x[1]);
}
`;

export function buildHtml(records: Rec[]): string {
  const data = records.map((r) => ({ id: r.id, kind: r.kind, title: titleOf(r), data: r.data }));
  // Escape every "<" so the embedded data can never close the script tag.
  const json = JSON.stringify({ kinds: KINDS, records: data }).replace(/</g, "\\u003c");
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>VINDEX Record Browser</title>
<script>try{var t=localStorage.getItem("vindex-theme");if(t)document.documentElement.dataset.theme=t}catch(e){}</script>
<style>
:root{--bg:#f7f7fa;--fg:#282a36;--muted:#5c6070;--line:#e1e1e8;--card:#fff;--accent:#a3226e;--draft:#8a4b00;--cited:#6a3fc0;--verified:#1e6b3c}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]){--bg:#282a36;--fg:#f8f8f2;--muted:#9aa5ce;--line:#44475a;--card:#323544;--accent:#ff79c6;--draft:#ffb86c;--cited:#bd93f9;--verified:#50fa7b}}
:root[data-theme="dark"]{--bg:#282a36;--fg:#f8f8f2;--muted:#9aa5ce;--line:#44475a;--card:#323544;--accent:#ff79c6;--draft:#ffb86c;--cited:#bd93f9;--verified:#50fa7b}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--fg);font:16px/1.5 system-ui,-apple-system,Segoe UI,sans-serif}
.site{border-bottom:1px solid var(--line)}.nav{max-width:1100px;margin:auto;padding:14px 16px;display:flex;flex-wrap:wrap;gap:6px 22px;align-items:baseline}.brand{font-weight:700;letter-spacing:.08em;color:var(--fg);text-decoration:none;margin-right:auto}nav a{color:var(--muted);text-decoration:none;font-size:15px}nav a:hover,nav a.on{color:var(--accent)}
.intro{padding:16px 16px 8px;max-width:1100px;margin:auto}h1{margin:0;font-size:24px}.intro p{margin:4px 0 0;color:var(--muted)}
.bar{display:flex;flex-wrap:wrap;gap:8px;padding:8px 16px;max-width:1100px;margin:auto}
input,select{font:inherit;padding:8px 10px;border:1px solid var(--line);border-radius:8px;background:var(--card);color:var(--fg)}input{flex:1 1 240px}
main{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.3fr);gap:16px;padding:8px 16px 40px;max-width:1100px;margin:auto}
@media (max-width:760px){main{grid-template-columns:1fr}#detail{position:static;max-height:none;overflow:visible}}
ul{list-style:none;margin:0;padding:0}li button{all:unset;display:block;width:100%;box-sizing:border-box;cursor:pointer;padding:10px 12px;border-bottom:1px solid var(--line)}
li button:hover,li button[aria-current]{background:var(--card)}.k{color:var(--muted);font-size:13px}
.badge{font-size:12px;padding:1px 6px;border-radius:6px;border:1px solid currentColor;margin-left:6px}
.draft{color:var(--draft)}.cited{color:var(--cited)}.verified{color:var(--verified)}
#detail{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:16px;align-self:start;position:sticky;top:12px;max-height:calc(100vh - 24px);overflow-y:auto;overscroll-behavior:contain;overflow-wrap:anywhere}
#detail h2{margin:0 0 4px;font-size:20px}dl{margin:12px 0 0}dt{font-weight:600;margin-top:10px;font-size:14px;color:var(--muted)}dd{margin:2px 0 0}
.theme{font:inherit;font-size:14px;background:none;border:1px solid var(--line);border-radius:6px;color:var(--muted);padding:2px 10px;cursor:pointer}.theme:hover{color:var(--accent);border-color:var(--accent)}a{color:var(--accent);cursor:pointer}.count{color:var(--muted);padding:0 16px;max-width:1100px;margin:auto;font-size:14px}
@media print{:root,:root[data-theme]{--bg:#fff;--fg:#000;--muted:#333;--line:#bbb;--card:#fff;--accent:#000;--draft:#000;--cited:#000;--verified:#000}.site,.bar,#list,.count{display:none}main{display:block}#detail{position:static;border:0;padding:0;max-height:none;overflow:visible}}
</style></head><body>
<header class="site"><div class="nav"><a class="brand" href="./">VINDEX</a><nav><a href="vindex.html" class="on">Browse records</a> · <a href="vindex.xlsx">Spreadsheet</a> · <a href="GUIDE.html">Guide</a> · <a href="INDEX.html">All records</a> · <a href="VINDEX-PLAN.html">About</a></nav><button id="theme" class="theme" type="button">Light mode</button></div></header>
<div class="intro"><h1>Browse records</h1><p>Every record in the tracker. A record is opened by selecting it; any linked ID leads to the record it refers to.</p></div>
<div class="bar"><input id="q" type="search" placeholder="Names, laws, dates or any other term" aria-label="Search">
<select id="kind" aria-label="Record type"><option value="">All types</option></select>
<select id="status" aria-label="Verification"><option value="">Any verification</option><option>draft</option><option>cited</option><option>verified</option></select></div>
<p class="count" id="count"></p>
<main><ul id="list"></ul><section id="detail"><p class="k">A record may be selected from the list.</p></section></main>
<script id="data" type="application/json">${json}</script>
<script>
const {kinds,records}=JSON.parse(document.getElementById("data").textContent);
const byId=new Map(records.map(r=>[r.id,r]));const label=Object.fromEntries(kinds.map(k=>[k[0],k[1]]));
const ID=/^(CAT|VIO|LOOP|REM|DEC|ACT|PROV|SRC|PAY)-[a-z0-9]+(-[a-z0-9]+)*$/;
const el=(t,a={},...c)=>{const e=document.createElement(t);for(const[k,v]of Object.entries(a))k==="class"?e.className=v:e.setAttribute(k,v);for(const x of c)e.append(x);return e};
const kindSel=document.getElementById("kind");for(const[k,p]of kinds)kindSel.append(el("option",{value:k},p));
const text=r=>JSON.stringify(r).toLowerCase();
${SEARCH_JS}
function badge(s){return s?el("span",{class:"badge "+s},s):""}
function value(v){
  if(typeof v==="string"&&ID.test(v)&&byId.has(v)){const a=el("a",{href:"#"+v},v);return a}
  if(typeof v==="string"&&(v.startsWith("https://")||v.startsWith("http://"))&&!v.includes(" "))return el("a",{href:v,target:"_blank",rel:"noopener noreferrer"},v);
  if(Array.isArray(v)){const u=el("ul");for(const x of v)u.append(el("li",{},value(x)));return u}
  if(v&&typeof v==="object"){const d=el("dl");for(const[k,x]of Object.entries(v)){d.append(el("dt",{},k.replace(/_/g," ")),el("dd",{},value(x)))}return d}
  return document.createTextNode(String(v));
}
function show(id){
  const r=byId.get(id);const d=document.getElementById("detail");d.replaceChildren();if(!r)return;
  d.append(el("p",{class:"k"},label[r.kind]||r.kind," · ",r.id),el("h2",{},r.title,badge(r.data.verification&&r.data.verification.status)));
  const dl=el("dl");for(const[k,v]of Object.entries(r.data)){if(["kind","id"].includes(k))continue;dl.append(el("dt",{},k.replace(/_/g," ")),el("dd",{},value(v)))}
  const back=records.filter(x=>x.id!==id&&text(x.data).includes('"'+id.toLowerCase()+'"'));
  if(back.length){const u=el("ul");for(const x of back)u.append(el("li",{},value(x.id)," ",x.title));dl.append(el("dt",{},"referenced by"),el("dd",{},u))}
  d.append(dl);for(const b of document.querySelectorAll("#list button"))b.toggleAttribute("aria-current",b.dataset.id===id);
}
function render(){
  const q=document.getElementById("q").value,k=kindSel.value,s=document.getElementById("status").value;
  const hits=search(records,q).filter(r=>(!k||r.kind===k)&&(!s||(r.data.verification&&r.data.verification.status)===s));
  const list=document.getElementById("list");list.replaceChildren();
  for(const r of hits){const b=el("button",{"data-id":r.id},el("div",{},r.title,badge(r.data.verification&&r.data.verification.status)),el("div",{class:"k"},(label[r.kind]||r.kind)+" · "+r.id));b.onclick=()=>{location.hash=r.id};list.append(el("li",{},b))}
  document.getElementById("count").textContent=hits.length+" of "+records.length+" records";
}
for(const id of["q","kind","status"])document.getElementById(id).addEventListener("input",render);
addEventListener("hashchange",()=>show(decodeURIComponent(location.hash.slice(1))));
render();if(location.hash)show(decodeURIComponent(location.hash.slice(1)));
</script><script>(function(){var b=document.getElementById("theme"),r=document.documentElement;function cur(){return r.dataset.theme||(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light")}function lab(){var n=cur()==="dark"?"light":"dark";b.textContent=n==="light"?"Light mode":"Dark mode";b.setAttribute("aria-label","Switch to "+n+" mode")}b.onclick=function(){var n=cur()==="dark"?"light":"dark";r.dataset.theme=n;try{localStorage.setItem("vindex-theme",n)}catch(e){}lab()};lab()})();</script></body></html>
`;
}

export async function buildAll(records: Rec[], outDir: string) {
  mkdirSync(outDir, { recursive: true });
  buildDb(records, join(outDir, "vindex.db"));
  writeFileSync(join(outDir, "INDEX.md"), buildIndex(records));
  writeFileSync(join(outDir, "vindex.html"), buildHtml(records));
}
