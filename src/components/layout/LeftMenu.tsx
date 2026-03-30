'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { ArrowRightFromLine } from 'lucide-react';

const menuItems = [
  { href: '/', label: 'Inputs' },
  { href: '/zustand', label: 'Zustand' },
  { href: '/chartjs', label: 'ChartJS' },
  { href: '/leaflet', label: 'Leaflet' },
  { href: '/grid', label: 'YeomGrid' },
];

/**
 * Renders the left navigation menu.
 * @returns Sidebar navigation links for feature pages.
 */
const LeftMenu = () => {
  const [isOpen, setIsOpen] = useState(true);
  const pathname = usePathname();

  return (
    <aside
      className={`border-r border-slate-200 bg-white transition-all duration-300 overflow-hidden flex flex-col ${
        isOpen ? 'w-[250px]' : 'w-[60px]'
      }`}
    >
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200">
        {isOpen && (
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Navigation</p>
        )}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="shrink-0 rounded p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors"
          aria-label="Toggle sidebar"
          title={isOpen ? 'Collapse' : 'Expand'}
        >
          <ArrowRightFromLine
            className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`}
          />
        </button>
      </div>
      <nav className="flex-1 space-y-2 overflow-y-auto p-4">
        {menuItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              'block rounded-md px-3 py-2 text-sm font-medium transition whitespace-nowrap',
              pathname === item.href
                ? 'bg-sky-100 text-sky-700'
                : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900',
            )}
            title={!isOpen ? item.label : undefined}
          >
            {isOpen ? item.label : item.label.charAt(0)}
          </Link>
        ))}
      </nav>
    </aside>
  );
};

export default LeftMenu;
