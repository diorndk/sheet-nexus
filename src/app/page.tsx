import { Metadata } from 'next';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { Database, FileJson, GitCompare } from 'lucide-react';

export const metadata: Metadata = {
  title: 'SheetNexus - Home',
  description: 'Transform Excel and Google Sheets into SQL, JSON, and more',
};

export default function Home() {
  const tools = [
    {
      title: 'Excel to SQL',
      description: 'Convert your Excel sheets into SQL INSERT, CREATE TABLE, or stored procedure calls',
      icon: Database,
      href: '/sql',
      color: 'blue',
    },
    {
      title: 'Excel to JSON',
      description: 'Transform Excel data into JSON format with a single click',
      icon: FileJson,
      href: '/json',
      color: 'green',
    },
    {
      title: 'Diff Checker',
      description: 'Compare two Excel files and identify all changes with smart key-based matching',
      icon: GitCompare,
      href: '/diff',
      color: 'purple',
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Hero Section */}
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="text-center">
          <h2 className="text-4xl font-bold tracking-tight text-gray-900 sm:text-5xl">
            Transform Your Spreadsheets
          </h2>
          <p className="mt-4 text-xl text-gray-600">
            Convert Excel and Google Sheets into SQL, JSON, and more — directly in your browser.
            100% client-side, no data storage.
          </p>
        </div>

        {/* Tools Grid */}
        <div className="mt-12 grid gap-8 md:grid-cols-3">
          {tools.map((tool) => {
            const Icon = tool.icon;
            const colorMap = {
              blue: 'border-blue-200 bg-blue-50',
              green: 'border-green-200 bg-green-50',
              purple: 'border-purple-200 bg-purple-50',
            };

            return (
              <Card key={tool.href} className={`flex flex-col ${colorMap[tool.color as keyof typeof colorMap]}`}>
                <CardHeader className="flex flex-row items-center gap-3 border-0 bg-transparent">
                  <Icon className={`h-8 w-8 text-${tool.color}-600`} />
                  <h3 className="text-lg font-semibold text-gray-900">{tool.title}</h3>
                </CardHeader>
                <CardBody className="flex flex-1 flex-col gap-4">
                  <p className="text-sm text-gray-600">{tool.description}</p>
                  <Link href={tool.href} className="mt-auto">
                    <Button variant="primary" className="w-full">
                      Get Started
                    </Button>
                  </Link>
                </CardBody>
              </Card>
            );
          })}
        </div>

        {/* Features Section */}
        <div className="mt-20 rounded-lg bg-white p-8 shadow-sm">
          <h3 className="text-2xl font-bold text-gray-900">Why SheetNexus?</h3>
          <ul className="mt-6 grid gap-4 md:grid-cols-2">
            <li className="flex gap-3">
              <span className="text-2xl text-green-600">✓</span>
              <div>
                <h4 className="font-semibold text-gray-900">100% Client-Side</h4>
                <p className="text-sm text-gray-600">Your data never leaves your browser</p>
              </div>
            </li>
            <li className="flex gap-3">
              <span className="text-2xl text-green-600">✓</span>
              <div>
                <h4 className="font-semibold text-gray-900">Fast & Reliable</h4>
                <p className="text-sm text-gray-600">Process large files instantly</p>
              </div>
            </li>
            <li className="flex gap-3">
              <span className="text-2xl text-green-600">✓</span>
              <div>
                <h4 className="font-semibold text-gray-900">No Sign-Up Required</h4>
                <p className="text-sm text-gray-600">Start converting immediately</p>
              </div>
            </li>
            <li className="flex gap-3">
              <span className="text-2xl text-green-600">✓</span>
              <div>
                <h4 className="font-semibold text-gray-900">Supports Multiple Formats</h4>
                <p className="text-sm text-gray-600">Excel, CSV, JSON, SQL, and more</p>
              </div>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
