# AES-128 Decryption and ECDSA Digital Signature



---

## Step 1 - Find the Correct Symmetric Key

We were given three 128-bit keys in HEX format and the SHA-256 hash of the correct one. The goal was to figure out which key matches the hash.

Keys to check:
- `68544020247570407220244063724074`
- `54684020247570407220244063724074`
- `54684020247570407220244063727440`

Target SHA-256 hash:
```
f28fe539655fd6f7275a09b7c3508a3f81573fc42827ce34ddf1ec8d5c2421c3
```

To do this, I used https://tools.keycdn.com/sha256-online-generator. I pasted each key one by one and compared the output hash with the target. The second key matched.

Correct key:
```
54684020247570407220244063724074
```

---

## Step 2 - Decrypt the AES-128-CBC Message

With the correct key found, the next step was to decrypt the message.

Encrypted message (HEX):
```
876b4e970c3516f333bcf5f16d546a87aaeea5588ead29d213557efc1903997e
```

Initialization vector (HEX):
```
656e6372797074696f6e496e74566563
```

First, I used https://codebeautify.org/hex-string-converter to convert the key and IV from HEX to plain text so I could use them in the decryption tool.

Then I went to http://aes.online-domain-tools.com/ and configured it as follows:
- Mode: CBC
- Key: the correct key from Step 1
- IV: the initialization vector above
- Input: the encrypted HEX message

After decrypting, the result was:

```
Hello Blockchain!
```

---

## Step 3 - Generate an Elliptic Curve Key Pair

For the signing part we need an asymmetric key pair. I used https://8gwifi.org/rsasignverifyfunctions.jsp which also supports EC keys.

I selected the EC algorithm with the SECP256R1 (P-256) curve and generated a new key pair. The tool gave me a private key and a public key in PEM format.

Public key:
```
-----BEGIN PUBLIC KEY-----
MFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAEBeAPTEsZ/0V4MvSUpFq5LgdbKMvv
GhQ5mDKL0q8jV6236ApfGMwZ+JoC5urTFNJ8+YaHyN9DFkR9Y+2EBT1u8w==
-----END PUBLIC KEY-----
```

---

## Step 4 - Create a Digital Signature

Using the same tool (https://8gwifi.org/rsasignverifyfunctions.jsp), I signed the decrypted message from Step 2.

I pasted the private key, selected ECDSA with SHA-256 as the algorithm, and entered `Hello Blockchain!` as the message to sign. The tool generated the following signature:

```
3045022100a8b2eca6606778de1061e0f932413aede53021c7931227e1f2190add7
0242d2702204eac58f6a85797f0ecd7f1e4f1755a2c12f1ad9851a1b25a82bbd2
6d0aab9e41
```

---

## Results Summary

| # | Item | Value |
|---|------|-------|
| 1 | Correct symmetric key | `54684020247570407220244063724074` |
| 2 | Decrypted message | `Hello Blockchain!` |
| 3 | EC public key | see Step 3 above |
| 4 | Digital signature | see Step 4 above |