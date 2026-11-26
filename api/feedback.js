// SEEDO 프로토타입의 AI 피드백 서버 함수 (Vercel)
// 브라우저 대신 Claude API를 부른다. API 키는 Vercel 환경 변수 ANTHROPIC_API_KEY에만 둔다.
// 선택 환경 변수: SEEDO_MODEL (기본 claude-haiku-5-5)

const MAX_PROMPT = 4000; // 글자 수. 프로토타입의 가장 긴 요청보다 넉넉함
const PER_MIN = 12; // 방문자(IP) 한 명이 1분에 부를 수 있는 횟수
const hits = new Map();

function limited(ip) {
  const now = Date.now();
  const list = (hits.get(ip) || []).filter((t) => now - t < 60000);
  list.push(now);
  hits.set(ip, list);
  if (hits.size > 5000) hits.clear();
  return list.length > PER_MIN;
}

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });

  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return res.status(503).json({ error: 'not_configured' });

  // 이 사이트의 화면에서 온 요청만 받는다
  const origin = req.headers.origin || '';
  const host = req.headers.host || '';
  let sameSite = false;
  try { sameSite = new URL(origin).host === host; } catch (e) {}
  if (!sameSite) return res.status(403).json({ error: 'forbidden' });

  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'unknown';
  if (limited(ip)) return res.status(429).json({ error: 'too_many' });

  const prompt = req.body && typeof req.body.prompt === 'string' ? req.body.prompt : '';
  if (!prompt || prompt.length > MAX_PROMPT) return res.status(400).json({ error: 'bad_prompt' });

  try {
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-api-key': key,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: process.env.SEEDO_MODEL || 'claude-haiku-5-5',
        max_tokens: 600,
        messages: [{ role: 'user', content: prompt }],
      }),
    });
    if (!r.ok) {
      console.error('anthropic', r.status, (await r.text()).slice(0, 300));
      return res.status(502).json({ error: 'upstream' });
    }
    const data = await r.json();
    const text = (data.content || []).filter((b) => b.type === 'text').map((b) => b.text).join('');
    return res.status(200).json({ text });
  } catch (e) {
    console.error('feedback', e && e.message);
    return res.status(502).json({ error: 'upstream' });
  }
};
