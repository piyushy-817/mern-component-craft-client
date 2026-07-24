import { useMemo } from 'react';

type Viewport = 'mobile' | 'tablet' | 'desktop';
type PreviewTheme = 'dark' | 'light';

interface PreviewProps {
  code: string;
  viewport: Viewport;
  previewTheme: PreviewTheme;
  onViewportChange: (v: Viewport) => void;
  onThemeChange: (t: PreviewTheme) => void;
}

const viewportWidths: Record<Viewport, string> = {
  mobile: '375px',
  tablet: '768px',
  desktop: '100%',
};

function prepareCode(code: string): { processed: string; componentName: string } {
  let processed = code.trim();
  let componentName = 'Component';

  const patterns: [RegExp, (m: RegExpMatchArray) => string][] = [
    [/export\s+default\s+function\s+(\w+)/, (m) => m[1]],
    [/export\s+default\s+class\s+(\w+)/, (m) => m[1]],
    [/export\s+default\s+const\s+(\w+)/, (m) => m[1]],
    [/export\s+default\s+let\s+(\w+)/, (m) => m[1]],
    [/export\s+default\s+var\s+(\w+)/, (m) => m[1]],
    [/export\s+default\s+(\w+)\s*;?/, (m) => m[1]],
    [/const\s+(\w+)\s*=\s*\(/, (m) => m[1]],
    [/let\s+(\w+)\s*=\s*\(/, (m) => m[1]],
    [/var\s+(\w+)\s*=\s*\(/, (m) => m[1]],
    [/function\s+(\w+)\s*\(/, (m) => m[1]],
  ];

  for (const [regex, getName] of patterns) {
    const match = processed.match(regex);
    if (match) {
      componentName = getName(match);
      break;
    }
  }

  if (/export\s+default\s*\(?\s*\)?\s*=>/m.test(processed)) {
    processed = processed.replace(/export\s+default\s*/m, `const ${componentName} = `);
  }

  processed = processed
    .replace(/^\s*import\s+.*$/gm, '')
    .replace(/^\s*export\s+default\s+function\s+/gm, 'function ')
    .replace(/^\s*export\s+default\s+class\s+/gm, 'class ')
    .replace(/^\s*export\s+default\s+const\s+/gm, 'const ')
    .replace(/^\s*export\s+default\s+let\s+/gm, 'let ')
    .replace(/^\s*export\s+default\s+var\s+/gm, 'var ')
    .replace(/^\s*export\s+default\s+(\w+)\s*;?$/gm, '')
    .replace(/\bexport\s+default\b/g, '');

  return { processed, componentName };
}

function escapeForScript(str: string): string {
  return str.replace(/<\/script/gi, '<\\/script');
}

function buildPreviewHtml(code: string, previewTheme: PreviewTheme): string {
  const { processed, componentName } = prepareCode(code);
  const bgColor = previewTheme === 'dark' ? '#1a1a1a' : '#ffffff';
  const safeCode = escapeForScript(processed);

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <script src="https://cdn.tailwindcss.com"><\/script>
  <script src="https://unpkg.com/react@18/umd/react.development.js"><\/script>
  <script src="https://unpkg.com/react-dom@18/umd/react-dom.development.js"><\/script>
  <script src="https://unpkg.com/@babel/standalone/babel.min.js"><\/script>
  <style>
    body { margin: 0; padding: 16px; background: ${bgColor}; min-height: 100vh; }
    #root { min-height: 100%; }
    .error-box { color: #ef4444; padding: 16px; font-family: monospace; font-size: 12px; white-space: pre-wrap; background: #1a1a1a; border-radius: 8px; }
  </style>
</head>
<body>
  <div id="root"></div>
  <script>
    (function() {
      const sourceCode = ${JSON.stringify(`${safeCode}

const PreviewComponent = typeof ${componentName} !== 'undefined' ? ${componentName} : null;
const rootEl = document.getElementById('root');

try {
  if (!PreviewComponent) {
    throw new Error('Could not detect component "${componentName}". Use export default.');
  }
  const root = ReactDOM.createRoot(rootEl);
  root.render(React.createElement(PreviewComponent));
} catch (err) {
  if (rootEl) {
    rootEl.innerHTML = '<div class="error-box">' + (err && err.message ? err.message : String(err)) + '</div>';
  }
}
`)};

      try {
        const compiled = Babel.transform(sourceCode, {
          presets: [['react', { runtime: 'classic' }], 'typescript'],
          filename: 'preview.tsx',
        }).code;
        const script = document.createElement('script');
        script.type = 'text/javascript';
        script.text = compiled;
        document.body.appendChild(script);
      } catch (err) {
        const rootEl = document.getElementById('root');
        if (rootEl) {
          rootEl.innerHTML = '<div class="error-box">' + (err && err.message ? err.message : String(err)) + '</div>';
        }
      }
    })();
  <\/script>
</body>
</html>`;
}

export default function Preview({
  code,
  viewport,
  previewTheme,
  onViewportChange,
  onThemeChange,
}: PreviewProps) {
  const srcDoc = useMemo(() => buildPreviewHtml(code, previewTheme), [code, previewTheme]);

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-xl border border-dark-border bg-dark-card">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-dark-border px-4 py-2">
        <span className="text-sm font-medium text-gray-300">Live Preview</span>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-lg border border-dark-border p-0.5">
            {(['mobile', 'tablet', 'desktop'] as Viewport[]).map((v) => (
              <button
                key={v}
                onClick={() => onViewportChange(v)}
                className={`rounded-md px-2 py-1 text-xs capitalize transition-all ${
                  viewport === v
                    ? 'bg-accent text-white'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                {v}
              </button>
            ))}
          </div>
          <button
            onClick={() => onThemeChange(previewTheme === 'dark' ? 'light' : 'dark')}
            className="rounded-md border border-dark-border px-2 py-1 text-xs text-gray-300 transition-all hover:border-accent hover:text-white"
          >
            {previewTheme === 'dark' ? '☀ Light' : '☾ Dark'}
          </button>
        </div>
      </div>
      <div className="flex flex-1 items-start justify-center overflow-auto bg-[#111] p-4">
        <div
          className="h-full min-h-[300px] overflow-hidden rounded-lg border border-dark-border transition-all duration-300"
          style={{ width: viewportWidths[viewport], maxWidth: '100%' }}
        >
          <iframe
            title="Component Preview"
            srcDoc={srcDoc}
            className="h-full min-h-[400px] w-full border-0"
          />
        </div>
      </div>
    </div>
  );
}

export type { Viewport, PreviewTheme };
