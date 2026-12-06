# Standalone Windows Installation Guide (v3.0.0)

This folder contains the standalone Windows desktop installer and build tooling for **Smart Expense Tracker v3.0.0** (AI-Powered Personal Finance Management System).

## Contents

- `Smart Expense Tracker Setup 3.0.0.exe` — Full Windows NSIS installation wizard (Desktop & Start Menu shortcuts + uninstaller).
- `win-unpacked/Smart Expense Tracker.exe` — Portable standalone executable folder (run directly without running the setup wizard).
- `build-installer.bat` — One-click Windows batch script to rebuild the `.exe` installer from source.

## How to Install (End Users)

1. Double-click **`Smart Expense Tracker Setup 3.0.0.exe`** (or run `win-unpacked\Smart Expense Tracker.exe` directly).
2. Choose your installation directory and follow the wizard prompts.
3. Launch **Smart Expense Tracker** from your Desktop or Start Menu shortcut.
4. No separate Node.js or MongoDB installation is required — the app runs an embedded Express server on `127.0.0.1` with persistent local storage in `%APPDATA%\Smart Expense Tracker\data` (or connects to MongoDB if `MONGODB_URI` is configured) and supports offline-first syncing.
5. On first launch, a demo account (`demo@expense.com` / `password123`) is seeded automatically, or click **Sign up** to create your own account.

## Rebuild From Source

From the repository root (or by running `installer\build-installer.bat`):

```powershell
npm install
npm --prefix server install
npm run dist:win
```
