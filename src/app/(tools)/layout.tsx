import { Metadata } from 'next';
import { ToolsSidebar } from '@/components/shared/ToolsSidebar';

export const metadata: Metadata = {
  title: 'SheetNexus - Tools',
};

export default function ToolsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex">
      <ToolsSidebar />
      <main className="flex-1 md:ml-64">
        {children}
      </main>
    </div>
  );
}
