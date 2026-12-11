import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { embed, RateLimitError } from "@/lib/voyage";

export const maxDuration = 60;

// Small batches: Voyage allows only ~10K tokens a minute without a payment method.
const MAX_BATCH_CHARS = 8000;

/** Embeds the next batch of a chapter's chunks. The client calls until none remain. */
export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Sign in first" }, { status: 401 });
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single();
  if (profile?.role !== "admin") {
    return NextResponse.json({ error: "Admins only" }, { status: 403 });
  }

  const body = await request.json().catch(() => null);
  const chapterId: unknown = body?.chapterId;
  if (typeof chapterId !== "string") {
    return NextResponse.json({ error: "chapterId is required" }, { status: 400 });
  }
  if (!process.env.VOYAGE_API_KEY) {
    return NextResponse.json({ error: "VOYAGE_API_KEY is not set" }, { status: 503 });
  }

  const { data: pending, count, error } = await supabase
    .from("chunks")
    .select("id, text", { count: "exact" })
    .eq("chapter_id", chapterId)
    .is("embedding", null)
    .order("id")
    .limit(32);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  if (pending.length === 0) return NextResponse.json({ remaining: 0 });

  const batch = [pending[0]];
  let chars = pending[0].text.length;
  for (const chunk of pending.slice(1)) {
    chars += chunk.text.length;
    if (chars > MAX_BATCH_CHARS) break;
    batch.push(chunk);
  }

  try {
    const vectors = await embed(batch.map((chunk) => chunk.text), "document");
    for (const [i, chunk] of batch.entries()) {
      const { error } = await supabase
        .from("chunks")
        .update({ embedding: JSON.stringify(vectors[i]) })
        .eq("id", chunk.id);
      if (error) throw new Error(error.message);
    }
  } catch (cause) {
    if (cause instanceof RateLimitError) {
      return NextResponse.json({ retryAfter: 21 }, { status: 429 });
    }
    console.error(cause);
    return NextResponse.json({ error: "Embedding failed" }, { status: 502 });
  }

  return NextResponse.json({ remaining: (count ?? batch.length) - batch.length });
}
