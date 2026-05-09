function inlineMarkdown(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);

  return parts.map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return <strong key={index}>{part.slice(2, -2)}</strong>;
    }

    return <span key={index}>{part}</span>;
  });
}

export function MarkdownReport({ markdown }: { markdown: string }) {
  const lines = markdown.split("\n");
  const blocks: React.ReactNode[] = [];
  let listItems: string[] = [];
  let skippedDocumentTitle = false;

  function flushList() {
    if (!listItems.length) return;

    blocks.push(
      <ul key={`ul-${blocks.length}`} className="grid gap-3">
        {listItems.map((item, index) => (
          <li
            key={`${item}-${index}`}
            className="rounded-md border border-sky-300/10 bg-slate-950/45 p-4 text-sm leading-7 text-slate-200"
          >
            {inlineMarkdown(item)}
          </li>
        ))}
      </ul>
    );
    listItems = [];
  }

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) {
      flushList();
      continue;
    }

    if (line.startsWith("# ")) {
      flushList();
      if (!skippedDocumentTitle) {
        skippedDocumentTitle = true;
        continue;
      }
      blocks.push(
        <h1 key={`h1-${blocks.length}`} className="text-3xl font-semibold leading-tight text-white">
          {line.replace(/^#\s+/, "")}
        </h1>
      );
      continue;
    }

    if (line.startsWith("## ")) {
      flushList();
      blocks.push(
        <h2
          key={`h2-${blocks.length}`}
          className="mt-8 border-t border-sky-300/10 pt-6 text-xl font-semibold text-sky-100"
        >
          {line.replace(/^##\s+/, "")}
        </h2>
      );
      continue;
    }

    if (line.startsWith("- ")) {
      listItems.push(line.replace(/^-\s+/, ""));
      continue;
    }

    flushList();
    blocks.push(
      <p key={`p-${blocks.length}`} className="text-base leading-8 text-slate-300">
        {inlineMarkdown(line)}
      </p>
    );
  }

  flushList();

  return <article className="grid max-w-5xl gap-4">{blocks}</article>;
}
