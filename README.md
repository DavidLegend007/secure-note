<div align="center">
  <h1>🔒 SecureNote — Zero-Knowledge AES-256 Encrypted Notes</h1>
  <p><strong>Client-side end-to-end encrypted notes vault powered by Web Crypto API.</strong></p>

  ![Next.js](https://img.shields.io/badge/Next.js-14-black?style=flat-square&logo=next.js)
  ![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript)
  ![Crypto](https://img.shields.io/badge/AES--GCM-256--bit-3fb950?style=flat-square)
  ![PBKDF2](https://img.shields.io/badge/PBKDF2-100k_rounds-blue?style=flat-square)
  ![License](https://img.shields.io/badge/License-MIT-green?style=flat-square)
  ![DevForge](https://img.shields.io/badge/DevForge-Project_04-58A6FF?style=flat-square)

  [Demo Live](#) · [Report Bug](issues)
</div>

---

## ✨ Security & Features

- **Zero-Knowledge Architecture**: Encryption and decryption occur **100% inside your browser**. Your Master Password and unencrypted notes never leave your device.
- **AES-GCM 256-bit Encryption**: Each note is encrypted using a unique, cryptographically random 12-byte IV (Initialization Vector) and key derived via PBKDF2-HMAC-SHA256 (100,000 iterations).
- **Master Vault Lock / Unlock**: Lock your vault anytime to wipe key material from memory.
- **Categorization & Pinning**: Organize notes into Work, Personal, Finance, Secret, Code, and Other.
- **Raw Ciphertext Inspector**: Inspect the underlying AES-256-GCM ciphertext, IV, and salt for any note.
- **Encrypted Backups**: Export and Import encrypted JSON backups.

---

## 🚀 Quick Start

```bash
# Clone
git clone https://github.com/DavForge/secure-note.git
cd secure-note

# Install
npm install

# Run locally
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## 🛠️ Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Security**: Native Web Crypto API (`crypto.subtle`)
- **Styling**: Custom DevForge Dark Green Design System
- **Storage**: `localStorage` (encrypted ciphertext payloads)

---

## 📄 License

MIT © DevForge · Part of the DevForge open source collection — 20 tools, all domains.
