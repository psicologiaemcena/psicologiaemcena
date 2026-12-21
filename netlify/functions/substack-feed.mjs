// Public RSS only; no account credentials or visitor data.
export default async function handler(request) {
  if (request.method !== "GET") return new Response("Método não permitido", { status:405, headers:{Allow:"GET"} });
  try {
    const upstream = await fetch("https://psiemcena.substack.com/feed", {
      headers: {Accept:"application/rss+xml, application/xml, text/xml"},
      signal: AbortSignal.timeout(5500)
    });
    if (!upstream.ok) throw new Error("RSS unavailable");
    const xml = await upstream.text();
    if (xml.length > 2_000_000 || !/<(?:rss|feed)\b/i.test(xml)) throw new Error("Invalid feed");
    return new Response(xml, {headers:{
      "Content-Type":"application/xml; charset=utf-8",
      "Cache-Control":"public, max-age=300",
      "Netlify-CDN-Cache-Control":"public, max-age=10800, stale-while-revalidate=86400, durable"
    }});
  } catch {
    return new Response("Publicações indisponíveis temporariamente.", {status:503,headers:{"Cache-Control":"no-store","Content-Type":"text/plain; charset=utf-8"}});
  }
}
