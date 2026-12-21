// Build statically using only the Node runtime already available on Netlify.
// Keep original CSS/data artwork unchanged in the source. Move embedded bytes
// to cacheable assets in dist, and make informational images native lazy images.
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
const root = process.cwd(), dest = path.join(root, "dist");
const cloudflare=process.env.SITE_HOST==="cloudflare"||process.env.CF_PAGES==="1";
fs.rmSync(dest,{recursive:true,force:true});
fs.mkdirSync(path.join(dest,"assets","generated"),{recursive:true});
const read = name => fs.readFileSync(path.join(root,name),"utf8");
const write = (name,content) => {const target=path.join(dest,name);fs.mkdirSync(path.dirname(target),{recursive:true});fs.writeFileSync(target,content)};
const extensions = {"image/webp":"webp","image/png":"png","image/jpeg":"jpg","image/gif":"gif","font/woff":"woff","font/woff2":"woff2","font/ttf":"ttf"};
function asset(mime,data,name){
  const extension=extensions[mime];if(!extension)throw Error("Unsupported embedded media: "+mime);
  const bytes=Buffer.from(data,"base64");
  const hash=createHash("sha256").update(bytes).digest("hex").slice(0,20);
  const file=name?"assets/"+name+"."+extension:"assets/generated/"+hash+"."+extension;
  write(file,bytes);
  return "/"+file;
}
function extract(value){return value.replace(/data:([\w/+.-]+);base64,([A-Za-z0-9+/=]+)/g,(_,mime,encoded)=>asset(mime,encoded))}
function extractMatch(file,pattern,name){
  const match=read(file).match(pattern);
  if(!match)throw Error("Artwork not found: "+name);
  return asset("image/webp",match[1],name);
}
function variable(file,name,alias){
  return extractMatch(file,new RegExp("--"+name+':url\\(["\\\']?data:image/webp;base64,([A-Za-z0-9+/=]+)'),alias);
}
variable("editorial.css","editorial-portrait","bianca-camargo");
variable("podcast-cover.css","podcast-cover-official","psicologia-em-cena");
for(const name of ["cineclub","event","talk","roundtable","research","clinic"])variable("art.css","art-"+name,name);
for(const name of ["supervision","group-therapy"]){
  extractMatch("work-gallery.css",new RegExp("\\.art\\."+name+"\\{background-image:url\\(data:image/webp;base64,([A-Za-z0-9+/=]+)"),name);
}
let home=extract(read("index.html"));
const links=[...home.matchAll(/<link rel="stylesheet" href="([^"]+)">/g)];
if(links.length===0)throw Error("Missing source stylesheets");
const css=links.map(m=>"\n/* "+m[1]+" */\n"+extract(read(m[1].split("?")[0]))).join("\n");
const hash=createHash("sha256").update(css).digest("hex").slice(0,16);
const cssPath="assets/generated/site-"+hash+".css";
write(cssPath,css);
const cssTag='<link rel="stylesheet" href="/'+cssPath+'">';
let first=true;
home=home.replace(/<link rel="stylesheet" href="([^"]+)">/g,()=>{if(first){first=false;return cssTag}return ""});
const front=read("hero-art.css").match(/--hero-front:url\(["']?data:image\/webp;base64,([A-Za-z0-9+/=]+)/);
if(front){const preload=asset("image/webp",front[1]);home=home.replace(cssTag,'<link rel="preload" as="image" href="'+preload+'">'+cssTag)}
const isPreview=cloudflare ? Boolean(process.env.CF_PAGES_BRANCH && process.env.CF_PAGES_BRANCH!=="main") : Boolean(process.env.CONTEXT && process.env.CONTEXT!=="production");
if(isPreview)home=home.replace("</head>",'<meta name="robots" content="noindex, follow">\n</head>');
write("index.html",home);

// Cria páginas reais com cabeçalho, rodapé, recursos e metas compartilhados.
const origin="https://psicologiaemcena.com.br";
const pages=[
 {slug:"podcast",title:"Psicologia em Cena | Podcast de Bianca Camargo",
  description:"Um podcast sobre cinema, psicologia e sociedade, com Bianca Camargo. Encontre os episódios nas plataformas de áudio e indique filmes e séries.",
  image:"/assets/psicologia-em-cena.webp",imageAlt:"Capa do podcast Psicologia em Cena",imageWidth:720,imageHeight:720,
  mainEntity:{"@type":"PodcastSeries","@id":"https://psicologiaemcena.com.br/podcast/#podcast","name":"Psicologia em Cena","url":"https://psicologiaemcena.com.br/podcast/","description":"Um podcast sobre cinema, psicologia e sociedade, sob o olhar de uma psicóloga comunista.","image":"https://psicologiaemcena.com.br/assets/psicologia-em-cena.webp","inLanguage":"pt-BR","author":{"@id":"https://psicologiaemcena.com.br/#bianca"},"sameAs":["https://open.spotify.com/show/11rYkAd8Q8EpCFMjgDwzNb","https://podcasts.apple.com/us/podcast/psicologia-em-cena/id1877185604"]}},
 {slug:"escritos",title:"Escritos e fragmentos | Bianca Camargo",
  description:"Textos e ensaios de Bianca Camargo sobre psicologia, marxismo, gênero, cinema, relações afetivas e sociedade. Novos textos e fragmentos no Substack.",
  image:"/assets/bianca-camargo.webp",imageAlt:"Bianca Camargo, psicóloga e escritora",imageWidth:800,imageHeight:1200}
];
function subpage(page){
 const start=home.indexOf('<main id="conteudo">'),end=home.indexOf('</main>',start);
 if(start<0||end<0)throw Error("Estrutura principal não encontrada");
 const url=origin+"/"+page.slug+"/";
 const info={"@context":"https://schema.org","@graph":[
  {"@type":"WebPage","@id":url+"#webpage",url,name:page.title,description:page.description,inLanguage:"pt-BR",isPartOf:{"@id":origin+"/#website"},author:{"@id":origin+"/#bianca"},...(page.mainEntity?{mainEntity:{"@id":page.mainEntity["@id"]}}:{})},
  ...(page.mainEntity?[page.mainEntity]:[])
 ]};
 let prefix=home.slice(0,start)
  .replace(/<title>[\s\S]*?<\/title>/, "<title>"+page.title+"</title>")
  .replace(/(<meta (?:name|property)="(?:description|og:description|twitter:description)" content=")[^"]*(")/g,"$1"+page.description+"$2")
  .replace(/(<meta (?:property|name)="(?:og:title|twitter:title)" content=")[^"]*(")/g,"$1"+page.title+"$2")
  .replace(/(<link rel="canonical" href=")[^"]*(")/g,"$1"+url+"$2")
  .replace(/(<meta property="og:url" content=")[^"]*(")/g,"$1"+url+"$2")
  .replace(/(<meta (?:property|name)="(?:og:image|twitter:image)" content=")[^"]*(")/g,"$1"+origin+page.image+"$2")
  .replace(/(<meta (?:property|name)="(?:og:image:alt|twitter:image:alt)" content=")[^"]*(")/g,"$1"+page.imageAlt+"$2")
  .replace(/(<meta property="og:image:width" content=")[^"]*(")/g,(_,a,b)=>a+page.imageWidth+b)
  .replace(/(<meta property="og:image:height" content=")[^"]*(")/g,(_,a,b)=>a+page.imageHeight+b)
  .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/,"<script type=\"application/ld+json\">\n"+JSON.stringify(info,null,2)+"\n</script>")
  .replace(/<link rel="preload" as="image" href="[^"]*">/g,"")
  .replace('<body class="home-page">','<body class="inner-page '+page.slug+'-page">')
  .replace('href="/" aria-current="page"','href="/"')
  .replace('href="/'+page.slug+'/">','href="/'+page.slug+'/" aria-current="page">');
 const footer=home.slice(end+7).replace(/href="#([^"]+)"/g,(_,id)=>'href="/#'+id+'"');
 let content=extract(read("pages/"+page.slug+".html"));
 if(cloudflare&&page.slug==="podcast"){
  content=content.replace('action="/obrigada-indicacao" data-netlify="true" netlify-honeypot="bot-field"','action="/api/indicacoes"')
   .replace(/\s*<input type="hidden" name="form-name" value="indicacoes-podcast">/,"");
 }
 write(page.slug+"/index.html",prefix+'<main id="conteudo" class="subpage-main">\n'+content+'</main>'+footer);
}
for(const page of pages)subpage(page);

let privacy=read("privacidade.html");
if(cloudflare)privacy=privacy
 .replace("O formulário de indicações para o podcast funciona por meio do Netlify Forms. Suas respostas ficam armazenadas no painel administrativo da hospedagem e não são exibidas ao público.","O formulário de indicações para o podcast utiliza a hospedagem Cloudflare e um banco de dados restrito à administração do site. Suas respostas não são exibidas ao público. Indicações recebidas antes da migração poderão permanecer no painel restrito do Netlify Forms.")
 .replace("Netlify (hospedagem e formulário de indicações)","Cloudflare (hospedagem e armazenamento de novas indicações), Netlify (arquivo de indicações anteriores à migração)");
write("privacidade.html",extract(privacy).replace("<!-- styles:site -->",cssTag));
write("obrigada-indicacao.html",extract(read("obrigada-indicacao.html")));
write("site.js",cloudflare?read("site.js").replace("/.netlify/functions/substack-feed","/api/substack-feed"):read("site.js"));
write("robots.txt",isPreview?read("robots.txt").replace(/^Sitemap:.*\n/m,""):read("robots.txt"));
write("sitemap.xml",read("sitemap.xml"));
write("_headers","/assets/generated/*\n  Cache-Control: public, max-age=31536000, immutable\n/assets/*.webp\n  Cache-Control: public, max-age=86400\n/obrigada-indicacao\n  X-Robots-Tag: noindex\n/obrigada-indicacao.html\n  X-Robots-Tag: noindex\n"+(isPreview?"/*\n  X-Robots-Tag: noindex\n":""));
if(cloudflare){
 write("_routes.json",JSON.stringify({version:1,include:["/api/indicacoes","/api/substack-feed"],exclude:[]}));
 fs.appendFileSync(path.join(dest,"_headers"),"/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n  X-Frame-Options: DENY\n");
 write("404.html",'<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Página não encontrada | Psicologia em Cena</title>'+cssTag+'<body><main class="section"><h1 class="section-heading">Página não encontrada</h1><p>Este endereço não está disponível.</p><a class="button primary" href="/">Voltar ao início</a></main></body></html>');
}
console.log("Static site prepared:",(home.length+css.length).toLocaleString("en-US"),"HTML + CSS characters, with separately cacheable media.");
