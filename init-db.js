const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
    connectionString: process.env.DATABASE_URL
});

async function initDatabase() {
    try {
        console.log('Conectando ao banco de dados...');
        
        // Criar tabela de usuários
        await pool.query(`
            CREATE TABLE IF NOT EXISTS users (
                id BIGSERIAL PRIMARY KEY,
                username VARCHAR(255) UNIQUE NOT NULL,
                password VARCHAR(255) NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);
        console.log('✓ Tabela users criada');

        // Criar tabela de links
        await pool.query(`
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
            )
        `);
        console.log('✓ Tabela links criada');

        // Inserir usuário admin padrão
        await pool.query(`
            INSERT INTO users (username, password) 
            VALUES ('admin', 'admin123') 
            ON CONFLICT (username) DO NOTHING
        `);
        console.log('✓ Usuário admin criado');

        // Inserir dados iniciais dos links
        await pool.query(`
            INSERT INTO links (nome, categoria, descricao, url, imagem, destaque) 
            VALUES ('madium', 'executor', 'asdasd', 'https://qoder.com/download', '/uploads/1783279802208.png', true)
            ON CONFLICT DO NOTHING
        `);
        console.log('✓ Dados iniciais inseridos');

        console.log('\n✅ Banco de dados inicializado com sucesso!');
        process.exit(0);
    } catch (error) {
        console.error('❌ Erro ao inicializar banco de dados:', error);
        process.exit(1);
    }
}

initDatabase();
