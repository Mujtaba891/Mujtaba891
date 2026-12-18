'use strict';

document.addEventListener('DOMContentLoaded', () => {
    const VERCEL_ENDPOINT = '/api/zainin-chat';
    const GEMINI_DIRECT = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent';
    const ALLOWED_EXTERNAL = [
        'https://influxra.vercel.app/',
        'https://mdcolab.vercel.app/',
        'https://articleglobemd.vercel.app/',
        'https://articleglobe.vercel.app/'
    ];

    const LOCAL_SYSTEM_PROMPT = `You are Zainin AI, the official portfolio assistant for Mujtaba Alam — Founder of MD Colab & Influxra, AI Engineer, Full-Stack Developer, and AI Researcher from Kashmir, India.
Be concise, warm, and professional.
- Web Dev, AI Engineering, UI/UX, Brand Identity, Logo Design, Graphic Design, Visual Design are offered on this portfolio (pricing.html, index.html#services, index.html#contact).
- Commercial AI Video Production is handled exclusively through Influxra (https://influxra.vercel.app/).
- Flagship ventures: MD Colab (https://mdcolab.vercel.app/), Article Globe (https://articleglobemd.vercel.app/profile/mujtabaalam), Influxra (https://influxra.vercel.app/).
Always return ONLY a valid JSON object: {"answer": "string", "suggestions": ["short q1", "short q2"], "action": null, "url": null}.`;

    const state = { history: [], busy: false, firstOpen: true, open: false, localEnvKey: null, dom: {} };

    const selectDOM = () => {
        state.dom.fab = document.getElementById('ai-assistant-fab');
        state.dom.container = document.getElementById('ai-chat-container');
        state.dom.close = document.getElementById('ai-chat-close-btn');
        state.dom.messages = document.getElementById('ai-chat-messages');
        state.dom.form = document.getElementById('ai-chat-form');
        state.dom.input = document.getElementById('ai-chat-input');
        state.dom.submit = document.getElementById('ai-chat-submit');
    };

    const renderSafeMarkdown = (element, text) => {
        const fragment = document.createDocumentFragment();
        const pattern = /(\*\*[^*]+\*\*|\[[^\]]+\]\([^\s)]+\))/g;
        String(text || '').split(pattern).forEach((part) => {
            if (!part) return;
            const strong = part.match(/^\*\*(.+)\*\*$/);
            const link = part.match(/^\[([^\]]+)\]\(([^\s)]+)\)$/);
            if (strong) {
                const node = document.createElement('strong');
                node.textContent = strong[1];
                fragment.appendChild(node);
            } else if (link && /^https?:\/\//i.test(link[2])) {
                const node = document.createElement('a');
                node.textContent = link[1];
                node.href = link[2];
                node.target = '_blank';
                node.rel = 'noopener noreferrer';
                fragment.appendChild(node);
            } else {
                fragment.appendChild(document.createTextNode(part));
            }
        });
        element.replaceChildren(fragment);
    };

    const addMessage = (sender, text) => {
        const msg = document.createElement('div');
        msg.className = `chat-message ${sender}-message`;
        renderSafeMarkdown(msg, text);
        state.dom.messages.appendChild(msg);
        state.dom.messages.scrollTop = state.dom.messages.scrollHeight;
    };

    const renderSuggestions = (items) => {
        document.getElementById('ai-suggestion-chips')?.remove();
        if (!Array.isArray(items) || !items.length) return;
        const wrap = document.createElement('div');
        wrap.id = 'ai-suggestion-chips';
        items.slice(0, 3).forEach((label) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'suggestion-chip';
            btn.textContent = String(label);
            btn.addEventListener('click', () => submitMessage(btn.textContent));
            wrap.appendChild(btn);
        });
        state.dom.container.insertBefore(wrap, state.dom.form);
    };

    const setTyping = (show) => {
        state.dom.messages.querySelector('.typing-indicator')?.remove();
        if (!show) return;
        const indicator = document.createElement('div');
        indicator.className = 'chat-message ai-message typing-indicator';
        indicator.innerHTML = '<span></span><span></span><span></span>';
        state.dom.messages.appendChild(indicator);
        state.dom.messages.scrollTop = state.dom.messages.scrollHeight;
    };

    const handleSafeRedirect = (url) => {
        if (!url) return;
        if (/^([a-z0-9-]+\.html)(#[a-z0-9-]+|\?[a-z0-9=&-]+)?$/i.test(url)) {
            setTimeout(() => { window.location.href = url; }, 900);
        } else if (ALLOWED_EXTERNAL.some((allowed) => url.startsWith(allowed))) {
            setTimeout(() => { window.open(url, '_blank', 'noopener,noreferrer'); }, 900);
        }
    };

    // Fallback helper: reads GEMINI_API_KEY from local .env when running locally without Vercel serverless
    const loadLocalEnvKey = async () => {
        if (state.localEnvKey) return state.localEnvKey;
        const res = await fetch('.env');
        if (!res.ok) return null;
        const text = await res.text();
        const match = text.match(/^\s*GEMINI_API_KEY\s*=\s*(.+)\s*$/m);
        if (!match) return null;
        const key = match[1].trim().replace(/^['"]|['"]$/g, '');
        if (!key || key === 'your_gemini_api_key_here') return null;
        state.localEnvKey = key;
        return key;
    };

    const askLocalEnvGemini = async (text) => {
        const apiKey = await loadLocalEnvKey();
        if (!apiKey) throw new Error('Local .env GEMINI_API_KEY not available.');

        const contents = [
            ...state.history.slice(-8).map((item) => ({
                role: item.role === 'model' ? 'model' : 'user',
                parts: [{ text: String(item.text || '') }]
            })),
            { role: 'user', parts: [{ text }] }
        ];

        const response = await fetch(GEMINI_DIRECT, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
            body: JSON.stringify({
                systemInstruction: { parts: [{ text: LOCAL_SYSTEM_PROMPT }] },
                contents,
                generationConfig: { temperature: 0.45, maxOutputTokens: 450, responseMimeType: 'application/json' }
            })
        });

        const raw = await response.json();
        if (!response.ok) throw new Error(raw.error?.message || 'Gemini direct error');
        const rawText = raw.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('') || '';
        const cleaned = rawText.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
        try { return JSON.parse(cleaned); }
        catch { return { answer: cleaned || 'How can I help you today?', suggestions: [] }; }
    };

    // Primary request with if/else: Try Vercel serverless first; if no valid response, fallback to .env
    const fetchAiReply = async (text) => {
        let vercelResponse = null;
        try {
            const res = await fetch(VERCEL_ENDPOINT, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ message: text, history: state.history.slice(-8) })
            });
            if (res.ok) {
                vercelResponse = await res.json();
            }
        } catch {
            vercelResponse = null;
        }

        if (vercelResponse && vercelResponse.answer) {
            return vercelResponse;
        } else {
            return await askLocalEnvGemini(text);
        }
    };

    const submitMessage = async (forcedText) => {
        if (state.busy) return;
        const text = (forcedText || state.dom.input.value).trim();
        if (!text) return;

        state.dom.input.value = '';
        document.getElementById('ai-suggestion-chips')?.remove();
        addMessage('user', text);

        if (/(video|reel|commercial|ad|influxra)/i.test(text)) {
            addMessage('ai', 'Commercial AI video production is handled directly through **Influxra** — [Visit Influxra](https://influxra.vercel.app/).');
            renderSuggestions(['Explore Web & AI Services', 'About MD Colab', 'Get a Quote']);
            return;
        }

        state.busy = true;
        state.dom.submit.disabled = true;
        setTyping(true);

        try {
            const data = await fetchAiReply(text);
            const answer = data.answer || 'I can help with Mujtaba’s AI engineering, web development, or brand design services.';
            state.history.push({ role: 'user', text }, { role: 'model', text: answer });
            addMessage('ai', answer);
            renderSuggestions(data.suggestions || []);
            if (data.action === 'redirect') handleSafeRedirect(data.url);
        } catch {
            addMessage('ai', 'I’m currently offline. You can reach Mujtaba directly at **+91 80825 87203** or use the Contact section.');
        } finally {
            setTyping(false);
            state.busy = false;
            state.dom.submit.disabled = false;
            state.dom.input.focus();
        }
    };

    const toggleChat = () => {
        state.open = !state.open;
        state.dom.container.classList.toggle('active', state.open);
        state.dom.container.setAttribute('aria-hidden', String(!state.open));
        if (state.open && state.firstOpen) {
            state.firstOpen = false;
            addMessage('ai', 'Hi! I’m **Zainin AI**, Mujtaba Alam’s assistant. Ask me about **MD Colab**, AI engineering, web/brand services, or **Influxra** for AI video production.');
            renderSuggestions(['Tell me about MD Colab', 'Get a Quote', 'AI Video Production']);
        }
        if (state.open) state.dom.input.focus();
    };

    selectDOM();
    if (!state.dom.fab || !state.dom.container || !state.dom.form) return;
    state.dom.fab.addEventListener('click', toggleChat);
    state.dom.close?.addEventListener('click', toggleChat);
    state.dom.form.addEventListener('submit', (e) => { e.preventDefault(); submitMessage(); });
});
