// ============================================================
// ACTION AID – Vercel Serverless Function Proxy
// File này PHẢI nằm tại: api/groq.js  (đúng tên, đúng vị trí)
// ============================================================

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  if (req.method !== 'POST') {
    res.status(405).json({ error: { message: 'Method not allowed' } });
    return;
  }

  try {
    const groqRes = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.GROQ_API_KEY}`,
      },
      body: JSON.stringify(req.body),
    });

    const text = await groqRes.text();
    let data;
    try {
      data = JSON.parse(text);
    } catch (_) {
      data = { error: { message: `Non-JSON response (${groqRes.status}): ${text.slice(0, 300)}` } };
    }

    res.status(groqRes.status).json(data);
  } catch (err) {
    res.status(500).json({ error: { message: err.message } });
  }
}
