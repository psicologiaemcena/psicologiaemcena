# Hospedagem do Psicologia em Cena
O build original continua compatível com Netlify. Para Cloudflare Pages, conecte o repositório GitHub à branch main, sem framework, com o comando `SITE_HOST=cloudflare node prepare-static.mjs` e diretório de saída `dist`.
1. Crie um banco Cloudflare D1 exclusivo para o podcast e execute o SQL em `cloudflare/schema.sql` no console privado do banco.
2. Em Settings → Bindings, associe o D1 com a variável `PODCAST_DB` ao ambiente Production e faça novo deploy. Não use credenciais no repositório. A rota de indicações só aceita POST e não oferece leitura pública.
3. Confira a home, /podcast/, /escritos/, /privacidade e /api/substack-feed. Teste uma indicação fictícia identificada como TESTE, confira no console D1 e remova somente o teste.
4. O histórico anterior permanece no Netlify Forms (painel privado). Consulte-o antes de desativar qualquer serviço antigo.
5. Só após testes, associe o domínio psicologiaemcena.com.br. Para o domínio raiz, confira a zona Cloudflare e preserve registros de e-mail e demais DNS antes de alterar os nameservers no Registro.br.
##Consultar indicações
No painel privado Cloudflare D1, abra o banco, use a tabela indicacoes ou execute:
```sql
SELECT recebido_em, nome, indicacao FROM indicacoes ORDER BY recebido_em DESC;
```
Não exponha dados pessoais em repositórios, logs ou endpoints públicos.
