"use client";

import Link from "next/link";
import { useState } from "react";
import type { Proposal } from "@/lib/types";
import { deleteProposal } from "@/lib/db";
import GlassCard from "./GlassCard";

interface ProposalListProps {
  proposals: Proposal[];
  onDelete?: () => void;
}

export default function ProposalList({ proposals, onDelete }: ProposalListProps) {
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!confirm("이 제안서를 삭제하시겠습니까?")) return;

    setDeletingId(id);
    try {
      await deleteProposal(id);
      onDelete?.();
    } catch (error) {
      alert(error instanceof Error ? error.message : "삭제 실패");
    } finally {
      setDeletingId(null);
    }
  };

  if (proposals.length === 0) {
    return (
      <GlassCard className="flex flex-col items-center justify-center !py-16">
        <svg
          width="48"
          height="48"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="text-gray-300"
        >
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
        </svg>
        <p className="mt-4 text-sm font-medium text-gray-400">
          아직 생성된 제안서가 없습니다
        </p>
      </GlassCard>
    );
  }

  return (
    <div className="space-y-3">
      {proposals.map((p) => (
        <Link key={p.id} href={`/history/${p.id}`}>
          <GlassCard className="transition-all hover:shadow-lg hover:bg-white/70 cursor-pointer mb-3">
            <div className="flex items-start justify-between">
              <div className="flex-1 min-w-0">
                <h3 className="text-sm font-semibold text-gray-900 truncate">
                  {p.title || "Untitled"}
                </h3>
                <p className="mt-1 text-xs text-gray-400 truncate">{p.url}</p>
                <p className="mt-2 text-xs text-gray-500 line-clamp-2">
                  {p.proposal_markdown.slice(0, 200)}...
                </p>
                <p className="mt-2 text-[10px] text-gray-300">
                  {new Date(p.created_at ?? "").toLocaleDateString("ko-KR", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </p>
              </div>
              <button
                onClick={(e) => handleDelete(p.id, e)}
                disabled={deletingId === p.id}
                className="ml-4 rounded-lg p-2 text-gray-300 transition-colors hover:bg-red-50 hover:text-red-500"
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <polyline points="3 6 5 6 21 6" />
                  <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                </svg>
              </button>
            </div>
          </GlassCard>
        </Link>
      ))}
    </div>
  );
}
