-- Criar tabela de usuários
CREATE TABLE IF NOT EXISTS users (
    id BIGSERIAL PRIMARY KEY,
    username VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Criar tabela de links
CREATE TABLE IF NOT EXISTS links (
    id BIGSERIAL PRIMARY KEY,
    nome VARCHAR(255) NOT NULL,
    categoria VARCHAR(255) NOT NULL,
    descricao TEXT NOT NULL,
    url TEXT NOT NULL,
    imagem TEXT,
    destaque BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Inserir usuário admin padrão (senha: admin123)
INSERT INTO users (username, password) 
VALUES ('admin', 'admin123') 
ON CONFLICT (username) DO NOTHING;

-- Inserir dados iniciais dos links (migrando do JSON)
INSERT INTO links (nome, categoria, descricao, url, imagem, destaque) 
VALUES 
    ('madium', 'executor', 'asdasd', 'https://qoder.com/download', '/uploads/1783279802208.png', true)
ON CONFLICT DO NOTHING;
