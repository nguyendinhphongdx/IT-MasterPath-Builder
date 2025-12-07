import React, { memo } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';

interface Props {
  content: string;
  onTextSelect?: () => void;
}

// Memoized to prevent unnecessary re-renders during high-frequency updates (typing effect)
const SimpleMarkdown: React.FC<Props> = memo(({ content, onTextSelect }) => {
  return (
    <div 
        className="markdown-content text-slate-300 leading-relaxed font-light text-base md:text-lg selection:bg-cyan-500/40 selection:text-cyan-50"
        onMouseUp={onTextSelect}
        onTouchEnd={onTextSelect}
    >
      <ReactMarkdown
        children={content}
        remarkPlugins={[remarkGfm]}
        components={{
          code({node, inline, className, children, ...props}: any) {
            const match = /language-(\w+)/.exec(className || '');
            const language = match ? match[1] : null;
            
            return !inline && language ? (
              <div className="group relative my-6 rounded-lg overflow-hidden border border-slate-700 shadow-xl text-sm bg-[#0f111a]">
                 <div className="flex items-center justify-between px-4 py-2 bg-[#1e1e1e] border-b border-slate-700/50">
                      <div className="flex gap-1.5">
                          <div className="w-2.5 h-2.5 rounded-full bg-red-500/80"></div>
                          <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/80"></div>
                          <div className="w-2.5 h-2.5 rounded-full bg-green-500/80"></div>
                      </div>
                      <span className="text-xs font-mono text-slate-500 uppercase">{language}</span>
                 </div>
                 <div className="p-0">
                    <SyntaxHighlighter
                        {...props}
                        children={String(children).replace(/\n$/, '')}
                        style={vscDarkPlus}
                        language={language}
                        PreTag="div"
                        customStyle={{ margin: 0, padding: '1.5rem', background: 'transparent', fontSize: '0.9rem' }}
                        wrapLongLines={true}
                    />
                 </div>
              </div>
            ) : (
              <code {...props} className="bg-slate-800 text-cyan-200 px-1.5 py-0.5 rounded text-sm font-mono border border-slate-700/50 mx-1 align-middle">
                {children}
              </code>
            );
          },
          h1: ({node, ...props}) => <h1 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500 mt-10 mb-6 pb-2" {...props} />,
          h2: ({node, ...props}) => <h2 className="text-2xl font-bold text-white mt-8 mb-4 border-b border-slate-800 pb-2 flex items-center gap-2" {...props} />,
          h3: ({node, ...props}) => <h3 className="text-xl font-bold text-cyan-200 mt-6 mb-3 tracking-tight" {...props} />,
          ul: ({node, ...props}) => <ul className="list-disc pl-6 space-y-2 mb-4 text-slate-300 marker:text-cyan-500" {...props} />,
          ol: ({node, ...props}) => <ol className="list-decimal pl-6 space-y-2 mb-4 text-slate-300 marker:text-cyan-500" {...props} />,
          li: ({node, ...props}) => <li className="pl-1" {...props} />,
          p: ({node, ...props}) => <p className="mb-4 text-slate-300 leading-7" {...props} />,
          blockquote: ({node, ...props}) => <blockquote className="border-l-4 border-cyan-600/50 pl-4 py-2 my-6 italic text-slate-400 bg-slate-900/30 rounded-r-lg" {...props} />,
          a: ({node, ...props}) => <a className="text-cyan-400 hover:text-cyan-300 underline underline-offset-4 transition-colors" {...props} />,
          table: ({node, ...props}) => <div className="overflow-x-auto my-6 rounded-lg border border-slate-700 shadow-sm"><table className="w-full text-sm text-left text-slate-300" {...props} /></div>,
          thead: ({node, ...props}) => <thead className="text-xs text-slate-400 uppercase bg-slate-800" {...props} />,
          th: ({node, ...props}) => <th className="px-6 py-3 border-b border-slate-700 font-semibold" {...props} />,
          td: ({node, ...props}) => <td className="px-6 py-4 border-b border-slate-800/50" {...props} />,
        }}
      />
    </div>
  );
});

export default SimpleMarkdown;