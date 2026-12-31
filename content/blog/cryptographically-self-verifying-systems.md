---
title: "Cryptographically Self-Verifying Systems: What If We Stopped Trusting Our Own Infrastructure?"
date: "2026-01-26"
updated: "2026-12-31"
description: "CSVS is a design pattern that treats the infrastructure as untrusted: anyone can verify what happened from public evidence, and a public judge can say who broke the agreement"
excerpt: "What if we didn't have to trust our infrastructure? With CSVS, a platform can store reports it cannot read, and anyone can check who wrote them, when, and whether they were changed."
---

*Updated in December 2026 for version 6 of the paper. The protocol changed a lot since the first version of this post; the differences are summarized near the end.*

## When the Backend Becomes the Adversary

In 2022, a bug bounty platform [disclosed](https://hackerone.com/reports/1622449) that one of its employees had been reading vulnerability reports sent by researchers and reporting some of them again, on their own account, to collect the bounties. It lasted about eleven weeks. The platform found out because a customer noticed a suspicious contact.

The evidence that could settle who had reported what, and when, was in the logs of the same company whose employee was the problem.

That is the situation I wanted to work on. In vulnerability disclosure, regulatory filings or sealed bids, we need something to stay confidential until a certain moment, and to be able to prove afterwards that nobody changed it. Today we usually get both by trusting whoever runs the servers. And the operator doesn't have to be malicious: it's enough for it to have an interest. A platform may prefer nobody knows that a report sat unattended for eight months.

**Cryptographically Self-Verifying Systems (CSVS)** is a design pattern that treats the infrastructure as untrusted. Any third party can check what happened from public evidence, even if the platform is completely malicious.

## Backend Blindness

The central property is what I call **Backend Blindness**: the infrastructure learns nothing about the content it stores, except an approximate size. It doesn't depend on access controls or on good internal policies. The platform receives encrypted data and never has the key.

## How It Works

There are three parties and a public record. In the example of a bug bounty:

- The **researcher** writes the report and seals it.
- The **platform** stores it, but can't read it.
- The **program** (the vendor, or its security team) holds the key that opens it.
- The **public record** is an append-only log that dates everything. Its operator isn't trusted either: a set of independent witnesses signs each state of the log.

<CSVSDiagrams />

### 1. Seal

The researcher encrypts the report with the program's public key and signs the whole package, including the publication date they propose. Before sending it anywhere, they get an independent timestamp, so the platform can't delay a report to favor somebody else.

### 2. File

The platform checks the structure and the signature, all of which can be done without reading the content, and returns a signed receipt. The researcher publishes that receipt in the public record. If the platform refuses the report, the researcher publishes the encrypted report itself. The platform can decline to serve someone, but it can't make a report disappear.

### 3. Open

The program sees the entry in the record and opens the report as soon as it arrives, because it needs to fix the problem. This is worth stressing: in coordinated disclosure, **CSVS protects the report from the platform, not from the vendor**.

### 4. Publish and verify

By the deadline, the program publishes the opening. From then on anyone can verify who wrote the report, that it wasn't changed, and when it existed.

## Who Broke the Agreement?

The first versions of CSVS focused on detecting tampering. The current one goes further: it answers **who** is responsible.

A **public judge** takes the evidence and names the party that deviated. It's a deterministic procedure that anyone can run, and it has two proven properties:

- **Fairness**: it never blames an honest party, except with negligible probability.
- **Completeness**: if a filed report isn't opened by its deadline, there's always a verdict.

The judge has no clock and accepts nobody's word about the date. The deadline comes from three signed pieces of data: the date requested by the researcher, the minimum embargo that the program published with its key, and any extension signed by both. Neither side can move it alone.

Some examples of what it concludes:

| What happened | Who is responsible |
| --- | --- |
| The platform alters or loses a report it had accepted | The platform |
| The program stays silent past the deadline | The program |
| The program says a valid report "doesn't decrypt" | The program, if the researcher kept their proof |
| The researcher seals a malformed report | The researcher |

There's one situation it can't resolve completely. If the program claims that a report doesn't decrypt, and the researcher didn't keep the random values used to seal it, public evidence only narrows it down to the pair "researcher or program". The judge says exactly that instead of guessing.

## The Trust That Remains

CSVS doesn't eliminate trust. It reduces it to three assumptions, and it's better to state them clearly:

1. **The authority is trusted for confidentiality, and only for that.** Whoever holds the key can read. If they leak a report, the protocol leaves no trace of it. What they can't do is forge a report, change it or backdate it.
2. **The authority's public key must be authentic.** This is the most important operational requirement. If the platform manages to give you its own key instead of the program's, it reads everything. The protocol leaves evidence, but it can't prevent it. The key's fingerprint has to come through another channel, such as the program's own website.
3. **Most witnesses of the public record are honest.** With four witnesses and a quorum of three, for example, the record tolerates one that is corrupt or offline. If a quorum is corrupted, dates can be forged, although confidentiality isn't affected.

## Where It Fits

**Vulnerability disclosure and bug bounties.** The running example, and the one the reference implementation covers. The most common dispute there isn't tampering but priority: two researchers report something similar and only the first one gets paid. With CSVS, the date is fixed before the platform sees the report. To prevent someone from stockpiling dated reports, the timestamp only counts if the report is filed shortly after. Deciding whether two reports describe the same bug is still a human judgment, but it can be audited once both are opened.

**Regulatory filings.** An organization files a sealed document by the deadline. When the regulator opens it, auditors can verify that it wasn't altered or replaced.

**Research pre-registration.** A registry or a journal can prove when a protocol or a result existed, without having been able to read it in the meantime.

**Sealed bids are not covered yet.** A single authority could open the bids as soon as they arrive, just like a dishonest custodian with a paper envelope. That case needs several independent authorities, or time-lock encryption, and both are future work.

And if you only need permanent confidentiality, or immediate publication, you don't need CSVS. Ordinary encryption or a transparency log is enough.

## The Technical Details

### Cryptography

Version 6 is post-quantum throughout, with NIST standards:

- **HPKE with ML-KEM-768 and AES-256-GCM** to seal the report
- **ML-DSA-65** for every signature: researcher, platform, authority and witnesses
- **SHA3-256** for hashes and commitments

The proofs start from standard assumptions about these primitives and don't use random oracles.

Three design decisions are worth explaining:

**The commitment is blinded.** Publishing the plain hash of a document isn't safe when there are few possible contents. If a file can only say "approved" or "rejected", anyone can compute both hashes and compare. CSVS mixes in a secret random value that is revealed only together with the content.

**The signature covers everything.** No component of the package is left unsigned. If something doesn't match, it was changed after the researcher signed it.

**Fields can be opened separately.** The program can reveal the affected product and the type of weakness while the details stay sealed.

### Size

The length of an encrypted message reveals the length of the original. That's why every report is padded to a multiple of 4 KiB (16 KiB above 100 KiB). A 1 KB report and a 3 KB one look the same.

Post-quantum signatures are large, so there's a fixed cost of 4,724 bytes per report. A 5 KiB report ends up taking 12,916 bytes. For documents it's reasonable; for millions of tiny messages it isn't.

### Performance

Median times measured with the reference implementation, on two virtual cores of a 2.1 GHz Xeon:

| Report size | Seal | Seal, keeping proof | Platform checks | Open | Verify |
| --- | --- | --- | --- | --- | --- |
| 1 KiB | 0.42 ms | 4.13 ms | 0.15 ms | 0.18 ms | 0.19 ms |
| 10 KiB | 0.47 ms | 4.31 ms | 0.16 ms | 0.17 ms | 0.20 ms |
| 100 KiB | 1.09 ms | 5.74 ms | 0.43 ms | 0.48 ms | 0.69 ms |

"Keeping proof" means the researcher saves the random values that let them refute a false rejection. It takes longer because that step runs in pure Python.

## What CSVS Doesn't Do

- It can't prevent the substitution of the authority's key, only record it.
- It can't detect an authority that reads or leaks before the agreed date.
- It doesn't decide whether two reports are duplicates, how severe a bug is, or how much it's worth.
- It doesn't force anyone to act. If the program stays silent, CSVS proves it, but it doesn't publish the report on its behalf.
- It doesn't hide metadata: how many reports a program receives, when, and under which keys.
- It doesn't let the platform search, filter spam or triage. A blind backend is blind for useful things too, and that's its real cost.

About the 2022 incident, I want to be precise. That employee's job was to read reports. If the program delegates triage to the same people, CSVS wouldn't have stopped them from reading. It would have protected the reports from everyone else at the platform and from a breach, and it would have proved who reported first.

## Try It

The reference implementation is called `csvs-seal`. It's written in Python and published under the MIT license:

```bash
git clone https://github.com/juanrodriguezmonti/csvs
cd csvs
pip install .

csvs-seal demo          # the complete disclosure story, offline
csvs-seal attack-demo   # every attack in the paper, run live
csvs-seal matrix        # 728 combinations of honest and dishonest behavior
```

The last command combines 7 behaviors of the researcher, 8 of the platform and 13 of the program, and checks that the judge never blames someone who did the right thing. All 728 pass. It's a test of the code, not a proof; the proofs are in the paper.

It's a research implementation. Nobody has audited it, so don't use it yet for reports that matter.

## What Changed Since the First Version

This post originally described version 2 of the paper, from January 2026. If you read it back then, these are the main differences:

- **Accountability.** The judge, the deadlines and the witnessed public record are new.
- **The authority is trusted less.** Before, it was assumed to decrypt correctly. Now, a false rejection or a silence has consequences.
- **A timestamp is not a publication.** Earlier versions treated them as the same thing. A timestamp proves that something existed, but not that it was published, and it can't prove that something is missing.
- **Post-quantum signatures and standard encryption (HPKE)** replaced the earlier construction. The performance figures from January came from a prototype with classical cryptography and no longer apply.
- **The cost estimates for blockchain anchoring are gone**, because I had no solid source for them.

Version 6 also fixes an error in version 5 that I find instructive: anybody could hand in false evidence and get an honest researcher blamed. It had survived a written proof, the tests and a table of attacks. All three asked what a dishonest party would do, and none asked who hands the evidence to the judge.

Artifacts from different versions don't interoperate. The full history is in the [changelog](https://github.com/juanrodriguezmonti/csvs/blob/main/CHANGELOG.md).

## Paper and Code

- **Paper, version 6** (December 2026): *Cryptographically Self-Verifying Systems: Backend-Blind Verifiability in Adversarial Environments*. [doi:10.5281/zenodo.25845994](https://doi.org/10.5281/zenodo.25845994)
- **Code**: [github.com/juanrodriguezmonti/csvs](https://github.com/juanrodriguezmonti/csvs)

To go deeper into the ideas CSVS builds on:

- Haber and Stornetta (1991), *How to time-stamp a digital document*
- Küsters, Truderung and Vogt (2010), on accountability in cryptographic protocols
- [RFC 9162](https://www.rfc-editor.org/rfc/rfc9162), Certificate Transparency
- [RFC 9180](https://www.rfc-editor.org/rfc/rfc9180), Hybrid Public Key Encryption
- [FIPS 203](https://csrc.nist.gov/pubs/fips/203/final) (ML-KEM) and [FIPS 204](https://csrc.nist.gov/pubs/fips/204/final) (ML-DSA)

If you work on disclosure platforms, regulatory systems or applied cryptography, I'd like to know what you think, especially if you find a hole in it. Write to me at [rmontijuan@gmail.com](mailto:rmontijuan@gmail.com).
