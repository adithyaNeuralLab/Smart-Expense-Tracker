# Standalone Windows Installation Guide

This folder contains the standalone Windows desktop installer and portable build tooling for **Smart Expense Tracker v2.0.0**.

## Contents

- `Smart Expense Tracker Setup 2.0.0.exe` — Full Windows NSIS installation wizard (creates Desktop & Start Menu shortcuts and uninstaller).
- `win-unpacked/Smart Expense Tracker.exe` — Portable standalone executable folder (run directly without running the setup wizard).
- `build-installer.bat` — One-click Windows batch script to rebuild the standalone `.exe` installer from source.

## How to Install (End Users)

1. Double-click **`Smart Expense Tracker Setup 2.0.0.exe`**.
2. Choose your installation directory and follow the wizard prompts.
3. Launch **Smart Expense Tracker** from your Desktop or Start Menu shortcut.
4. No separate Node.js or MongoDB installation is required — the app automatically runs an embedded Express server on `127.0.0.1` with persistent local storage in `%APPDATA%\Smart Expense Tracker\data` (or connects to MongoDB if `MONGODB_URI` is configured).
5. On first launch, a demo account is pre-seeded so you can explore right away (`demo@expense.com` / `password123`), or click **Sign up** to create your own private account.

## Rebuild From Source

From the repository root (or by running `installer\build-installer.bat`):

```powershell
npm install
npm --prefix server install
npm run dist:win
```

> **Note on GitHub Repository Size Limits:** Because the compiled Windows `.exe` installer (~135 MB) exceeds GitHub's 100 MB per-file push limit, `installer/*.exe` and `installer/win-unpacked/` are gitignored in source control and built locally via `npm run dist:win` (or distributed via GitHub Releases).
