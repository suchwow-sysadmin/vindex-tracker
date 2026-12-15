# Contributing to VINDEX

This repository was placed in archive mode upon release, as a safeguard against a range of potentially malicious conduct. Active contribution is currently disabled. The standards below are set out for any continuation of the work.

## Prerequisites

1. **Every record requires a source.** The document is fetched and hashed (`shasum -a 256 <file>`), and the URL, the date of retrieval and the hash are recorded in a `Source` record.
2. **Official sources establish facts.** Statutes, court filings and opinions, GAO and inspector-general reports, the Federal Register, agency statements, congressional records and SEC filings are accepted as establishing facts. Press reports may support a record but are never the sole basis for a fact.
3. **Quotations are exact.** Every quoted sentence must appear word for word in its source, including its punctuation.
4. **Labels are precise.** `found_by_court`, `found_by_court_precedent_overruled` or `found_by_official_body` is used only for an actual standing finding, with `finding_source`. All other records are marked `alleged` (a named member of Congress, party to a legal proceeding or organization has called the conduct unlawful or improper on the record) or `contested` (a case on the conduct is currently pending before a federal court), and the official's own stated defense is recorded in `defense_claimed`.
5. **`verification: verified` is never set by a contributor.** Few, if any, of these matters have been formally investigated or closed in public, and some may never be. Inaccurate characterization is to be avoided.

## People

6. **Anyone listed is associated with an event.** A person or institution appears only when a record names them: as an actor (`primary`, `enabling`), as the party acted against (`target`), or as a party to a case. Anyone to whom no record refers is rejected by the validator.
7. **Identities are not inferred.** An unidentified officer remains an `unidentified` ("ghost") record until named in a charging document, court filing or official investigation. No identification is made from photographs, video, facial recognition, social media, tips or press reports. A mistaken identification can place a person in danger; this rule admits no exceptions.
8. **Victims and private individuals are not tracked.** No records are kept for them, and no personal details are recorded beyond what a record strictly requires.

## The work of others

9. **News articles are cited by URL only; full text and long excerpts are not included.** Permalinks are used. For news articles, only the URL, the date of retrieval and the hash are recorded, together with at most a short quotation containing the name of the person concerned. Article excerpts beyond one or two sentences, and photographs, are not included. Official government documents in the public domain may be included at any length.
10. **VINDEX claims no copyright in quotations.** The terms are set out in the MIT license.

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

## Rules every record must follow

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

Every field is described in [tracker/TRACKER-CLI-REF.md](tracker/TRACKER-CLI-REF.md).

## Before a pull request

Pull requests are not supported by archived repositories. For reference, every change is expected to pass:

```bash
cd tracker
bun install
bun run check
```
