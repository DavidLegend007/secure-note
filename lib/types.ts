export type NoteCategory = "Work" | "Personal" | "Finance" | "Secret" | "Code" | "Other";

export interface EncryptedNote {
  id: string;
  titleIv: string;
  titleCiphertext: string;
  contentIv: string;
  contentCiphertext: string;
  category: NoteCategory;
  pinned: boolean;
  createdAt: number;
  updatedAt: number;
}

export interface DecryptedNote {
  id: string;
  title: string;
  content: string;
  category: NoteCategory;
  pinned: boolean;
  createdAt: number;
  updatedAt: number;
  rawEncrypted: {
    titleIv: string;
    titleCiphertext: string;
    contentIv: string;
    contentCiphertext: string;
  };
}

export interface VaultMetadata {
  salt: string;
  checkHash: string;
  createdAt: number;
}
