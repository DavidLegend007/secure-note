import { EncryptedNote, VaultMetadata } from "./types";

const METADATA_KEY = "devforge_secure_note_meta";
const NOTES_KEY = "devforge_secure_note_encrypted_notes";

export function getVaultMetadata(): VaultMetadata | null {
  if (typeof window === "undefined") return null;
  const data = localStorage.getItem(METADATA_KEY);
  if (!data) return null;
  try {
    return JSON.parse(data);
  } catch {
    return null;
  }
}

export function saveVaultMetadata(meta: VaultMetadata): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(METADATA_KEY, JSON.stringify(meta));
}

export function getEncryptedNotes(): EncryptedNote[] {
  if (typeof window === "undefined") return [];
  const data = localStorage.getItem(NOTES_KEY);
  if (!data) return [];
  try {
    return JSON.parse(data);
  } catch {
    return [];
  }
}

export function saveEncryptedNotes(notes: EncryptedNote[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(NOTES_KEY, JSON.stringify(notes));
}

export function clearVaultStorage(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(METADATA_KEY);
  localStorage.removeItem(NOTES_KEY);
}
