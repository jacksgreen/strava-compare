import { ButtonHTMLAttributes, forwardRef } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = 'primary', size = 'md', className = '', children, ...props }, ref) => {
    const baseStyles = 'inline-flex items-center justify-center font-semibold transition-all rounded-lg disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-offset-2';

    const variants = {
      primary: 'bg-primary-600 text-white hover:bg-primary-500 active:bg-primary-700 focus:ring-primary-500 shadow-lg shadow-primary-900/20',
      secondary: 'bg-secondary-600 text-white hover:bg-secondary-500 active:bg-secondary-700 focus:ring-secondary-500 shadow-lg shadow-secondary-900/20',
      outline: 'bg-transparent text-neutral-200 border border-neutral-700 hover:bg-neutral-800 hover:border-neutral-600 active:bg-neutral-700 focus:ring-neutral-500',
      ghost: 'bg-transparent text-neutral-400 hover:bg-neutral-800 hover:text-neutral-200 active:bg-neutral-700 focus:ring-neutral-500',
    };

    const sizes = {
      sm: 'px-3 py-1.5 text-sm',
      md: 'px-4 py-2.5 text-base',
      lg: 'px-6 py-3 text-lg',
    };

    return (
      <button
        ref={ref}
        className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`}
        {...props}
      >
        {children}
      </button>
    );
  }
);

Button.displayName = 'Button';
