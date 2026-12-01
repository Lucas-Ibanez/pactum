import type { CSSProperties } from 'react';

type Layout = 'symbol' | 'wordmark' | 'horizontal' | 'vertical'
  | 'horizontal-tagline' | 'vertical-tagline' | 'horizontal-full' | 'vertical-full';
type Scheme = 'color' | 'reverse' | 'black' | 'white';

type Props = {
  layout?: Layout;
  scheme?: Scheme;
  width?: number | string;
  assetBase?: string;
  decorative?: boolean;
  label?: string;
  className?: string;
  style?: CSSProperties;
};

/** Copy assets/ to public/branding/assets/, or change assetBase. */
export function PactumLogo({
  layout = 'horizontal', scheme = 'color', width = 180,
  assetBase = '/branding/assets/logos/svg', decorative = false,
  label = 'Pactum', className, style,
}: Props) {
  const src = `${assetBase.replace(/\/$/, '')}/pactum-${layout}-${scheme}.svg`;
  return <img
    src={src}
    alt={decorative ? '' : label}
    className={className}
    decoding="async"
    style={{ display: 'block', width, maxWidth: '100%', height: 'auto', ...style }}
  />;
}

// A link can supply the accessible name and keep its image decorative:
// <a href="/" aria-label="Pactum — Visão geral">
//   <PactumLogo scheme="reverse" decorative />
// </a>
