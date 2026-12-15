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

## Before a pull request

Pull requests are not supported by archived repositories. For reference, every change is expected to pass:

```bash
cd tracker
bun install
bun run check
```
