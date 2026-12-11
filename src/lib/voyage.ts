// Server only: uses the secret VOYAGE_API_KEY.
const MODEL = "voyage-4"; // multilingual, 1024 dimensions (matches chunks.embedding)

export class RateLimitError extends Error {}

export async function embed(texts: string[], inputType: "document" | "query"): Promise<number[][]> {
  const response = await fetch("https://api.voyageai.com/v1/embeddings", {
    method: "POST",
    headers: {
      authorization: `Bearer ${process.env.VOYAGE_API_KEY}`,
      "content-type": "application/json",
    },
    body: JSON.stringify({
      input: texts,
      model: MODEL,
      input_type: inputType,
      output_dimension: 1024,
    }),
  });
  if (response.status === 429) throw new RateLimitError("Voyage rate limit");
  if (!response.ok) throw new Error(`Voyage ${response.status}: ${await response.text()}`);
  const body: { data: { index: number; embedding: number[] }[] } = await response.json();
  return body.data.sort((a, b) => a.index - b.index).map((item) => item.embedding);
}
