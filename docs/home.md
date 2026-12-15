---
title: VINDEX
permalink: /
---

# VINDEX

A public record of alleged violations of the U.S. Constitution by federal officials, and of alleged breaches of the scope of their duties or of legal, social and similar norms. Each record traces one act to the official who did it and the law or norm it is said to break, along with the loophole that allowed it and a fix that would close it.

The name is the Latin root of *vindicate*. A *vindex* was one who asserted a claim or defended a right under law, and the name is used in that sense only.

<div class="cards">
  <a class="card" href="vindex.html"><b>The records</b><span>Searchable by name, law, date or dollar amount. Each record links to the records it cites.</span></a>
  <a class="card" href="vindex.xlsx"><b>The spreadsheet</b><span>Opens in Excel, Google Sheets or Numbers, with no installation required. Every column may be filtered and sorted, and each row links to its full record.</span></a>
  <a class="card" href="GUIDE.html"><b>Definitions</b><span>The meaning of every label and record type.</span></a>
</div>

## Reading a record

Every record carries three labels, which should be read before the claim itself.

| Label | Question answered | Values |
|---|---|---|
| **verification** | Has the record been checked? | draft · cited · verified (*verified* may be set only by a named reviewer) |
| **legal status** | By whom has the conduct been alleged or found to be a violation? | alleged · contested · found by official body · found by court · found by court, precedent later overruled |
| **status** | Is the conduct continuing? | ongoing · resolved · contested · ignored |

A record marked *found by court* or *found by official body* names the ruling or finding on which it rests. Any other record states a claim, which is shown alongside the official's own defense.

*Alleged* means that a named member of Congress, a party to a legal proceeding or a named organization (for example, CREW) has called the conduct unlawful or improper on the record. *Contested* means that the conduct is the subject of a case currently pending before a federal court. The legal citation is supplied by VINDEX; the allegation is the named party's.

## Basis for reliance

- **No source, no record.** Every claim rests on an official source: a statute, a court ruling, a GAO decision, an agency filing or a sworn declaration.
- **Sources are hashed.** Each source was saved and fingerprinted (SHA-256), so that any copy can be checked against what was cited.
- **Verification is performed by people, not software.** Every quoted law is checked by software against its official text. A record may be marked verified only by a named reviewer.
- **Citations follow Bluebook form.** A citation to the Constitution, a statute or a case is assembled from its parts (article, section and clause; title and section; volume, reporter, page and year), and any citation that departs from its parts is rejected by `bun run check`. Citations to court decisions are entered in Bluebook form but are not checked by software. A correctly formed citation identifies the law a record invokes; it is not a finding that the law was broken, and a record remains an allegation unless its legal status states otherwise. A record of a breached norm may carry no legal citation, since a norm is not a law.
- **Allegations remain allegations** until a court or official body has ruled.
- **The other side is recorded.** Every alleged violation includes the official's stated defense, in the official's own words.
- **No one is listed for doing nothing.** A person appears only when an official record ties that person to an act. Victims and private individuals are never tracked.

## The Supreme Court's shadow docket

Emergency rulings receive the same treatment. A ruling that departs from precedent is recorded alongside the precedent it departs from, with the votes and the dissents.

## Direction of the project

1. **Foundation** (complete): the data model, the evidence rules and citation checking.
2. **Review and growth:** draft records are promoted to verified by legal reviewers. State law and the military code are added.
3. **Transfer:** ownership passes to an organization able to maintain the record over the long term.

Further detail is given in [About VINDEX](VINDEX-PLAN.html).

## For contributors

The records are plain text files, one per record, in [`tracker/records/`](https://github.com/suchwow-sysadmin/vindex-tracker/tree/main/tracker/records). Everything on this site is rebuilt from them. The procedure for adding and correcting records is set out in [CONTRIBUTING.md](https://github.com/suchwow-sysadmin/vindex-tracker/blob/main/CONTRIBUTING.md).

## Contact

Inquiries made in good faith, including those from journalists, researchers, legal professionals and congressional staff, are welcome, and assistance is gladly given. Corrections are accepted when accompanied by a source; each is checked against the cited document before any record is changed. Inquiries may be sent to the maintainer, Laura Ryger, at vindex-tracker@protonmail.com.

Messages that do not concern the substance of the record may not receive a reply.
