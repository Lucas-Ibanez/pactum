"""Regenerate CSS tokens and optional Tailwind bridge from the JSON source."""
import json
from pathlib import Path
R=Path(__file__).resolve().parents[1]
tokens=json.loads((R/'tokens/pactum.tokens.json').read_text(encoding='utf-8'))
palette=tokens['palette'];light=tokens['semanticThemes']['light'];dark=tokens['semanticThemes']['dark']
typeinfo=tokens['typography']['scaleRem'];spacing=tokens['spacingRem']
css=['/* Generated from pactum.tokens.json. All dimensions use a 16px reference root. */',':root, [data-pactum-theme="light"] {']
for k,v in light.items():css.append(f'  --p-{k}: {v};')
css+=['}',':root {','  --p-font-sans: "IBM Plex Sans", system-ui, sans-serif;','  --p-font-mono: "IBM Plex Mono", ui-monospace, monospace;']
for k,v in palette.items():css.append(f'  --p-brand-{k}: {v};')
for k,v in spacing.items():css.append(f'  --p-space-{k}: {v}rem;')
for k,v in tokens['radiiPx'].items():css.append(f'  --p-radius-{k}: {v}px;')
for k,v in typeinfo.items():
 for p,unit in [('size','rem'),('line','rem'),('weight','')]:css.append(f'  --p-type-{k}-{p}: {v[p]}{unit};')
for k,v in tokens['motion']['durationMs'].items():css.append(f'  --p-duration-{k}: {v}ms;')
for k,v in tokens['motion']['easing'].items():css.append(f'  --p-ease-{k}: {v};')
for k,v in tokens['shadows'].items():css.append(f'  --p-shadow-{k}: {v};')
css+=['  --p-z-header: 10;','  --p-z-popover: 20;','  --p-z-dialog: 40;','  --p-z-toast: 50;','}', '[data-pactum-theme="dark"] {','  color-scheme: dark;']
for k,v in dark.items():css.append(f'  --p-{k}: {v};')
css+=['}', '@media (max-width: 639px) {', '  :root {','    --p-type-display-size: 2.25rem;','    --p-type-display-line: 2.75rem;','    --p-type-h1-size: 1.75rem;','    --p-type-h1-line: 2.25rem;', '  }','}','@media (prefers-reduced-motion: reduce) {', '  :root {','    --p-duration-fast: 0ms;','    --p-duration-standard: 0ms;','    --p-duration-panel: 0ms;','    --p-duration-page: 0ms;','  }','}']
(R/'tokens/pactum.tokens.css').write_text('\n'.join(css)+'\n')
tailwind='''/* Optional bridge. Import after Tailwind in the application's source CSS. */
@theme inline {
  --color-background: var(--p-canvas);
  --color-foreground: var(--p-text);
  --color-card: var(--p-surface);
  --color-card-foreground: var(--p-text);
  --color-primary: var(--p-primary);
  --color-primary-foreground: var(--p-on-primary);
  --color-muted: var(--p-surface-subtle);
  --color-muted-foreground: var(--p-text-muted);
  --color-accent: var(--p-selection);
  --color-accent-foreground: var(--p-selection-text);
  --color-border: var(--p-border);
  --color-input: var(--p-control-border);
  --color-ring: var(--p-focus);
  --color-destructive: var(--p-danger-text);
  --font-sans: var(--p-font-sans);
  --font-mono: var(--p-font-mono);
  --radius-sm: var(--p-radius-sm);
  --radius-md: var(--p-radius-md);
  --radius-lg: var(--p-radius-lg);
}
'''
(R/'styles/tailwind-v4.theme.css').write_text(tailwind)
print('Tokens: JSON + CSS + optional Tailwind bridge')
