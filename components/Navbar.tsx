"use client";

interface NavbarProps {
  isUnlocked: boolean;
  onLock: () => void;
  onNewNote: () => void;
  onExportBackup: () => void;
  onImportBackup: () => void;
  onResetVault: () => void;
  noteCount: number;
}

export default function Navbar({
  isUnlocked,
  onLock,
  onNewNote,
  onExportBackup,
  onImportBackup,
  onResetVault,
  noteCount,
}: NavbarProps) {
  return (
    <nav className="navbar">
      <a href="/" className="navbar-brand">
        <div className="navbar-logo">🔒</div>
        <span className="navbar-name">
          Secure<span>Note</span>
        </span>
        <span className="navbar-badge">AES-256-GCM · DevForge #04</span>
      </a>

      <div className="navbar-actions">
        {isUnlocked && (
          <>
            <button className="btn btn-primary" onClick={onNewNote}>
              + New Note
            </button>
            <button className="btn btn-secondary" onClick={onExportBackup} title="Export Encrypted Backup">
              💾 Export
            </button>
            <button className="btn btn-secondary" onClick={onImportBackup} title="Import Encrypted Backup">
              📂 Import
            </button>

            <span className="crypto-badge" style={{ marginLeft: 8 }}>
              🔓 Unlocked ({noteCount})
            </span>

            <button className="btn btn-secondary" onClick={onLock}>
              🔒 Lock Vault
            </button>
          </>
        )}

        {!isUnlocked && (
          <button className="btn btn-danger" onClick={onResetVault} style={{ fontSize: 12 }}>
            ⚠️ Reset Vault
          </button>
        )}
      </div>
    </nav>
  );
}
