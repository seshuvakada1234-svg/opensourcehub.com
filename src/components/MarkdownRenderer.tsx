import React, { useState } from 'react';
import { Copy, Check, Terminal, FileCode } from 'lucide-react';

interface MarkdownRendererProps {
  content: string;
  searchQuery?: string;
}

export const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({
  content,
  searchQuery = ''
}) => {
  const [copiedCodeIndex, setCopiedCodeIndex] = useState<number | null>(null);

  if (!content || !content.trim()) {
    return <p className="text-slate-500 italic text-xs">No README content available.</p>;
  }

  const handleCopyCode = (codeText: string, idx: number) => {
    navigator.clipboard.writeText(codeText);
    setCopiedCodeIndex(idx);
    setTimeout(() => setCopiedCodeIndex(null), 2000);
  };

  // Process markdown into structured blocks (Code blocks vs Text paragraphs vs Tables vs Headings)
  const blocks: Array<
    | { type: 'code'; lang: string; code: string }
    | { type: 'heading'; level: number; text: string }
    | { type: 'quote'; text: string }
    | { type: 'table'; headers: string[]; rows: string[][] }
    | { type: 'list'; items: string[] }
    | { type: 'paragraph'; text: string }
  > = [];

  const lines = content.split('\n');
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Code block check
    if (line.trim().startsWith('```')) {
      const lang = line.trim().replace(/^```/, '').trim() || 'code';
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i++;
      }
      blocks.push({
        type: 'code',
        lang,
        code: codeLines.join('\n')
      });
      i++;
      continue;
    }

    // Heading check
    if (line.trim().startsWith('#')) {
      const match = line.trim().match(/^(#{1,6})\s+(.*)$/);
      if (match) {
        blocks.push({
          type: 'heading',
          level: match[1].length,
          text: match[2]
        });
        i++;
        continue;
      }
    }

    // Quote check
    if (line.trim().startsWith('>')) {
      const quoteText = line.trim().replace(/^>\s*/, '');
      blocks.push({ type: 'quote', text: quoteText });
      i++;
      continue;
    }

    // Table check
    if (line.trim().startsWith('|') && line.trim().endsWith('|')) {
      const tableLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('|') && lines[i].trim().endsWith('|')) {
        tableLines.push(lines[i]);
        i++;
      }
      if (tableLines.length >= 2) {
        const parseRow = (r: string) =>
          r
            .split('|')
            .map((c) => c.trim())
            .filter((c, idx, arr) => idx !== 0 && idx !== arr.length - 1);

        const headers = parseRow(tableLines[0]);
        const dataRows = tableLines.slice(2).map(parseRow); // Skip separator row
        blocks.push({ type: 'table', headers, rows: dataRows });
        continue;
      }
    }

    // List item check
    if (line.trim().startsWith('- ') || line.trim().startsWith('* ') || /^\d+\.\s/.test(line.trim())) {
      const listItems: string[] = [];
      while (
        i < lines.length &&
        (lines[i].trim().startsWith('- ') ||
          lines[i].trim().startsWith('* ') ||
          /^\d+\.\s/.test(lines[i].trim()))
      ) {
        listItems.push(lines[i].trim().replace(/^([-*]|\d+\.)\s+/, ''));
        i++;
      }
      blocks.push({ type: 'list', items: listItems });
      continue;
    }

    // Regular paragraph / blank line
    if (line.trim()) {
      blocks.push({ type: 'paragraph', text: line });
    }

    i++;
  }

  // Filter blocks if searchQuery is provided
  const searchLower = searchQuery.toLowerCase().trim();
  const displayBlocks = searchLower
    ? blocks.filter((b) => {
        if (b.type === 'code') return b.code.toLowerCase().includes(searchLower);
        if (b.type === 'heading' || b.type === 'quote' || b.type === 'paragraph')
          return b.text.toLowerCase().includes(searchLower);
        if (b.type === 'list') return b.items.some((it) => it.toLowerCase().includes(searchLower));
        if (b.type === 'table')
          return (
            b.headers.some((h) => h.toLowerCase().includes(searchLower)) ||
            b.rows.some((r) => r.some((c) => c.toLowerCase().includes(searchLower)))
          );
        return true;
      })
    : blocks;

  // Helper to render inline formatting (bold, links, code, search highlight)
  const renderInlineText = (text: string) => {
    // Basic image match ![alt](url)
    const imgRegex = /!\[(.*?)\]\((.*?)\)/g;
    if (imgRegex.test(text)) {
      return text.replace(imgRegex, (_, alt, src) => `<img src="${src}" alt="${alt}" class="max-w-full h-auto rounded-xl my-3 border border-slate-800" loading="lazy" />`);
    }

    let processed = text
      .replace(/`([^`]+)`/g, '<code class="px-1.5 py-0.5 text-[11px] font-mono rounded bg-slate-900 text-violet-300 border border-slate-800">$1</code>')
      .replace(/\*\*([^*]+)\*\*/g, '<strong class="font-bold text-slate-100">$1</strong>')
      .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" rel="noreferrer" class="text-indigo-400 hover:text-indigo-300 underline font-medium transition-colors">$1</a>');

    if (searchLower) {
      const regex = new RegExp(`(${searchLower})`, 'gi');
      processed = processed.replace(regex, '<mark class="bg-amber-500/30 text-amber-200 px-0.5 rounded font-bold">$1</mark>');
    }

    return <span dangerouslySetInnerHTML={{ __html: processed }} />;
  };

  return (
    <div className="space-y-4 text-slate-300 text-sm leading-relaxed max-w-full overflow-hidden">
      {searchLower && displayBlocks.length === 0 && (
        <div className="p-4 rounded-xl bg-amber-950/20 border border-amber-500/30 text-amber-300 text-xs">
          No matches found in README for &quot;{searchQuery}&quot;.
        </div>
      )}

      {displayBlocks.map((block, idx) => {
        if (block.type === 'code') {
          return (
            <div
              key={idx}
              className="relative my-4 bg-slate-950 border border-slate-800/90 rounded-2xl overflow-hidden font-mono text-xs shadow-xl"
            >
              <div className="flex items-center justify-between px-4 py-2 bg-slate-900 border-b border-slate-800/80 text-slate-400 text-[11px]">
                <span className="flex items-center gap-1.5 font-semibold text-slate-300 uppercase">
                  <Terminal className="w-3.5 h-3.5 text-indigo-400" />
                  {block.lang}
                </span>

                <button
                  onClick={() => handleCopyCode(block.code, idx)}
                  className="flex items-center gap-1.5 px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg transition-colors min-h-[36px] cursor-pointer"
                >
                  {copiedCodeIndex === idx ? (
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="w-3.5 h-3.5 text-slate-400" />
                  )}
                  <span>{copiedCodeIndex === idx ? 'Copied' : 'Copy'}</span>
                </button>
              </div>

              <div className="p-4 overflow-x-auto text-slate-200 text-xs leading-relaxed max-h-[500px]">
                <pre>{block.code}</pre>
              </div>
            </div>
          );
        }

        if (block.type === 'heading') {
          const sizeClass =
            block.level === 1
              ? 'text-xl sm:text-2xl font-extrabold text-white mt-6 mb-3 pb-2 border-b border-slate-800'
              : block.level === 2
              ? 'text-lg sm:text-xl font-bold text-slate-100 mt-5 mb-2 pb-1 border-b border-slate-800/60'
              : 'text-base sm:text-lg font-semibold text-slate-200 mt-4 mb-2';

          if (block.level === 1) return <h1 key={idx} className={sizeClass}>{renderInlineText(block.text)}</h1>;
          if (block.level === 2) return <h2 key={idx} className={sizeClass}>{renderInlineText(block.text)}</h2>;
          if (block.level === 3) return <h3 key={idx} className={sizeClass}>{renderInlineText(block.text)}</h3>;
          return <h4 key={idx} className={sizeClass}>{renderInlineText(block.text)}</h4>;
        }

        if (block.type === 'quote') {
          return (
            <blockquote
              key={idx}
              className="my-3 pl-4 py-2 border-l-4 border-indigo-500 bg-indigo-500/5 text-slate-300 italic rounded-r-xl"
            >
              {renderInlineText(block.text)}
            </blockquote>
          );
        }

        if (block.type === 'table') {
          return (
            <div key={idx} className="my-4 overflow-x-auto border border-slate-800 rounded-2xl bg-slate-950/80 shadow-inner max-w-full">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-900 border-b border-slate-800 text-slate-300 font-semibold">
                    {block.headers.map((h, hIdx) => (
                      <th key={hIdx} className="p-3 whitespace-nowrap">
                        {renderInlineText(h)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {block.rows.map((row, rIdx) => (
                    <tr key={rIdx} className="hover:bg-slate-900/40 transition-colors">
                      {row.map((cell, cIdx) => (
                        <td key={cIdx} className="p-3 text-slate-300">
                          {renderInlineText(cell)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        }

        if (block.type === 'list') {
          return (
            <ul key={idx} className="my-3 space-y-1.5 pl-5 list-disc text-slate-300">
              {block.items.map((item, itIdx) => (
                <li key={itIdx}>{renderInlineText(item)}</li>
              ))}
            </ul>
          );
        }

        return (
          <p key={idx} className="my-2 leading-relaxed text-slate-300">
            {renderInlineText(block.text)}
          </p>
        );
      })}
    </div>
  );
};
