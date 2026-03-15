import { NextRequest } from "next/server";
import { generateProposalStream } from "@/lib/openrouter";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { content, title, url, customPrompt } = body;

    if (!content || !url) {
      return new Response(
        JSON.stringify({ error: "콘텐츠와 URL이 필요합니다" }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    const stream = await generateProposalStream(
      content,
      title || "Untitled",
      url,
      customPrompt
    );

    return new Response(stream, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-cache",
        "Transfer-Encoding": "chunked",
      },
    });
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "제안서 생성 중 오류가 발생했습니다";
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}
