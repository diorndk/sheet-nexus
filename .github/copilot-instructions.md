# SheetNexus — Copilot Instructions

Web-based spreadsheet transformation tool (Excel/Google Sheets → SQL, JSON, Diff Checker).
100% client-side processing. Solo developer project. Deployed on Vercel.

---

## Stack
- Next.js 14+ App Router, TypeScript (strict), Tailwind CSS
- SheetJS (xlsx) for client-side file processing
- No separate backend — Next.js API Routes only when needed (Phase 2+)

## Folder Structure
```
src/
├── app/                    # App Router pages & API routes
│   ├── (tools)/sql/        # Excel → SQL
│   ├── (tools)/json/       # Excel → JSON
│   ├── (tools)/diff/       # Diff Checker
│   └── api/sheets-proxy/   # Google Sheets CORS proxy (Phase 2)
├── components/
│   ├── ui/                 # Primitive components
│   ├── shared/             # FileUploader, DataPreviewTable, CopyButton
│   └── features/           # sql/, json/, diff/ feature components
├── lib/
│   ├── parsers/            # SheetJS wrappers
│   ├── converters/         # to-sql.ts, to-json.ts
│   ├── diff/               # key-based.ts, row-based.ts
│   ├── validators/         # header.ts — validate before processing
│   └── utils/              # download.ts, clipboard.ts, type-detector.ts
├── hooks/                  # useFileParser, useDiff, useCopyToClipboard
└── types/                  # sheet.ts, diff.ts, sql.ts
```

---

## Hard Rules

**TypeScript**
- Strict mode always. Never use `any`.
- All lib functions return `Result<T>` — never throw.
- Define all domain types in `/types`.

**React & Components**
- Default to Server Component. Add `'use client'` only for useState/useEffect/browser APIs.
- Never put business logic inside components — logic lives in `/lib`.
- All props must have explicit `interface` definition.
- Custom hooks for all stateful logic.

**Styling**
- Tailwind utility classes only. No inline styles. No CSS modules.
- Use `cn()` (clsx + tailwind-merge) for conditional classes.

**Imports**
- Always use `@/` path alias. No relative imports deeper than 1 level.
- Import order: React/Next → third-party → types → lib → components.

**Next.js**
- Every `page.tsx` must export `metadata`.
- API Routes: always validate input, always return typed `NextResponse`.
- Never cache Google Sheets proxy: `{ next: { revalidate: 0 } }`.

**Data & Privacy**
- Never store file content in localStorage, URL params, or any external service.
- Always validate headers before processing (duplicates, special chars, empty).
- Diff Checker: always confirm key column with user before running Smart Diff.

---

## Key Types (Reference)
```ts
type CellValue = string | number | boolean | null
type SheetRow = Record<string, CellValue>
type Result<T> = { success: true; data: T } | { success: false; error: string }
type DiffMode = 'smart' | 'row-by-row'
type SqlDialect = 'mysql' | 'postgresql'
```
