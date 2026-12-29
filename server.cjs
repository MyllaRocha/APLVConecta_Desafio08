require('dotenv').config();

const express = require('express');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// CORS para o Angular em desenvolvimento
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});

// Rota do chatbot (Gemini)
app.post('/api/chat', async (req, res) => {
  try {
    const { default: handler } = await import('./api/chat.js');
    return await handler(req, res);
  } catch (error) {
    console.error('Erro no servidor:', error);
    return res.status(500).json({ error: 'Erro ao conectar com o assistente virtual.' });
  }
});

app.listen(PORT, () => {
  console.log(`Servidor da API rodando em http://localhost:${PORT}`);
  console.log(`Chat: POST http://localhost:${PORT}/api/chat`);
});
