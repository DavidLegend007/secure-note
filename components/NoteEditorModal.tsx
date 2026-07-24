"use client";

import { useState, useEffect } from "react";
import { DecryptedNote, NoteCategory } from "../lib/types";

interface NoteEditorModalProps {
  note?: DecryptedNote | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (title: string, content: string, category: NoteCategory, pinned: boolean) => Promise<void>;
}

const CATEGORIES: NoteCategory[] = ["Work", "Personal", "Finance", "Secret", "Code", "Other"];

export default function NoteEditorModal({ note, isOpen, onClose, onSave }: NoteEditorModalProps) {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [category, setCategory] = useState<NoteCategory>("Work");
  const [pinned, setPinned] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (note) {
      setTitle(note.title);
      setContent(note.content);
      setCategory(note.category);
      setPinned(note.pinned);
    } else {
      setTitle("");
      setContent("");
      setCategory("Work");
      setPinned(false);
    }
  }, [note, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;

    setLoading(true);
    await onSave(title, content, category, pinned);
    setLoading(false);
    onClose();
  };

  return (
    <div className="modal-overlay">
      <div className="modal-card fade-in" style={{ maxWidth: 640 }}>
        <div className="modal-header">
          <h3 style={{ fontSize: 16, fontWeight: 700 }}>
            {note ? "Edit Encrypted Note" : "Create New Encrypted Note"}
          </h3>
          <button className="btn btn-icon" onClick={onClose}>×</button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="form-group">
              <label className="form-label">Note Title</label>
              <input
                type="text"
                className="input-field"
                placeholder="Title..."
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                autoFocus
              />
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 16 }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Category</label>
                <select
                  className="select-field"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as NoteCategory)}
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group" style={{ marginBottom: 0, display: "flex", alignItems: "flex-end" }}>
                <label style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer", fontSize: 13 }}>
                  <input
                    type="checkbox"
                    checked={pinned}
                    onChange={(e) => setPinned(e.target.checked)}
                    style={{ accentColor: "var(--accent)", width: 16, height: 16 }}
                  />
                  <span>📌 Pin to top</span>
                </label>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Content (Encrypted Client-side)</label>
              <textarea
                className="textarea-field"
                placeholder="Write your secret note here..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
                required
              />
            </div>

            <div className="crypto-badge" style={{ width: "100%", justifyContent: "center" }}>
              🔐 Encrypted with random IV & AES-GCM 256-bit
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? "Encrypting & Saving..." : note ? "Save Changes" : "Encrypt & Store"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
