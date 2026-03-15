"use client";

import { useState, useEffect, useCallback } from "react";
import type { Proposal } from "@/lib/types";
import { getProposals } from "@/lib/db";
import ProposalList from "@/components/ProposalList";

export default function HistoryPage() {
  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [loading, setLoading] = useState(true);

  const loadProposals = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getProposals();
      setProposals(data);
    } catch {
      // Supabase not configured yet
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProposals();
  }, [loadProposals]);

  return (
    <div className="mx-auto max-w-6xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">History</h1>
        <p className="mt-1 text-sm text-gray-500">
          이전에 생성한 제안서 목록입니다
        </p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-16">
          <svg className="h-6 w-6 animate-spin text-green-700" viewBox="0 0 24 24" fill="none">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
        </div>
      ) : (
        <ProposalList proposals={proposals} onDelete={loadProposals} />
      )}
    </div>
  );
}
