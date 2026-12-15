# VINDEX

A public record of alleged violations of the U.S. Constitution by federal officials, and of alleged breaches of the scope of their duties or of legal, social and similar norms. Each record traces one act to the official who did it and the law or norm it is said to break, along with the loophole that allowed it and a fix that would close it.

The name is the Latin root of *vindicate*. A *vindex* was one who asserted a claim or defended a right under law, and the name is used in that sense only.

**[All records may be browsed online](https://suchwow-sysadmin.github.io/vindex-tracker/vindex.html)**, with search and filters, and with no download required. The project home page is at [suchwow-sysadmin.github.io/vindex-tracker](https://suchwow-sysadmin.github.io/vindex-tracker/).

This repository contains only publicly documented facts, statements, legal actions and associated activities, accompanied by citations. It has been placed in GitHub's "archive" mode, under which contributions are not accepted. Further updates are unlikely; any that are made will be published here as new tagged releases. This measure is intended to discourage conduct such as the posting of modified copies.

The work may be carried forward by others. A copy may be placed in a new repository, confirmed against the hash of the tagged release, and continued from there. The records are plain text, and every citation is re-checked by the build, so the work can be taken up intact without any change being made here.

The intent is that this index be downloaded, re-verified, and used to support ongoing investigation and research into what has been documented. No claim or conjecture of innocence or guilt is made. There is no association with any other project publicly hosted on this GitHub account.

This documentation has been designed for readers who have not previously used a document repository. The records may be viewed as an Excel workbook, as a SQL database, or interactively, by opening the file `docs/vindex.html` in any web browser. Specific instructions are provided in the guides listed below. Further assistance with troubleshooting or use may be obtained from freely available AI models, such as Meta's Llama or OpenAI's gpt-oss.

This index is offered as a one-time public service. It is large enough to occupy a number of researchers for some time.

The initial public release was made on December 15, 2026. The tagged release, with the hash of the published state, is listed under Releases.

Every claim rests on an official source: a statute, a court ruling, a GAO decision, an agency filing or a sworn declaration. Each source was retrieved and hashed: its exact bytes were run through SHA-256, so that any copy can be checked against what was cited. Allegations remain labeled as allegations until a court or official body has ruled.

- **Purpose and direction of the project:** [docs/VINDEX-PLAN.md](docs/VINDEX-PLAN.md)
- **Definitions of all terms:** [docs/GUIDE.md](docs/GUIDE.md)
- **Every record, with current counts:** [docs/INDEX.md](docs/INDEX.md)

> **Currency of the records:** the records are current as of mid-December 2026.

## Reading the records

**`docs/vindex.html`** opens in any web browser. It is a single file; it works offline and requires no installation or account.

- Any name, law, date or dollar amount may be located with the search box.
- The list may be narrowed with two menus, to one kind of record (alleged violations, court decisions, payments) or to one verification status.
- A record is opened by selecting it. Any ID within a record (such as `PROV-const-art1-s9-c8`) links to that record, and the "referenced by" list at the bottom shows every record that refers back to it.

Every record carries three labels, which should be read before the claim itself:

| Label | Question answered | Values |
|---|---|---|
| **verification** | Has the record been checked? | draft · cited · verified (*verified* may be set only by a named reviewer) |
| **legal status** | By whom has the conduct been alleged or found to be a violation? | alleged · contested · found by official body · found by court · found by court, precedent later overruled |
| **status** | Is the conduct continuing? | ongoing · resolved · contested · ignored |

A record marked *found by court* or *found by official body* names the ruling or finding on which it rests. Any other record states a claim, which is shown alongside the official's own defense.

*Alleged* means that a named member of Congress, a party to a legal proceeding or a named organization (for example, CREW) has called the conduct unlawful or improper on the record. *Contested* means that the conduct is the subject of a case currently pending before a federal court. The legal citation is supplied by VINDEX; the allegation is the named party's.

## The spreadsheet

**[vindex.xlsx](docs/vindex.xlsx)** opens in Excel, Google Sheets or Numbers, with no installation required.

- The use of the workbook is explained in four steps on the **"Start here"** tab.
- Each column may be filtered or sorted with the arrow in its header, for example so that only violations found by a court are shown.
- The **"Open record"** link on each row leads to the full record and its sources on the VINDEX website.

The colors indicate the strength of each claim: green indicates a finding by a court or official body, yellow indicates a contested or cited claim, and orange indicates an allegation.

**The spreadsheet and the database are rebuilt from the records with each update, and any edits made directly to them are overwritten. Edits made in a separate copy, saved with "Save As," are preserved.**

### Where a spreadsheet cannot be downloaded

Other means of access are available.

- **The spreadsheet is safe to open.** It is a plain `.xlsx` file, a format that cannot contain macros or code. It holds text, links and colors only.
- **No download is required.** Every record is shown, with search and filters, on the [records page](https://suchwow-sysadmin.github.io/vindex-tracker/vindex.html).

**For data analysis:** the same records are provided as a database file, `docs/vindex.db`. It holds every record, including all sources and full text, and the links between records. It may be loaded into Excel for Windows through **Data → Get Data → From Other Sources → From ODBC**, using the free SQLite ODBC driver.

## Organization of the repository

```
docs/                  material for readers
  vindex.html          the browser page (generated)
  vindex.db            the database (generated)
  vindex.xlsx          the spreadsheet (generated)
  INDEX.md             every record by type (generated)
  GUIDE.md             definitions and rules
  VINDEX-PLAN.md       one-page overview and roadmap
tracker/               the record itself
  records/             one plain-text file per record, the master copy
    violations/  decisions/  actors/  provisions/  sources/
    loopholes/  remediations/  payments/  categories/  precedent-violations/
  schema/              the rules every record must follow
  src/                 validator, citation checker, page and database builder, Congress import
  test/                tests for all of the above
  TRACKER-CLI-REF.md   technical reference for the data model
```

The text files in `tracker/records/` are the master copy. Everything in `docs/` marked *generated* is rebuilt from them.

## Adding or correcting a record

[Bun](https://bun.sh) is required. Dependencies are installed once:

```bash
cd tracker
bun install
```

1. **The source is obtained first.** No record is accepted without a source. The document is saved, its hash (`shasum -a 256 <file>`) is computed, and a `Source` record is written with the URL, the date of retrieval and the hash.
2. **A similar record** in `tracker/records/` is copied and edited. The file name must be the record's `id` followed by `.yaml`.
3. **The gate is run:**

   ```bash
   bun run check
   ```

   This runs the tests, checks every record against the rules, checks every quoted law against its official text, and rebuilds `docs/`. It must complete without errors before anything is committed.

Other commands, all run from `tracker/`:

| Command | Function |
|---|---|
| `bun run check` | Tests, validation, citation check and build, as one gate |
| `bun run validate` | Checks every record against the rules |
| `bun run cite-check` | Fetches each cited law and confirms that the quoted passage appears in it |
| `bun run build` | Rebuilds `docs/vindex.html`, `docs/INDEX.md` and `docs/vindex.db` |
| `bun run stats` | Counts records by type and verification status |
| `bun run import-congress` | Fills in official details (office, state, district, party) for members of Congress already named in a record. With `--all`, every member is written, but members to whom no record refers are then rejected by `check` |

The Congress data may be refreshed once the 120th Congress is seated (January 3, 2027) with:

```bash
bun src/import-congress.ts --raw <empty-folder> --fetch --retrieved-on YYYY-MM-DD
```

### Rules every record must follow

1. **No source, no record.** Alleged violations, decisions and payments require at least one fetched and hashed source.
2. **Software never marks a record verified.** That status may be set only by a named reviewer.
3. **Quotations are exact.** Every quoted sentence must appear word for word in the cited source.
4. **Findings name their finding.** A record marked *found by court* or *found by official body* must name the ruling or finding. Where a higher court has reversed it, the label is changed and the history is set out in the notes. Where the Supreme Court has since overruled the precedent on which the ruling rested, the record is marked *found by court, precedent later overruled*, and both rulings are named.
5. **The other side is recorded.** Every alleged violation records the official's stated defense, in the official's own words.
6. **No one is listed for doing nothing.** A person or institution receives a record only when another record names them: as an actor (*primary*, *enabling*), as the party acted against (*target*), or as a party to a case. Anyone to whom no record refers is rejected by `bun run check`.
7. **Victims and private individuals are not tracked.** No records are kept for them, and no personal details are recorded.
8. **Unidentified agents are named only by official sources.** An unidentified agent remains a "ghost" record until named in a charging document, court filing or official investigation. No identification is made from photographs, video, facial recognition or tips.
9. **"Unqualified" is stated with its basis:** the statutory requirement, or the official record set against the duties of the office.
10. **Citations follow Bluebook form.** Citations to the Constitution, statutes and cases are assembled from their parts, and any citation that departs from its parts is rejected by `bun run check`. Citations to court decisions are entered in Bluebook form but are not checked by software. A correctly formed citation identifies the law a record invokes; it is not a finding that the law was broken, and a record remains an allegation unless its legal status states otherwise. A record of a breached norm may carry no legal citation, since a norm is not a law.

Every field is described in [tracker/TRACKER-CLI-REF.md](tracker/TRACKER-CLI-REF.md). Prospective contributors should first read [CONTRIBUTING.md](CONTRIBUTING.md).

## Contact

Inquiries made in good faith, including those from journalists, researchers, legal professionals and congressional staff, are welcome, and assistance is gladly given. Corrections are accepted when accompanied by a source; each is checked against the cited document before any record is changed. Inquiries may be sent to the maintainer, Laura Ryger, at vindex-tracker@protonmail.com.

Messages that do not concern the substance of the record may not receive a reply.

## License

All material here, code and records alike, is released under the MIT License (see `LICENSE`). The copyright notice must be retained in any copy, which preserves attribution to VINDEX. VINDEX claims no copyright in the material it quotes: quoted material belongs to its owners, and the government documents quoted in the records are in the public domain.

## Disclaimer

VINDEX organizes public records. It does not constitute legal advice, and a record marked *draft* or *cited* has not been reviewed by a person with legal training.
