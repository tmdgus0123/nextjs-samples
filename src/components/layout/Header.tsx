/**
 * Renders the top header bar for the sample app.
 * @returns Header section with stack label and app title.
 */
const Header = () => {
  return (
    <header className="flex h-16 items-center justify-between border-b border-slate-200 bg-white px-5 md:px-8">
      <div>
        <p className="text-sm font-medium text-slate-500">Next.js + TypeScript + Tailwind</p>
        <h1 className="text-lg font-bold text-slate-900">Components & Library 정리</h1>
      </div>
      <span className="rounded-md bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
        App Router
      </span>
    </header>
  );
};

export default Header;
