import { useEffect, useMemo, useState } from 'react';

interface ReactCodePreviewProps {
  code: string;
}

function buildSandboxSrcDoc(sourceCode: string, isDark: boolean): string {
  const serializedCode = JSON.stringify(sourceCode);
  const themeClass = isDark ? 'dark' : '';

  return `<!doctype html>
<html lang="en" class="${themeClass}">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <script src="https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4"></script>
    <script src="https://unpkg.com/react@18/umd/react.production.min.js" crossorigin></script>
    <script src="https://unpkg.com/react-dom@18/umd/react-dom.production.min.js" crossorigin></script>
    <script src="https://unpkg.com/@babel/standalone/babel.min.js"></script>
    <style>
      body {
        margin: 0;
        font-family: ui-sans-serif, system-ui, -apple-system, sans-serif;
        background: ${isDark ? '#0a0a0a' : '#ffffff'};
        color: ${isDark ? '#fafafa' : '#09090b'};
      }
      #root {
        min-height: 100vh;
        padding: 1.5rem;
      }
      .preview-error {
        border: 1px solid rgba(239, 68, 68, 0.35);
        background: rgba(239, 68, 68, 0.08);
        color: ${isDark ? '#fca5a5' : '#b91c1c'};
        border-radius: 0.75rem;
        padding: 1rem;
        font-size: 12px;
        white-space: pre-wrap;
      }
    </style>
  </head>
  <body>
    <div id="root"></div>
    <script>
      (function () {
        var rootEl = document.getElementById('root');
        function showError(err) {
          var msg = err && err.message ? err.message : String(err);
          rootEl.innerHTML = '<div class="preview-error">Preview Error:\\n' + msg.replace(/</g, '&lt;') + '</div>';
        }

        try {
          if (typeof Babel === 'undefined' || typeof React === 'undefined' || typeof ReactDOM === 'undefined') {
            showError('Preview runtime is still loading or blocked.');
            return;
          }

          var raw = ${serializedCode};
          var cleaned = raw
            .replace(/^\\s*import\\s+[\\s\\S]*?from\\s+['"][^'"]+['"];?\\s*$/gm, '')
            .trim();

          if (!cleaned) {
            rootEl.innerHTML = '<p style="font-size:14px;opacity:0.6;">Nothing to preview yet.</p>';
            return;
          }

          var hasExportDefault = /export\\s+default\\s+/.test(cleaned);
          var normalized = cleaned.replace(/^\\s*export\\s+(?=(function|const|let|var|class)\\s+)/gm, '');
          var hasComponentDecl = /(?:function|const|class)\\s+([A-Z][A-Za-z0-9_]*)/.exec(normalized);

          var wrapped = normalized;
          if (hasExportDefault) {
            wrapped = normalized.replace(/export\\s+default\\s+/, 'const __PreviewExport__ = ');
            wrapped += '\\nreturn __PreviewExport__;';
          } else if (hasComponentDecl) {
            wrapped += '\\nreturn ' + hasComponentDecl[1] + ';';
          } else {
            wrapped = 'return function __PreviewExport__() { return (' + normalized + '); };';
          }

          var transformed = Babel.transform(
            'function __build__(React) { const { useState, useEffect, useMemo, useRef, Fragment } = React; ' + wrapped + ' }',
            {
              presets: [
                ['react', { runtime: 'classic', pragma: 'React.createElement', pragmaFrag: 'React.Fragment' }]
              ]
            }
          ).code;

          var factory = new Function(transformed + '\\nreturn __build__;');
          var Component = factory()(React);
          var element = typeof Component === 'function' ? React.createElement(Component) : Component;
          ReactDOM.createRoot(rootEl).render(element);
        } catch (err) {
          showError(err);
        }
      })();
    </script>
  </body>
</html>`;
}

export function ReactCodePreview({ code }: ReactCodePreviewProps) {
  const [debouncedCode, setDebouncedCode] = useState(code);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedCode(code);
    }, 250);
    return () => window.clearTimeout(timer);
  }, [code]);

  const isDark =
    typeof document !== 'undefined' && document.documentElement.classList.contains('dark');

  const srcDoc = useMemo(() => buildSandboxSrcDoc(debouncedCode, isDark), [debouncedCode, isDark]);

  if (!code.trim()) {
    return (
      <div className="flex min-h-[420px] items-center justify-center p-6 text-sm text-muted-foreground">
        Nothing to preview yet. Switch to Write to add React + Tailwind code.
      </div>
    );
  }

  return (
    <iframe
      title="React + Tailwind Blog Preview"
      sandbox="allow-scripts"
      srcDoc={srcDoc}
      className="min-h-[420px] w-full flex-1 border-0 bg-background"
    />
  );
}
