"use client";

import { useState } from "react";

interface VaultLockProps {
  isNewVault: boolean;
  onUnlock: (password: string) => Promise<boolean>;
  onCreateVault: (password: string) => Promise<void>;
}

export default function VaultLock({ isNewVault, onUnlock, onCreateVault }: VaultLockProps) {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!password) {
      setError("Please enter your Master Password.");
      return;
    }

    if (isNewVault) {
      if (password.length < 6) {
        setError("Master password must be at least 6 characters long.");
        return;
      }
      if (password !== confirmPassword) {
        setError("Passwords do not match.");
        return;
      }
      setLoading(true);
      await onCreateVault(password);
      setLoading(false);
    } else {
      setLoading(true);
      const success = await onUnlock(password);
      setLoading(false);
      if (!success) {
        setError("Invalid Master Password. Encryption key derivation failed.");
      }
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-card fade-in">
        <div className="modal-header">
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ fontSize: 24 }}>{isNewVault ? "🛡️" : "🔐"}</span>
            <div>
              <h3 style={{ fontSize: 16, fontWeight: 700 }}>
                {isNewVault ? "Create Encrypted Vault" : "Vault Locked"}
              </h3>
              <p style={{ fontSize: 12, color: "var(--text-secondary)" }}>
                {isNewVault
                  ? "Set a Master Password to encrypt your notes locally with AES-256."
                  : "Enter your Master Password to decrypt your vault."}
              </p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="crypto-badge" style={{ marginBottom: 16, width: "100%", justifyContent: "center" }}>
              🔒 PBKDF2-HMAC-SHA256 (100,000 rounds) + AES-GCM 256-bit
            </div>

            <div className="form-group">
              <label className="form-label">Master Password</label>
              <input
                type="password"
                className="input-field"
                placeholder="Enter master password…"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoFocus
              />
            </div>

            {isNewVault && (
              <div className="form-group">
                <label className="form-label">Confirm Master Password</label>
                <input
                  type="password"
                  className="input-field"
                  placeholder="Re-enter master password…"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
              </div>
            )}

            {error && (
              <div style={{ color: "var(--red)", fontSize: 12, marginTop: 10, display: "flex", alignItems: "center", gap: 6 }}>
                <span>⚠️</span> {error}
              </div>
            )}
          </div>

          <div className="modal-footer">
            <button type="submit" className="btn btn-primary" style={{ width: "100%" }} disabled={loading}>
              {loading ? "Deriving Key & Decrypting…" : isNewVault ? "Create Vault & Encrypt" : "Unlock Vault"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
