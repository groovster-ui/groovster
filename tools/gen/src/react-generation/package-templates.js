export function eraRootSource() {
  return `import * as React from 'react';

/** Public fidelity API. \`default\` and \`signature\` are deprecated aliases of \`standard\`. */
export type FidelityBand = 'whisper' | 'standard' | 'costume' | 'default' | 'signature';

export type EraRootProps = {
  era: string;
  mode?: 'light' | 'dark';
  /** whisper | standard | costume. Costume is the default when omitted. */
  fidelityBand?: FidelityBand;
  dialect?: string;
  className?: string;
  children?: React.ReactNode;
} & Omit<React.HTMLAttributes<HTMLDivElement>, 'children'>;

const BAND_ALIAS: Record<string, string> = { default: 'standard', signature: 'standard' };

export const EraRoot = React.forwardRef<HTMLDivElement, EraRootProps>(function EraRoot(
  { era, mode = 'light', fidelityBand, dialect, className, children, ...rest },
  ref
) {
  const cls = ['ew-root', className].filter(Boolean).join(' ');
  const data: Record<string, string> = { 'data-era': era, 'data-mode': mode };
  if (fidelityBand) data['data-fidelity-band'] = BAND_ALIAS[fidelityBand] || fidelityBand;
  if (dialect) data['data-dialect'] = dialect;
  return React.createElement('div', { ref, className: cls, ...data, ...rest }, children);
});
EraRoot.displayName = 'EraRoot';
`;
}

export function packageJsonSource() {
  return (
    JSON.stringify(
      {
        name: '@groovster/react',
        version: '0.1.0-alpha.0',
        description: 'React wrappers over Groovster HTML/CSS. Generated from spec/components. React is a peer dependency.',
        type: 'module',
        license: 'MIT',
        sideEffects: false,
        files: ['dist', 'README.md'],
        exports: {
          '.': {
            types: './dist/index.d.ts',
            import: './dist/index.js',
            default: './dist/index.js',
          },
          './package.json': './package.json',
        },
        scripts: {
          build: 'tsc -p tsconfig.json',
          typecheck: 'tsc -p tsconfig.json --noEmit',
        },
        peerDependencies: {
          react: '>=18',
        },
        devDependencies: {
          '@types/react': '^19.3.3',
          react: '^19.0.0',
          typescript: '^7.0.2',
        },
        publishConfig: { access: 'public' },
        keywords: ['groovster', 'react', 'design-systems'],
      },
      null,
      2
    ) + '\n'
  );
}

export function readmeSource() {
  return `# @groovster/react

Generated React wrappers. The canonical Groovster API remains HTML + \`ew-*\` classes. Build before publishing:

\`\`\`bash
pnpm --filter @groovster/react build
\`\`\`

\`\`\`tsx
import { EraRoot, Button, Checkbox } from '@groovster/react';
import '@groovster/css/era-widgets.css';

export function Demo() {
  return (
    <EraRoot era="deco" mode="light" fidelityBand="costume">
      <Checkbox name="terms" value="yes" label="Accept terms" />
      <Button variant="primary">Save</Button>
    </EraRoot>
  );
}
\`\`\`

\`fidelityBand\` is \`whisper\`, \`standard\`, or \`costume\` (the default when omitted). \`default\` and \`signature\` are deprecated aliases of \`standard\`. Numeric fidelity is not part of this package.

Register \`@groovster/elements\` before using tabs, select, menu, popover, tooltip, toast, slider, or scheduling behavior. The wrappers still render the custom-element markup without that script.
`;
}
