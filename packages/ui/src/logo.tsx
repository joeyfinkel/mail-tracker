import { getIconLabel } from './icon-label';

type LogoProps = Omit<React.ComponentProps<'svg'>, 'children' | 'viewBox'> & {
  /** Marks a copy of the app that is not production, such as "DEV". */
  label?: string | undefined;
};

/** The Inkling app icon. It is decorative, so show the name next to it or label its parent. */
export function Logo({ label, ...props }: LogoProps) {
  const labelStyle = label ? getIconLabel(label) : null;

  return (
    <svg aria-hidden="true" viewBox="0 0 64 64" {...props}>
      <rect fill="#1D2466" height="64" rx="15" width="64" />
      <path d="M10 31 32 45 54 31V49a7 7 0 0 1-7 7H17a7 7 0 0 1-7-7Z" fill="#fff" />
      <path d="M32 8C35 13.4 42.2 19.4 42.2 26.6A10.2 10.2 0 0 1 21.8 26.6C21.8 19.4 29 13.4 32 8Z" fill="#8FA2FF" />
      {labelStyle ? (
        <>
          <path d={labelStyle.path} fill={labelStyle.background} />
          <text
            dy=".36em"
            fill={labelStyle.color}
            fontFamily={labelStyle.fontFamily}
            fontSize={labelStyle.fontSize}
            fontWeight="800"
            textAnchor="middle"
            x="32"
            y={labelStyle.textY}
          >
            {label}
          </text>
        </>
      ) : null}
    </svg>
  );
}
