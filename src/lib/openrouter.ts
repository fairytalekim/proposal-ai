import { DEFAULT_PROMPT } from "./constants";

const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";
const MODEL = "anthropic/claude-opus-4-6";

export async function generateProposalStream(
  content: string,
  title: string,
  url: string,
  customPrompt?: string
): Promise<ReadableStream> {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    throw new Error("OPENROUTER_API_KEY가 설정되지 않았습니다");
  }

  const systemPrompt = customPrompt || DEFAULT_PROMPT;

  const response = await fetch(OPENROUTER_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      "HTTP-Referer": "https://proposalai.vercel.app",
      "X-Title": "ProposalAI",
    },
    body: JSON.stringify({
      model: MODEL,
      messages: [
        { role: "system", content: systemPrompt },
        {
          role: "user",
          content: `다음 웹페이지의 내용을 분석하여 제안서를 작성해주세요.\n\n제목: ${title}\nURL: ${url}\n\n--- 웹페이지 콘텐츠 ---\n${content}`,
        },
      ],
      stream: true,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`OpenRouter API 오류 (${response.status}): ${errorText}`);
  }

  if (!response.body) {
    throw new Error("응답 스트림을 받지 못했습니다");
  }

  // Transform SSE stream to text stream
  const reader = response.body.getReader();
  const decoder = new TextDecoder();

  return new ReadableStream({
    async start(controller) {
      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          const chunk = decoder.decode(value, { stream: true });
          const lines = chunk.split("\n");

          for (const line of lines) {
            if (!line.startsWith("data: ")) continue;
            const data = line.slice(6).trim();
            if (data === "[DONE]") continue;

            try {
              const parsed = JSON.parse(data);
              const content = parsed.choices?.[0]?.delta?.content;
              if (content) {
                controller.enqueue(new TextEncoder().encode(content));
              }
            } catch {
              // Skip malformed JSON chunks
            }
          }
        }
        controller.close();
      } catch (error) {
        controller.error(error);
      }
    },
  });
}
