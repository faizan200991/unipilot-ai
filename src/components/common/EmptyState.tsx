import React from 'react';

interface EmptyStateProps {
  icon?: React.ElementType;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({ icon: Icon, title, description, actionLabel, onAction }) => (
  <div className="flex flex-col items-center text-center gap-2 py-12 px-4">
    {Icon && <Icon className="w-8 h-8 text-slate-400" aria-hidden="true" />}
    <h3 className="text-sm font-bold">{title}</h3>
    <p className="text-xs text-slate-500 max-w-sm leading-relaxed">{description}</p>
    {actionLabel && onAction && (
      <button
        type="button"
        onClick={onAction}
        className="mt-2 min-h-11 px-4 text-sm font-semibold rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 cursor-pointer"
      >
        {actionLabel}
      </button>
    )}
  </div>
);
