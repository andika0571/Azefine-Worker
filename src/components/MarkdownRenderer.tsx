import React from 'react';

const SAFE_DATA_IMAGE_REGEX = /^data:image\/(png|jpe?g|webp|gif);base64,[A-Za-z0-9+/=]+$/i;

const isSafeUrl = (rawUrl: string): boolean => {
  const trimmed = rawUrl.trim();
  if (trimmed.startsWith('/') || trimmed.startsWith('blob:')) return true;
  if (SAFE_DATA_IMAGE_REGEX.test(trimmed)) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
};

const renderInlineMarkdown = (text: string): React.ReactNode[] => {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return <strong key={idx} className="font-bold text-slate-900 dark:text-white">{part.slice(2, -2)}</strong>;
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
};

interface MarkdownRendererProps {
  content: string;
  fallbackAlt?: string;
  emptyMessage?: string;
  className?: string;
}

/**
 * Safe React-element Markdown renderer (no dangerouslySetInnerHTML).
 * Supports headings (#, ##, ###), bullet lists (-, *), bold (**text**),
 * paragraphs, and images ![alt](url) with safe URL validation.
 */
export const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({
  content,
  fallbackAlt = 'Gambar artikel',
  emptyMessage = 'Konten artikel belum tersedia.',
  className = '',
}) => {
  if (!content || !content.trim()) {
    return (
      <p className="italic text-slate-500 dark:text-slate-400">{emptyMessage}</p>
    );
  }

  const lines = content.split(/\r?\n/);
  const elements: React.ReactNode[] = [];
  let listItems: string[] = [];

  const flushList = (keyPrefix: string) => {
    if (listItems.length > 0) {
      elements.push(
        <ul key={`${keyPrefix}-list`} className="list-disc pl-6 space-y-2 my-4">
          {listItems.map((item, i) => (
            <li key={i}>{renderInlineMarkdown(item)}</li>
          ))}
        </ul>
      );
      listItems = [];
    }
  };

  lines.forEach((rawLine, idx) => {
    const line = rawLine.trim();
    if (!line) {
      flushList(`line-${idx}`);
      return;
    }

    const imageMatch = line.match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
    if (imageMatch) {
      flushList(`img-${idx}`);
      const [, alt, url] = imageMatch;
      if (isSafeUrl(url)) {
        elements.push(
          <figure key={`img-${idx}`} className="my-6">
            <img
              src={url.trim()}
              alt={alt || fallbackAlt}
              className="w-full rounded-xl shadow-md object-cover max-h-[500px] bg-slate-100 dark:bg-slate-800"
            />
            {alt && (
              <figcaption className="text-center text-sm text-slate-500 dark:text-slate-400 mt-2">
                {alt}
              </figcaption>
            )}
          </figure>
        );
      }
      return;
    }

    if (line.startsWith('### ')) {
      flushList(`h3-${idx}`);
      elements.push(
        <h3 key={`h3-${idx}`} className="text-2xl font-bold text-slate-900 dark:text-white mt-8 mb-3">
          {renderInlineMarkdown(line.slice(4))}
        </h3>
      );
      return;
    }

    if (line.startsWith('## ')) {
      flushList(`h2-${idx}`);
      elements.push(
        <h2 key={`h2-${idx}`} className="text-3xl font-bold text-slate-900 dark:text-white mt-8 mb-4">
          {renderInlineMarkdown(line.slice(3))}
        </h2>
      );
      return;
    }

    if (line.startsWith('# ')) {
      flushList(`h1-${idx}`);
      elements.push(
        <h2 key={`h1-${idx}`} className="text-3xl font-bold text-slate-900 dark:text-white mt-8 mb-4">
          {renderInlineMarkdown(line.slice(2))}
        </h2>
      );
      return;
    }

    if (line.startsWith('- ') || line.startsWith('* ')) {
      listItems.push(line.slice(2));
      return;
    }

    flushList(`p-${idx}`);
    elements.push(
      <p key={`p-${idx}`} className="mb-4 leading-relaxed">
        {renderInlineMarkdown(line)}
      </p>
    );
  });

  flushList('end');

  return (
    <div className={`text-slate-700 dark:text-slate-300 ${className}`}>
      {elements}
    </div>
  );
};
