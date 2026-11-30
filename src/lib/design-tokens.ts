/**
 * Centralized Design Tokens for Amigos CRM
 * Defines color palettes, typography, spacing, border radiuses, and component styles.
 * Modern, compact, information-dense SaaS aesthetic inspired by Linear, Stripe, and HubSpot.
 */

export const designTokens = {
  colors: {
    // Primary: Deep Navy / Dark Blue
    primary: {
      50: '#f0f4f8',
      100: '#d9e2ec',
      200: '#bcccdc',
      300: '#9fb3c8',
      400: '#829ab1',
      500: '#627d98',
      600: '#486581',
      700: '#334e68',
      800: '#243b53',
      900: '#102a43',
      950: '#071524',
    },
    // Secondary: Slate
    secondary: {
      50: '#f8fafc',
      100: '#f1f5f9',
      200: '#e2e8f0',
      300: '#cbd5e1',
      400: '#94a3b8',
      500: '#64748b',
      600: '#475569',
      700: '#334155',
      800: '#1e293b',
      900: '#0f172a',
      950: '#020617',
    },
    // Accent: Refined Indigo / Blue
    accent: {
      50: '#eef2ff',
      100: '#e0e7ff',
      200: '#c7d2fe',
      300: '#a5b4fc',
      400: '#818cf8',
      500: '#6366f1',
      600: '#4f46e5',
      700: '#4338ca',
      800: '#3730a3',
      900: '#312e81',
      950: '#1e1b4b',
    },
    // Functional States
    success: {
      light: '#ecfdf5',
      border: '#a7f3d0',
      text: '#047857',
      solid: '#10b981',
    },
    warning: {
      light: '#fffbeb',
      border: '#fde68a',
      text: '#b45309',
      solid: '#f59e0b',
    },
    error: {
      light: '#fef2f2',
      border: '#fecaca',
      text: '#b91c1c',
      solid: '#ef4444',
    },
    info: {
      light: '#eff6ff',
      border: '#bfdbfe',
      text: '#1d4ed8',
      solid: '#3b82f6',
    },
  },
  typography: {
    fontFamily: "'Inter', sans-serif",
    weights: {
      light: 300,
      normal: 400,
      medium: 500,
      semibold: 600,
      bold: 700,
    },
    sizes: {
      xs: '0.75rem',     // 12px
      sm: '0.8125rem',   // 13px - compact body text
      base: '0.875rem',  // 14px - standard text
      md: '0.9375rem',   // 15px
      lg: '1.0625rem',   // 17px - section titles
      xl: '1.25rem',     // 20px - page titles
      '2xl': '1.5rem',   // 24px - main headings
    },
  },
  spacing: {
    compactPagePadding: 'p-3.5 sm:p-5',
    cardPadding: 'p-4 sm:p-5',
    cardHeaderPadding: 'px-4 py-3 sm:px-5 sm:py-3.5',
    tableCellPadding: 'py-2.5 px-3 sm:px-4',
    formGap: 'gap-3 sm:gap-4',
  },
  radius: {
    sm: '0.25rem',   // 4px
    md: '0.375rem',  // 6px
    lg: '0.5rem',    // 8px - standard card / button radius
    xl: '0.75rem',   // 12px
    full: '9999px',
  },
  shadows: {
    subtle: '0 1px 2px 0 rgb(0 0 0 / 0.04)',
    card: '0 1px 3px 0 rgb(0 0 0 / 0.06), 0 1px 2px -1px rgb(0 0 0 / 0.04)',
    dropdown: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.05)',
  },
} as const;

export type DesignTokens = typeof designTokens;
