-- Indicações voluntárias de obras. Não armazena IP nem dados clínicos solicitados pelo site.
CREATE TABLE IF NOT EXISTS indicacoes (
 id TEXT PRIMARY KEY,
 nome TEXT CHECK (nome IS NULL OR length(nome) <= 100),
 indicacao TEXT NOT NULL CHECK (length(indicacao) BETWEEN 1 AND 1500),
 recebido_em TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS indicacoes_recebido_em ON indicacoes(recebido_em DESC);
