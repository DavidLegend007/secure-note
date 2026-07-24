# 🔒 SecureNote — Coffre-fort de Notes Chiffrées AES-256

> Un projet de la collection **DevForge** · Outil n°4 sur 20

---

## 🤔 C'est quoi SecureNote ?

**SecureNote** est une application de prise de notes ultra-sécurisée. Contrairement aux applications classiques de notes, vos données sont **chiffrées directement dans votre navigateur** avec un mot de passe maître que vous seul connaissez.

Même si quelqu'un accède à votre ordinateur ou à vos fichiers, il est **impossible de lire vos notes** sans votre mot de passe maître.

---

## 🔐 Comment fonctionne la sécurité ?

1. **Zéro Connaissance (Zero-Knowledge)** : Votre mot de passe maître n'est jamais envoyé sur un serveur. Tout est calculé en local sur votre appareil.
2. **Chiffrement Militaire AES-256-GCM** : Chaque note possède son propre code secret unique (un vecteur d'initialisation IV) et est chiffrée avec l'algorithme AES-256 bits.
3. **Protection par PBKDF2** : Votre mot de passe est renforcé grâce à 100 000 tours de hachage PBKDF2-SHA256 pour résister aux attaques par force brute.

---

## ✨ Fonctionnalités Principales

- 🔐 **Verrouillage instantané** du coffre-fort d'un clic.
- 📌 **Épinglage de notes** importantes en haut de liste.
- 🏷️ **Catégories** : Travail, Personnel, Finance, Secret, Code, Autre.
- 🔍 **Inspecteur de Chiffrement** : Cliquez sur la loupe pour voir le texte chiffré brut (ciphertext et IV).
- 💾 **Exportation & Importation de sauvegardes** chiffrées en fichier JSON.
- 🔎 **Recherche rapide** parmi les notes déchiffrées.

---

## 🚀 Comment l'utiliser ?

```bash
git clone https://github.com/DavForge/secure-note.git
cd secure-note
npm install
npm run dev
```

Puis ouvrez **http://localhost:3000** dans votre navigateur.

---

## 📄 Licence

MIT — Gratuit et Open Source · **DevForge**
