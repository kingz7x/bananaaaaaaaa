const express = require('express');
const session = require('express-session');
const path = require('path');
const fs = require('fs');
const multer = require('multer');
const { Pool } = require('pg');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// PostgreSQL configuration
const pool = new Pool({
    connectionString: process.env.DATABASE_URL || 'postgresql://postgres:L1u9i6s868!@db.oaymjtibwvtduiuvxzaa.supabase.co:5432/postgres'
});

// Configurações
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// Session configuration for Vercel
app.use(session({
    secret: process.env.SESSION_SECRET || 'skylands-secret-key',
    resave: false,
    saveUninitialized: true,
    cookie: { 
        secure: process.env.NODE_ENV === 'production',
        maxAge: 24 * 60 * 60 * 1000 // 24 hours
    }
}));

// Configuração do Multer para upload de imagens (local storage)
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const uploadDir = path.join(__dirname, 'public', 'uploads');
        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });
        }
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname));
    }
});
const upload = multer({ storage: storage });

// Rotas de Visualização
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'index.html'));
});

app.get('/admin', (req, res) => {
    if (req.session.loggedIn) {
        res.sendFile(path.join(__dirname, 'views', 'admin.html'));
    } else {
        res.sendFile(path.join(__dirname, 'views', 'admin-login.html'));
    }
});

// Rotas da API
// Login
app.post('/api/login', async (req, res) => {
    try {
        const { username, password } = req.body;
        
        const result = await pool.query(
            'SELECT * FROM users WHERE username = $1 AND password = $2',
            [username, password]
        );
        
        if (result.rows.length === 0) {
            return res.status(401).json({ success: false, message: 'Usuário ou senha incorretos' });
        }
        
        req.session.loggedIn = true;
        res.json({ success: true });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ success: false, message: 'Erro no servidor' });
    }
});

app.get('/api/logout', (req, res) => {
    req.session.destroy();
    res.redirect('/admin');
});

// CRUD de Links
app.get('/api/links', async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT * FROM links ORDER BY destaque DESC, created_at DESC'
        );
        
        res.json(result.rows);
    } catch (error) {
        console.error('Error fetching links:', error);
        res.status(500).json({ error: 'Erro ao buscar links' });
    }
});

app.post('/api/links', async (req, res) => {
    if (!req.session.loggedIn) return res.status(403).json({ error: 'Não autorizado' });
    
    try {
        const { nome, categoria, descricao, url, imagem, destaque } = req.body;
        
        const result = await pool.query(
            'INSERT INTO links (nome, categoria, descricao, url, imagem, destaque) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
            [nome, categoria, descricao, url, imagem, destaque === 'true' || destaque === true]
        );
        
        res.json(result.rows[0]);
    } catch (error) {
        console.error('Error creating link:', error);
        res.status(500).json({ error: 'Erro ao criar link' });
    }
});

// Rota especial para upload de imagem + criação/edição de link
app.post('/api/upload', upload.single('imagem'), async (req, res) => {
    if (!req.session.loggedIn) return res.status(403).json({ error: 'Não autorizado' });
    
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'Erro no upload' });
        }
        
        const filePath = '/uploads/' + req.file.filename;
        res.json({ filePath });
    } catch (error) {
        console.error('Error uploading:', error);
        res.status(500).json({ error: 'Erro no upload' });
    }
});

app.put('/api/links/:id', async (req, res) => {
    if (!req.session.loggedIn) return res.status(403).json({ error: 'Não autorizado' });
    
    try {
        const id = parseInt(req.params.id);
        const { nome, categoria, descricao, url, imagem, destaque } = req.body;
        
        const result = await pool.query(
            'UPDATE links SET nome = $1, categoria = $2, descricao = $3, url = $4, imagem = $5, destaque = $6, updated_at = CURRENT_TIMESTAMP WHERE id = $7 RETURNING *',
            [nome, categoria, descricao, url, imagem, destaque === 'true' || destaque === true, id]
        );
        
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Link não encontrado' });
        }
        
        res.json(result.rows[0]);
    } catch (error) {
        console.error('Error updating link:', error);
        res.status(500).json({ error: 'Erro ao atualizar link' });
    }
});

app.delete('/api/links/:id', async (req, res) => {
    if (!req.session.loggedIn) return res.status(403).json({ error: 'Não autorizado' });
    
    try {
        const id = parseInt(req.params.id);
        
        const result = await pool.query(
            'DELETE FROM links WHERE id = $1 RETURNING *',
            [id]
        );
        
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Link não encontrado' });
        }
        
        res.json({ success: true });
    } catch (error) {
        console.error('Error deleting link:', error);
        res.status(500).json({ error: 'Erro ao deletar link' });
    }
});

// Export for Vercel
if (process.env.NODE_ENV !== 'production') {
    app.listen(PORT, () => {
        console.log(`Servidor rodando em http://localhost:${PORT}`);
    });
}

module.exports = app;
