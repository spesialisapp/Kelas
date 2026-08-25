import { useState } from 'react';
import Markdown from 'react-markdown';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import remarkGfm from 'remark-gfm';

interface MarkdownSlideProps {
  content: string;
}

export default function MarkdownSlide({ content }: MarkdownSlideProps) {
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const handleCopy = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  return (
    <div className="w-full h-full bg-white text-slate-800 overflow-y-auto overflow-x-hidden p-8 md:p-12 lg:p-16 custom-scrollbar">
      <div className="max-w-4xl mx-auto prose prose-slate prose-lg max-w-none prose-headings:font-bold prose-h1:text-4xl prose-h2:text-3xl prose-h2:border-b prose-h2:pb-4 prose-h2:mb-8 prose-h3:text-2xl prose-h3:text-indigo-900 prose-a:text-indigo-600 hover:prose-a:text-indigo-500 prose-blockquote:border-l-4 prose-blockquote:border-indigo-500 prose-blockquote:bg-indigo-50 prose-blockquote:py-1 prose-blockquote:px-6 prose-blockquote:rounded-r-lg prose-blockquote:not-italic">
        <Markdown
          remarkPlugins={[remarkGfm]}
          components={{
            code({ node, inline, className, children, ...props }: any) {
              const match = /language-(\w+)/.exec(className || '');
              const codeString = String(children).replace(/\n$/, '');
              
              if (!inline) {
                const lang = match ? match[1] : 'text';
                return (
                  <div className="relative group rounded-xl overflow-hidden shadow-sm my-6 border border-slate-700">
                    <div className="absolute top-0 left-0 right-0 h-10 bg-slate-800 flex items-center justify-between px-4 border-b border-slate-700 z-10">
                      <div className="flex gap-2">
                        <div className="w-3 h-3 rounded-full bg-red-500/80"></div>
                        <div className="w-3 h-3 rounded-full bg-amber-500/80"></div>
                        <div className="w-3 h-3 rounded-full bg-emerald-500/80"></div>
                      </div>
                      <span className="text-xs font-mono text-slate-400 uppercase tracking-wider">{lang}</span>
                      <button
                        onClick={() => handleCopy(codeString)}
                        className="text-xs flex items-center gap-1.5 px-2.5 py-1 rounded bg-slate-700 hover:bg-slate-600 text-slate-300 transition-colors"
                      >
                        {copiedCode === codeString ? (
                          <>
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-emerald-400"><polyline points="20 6 9 17 4 12"></polyline></svg>
                            <span className="text-emerald-400 font-medium">Copied!</span>
                          </>
                        ) : (
                          <>
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>
                            Copy
                          </>
                        )}
                      </button>
                    </div>
                    <div className="pt-10 bg-slate-900 overflow-x-auto">
                      <SyntaxHighlighter
                        style={vscDarkPlus}
                        language={lang}
                        PreTag="div"
                        customStyle={{
                          margin: 0,
                          padding: '1.5rem',
                          background: 'transparent',
                          fontSize: '0.9rem',
                        }}
                        {...props}
                      >
                        {codeString}
                      </SyntaxHighlighter>
                    </div>
                  </div>
                );
              }
              return (
                <code className="bg-slate-100 text-pink-600 px-1.5 py-0.5 rounded-md font-mono text-[0.9em] border border-slate-200" {...props}>
                  {children}
                </code>
              );
            },
            table({ children }) {
              return (
                <div className="overflow-x-auto my-8 rounded-xl border border-slate-200 shadow-sm">
                  <table className="w-full text-left border-collapse">
                    {children}
                  </table>
                </div>
              );
            },
            th({ children }) {
              return <th className="bg-slate-50 p-4 text-sm font-semibold text-slate-900 border-b border-slate-200 whitespace-nowrap">{children}</th>;
            },
            td({ children }) {
              return <td className="p-4 text-sm text-slate-700 border-b border-slate-100">{children}</td>;
            }
          }}
        >
          {content}
        </Markdown>
      </div>
    </div>
  );
}
