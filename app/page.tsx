"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import Navbar from "../components/Navbar";
import VaultLock from "../components/VaultLock";
import NoteCard from "../components/NoteCard";
import NoteEditorModal from "../components/NoteEditorModal";
import {
  deriveKey,
  createPasswordCheckHash,
  verifyPasswordCheckHash,
  encryptText,
  decryptText,
  getRandomBytes,
} from "../lib/crypto";
import {
  getVaultMetadata,
  saveVaultMetadata,
  getEncryptedNotes,
  saveEncryptedNotes,
  clearVaultStorage,
} from "../lib/storage";
import { DecryptedNote, EncryptedNote, NoteCategory, VaultMetadata } from "../lib/types";

const CATEGORIES: ("All" | NoteCategory)[] = ["All", "Work", "Personal", "Finance", "Secret", "Code", "Other"];

export default function Home() {
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [isNewVault, setIsNewVault] = useState(false);
  const [masterKey, setMasterKey] = useState<CryptoKey | null>(null);
  const [vaultMeta, setVaultMeta] = useState<VaultMetadata | null>(null);

  const [decryptedNotes, setDecryptedNotes] = useState<DecryptedNote[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<"All" | NoteCategory>("All");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingNote, setEditingNote] = useState<DecryptedNote | null>(null);

  // Check vault status on mount
  useEffect(() => {
    const meta = getVaultMetadata();
    if (!meta) {
      setIsNewVault(true);
    } else {
      setVaultMeta(meta);
      setIsNewVault(false);
    }
  }, []);

  // Decrypt all notes using active master key
  const decryptAllNotes = useCallback(async (key: CryptoKey, encNotes: EncryptedNote[]) => {
    const decryptedList: DecryptedNote[] = [];

    for (const encNote of encNotes) {
      try {
        const title = await decryptText(encNote.titleCiphertext, encNote.titleIv, key);
        const content = await decryptText(encNote.contentCiphertext, encNote.contentIv, key);

        decryptedList.push({
          id: encNote.id,
          title,
          content,
          category: encNote.category,
          pinned: encNote.pinned,
          createdAt: encNote.createdAt,
          updatedAt: encNote.updatedAt,
          rawEncrypted: {
            titleIv: encNote.titleIv,
            titleCiphertext: encNote.titleCiphertext,
            contentIv: encNote.contentIv,
            contentCiphertext: encNote.contentCiphertext,
          },
        });
      } catch (e) {
        console.error("Failed to decrypt note", encNote.id, e);
      }
    }

    setDecryptedNotes(decryptedList);
  }, []);

  // Unlock Vault
  const handleUnlock = async (password: string): Promise<boolean> => {
    if (!vaultMeta) return false;

    const isValid = await verifyPasswordCheckHash(password, vaultMeta.salt, vaultMeta.checkHash);
    if (!isValid) return false;

    const key = await deriveKey(password, vaultMeta.salt);
    setMasterKey(key);
    setIsUnlocked(true);

    const encNotes = getEncryptedNotes();
    await decryptAllNotes(key, encNotes);
    return true;
  };

  // Create Vault
  const handleCreateVault = async (password: string) => {
    const salt = getRandomBytes(16);
    const checkHash = await createPasswordCheckHash(password, salt);

    const meta: VaultMetadata = {
      salt,
      checkHash,
      createdAt: Date.now(),
    };

    saveVaultMetadata(meta);
    setVaultMeta(meta);

    const key = await deriveKey(password, salt);
    setMasterKey(key);
    setIsNewVault(false);
    setIsUnlocked(true);
    setDecryptedNotes([]);
  };

  // Lock Vault
  const handleLock = () => {
    setIsUnlocked(false);
    setMasterKey(null);
    setDecryptedNotes([]);
  };

  // Reset Vault completely
  const handleResetVault = () => {
    if (confirm("Are you sure you want to reset your vault? All encrypted data will be deleted permanently!")) {
      clearVaultStorage();
      setIsUnlocked(false);
      setMasterKey(null);
      setVaultMeta(null);
      setIsNewVault(true);
      setDecryptedNotes([]);
    }
  };

  // Save/Update Note
  const handleSaveNote = async (
    title: string,
    content: string,
    category: NoteCategory,
    pinned: boolean
  ) => {
    if (!masterKey) return;

    const now = Date.now();
    const titleEnc = await encryptText(title, masterKey);
    const contentEnc = await encryptText(content, masterKey);

    const encNotes = getEncryptedNotes();

    if (editingNote) {
      // Update existing
      const updatedEncNotes = encNotes.map((n) =>
        n.id === editingNote.id
          ? {
              ...n,
              titleIv: titleEnc.iv,
              titleCiphertext: titleEnc.ciphertext,
              contentIv: contentEnc.iv,
              contentCiphertext: contentEnc.ciphertext,
              category,
              pinned,
              updatedAt: now,
            }
          : n
      );

      saveEncryptedNotes(updatedEncNotes);
      await decryptAllNotes(masterKey, updatedEncNotes);
    } else {
      // Create new
      const newEncNote: EncryptedNote = {
        id: crypto.randomUUID(),
        titleIv: titleEnc.iv,
        titleCiphertext: titleEnc.ciphertext,
        contentIv: contentEnc.iv,
        contentCiphertext: contentEnc.ciphertext,
        category,
        pinned,
        createdAt: now,
        updatedAt: now,
      };

      const updatedEncNotes = [newEncNote, ...encNotes];
      saveEncryptedNotes(updatedEncNotes);
      await decryptAllNotes(masterKey, updatedEncNotes);
    }

    setEditingNote(null);
  };

  // Delete Note
  const handleDeleteNote = async (id: string) => {
    if (!masterKey) return;
    const encNotes = getEncryptedNotes().filter((n) => n.id !== id);
    saveEncryptedNotes(encNotes);
    await decryptAllNotes(masterKey, encNotes);
  };

  // Toggle Pin Note
  const handleTogglePin = async (id: string) => {
    if (!masterKey) return;
    const encNotes = getEncryptedNotes().map((n) =>
      n.id === id ? { ...n, pinned: !n.pinned } : n
    );
    saveEncryptedNotes(encNotes);
    await decryptAllNotes(masterKey, encNotes);
  };

  // Export Backup JSON
  const handleExportBackup = () => {
    const data = {
      vaultMetadata: getVaultMetadata(),
      encryptedNotes: getEncryptedNotes(),
      exportedAt: new Date().toISOString(),
    };
    const jsonStr = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonStr], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `secure_note_backup_${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Import Backup JSON
  const handleImportBackup = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".json";
    input.onchange = (e: Event) => {
      const target = e.target as HTMLInputElement;
      const file = target.files?.[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = async (evt) => {
        try {
          const content = evt.target?.result as string;
          const parsed = JSON.parse(content);
          if (parsed.vaultMetadata && Array.isArray(parsed.encryptedNotes)) {
            saveVaultMetadata(parsed.vaultMetadata);
            saveEncryptedNotes(parsed.encryptedNotes);
            alert("Backup imported successfully! Please lock/unlock vault to load.");
            handleLock();
          } else {
            alert("Invalid backup file structure.");
          }
        } catch {
          alert("Failed to parse backup file.");
        }
      };
      reader.readAsText(file);
    };
    input.click();
  };

  // Filter & Search notes
  const filteredNotes = useMemo(() => {
    return decryptedNotes
      .filter((n) => {
        const matchesCategory = selectedCategory === "All" || n.category === selectedCategory;
        const matchesSearch =
          n.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          n.content.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesCategory && matchesSearch;
      })
      .sort((a, b) => {
        if (a.pinned && !b.pinned) return -1;
        if (!a.pinned && b.pinned) return 1;
        return b.updatedAt - a.updatedAt;
      });
  }, [decryptedNotes, searchQuery, selectedCategory]);

  return (
    <div>
      <Navbar
        isUnlocked={isUnlocked}
        onLock={handleLock}
        onNewNote={() => {
          setEditingNote(null);
          setIsModalOpen(true);
        }}
        onExportBackup={handleExportBackup}
        onImportBackup={handleImportBackup}
        onResetVault={handleResetVault}
        noteCount={decryptedNotes.length}
      />

      {!isUnlocked && (
        <VaultLock
          isNewVault={isNewVault}
          onUnlock={handleUnlock}
          onCreateVault={handleCreateVault}
        />
      )}

      {isUnlocked && (
        <main className="main-container fade-in">
          {/* Controls Bar */}
          <div className="controls-bar">
            <input
              type="text"
              className="search-input"
              placeholder="🔍 Search encrypted notes by title or content..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />

            <div className="category-chips">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  className={`chip ${selectedCategory === cat ? "active" : ""}`}
                  onClick={() => setSelectedCategory(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Notes Grid */}
          {filteredNotes.length > 0 ? (
            <div className="notes-grid">
              {filteredNotes.map((note) => (
                <NoteCard
                  key={note.id}
                  note={note}
                  onEdit={(n) => {
                    setEditingNote(n);
                    setIsModalOpen(true);
                  }}
                  onDelete={handleDeleteNote}
                  onTogglePin={handleTogglePin}
                />
              ))}
            </div>
          ) : (
            <div className="empty-vault">
              <div style={{ fontSize: 40, marginBottom: 12 }}>🛡️</div>
              <h3>No notes found</h3>
              <p>Your vault is empty or no notes match your current search/filter criteria.</p>
              <button
                className="btn btn-primary"
                onClick={() => {
                  setEditingNote(null);
                  setIsModalOpen(true);
                }}
              >
                + Create Encrypted Note
              </button>
            </div>
          )}
        </main>
      )}

      <NoteEditorModal
        note={editingNote}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveNote}
      />
    </div>
  );
}
