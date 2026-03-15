"use client";

import { useState, useEffect } from "react";
import { DEFAULT_PROMPT } from "@/lib/constants";

const STORAGE_KEY = "proposalai-custom-prompt";

interface PromptEditorProps {
  onPromptChange: (prompt: string | undefined) => void;
}

export default function PromptEditor({ onPromptChange }: PromptEditorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [prompt, setPrompt] = useState(DEFAULT_PROMPT);
  const [isCustom, setIsCustom] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      setPrompt(saved);
      setIsCustom(true);
      onPromptChange(saved);
    }
  }, [onPromptChange]);

  const handleChange = (value: string) => {
    setPrompt(value);
    const custom = value !== DEFAULT_PROMPT;
    setIsCustom(custom);
    localStorage.setItem(STORAGE_KEY, value);
    onPromptChange(custom ? value : undefined);
  };

  const handleReset = () => {
    setPrompt(DEFAULT_PROMPT);
    setIsCustom(false);
    localStorage.removeItem(STORAGE_KEY);
    onPromptChange(undefined);
  };

  return (
    <div className="glass-card overflow-hidden">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex w-full items-center justify-between px-6 py-4 text-left transition-colors hover:bg-white/30"
      >
        <div className="flex items-center gap-3">
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="text-green-800"
          >
            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
          </svg>
          <span className="text-sm font-semibold text-gray-900">
            프롬프트 커스터마이징
          </span>
          {isCustom && (
            <span className="rounded-full bg-green-100 px-2 py-0.5 text-[10px] font-medium text-green-800">
              수정됨
            </span>
          )}
        </div>
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={`text-gray-400 transition-transform ${isOpen ? "rotate-180" : ""}`}
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>

      {isOpen && (
        <div className="border-t border-gray-100 px-6 py-4">
          <p className="mb-3 text-xs text-gray-500">
            AI가 제안서를 생성할 때 사용하는 시스템 프롬프트를 수정할 수 있습니다
          </p>
          <textarea
            value={prompt}
            onChange={(e) => handleChange(e.target.value)}
            rows={10}
            className="w-full rounded-xl border border-gray-200 bg-white/80 px-4 py-3 text-sm leading-relaxed text-gray-700 outline-none transition-all placeholder:text-gray-400 focus:border-green-600 focus:ring-2 focus:ring-green-600/20"
          />
          <div className="mt-3 flex items-center justify-between">
            <span className="text-xs text-gray-400">
              {prompt.length.toLocaleString()}자
            </span>
            {isCustom && (
              <button
                onClick={handleReset}
                className="rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-600 transition-colors hover:bg-gray-50"
              >
                기본값 복원
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
