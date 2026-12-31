---
title: "CSVS v7: What Changed Between Versions"
date: "2026-12-31"
description: "How Cryptographically Self-Verifying Systems went from detecting tampering to naming who is responsible, and what versions 5, 6 and 7 of the paper changed"
excerpt: "CSVS started as a way to detect tampering in systems you don't trust. It now also says who is responsible. This is what changed along the way, up to version 7."
---

[Version 7](https://doi.org/10.5281/zenodo.25849380) of the paper on Cryptographically Self-Verifying Systems (CSVS) is out, together with `csvs-seal` 7.0.0, its reference implementation. This article goes through what changed from one version to the next.

If you're new to CSVS, start with the [introduction](/writings/cryptographically-self-verifying-systems/). In short: a researcher sends a sealed vulnerability report through a platform that can't read it, and the program that receives it has to publish it by a deadline. Afterwards, anyone can check what happened.

## At a Glance

| Version | Date | Main change |
| --- | --- | --- |
| [1](https://doi.org/10.5281/zenodo.18331269), [2](https://doi.org/10.5281/zenodo.18371761) and [3](https://doi.org/10.5281/zenodo.18876955) | January to March 2026 | The original idea: a backend that can't read what it stores, and evidence that anyone can verify |
| [5](https://doi.org/10.5281/zenodo.25844168) | December 2026 | A public judge that names who is responsible, and the first release of `csvs-seal` |
| [6](https://doi.org/10.5281/zenodo.25845994) | December 2026 | Signed deadlines and a public record cosigned by witnesses |
| [7](https://doi.org/10.5281/zenodo.25849380) | December 2026 | Receipts that say who they are for, and stricter rules for what counts as evidence |

Between versions 3 and 5 there was also a draft, in October, that wasn't published on Zenodo.

## From the Early Versions to Version 5

The first versions answered one question: was this altered? Version 5 added a second one: **who is responsible?**

**A public judge.** It's a deterministic procedure that takes the evidence and names the party that deviated. Anyone can run it, and it has to meet two conditions: it never blames someone who followed the protocol, and it always reaches a verdict when a filed report isn't opened by its deadline.

**Less trust in the program.** Version 2 assumed that whoever held the key would decrypt correctly. Since version 5, falsely claiming that a report "doesn't decrypt" has consequences.

**Stronger cryptography.** These changes come from the October draft:

- The signature covers the encrypted body too. Before, it could be corrupted without leaving evidence of who did it.
- HPKE, a standard, replaced a construction of my own.
- The commitment to the content is blinded, so nobody can confirm a guess by hashing it.
- Each field of a report can be opened separately.

**Code that can be run.** The code of version 2 used classical cryptography as a placeholder. `csvs-seal` implements the whole protocol with post-quantum algorithms: ML-KEM-768 and ML-DSA-65.

## From Version 5 to Version 6

Version 6 is mostly about time and evidence: when something is due, where that's written down, and who handed in each piece.

**Evidence has to be signed.** To refute a false rejection, researchers can keep the random values they used to seal the report, called *coins*. In version 5 they weren't signed, so anybody could hand in random ones and get an honest researcher blamed. Now they only count in a notice signed by the researcher.

**The deadline is in signed data.** Version 5 took the publication date as an input to the judge. Since version 6, it's the latest of these:

- The date the researcher requested, which is under their signature
- The filing date plus the minimum embargo, which the program published along with its key
- Any extension, valid only if both sides signed it

**A public record replaces timestamps as proof of publication.** A timestamp proves that something existed on a certain date, but not that it was published, and it can't prove that something is missing. That last part is needed to say "the program never answered".

| | Dates it | Publishes it | Proves it's missing |
| --- | --- | --- | --- |
| RFC 3161 timestamp | Yes | No | No |
| Sigstore Rekor v2 | No | Yes | No |
| OpenTimestamps | Yes | No | No |
| Public blockchain | Yes | Yes | Yes |
| CSVS public record | Yes | Yes | Yes |

The record is an append-only log whose operator isn't trusted. Each state counts only if enough independent witnesses sign it. Timestamps are still used, but only to establish who was first.

**A refused report can still be filed.** In version 5, no receipt meant no verdict. Now, if the platform refuses a report, the researcher publishes the sealed report in the record and the clock starts running.

**Silence has one name.** If the program never answered, version 5 said "the program or the platform". Version 6 says the program, because it has a way to complain in time when the platform doesn't deliver.

## From Version 6 to Version 7

Version 7 keeps the same design and tightens the rules about what each party can post, and when.

**Receipts say who they are for.** In version 6, a platform could issue a receipt under another program's name and withhold the report. The program ignored the receipt because it wasn't addressed to it, the judge counted it anyway, and the program was blamed for its silence. Receipts now carry the fingerprint of the program's key and the context, and the researcher, the program and the judge all apply the same check.

**"Duplicate" waits until both reports are open.** The program can declare that a report repeats an earlier one. If it says so while the earlier one is still sealed, it reveals something about its content: a platform could submit a guess of its own and have it confirmed. That statement is now published only when both reports are open.

**Junk doesn't count as an answer.** When a program complains that a report is missing, the platform has to publish it. In `csvs-seal` 6.0.0, a junk entry posted by anyone counted as that answer, which kept an honest platform from giving the real one. Now only a valid report counts.

**Malformed entries don't stop the judge.** The record accepts entries from anyone, so some will be malformed. In 6.0.0, some of them made the judge fail instead of giving a verdict. Now a malformed receipt is ignored, and a malformed rejection counts against the program that signed it.

**The paper says where the researcher's key travels.** It goes next to the report, and is checked against the fingerprint in the signed data.

The first two are changes to the protocol. The next two only affected the implementation.

## Compatibility

| Upgrade | Sealed reports | Receipts |
| --- | --- | --- |
| 5 to 6 | Not compatible | Not compatible |
| 6 to 7 | Compatible | Not compatible |

Version 7 keeps the protocol name `CSVS-v6`, because sealed reports and key fingerprints don't change.

Two commands do change. `submit` now requires the platform's public key and, if the receipt doesn't check, files the report itself. `duplicate` requires access to the public record.

## How It's Tested Now

`csvs-seal matrix` combines every behavior of every party: 7 of the researcher, 8 of the platform and 13 of the program. That's 728 runs. In each one, a stranger also posts forged evidence and, since version 7, a junk filing.

| Result | Runs |
| --- | --- |
| One party named | 703 |
| Two possible parties named | 13 |
| Report opened correctly, nobody blamed | 12 |

No honest party is blamed in any of them. It's a test and not a proof: it only covers the behaviors on the list. The proofs are in the paper.

```bash
git clone https://github.com/juanrodriguezmonti/csvs
cd csvs
pip install .

csvs-seal demo          # a complete disclosure, offline
csvs-seal attack-demo   # the 26 rows of the attack table, run live
csvs-seal matrix        # the 728 combinations
```

## What Hasn't Changed

- **One dispute stays open.** If the program says the report doesn't decrypt and the researcher didn't keep their coins, public evidence only allows saying "one of the two". Those are the 13 runs in the table.
- **The program's key has to be authentic.** If the platform gives you its own key as if it were the program's, it can read the report. Check the fingerprint through another channel.
- **A leak can't be detected.** If the program reads the report and passes it on, the protocol doesn't notice.
- **The public record needs honest witnesses**, and an operator that keeps accepting entries.
- **It's a research implementation.** Nobody has audited it, so don't use it for reports that matter.

## Paper and Code

- **Paper, version 7**: [doi:10.5281/zenodo.25849380](https://doi.org/10.5281/zenodo.25849380). Appendix C lists the changes from versions 5 and 6.
- **Code**: [github.com/juanrodriguezmonti/csvs](https://github.com/juanrodriguezmonti/csvs), under the MIT license, with the full [changelog](https://github.com/juanrodriguezmonti/csvs/blob/main/CHANGELOG.md).
- **Email**: [juanrodriguezmonti@proton.me](mailto:juanrodriguezmonti@proton.me)
