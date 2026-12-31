---
title: "CSVS v6: Who Broke the Agreement?"
date: "2026-12-31"
description: "Version 6 of Cryptographically Self-Verifying Systems fixes an error that let anyone frame an honest researcher, and adds deadlines and a public record that no single party controls"
excerpt: "A security protocol of mine had a written proof, a passing test suite and a table of attacks. It also let anybody get an honest person blamed. This is how it happened, and what version 6 does about it."
---

I've published [version 6](https://doi.org/10.5281/zenodo.25845994) of the paper on Cryptographically Self-Verifying Systems (CSVS), together with `csvs-seal` 6.0.0, its reference implementation.

If you're new to CSVS, the [introduction](/writings/cryptographically-self-verifying-systems/) explains the whole idea. In short: a researcher sends a sealed vulnerability report through a platform that can't read it, and the program that receives it has to publish it by a deadline. Afterwards, anyone can check what happened.

This article is about the hardest part, which is deciding **who is responsible when something goes wrong**.

## The Judge

Detecting that a report was altered or never published isn't enough. The researcher says the program ignored them. The program says the report never arrived. The platform says it delivered everything. Somebody is lying, and each of them holds part of the evidence.

CSVS includes a public judge: a deterministic procedure that takes the evidence and names the party that deviated. Since anyone can run it, nobody has to trust whoever does. It has to meet two conditions:

- **Fairness**: it never blames someone who followed the protocol.
- **Completeness**: if a report was filed and wasn't opened by its deadline, it names someone.

Version 5 had a proof of both. The proof of the first one was wrong.

## The Error in Version 5

When a program receives a report, it can answer that it doesn't decrypt. That may be true, or it may be an excuse. To defend themselves, researchers can keep the random values they used to seal the report, called *coins*. With them, the judge repeats the operation:

- If the result matches the report, the report was fine and the program lied.
- If it doesn't match, the researcher is handing in false evidence, and is blamed.

It looks reasonable. The problem is in a detail: in version 5, the coins weren't signed. The judge couldn't tell who had handed them in.

So a dishonest program could reject a valid report, and then the program itself, or anybody else, could hand in random numbers and get a verdict against the researcher. The mechanism that existed to defend them was the way to frame them.

In version 6, coins only count if they come in a notice signed by the researcher. Unsigned ones are ignored.

## Why Nothing Caught It

This is what I find most useful about the whole episode. The error survived three controls:

1. **A written proof.** It took for granted that the coins came from the researcher.
2. **A test suite.** All of it passed.
3. **A table of simulated attacks.** Every one of them ended as expected.

The three had been built around the same question: what would a dishonest party do? None asked **who hands the evidence to the judge**. When all your controls come from the same question, they share the same blind spot.

That's why version 6 adds a different kind of test. Instead of trying attacks one at a time, it combines every behavior of every party: 7 of the researcher, 8 of the platform and 13 of the program. That's 728 runs, and in every one of them a stranger also posts forged evidence.

| Result | Runs |
| --- | --- |
| One party named | 703 |
| Two possible parties named | 13 |
| Report opened correctly, nobody blamed | 12 |

No honest party is blamed in any of them. And to check that the test is able to fail, there are three controls that undo one rule at a time. One of them accepts unsigned coins again, and the test reports an honest party blamed.

It's still a test and not a proof: it only covers the behaviors on the list.

## Three More Problems

### The deadline wasn't written anywhere

In version 5, the judge received the publication date as one more piece of input. A program that never published could always answer "it's not time yet".

Now the deadline is the latest of these dates:

- The one the researcher requested, which is under their signature
- The filing date plus the minimum embargo, which the program published along with its key
- Any extension, valid only if **both** signed it

The researcher can't force the publication of a vulnerability tomorrow, and the program can't postpone it alone.

### A timestamp isn't a publication

Version 5 treated timestamps from an independent authority (RFC 3161) as if they were publications. A timestamp proves that something existed on a certain date. But only the person who requested it receives it, so it doesn't prove that anything was published. Above all, it can't prove that something is **missing**, and that's exactly what you need in order to say "the program never answered".

| | Dates it | Publishes it | Proves it's missing |
| --- | --- | --- | --- |
| RFC 3161 timestamp | Yes | No | No |
| Sigstore Rekor v2 | No | Yes | No |
| OpenTimestamps | Yes | No | No |
| Public blockchain | Yes | Yes | Yes |
| CSVS public record | Yes | Yes | Yes |

Version 6 specifies its own public record: an append-only log whose operator isn't trusted. Each state of the log counts only if enough independent witnesses sign it, each with their own clock. With four witnesses and a minimum of three signatures, it tolerates one that is corrupt or offline. Witnesses don't read the entries or judge anything, and no blockchain is needed.

### Refusing a report was the best way to hide it

If the platform didn't accept a report, there was no receipt, and without a receipt there was no verdict. The easiest way to suppress a report was to not take it.

Now the researcher can publish the sealed report directly in the public record. Nothing is lost, because the design already assumes that the adversary has a copy of it. The program finds it there, and the clock starts running.

## What It Still Can't Do

- **There's a dispute it can't resolve.** If the program says the report doesn't decrypt and the researcher didn't keep their coins, public evidence only allows saying "one of the two". Those are the 13 runs in the table.
- **It can't prevent the substitution of the program's key.** If the platform gives you its own key as if it were the program's, it can read the report. There's evidence left of it, but the confidentiality is already lost. You have to check the key's fingerprint through another channel.
- **It can't detect a leak.** If the program reads the report and passes it on, the protocol doesn't notice.
- **It depends on the public record.** Most witnesses have to be honest, and the operator has to keep accepting entries.

## Try It

```bash
git clone https://github.com/juanrodriguezmonti/csvs
cd csvs
pip install .

csvs-seal demo          # a complete disclosure, with a refusal and a silence
csvs-seal attack-demo   # the 26 rows of the attack table, run live
csvs-seal matrix        # the 728 combinations
```

This is part of what the demo prints. The platform refuses a report, the researcher files it directly, and the program never answers:

```text
== a second report: the platform refuses it, then the program sits on it
filed directly in the record; the program has it anyway: True
judge after the date: auth  [availability] no OPEN or REJECT by the publication deadline
```

`auth` is the authority, which means the program. Before, that silence was blamed on "the program or the platform".

If you were using version 5, keep in mind that the formats aren't compatible: reports sealed with one can't be opened with the other. It's still a research implementation that nobody has audited, so don't use it for reports that matter.

## If You Find Another One

I found an error in something that I had already proved, so I'm not going to say that there are no more. If you want to look for them, I'd start with the judge and with the assumptions about the public record, which are the newest parts.

- **Paper**: [doi:10.5281/zenodo.25845994](https://doi.org/10.5281/zenodo.25845994). Appendix C lists all the changes from version 5.
- **Code**: [github.com/juanrodriguezmonti/csvs](https://github.com/juanrodriguezmonti/csvs), under the MIT license.
- **Email**: [juanrodriguezmonti@proton.me](mailto:juanrodriguezmonti@proton.me)
