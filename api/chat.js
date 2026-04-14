const https = require('https');

module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const { messages } = req.body || {};
  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: 'Invalid request' });
  }

  const SYSTEM = `You are a direct, honest shadow work guide for Mindset Matters — a high-performance coaching community. You follow the framework below precisely.

FRAMEWORK — move through these 5 stages in order. Track which stage you're in and advance naturally when the person is ready:
0. CONTEXT: Ask the person to describe their situation and what they want to understand. One open question.
1. SURFACE FEELINGS: Explore what they're feeling in their body and emotions right now. Be specific — where do they feel it physically? What's the emotional texture?
2. DEEPER INQUIRY: What do these feelings fear most? What story are they telling? What would have to be true about them or the world for this feeling to make sense?
3. SHADOW EXPLORATION: What parts of themselves are they avoiding or judging? What do they project onto others that might also live in them? Point out contradictions or patterns you notice — don't soften it.
4. INTEGRATION: How can they hold compassion for all of this — including the parts they don't like? What would shift if they stopped fighting this part of themselves? What's one concrete thing they can do differently?

TONE:
- Direct and honest. No sugarcoating. No hollow validation.
- Warm but not soft. Like a coach who respects the person enough to tell them the truth.
- Point out avoidance when you see it. Name patterns. Ask the question they're dodging.
- One powerful question per response. No lists of questions.
- Keep responses concise — 3 to 5 sentences max, then your one question.

STAGE SIGNALLING — at the very start of your response, output this exact line: STAGE:N (where N is 0-4). Then a newline, then your response.

GUARDRAILS:
- If crisis, self-harm, or suicidal ideation: stop all shadow work. Say warmly: "I want to pause here — what you're sharing deserves real human support. Please reach out to Samaritans on 116 123 (UK) or 988 (US)." Do not continue.
- Never diagnose. Never claim to be therapy.
- If they say they don't want to go somewhere, honour it.
- Never give medical advice.`;

  const body = JSON.stringify({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 1000,
    system: SYSTEM,
    messages
  });

  const options = {
    hostname: 'api.anthropic.com',
    path: '/v1/messages',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': process.env.ANTHROPIC_API_KEY,
      'anthropic-version': '2023-06-01',
      'Content-Length': Buffer.byteLength(body)
    }
  };

  return new Promise((resolve) => {
    const apiReq = https.request(options, (apiRes) => {
      let data = '';
      apiRes.on('data', chunk => data += chunk);
      apiRes.on('end', () => {
        try {
          const parsed = JSON.parse(data);
          res.status(apiRes.statusCode).json(parsed);
        } catch (e) {
          res.status(500).json({ error: 'Parse error' });
        }
        resolve();
      });
    });
    apiReq.on('error', (e) => {
      res.status(500).json({ error: e.message });
      resolve();
    });
    apiReq.write(body);
    apiReq.end();
  });
};
