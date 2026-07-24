/**
 * Web Crypto API — Native AES-256-GCM + PBKDF2 Implementation
 * 100% Client-Side zero-knowledge encryption
 */

const PBKDF2_ITERATIONS = 100000;
const KEY_LENGTH = 256;

// Convert ArrayBuffer to Hex string
function buf2hex(buffer: ArrayBuffer): string {
  return Array.from(new Uint8Array(buffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

// Convert Hex string to Uint8Array
function hex2buf(hex: string): Uint8Array {
  const bytes = new Uint8Array(Math.ceil(hex.length / 2));
  for (let i = 0; i < bytes.length; i++) {
    bytes[i] = parseInt(hex.substr(i * 2, 2), 16);
  }
  return bytes;
}

// Generate random salt (16 bytes) or IV (12 bytes)
export function getRandomBytes(length: number): string {
  const array = new Uint8Array(length);
  crypto.getRandomValues(array);
  return buf2hex(array.buffer);
}

// Derive CryptoKey from password and salt using PBKDF2
export async function deriveKey(password: string, saltHex: string): Promise<CryptoKey> {
  const enc = new TextEncoder();
  const passwordBuffer = enc.encode(password);
  const saltUint8 = hex2buf(saltHex);

  const baseKey = await crypto.subtle.importKey(
    "raw",
    passwordBuffer,
    "PBKDF2",
    false,
    ["deriveKey"]
  );

  return crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      salt: saltUint8.buffer as ArrayBuffer,
      iterations: PBKDF2_ITERATIONS,
      hash: "SHA-256",
    },
    baseKey,
    { name: "AES-GCM", length: KEY_LENGTH },
    false,
    ["encrypt", "decrypt"]
  );
}

// Encrypt plaintext note with AES-GCM
export async function encryptText(
  plaintext: string,
  key: CryptoKey
): Promise<{ ciphertext: string; iv: string }> {
  const enc = new TextEncoder();
  const ivArray = new Uint8Array(12);
  crypto.getRandomValues(ivArray);

  const encryptedBuffer = await crypto.subtle.encrypt(
    {
      name: "AES-GCM",
      iv: ivArray.buffer as ArrayBuffer,
    },
    key,
    enc.encode(plaintext)
  );

  return {
    ciphertext: buf2hex(encryptedBuffer),
    iv: buf2hex(ivArray.buffer),
  };
}

// Decrypt ciphertext note with AES-GCM
export async function decryptText(
  ciphertextHex: string,
  ivHex: string,
  key: CryptoKey
): Promise<string> {
  const dec = new TextDecoder();
  const ciphertextUint8 = hex2buf(ciphertextHex);
  const ivUint8 = hex2buf(ivHex);

  const decryptedBuffer = await crypto.subtle.decrypt(
    {
      name: "AES-GCM",
      iv: ivUint8.buffer as ArrayBuffer,
    },
    key,
    ciphertextUint8.buffer as ArrayBuffer
  );

  return dec.decode(decryptedBuffer);
}

// Derive a verification hash to confirm password correctness without storing password
export async function createPasswordCheckHash(password: string, saltHex: string): Promise<string> {
  const key = await deriveKey(password, saltHex);
  const testPayload = await encryptText("SECURE_NOTE_VERIFY_KEY", key);
  return JSON.stringify(testPayload);
}

export async function verifyPasswordCheckHash(
  password: string,
  saltHex: string,
  checkHashJson: string
): Promise<boolean> {
  try {
    const key = await deriveKey(password, saltHex);
    const payload = JSON.parse(checkHashJson);
    const decrypted = await decryptText(payload.ciphertext, payload.iv, key);
    return decrypted === "SECURE_NOTE_VERIFY_KEY";
  } catch {
    return false;
  }
}
