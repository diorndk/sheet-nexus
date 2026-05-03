# SheetNexus

Transform Excel and Google Sheets into SQL, JSON, and more — directly in your browser.

## 🎯 Features

- **Excel to SQL** - Generate INSERT queries, CREATE TABLE statements, or stored procedure calls
- **Excel to JSON** - Convert spreadsheets to JSON or JSONL format
- **Diff Checker** - Compare two files with smart key-based or row-by-row comparison
- **Data Preview** - Edit column names, remove columns, and validate data before conversion
- **100% Client-Side** - Your data never leaves your browser
- **No Setup Required** - Start using immediately

## 🚀 Quick Start

### Prerequisites
- Node.js 18.17 or later
- npm or yarn

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd sheet-nexus

# Install dependencies
npm install

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📁 Project Structure

```
src/
├── app/                          # Next.js App Router
│   ├── (tools)/
│   │   ├── sql/page.tsx         # Excel to SQL tool
│   │   ├── json/page.tsx        # Excel to JSON tool
│   │   └── diff/page.tsx        # Diff Checker tool
│   ├── globals.css              # Global styles
│   ├── layout.tsx               # Root layout
│   └── page.tsx                 # Home page
├── components/
│   ├── ui/                      # Primitive UI components
│   │   ├── Alert.tsx
│   │   ├── Button.tsx
│   │   ├── Card.tsx
│   │   └── Input.tsx
│   ├── shared/                  # Shared components
│   │   ├── CopyButton.tsx
│   │   ├── DataPreviewTable.tsx
│   │   └── FileUploader.tsx
│   └── features/                # Feature-specific components (future)
├── hooks/                       # Custom React hooks
│   ├── useCopyToClipboard.ts
│   └── useFileParser.ts
├── lib/
│   ├── parsers/                # Sheet parsing logic
│   ├── converters/             # SQL & JSON conversion
│   ├── diff/                   # Diff algorithm
│   ├── validators/             # Data validation
│   └── utils/                  # Utilities
└── types/                       # TypeScript type definitions
    ├── sheet.ts
    ├── sql.ts
    └── diff.ts
```

## 🛠️ Tech Stack

- **Framework**: Next.js 14+ (App Router)
- **Language**: TypeScript (Strict Mode)
- **Styling**: Tailwind CSS
- **File Processing**: SheetJS (xlsx)
- **Icons**: Lucide React

## 📝 Available Scripts

```bash
# Development
npm run dev

# Build
npm run build

# Production
npm start

# Type checking
npm run type-check

# Linting
npm run lint
```

## 🔄 How It Works

1. **Upload a File** - Select an Excel (.xlsx), CSV, or other supported format
2. **Preview Data** - Edit column names or remove unnecessary columns
3. **Configure Options** - Choose your conversion settings
4. **Generate Output** - Get your converted data instantly
5. **Download or Copy** - Export as file or copy to clipboard

## ✨ Key Features

### Data Validation
- Detects duplicate headers
- Warns about special characters
- Validates before processing

### Type Detection
- Automatically detects: number, string, boolean, date
- Handles NULL/empty values
- Provides type information

### SQL Generation
- Multiple dialects: MySQL, PostgreSQL
- CREATE TABLE queries
- INSERT statements
- Parameterized queries support

### JSON Conversion
- Standard JSON array format
- JSONL (JSON Lines) support
- Pretty printing

### Diff Checking
- Smart key-based comparison
- Row-by-row comparison
- Column mismatch detection
- Change highlighting

## 🔒 Privacy & Security

- **100% Client-Side**: All processing happens in your browser
- **No Server Storage**: Data is never sent to any server
- **No Login Required**: Use anonymously
- **No Tracking**: Complete privacy

## 🚀 Deployment

### Deploy to Vercel (Recommended)

```bash
npm install -g vercel
vercel
```

### Deploy to Other Platforms

The project is a standard Next.js app and can be deployed to:
- Netlify
- AWS Amplify
- Docker
- Any Node.js hosting

## 📦 Phase 2 Features (Planned)

- Column mapping with drag & drop
- Template system (save & reuse configs)
- Data cleaning tools
- Large file optimization
- Google Sheets OAuth integration

## 📄 License

MIT License - feel free to use in your projects

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📧 Support

For issues or questions, please open an issue on GitHub.

---

Made with ❤️ by SheetNexus Team
