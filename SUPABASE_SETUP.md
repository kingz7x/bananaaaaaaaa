# Configuração do Supabase para Saiko Land

## Passo 1: Configurar o Banco de Dados

1. Acesse seu projeto Supabase: https://oaymjtibwvtduiuvxzaa.supabase.co
2. Vá em "SQL Editor" no painel lateral
3. Copie e execute o conteúdo do arquivo `supabase-schema.sql`
4. Isso criará as tabelas `users` e `links` com os dados iniciais

## Passo 2: Configurar o Storage para Uploads de Imagens

1. No painel Supabase, vá em "Storage"
2. Crie um novo bucket chamado `uploads`:
   - Clique em "Create a new bucket"
   - Nome: `uploads`
   - Marque "Public bucket"
   - Clique em "Create bucket"
3. Configure as políticas de acesso do bucket:
   - Vá em "Policies" no bucket `uploads`
   - Adicione uma nova política para INSERT:
     - Nome: "Permitir uploads públicos"
     - Usando: "Custom"
     - Operation: INSERT
     - Target: ALL
     - Definition: `bucket_id = 'uploads'`
   - Adicione uma política para SELECT:
     - Nome: "Permitir leitura pública"
     - Usando: "Custom"
     - Operation: SELECT
     - Target: ALL
     - Definition: `bucket_id = 'uploads'`

## Passo 3: Obter as Credenciais

1. No painel Supabase, vá em "Settings" → "API"
2. Copie:
   - `Project URL` (já temos: https://oaymjtibwvtduiuvxzaa.supabase.co)
   - `anon public key` (chave anônima pública)

## Passo 4: Configurar Variáveis de Ambiente

### Para Desenvolvimento Local:

1. Crie um arquivo `.env` na raiz do projeto:
   ```bash
   SUPABASE_URL=https://oaymjtibwvtduiuvxzaa.supabase.co
   SUPABASE_ANON_KEY=sua_chave_anon_aqui
   SESSION_SECRET=uma_chave_secreta_aleatoria
   ```

2. Instale o pacote dotenv:
   ```bash
   npm install dotenv
   ```

3. Adicione no topo do `server.js`:
   ```javascript
   require('dotenv').config();
   ```

### Para Vercel:

1. No dashboard da Vercel, vá em "Settings" → "Environment Variables"
2. Adicione as seguintes variáveis:
   - `SUPABASE_URL`: https://oaymjtibwvtduiuvxzaa.supabase.co
   - `SUPABASE_ANON_KEY`: sua chave anônica
   - `SESSION_SECRET`: uma chave secreta aleatória

## Passo 5: Testar Localmente

1. Configure o arquivo `.env` com suas credenciais
2. Execute o servidor:
   ```bash
   npm start
   ```
3. Acesse http://localhost:3000
4. Teste o login com:
   - Usuário: `admin`
   - Senha: `admin123`

## Passo 6: Deploy na Vercel

1. Faça commit das mudanças
2. Push para o GitHub
3. Conecte o repositório na Vercel
4. Configure as variáveis de ambiente
5. Deploy!

## Troubleshooting

### Erro de permissão no Storage:
- Verifique se o bucket `uploads` está público
- Verifique as políticas de acesso no Storage

### Erro de conexão com Supabase:
- Verifique se a URL e a chave anônica estão corretas
- Verifique se as tabelas foram criadas corretamente

### Upload de imagens não funciona:
- Verifique se o bucket `uploads` existe
- Verifique as permissões do bucket
- Verifique o console para erros específicos
