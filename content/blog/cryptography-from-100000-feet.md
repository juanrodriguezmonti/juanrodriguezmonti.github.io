---
title: "Cryptography from 100,000 Feet: Key Pairs, Envelopes, Half Keys and Passkeys"
date: "2026-12-31"
description: "How public and private keys, envelope encryption, split keys and passkeys work, followed through one medical file from login to storage"
excerpt: "A handful of ideas, combined over and over, carry almost all the security we use. This is how they work and how they fit together, for developers who want to understand the pieces and not only call them."
---

Ana has a medical file. She keeps it in a cloud notes service, and she wants her doctor, Bruno, to read it. Nobody else should. Then there is Mallory, who controls the network between Ana and the service, and who later manages to copy the service's whole database.

That small story needs almost everything modern cryptography offers. Ana has to prove to the service that she is Ana. She has to be sure that the server answering her is the real one. The file has to cross a hostile network, sit on a disk that may be stolen, and open for one more person. And somebody has to decide what happens if Ana loses her phone.

<CryptoScene />

We will take these problems one at a time. Each section solves something the previous one left open, and by the end you can trace the whole path. There is one move to watch for, because it repeats in every tool. Cryptography rarely removes the need to protect a secret. It makes the secret smaller, a few dozen bytes standing in for terabytes, and it moves the secret somewhere easier to defend, out of the network and into a chip.

## Three things we want, and several we do not get

When people say a message is "secure" they usually mean three different properties, and it pays to keep them apart.

**Confidentiality** means that only the intended readers can learn the content. When Mallory records Ana's upload, she should see noise. **Integrity** means that any change to the content is detected. If Mallory flips one bit in a lab result on its way to Bruno, Bruno's software should refuse the file instead of showing a wrong number. **Authenticity** means that we know where something came from. The file should be Ana's, and the server should be the notes service and not an imitation that Mallory set up.

These are independent. You can encrypt a message so that nobody reads it and still let an attacker alter it in predictable ways. You can sign a public announcement so that everyone knows who wrote it, with no secrecy at all. Most real failures of design come from getting one property and assuming the other two came with it.

It is also worth stating what none of these tools does. Encryption does not hide that Ana is talking to the notes service, when, or how much she sends; an observer sees addresses, timing and sizes. It does not protect a compromised device, because the data has to be in clear at the moment Ana reads it, and malware on her laptop reads it at the same moment. And mathematics alone cannot tell you that a given key belongs to the person you think. A key is a number. The link between a number and a name has to come from somewhere else, and much of this article is about where.

<CryptoMap />

The map lists the pieces we are about to build. Before the first one, we need the rule that decides what has to stay secret in all of them.

## The key is the only secret

Suppose Ana's notes service invents its own method for scrambling files and keeps the method confidential. It might work for a while. But the method lives in the source code, in every copy of the application, in the heads of former employees and in the backups. Once it leaks, every file ever scrambled with it is exposed, and there is no way to change "the method" the way you change a password.

The alternative is to publish the method and keep secret only one input to it, the **key**. This is [Kerckhoffs's principle](https://en.wikipedia.org/wiki/Kerckhoffs%27s_principle), stated for military ciphers in 1883: a system should stay secure even if the enemy knows how it works. It has two practical consequences. A published algorithm can be attacked for years by people who are good at it, and survive or not in public. And a leaked key can be replaced without redesigning anything.

So the whole secret is now a key. How big should it be? A 128-bit key is 16 bytes, shorter than this sentence, and it can take two to the power of 128 values, about 3.4 × 10<sup>38</sup>. An attacker who knows nothing about the key has to try values until one works, and on average finds it after half of them. Give Mallory a billion machines, each testing a billion keys per second. Those are generous assumptions, and the expected time is still about 5.4 trillion years. At 256 bits the number stops meaning anything physical.

<CryptoKeySpace />

That calculation has a condition hidden in it: every one of those values has to be equally likely. If a program picks "a 128-bit key" by seeding an ordinary random number generator with the current time, the attacker does not search 2<sup>128</sup> values. She searches the few million possible seeds. The length of a key is an upper bound on its strength, and the randomness that produced it sets the real figure. This is why libraries insist that keys come from the operating system's cryptographically secure generator, `os.urandom` or `secrets` in Python, `crypto.getRandomValues` in a browser, and [not from general-purpose random functions](https://cryptography.io/en/latest/random-numbers/). Those are fast and statistically tidy, and they are predictable to someone who has seen enough of their output.

We have a small secret and a reason to believe it cannot be guessed. Now we need something that uses it.

## Tools with one key, and one tool with none

### Hashes

A **cryptographic hash function** takes any amount of data and returns a short fixed-size fingerprint called a digest. SHA-256, the one you will meet most often, returns 256 bits whether you give it one letter or a film. It has no key. Anyone can compute it.

Three properties make it useful. Given a digest, you cannot find an input that produces it. Given an input, you cannot find a different one with the same digest. And you cannot find any pair of inputs that collide, a property called [collision resistance](https://developer.mozilla.org/en-US/docs/Web/API/SubtleCrypto/digest). The older SHA-1 lost that last property and should no longer be used where it matters.

In practice a good hash also behaves erratically: change one character and roughly half of the output bits flip. There is no notion of a digest being "close". Try it.

<CryptoHash />

A hash lets Bruno check that a file matches a fingerprint. It does not tell him who computed the fingerprint. If Mallory can replace the file, she can replace the digest next to it.

### Message authentication codes

A **message authentication code**, or MAC, is a fingerprint that depends on a key. HMAC, built from a hash function, is [the usual construction](https://developer.mozilla.org/en-US/docs/Web/API/SubtleCrypto/sign). Without the key you cannot compute a valid tag, so a matching tag says that the message was produced by someone holding the key and has not changed since. Note the limit: "someone holding the key" includes the person checking. A MAC can convince Bruno that a message came from Ana or himself, and can convince a third party of nothing.

### Authenticated encryption

To hide content we use a **symmetric cipher**, "symmetric" because the same key encrypts and decrypts. The standard block cipher is [AES](https://cryptography.io/en/latest/hazmat/primitives/symmetric-encryption/), which scrambles 16 bytes at a time under a key of 128, 192 or 256 bits. A block cipher alone is not enough to encrypt a file, so it is used inside a **mode** that says how to handle long messages.

What you want today is **authenticated encryption with associated data**, or AEAD. It encrypts the content and also produces an authentication tag, so that decryption fails loudly if a single bit was altered. The "associated data" is context that stays readable but is covered by the tag, such as the identifier of the record the ciphertext belongs to. The two constructions to know are [AES-GCM and ChaCha20-Poly1305](https://cryptography.io/en/latest/hazmat/primitives/aead/). AES-GCM is very fast on processors with AES instructions; ChaCha20-Poly1305 is fast in plain software.

Both take, besides the key, a **nonce**: a number used once. The nonce is not secret. It exists so that encrypting the same content twice gives different results. The requirement is strict, and it is the classic way to destroy a good cipher. Under the hood these modes generate a stream of pseudorandom bytes from the key and the nonce, and combine that stream with the message using XOR, the bit operation that outputs 1 when its inputs differ. Reuse a nonce with the same key and you get the same stream twice. XOR the two ciphertexts and the stream cancels, leaving the XOR of the two plaintexts, which is often enough to recover both. In GCM it is worse: NIST's specification warns that [a repeated nonce can expose the internal authentication key](https://nvlpubs.nist.gov/nistpubs/legacy/sp/nistspecialpublication800-38d.pdf), after which an attacker can forge messages. If you pick GCM nonces at random, there is also a ceiling of [about four billion messages per key](https://cheatsheetseries.owasp.org/cheatsheets/Key_Management_Cheat_Sheet.html) before collisions become a concern.

<CryptoNonce />

### Passwords are a different problem

Ana's password is not a random 128-bit key. People choose guessable things, and a thief who holds a table of password hashes can test guesses at enormous speed, because SHA-256 was designed to be fast. The defence is to make each guess expensive with a function built to be slow and memory hungry, such as Argon2id, scrypt or bcrypt, and to add a **salt**: a random value stored next to each hash, so that two users with the same password get different records and precomputed tables are useless. NIST [requires salted password hashing](https://pages.nist.gov/800-63-4/sp800-63b.html), and OWASP publishes [current parameters](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html). Slow hashing raises the price of guessing. It cannot rescue a password that is on every list.

## The problem that remains

With AEAD and a shared key, Ana and Bruno could exchange files that Mallory can neither read nor alter. The difficulty is in the first six words. How did they come to share a key?

They could meet and hand it over. That works for two people who can meet. It does not work for Ana and a web service she has never visited. Nor does it scale. If every pair in a group needs its own key, the number of keys is the number of pairs, which grows with the square of the group: each of n people can pair with n minus one others, and each pair was counted twice.

$$
\text{keys} = \frac{n(n-1)}{2}
$$

A thousand people need 499,500 keys. A million need about half a trillion, each of which had to travel somehow over a channel that was already secure.

<CryptoPairs />

For most of history this was the end of the road. You needed a secure channel to create a secure channel. In 1976 Whitfield Diffie and Martin Hellman [published a way out](https://doi.org/10.1109/TIT.1976.1055638), and the idea that followed from it is the subject of the next two sections: keys that come in pairs, and keys that two parties build together in public.

## Public keys and private keys

A **key pair** is two numbers generated together. One, the **private key**, stays where it was created. The other, the **public key**, can be printed in a newspaper. The two are linked by a mathematical function that is easy to compute in one direction and, as far as anyone knows, infeasible to reverse: from the private key you derive the public one quickly, and going back would take longer than the data matters.

Some of these functions have a **trapdoor**: a piece of extra knowledge that makes the hard direction easy. Think of a mailbox slot. Anyone can push a letter through it, and only the person with the box key can take letters out. The picture is good for secrecy and breaks down for what comes next, so hold it loosely.

A key pair can do two different jobs.

**Encryption:** anyone uses Bruno's public key to encrypt, and only Bruno's private key decrypts. It gives confidentiality. It says nothing about who sent the message, since the public key is public.

**Signatures:** only Ana's private key can produce a signature over a message, and anyone with her public key can verify it. It gives authenticity and integrity, to the whole world, which a MAC could not. It hides nothing.

<CryptoKeyPair />

You will often read that signing is "encrypting with the private key". Drop that sentence. It comes from a coincidence in the textbook version of RSA, where the two operations use the same arithmetic. Real RSA signatures and real RSA encryption [use different padding schemes](https://www.rfc-editor.org/info/rfc8017/), and elliptic curve signatures such as ECDSA and Ed25519 do not encrypt anything at all. A signature is a proof that the holder of a private key processed this exact message.

### RSA with numbers you can check

RSA rests on the gap between multiplying two large primes, which is quick, and recovering them from the product, which is not. Here is a toy version with primes small enough for a calculator. These numbers offer no security whatsoever.

Take p = 61 and q = 53. Their product, the modulus, is n = 3233, and it is public. Knowing p and q, we can compute (p − 1)(q − 1) = 3120. Choose a public exponent e = 17. The private exponent d is the number that undoes it: d × e must leave remainder 1 when divided by 3120. That number is d = 2753, since 17 × 2753 = 46801 = 15 × 3120 + 1.

In words: to encrypt a number m, raise it to the power e and keep the remainder after dividing by n. To decrypt, raise the result to the power d and keep the remainder again.

$$
c = m^{e} \bmod n \qquad m = c^{d} \bmod n
$$

Encrypt m = 65: 65<sup>17</sup> mod 3233 is 2790. Decrypt: 2790<sup>2753</sup> mod 3233 is 65 again. In Python, `pow(65, 17, 3233)` and `pow(2790, 2753, 3233)`.

The trapdoor is visible here. To find d you needed 3120, and to find 3120 you needed p and q. With n = 3233 anyone can factor it by trying a few dozen divisors. With a modulus of 2048 or 3072 bits, no publicly known method can, on the computers we have.

This "textbook" RSA is insecure even with big numbers. It is deterministic, so an attacker who suspects the message is one of a few options ("positive" or "negative") encrypts each with your public key and compares. It also preserves multiplication: multiply a ciphertext by 2<sup>17</sup> and it decrypts to twice the original number, so it can be tampered with in a controlled way. Real RSA wraps the message in a randomized padding first, **OAEP** for encryption and **PSS** for signatures, and libraries [ask you to choose one](https://cryptography.io/en/latest/hazmat/primitives/asymmetric/rsa/). The arithmetic is the engine; the padding is what makes it safe to drive.

### Elliptic curves in one intuition

Newer systems mostly use elliptic curves. A curve here is a set of points that satisfy a particular equation, computed over a finite field, together with a rule for "adding" two points to get a third. Adding a starting point G to itself k times gives a point written kG. Computing kG is fast even when k is a number with more than 70 digits, because you can double repeatedly instead of adding one at a time. Given G and kG, finding k has no known efficient method. So k is the private key and the point kG is the public key.

A picture of a ball bouncing around a table helps: easy to follow forward, hopeless to read backwards from where it stopped. The limit of the picture is that the hardness is not about chaos or lost precision. The arithmetic is exact, and the security is a conjecture about a specific algebraic problem.

<CryptoCurve />

The payoff is size. Elliptic curve keys of 256 bits are rated at [about the same strength as RSA keys of 3072 bits](https://www.keylength.com/en/4/), which means smaller certificates, smaller messages and faster signing.

Notice where the secret went. The private key never has to travel, not to the server, not to Bruno. That also means nobody else has a copy. Lose it and whatever was encrypted to it is gone, a fact we will have to face twice more, in the sections on split keys and passkeys.

## Half a key each

"Half a key" means two different things in cryptography. This section is about the first: two parties each contribute half, the halves cross the network in the open, and the finished key appears at both ends without ever being sent. It is called **key agreement**, and the classic version is Diffie-Hellman.

The public parameters are a prime p and a base g. Ana picks a secret number a and sends g to the power a, modulo p. Bruno picks b and sends g to the power b. Each of those is a **key share**, the public half. Ana raises Bruno's share to her secret a. Bruno raises Ana's share to his secret b. Raising to one power and then the other gives the same result in either order, so they arrive at the same number.

$$
\begin{aligned}
(g^{b})^{a} \bmod p &= (g^{a})^{b} \bmod p \\
&= g^{ab} \bmod p
\end{aligned}
$$

Mallory sees p, g and both shares. To get the shared number she needs a or b, and recovering an exponent from a share is the **discrete logarithm** problem, infeasible for well-chosen large parameters. Neither half that crossed the network is enough, and both together are not enough either.

<CryptoHalfKeys />

With p = 23 there are only 22 exponents to try, and the figure shows how fast that falls. Real exchanges today mostly use the elliptic curve version, [X25519](https://www.rfc-editor.org/rfc/rfc7748.html), where each share is 32 bytes and the search space is far beyond brute force.

Two refinements turn the mathematics into a protocol. First, the shared number is not used directly as a key. It has mathematical structure, and both sides usually need several keys (one per direction, at least). It goes through a **key derivation function**, typically [HKDF](https://www.rfc-editor.org/info/rfc5869/), which first distils it into a uniform secret and then expands it into as many labelled keys as needed, binding each to its context. The pyca library says the same thing in its [X25519 documentation](https://cryptography.io/en/latest/hazmat/primitives/asymmetric/x25519/): pass the shared key to a derivation function before using it.

Second, the secrets a and b can be **ephemeral**: generated for one connection and erased afterwards. Then there is no long-lived key that, stolen next year, would decrypt the traffic Mallory recorded today. This property is called **forward secrecy**. It is the clearest case of shrinking a secret, this time in time: it exists for a few seconds.

And now the hole. Nothing in the exchange says who sent a share. Mallory, who controls the network, can intercept Ana's share and answer with her own, then do the same towards Bruno. Ana agrees a key with Mallory, Bruno agrees another key with Mallory, and Mallory sits in the middle decrypting, reading and re-encrypting. Both ends see working encryption. This is the **man in the middle**, and key agreement on its own cannot stop it. We need authentication, which means signatures, and a way to know whose signature it is.

<CryptoMitm />

## Signatures and certificates: who is at the other end

The fix for the man in the middle is for the server to sign something that Mallory cannot reproduce. If the server signs the key shares of this particular conversation with its private key, then a Mallory who substituted a share would produce a mismatch, and she cannot create a new valid signature because she does not hold the key.

A signature algorithm does not process the whole message with the private key. It hashes the message and signs the digest, which is why a signature has a fixed small size and why collision resistance matters: two documents with the same digest would share a signature. The figure below uses ECDSA on the curve P-256 through your browser's own cryptography.

<CryptoSignature />

This moves the problem one step. Ana needs the server's public key, and if Mallory can substitute a share she can substitute a public key too. Somebody Ana already trusts has to vouch for it.

That somebody is a **certificate authority**, or CA. A **certificate** is a signed statement that reads roughly "this public key belongs to notes.example, from this date to that one". The CA checks that whoever asks for it controls the domain, and signs it with its own private key. Ana's operating system or browser ships with a list of CA public keys. When the server presents its certificate, her browser verifies the chain of signatures up to a key on that list, then checks that the name matches the site she asked for and that the dates are valid.

<CryptoChain />

The secret did not vanish. It concentrated. Ana no longer needs a key per website; she needs a short list of trusted keys, installed in advance. The cost is that a CA that is compromised or careless can vouch for an impostor. The countermeasure is **Certificate Transparency**: certificates are recorded in [public, append-only logs](https://certificate.transparency.dev/howctworks/) that anyone can monitor, and Chrome [rejects publicly trusted certificates that lack proof of logging](https://googlechrome.github.io/CertificateTransparency/ct_policy.html). Transparency does not prevent a bad certificate from being issued. It makes it hard to issue one quietly.

Also note what a certificate does not say. It binds a key to a domain name. It does not say the people behind the domain are honest, and a phishing site can obtain a perfectly valid certificate for its own misleading name. We will return to that with passkeys.

## Putting it together: a TLS 1.3 handshake

We now have every piece needed for the padlock in the address bar. TLS 1.3, currently specified in [RFC 9846](https://www.rfc-editor.org/info/rfc9846/), which replaced RFC 8446 in 2026, opens a protected connection in one round trip.

The browser's first message, **ClientHello**, carries a random value, the list of algorithms it supports, and a key share. It sends the share without waiting to be asked, guessing which curve the server will accept, and that guess is what saves a round trip.

The server answers with **ServerHello** and its own key share. From this moment both sides can compute the shared secret, run it through HKDF and obtain handshake keys. So everything the server sends next is already encrypted, including its certificate: an eavesdropper who does not interfere cannot read which certificate came back. (The name of the site usually still travels in clear in the ClientHello, unless both sides support an extension called Encrypted Client Hello.)

Then, still in the same flight, the server sends its **Certificate**, a **CertificateVerify**, which is a signature made with the certificate's private key over a hash of the handshake so far, and **Finished**, a MAC over the handshake under one of the derived keys. The browser checks the certificate chain, verifies the signature and checks the MAC. It sends its own Finished, and application data flows, protected with AEAD under keys derived from the same secret.

<CryptoTls />

Read the diagram with the three families in mind. Key shares build the secret. The signature, backed by the certificate, says who you built it with, and because it covers the shares, a substituted share is detected. Symmetric cryptography does all the actual carrying, because it is far faster than public key operations.

The static RSA key exchange of older versions is gone, and [every public key exchange mechanism in TLS 1.3 provides forward secrecy](https://www.rfc-editor.org/info/rfc9846/). The server's long-term private key is used only to sign. If it leaks, an attacker can impersonate the server until the certificate is revoked or expires, and cannot decrypt the sessions she recorded before. TLS also offers an optional mode that sends data in the very first message when resuming an earlier connection, called 0-RTT; that early data [is not protected against replay](https://cheatsheetseries.owasp.org/cheatsheets/Transport_Layer_Security_Cheat_Sheet.html), so it should be allowed only for requests that are safe to repeat.

TLS protects the trip. When Ana's file arrives, the connection ends, the server decrypts it, and the question starts again: how is it stored?

## Envelope encryption

The obvious design is to have one key and encrypt every stored file with it. Think about what that key becomes. Every process that reads or writes needs it. Changing it means decrypting and re-encrypting everything. Removing one person's access is impossible if they ever held it. And a single leak opens the whole store.

**Envelope encryption** adds one level of indirection. Each file is encrypted with its own fresh random key, the **data encryption key** or DEK. The DEK is then itself encrypted, "wrapped", with a second key, the **key encryption key** or KEK. The service stores the ciphertext and the wrapped DEK side by side, and discards the plain DEK. The KEK lives somewhere else, usually in a **key management service** (KMS) backed by a **hardware security module** (HSM), a device built so that keys can be used but not read out.

To read, the application sends the small wrapped DEK to the KMS, gets back the DEK if it is allowed to, decrypts the file in its own memory, and forgets the key. OWASP's [storage guidance](https://cheatsheetseries.owasp.org/cheatsheets/Cryptographic_Storage_Cheat_Sheet.html) describes exactly this split and insists that the KEK be kept apart from the data: a KEK stored next to the wrapped DEKs is a key under the doormat.

<CryptoEnvelope />

The arrangement buys several things at once.

**Speed and size.** A key service is not built to stream gigabytes. AWS KMS, for instance, accepts [at most 4,096 bytes per Encrypt call](https://docs.aws.amazon.com/kms/latest/APIReference/API_Encrypt.html). It offers an operation that [returns a new data key in both plain and wrapped form](https://docs.aws.amazon.com/kms/latest/APIReference/API_GenerateDataKey.html), so that the bulk encryption happens next to the data.

**One small thing to guard.** The KEK never leaves the HSM. A stolen database holds ciphertext and wrapped keys, and both are useless without a call to a service that the thief cannot make, provided the thief did not also steal the credentials to make it.

**One gate.** Every decryption needs a call, so permissions and audit logs live in one place.

**Cheap rotation.** To replace a KEK you unwrap each DEK and wrap it again under the new one. You touch a few dozen bytes per file, however large the file is.

**Several readers.** To let Bruno read Ana's file, wrap the same DEK a second time for him. There is one ciphertext and one wrapped key per reader.

**Crypto-shredding.** Destroy the wrapped keys, or the KEK, and the ciphertext becomes unreadable everywhere it was copied, including backups you cannot easily edit. It works only if no plain copy of the DEK survived anywhere.

<CryptoRotation />

The limits matter as much as the benefits. Rewrapping replaces the lock on the envelope, and the DEK inside is the same: if a DEK leaked, only re-encrypting that file helps. Automatic key rotation in AWS KMS changes the key material used for new operations and keeps the old material for decryption; the documentation says it [does not re-encrypt data, rotate data keys, or mitigate a compromised data key](https://docs.aws.amazon.com/kms/latest/developerguide/rotate-keys.html). Removing a reader has the same limit: deleting Bruno's wrapped key stops him from asking again, but if his device kept the DEK, only a new DEK and a re-encrypted file shut him out. And anyone allowed to call Decrypt can read the data. If an attacker takes over the application, she does not need to steal the KEK; she asks the KMS to decrypt, exactly as the application would. Envelope encryption protects the stored bytes. It does not protect against the program that is entitled to open them.

That leads to the question of who that program is. With **server-side encryption**, the service encrypts and decrypts, so the provider's software sees plaintext and you trust the provider. With **client-side** or **end-to-end** encryption, keys are generated and used on the users' devices and the service stores only ciphertext and wrapped keys. The provider can then neither read nor, for the same reason, recover the files for you.

### The same pattern, everywhere

Once you see "a fresh symmetric key encrypts the data, and another key wraps it", you find it all over. When the wrapping key is a public key, the pattern is called **hybrid encryption**: public key cryptography handles the small key and symmetric cryptography handles the bulk. [HPKE, RFC 9180](https://www.rfc-editor.org/rfc/rfc9180.html), standardizes it. The file encryption tool [age](https://github.com/C2SP/C2SP/blob/main/age.md) generates a random file key per file and wraps it once for each recipient. The same two levels appear when a passphrase protects data: derive a KEK from the passphrase and let it wrap a random DEK, so that [changing the passphrase does not mean re-encrypting the data](https://cheatsheetseries.owasp.org/cheatsheets/Cryptographic_Storage_Cheat_Sheet.html).

Here is the notes service's scheme end to end, with the Python `cryptography` library (HPKE needs a recent release; this was run with 50.0.1). AES-256-GCM encrypts the file, and HPKE over X25519 wraps the DEK for each reader.

```python title="envelope.py"
import json, os

from cryptography.exceptions import InvalidTag
from cryptography.hazmat.primitives.asymmetric.x25519 import X25519PrivateKey
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.hazmat.primitives.hpke import AEAD, KDF, KEM, Suite

suite = Suite(KEM.X25519, KDF.HKDF_SHA256, AEAD.AES_256_GCM)


def context(**fields) -> bytes:
    """Canonical bytes that say what a ciphertext is for."""
    return json.dumps(fields, sort_keys=True).encode()


def wrap(dek: bytes, file_id: str, user: str, public_key) -> bytes:
    return suite.encrypt(dek, public_key, info=context(file=file_id, user=user))


def unwrap(wrapped: bytes, file_id: str, user: str, private_key) -> bytes:
    return suite.decrypt(wrapped, private_key, info=context(file=file_id, user=user))


ana = X25519PrivateKey.generate()
bruno = X25519PrivateKey.generate()

# Write path: a fresh data key for this file, then one wrapped copy per reader.
file_id = "record-0042"
dek = AESGCM.generate_key(bit_length=256)
nonce = os.urandom(12)
body = b"Blood test results: ..."
record = {
    "nonce": nonce,
    "ciphertext": AESGCM(dek).encrypt(nonce, body, context(file=file_id)),
    "keys": {"ana": wrap(dek, file_id, "ana", ana.public_key())},
}

# Share with Bruno: Ana unwraps the DEK and wraps it again. The file is untouched.
dek_again = unwrap(record["keys"]["ana"], file_id, "ana", ana)
record["keys"]["bruno"] = wrap(dek_again, file_id, "bruno", bruno.public_key())

# Read path for Bruno.
key = unwrap(record["keys"]["bruno"], file_id, "bruno", bruno)
plain = AESGCM(key).decrypt(record["nonce"], record["ciphertext"], context(file=file_id))
print(plain.decode())
print(len(record["keys"]["bruno"]), "bytes per wrapped key")

# The same ciphertext presented as a different file is rejected.
try:
    AESGCM(key).decrypt(record["nonce"], record["ciphertext"], context(file="record-0043"))
except InvalidTag:
    print("rejected: wrong context")
```

```text
Blood test results: ...
80 bytes per wrapped key
rejected: wrong context
```

The `context` function is the part people leave out. The file identifier is passed as associated data to the cipher and as the `info` string to HPKE. Without it, someone with write access to the database could move Bruno's wrapped key or a ciphertext to another record and the program would decrypt it without complaint. With it, each piece only opens in the place it was made for.

This stops pieces from being mixed up. It does not stop someone from replacing the whole record. Bruno's public key is public, so whoever can write to the database can encrypt a different file and wrap its key for him. If Bruno needs to know that the file came from Ana, she has to sign it.

Two more things this example leaves open are the hard ones. Bruno's public key has to really be Bruno's, or Ana has wrapped her medical file for Mallory: the certificate problem again. And Ana's private key has to live somewhere and survive the loss of her laptop.

## Half a key, the other meaning

The notes service now has a KEK, and Ana has a private key. Either can be a single point of failure in two directions: lost, or stolen. A natural idea is to cut the key in two and give the halves to two people.

Cutting is the wrong way. If you hand each of them 64 bits of a 128-bit key, whoever holds one half knows half the key and has 64 bits left to search. That is not half the strength. Each missing bit halves the work, so the search shrinks from 2<sup>128</sup> to 2<sup>64</sup>. At the rate we gave Mallory earlier, the expected time falls from trillions of years to about nine seconds.

The right way for two holders is XOR. Generate a random string R as long as the key K. One holder receives R, the other receives K XOR R. Combining them gives K. Either alone is a uniformly random string: for any value of one share, every possible key is still consistent with it, each with the same probability. A share of this kind leaks nothing, not "little".

XOR needs everyone present, so losing one share loses the key. **Shamir's secret sharing**, [published in 1979](https://www.cs.tau.ac.il/research/benny.chor/Shamir.html), allows a threshold: n shares of which any k recover the secret, while k − 1 reveal nothing about it. The 2-of-3 case is a line. Two points determine a line; one point does not. Put the secret where the line crosses the vertical axis, pick the slope at random, and hand out three points on the line. In words, each share is the value of the line at that holder's position, with the arithmetic done modulo a prime p.

$$
y = (s + a \cdot x) \bmod p
$$

Here s is the secret, a is the random slope and x is 1, 2 or 3. The modulo is essential. Over ordinary real numbers, a single point would hint at which secrets are plausible, because slopes cannot be "uniformly random" over an infinite range and sizes leak. In a finite field every secret is matched by exactly one slope, so all remain equally likely. In the figure the "line" wraps around the edges and looks like scattered dots. It is still a line in that arithmetic.

<CryptoShamir />

A higher threshold uses a curve of higher degree: any k points determine a polynomial of degree k − 1. Custody of a root key, say two of three officers, or a recovery key spread over a phone, a printed sheet and a trusted relative, are natural uses.

The limit is the moment of reconstruction. Whoever gathers the shares holds the complete key, on a machine that could be watched. If the key is used often, that moment happens often. **Threshold signatures** remove it for signing: each participant uses its share to produce a partial result, and the partial results combine into one valid signature, without the private key ever being assembled. [FROST, RFC 9591](https://www.rfc-editor.org/info/rfc9591/), specifies such a protocol for Schnorr signatures, and its output verifies like an ordinary single-signer signature. It belongs to the family called multiparty computation, and it is what you want behind a wallet or a signing key that no single server should hold.

<CryptoThreshold />

## Passkeys

Ana still logs in with a password. Look at what a password is: a secret she shares with the service and hands over every time she uses it. The service stores something derived from it, so a stolen database can be attacked by guessing. She types it into whatever page looks right, so a convincing copy of the login page collects it. A one-time code from her phone helps against reuse of an old password, but it is typed into the same page, and a fake page can forward it to the real one within seconds.

A **passkey** replaces the shared secret with a key pair, one per site. The service keeps only the public key. Logging in means signing a fresh random challenge. The recurring move is at its clearest here: the secret leaves the server and the wire, and stays on Ana's side. The web standard behind it is [WebAuthn, whose Level 3 became a W3C Recommendation in 2026](https://www.w3.org/TR/webauthn-3/). In its vocabulary the service is the **relying party**, and the thing that holds private keys is the **authenticator**: the secure hardware of a phone or laptop, a password manager, or a USB security key.

### Registration

The server sends a random challenge and its **RP ID**, the domain the credential will belong to, such as `notes.example`. The browser checks that the current page is allowed to use that RP ID: it has to equal the page's own domain or be a parent of it. The authenticator asks Ana for a gesture, a fingerprint, a face or a PIN, creates a new key pair for this site, and returns the public key with an identifier for the credential. The server checks the challenge and the origin, and stores the public key.

### Login

The server sends a new challenge. The browser builds a small JSON document called **clientDataJSON** containing the type of operation, that challenge, and the **origin** of the page, meaning scheme, host and port. The authenticator prepares **authenticatorData**, which includes the SHA-256 hash of the RP ID, some flags (was a user present, was the user verified, is this credential backed up) and a signature counter. After Ana's gesture it signs the authenticatorData concatenated with the hash of clientDataJSON.

The server [verifies, among other things](https://www.w3.org/TR/webauthn-3/), that the type and challenge are the expected ones, that the origin is one of its own, that the RP ID hash matches, that the flags meet its policy, and that the signature is valid under the stored public key.

<CryptoPasskey />

Ana's fingerprint is not part of any of this. It unlocks the key inside her device. The server receives a flag saying that verification happened, never the biometric.

### Why phishing fails

Suppose Mallory builds `notes-example.login.test`, a perfect copy, and lures Ana there. Two independent things stop her. The browser will not let her page ask for a credential belonging to `notes.example`, because her domain has no claim to that RP ID, and the authenticator has no passkey for her own. And even if something were signed, the origin inside the signed data is the one the browser saw, so the real server would reject it. The defence does not depend on Ana noticing anything. NIST calls authenticators with this property [phishing-resistant, and notes that passwords are not](https://pages.nist.gov/800-63-4/sp800-63b.html).

<CryptoPhishing />

The stolen database is the other half of the story. What Mallory gets is a list of public keys, which are designed to be published. There is nothing to guess and nothing to replay.

### Synced and device-bound

A private key that never leaves one device dies with that device. So the common consumer passkey is a **synced** one, copied between a user's devices by a credential manager. WebAuthn records this in two flags, backup eligible and backed up, so that a service can tell a synced credential from a single-device one. Vendors use the ideas from earlier sections to sync them. Apple describes passkeys in iCloud Keychain as [end-to-end encrypted, with keys Apple does not have](https://support.apple.com/en-us/102195). Google describes its Password Manager as [uploading passkey private keys only in encrypted form](https://security.googleblog.com/2022/10/SecurityofPasskeysintheGooglePasswordManager.html), recoverable with the screen lock of an existing device, with a limit on attempts enforced by secure hardware. The server side of the sync holds envelopes it cannot open.

**Device-bound** keys, typically on a hardware security key, stay in one place. They are stronger against account takeover of the sync provider and less forgiving of loss, so register two.

### What passkeys leave open

The strength of a login is the strength of its weakest path. If the account still accepts a password and a text message as fallback, the attacker uses that path and ignores the passkey. Account recovery deserves the same scrutiny, including the human version: a helpdesk that resets the second factor for a persuasive caller. After login, the server usually issues a session cookie, a bearer token that works for whoever holds it, and stealing it sidesteps the whole ceremony. And malware on an unlocked device can act as the user. Passkeys remove the shared secret from the login. They do not remove the other doors.

## The quantum caveat

Everything public key in this article so far, RSA, Diffie-Hellman and elliptic curves, rests on problems that **Shor's algorithm** would solve efficiently on a large enough quantum computer. No such machine is publicly known to exist. Symmetric cryptography is in a much better position: NIST describes its symmetric standards as [less vulnerable to quantum attacks and does not expect to move away from them](https://nvlpubs.nist.gov/nistpubs/ir/2026/NIST.IR.8547.pdf). Large symmetric keys such as AES-256 and hashes such as SHA-256 remain reasonable choices.

The urgency is not the same for all uses. Mallory can record Ana's encrypted traffic today and keep it until a quantum computer exists, a strategy called **harvest now, decrypt later**. Forward secrecy does not help, because the attack is on the key exchange itself. A signature used for login only has to hold at the moment of login, so it can migrate later, though long-lived signing roots need lead time.

<CryptoHarvest />

NIST published the first replacements in 2024: [ML-KEM (FIPS 203) for key establishment and ML-DSA (FIPS 204) for signatures](https://www.nist.gov/cybersecurity-and-privacy/what-post-quantum-cryptography), and its transition report plans to [deprecate quantum-vulnerable public key algorithms after 2030 and disallow them after 2035](https://nvlpubs.nist.gov/nistpubs/ir/2026/NIST.IR.8547.pdf) in its standards. The web has already started on key exchange. Browsers and large providers deploy a hybrid called **X25519MLKEM768**, which runs X25519 and ML-KEM together and mixes both results, so that an attacker has to break both. Cloudflare reported that by February 2026 [over 60% of client connections to its network used post-quantum key agreement, while only about 10% of origin servers behind it could](https://blog.cloudflare.com/radar-origin-pq-key-transparency-aspa/). Signatures and certificates are further behind.

For your own systems, the useful preparation is to know where public key cryptography is used, to use libraries and protocols that can change algorithms, and to look first at data that must stay secret for many years. Ana's medical file is a good example of such data.

## The whole path, from above

Now follow the file once.

Ana opens the notes service. Her browser starts a TLS 1.3 connection: ephemeral key shares produce a secret, the server's signature and certificate show that the other end is notes.example, and derived symmetric keys protect what follows. The server sends a challenge, her phone checks her face and signs, and the server verifies with the public key it stored at registration. She uploads the file. The service, or her own device in an end-to-end design, generates a DEK, encrypts the file with AES-GCM bound to the record identifier, and wraps the DEK for her. She shares it with Bruno, and a second wrapped copy of the same DEK appears. Bruno logs in with his own passkey, unwraps his copy and reads. The recovery key for the whole arrangement is split 2-of-3, so that no single drawer holds it.

<CryptoJourney />

The table below is the view worth keeping: every secret, where it lives, and what Mallory gets by stealing it.

<CryptoWhole />

No row says "nothing can go wrong". Each secret is small, each lives in a particular place, and each theft has a bounded result. That is what a good design gives you: secrets whose loss you can describe in one sentence.

## How it really fails

The mathematics of the standard algorithms is rarely what breaks. What breaks is the handling around it.

Two cases are worth knowing. In 2008 Debian announced that [a distribution-specific change had made OpenSSL's random number generator predictable](https://www.debian.org/security/2008/dsa-1571). SSH keys, VPN keys and certificate keys generated on affected systems since 2006 had to be replaced; the space of possible keys had [collapsed to a few tens of thousands per configuration](https://wiki.debian.org/SSLkeys). The algorithms were fine. In 2017 researchers disclosed [ROCA](https://crocs.fi.muni.cz/public/papers/rsa_ccs17), a flaw in an Infineon library that generated RSA keys on chips: the primes had a special structure that made factoring practical for common sizes, from the public key alone. The keys looked normal. Both failures were in key generation, the one step every other guarantee depends on.

The everyday failures are more modest. A nonce that repeats after a restart. A key committed to a repository. A signature that is parsed but never checked, or a certificate check disabled to make a test pass and then shipped. A KMS policy that lets every service decrypt everything. A protocol invented in an afternoon from good primitives combined badly.

| If you need to | Use | Avoid |
| --- | --- | --- |
| Generate keys, tokens, nonces | The OS secure generator (`secrets`, `os.urandom`, `crypto.getRandomValues`) | General-purpose random functions, time-based seeds |
| Encrypt data | AES-GCM or ChaCha20-Poly1305 from a maintained library | Unauthenticated modes, reused nonces |
| Store passwords | Argon2id (or scrypt, bcrypt) with a salt | Plain SHA-256, or encrypting passwords |
| Protect data in transit | TLS 1.3 with certificate verification on | A custom protocol, disabled verification |
| Store data at rest | Envelope encryption with the KEK in a KMS or HSM, context bound | One key for everything, keys next to data |
| Encrypt to a recipient | HPKE or age | Hand-rolled RSA, textbook RSA |
| Sign | Ed25519 or ECDSA from a library | "Encrypting with the private key" |
| Log users in | Passkeys, with recovery designed as carefully | SMS codes as the only extra factor, weak fallbacks |
| Share a critical key | Shamir or threshold signatures | Cutting the key into pieces |

## Small secrets, in the right places

Each tool we met did the same kind of thing. A cipher turned the problem of protecting a file into the problem of protecting 32 bytes. Key agreement let two strangers create those bytes without sending them, and ephemeral shares let them disappear afterwards. Certificates turned "trust every website" into "trust a short list, and watch it". Envelope encryption turned terabytes into one key inside a module that does not give it out. Secret sharing turned one dangerous object into several harmless ones. Passkeys took the secret off the wire and off the server, and left it in Ana's pocket.

At no point did the secret disappear. So the useful question about any system is where its secrets are now, who can use them, and what happens when one is taken. If you can answer that for your own service, you understand its cryptography better than a list of algorithm names would tell you.

All of this assumes you trust the servers that run the application. What if you don't? I explored that in [Cryptographically Self-Verifying Systems](/writings/cryptographically-self-verifying-systems/).

## Further reading

- [RFC 9846, TLS 1.3](https://www.rfc-editor.org/info/rfc9846/). The protocol in full; the introduction and the handshake overview are readable.
- [RFC 9180, Hybrid Public Key Encryption](https://www.rfc-editor.org/rfc/rfc9180.html). The clearest standard treatment of "wrap a symmetric key with a public key".
- [Web Authentication Level 3](https://www.w3.org/TR/webauthn-3/). Read the verification procedures before implementing passkeys, then use a maintained library.
- [OWASP Cryptographic Storage Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Cryptographic_Storage_Cheat_Sheet.html). Practical guidance on algorithms, key layers and rotation.
- [NIST SP 800-63B-4](https://pages.nist.gov/800-63-4/sp800-63b.html). Authentication requirements, including passwords and syncable authenticators.
- [The age format](https://github.com/C2SP/C2SP/blob/main/age.md). A short specification you can read in one sitting that uses most ideas here.
- [Adi Shamir, "How to Share a Secret"](https://www.cs.tau.ac.il/research/benny.chor/Shamir.html). Two pages, and still the best explanation.
