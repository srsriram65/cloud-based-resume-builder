# 📄 Cloud-Based Resume Builder (with REST API Backend)

> A lightweight, zero-dependency **Cloud Resume Builder** with live split-screen editing, multiple color themes, **REST API backend persistence**, local storage backup, JSON import/export, and 1-click A4 PDF generation.

---

## ⚡ Backend Connectivity & Features

- **🚀 Backend Server Running**: Connected to local REST API backend at `http://localhost:5000`.
- **💾 Automatic Cloud & Disk Persistence**: All edits save automatically to `resume_data.json` via backend `POST /api/resume` calls.
- **🔄 Local Storage Fallback**: Seamlessly falls back to `localStorage` if running offline or without a server.
- **⚡ Live Split-Screen Editor**: Real-time side-by-side preview updating instantly on every keystroke.
- **🎨 Theme Customization**: 4 color themes (*Modern Navy*, *Slate Minimal*, *Emerald Tech*, *Executive Black*).
- **➕ Dynamic Sections**: Add, edit, or delete entries for Work Experience, Education, Projects, and Skills.
- **🖨️ Formatted A4 PDF Download**: Uses targeted `@media print` CSS engine for single/multi-page A4 PDF output.

---

## 🚀 How to Run the Backend Server

### Option A: Python Backend (Already Running)
```bash
python server.py
```
> Server runs on `http://localhost:5000`. Open `http://localhost:5000` in your web browser!

### Option B: Node.js Backend
```bash
node server.js
```
> Server runs on `http://localhost:5000`.

---

## 📂 REST API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/resume` | Retrieves current resume state from `resume_data.json` |
| `POST` | `/api/resume` | Saves updated resume payload to `resume_data.json` |

---

## 📁 Project Files

```
├── server.py         # Zero-dependency Python REST API backend server
├── server.js         # Zero-dependency Node.js REST API backend server
├── index.html        # Main app layout with live preview & connection status badge
├── styles.css        # Theme variables, styling, and @media print rules
├── app.js            # Frontend logic & async REST API fetch/save handler
├── resume_data.json  # Backend persistence file (created on save)
├── README.md         # Full project documentation
└── .gitignore        # Git ignore rules
```
