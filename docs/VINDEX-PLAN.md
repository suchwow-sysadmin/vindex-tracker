# VINDEX

A public record of alleged violations of the U.S. Constitution by federal officials, and of alleged breaches of the scope of their duties or of legal, social and similar norms. Each record traces one act from the person who committed it to the law or norm it is said to break. The loophole that permitted the act, and a remedy that would close it, are also identified.

The Supreme Court's emergency "shadow docket" receives the same treatment. A ruling that departs from precedent is recorded alongside the precedent it departs from, with the votes and the dissents.

## Basis for reliance

- **No source, no record.** Every alleged violation must cite at least one source. Any record that does not is rejected by the software.

- **Sources are hashed.** Each source was saved and fingerprinted (SHA-256), so that any copy can be checked against what was cited.

- **Verification is performed by people, not software.** Software checks citations against primary text only: the Constitution, the U.S. Code and the case reports. A record may be marked verified only by a named human reviewer.

- **Allegations are labeled as allegations.** Each record states whether a court or official body has found a violation, or whether the matter remains alleged (called unlawful or improper on the record by a named member of Congress, party to a legal proceeding or organization) or contested (pending before a federal court). The actor's own defense is recorded alongside the claim.

- **No one is listed for doing nothing.** A person appears only when an official record ties that person to an act: as the actor, as the party acted against, or as a party to a case.

- **Readable without the software.** The records are plain text files. They may be read, copied or audited by anyone, and could be taken over intact by an organization.

## Present state

- 844 records: 76 alleged violations, 80 federal court decisions, 28 payments, 145 officials and institutions, 67 laws, 409 sources, 24 loopholes, 13 categories, 1 remediation and 1 break with precedent. Payments are traced from payer to payee through any intermediaries. No record has yet been verified by a human reviewer.

- A validator that rejects any record breaking the rules above, supported by 90 automated tests.

- A citation checker that fetches the primary text of each law and confirms that the quotation matches. All 67 cited laws pass.

- A public, read-only site, a spreadsheet and a database, all rebuilt from the records.

## Roadmap

1. **Foundation** (complete). Data model, evidence rules, citation checking.

2. **Review and growth.** Draft records are promoted to verified by legal reviewers. State law and the military code are added as citable provisions.

3. **Transfer.** Ownership passes to an organization able to maintain the record over the long term.
