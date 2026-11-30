import React from 'react';
import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center p-6 text-center bg-slate-50">
      <h1 className="text-6xl font-black text-slate-300">404</h1>
      <h2 className="text-xl font-bold text-slate-800 mt-2">Page Not Found</h2>
      <p className="text-xs text-slate-500 max-w-sm mt-1 mb-6">
        The requested CRM page or resource could not be found. Please check the URL or return to dashboard.
      </p>
      <Link
        href="/"
        className="inline-flex items-center justify-center font-medium rounded-lg px-4 h-9 text-xs bg-indigo-600 text-white hover:bg-indigo-700 transition-colors shadow-2xs"
      >
        Return to Dashboard
      </Link>
    </div>
  );
}
