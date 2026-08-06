'use strict';

document.addEventListener('DOMContentLoaded', () => {
    const CONFIG = {
        firebase: {
            apiKey: 'AIzaSyCrimPYJOBcmx-ynWJ9g2GqjrT9ANsTrpg',
            authDomain: 'mujtaba-alam.firebaseapp.com',
            projectId: 'mujtaba-alam',
            storageBucket: 'mujtaba-alam.appspot.com',
            messagingSenderId: '221609343134',
            appId: '1:221609343134:web:d64123479f43e6bc66638f'
        },
        model: 'gemini-2.5-flash',
        endpoint: 'https://generativelanguage.googleapis.com/v1beta/models'
    };

    const state = { db: null, apiKey: '', history: [], busy: false, firstOpen: true, open: false, dom: {} };

    const systemInstruction = `You are Mujtaba Alam, speaking directly with visitors to your portfolio. Speak naturally in the first person ("I", "my", and "me") as Mujtaba. Be welcoming, helpful, professional, and encourage visitors to hire me for the services that best fit their needs.

Services: Web Development, UI/UX Design, Graphic Design, AI Video Production, Brand Identity, Logo Design, Visual Design, SEO & Performance, E-commerce Solutions, and Maintenance & Support.
Tools and expertise: Canva, Figma, Veo, Omni, Gemini, and HeyGen, as well as HTML, CSS, JavaScript, Supabase, and Firebase.

Ordering: Website projects use the website project flow. Graphic Design, AI Video Production, Brand Identity, Logo Design, and Visual Design use service-order.html with the appropriate service query, for example service-order.html?service=logo-design. If a visitor wants to order one of those services, return an action redirect using its matching URL.

Always return a single JSON object with: answer (a concise helpful string), suggestions (an array of 2 or 3 short follow-up questions), and optionally action "redirect" with url. Use simple markdown only for bold text and links. Do not include code fences or any text outside the JSON object.`;

    function selectDOM() {
        state.dom.fab = document.getElementById('ai-assistant-fab');
        state.dom.container = document.getElementById('ai-chat-container');
        state.dom.close = document.getElementById('ai-chat-close-btn');
        state.dom.messages = document.getElementById('ai-chat-messages');
        state.dom.form = document.getElementById('ai-chat-form');
        state.dom.input = document.getElementById('ai-chat-input');
        state.dom.submit = document.getElementById('ai-chat-submit');
    }

    function initialiseFirebase() {
        if (!firebase.apps.length) firebase.initializeApp(CONFIG.firebase);
        state.db = firebase.firestore();
    }

    async function loadGeminiKey() {
        const snapshot = await state.db.collection('settings').doc('api_keys').get();
        const key = snapshot.exists ? snapshot.data().geminiApiKey : '';
        if (!key || typeof key !== 'string') throw new Error('Gemini API key is unavailable.');
        state.apiKey = key.trim();
    }

    function addMessage(sender, text) {
        const message = document.createElement('div');
        message.className = `chat-message ${sender}-message`;
        renderSafeMarkdown(message, text);
        state.dom.messages.appendChild(message);
        state.dom.messages.scrollTop = state.dom.messages.scrollHeight;
    }

    function renderSafeMarkdown(element, text) {
        const fragment = document.createDocumentFragment();
        const expression = /(\*\*[^*]+\*\*|\[[^\]]+\]\([^\s)]+\))/g;
        let cursor = 0;
        String(text || '').split(expression).forEach(part => {
            if (!part) return;
            const strong = part.match(/^\*\*(.+)\*\*$/);
            const link = part.match(/^\[([^\]]+)\]\(([^\s)]+)\)$/);
            if (strong) {
                const node = document.createElement('strong'); node.textContent = strong[1]; fragment.appendChild(node);
            } else if (link && /^https?:\/\//i.test(link[2])) {
                const node = document.createElement('a'); node.textContent = link[1]; node.href = link[2]; node.target = '_blank'; node.rel = 'noopener noreferrer'; fragment.appendChild(node);
            } else {
                fragment.appendChild(document.createTextNode(part));
            }
            cursor += part.length;
        });
        element.replaceChildren(fragment);
    }

    function renderSuggestions(items) {
        document.getElementById('ai-suggestion-chips')?.remove();
        if (!Array.isArray(items) || !items.length) return;
        const container = document.createElement('div');
        container.id = 'ai-suggestion-chips';
        items.slice(0, 3).forEach(label => {
            const button = document.createElement('button');
            button.type = 'button'; button.className = 'suggestion-chip'; button.textContent = String(label);
            button.addEventListener('click', () => submitMessage(button.textContent));
            container.appendChild(button);
        });
        state.dom.container.insertBefore(container, state.dom.form);
    }

    function setTyping(show) {
        state.dom.messages.querySelector('.typing-indicator')?.remove();
        if (!show) return;
        const indicator = document.createElement('div');
        indicator.className = 'chat-message ai-message typing-indicator';
        indicator.innerHTML = '<span></span><span></span><span></span>';
        state.dom.messages.appendChild(indicator);
        state.dom.messages.scrollTop = state.dom.messages.scrollHeight;
    }

    function parseResponse(rawText) {
        const cleaned = String(rawText || '').replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
        try {
            const data = JSON.parse(cleaned);
            return { answer: String(data.answer || ''), suggestions: Array.isArray(data.suggestions) ? data.suggestions : [], action: data.action, url: data.url };
        } catch {
            return { answer: cleaned || 'I could not prepare a response. Please try again.', suggestions: [] };
        }
    }

    async function askGemini(userText) {
        const contents = [...state.history, { role: 'user', parts: [{ text: userText }] }];
        const response = await fetch(`${CONFIG.endpoint}/${CONFIG.model}:generateContent`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'x-goog-api-key': state.apiKey },
            body: JSON.stringify({
                systemInstruction: { parts: [{ text: systemInstruction }] },
                contents,
                generationConfig: { temperature: 0.45, maxOutputTokens: 450, responseMimeType: 'application/json' }
            })
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error?.message || 'Gemini request failed.');
        const text = data.candidates?.[0]?.content?.parts?.map(part => part.text || '').join('') || '';
        if (!text) throw new Error('Gemini returned no text response.');
        state.history = [...contents, { role: 'model', parts: [{ text }] }].slice(-12);
        return parseResponse(text);
    }

    async function submitMessage(forcedText) {
        if (state.busy) return;
        const text = (forcedText || state.dom.input.value).trim();
        if (!text) return;
        state.dom.input.value = '';
        document.getElementById('ai-suggestion-chips')?.remove();
        addMessage('user', text);
        state.busy = true; state.dom.submit.disabled = true; setTyping(true);
        try {
            const data = await askGemini(text);
            addMessage('ai', data.answer);
            renderSuggestions(data.suggestions);
            if (data.action === 'redirect' && /^([a-z0-9-]+\.html)(\?[a-z0-9=&-]+)?$/i.test(data.url || '')) {
                window.setTimeout(() => { window.location.href = data.url; }, 900);
            }
        } catch (error) {
            console.error('AI Assistant:', error);
            addMessage('ai', 'I am unable to connect right now. Please try again shortly or use the contact page.');
        } finally {
            setTyping(false); state.busy = false; state.dom.submit.disabled = false; state.dom.input.focus();
        }
    }

    function toggleChat() {
        state.open = !state.open;
        state.dom.container.classList.toggle('active', state.open);
        if (state.open && state.firstOpen) {
            state.firstOpen = false;
            addMessage('ai', 'Hello! I’m Mujtaba Alam. I can help you choose a service, explore AI video and design options, or start an order.');
            renderSuggestions(['Explore AI video production', 'I need a logo', 'Start a graphic design order']);
        }
        if (state.open) state.dom.input.focus();
    }

    async function init() {
        selectDOM();
        if (!state.dom.fab || !state.dom.container || !state.dom.form) return;
        try { initialiseFirebase(); await loadGeminiKey(); }
        catch (error) { console.error('AI Assistant setup:', error); }
        state.dom.fab.addEventListener('click', toggleChat);
        state.dom.close.addEventListener('click', toggleChat);
        state.dom.form.addEventListener('submit', event => { event.preventDefault(); submitMessage(); });
    }

    init();
});
