import { NextResponse } from "next/server";

const OPENAI_URL = "https://api.openai.com/v1/images/generations";
const MODEL = "gpt-image-1";

type GeneratePayload = {
  prompt?: string;
  style?: string;
};

const buildPrompt = (payload: GeneratePayload) => {
  const base = (payload.prompt ?? "").trim();
  const style = (payload.style ?? "").trim();

  const guidance =
    "Ultra-detailed nature photography, cinematic lighting, volumetric atmosphere, natural color grading, 8k resolution, intricate textures, depth of field.";

  if (!base && !style) {
    return guidance;
  }

  const parts = [base];
  if (style) {
    parts.push(`Style inspiration: ${style}.`);
  }
  parts.push(guidance);

  return parts.join(" ");
};

export async function POST(request: Request) {
  if (!process.env.OPENAI_API_KEY) {
    return NextResponse.json(
      { error: "OPENAI_API_KEY is not configured on the server." },
      { status: 500 },
    );
  }

  let payload: GeneratePayload;
  try {
    payload = (await request.json()) as GeneratePayload;
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const prompt = buildPrompt(payload);

  try {
    const response = await fetch(OPENAI_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: MODEL,
        prompt,
        size: "1024x1024",
        quality: "high",
        n: 1,
      }),
    });

    if (!response.ok) {
      const errorPayload = await response.json().catch(() => null);
      const message =
        errorPayload?.error?.message ??
        `Image generation failed with status ${response.status}.`;
      return NextResponse.json({ error: message }, { status: response.status });
    }

    const data = (await response.json()) as { data?: { url?: string; b64_json?: string }[] };
    const asset = data?.data?.[0];

    if (!asset) {
      return NextResponse.json({ error: "The model returned no image." }, { status: 500 });
    }

    if (asset.url) {
      return NextResponse.json({ imageUrl: asset.url });
    }

    if (asset.b64_json) {
      const buffer = Buffer.from(asset.b64_json, "base64");
      const base64Url = `data:image/png;base64,${buffer.toString("base64")}`;
      return NextResponse.json({ imageUrl: base64Url });
    }

    return NextResponse.json(
      { error: "Image payload was empty or malformed." },
      { status: 500 },
    );
  } catch (error) {
    console.error("[generate] unexpected error", error);
    return NextResponse.json({ error: "Unexpected server error." }, { status: 500 });
  }
}
