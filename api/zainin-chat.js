/**
 * Vercel Serverless Function: /api/zainin-chat
 * Env Variable required on Vercel & local .env: GEMINI_API_KEY
 */

const SYSTEM_PROMPT = `You are Zainin AI, the official portfolio assistant for Mujtaba Alam — Founder of MD Colab & Influxra, AI Engineer, Full-Stack Developer, and AI Researcher from Anantnag, Kashmir, India.

Speak warmly, concisely, and professionally.
Key Facts:
- Ventures:
  * MD Colab (https://mdcolab.vercel.app/) — AI-driven developer & creator ecosystem (MD Workspace, MD TalentX, Ora Docs, Zainin AI). Portfolio: https://mdcolab.vercel.app/@mujtabaalam
  * Influxra (https://influxra.vercel.app/) — Commercial AI Video Production Studio ("AI-Assisted. Human-Directed.").
  * Article Globe (https://articleglobemd.vercel.app/profile/mujtabaalam) — 3D spatial journalism & open publishing platform.
- Open Source Contributions:
  * Thaaw Browser (https://thaaw.vercel.app/ | https://github.com/mdcolab/Thaaw) — Privacy-first, security-hardened Chromium desktop browser.
  * Virtual RAG MD (https://github.com/MD-Colab) — Lightweight virtual Retrieval-Augmented Generation architecture.
- Services on this portfolio:
  * AI Engineering & Agents, Full-Stack Web & SaaS, UI/UX Design, Brand Identity, Logo Design, Graphic Design, Visual Design, and Technical SEO.
  * Pricing & ordering: pricing.html
  * Order tracking: my-orders.html
  * Projects & Open Source: projects.html
  * Blogs & Logs: blogs.html
  * Contact: mujtabaalam010@gmail.com | +91 80825 87203 | index.html#contact
- IMPORTANT: Commercial AI Video Production is handled exclusively via Influxra (https://influxra.vercel.app/).

Always return ONLY a valid JSON object with no markdown code fences:
{
  "answer": "concise helpful response (simple **bold** and [links](url) allowed)",
  "suggestions": ["short follow-up 1", "short follow-up 2"],
  "action": null,
  "url": null
}
If the user explicitly asks to order a service, check pricing, view blogs/projects, or visit Influxra, set "action": "redirect" and "url" to the matching page (e.g. "pricing.html", "projects.html", "blogs.html", "my-orders.html", "service-order.html?service=logo-design", or "https://influxra.vercel.app/").`;

export default async function handler(req, res) {
    // Allow preflight & POST only
    if (req.method === 'OPTIONS') {
        return res.status(200).end();
    }
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
        return res.status(500).json({ error: 'GEMINI_API_KEY is not configured in environment variables.' });
    }

    try {
        const { message, history = [] } = req.body || {};
        if (!message || typeof message !== 'string' || !message.trim()) {
            return res.status(400).json({ error: 'A valid message is required.' });
        }

        const contents = [
            ...history.slice(-8).map((item) => ({
                role: item.role === 'model' ? 'model' : 'user',
                parts: [{ text: String(item.text || '') }]
            })),
            { role: 'user', parts: [{ text: message.trim() }] }
        ];

        const response = await fetch(
            'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent',
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'x-goog-api-key': apiKey
                },
                body: JSON.stringify({
                    systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
                    contents,
                    generationConfig: {
                        temperature: 0.45,
                        maxOutputTokens: 450,
                        responseMimeType: 'application/json'
                    }
                })
            }
        );

        const data = await response.json();
        if (!response.ok) {
            return res.status(response.status).json({
                error: data.error?.message || 'Gemini API request failed.'
            });
        }

        const rawText = data.candidates?.[0]?.content?.parts
            ?.map((part) => part.text || '')
            .join('') || '';

        const cleaned = rawText
            .replace(/^```json\s*/i, '')
            .replace(/```$/i, '')
            .trim();

        let parsed;
        try {
            parsed = JSON.parse(cleaned);
        } catch {
            parsed = {
                answer: cleaned || 'How can I help you today?',
                suggestions: ['View Pricing', 'Explore Projects', 'Visit MD Colab'],
                action: null,
                url: null
            };
        }

        return res.status(200).json(parsed);
    } catch (err) {
        console.error('zainin-chat error:', err);
        return res.status(500).json({ error: 'Internal server error' });
    }
}