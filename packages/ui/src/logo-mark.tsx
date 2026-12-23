type LogoMarkProps = Omit<React.ComponentProps<'svg'>, 'children' | 'fill' | 'viewBox'> & {
  isFilled?: boolean;
};

/** The Inkling mark in the surrounding text color, for use as a toolbar icon. It is decorative, so label its parent. */
export function LogoMark({ isFilled = false, ...props }: LogoMarkProps) {
  return (
    <svg
      aria-hidden="true"
      fill={isFilled ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeLinejoin="round"
      strokeWidth="2"
      viewBox="0 0 24 24"
      {...props}
    >
      <path d="M3 11.5 12 17 21 11.5V19A2 2 0 0 1 19 21H5A2 2 0 0 1 3 19Z" />
      <path d="M12 2.5C13 4.5 15.2 6.2 15.2 8.7A3.2 3.2 0 0 1 8.8 8.7C8.8 6.2 11 4.5 12 2.5Z" />
    </svg>
  );
}
