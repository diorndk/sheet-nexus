import { Metadata } from 'next';
import Link from 'next/link';
import { Database, FileJson, GitCompare, FlaskConical, FileText, Code2, Wand2, LayoutGrid, ArrowRight, Shield, Zap, Lock } from 'lucide-react';

export const metadata: Metadata = {
  title: 'SheetNexus - Spreadsheet Transformation Tool',
  description: 'Transform Excel and Google Sheets into SQL, JSON, and more — directly in your browser. 100% client-side, no data storage.',
};

export default function Home() {
  const tools = [
    {
      title: 'Excel → SQL',
      description: 'Generate INSERT, CREATE TABLE, stored procedures, functions, and parameterized queries from your spreadsheet.',
      icon: Database,
      href: '/sql',
      gradient: 'from-blue-500 to-indigo-600',
      lightBg: 'bg-blue-50',
      border: 'border-blue-100',
      iconBg: 'bg-gradient-to-br from-blue-500 to-indigo-600',
      tag: 'SQL',
      tagColor: 'bg-blue-100 text-blue-700',
    },
    {
      title: 'Excel → JSON',
      description: 'Transform any spreadsheet table into a clean JSON array, ready to use in your API or code.',
      icon: FileJson,
      href: '/json',
      gradient: 'from-emerald-500 to-teal-600',
      lightBg: 'bg-emerald-50',
      border: 'border-emerald-100',
      iconBg: 'bg-gradient-to-br from-emerald-500 to-teal-600',
      tag: 'JSON',
      tagColor: 'bg-emerald-100 text-emerald-700',
    },
    {
      title: 'Diff Checker',
      description: 'Compare two spreadsheets with smart key-based matching. Spot changed, added, and removed rows instantly.',
      icon: GitCompare,
      href: '/diff',
      gradient: 'from-violet-500 to-purple-600',
      lightBg: 'bg-violet-50',
      border: 'border-violet-100',
      iconBg: 'bg-gradient-to-br from-violet-500 to-purple-600',
      tag: 'Diff',
      tagColor: 'bg-violet-100 text-violet-700',
    },
    {
      title: 'Playground',
      description: 'Explore any spreadsheet: filter rows by column, detect and highlight duplicate data instantly.',
      icon: FlaskConical,
      href: '/playground',
      border: 'border-orange-100',
      iconBg: 'bg-gradient-to-br from-orange-400 to-rose-500',
      tag: 'Explore',
      tagColor: 'bg-orange-100 text-orange-700',
    },
    {
      title: 'Markdown Table',
      description: 'Convert your spreadsheet into a Markdown table, ready to paste into GitHub READMEs or Notion.',
      icon: FileText,
      href: '/markdown',
      border: 'border-teal-100',
      iconBg: 'bg-gradient-to-br from-teal-400 to-cyan-600',
      tag: 'Markdown',
      tagColor: 'bg-teal-100 text-teal-700',
    },
    {
      title: 'Interface Generator',
      description: 'Generate TypeScript, Java, C#, or Golang model interfaces from your spreadsheet columns.',
      icon: Code2,
      href: '/interface',
      border: 'border-violet-100',
      iconBg: 'bg-gradient-to-br from-violet-500 to-indigo-600',
      tag: 'Code',
      tagColor: 'bg-violet-100 text-violet-700',
    },
    {
      title: 'Data Cleaner',
      description: 'Trim whitespace, normalize text case, remove empty rows, and fix number formatting.',
      icon: Wand2,
      href: '/cleaner',
      border: 'border-emerald-100',
      iconBg: 'bg-gradient-to-br from-emerald-400 to-green-600',
      tag: 'Clean',
      tagColor: 'bg-emerald-100 text-emerald-700',
    },
    {
      title: 'Pivot Table',
      description: 'Group your data by any column and aggregate values with COUNT, SUM, AVG, MIN, or MAX.',
      icon: LayoutGrid,
      href: '/pivot',
      border: 'border-amber-100',
      iconBg: 'bg-gradient-to-br from-amber-400 to-orange-500',
      tag: 'Pivot',
      tagColor: 'bg-amber-100 text-amber-700',
    },
  ];

  const features = [
    {
      icon: Lock,
      title: '100% Client-Side',
      description: 'Your data never leaves your browser. Zero server, zero risk.',
      color: 'text-indigo-600',
      bg: 'bg-indigo-50',
    },
    {
      icon: Zap,
      title: 'Instant Processing',
      description: 'Parse and convert thousands of rows in milliseconds.',
      color: 'text-amber-600',
      bg: 'bg-amber-50',
    },
    {
      icon: Shield,
      title: 'No Sign-Up Needed',
      description: 'Start converting immediately — no account required.',
      color: 'text-emerald-600',
      bg: 'bg-emerald-50',
    },
  ];

  return (
    <div className="min-h-screen">
      {/* ── Hero ── */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 px-4 py-20 sm:px-6 sm:py-28 lg:px-8">
        {/* Background blobs */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 left-1/2 h-[600px] w-[600px] -translate-x-1/2 rounded-full bg-indigo-600/20 blur-3xl" />
          <div className="absolute bottom-0 right-0 h-[400px] w-[400px] rounded-full bg-violet-600/10 blur-3xl" />
        </div>

        <div className="relative mx-auto max-w-4xl text-center">
          {/* Pill badge */}
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-4 py-1.5 text-sm font-medium text-indigo-300 backdrop-blur-sm">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-indigo-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-indigo-400" />
            </span>
            Free · 100% In-Browser · No Setup
          </div>

          <h1 className="text-4xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl">
            Transform Your{' '}
            <span className="bg-gradient-to-r from-indigo-400 to-violet-400 bg-clip-text text-transparent">
              Spreadsheets
            </span>{' '}
            Into Developer-Ready Data
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-slate-400 sm:text-xl">
            Convert Excel & Google Sheets into SQL, JSON, and more — instantly in your browser.
            No data leaves your machine.
          </p>

          <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/sql"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3.5 text-base font-semibold text-white shadow-lg shadow-indigo-500/30 transition-all hover:bg-indigo-500 hover:shadow-indigo-500/50 sm:w-auto"
            >
              Get Started Free
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/diff"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-6 py-3.5 text-base font-semibold text-white backdrop-blur-sm transition-all hover:bg-white/10 sm:w-auto"
            >
              Try Diff Checker
            </Link>
          </div>
        </div>
      </section>

      {/* ── Tools ── */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="mb-10 text-center">
          <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">Available Tools</h2>
          <p className="mt-2 text-slate-500">Pick a tool and get started in seconds</p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {tools.map((tool) => {
            const Icon = tool.icon;
            return (
              <Link key={tool.href} href={tool.href} className="group">
                <div className={`card-hover h-full border ${tool.border} p-6`}>
                  <div className="flex items-start justify-between">
                    <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${tool.iconBg} shadow-md`}>
                      <Icon className="h-6 w-6 text-white" />
                    </div>
                    <span className={`badge ${tool.tagColor} font-semibold`}>{tool.tag}</span>
                  </div>

                  <h3 className="mt-4 text-lg font-bold text-slate-900">{tool.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-500">{tool.description}</p>

                  <div className="mt-5 flex items-center gap-1 text-sm font-semibold text-indigo-600 transition-all group-hover:gap-2">
                    Open tool
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* ── Features ── */}
      <section className="border-t border-slate-100 bg-slate-50 px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl">
          <div className="mb-10 text-center">
            <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">Why SheetNexus?</h2>
            <p className="mt-2 text-slate-500">Built for developers who value speed and privacy</p>
          </div>

          <div className="grid gap-6 sm:grid-cols-3">
            {features.map((f) => {
              const Icon = f.icon;
              return (
                <div key={f.title} className="card p-6 text-center">
                  <div className={`mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl ${f.bg}`}>
                    <Icon className={`h-6 w-6 ${f.color}`} />
                  </div>
                  <h3 className="font-bold text-slate-900">{f.title}</h3>
                  <p className="mt-1.5 text-sm text-slate-500">{f.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="border-t border-slate-100 bg-white px-4 py-8 text-center text-sm text-slate-400 sm:px-6 lg:px-8">
        <p>
          Built with ❤️ for developers ·{' '}
          <span className="font-medium text-slate-600">SheetNexus</span> © {new Date().getFullYear()}
        </p>
      </footer>
    </div>
  );
}
