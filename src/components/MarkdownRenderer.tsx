import React, { useState } from 'react';
import { Copy, Check, Terminal } from 'lucide-react';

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
    return <p className="text-slate-400 italic text-xs">No README content available.</p>;
  }

  const handleCopyCode = (codeText: string, idx: number) => {
    navigator.clipboard.writeText(codeText);
    setCopiedCodeIndex(idx);
    setTimeout(() => setCopiedCodeIndex(null), 2000);
  };

  // Process markdown into structured blocks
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
        const dataRows = tableLines.slice(2).map(parseRow);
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

  // Helper to render inline formatting
  const renderInlineText = (text: string) => {
    const imgRegex = /!\[(.*?)\]\((.*?)\)/g;
    if (imgRegex.test(text)) {
      return text.replace(imgRegex, (_, alt, src) => `<img src="${src}" alt="${alt}" class="max-w-full h-auto rounded-lg my-3 border border-slate-200" loading="lazy" />`);
    }

    let processed = text
      .replace(/`([^`]+)`/g, '<code class="px-1.5 py-0.5 text-[11px] font-mono rounded bg-slate-100 text-teal-800 border border-slate-200">$1</code>')
      .replace(/\*\*([^*]+)\*\*/g, '<strong class="font-bold text-slate-900">$1</strong>')
      .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" rel="noreferrer" class="text-teal-700 hover:text-teal-800 underline font-medium transition-colors">$1</a>');

    if (searchLower) {
      const regex = new RegExp(`(${searchLower})`, 'gi');
      processed = processed.replace(regex, '<mark class="bg-amber-100 text-amber-900 px-0.5 rounded font-semibold">$1</mark>');
    }

    return <span dangerouslySetInnerHTML={{ __html: processed }} />;
  };

  return (
    <div className="space-y-3.5 text-slate-700 text-xs sm:text-sm leading-relaxed max-w-full overflow-hidden">
      {searchLower && displayBlocks.length === 0 && (
        <div className="p-3.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 text-xs">
          No matches found in README for &quot;{searchQuery}&quot;.
        </div>
      )}

      {displayBlocks.map((block, idx) => {
        if (block.type === 'code') {
          return (
            <div
              key={idx}
              className="relative my-3 bg-slate-900 border border-slate-800 rounded-xl overflow-hidden font-mono text-xs shadow-2xs"
            >
              <div className="flex items-center justify-between px-3.5 py-1.5 bg-slate-800 border-b border-slate-700/80 text-slate-400 text-[11px]">
                <span className="flex items-center gap-1.5 font-semibold text-slate-200 uppercase">
                  <Terminal className="w-3.5 h-3.5 text-teal-400" />
                  {block.lang}
                </span>

                <button
                  onClick={() => handleCopyCode(block.code, idx)}
                  className="flex items-center gap-1 px-2 py-0.5 bg-slate-700 hover:bg-slate-600 text-slate-200 rounded text-[11px] transition-colors cursor-pointer"
                >
                  {copiedCodeIndex === idx ? (
                    <Check className="w-3 h-3 text-teal-400" />
                  ) : (
                    <Copy className="w-3 h-3 text-slate-400" />
                  )}
                  <span>{copiedCodeIndex === idx ? 'Copied' : 'Copy'}</span>
                </button>
              </div>

              <div className="p-3.5 overflow-x-auto text-slate-200 text-xs leading-relaxed max-h-[450px]">
                <pre>{block.code}</pre>
              </div>
            </div>
          );
        }

        if (block.type === 'heading') {
          const sizeClass =
            block.level === 1
              ? 'text-lg sm:text-xl font-bold text-slate-900 mt-5 mb-2 pb-1.5 border-b border-slate-200'
              : block.level === 2
              ? 'text-base sm:text-lg font-bold text-slate-900 mt-4 mb-2 pb-1 border-b border-slate-100'
              : 'text-sm sm:text-base font-bold text-slate-900 mt-3 mb-1.5';

          if (block.level === 1) return <h1 key={idx} className={sizeClass}>{renderInlineText(block.text)}</h1>;
          if (block.level === 2) return <h2 key={idx} className={sizeClass}>{renderInlineText(block.text)}</h2>;
          if (block.level === 3) return <h3 key={idx} className={sizeClass}>{renderInlineText(block.text)}</h3>;
          return <h4 key={idx} className={sizeClass}>{renderInlineText(block.text)}</h4>;
        }

        if (block.type === 'quote') {
          return (
            <blockquote
              key={idx}
              className="my-2.5 pl-3.5 py-1.5 border-l-3 border-teal-500 bg-teal-50/50 text-slate-700 italic rounded-r-lg"
            >
              {renderInlineText(block.text)}
            </blockquote>
          );
        }

        if (block.type === 'table') {
          return (
            <div key={idx} className="my-3 overflow-x-auto border border-slate-200 rounded-lg bg-white shadow-2xs max-w-full">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-700 font-semibold">
                    {block.headers.map((h, hIdx) => (
                      <th key={hIdx} className="p-2.5 whitespace-nowrap">
                        {renderInlineText(h)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {block.rows.map((row, rIdx) => (
                    <tr key={rIdx} className="hover:bg-slate-50/50 transition-colors">
                      {row.map((cell, cIdx) => (
                        <td key={cIdx} className="p-2.5 text-slate-700">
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
            <ul key={idx} className="my-2 space-y-1 pl-5 list-disc text-slate-700">
              {block.items.map((item, itIdx) => (
                <li key={itIdx}>{renderInlineText(item)}</li>
              ))}
            </ul>
          );
        }

        return (
          <p key={idx} className="my-1.5 leading-relaxed text-slate-700">
            {renderInlineText(block.text)}
          </p>
        );
      })}
    </div>
  );
};
