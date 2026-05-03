'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { Database, FileJson, GitCompare, Menu, X } from 'lucide-react';
import { useState } from 'react';

const tools = [
  {
    title: 'Excel to SQL',
    href: '/sql',
    icon: Database,
  },
  {
    title: 'Excel to JSON',
    href: '/json',
    icon: FileJson,
  },
  {
    title: 'Diff Checker',
    href: '/diff',
    icon: GitCompare,
  },
];

export function ToolsSidebar() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      {/* Toggle Button - Mobile Only */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed left-4 top-4 z-40 rounded-lg p-2 hover:bg-gray-100 md:hidden"
        aria-label="Toggle sidebar"
      >
        {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </button>

      {/* Sidebar - Mobile Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-20 bg-black/50 md:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar - Desktop Always Visible */}
      <aside
        className={`fixed inset-y-0 left-0 z-30 w-64 border-r border-gray-200 bg-white shadow-lg transition-transform duration-300 md:sticky md:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
        style={{ top: 'var(--header-height, 64px)' }}
      >
        <nav className="space-y-2 p-4">
          <p className="px-2 text-xs font-semibold text-gray-500 uppercase">Tools</p>
          {tools.map((tool) => {
            const Icon = tool.icon;
            const isActive = pathname.includes(tool.href);
            
            return (
              <Link key={tool.href} href={tool.href}>
                <button
                  onClick={() => {
                    setIsOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors ${
                    isActive
                      ? 'bg-blue-50 text-blue-600 font-medium'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{tool.title}</span>
                </button>
              </Link>
            );
          })}
        </nav>

        {/* Home Link */}
        <div className="border-t border-gray-200 p-4">
          <Link href="/">
            <Button variant="outline" size="sm" className="w-full">
              ← Back to Home
            </Button>
          </Link>
        </div>
      </aside>
    </>
  );
}
