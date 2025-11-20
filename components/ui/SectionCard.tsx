import React from 'react';

interface SectionCardProps {
  title: string;
  icon?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  actions?: React.ReactNode;
}

export const SectionCard: React.FC<SectionCardProps> = ({ title, icon, children, className = '', actions }) => {
  return (
    <div className={`bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col ${className}`}>
      <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
        <div className="flex items-center gap-2.5">
          {icon && <span className="text-slate-500">{icon}</span>}
          <h3 className="font-semibold text-slate-800 text-sm uppercase tracking-wide">{title}</h3>
        </div>
        {actions && <div>{actions}</div>}
      </div>
      <div className="p-0 flex-grow flex flex-col relative">
        {children}
      </div>
    </div>
  );
};