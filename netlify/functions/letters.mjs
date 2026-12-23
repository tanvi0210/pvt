import { getStore } from "@netlify/blobs";

export default async (req) => {
  const secret = Netlify.env.get("DIARY_PASSWORD");
  const given = decodeURIComponent(req.headers.get("x-pass") || "");
  if (!secret || given !== secret) {
    await new Promise((r) => setTimeout(r, 1000));
    return new Response("No", { status: 401 });
  }
  const store = getStore({ name: "diary", consistency: "strong" });
  if (req.method === "PUT") {
    const { date, text } = await req.json();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || typeof text !== "string")
      return new Response("Bad request", { status: 400 });
    await store.set(date, text);
    return Response.json({ ok: true });
  }
  const { blobs } = await store.list();
  const entries = await Promise.all(blobs.map(async (b) => [b.key, await store.get(b.key)]));
  return Response.json(Object.fromEntries(entries), { headers: { "cache-control": "no-store" } });
};

export const config = { path: "/api/letters" };
