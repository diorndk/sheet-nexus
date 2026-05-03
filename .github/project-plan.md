# 🚀 SheetNexus

SheetNexus adalah web-based tool untuk mengubah dan membandingkan data dari Excel / Google Sheets menjadi format yang siap digunakan oleh developer.

## 🎯 Core Value
Transform spreadsheet into developer-ready data — cepat, langsung di browser, tanpa setup.

---

## 🧩 MVP Features

### 1. Excel / Google Sheet → SQL
- Generate:
  - Generate INSERT query (single & bulk)
  - Generate CREATE TABLE (generate dari header)
  - Generate bulk query with provided Package/Procedure/Function name with parameter from Excel header
  - Parameterized query:
    - `?` (MySQL)
    - `$1` (PostgreSQL)

---

### 2. Excel / Google Sheet → JSON
- Convert table menjadi JSON array

---

### 3. Data Preview
- Tampilkan table sebelum convert
- Basic edit:
  - rename column
  - remove column

---

### 4. Basic Data Handling
- Auto detect:
  - number
  - boolean
  - date
- Handle NULL / empty value

---

### 5. Export Result
- Download hasil sebagai:
  - `.sql`
  - `.json`
- Tidak hanya copy manual

---

### 6. Copy to Clipboard (UX)
- Tombol copy dengan feedback visual:
  - ✅ Copied!
- Meningkatkan usability

---

### 7. Error Handling & Validation
- Handle:
  - header duplikat
  - karakter aneh / spasi
  - kolom kosong
- Berikan warning / auto-fix (optional)

---

### 8. Excel / Google Sheet Diff Checker
- Mode:
  - Smart Diff (key-based, recommended)
  - Row-by-Row Diff (position-based)
- Auto-detect kandidat key column (dengan konfirmasi user)
- Output:
  - Changed (dengan highlight per kolom yang berubah)
  - New rows
  - Missing rows
- Edge case handling:
  - Duplikat key → warning
  - Header mismatch → warning + highlight
  - Kolom yang hilang/tambah → "column diff"
---

### 9. Google Sheets Input (MVP Decision)
- Input via:
  - paste URL Google Sheets (public)
- Tidak menggunakan OAuth (Phase 2)

---

## 🔥 Future Features

### Phase 2
- Column mapping (drag & drop)
- Template (save & reuse config)
- Data cleaning:
  - trim whitespace
  - format date
  - replace value
- Large file optimization
- Google Sheets OAuth integration

---

### Phase 3
- Excel → API generator
- Reverse transform (JSON/SQL → Excel)
- Smart detection (semi-AI)
- Advanced export options

---

### Phase 4
- User account
- Save project
- Cloud storage
- Public API (monetization)

---

## 🧱 Tech Stack

### Frontend
- Next.js (App Router)
- TypeScript
- Tailwind CSS

### Data Processing
- SheetJS (xlsx)
- Client-side processing (default)

### Optional Backend (future)
- Next.js API routes

---

## 🏗️ Architecture

### Phase 1 (MVP)
- 100% client-side
- No database
- No backend required

### Phase 2+
- Optional backend for:
  - auth
  - template storage

---

## 🎯 Target Users
- Developer
- Data Analyst
- QA Engineer

---

## 💰 Monetization (Future)
- Free: basic features
- Paid:
  - unlimited rows
  - template system
  - advanced tools

---

## 🧠 Positioning
All-in-one spreadsheet transformation toolkit for developers.

---

## ⚡ One-liner
SheetNexus helps you transform and compare spreadsheet data into SQL, JSON, and more — directly in your browser.