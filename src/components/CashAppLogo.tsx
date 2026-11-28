import React from 'react';

export function CashAppIcon({ className = 'w-8 h-8' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect width="40" height="40" rx="10" fill="#00D632" />
      <path
        d="M21.48 11.45L22.18 8.55C22.27 8.18 21.99 7.82 21.61 7.82H19.44C19.16 7.82 18.92 8.01 18.86 8.28L18.23 10.95C14.79 11.39 12.66 13.56 12.66 16.41C12.66 19.34 14.88 20.69 18.37 21.62C20.99 22.33 22.14 23.02 22.14 24.51C22.14 26.07 20.59 27.1 18.36 27.1C16.29 27.1 14.57 26.27 13.48 25.07C13.24 24.8 12.82 24.81 12.59 25.09L10.94 27.06C10.74 27.3 10.76 27.66 10.99 27.87C12.43 29.19 14.37 30.01 16.65 30.31L15.96 33.18C15.87 33.55 16.15 33.91 16.53 33.91H18.7C18.98 33.91 19.22 33.72 19.28 33.45L19.93 30.69C23.72 30.22 26.27 27.84 26.27 24.57C26.27 21.39 24.06 19.86 20.11 18.81C17.64 18.15 16.71 17.52 16.71 16.23C16.71 14.84 18.08 13.92 19.95 13.92C21.73 13.92 23.22 14.58 24.16 15.5C24.41 15.74 24.81 15.72 25.03 15.46L26.57 13.62C26.78 13.37 26.75 13 26.51 12.79C25.2 11.67 23.47 11.6 21.48 11.45Z"
        fill="white"
      />
    </svg>
  );
}

export function formatCurrency(amount: number, showSign = false): string {
  const abs = Math.abs(amount);
  const formatted = abs.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  if (showSign) {
    if (amount > 0) return `+$${formatted}`;
    if (amount < 0) return `-$${formatted}`;
  }
  return amount < 0 ? `-$${formatted}` : `$${formatted}`;
}
