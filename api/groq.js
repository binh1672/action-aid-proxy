// ============================================================
// ACTION AID – Vercel Edge Function Proxy (thay thế Cloudflare)
//
// HƯỚNG DẪN DEPLOY (không cần cài gì, làm trên web):
//
// 1. Vào https://vercel.com → Sign up (dùng GitHub hoặc Email)
// 2. Vào https://vercel.com/new → "Deploy without Git" hoặc tạo repo mới
//    Cách đơn giản nhất:
//    a. Vào https://github.com/new → tạo repo tên "action-aid-proxy"
//    b. Tạo file "api/groq.js" trong repo đó → paste code này vào
//    c. Quay lại Vercel → Import repo vừa tạo → Deploy
// 3. Vào Project Settings → Environment Variables
//    Name: GROQ_API_KEY  |  Value: gsk_...
// 4. Redeploy → copy URL dạng: https://action-aid-proxy.vercel.app/api/groq
// 5. Dán URL đó (kèm /api/groq) vào index.html
// ============================================================

export const config = { runtime: 'edge' };

export default async function handler(request) {
  const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  };

  if (request.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  if (request.method !== 'POST') {
    return new Response('Method not allowed', { status: 405, headers: corsHeaders });
  }

  try {
    const body = await request.json();

    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.GROQ_API_KEY}`,
      },
      body: JSON.stringify(body),
    });

    const text = await response.text();
    let data;
    try { data = JSON.parse(text); }
    catch (_) { data = { error: { message: `Non-JSON response (${response.status}): ${text.slice(0,300)}` } }; }

    return new Response(JSON.stringify(data), {
      status: response.status,
      headers: { 'Content-Type': 'application/json', ...corsHeaders },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: { message: err.message } }), {
      status: 500,
      headers: { 'Content-Type': 'application/json', ...corsHeaders },
    });
  }
}
