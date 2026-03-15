"use client";

import { useState, useEffect, use } from "react";
import { useRouter } from "next/navigation";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import type { Proposal } from "@/lib/types";
import { getProposal, deleteProposal } from "@/lib/db";
import GlassCard from "@/components/GlassCard";

export default function ProposalDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const [proposal, setProposal] = useState<Proposal | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    async function load() {
      const data = await getProposal(id);
      setProposal(data);
      setLoading(false);
    }
    load();
  }, [id]);

  const handleCopy = async () => {
    if (!proposal) return;
    await navigator.clipboard.writeText(proposal.proposal_markdown);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    if (!proposal) return;
    const blob = new Blob([proposal.proposal_markdown], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `proposal-${proposal.title?.slice(0, 30) || "output"}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDelete = async () => {
    if (!proposal || !confirm("이 제안서를 삭제하시겠습니까?")) return;
    await deleteProposal(proposal.id);
    router.push("/history");
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl">
        <div className="flex items-center justify-center py-16">
          <svg className="h-6 w-6 animate-spin text-green-700" viewBox="0 0 24 24" fill="none">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
        </div>
      </div>
    );
  }

  if (!proposal) {
    return (
      <div className="mx-auto max-w-6xl">
        <GlassCard className="flex flex-col items-center justify-center !py-16">
          <p className="text-sm font-medium text-gray-400">
            제안서를 찾을 수 없습니다
          </p>
          <button
            onClick={() => router.push("/history")}
            className="mt-4 rounded-xl bg-green-900 px-4 py-2 text-sm font-medium text-white hover:bg-green-800"
          >
            목록으로 돌아가기
          </button>
        </GlassCard>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl">
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <button
            onClick={() => router.push("/history")}
            className="mb-2 flex items-center gap-1 text-xs text-gray-400 hover:text-gray-600"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="15 18 9 12 15 6" />
            </svg>
            목록으로
          </button>
          <h1 className="text-2xl font-bold text-gray-900">
            {proposal.title || "Untitled"}
          </h1>
          <p className="mt-1 text-xs text-gray-400">{proposal.url}</p>
          <p className="mt-1 text-xs text-gray-300">
            {new Date(proposal.created_at ?? "").toLocaleDateString("ko-KR", {
              year: "numeric",
              month: "long",
              day: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            })}
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleCopy}
            className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-600 transition-colors hover:bg-gray-50"
          >
            {copied ? "복사됨!" : "복사"}
          </button>
          <button
            onClick={handleDownload}
            className="rounded-lg bg-green-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-green-800"
          >
            다운로드
          </button>
          <button
            onClick={handleDelete}
            className="rounded-lg border border-red-200 px-4 py-2 text-sm font-medium text-red-500 transition-colors hover:bg-red-50"
          >
            삭제
          </button>
        </div>
      </div>

      {/* Content */}
      <GlassCard>
        <div className="prose prose-sm max-w-none prose-headings:text-gray-900 prose-p:text-gray-700 prose-strong:text-gray-900 prose-li:text-gray-700">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>{proposal.proposal_markdown}</ReactMarkdown>
        </div>
      </GlassCard>
    </div>
  );
}
