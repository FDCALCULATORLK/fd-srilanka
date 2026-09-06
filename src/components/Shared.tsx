import React from 'react';
import { Link } from 'react-router-dom';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'primary' | 'success' | 'warning' | 'info' | 'gray';
  className?: string;
}

export function Badge({ children, variant = 'gray', className = '' }: BadgeProps) {
  const baseClasses = 'inline-flex items-center px-2 py-0.5 rounded border text-[10px] font-bold uppercase tracking-widest';
  
  const variants = {
    primary: 'bg-blue-50 border-blue-100 text-blue-700',
    success: 'bg-green-50 border-green-100 text-green-700',
    warning: 'bg-amber-50 border-amber-100 text-amber-700',
    info: 'bg-sky-50 border-sky-100 text-sky-700',
    gray: 'bg-slate-50 border-slate-200 text-slate-600',
  };

  return (
    <span className={`${baseClasses} ${variants[variant]} ${className}`}>
      {children}
    </span>
  );
}

interface SectionHeadingProps {
  title: string;
  subtitle?: string;
  centered?: boolean;
}

export function SectionHeading({ title, subtitle, centered = false }: SectionHeadingProps) {
  return (
    <div className={`mb-8 ${centered ? 'text-center' : ''}`}>
      <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight leading-tight">{title}</h2>
      {subtitle && <p className="mt-4 text-lg text-slate-500 max-w-3xl mx-auto leading-relaxed">{subtitle}</p>}
    </div>
  );
}

export function EmptyState({ title, description, actionText, actionLink }: { title: string, description: string, actionText?: string, actionLink?: string }) {
  return (
    <div className="text-center py-16 px-4 bg-slate-50 rounded-3xl border border-slate-200 border-dashed">
      <div className="mx-auto h-12 w-12 text-slate-300 mb-4">
        <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      </div>
      <h3 className="text-lg font-bold text-slate-900 mb-2">{title}</h3>
      <p className="text-sm text-slate-500 max-w-sm mx-auto mb-6 leading-relaxed">{description}</p>
      {actionText && actionLink && (
        <Link
          to={actionLink}
          className="inline-flex items-center px-6 py-3 shadow-sm text-sm font-bold rounded-xl text-white bg-blue-600 hover:bg-blue-700 transition-colors"
        >
          {actionText}
        </Link>
      )}
    </div>
  );
}
