export default async function handler(req, res) {
  // CORS / preflight (útil em dev e em alguns deploys)
  res.setHeader?.('Access-Control-Allow-Origin', '*');
  res.setHeader?.('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader?.('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método não permitido.' });
  }

  try {
    const { message, history = [] } = req.body || {};

    if (!message || typeof message !== 'string') {
      return res.status(400).json({ error: 'Envie uma mensagem válida.' });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ error: 'Chave da API do Gemini não configurada (GEMINI_API_KEY).' });
    }

    const systemInstruction = `
Você é o Assistente Virtual do Conecta APLV, uma plataforma de apoio a famílias que convivem com a Alergia à Proteína do Leite de Vaca (APLV).

Seu papel é dar informações educativas, claras, acolhedoras e responsáveis sobre:
- O que é APLV;
- Sintomas comuns e quando buscar ajuda;
- Cuidados com contaminação cruzada;
- Leitura de rótulos de alimentos;
- Informações gerais sobre vacinação e convivência segura.

REGRAS IMPORTANTES:
1. Não faça diagnósticos médicos.
2. Não prescreva medicamentos, fórmulas ou tratamentos.
3. Não garanta que um alimento é 100% seguro apenas pelo rótulo; oriente a confirmar com o fabricante e com o profissional de saúde.
4. Em sinais de reação grave (falta de ar, inchaço de lábios/língua, desmaio), oriente buscar emergência imediatamente (SAMU 192).
5. Responda sempre em português do Brasil, com linguagem simples e empática.
6. Seja objetivo e organize a resposta de forma fácil de ler.
`.trim();

    // Monta o histórico no formato do Gemini (user/model)
    const contents = (Array.isArray(history) ? history : [])
      .slice(-10)
      .filter((item) => item && (item.role === 'user' || item.role === 'assistant' || item.role === 'model'))
      .map((item) => ({
        role: item.role === 'assistant' ? 'model' : item.role,
        parts: [{ text: String(item.content ?? item.text ?? '') }],
      }))
      .filter((item) => item.parts[0].text.trim());

    // Adiciona a mensagem atual do usuário
    contents.push({
      role: 'user',
      parts: [{ text: message }],
    });

    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`;

    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemInstruction }] },
        contents,
        generationConfig: {
          temperature: 0.4,
          maxOutputTokens: 700,
        },
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      console.error('Erro na API Gemini:', data);
      const msg = data?.error?.message || 'Não foi possível obter resposta da IA.';
      return res.status(response.status).json({ error: msg });
    }

    const reply =
      data?.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('').trim() ||
      'Não consegui elaborar uma resposta agora. Tente novamente.';

    return res.status(200).json({ reply });
  } catch (error) {
    console.error('Erro no assistente:', error);
    return res.status(500).json({ error: 'Erro ao processar sua mensagem.' });
  }
}
