"use client";

import { useState } from "react";
import { DecryptedNote } from "../lib/types";

interface NoteCardProps {
  note: DecryptedNote;
  onEdit: (note: DecryptedNote) => void;
  onDelete: (id: string) => void;
  onTogglePin: (id: string) => void;
}

export default function NoteCard({ note, onEdit, onDelete, onTogglePin }: NoteCardProps) {
  const [showRaw, setShowRaw] = useState(false);
  const [copied, setCopied] = useState(false);

  const copyContent = async () => {
    await navigator.clipboard.writeText(`${note.title}\n\n${note.content}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const formatDate = (ts: number) => {
    return new Date(ts).toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className={`note-card ${note.pinned ? "pinned" : ""}`}>
      <div>
        <div className="card-header">
          <span className={`badge badge-${note.category}`}>{note.category}</span>
          <div style={{ display: "flex", gap: 4 }}>
            <button
              className="btn btn-icon"
              onClick={() => onTogglePin(note.id)}
              title={note.pinned ? "Unpin Note" : "Pin Note"}
              style={{ color: note.pinned ? "var(--accent)" : "inherit" }}
            >
              📌
            </button>
          </div>
        </div>

        <h4 className="card-title">{note.title}</h4>
        <div className="card-content">{note.content}</div>

        {showRaw && (
          <div className="raw-encrypted-box">
            <div style={{ fontWeight: 700, color: "var(--accent)", marginBottom: 4 }}>
              🔒 AES-256-GCM Ciphertext Payload:
            </div>
            <div><strong>Title IV:</strong> {note.rawEncrypted.titleIv}</div>
            <div><strong>Title Ciphertext:</strong> {note.rawEncrypted.titleCiphertext}</div>
            <div style={{ marginTop: 4 }}><strong>Content IV:</strong> {note.rawEncrypted.contentIv}</div>
            <div><strong>Content Ciphertext:</strong> {note.rawEncrypted.contentCiphertext}</div>
          </div>
        )}
      </div>

      <div className="card-footer">
        <span>{formatDate(note.updatedAt)}</span>

        <div className="card-actions">
          <button
            className="btn btn-icon"
            onClick={() => setShowRaw(!showRaw)}
            title="Inspect Raw Ciphertext"
            style={{ color: showRaw ? "var(--accent)" : "inherit" }}
          >
            🔍
          </button>
          <button className="btn btn-icon" onClick={copyContent} title="Copy decrypted text">
            {copied ? "✓" : "📋"}
          </button>
          <button className="btn btn-icon" onClick={() => onEdit(note)} title="Edit Note">
            ✏️
          </button>
          <button className="btn btn-icon" onClick={() => onDelete(note.id)} title="Delete Note">
            🗑️
          </button>
        </div>
      </div>
    </div>
  );
}
