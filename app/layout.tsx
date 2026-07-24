import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SecureNote — AES-256 Encrypted Notes Vault | DevForge #04",
  description:
    "Zero-knowledge encrypted notes vault using Web Crypto API AES-256-GCM. 100% client-side, master password protected, export/import backups.",
  keywords: ["encrypted notes", "AES-256", "zero-knowledge", "vault", "security", "devforge"],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
