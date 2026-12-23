/** Shown on the icon so a local copy is not mistaken for production. Set VITE_APP_LABEL to use another label, or leave it empty for none. */
export const appLabel: string | undefined = import.meta.env.VITE_APP_LABEL ?? (import.meta.env.DEV ? 'DEV' : undefined);
