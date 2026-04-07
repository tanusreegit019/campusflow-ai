import { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Check, Copy } from 'lucide-react';
import { cn } from '../../lib/utils';

interface MarkdownTextProps {
    content: string;
    className?: string;
}

export function MarkdownText({ content, className }: MarkdownTextProps) {
    return (
        <div className={cn("text-sm text-foreground", className)}>
            <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={{
                    h1: ({ node, ...props }) => <h1 className="text-xl font-bold mt-4 mb-2" {...props} />,
                    h2: ({ node, ...props }) => <h2 className="text-lg font-semibold mt-3 mb-2" {...props} />,
                    h3: ({ node, ...props }) => <h3 className="text-md font-medium mt-2 mb-1" {...props} />,
                    p: ({ node, ...props }) => <p className="mb-3 last:mb-0 leading-relaxed" {...props} />,
                    ul: ({ node, ...props }) => <ul className="list-disc list-inside mb-3 space-y-1 ml-1" {...props} />,
                    ol: ({ node, ...props }) => <ol className="list-decimal list-inside mb-3 space-y-1 ml-1" {...props} />,
                    li: ({ node, ...props }) => <li className="pl-1 marker:text-muted-foreground" {...props} />,
                    blockquote: ({ node, ...props }) => <blockquote className="border-l-4 border-primary/30 pl-4 italic text-muted-foreground my-3" {...props} />,
                    a: ({ node, ...props }) => <a className="text-primary hover:underline underline-offset-4" target="_blank" rel="noopener noreferrer" {...props} />,
                    table: ({ node, ...props }) => <div className="overflow-x-auto my-4 rounded-lg border border-border"><table className="min-w-full divide-y divide-border" {...props} /></div>,
                    thead: ({ node, ...props }) => <thead className="bg-muted/50" {...props} />,
                    th: ({ node, ...props }) => <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider" {...props} />,
                    tbody: ({ node, ...props }) => <tbody className="bg-card divide-y divide-border" {...props} />,
                    tr: ({ node, ...props }) => <tr className="hover:bg-muted/20 transition-colors" {...props} />,
                    td: ({ node, ...props }) => <td className="px-4 py-2 whitespace-nowrap text-xs sm:text-sm" {...props} />,
                    hr: ({ node, ...props }) => <hr className="my-4 border-border" {...props} />,
                    code({ node, inline, className, children, ...props }: any) {
                        const match = /language-(\w+)/.exec(className || '');
                        return !inline && match ? (
                            <CodeBlock language={match[1]} code={String(children).replace(/\n$/, '')} />
                        ) : (
                            <code className="bg-muted px-1.5 py-0.5 rounded text-xs font-mono text-foreground border border-border" {...props}>
                                {children}
                            </code>
                        );
                    }
                }}
            >
                {content}
            </ReactMarkdown>
        </div>
    );
}

function CodeBlock({ language, code }: { language: string; code: string }) {
    const [copied, setCopied] = useState(false);

    const handleCopy = () => {
        navigator.clipboard.writeText(code);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="relative group rounded-lg overflow-hidden border border-border bg-slate-950 text-slate-50 my-3">
            <div className="flex items-center justify-between px-4 py-2 bg-slate-900 border-b border-slate-800">
                <span className="text-xs font-mono text-slate-400 lowercase">{language}</span>
                <button
                    onClick={handleCopy}
                    className="text-slate-400 hover:text-white transition-colors p-1 rounded hover:bg-slate-800"
                    title="Copy code"
                >
                    {copied ? <Check size={14} className="text-green-500" /> : <Copy size={14} />}
                </button>
            </div>
            <pre className="p-4 overflow-x-auto custom-scrollbar">
                <code className="font-mono text-sm">{code}</code>
            </pre>
        </div>
    );
}
