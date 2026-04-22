import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const maxDuration = 120;

interface Body {
  apiKey?: string;
  baseURL?: string;
  model?: string;
  prompt?: string;
  size?: string;
  n?: number;
}

export async function POST(req: Request) {
  let body: Body;
  try {
    body = (await req.json()) as Body;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const { apiKey, baseURL, model, prompt } = body;
  const size = body.size ?? "1024x1024";
  const n = Math.min(Math.max(body.n ?? 1, 1), 4);

  if (!apiKey || !baseURL || !model || !prompt) {
    return NextResponse.json(
      { error: "Missing required fields: apiKey, baseURL, model, prompt" },
      { status: 400 },
    );
  }

  const endpoint = `${baseURL.replace(/\/+$/, "")}/images/generations`;

  let upstream: Response;
  try {
    upstream = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        prompt,
        size,
        n,
        response_format: "b64_json",
      }),
    });
  } catch (err) {
    return NextResponse.json(
      { error: `Upstream network error: ${err instanceof Error ? err.message : String(err)}` },
      { status: 502 },
    );
  }

  const rawText = await upstream.text();
  if (!upstream.ok) {
    let message = rawText.slice(0, 800) || `HTTP ${upstream.status}`;
    try {
      const parsed = JSON.parse(rawText);
      message = parsed?.error?.message || parsed?.message || message;
    } catch {
      // keep raw text
    }
    return NextResponse.json({ error: message }, { status: upstream.status });
  }

  let data: { data?: Array<{ url?: string; b64_json?: string }> };
  try {
    data = JSON.parse(rawText);
  } catch {
    return NextResponse.json({ error: "Upstream returned non-JSON response" }, { status: 502 });
  }

  const items = data?.data ?? [];
  const images: Array<{ b64: string; contentType: string }> = [];

  for (const item of items) {
    if (item.b64_json) {
      images.push({ b64: item.b64_json, contentType: "image/png" });
      continue;
    }
    if (item.url) {
      try {
        const imgResp = await fetch(item.url);
        if (!imgResp.ok) {
          return NextResponse.json(
            { error: `Failed to fetch generated image: HTTP ${imgResp.status}` },
            { status: 502 },
          );
        }
        const buf = Buffer.from(await imgResp.arrayBuffer());
        const contentType = imgResp.headers.get("content-type") ?? "image/png";
        images.push({ b64: buf.toString("base64"), contentType });
      } catch (err) {
        return NextResponse.json(
          { error: `Failed to fetch generated image: ${err instanceof Error ? err.message : String(err)}` },
          { status: 502 },
        );
      }
    }
  }

  if (!images.length) {
    return NextResponse.json({ error: "Upstream returned no images" }, { status: 502 });
  }

  return NextResponse.json({ images });
}
