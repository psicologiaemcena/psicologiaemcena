// Proxy estritamente limitado ao feed RSS público de Bianca.
import handler from "../../netlify/functions/substack-feed.mjs";
export async function onRequest(context) {
  const {request,waitUntil}=context;
  if(request.method!=="GET")return new Response("Método não permitido",{status:405,headers:{Allow:"GET","Cache-Control":"no-store"}});
  const key=new Request(new URL("/api/substack-feed",request.url));
  const cache=globalThis.caches?.default;
  if(cache){try{const hit=await cache.match(key);if(hit)return hit;}catch{}}
  const upstream=await handler(request);
  if(!upstream.ok)return upstream;
  const response=new Response(upstream.body,{status:200,headers:{"Content-Type":"application/xml; charset=utf-8","Cache-Control":"public, max-age=300, s-maxage=1800","X-Content-Type-Options":"nosniff"}});
  if(cache){try{waitUntil(cache.put(key,response.clone()).catch(()=>{}));}catch{}}
  return response;
}
