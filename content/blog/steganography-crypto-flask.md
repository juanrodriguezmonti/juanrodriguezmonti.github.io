---
title: "Steganography & Cryptography: Hiding Encrypted Messages in Images with Python and Flask"
date: "2024-06-17"
updated: "2026-12-31"
description: "A practical guide to combining steganography and public-key cryptography to hide and retrieve encrypted messages in images, using Python and Flask."
---

![Illustration of a padlock on a laptop screen](/cover1_stego.png)

In this article we combine steganography and public-key cryptography to hide messages inside images and get them back. It's useful for covert communication, for understanding how both techniques work, or simply for fun. We'll use Python for the core logic and Flask to provide a simple web interface.

## 1. Introduction: Why Combine Steganography and Cryptography?

Steganography is the practice of hiding information within other non-secret data, such as embedding a message inside an image. Cryptography, on the other hand, transforms information so that only authorized parties can read it. By combining both, we get a message that isn't visible at first sight and that can't be read, if someone finds it, without the right key.

**Real-world applications:**
- Covert channels, where the existence of the message must go unnoticed
- Carrying metadata inside an image without changing how it looks
- Capture the Flag challenges and forensic training

It is not a good fit for copyright watermarks. The technique we'll use disappears as soon as the image is resized or converted to JPEG.

## 2. Generating Keys and Encrypting a Message

RSA can only encrypt very short messages: 190 bytes with a 2048-bit key and OAEP with SHA-256. The usual solution is **hybrid encryption**. We encrypt the message with a random AES key, and use RSA only to protect that key.

```python showLineNumbers title="stego/crypto.py"
import os

from cryptography.hazmat.primitives import hashes, serialization
from cryptography.hazmat.primitives.asymmetric import padding, rsa
from cryptography.hazmat.primitives.ciphers.aead import AESGCM

OAEP = padding.OAEP(
    mgf=padding.MGF1(algorithm=hashes.SHA256()),
    algorithm=hashes.SHA256(),
    label=None,
)


def generate_keys():
    private_key = rsa.generate_private_key(public_exponent=65537, key_size=3072)
    return private_key, private_key.public_key()


def save_private_key(private_key, filename: str, password: bytes) -> None:
    pem = private_key.private_bytes(
        encoding=serialization.Encoding.PEM,
        format=serialization.PrivateFormat.PKCS8,
        encryption_algorithm=serialization.BestAvailableEncryption(password),
    )
    with open(filename, "wb") as f:
        f.write(pem)


def load_private_key(filename: str, password: bytes):
    with open(filename, "rb") as f:
        return serialization.load_pem_private_key(f.read(), password)


def encrypt_message(message: str, public_key) -> bytes:
    key = AESGCM.generate_key(bit_length=256)
    nonce = os.urandom(12)
    ciphertext = AESGCM(key).encrypt(nonce, message.encode(), None)
    return public_key.encrypt(key, OAEP) + nonce + ciphertext


def decrypt_message(data: bytes, private_key) -> str:
    size = private_key.key_size // 8
    key = private_key.decrypt(data[:size], OAEP)
    nonce, ciphertext = data[size : size + 12], data[size + 12 :]
    return AESGCM(key).decrypt(nonce, ciphertext, None).decode()
```

AES-GCM also detects changes: if a single bit of the ciphertext is modified, decryption fails. What it doesn't prove is **who** wrote the message, because anyone with the public key can encrypt. For that you need a signature.

**Tip:** Never share your private key or store it in a repository. That's why the function above only saves it protected with a password.

## 3. Hiding the Encrypted Message in an Image

We'll use `Pillow` and `NumPy` to replace the least significant bit (LSB) of each color value. A red of 200 becomes at most 201, a difference the eye can't see. The first 32 bits store the length of the message, so whoever extracts it doesn't need to know it in advance.

```python showLineNumbers title="stego/lsb.py"
import numpy as np
from PIL import Image

HEADER = 4  # bytes that store the length


def hide_data(image: Image.Image, data: bytes) -> Image.Image:
    pixels = np.array(image.convert("RGB"))
    flat = pixels.reshape(-1)

    payload = len(data).to_bytes(HEADER, "big") + data
    bits = np.unpackbits(np.frombuffer(payload, dtype=np.uint8))
    if bits.size > flat.size:
        raise ValueError("The message is too large for this image")

    # 0xFE keeps the seven upper bits and clears the last one
    flat[: bits.size] = (flat[: bits.size] & 0xFE) | bits
    return Image.fromarray(pixels)


def extract_data(image: Image.Image) -> bytes:
    flat = np.array(image.convert("RGB")).reshape(-1)

    def read(start: int, count: int) -> bytes:
        bits = flat[start * 8 : (start + count) * 8] & 1
        return np.packbits(bits).tobytes()

    length = int.from_bytes(read(0, HEADER), "big")
    if (HEADER + length) * 8 > flat.size:
        raise ValueError("This image has no hidden message")
    return read(HEADER, length)
```

**Security note:** Save the result in a lossless format such as PNG. LSB steganography can be detected with statistical analysis, especially when the message fills a good part of the image.

## 4. The Whole Process

```python showLineNumbers title="example.py"
from PIL import Image

from stego.crypto import decrypt_message, encrypt_message, generate_keys
from stego.lsb import extract_data, hide_data

private_key, public_key = generate_keys()

# Sender: only needs the public key
encrypted = encrypt_message("This is a top secret message!", public_key)
hide_data(Image.open("cover.png"), encrypted).save("cover_stego.png")

# Receiver: needs the private key
hidden = extract_data(Image.open("cover_stego.png"))
print(decrypt_message(hidden, private_key))
```

![Illustration of a padlock over an image that dissolves into binary code](/cover2_stego.png)

## 5. Serving with Flask

A small Flask application makes the process accessible to non-technical users. Think about where it runs: the server sees the message in plain text and holds the private key, so this version is meant for your own machine.

```python showLineNumbers title="web.py"
import io
import os

from cryptography.exceptions import InvalidTag
from flask import Flask, jsonify, request, send_file
from PIL import Image, UnidentifiedImageError

from stego.crypto import decrypt_message, encrypt_message, load_private_key
from stego.lsb import extract_data, hide_data

app = Flask(__name__)
app.config["MAX_CONTENT_LENGTH"] = 10 * 1024 * 1024  # 10 MB

private_key = load_private_key("private.pem", os.environ["KEY_PASSWORD"].encode())


@app.post("/hide")
def hide():
    try:
        image = Image.open(request.files["image"].stream)
        data = encrypt_message(request.form["message"], private_key.public_key())
        result = hide_data(image, data)
    except (UnidentifiedImageError, ValueError) as error:
        return jsonify(error=str(error)), 400

    output = io.BytesIO()
    result.save(output, format="PNG")
    output.seek(0)
    return send_file(
        output,
        mimetype="image/png",
        as_attachment=True,
        download_name="stego.png",
    )


@app.post("/reveal")
def reveal():
    try:
        data = extract_data(Image.open(request.files["image"].stream))
        return jsonify(message=decrypt_message(data, private_key))
    except (UnidentifiedImageError, ValueError, InvalidTag):
        return jsonify(error="No readable message in this image"), 400
```

Create the key once with `generate_keys` and `save_private_key`, and start the application with `flask --app web run`. Don't use `debug=True` outside your machine: Flask's debugger lets whoever reaches it run code.

The two endpoints are all a simple form like this one needs:

![Mockup of a form with an image field, a message field, and buttons to hide and reveal](/flask_stego_ui.png)

## 6. Best Practices and Security Considerations

- Use lossless image formats (PNG) to avoid losing the message.
- Don't publish the original image: comparing both reveals the change immediately.
- Keep the message small compared to the image.
- Sign the message if the receiver needs to know who wrote it.
- Never store or transmit private keys unprotected.

## 7. Frequently Asked Questions (FAQ)

**Q: Can I use JPEG images?**  
A: As the source, yes. The result has to be PNG or BMP, because JPEG compression destroys the hidden data. Many social networks and messaging apps recompress images, with the same effect.

**Q: How much data can I hide?**  
A: One bit per color value, three per pixel. A 400x300 image holds 45,000 bytes, minus about 420 for the header and the encryption.

**Q: Is this method undetectable?**  
A: No. Encryption protects the content, but statistical analysis can reveal that there is something hidden.

**Q: Can I use other encryption algorithms?**  
A: Yes. X25519 with an authenticated cipher gives you the same scheme with much smaller keys, which matters when every byte counts.

## 8. Further Resources

- [cryptography Python library](https://cryptography.io/)
- [Pillow (PIL) documentation](https://pillow.readthedocs.io/en/stable/)
- [Steganography on Wikipedia](https://en.wikipedia.org/wiki/Steganography)
- [OWASP Cryptographic Storage Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Cryptographic_Storage_Cheat_Sheet.html)

## 9. Glossary

- **Steganography:** Hiding information within other non-secret data.
- **Cryptography:** Transforming information so only authorized parties can read it.
- **LSB (Least Significant Bit):** The lowest bit in a byte, often used for hiding data in images.
- **RSA:** A public-key algorithm. Here it only protects the AES key.
- **AES-GCM:** A symmetric cipher that also detects changes in the data.
- **Flask:** A lightweight Python web framework.

## 10. Conclusion

Cryptography hides what the message says, and steganography hides that there is a message. Together they complement each other well, as long as you remember which one protects you: if the message is found, all the security depends on the encryption and on how you keep your key.

*All images in this article were generated for demonstration purposes.*
