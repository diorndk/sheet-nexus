'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Database, FileJson, GitCompare, FlaskConical, FileText, Code2, Wand2, LayoutGrid, Home, ChevronLeft, Menu, X } from 'lucide-react';
import { useState, useEffect } from 'react';

const tools = [
  {
    title: 'Excel to SQL',
    description: 'Generate SQL queries',
    href: '/sql',
    icon: Database,
    color: 'text-blue-600',
    bg: 'bg-blue-50',
    activeBg: 'bg-blue-50',
    activeText: 'text-blue-700',
    activeBorder: 'border-blue-200',
  },
  {
    title: 'Excel to JSON',
    description: 'Convert to JSON format',
    href: '/json',
    icon: FileJson,
    color: 'text-emerald-600',
    bg: 'bg-emerald-50',
    activeBg: 'bg-emerald-50',
    activeText: 'text-emerald-700',
    activeBorder: 'border-emerald-200',
  },
  {
    title: 'Diff Checker',
    description: 'Compare spreadsheets',
    href: '/diff',
    icon: GitCompare,
    color: 'text-violet-600',
    bg: 'bg-violet-50',
    activeBg: 'bg-violet-50',
    activeText: 'text-violet-700',
    activeBorder: 'border-violet-200',
  },
  {
    title: 'Playground',
    description: 'Filter & find duplicates',
    href: '/playground',
    icon: FlaskConical,
    color: 'text-orange-600',
    bg: 'bg-orange-50',
    activeBg: 'bg-orange-50',
    activeText: 'text-orange-700',
    activeBorder: 'border-orange-200',
  },
  {
    title: 'Markdown Table',
    description: 'Export as Markdown',
    href: '/markdown',
    icon: FileText,
    color: 'text-teal-600',
    bg: 'bg-teal-50',
    activeBg: 'bg-teal-50',
    activeText: 'text-teal-700',
    activeBorder: 'border-teal-200',
  },
  {
    title: 'Interface Generator',
    description: 'TS · Java · C# · Go',
    href: '/interface',
    icon: Code2,
    color: 'text-violet-600',
    bg: 'bg-violet-50',
    activeBg: 'bg-violet-50',
    activeText: 'text-violet-700',
    activeBorder: 'border-violet-200',
  },
  {
    title: 'Data Cleaner',
    description: 'Trim, normalize data',
    href: '/cleaner',
    icon: Wand2,
    color: 'text-emerald-600',
    bg: 'bg-emerald-50',
    activeBg: 'bg-emerald-50',
    activeText: 'text-emerald-700',
    activeBorder: 'border-emerald-200',
  },
  {
    title: 'Pivot Table',
    description: 'Group & aggregate',
    href: '/pivot',
    icon: LayoutGrid,
    color: 'text-amber-600',
    bg: 'bg-amber-50',
    activeBg: 'bg-amber-50',
    activeText: 'text-amber-700',
    activeBorder: 'border-amber-200',
  },
];

interface ToolsSidebarProps {
  collapsed: boolean;
  onToggle: () => void;
}

export function ToolsSidebar({ collapsed, onToggle }: ToolsSidebarProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  // Close mobile on route change
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  return (
    <>
      {/* ── Mobile hamburger button (top-left, visible on sm screens) ── */}
      <button
        id="sidebar-mobile-toggle"
        onClick={() => setMobileOpen(!mobileOpen)}
        className="fixed left-4 top-[18px] z-50 flex h-7 w-7 items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-slate-100 md:hidden"
        aria-label="Toggle navigation"
      >
        {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
      </button>

      {/* ── Mobile backdrop ── */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/40 backdrop-blur-sm md:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* ── Sidebar ── */}
      <aside
        className={`
          fixed inset-y-0 left-0 z-40 flex flex-col border-r border-slate-200 bg-white transition-all duration-300 ease-in-out
          md:sticky md:top-[var(--header-height)] md:h-[calc(100vh-var(--header-height))]
          ${mobileOpen ? 'translate-x-0 shadow-xl' : '-translate-x-full md:translate-x-0'}
          ${collapsed ? 'md:w-[68px]' : 'md:w-[var(--sidebar-width)]'}
          w-[var(--sidebar-width)]
        `}
        style={{ top: 'var(--header-height)' }}
      >
        {/* Sidebar Header */}
        <div
          className={`flex h-12 items-center border-b border-slate-100 px-3 ${
            collapsed ? 'justify-center' : 'justify-between'
          }`}
        >
          {!collapsed && (
            <span className="text-xs font-semibold uppercase tracking-widest text-slate-400">
              Tools
            </span>
          )}
          {/* Desktop collapse toggle */}
          <button
            id="sidebar-collapse-toggle"
            onClick={onToggle}
            className="hidden h-7 w-7 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600 md:flex"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            <ChevronLeft
              className={`h-4 w-4 transition-transform duration-300 ${collapsed ? 'rotate-180' : ''}`}
            />
          </button>
        </div>

        {/* Nav items */}
        <nav className="flex flex-1 flex-col gap-1 overflow-y-auto p-2 scrollbar-thin">
          {tools.map((tool) => {
            const Icon = tool.icon;
            const isActive = pathname.startsWith(tool.href);

            return (
              <Link
                key={tool.href}
                href={tool.href}
                title={collapsed ? tool.title : undefined}
              >
                <div
                  className={`
                    group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-all duration-150
                    ${
                      isActive
                        ? `border ${tool.activeBorder} ${tool.activeBg} ${tool.activeText} font-medium shadow-sm`
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 border border-transparent'
                    }
                    ${collapsed ? 'justify-center' : ''}
                  `}
                >
                  <div
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition-colors
                      ${isActive ? `${tool.bg} ${tool.color}` : `bg-slate-100 ${tool.color} group-hover:bg-slate-200`}`}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  {!collapsed && (
                    <div className="min-w-0">
                      <p className="truncate leading-tight">{tool.title}</p>
                      <p className="truncate text-[11px] text-slate-400 leading-tight mt-0.5">
                        {tool.description}
                      </p>
                    </div>
                  )}
                </div>
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="border-t border-slate-100 p-2">
          <Link href="/" title={collapsed ? 'Home' : undefined}>
            <div
              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 ${
                collapsed ? 'justify-center' : ''
              }`}
            >
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-500">
                <Home className="h-4 w-4" />
              </div>
              {!collapsed && <span>Home</span>}
            </div>
          </Link>
        </div>
      </aside>
    </>
  );
}
