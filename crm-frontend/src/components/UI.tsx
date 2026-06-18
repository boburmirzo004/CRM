import React from 'react';
import { createPortal } from 'react-dom';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { X, Check, AlertCircle, Info, ChevronDown } from 'lucide-react';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Button Component
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost' | 'premium' | 'premium-border' | 'glass';
  size?: 'xs' | 'sm' | 'md' | 'lg';
  isLoading?: boolean;
}

export const Button = ({
  className,
  variant = 'primary',
  size = 'md',
  isLoading,
  children,
  ...props
}: ButtonProps) => {
  const getStyleForVariant = () => {
    switch (variant) {
      case 'primary':
        return {
          backgroundColor: 'var(--color-primary)',
          color: '#FFFFFF',
          boxShadow: '0 4px 14px var(--color-primary-bg)',
          border: 'none'
        };
      case 'secondary':
        return {
          backgroundColor: 'var(--bg-input)',
          color: 'var(--text-primary)',
          border: '1.5px solid var(--border-input)'
        };
      case 'danger':
        return {
          backgroundColor: '#DC2626',
          color: '#FFFFFF',
          border: 'none',
          boxShadow: '0 4px 14px rgba(220, 38, 38, 0.25)'
        };
      case 'ghost':
        return {
          backgroundColor: 'transparent',
          color: 'var(--text-secondary)',
          border: 'none'
        };
      case 'premium':
        return {
          background: 'linear-gradient(to right, var(--color-primary), var(--color-primary-h))',
          color: '#FFFFFF',
          border: 'none',
          boxShadow: '0 4px 14px var(--color-primary-bg)'
        };
      case 'premium-border':
        return {
          backgroundColor: 'transparent',
          color: 'var(--color-primary)',
          border: '1.5px solid var(--color-primary)'
        };
      case 'glass':
        return {
          backgroundColor: 'rgba(255, 255, 255, 0.05)',
          backdropFilter: 'blur(12px)',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          color: '#FFFFFF'
        };
      default:
        return {};
    }
  };

  const sizes = {
    xs: 'px-2.5 py-1 text-[10px] uppercase tracking-wider font-bold',
    sm: 'px-3.5 py-1.5 text-xs font-semibold',
    md: 'px-5 py-2.5 text-sm font-bold',
    lg: 'px-8 py-4 text-base font-black uppercase tracking-widest'
  };

  return (
    <button
      className={cn(
        'inline-flex items-center justify-center rounded-xl transition-all active:scale-95 disabled:opacity-50 disabled:pointer-events-none gap-2 cursor-pointer',
        sizes[size],
        className
      )}
      style={{
        ...getStyleForVariant(),
        ...props.style
      }}
      {...props}
    >
      {isLoading ? <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" /> : null}
      {children}
    </button>
  );
};

// Input Component
interface InputProps extends React.InputHTMLAttributes<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement> {
  label?: string;
  error?: string;
  icon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  as?: 'input' | 'textarea' | 'select';
  rows?: number;
}

export const Input = ({ label, error, icon, rightIcon, className, as = 'input', children, ...props }: InputProps) => {
  const Component = as as any;

  return (
    <div className="w-full space-y-1.5">
      {label && <label className="text-[11px] font-black text-[var(--text-secondary)] uppercase tracking-[0.1em] ml-1">{label}</label>}
      <div className="relative group">
        {icon && (
          <div className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--text-muted)] group-focus-within:text-[var(--color-primary)] transition-colors duration-300">
            {icon}
          </div>
        )}
        <Component
          className={cn(
            'input transition-all duration-300 w-full focus:ring-4 focus:ring-[var(--color-primary-bg)] focus:border-[var(--border-input-f)]',
            icon && 'pl-12',
            rightIcon && 'pr-12',
            as === 'select' && 'appearance-none pr-10',
            error && 'border-red-500/50 focus:ring-red-500/10 focus:border-red-500',
            className
          )}
          style={{
            background: 'var(--bg-input)',
            border: '1.5px solid var(--border-input)',
            color: 'var(--text-primary)',
            ...props.style
          }}
          {...props}
        >
          {children}
        </Component>
        {rightIcon && (
          <div style={{ position: 'absolute', right: '16px', top: '50%', transform: 'translateY(-50%)', zIndex: 20, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {rightIcon}
          </div>
        )}
        {as === 'select' && (
          <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-[var(--text-muted)]">
            <ChevronDown size={16} />
          </div>
        )}
      </div>
      {error && <p className="text-[10px] text-red-500 font-bold uppercase tracking-wider flex items-center gap-1 mt-1 ml-1"><AlertCircle size={12} /> {error}</p>}
    </div>
  );
};

// Card Component
export const Card = ({ children, className, hover = false, ...props }: React.HTMLAttributes<HTMLDivElement> & { children: React.ReactNode; hover?: boolean }) => {
  // Normalize layout paddings globally to fit 24px-32px card padding standard
  let finalClass = className || '';
  if (finalClass.includes('p-10') || finalClass.includes('p-12') || finalClass.includes('p-14') || finalClass.includes('p-16') || finalClass.includes('lg:p-14')) {
    finalClass = finalClass
      .replace(/\bp-\d+\b/g, '')
      .replace(/\blg:p-\d+\b/g, '')
      .replace(/\bsm:p-\d+\b/g, '') + ' p-6 sm:p-8';
  }

  return (
    <div
      className={cn(
        'card transition-all duration-500',
        hover && 'hover:border-[var(--color-primary)] hover:-translate-y-1 hover:shadow-2xl',
        finalClass
      )}
      {...props}
    >
      {children}
    </div>
  );
};

// Badge Component
export const Badge = ({
  children,
  variant = 'info',
  color,
  className
}: {
  children: React.ReactNode;
  variant?: 'success' | 'warning' | 'danger' | 'info' | 'primary';
  color?: string;
  className?: string;
}) => {
  const finalVariant = (color === 'primary' ? 'primary' : (color === 'green' || color === 'success' ? 'success' : (color === 'red' || color === 'danger' ? 'danger' : (color === 'yellow' || color === 'warning' ? 'warning' : variant)))) as any;

  const styles = {
    success: 'bg-[var(--bg-badge-ok)] text-[var(--text-badge-ok)] border-[var(--border-card)] shadow-[0_0_15px_rgba(16,185,129,0.05)]',
    warning: 'bg-[var(--bg-badge-warn)] text-[var(--text-badge-warn)] border-[var(--border-card)] shadow-[0_0_15px_rgba(245,158,11,0.05)]',
    danger: 'bg-[var(--bg-badge-err)] text-[var(--text-badge-err)] border-[var(--border-card)] shadow-[0_0_15px_rgba(239,68,68,0.05)]',
    info: 'bg-[var(--bg-badge-info)] text-[var(--text-badge-info)] border-[var(--border-card)] shadow-[0_0_15px_rgba(14,165,233,0.05)]',
    primary: 'bg-[var(--color-primary-bg)] text-[var(--color-primary)] border-[var(--border-input)] shadow-[0_0_15px_rgba(136,19,55,0.05)]',
  };

  const icons = {
    success: <Check size={10} />,
    warning: <AlertCircle size={10} />,
    danger: <AlertCircle size={10} />,
    info: <Info size={10} />,
    primary: <div className="w-1 h-1 rounded-full bg-current" />
  };

  return (
    <span className={cn(
      'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border transition-all duration-300',
      styles[finalVariant as keyof typeof styles],
      className
    )}>
      {icons[finalVariant as keyof typeof icons]}
      {children}
    </span>
  );
};

// Modal Component
interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

export const Modal = ({ open, onClose, title, children, footer, size = 'md' }: ModalProps) => {
  if (!open) return null;
  if (typeof document === 'undefined') return null;

  const sizes = {
    sm: '400px',
    md: '500px',
    lg: '700px',
    xl: '1000px'
  };

  return createPortal(
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" style={{ maxWidth: sizes[size] }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h3 style={{ fontSize: '20px', fontWeight: '900', margin: 0 }}>{title}</h3>
            <div style={{ width: '48px', height: '4px', background: 'var(--color-primary)', marginTop: '8px', borderRadius: '4px' }} />
          </div>
          <button onClick={onClose} className="btn-icon">
            <X size={20} />
          </button>
        </div>
        <div className="modal-body">
          {children}
        </div>
        {footer && (
          <div className="modal-footer">
            {footer}
          </div>
        )}
      </div>
    </div>,
    document.body
  );
};
