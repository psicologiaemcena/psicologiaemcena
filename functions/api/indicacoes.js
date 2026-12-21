// Apenas escrita de indicações editoriais. Não há rota pública de leitura.
const headers={"Cache-Control":"no-store","Content-Type":"text/html; charset=utf-8","X-Content-Type-Options":"nosniff","Referrer-Policy":"no-referrer","Content-Security-Policy":"default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'"};
function fail(message,status=400){
 return new Response(`<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Indicações | Psicologia em Cena</title><style>body{margin:0;background:#f1e7d6;color:#172f46;font:18px/1.6 Arial,sans-serif}main{max-width:600px;margin:12vh auto;padding:24px}h1{font:700 34px/1.15 Georgia,serif}a{color:#172f46;font-weight:bold}</style></head><body><main><h1>Não foi possível enviar</h1><p>${message}</p><p><a href="/podcast/#indicacoes">Voltar ao formulário</a></p></main></body></html>`,{status,headers});
}
const thanks=()=>new Response(null,{status:303,headers:{Location:"/obrigada-indicacao.html","Cache-Control":"no-store","X-Content-Type-Options":"nosniff"}});
async function limitedText(request){
 const reader=request.body?.getReader();if(!reader)return "";
 const decoder=new TextDecoder();let size=0,body="";
 try{
  for(;;){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>20000){await reader.cancel();throw new Error("limit");}body+=decoder.decode(value,{stream:true});}
  return body+decoder.decode();
 }finally{reader.releaseLock();}
}
export async function onRequest({request,env}){
 if(request.method!=="POST")return new Response("Método não permitido",{status:405,headers:{Allow:"POST","Cache-Control":"no-store"}});
 const origin=request.headers.get("Origin"),ownOrigin=new URL(request.url).origin;
 if((origin&&origin!==ownOrigin)||request.headers.get("Sec-Fetch-Site")==="cross-site")return fail("Retorne ao site para realizar o envio.",403);
 if(!(request.headers.get("Content-Type")||"").toLowerCase().startsWith("application/x-www-form-urlencoded"))return fail("Formato de envio inválido.",415);
 if(Number(request.headers.get("Content-Length")||0)>20000)return fail("A indicação é muito longa.",413);
 let data;
 try{data=new URLSearchParams(await limitedText(request));}catch{return fail("A indicação é muito longa ou inválida.",413);}
 if(data.get("bot-field"))return thanks();
 if(data.getAll("nome").length>1||data.getAll("indicacao").length!==1)return fail("Confira os campos preenchidos.");
 const name=(data.get("nome")||"").trim(),suggestion=(data.get("indicacao")||"").trim();
 if(name.length>100||!suggestion||suggestion.length>1500)return fail("Informe uma indicação de até 1.500 caracteres e um nome de até 100 caracteres, se desejar.");
 if(!env.PODCAST_DB)return fail("O formulário está temporariamente indisponível. Tente novamente mais tarde.",503);
 try{
  const result=await env.PODCAST_DB.prepare("INSERT INTO indicacoes (id, nome, indicacao, recebido_em) VALUES (?, ?, ?, ?)").bind(crypto.randomUUID(),name||null,suggestion,new Date().toISOString()).run();
  if(!result.success)throw new Error("storage");
  return thanks();
 }catch{return fail("Não conseguimos salvar sua indicação. Tente novamente mais tarde.",503);}
}
