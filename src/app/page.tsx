"use client";

import { useState, useCallback, useRef } from "react";
import StatsBar from "@/components/StatsBar";
import UrlInput from "@/components/UrlInput";
import GlassCard from "@/components/GlassCard";
import ProposalOutput from "@/components/ProposalOutput";
import PromptEditor from "@/components/PromptEditor";
import { saveProposal } from "@/lib/db";

interface FetchedData {
  content: string;
  title: string;
  url: string;
}

export default function Home() {
  const [fetchedData, setFetchedData] = useState<FetchedData | null>(null);
  const [proposal, setProposal] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const customPromptRef = useRef<string | undefined>(undefined);

  const handleGenerate = useCallback(async () => {
    if (!fetchedData) return;

    setIsGenerating(true);
    setProposal("");

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content: fetchedData.content,
          title: fetchedData.title,
          url: fetchedData.url,
          customPrompt: customPromptRef.current,
        }),
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || "생성 실패");
      }

      const reader = res.body?.getReader();
      if (!reader) throw new Error("스트림을 받지 못했습니다");

      const decoder = new TextDecoder();
      let fullText = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        fullText += chunk;
        setProposal(fullText);
      }

      // Auto-save to Supabase
      if (fullText && !fullText.startsWith("오류:")) {
        try {
          await saveProposal({
            url: fetchedData.url,
            title: fetchedData.title,
            content_snippet: fetchedData.content.slice(0, 500),
            proposal_markdown: fullText,
            custom_prompt: customPromptRef.current || null,
          });
        } catch {
          // Supabase not configured - silently skip
        }
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : "오류 발생";
      setProposal(`오류: ${message}`);
    } finally {
      setIsGenerating(false);
    }
  }, [fetchedData]);

  const handlePromptChange = useCallback((prompt: string | undefined) => {
    customPromptRef.current = prompt;
  }, []);

  return (
    <div className="mx-auto max-w-6xl">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="mt-1 text-sm text-gray-500">
          URL을 입력하면 AI가 제안서를 자동 생성합니다
        </p>
      </div>

      {/* Stats */}
      <StatsBar />

      {/* URL Input */}
      <div className="mt-8">
        <UrlInput onFetched={setFetchedData} />
      </div>

      {/* Prompt Editor */}
      {fetchedData && !proposal && (
        <div className="mt-4">
          <PromptEditor onPromptChange={handlePromptChange} />
        </div>
      )}

      {/* Generate Button */}
      {fetchedData && !isGenerating && !proposal && (
        <div className="mt-4">
          <GlassCard className="!p-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-gray-900">제안서 생성 준비 완료</h3>
                <p className="mt-1 text-sm text-gray-500">
                  &ldquo;{fetchedData.title}&rdquo; 콘텐츠가 추출되었습니다
                </p>
              </div>
              <button
                onClick={handleGenerate}
                className="rounded-xl bg-green-900 px-6 py-3 text-sm font-semibold text-white transition-all hover:bg-green-800"
              >
                제안서 생성하기
              </button>
            </div>
          </GlassCard>
        </div>
      )}

      {/* Proposal Output */}
      {(proposal || isGenerating) && (
        <div className="mt-6">
          <ProposalOutput
            markdown={proposal}
            isStreaming={isGenerating}
            title={fetchedData?.title}
          />
        </div>
      )}

      {/* Empty State */}
      {!fetchedData && !proposal && (
        <div className="mt-8">
          <div className="mb-4">
            <h2 className="text-lg font-semibold text-gray-900">최근 제안서</h2>
          </div>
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
            <p className="mt-1 text-xs text-gray-300">
              URL을 입력하여 첫 제안서를 생성해보세요
            </p>
          </GlassCard>
        </div>
      )}
    </div>
  );
}
