import * as cheerio from "cheerio";

const MAX_CONTENT_LENGTH = 15000;

export interface FetchResult {
  content: string;
  title: string;
  url: string;
}

export async function fetchAndExtract(url: string): Promise<FetchResult> {
  // Validate URL
  const parsedUrl = new URL(url);
  if (!["http:", "https:"].includes(parsedUrl.protocol)) {
    throw new Error("HTTP 또는 HTTPS URL만 지원합니다");
  }

  // Fetch with timeout
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000);

  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: {
        "User-Agent":
          "Mozilla/5.0 (compatible; ProposalAI/1.0; +https://proposalai.vercel.app)",
      },
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const html = await response.text();
    const $ = cheerio.load(html);

    // Remove non-content elements
    $("script, style, nav, footer, header, iframe, noscript, svg").remove();

    // Extract title
    const title =
      $("title").text().trim() ||
      $('meta[property="og:title"]').attr("content") ||
      $("h1").first().text().trim() ||
      "Untitled";

    // Extract main content
    let content = "";
    const mainSelectors = ["main", "article", '[role="main"]', ".content", "#content"];

    for (const selector of mainSelectors) {
      const el = $(selector);
      if (el.length && el.text().trim().length > 200) {
        content = el.text();
        break;
      }
    }

    // Fallback to body
    if (!content) {
      content = $("body").text();
    }

    // Clean up whitespace
    content = content
      .replace(/\s+/g, " ")
      .replace(/\n\s*\n/g, "\n")
      .trim();

    // Truncate
    if (content.length > MAX_CONTENT_LENGTH) {
      content = content.slice(0, MAX_CONTENT_LENGTH) + "\n\n[... 콘텐츠가 잘렸습니다]";
    }

    return { content, title, url };
  } finally {
    clearTimeout(timeout);
  }
}
