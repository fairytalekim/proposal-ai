"use client";

import { useState } from "react";
import GlassCard from "./GlassCard";

interface FetchedData {
  content: string;
  title: string;
  url: string;
}

interface UrlInputProps {
  onFetched: (data: FetchedData) => void;
}

export default function UrlInput({ onFetched }: UrlInputProps) {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [preview, setPreview] = useState<FetchedData | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setPreview(null);

    if (!url.trim()) {
      setError("URL을 입력해주세요");
      return;
    }

    try {
      new URL(url);
    } catch {
      setError("올바른 URL 형식이 아닙니다 (https://...)");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/fetch-url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "URL을 가져오는데 실패했습니다");
        return;
      }

      setPreview(data);
      onFetched(data);
    } catch {
      setError("네트워크 오류가 발생했습니다");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <GlassCard className="!p-8">
        <h2 className="text-lg font-semibold text-gray-900">새 제안서 생성</h2>
        <p className="mt-1 text-sm text-gray-500">
          분석할 웹페이지 URL을 입력하세요
        </p>
        <form onSubmit={handleSubmit} className="mt-6 flex gap-3">
          <input
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://example.com"
            className="flex-1 rounded-xl border border-gray-200 bg-white/80 px-5 py-3 text-sm outline-none transition-all placeholder:text-gray-400 focus:border-green-600 focus:ring-2 focus:ring-green-600/20"
            disabled={loading}
          />
          <button
            type="submit"
            disabled={loading}
            className="flex items-center gap-2 rounded-xl bg-green-900 px-6 py-3 text-sm font-semibold text-white transition-all hover:bg-green-800 disabled:opacity-50"
          >
            {loading ? (
              <>
                <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                추출 중...
              </>
            ) : (
              "추출하기"
            )}
          </button>
        </form>

        {error && (
          <p className="mt-3 text-sm text-red-500">{error}</p>
        )}
      </GlassCard>

      {preview && (
        <GlassCard>
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-gray-900">{preview.title}</h3>
            <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-800">
              추출 완료
            </span>
          </div>
          <p className="mt-1 text-xs text-gray-400">{preview.url}</p>
          <div className="mt-4 max-h-48 overflow-y-auto rounded-lg bg-gray-50/80 p-4">
            <p className="text-xs leading-relaxed text-gray-600">
              {preview.content.slice(0, 1000)}
              {preview.content.length > 1000 && "..."}
            </p>
          </div>
          <p className="mt-2 text-xs text-gray-400">
            {preview.content.length.toLocaleString()}자 추출됨
          </p>
        </GlassCard>
      )}
    </div>
  );
}
