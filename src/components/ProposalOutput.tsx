"use client";

import { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import GlassCard from "./GlassCard";

interface ProposalOutputProps {
  markdown: string;
  isStreaming: boolean;
  title?: string;
}

export default function ProposalOutput({
  markdown,
  isStreaming,
  title,
}: ProposalOutputProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(markdown);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([markdown], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `proposal-${title?.slice(0, 30) || "output"}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!markdown && !isStreaming) return null;

  return (
    <GlassCard className="!p-0 overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-gray-100 bg-green-900/5 px-6 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-green-900">
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="white"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
            </svg>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-gray-900">
              {isStreaming ? "제안서 생성 중..." : "생성된 제안서"}
            </h3>
            {title && (
              <p className="text-xs text-gray-500">{title}</p>
            )}
          </div>
        </div>
        {!isStreaming && markdown && (
          <div className="flex gap-2">
            <button
              onClick={handleCopy}
              className="rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-600 transition-colors hover:bg-gray-50"
            >
              {copied ? "복사됨!" : "복사"}
            </button>
            <button
              onClick={handleDownload}
              className="rounded-lg bg-green-900 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-green-800"
            >
              다운로드
            </button>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="px-8 py-6">
        <div className="prose prose-sm max-w-none prose-headings:text-gray-900 prose-p:text-gray-700 prose-strong:text-gray-900 prose-li:text-gray-700">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>{markdown}</ReactMarkdown>
        </div>
        {isStreaming && (
          <span className="mt-2 inline-block h-5 w-1 animate-pulse bg-green-600" />
        )}
      </div>
    </GlassCard>
  );
}
