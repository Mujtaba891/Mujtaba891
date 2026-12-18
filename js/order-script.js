'use strict';

document.addEventListener('DOMContentLoaded', () => {
    const CONFIG = {
        firebase: {
            apiKey: "AIzaSyCrimPYJOBcmx-ynWJ9g2GqjrT9ANsTrpg",
            authDomain: "mujtaba-alam.firebaseapp.com",
            projectId: "mujtaba-alam",
            storageBucket: "mujtaba-alam.appspot.com",
            messagingSenderId: "221609343134",
            appId: "1:221609343134:web:d64123479f43e6bc66638f"
        },
        addOnCosts: { logoDesign: 2499, contentCreation: 4999, perExtraPage: 799 },
        templates: {
            starter: { name: 'Starter Portfolio Plan', price: 4999, pageLimit: 3 },
            pro: { name: 'Pro Business Plan', price: 9999, pageLimit: 7 },
            advanced: { name: 'Advanced SaaS Plan', price: 19999, pageLimit: 15 },
            clinic: { name: 'Clinic', price: 11999, pageLimit: 7 },
            daycare: { name: 'Daycare Website', price: 10999, pageLimit: 7 },
            educenter: { name: 'Educenter', price: 13999, pageLimit: 7 },
            ecommerce: { name: 'Electro eCommerce', price: 24999, pageLimit: 15 },
            etrain: { name: 'E-Train Master', price: 18999, pageLimit: 15 },
            karma: { name: 'Karma Master', price: 6999, pageLimit: 3 },
            kiddy: { name: 'Kiddy Master', price: 9999, pageLimit: 7 },
            meditrust: { name: 'MediTrust', price: 12999, pageLimit: 7 },
            organic: { name: 'Organic', price: 21999, pageLimit: 15 },
            passion: { name: 'Passion', price: 5999, pageLimit: 3 },
            'topic-listing': { name: 'Topic Listing', price: 4999, pageLimit: 3 },
            'villa-agency': { name: 'Villa Agency', price: 14999, pageLimit: 7 },
            'glossy-touch': { name: 'Glossy Touch', price: 7999, pageLimit: 3 },
            'personal-shape': { name: 'Personal Shape', price: 4999, pageLimit: 3 },
            'nexus-flow': { name: 'Nexus Flow', price: 20999, pageLimit: 15 }
        },
        questions: [
            { id: 'siteName', question: "What is the name of your project or brand?", type: 'text', placeholder: "e.g., Nova Labs", required: true },
            { id: 'siteDesc', question: "Briefly describe your website's purpose.", type: 'textarea', placeholder: "Target audience, core offering, and goals...", required: true },
            { id: 'pages', question: "Select the pages you need.", type: 'checkbox', options: ['Home', 'About Us', 'Services', 'Projects', 'Blog', 'Contact Us', 'Team', 'Testimonials', 'FAQ', 'Gallery', 'Careers', 'Pricing', 'Events', 'Partners', 'Shop'] },
            { id: 'domain', question: "Choose your domain option:", type: 'radio', options: ['Get a free subdomain', 'Register a new custom domain (e.g., www.mysite.com)'] },
            { id: 'logo', question: "Do you have a brand logo?", type: 'radio', options: ['Yes, I have a logo', 'No, I need one designed'] },
            { id: 'branding', question: "Brand colors or typography? (Optional)", type: 'text', placeholder: "e.g., Minimal white + royal blue" },
            { id: 'content', question: "Are you providing the text and images?", type: 'radio', options: ['Yes, all content is ready', 'I need help with content writing/sourcing images'] },
            { id: 'features', question: "Any special integrations? (Optional)", type: 'textarea', placeholder: "e.g., AI chat widget, booking calendar, CMS..." },
            { id: 'contact', question: "Confirm your contact details.", type: 'contact' }
        ]
    };

    const state = {
        auth: null, db: null, currentUser: null, idx: 0, answers: {},
        templateId: null, templateInfo: null, basePrice: 0, totalPrice: 0, isSubmitting: false,
        addOns: { logo: 0, content: 0, extraPages: 0 }
    };

    const dom = {
        main: document.getElementById('quiz-container'),
        view: document.getElementById('quiz-view'),
        qText: document.getElementById('question-text'),
        opts: document.getElementById('options-container'),
        err: document.getElementById('validation-error-message'),
        progText: document.getElementById('progress-text'),
        progBar: document.getElementById('progress-bar'),
        nav: document.querySelector('.quiz-navigation'),
        spinner: document.getElementById('loading-spinner'),
        summary: {
            base: document.getElementById('summary-base-price'),
            logoItem: document.getElementById('summary-logo-item'),
            logoCost: document.getElementById('summary-logo-cost'),
            contentItem: document.getElementById('summary-content-item'),
            contentCost: document.getElementById('summary-content-cost'),
            pagesItem: document.getElementById('summary-pages-item'),
            pagesCount: document.getElementById('summary-extra-pages-count'),
            pagesCost: document.getElementById('summary-pages-cost'),
            total: document.getElementById('summary-total-price')
        }
    };

    const money = (v = 0) => `₹${Number(v).toLocaleString('en-IN')}`;
    const esc = (s) => { const p = document.createElement('p'); p.textContent = s || ''; return p.innerHTML; };

    const updateSummary = (extraPages = 0) => {
        state.totalPrice = state.basePrice + state.addOns.logo + state.addOns.content + state.addOns.extraPages;
        dom.summary.base.textContent = money(state.basePrice);
        dom.summary.total.textContent = money(state.totalPrice);
        dom.summary.logoCost.textContent = money(state.addOns.logo);
        dom.summary.logoItem.style.display = state.addOns.logo > 0 ? 'flex' : 'none';
        dom.summary.contentCost.textContent = money(state.addOns.content);
        dom.summary.contentItem.style.display = state.addOns.content > 0 ? 'flex' : 'none';
        dom.summary.pagesCost.textContent = money(state.addOns.extraPages);
        dom.summary.pagesCount.textContent = extraPages;
        dom.summary.pagesItem.style.display = state.addOns.extraPages > 0 ? 'flex' : 'none';
    };

    const validateAndSave = (showError = true) => {
        const q = CONFIG.questions[state.idx];
        let val, valid = true, msg = '';
        if (q.type === 'text' || q.type === 'textarea') {
            val = document.getElementById(q.id).value.trim();
            if (q.required && !val) { valid = false; msg = 'This field is required.'; }
        } else if (q.type === 'radio') {
            const checked = dom.opts.querySelector(`input[name="${q.id}"]:checked`);
            if (!checked) { valid = false; msg = 'Please select an option.'; } else val = checked.value;
        } else if (q.type === 'checkbox') {
            val = Array.from(dom.opts.querySelectorAll(`input[name="${q.id}"]:checked`)).map((c) => c.value);
            if (!val.length) { valid = false; msg = 'Please select at least one page.'; }
        } else if (q.type === 'contact') {
            const name = document.getElementById('contact-name').value.trim();
            const email = document.getElementById('contact-email').value.trim();
            const whatsapp = document.getElementById('contact-whatsapp').value.trim();
            if (!name || !email || !whatsapp) { valid = false; msg = 'Please fill all contact fields.'; }
            else if (!/^\S+@\S+\.\S+$/.test(email)) { valid = false; msg = 'Please enter a valid email.'; }
            else val = { name, email, whatsapp };
        }
        if (valid) { state.answers[q.id] = val; dom.err.style.display = 'none'; return true; }
        if (showError) { dom.err.textContent = msg; dom.err.style.display = 'block'; }
        return false;
    };

    const recalc = () => {
        validateAndSave(false);
        state.addOns.logo = state.answers.logo === 'No, I need one designed' ? CONFIG.addOnCosts.logoDesign : 0;
        state.addOns.content = state.answers.content === 'I need help with content writing/sourcing images' ? CONFIG.addOnCosts.contentCreation : 0;
        const extra = Math.max(0, (state.answers.pages?.length || 0) - state.templateInfo.pageLimit);
        state.addOns.extraPages = extra * CONFIG.addOnCosts.perExtraPage;
        updateSummary(extra);
    };

    const renderQuestion = () => {
        const q = CONFIG.questions[state.idx];
        const saved = state.answers[q.id] || '';
        dom.qText.textContent = q.question;

        if (q.type === 'text') dom.opts.innerHTML = `<input type="text" id="${q.id}" class="full-width-input neu-inset" placeholder="${q.placeholder || ''}" value="${esc(saved)}">`;
        else if (q.type === 'textarea') dom.opts.innerHTML = `<textarea id="${q.id}" class="full-width-input neu-inset" rows="4" placeholder="${q.placeholder || ''}">${esc(saved)}</textarea>`;
        else if (q.type === 'radio') dom.opts.innerHTML = q.options.map((opt) => `<label><input type="radio" name="${q.id}" value="${opt}" ${saved === opt ? 'checked' : ''}><div class="option-label neu-card">${opt}</div></label>`).join('');
        else if (q.type === 'checkbox') dom.opts.innerHTML = `<p class="section-sub">Up to ${state.templateInfo.pageLimit} pages included. Extra pages: ₹${CONFIG.addOnCosts.perExtraPage}/page.</p>` + q.options.map((opt) => `<label><input type="checkbox" name="${q.id}" value="${opt}" ${Array.isArray(saved) && saved.includes(opt) ? 'checked' : ''}><div class="option-label neu-card">${opt}</div></label>`).join('');
        else if (q.type === 'contact') {
            const c = saved || {};
            dom.opts.innerHTML = `<div class="contact-form-grid">
                <input class="neu-inset" type="text" id="contact-name" placeholder="Full Name *" required value="${esc(c.name || state.currentUser.displayName)}">
                <input class="neu-inset" type="email" id="contact-email" placeholder="Email *" required value="${esc(c.email || state.currentUser.email)}">
                <input class="neu-inset" type="tel" id="contact-whatsapp" placeholder="WhatsApp Number *" required value="${esc(c.whatsapp)}">
            </div>`;
        }

        if (['logo', 'content', 'pages'].includes(q.id)) dom.opts.querySelectorAll('input').forEach((el) => el.addEventListener('change', recalc));

        const isFirst = state.idx === 0, isLast = state.idx === CONFIG.questions.length - 1;
        dom.nav.innerHTML = `<button id="back-btn" class="neu-btn" style="visibility:${isFirst ? 'hidden' : 'visible'}">Back</button>${isLast ? `<div class="nav-btn-group"><button id="save-order-btn" class="neu-btn">Save for Later</button><button id="checkout-btn" class="neu-btn primary">Proceed to Checkout</button></div>` : `<button id="next-btn" class="neu-btn primary">Next</button>`}`;
        dom.nav.querySelector('#back-btn')?.addEventListener('click', () => { state.idx--; renderQuestion(); });
        dom.nav.querySelector('#next-btn')?.addEventListener('click', () => { if (validateAndSave(true)) { state.idx++; renderQuestion(); } });
        dom.nav.querySelector('#save-order-btn')?.addEventListener('click', () => submitOrder('save'));
        dom.nav.querySelector('#checkout-btn')?.addEventListener('click', () => submitOrder('checkout'));
        dom.progText.textContent = `Step ${state.idx + 1} of ${CONFIG.questions.length}`;
        dom.progBar.style.width = `${((state.idx + 1) / CONFIG.questions.length) * 100}%`;
    };

    const submitOrder = async (action) => {
        if (state.isSubmitting || !validateAndSave(true)) return;
        state.isSubmitting = true;
        dom.view.style.display = 'none';
        dom.spinner.style.display = 'block';
        try {
            const docRef = await state.db.collection('orders').add({
                userId: state.currentUser.uid, userEmail: state.currentUser.email,
                contactDetails: state.answers.contact,
                priceBreakdown: { basePrice: state.basePrice, addOns: state.addOns, totalPrice: state.totalPrice },
                status: 'Pending Payment', createdAt: firebase.firestore.FieldValue.serverTimestamp(),
                selectedTemplate: state.templateInfo.name, templateId: state.templateId, fullCustomizations: state.answers
            });
            if (action === 'checkout') {
                localStorage.setItem('checkoutData', JSON.stringify({
                    price: state.totalPrice, orderId: docRef.id,
                    summary: [{ question: 'Template', text: state.templateInfo.name }], contact: state.answers.contact
                }));
                window.location.href = 'checkout.html';
            } else { window.location.href = 'my-orders.html'; }
        } catch (err) {
            state.isSubmitting = false;
            dom.view.style.display = 'block';
            dom.spinner.style.display = 'none';
            dom.err.textContent = `Failed to save order: ${err.message}`;
            dom.err.style.display = 'block';
        }
    };

    if (!firebase.apps.length) firebase.initializeApp(CONFIG.firebase);
    state.auth = firebase.auth();
    state.db = firebase.firestore();
    state.auth.onAuthStateChanged((user) => {
        if (!user) { window.location.href = `login-customer.html?redirect=${encodeURIComponent(window.location.href)}`; return; }
        state.currentUser = user;
        const params = new URLSearchParams(window.location.search);
        const tplId = params.get('template') || params.get('plan');
        if (!CONFIG.templates[tplId]) {
            dom.main.style.display = 'block';
            dom.main.innerHTML = `<div class="neu-card" style="padding:32px;text-align:center;"><h2>Invalid Template</h2><p>Please choose a valid template to continue.</p><a href="pricing.html" class="neu-btn primary" style="margin-top:16px;">Choose Template</a></div>`;
            return;
        }
        state.templateId = tplId;
        state.templateInfo = CONFIG.templates[tplId];
        state.basePrice = state.templateInfo.price;
        dom.main.style.display = 'block';
        updateSummary();
        renderQuestion();
    });
});
