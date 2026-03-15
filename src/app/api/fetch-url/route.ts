import { NextRequest, NextResponse } from "next/server";
import { fetchAndExtract } from "@/lib/url-fetcher";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { url } = body;

    if (!url || typeof url !== "string") {
      return NextResponse.json(
        { error: "URL이 필요합니다" },
        { status: 400 }
      );
    }

    // Validate URL format
    try {
      new URL(url);
    } catch {
      return NextResponse.json(
        { error: "올바른 URL 형식이 아닙니다" },
        { status: 400 }
      );
    }

    const result = await fetchAndExtract(url);
    return NextResponse.json(result);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "URL을 가져오는 중 오류가 발생했습니다";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
