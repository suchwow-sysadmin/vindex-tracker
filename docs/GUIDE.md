# VINDEX guide

VINDEX is a record of alleged violations of the U.S. Constitution by federal officials, and of alleged breaches of the scope of their duties or of legal, social and similar norms. Each record traces one act to the official who did it and the law or norm it is said to break, along with the loophole that allowed it and a fix that would close it.

Every term used in the records is defined in this guide. The full list of records is given in [INDEX.md](INDEX.md).

## Means of access

- **`vindex.html`** opens in any web browser. It is a single file that works offline. A name, law or date may be located with its search box, the list may be filtered by record type with its menus, and every linked ID leads to the record it refers to.

- **For spreadsheet-style questions, `vindex.xlsx`** opens in Excel, Google Sheets, or Numbers, with no additional installation. It contains tabs for alleged violations, court decisions, payments, and people and institutions. Every column may be filtered or sorted, and each row has an "Open record" link to the full record in `vindex.html`. The same data is also in `vindex.db`, a SQLite database with two tables: `records` holds one row per record, and `links` holds one row per reference between records. For example, every record that cites the Foreign Emoluments Clause appears in `links` as a row whose `to_id` is `PROV-const-art1-s9-c8`.

- **The master copy is the text files** in `tracker/records/`, one file per record. The page, the database and the index are all rebuilt from those files with `bun run build`. Changes are made in the text files, never in the database, because the database is rebuilt from them.

## Record types

| Type | ID starts with | What it is |
|---|---|---|
| Violation | `VIO-` | One alleged act by an official, with its date, the people involved, the laws it is said to break, and the sources. |
| Category | `CAT-` | The kind of alleged violation, such as emoluments or impoundment. |
| Person or institution | `ACT-` | An officeholder, or a body such as the executive branch or DOGE. An *unidentified* actor (a "ghost") is an agent who acted in a recorded incident but hasn't been named by any official source. |
| Law | `PROV-` | A constitutional clause, statute, or court case, with a passage quoted from the official text. |
| Loophole | `LOOP-` | The gap in the law that permitted the act. |
| Fix | `REM-` | A proposed change that would close a loophole: an amendment, a law, a regulation, or a court rule. |
| Court decision | `DEC-` | A ruling by any federal court, including Supreme Court emergency ("shadow docket") orders, with the votes and dissents. |
| Break with precedent | `PV-` | A ruling recorded next to the earlier precedent it departs from. |
| Payment | `PAY-` | Money moving from a payer to a payee, through any intermediaries, with the amount where it is known. |
| Source | `SRC-` | A document on which records rest, such as a law, a court filing or an official page, with the date of retrieval and its hash. |

## The three labels on every alleged violation

Each alleged violation carries three separate labels, because they answer different questions.

**1. Has the record been checked?** (`verification`)

- **draft**: written but not yet checked. It is a lead, not a finding.
- **cited**: the quoted law has been confirmed by software to match the official text, or the source has been retrieved and hashed.
- **verified**: the record has been checked by a named human reviewer. This status is never set by software.

**2. By whom has the conduct been alleged or found to be a violation?** (`legal_status`)

- **alleged**: a named member of Congress, a party to a legal proceeding or a named organization (for example, CREW) has called the conduct unlawful or improper on the record. No court or official body has ruled on it. The legal citation is supplied by VINDEX; the allegation is the named party's.
- **contested**: the conduct is the subject of a case currently pending before a federal court.
- **found by official body**: a violation has been found by an inspector general, the GAO, an ethics office or a similar body. The record must name that finding.
- **found by court**: the conduct has been ruled a violation by a court. The record must name that ruling.
- **found by court, precedent later overruled**: a court ruled the conduct unlawful under the precedent that controlled when it occurred, and the Supreme Court later overruled that precedent. The record names both rulings.

**3. Is the conduct continuing?** (`status`)

- **ongoing**: the conduct continues.
- **resolved**: the conduct has stopped or been reversed.
- **contested**: whether the conduct continues is itself disputed.
- **ignored**: a ruling or finding against the conduct has not been acted upon.

## Other terms

- **Severity**: critical, high, medium, or low. This is the recorder's assessment of the seriousness of the act, and may be revised by a reviewer.

- **Primary or enabling actor**: the primary actor committed the act. An enabling actor made it possible, for example by carrying out an order.

- **Defense claimed**: the official's own stated justification. It is recorded alongside every allegation, so that both sides are shown.

- **Loophole type**: the kind of rule in which the gap lies. *Constitutional* means the Constitution's text, *statutory* means a law Congress passed, *procedural* means court or agency procedure, and *norm* means a custom that was never written down.

- **Fix difficulty**: the lightest change that would close the loophole, from hardest to easiest. In order: a constitutional amendment, new legislation, a regulation, or a norm.

- **Payment basis**: the means by which a payment is known. In order from strongest to weakest: an official disclosure, a court record, a news report, or an allegation.

- **Shadow docket**: Supreme Court orders issued on an emergency basis, usually without full briefing or oral argument, and often without an explanation.

- **Hashed** (`content_sha256`): the source's exact bytes, as retrieved, were run through SHA-256 to produce a 64-character code. A copy produces the same code only if it is the same document, byte for byte; a document altered after retrieval produces a different code.

## Categories

| Category | Focus |
|---|---|
| Court Defiance | Explicit ignoring of injunctions |
| Due Process | Deportations without hearings, asset seizures |
| Emoluments Clause | Foreign payments, business dealings |
| Impoundment | Refusing to spend appropriated funds |
| Recess Appointments | Circumventing Senate confirmation |
| Separation of Powers | Executive usurping legislative or judicial authority |
| Shadow Docket Abuse | Emergency rulings without briefing |
| DOGE / Unelected Authority | Unelected private citizens exercising executive authority over federal agencies |
| Ghost Agents / Unidentified Federal Agents | Federal agents using force or making arrests without identifying themselves or being identified afterward |

## The rules

1. **No source, no record.** Any alleged violation that does not cite a source is rejected by the software.
2. **Software never marks a record verified.** That status may be set only by a named reviewer.
3. **Allegations remain labeled as allegations** until a court or official body has ruled.
4. **No one is listed for doing nothing.** A person or institution has a record only when a violation, decision, payment or other record names them, as the actor, as the party acted against (*target*), or as a party to a case. Any person to whom no record refers is rejected by the software.
5. **Victims are never named,** and private individuals are not tracked. Only officials are tracked.
6. **Unidentified agents are named only by official sources.** An unidentified agent is linked to a real person only when named in a charging document, court filing or official investigation, and never on the basis of photographs, video, facial recognition or tips.
7. **Quoted material belongs to its owners.** VINDEX claims no copyright in what it quotes. News sources are recorded by URL, date and hash only; no copies of articles are kept.
