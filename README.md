# Conecta APLV

Projeto Angular com chatbot (Assistente APLV) integrado 100% à API do Gemini.

## Deploy na Vercel (recomendado)

1. Suba este projeto na Vercel (importando o repositório ou enviando a pasta).
2. Nas configurações do projeto na Vercel, adicione a variável de ambiente:
   - **Name:** `GEMINI_API_KEY`
   - **Value:** sua chave do Gemini (Google AI Studio: https://aistudio.google.com/apikey)
3. Faça o deploy.

A Vercel vai:
- buildar o Angular (`npm run build`)
- publicar o front (SPA)
- usar a função serverless `api/chat.js` como endpoint `POST /api/chat`

> Não é necessário colocar a chave no código. Basta configurar `GEMINI_API_KEY` na plataforma da Vercel.

## Como rodar localmente

1. Instale as dependências:
   ```bash
   npm install
   ```
2. Crie um arquivo `.env` na raiz (pode copiar de `.env.example`) e configure:
   ```env
   GEMINI_API_KEY=SUA_CHAVE_AQUI
   ```
3. Inicie a API (Terminal 1):
   ```bash
   npm run start:api
   ```
4. Inicie o Angular (Terminal 2):
   ```bash
   npm start
   ```
5. Acesse `http://localhost:4200`.

## Como o chatbot funciona

- Frontend: `src/app/components/assistente-ia/assistente-ia.ts` (UI do chat).
- Backend local: `server.cjs` (apenas para desenvolvimento).
- API Gemini (serverless): `api/chat.js` recebe a mensagem, chama o Gemini (`gemini-2.5-flash`) e retorna a resposta.

## Observações

- Nunca compartilhe sua chave da API.
- O assistente fornece informações educativas e **não substitui** médicos/nutricionistas.
