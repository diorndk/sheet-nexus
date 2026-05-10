'use client';

import { useState } from 'react';
import { ToolsSidebar } from '@/components/shared/ToolsSidebar';

export default function ToolsLayout({ children }: { children: React.ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="flex min-h-[calc(100vh-var(--header-height))]">
      <ToolsSidebar collapsed={collapsed} onToggle={() => setCollapsed((c) => !c)} />
      <main
        className={`flex-1 min-w-0 transition-all duration-300 ${
          collapsed ? 'md:ml-0' : 'md:ml-0'
        }`}
      >
        {children}
      </main>
    </div>
  );
}
