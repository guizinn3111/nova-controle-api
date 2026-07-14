CREATE TABLE IF NOT EXISTS documentos (
  id SERIAL PRIMARY KEY,
  tipo VARCHAR(120) NOT NULL,
  obs TEXT,
  foto_arquivo VARCHAR(255) NOT NULL,
  sistema BOOLEAN NOT NULL DEFAULT false,
  caixa BOOLEAN NOT NULL DEFAULT false,
  criado_em TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_documentos_criado_em ON documentos (criado_em DESC);