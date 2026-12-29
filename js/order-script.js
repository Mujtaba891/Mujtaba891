'use strict';

document.addEventListener('DOMContentLoaded', () => {
    const OFFER_ID = 'new_year_2027';
    const DEFAULT_OFFER_LIMIT = 20;
    const DEFAULT_OFFER_EXPIRY_ISO = '2027-01-03T23:59:59+05:30';
    const FREE_SUBDOMAIN_LABEL = 'Get a free subdomain';
    const CUSTOM_DOMAIN_LABEL = 'Register a new custom domain (e.g., www.mysite.com)';

    const OFFER_SERVICES = {
        website: { label: 'Website / SaaS', icon: 'fa-globe', pageLimit: 7 },
        'ai-video': { label: 'AI VIDEO', icon: 'fa-clapperboard' },
        'logo-design': { label: 'LOGO DESIGN', icon: 'fa-signature' },
        'brand-design': { label: 'BRAND DESIGN', icon: 'fa-gem' }
    };

    const CONFIG = {
        firebase: {
            apiKey: 'AIzaSyCrimPYJOBcmx-ynWJ9g2GqjrT9ANsTrpg',
            authDomain: 'mujtaba-alam.firebaseapp.com',
            projectId: 'mujtaba-alam',
            storageBucket: 'mujtaba-alam.appspot.com',
            messagingSenderId: '221609343134',
            appId: '1:221609343134:web:d64123479f43e6bc66638f'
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
            'nexus-flow': { name: 'Nexus Flow', price: 20999, pageLimit: 15 },
            'new-year': { name: 'New Year Offer', price: 0, pageLimit: 7 }
        },
        questions: [
            { id: 'siteName', question: 'What is the name of your project or brand?', type: 'text', placeholder: 'e.g., Nova Labs', required: true },
            { id: 'siteDesc', question: "Briefly describe your website's purpose.", type: 'textarea', placeholder: 'Target audience, core offering, and goals...', required: true },
            { id: 'pages', question: 'Select the pages you need.', type: 'checkbox', options: ['Home', 'About Us', 'Services', 'Projects', 'Blog', 'Contact Us', 'Team', 'Testimonials', 'FAQ', 'Gallery', 'Careers', 'Pricing', 'Events', 'Partners', 'Shop'] },
            { id: 'domain', question: 'Choose your domain option:', type: 'radio', options: [FREE_SUBDOMAIN_LABEL, CUSTOM_DOMAIN_LABEL] },
            { id: 'logo', question: 'Do you have a brand logo?', type: 'radio', options: ['Yes, I have a logo', 'No, I need one designed'] },
            { id: 'branding', question: 'Brand colors or typography? (Optional)', type: 'text', placeholder: 'e.g., Minimal white + royal blue' },
            { id: 'content', question: 'Are you providing the text and images?', type: 'radio', options: ['Yes, all content is ready', 'I need help with content writing/sourcing images'] },
            { id: 'features', question: 'Any special integrations? (Optional)', type: 'textarea', placeholder: 'e.g., AI chat widget, booking calendar, CMS...' },
            { id: 'contact', question: 'Confirm your contact details.', type: 'contact' }
        ],
        offerServiceQuestion: {
            id: 'offerService',
            question: 'Choose 1 FREE service for your New Year Gift:',
            type: 'service-radio'
        },
        offerQuestionsByService: {
            website: null, // Uses standard website questions (domain disabled)
            'ai-video': [
                { id: 'siteName', question: 'What is your brand or video project name?', type: 'text', placeholder: 'e.g., Nova Product Launch', required: true },
                { id: 'videoType', question: 'What type of AI Video do you need?', type: 'radio', options: ['Product Ad / Promo', 'Instagram Reel / Short', 'Explainer Video', 'Brand Trailer'] },
                { id: 'videoDuration', question: 'Preferred duration?', type: 'radio', options: ['15–30 seconds', '30–60 seconds', '60+ seconds'] },
                { id: 'siteDesc', question: 'Share your video concept, script idea, or goal.', type: 'textarea', placeholder: 'Describe scene ideas, target audience, and message...', required: true },
                { id: 'branding', question: 'Reference links or style notes? (Optional)', type: 'text', placeholder: 'e.g., Cinematic dark, fast cuts, YouTube link...' },
                { id: 'contact', question: 'Confirm your contact details.', type: 'contact' }
            ],
            'logo-design': [
                { id: 'siteName', question: 'What is your brand or business name for the logo?', type: 'text', placeholder: 'e.g., Aurex Studio', required: true },
                { id: 'tagline', question: 'Tagline or slogan? (Optional)', type: 'text', placeholder: 'e.g., Built for tomorrow' },
                { id: 'logoStyle', question: 'Preferred logo style?', type: 'radio', options: ['Minimal Wordmark', 'Icon + Text', 'Monogram / Emblem', 'Mascot / Abstract'] },
                { id: 'siteDesc', question: 'Describe your brand and target audience.', type: 'textarea', placeholder: 'Industry, vibe, what you want people to feel...', required: true },
                { id: 'branding', question: 'Preferred colors or references? (Optional)', type: 'text', placeholder: 'e.g., Royal blue + white, sharp geometric...' },
                { id: 'contact', question: 'Confirm your contact details.', type: 'contact' }
            ],
            'brand-design': [
                { id: 'siteName', question: 'What is your brand or company name?', type: 'text', placeholder: 'e.g., Kivo Health', required: true },
                { id: 'siteDesc', question: 'Describe your brand mission, offering, and audience.', type: 'textarea', placeholder: 'What does your brand do and who is it for?', required: true },
                { id: 'brandDeliverables', question: 'Select what you need in your Brand Design:', type: 'checkbox', options: ['Color Palette', 'Typography Guide', 'Logo Usage', 'Social Media Kit', 'Business Card', 'Brand Guidelines PDF'] },
                { id: 'branding', question: 'Style direction or inspiration links? (Optional)', type: 'text', placeholder: 'e.g., Clean editorial, luxury minimal...' },
                { id: 'contact', question: 'Confirm your contact details.', type: 'contact' }
            ]
        }
    };

    const state = {
        auth: null, db: null, currentUser: null, idx: 0, answers: {},
        templateId: null, templateInfo: null, basePrice: 0, totalPrice: 0, isSubmitting: false,
        isOfferMode: false, offerPromo: null,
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
            serviceRow: document.getElementById('summary-service-row'),
            serviceName: document.getElementById('summary-service-name'),
            domainRow: document.getElementById('summary-domain-row'),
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

    const getDraftKey = () => `orderDraft:${state.templateId || 'default'}`;

    const saveDraft = () => {
        if (!state.templateId) return;
        try {
            localStorage.setItem(getDraftKey(), JSON.stringify({
                idx: state.idx,
                answers: state.answers,
                savedAt: Date.now()
            }));
        } catch {
            // Ignore storage quota or private-mode errors
        }
    };

    const loadDraft = () => {
        if (!state.templateId) return;
        try {
            const raw = localStorage.getItem(getDraftKey());
            if (!raw) return;
            const parsed = JSON.parse(raw);
            if (parsed && typeof parsed === 'object') {
                if (parsed.answers && typeof parsed.answers === 'object') {
                    state.answers = parsed.answers;
                }
                const maxIdx = Math.max(0, getActiveQuestions().length - 1);
                if (Number.isInteger(parsed.idx)) {
                    state.idx = Math.min(Math.max(0, parsed.idx), maxIdx);
                }
            }
        } catch {
            // Ignore malformed draft
        }
    };

    const clearDraft = () => {
        if (!state.templateId) return;
        try {
            localStorage.removeItem(getDraftKey());
        } catch {
            // Ignore storage errors
        }
    };

    const parseExpiry = (val) => {
        if (!val) return new Date(DEFAULT_OFFER_EXPIRY_ISO);
        if (typeof val.toDate === 'function') return val.toDate();
        const d = new Date(val);
        return Number.isNaN(d.getTime()) ? new Date(DEFAULT_OFFER_EXPIRY_ISO) : d;
    };

    const getActiveQuestions = () => {
        if (!state.isOfferMode) return CONFIG.questions;
        const selected = state.answers.offerService;
        const tail = selected && selected !== 'website'
            ? (CONFIG.offerQuestionsByService[selected] || CONFIG.questions)
            : CONFIG.questions;
        return [CONFIG.offerServiceQuestion, ...tail];
    };

    const showStatusCard = (iconClass, iconColor, title, message, btnText, btnHref) => {
        dom.main.style.display = 'block';
        dom.main.innerHTML = `
            <div class="offer-confirm-card">
                <div class="offer-confirm-icon" style="color:${iconColor};"><i class="fas ${iconClass}"></i></div>
                <h2>${esc(title)}</h2>
                <p class="section-sub" style="margin:12px auto 24px;max-width:460px;">${esc(message)}</p>
                <a href="${esc(btnHref)}" class="neu-btn primary">${esc(btnText)}</a>
            </div>`;
    };

    const showDirectConfirmation = ({ orderId, slotNumber, maxLimit, serviceLabel }) => {
        dom.spinner.style.display = 'none';
        dom.main.style.display = 'block';
        dom.main.innerHTML = `
            <div class="offer-confirm-card">
                <div class="offer-confirm-icon"><i class="fas fa-check-circle"></i></div>
                <span class="tag neu-inset ny-offer-badge" style="display:inline-flex;align-items:center;gap:8px;margin-bottom:12px;">
                    <i class="fas fa-gift"></i> Slot #${slotNumber} of ${maxLimit} Confirmed
                </span>
                <h2>Order Confirmed!</h2>
                <p class="section-sub">Your New Year Gift order is confirmed directly — no payment or checkout needed.</p>
                <div class="offer-confirm-meta neu-inset">
                    <div><span>Order ID</span><strong>${esc(orderId)}</strong></div>
                    <div><span>Selected Service</span><strong>${esc(serviceLabel)}</strong></div>
                    <div><span>Domain / Hosting</span><strong style="color:var(--danger);">Excluded (Free subdomain only)</strong></div>
                    <div><span>Total Paid</span><strong style="color:var(--success);">₹0 (FREE)</strong></div>
                </div>
                <div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap;">
                    <a href="my-orders.html" class="neu-btn primary">Track in My Orders</a>
                    <a href="index.html" class="neu-btn">Back to Portfolio</a>
                </div>
            </div>`;
    };

    const updateSummary = (extraPages = 0) => {
        if (state.isOfferMode) {
            state.basePrice = 0;
            state.totalPrice = 0;
            state.addOns = { logo: 0, content: 0, extraPages: 0 };
            if (dom.summary.serviceRow) {
                dom.summary.serviceRow.style.display = 'flex';
                const svc = OFFER_SERVICES[state.answers.offerService];
                dom.summary.serviceName.textContent = svc ? svc.label : 'Select a service';
            }
            if (dom.summary.domainRow) dom.summary.domainRow.style.display = 'flex';
            dom.summary.base.textContent = '₹0 (FREE)';
            dom.summary.total.textContent = '₹0';
            dom.summary.logoItem.style.display = 'none';
            dom.summary.contentItem.style.display = 'none';
            dom.summary.pagesItem.style.display = 'none';
            return;
        }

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
        const questions = getActiveQuestions();
        const q = questions[state.idx];
        let val, valid = true, msg = '';

        if (q.type === 'text' || q.type === 'textarea') {
            val = document.getElementById(q.id).value.trim();
            if (q.required && !val) { valid = false; msg = 'This field is required.'; }
        } else if (q.type === 'service-radio') {
            const checked = dom.opts.querySelector('input[name="offerService"]:checked');
            if (!checked || !OFFER_SERVICES[checked.value]) { valid = false; msg = 'Please select 1 free service.'; }
            else val = checked.value;
        } else if (q.type === 'radio') {
            if (state.isOfferMode && q.id === 'domain') {
                val = FREE_SUBDOMAIN_LABEL;
            } else {
                const checked = dom.opts.querySelector(`input[name="${q.id}"]:checked`);
                if (!checked) { valid = false; msg = 'Please select an option.'; } else val = checked.value;
            }
        } else if (q.type === 'checkbox') {
            val = Array.from(dom.opts.querySelectorAll(`input[name="${q.id}"]:checked`)).map((c) => c.value);
            if (!val.length) { valid = false; msg = 'Please select at least one option.'; }
        } else if (q.type === 'contact') {
            const name = document.getElementById('contact-name').value.trim();
            const email = document.getElementById('contact-email').value.trim();
            const whatsapp = document.getElementById('contact-whatsapp').value.trim();
            if (!name || !email || !whatsapp) { valid = false; msg = 'Please fill all contact fields.'; }
            else if (!/^\S+@\S+\.\S+$/.test(email)) { valid = false; msg = 'Please enter a valid email.'; }
            else val = { name, email, whatsapp };
        }

        if (valid) {
            state.answers[q.id] = val;
            dom.err.style.display = 'none';
            if (q.id === 'offerService') updateSummary();
            saveDraft();
            return true;
        }
        if (showError) { dom.err.textContent = msg; dom.err.style.display = 'block'; }
        return false;
    };

    const recalc = () => {
        validateAndSave(false);
        if (state.isOfferMode) { updateSummary(0); return; }
        state.addOns.logo = state.answers.logo === 'No, I need one designed' ? CONFIG.addOnCosts.logoDesign : 0;
        state.addOns.content = state.answers.content === 'I need help with content writing/sourcing images' ? CONFIG.addOnCosts.contentCreation : 0;
        const extra = Math.max(0, (state.answers.pages?.length || 0) - state.templateInfo.pageLimit);
        state.addOns.extraPages = extra * CONFIG.addOnCosts.perExtraPage;
        updateSummary(extra);
    };

    const renderQuestion = () => {
        const questions = getActiveQuestions();
        const q = questions[state.idx];
        const saved = state.answers[q.id] || '';
        dom.qText.textContent = q.question;

        if (q.type === 'text') {
            dom.opts.innerHTML = `<input type="text" id="${q.id}" class="full-width-input neu-inset" placeholder="${q.placeholder || ''}" value="${esc(saved)}">`;
        } else if (q.type === 'textarea') {
            dom.opts.innerHTML = `<textarea id="${q.id}" class="full-width-input neu-inset" rows="4" placeholder="${q.placeholder || ''}">${esc(saved)}</textarea>`;
        } else if (q.type === 'service-radio') {
            dom.opts.innerHTML = `
                <div class="offer-note-banner">
                    <i class="fas fa-gift"></i> New Year Gift: 1 service per user at <strong>₹0</strong>. Offer ends <strong>3 Jan 2027</strong>.
                </div>
                ${Object.entries(OFFER_SERVICES).map(([id, svc]) => `
                    <label>
                        <input type="radio" name="offerService" value="${id}" ${saved === id ? 'checked' : ''}>
                        <div class="option-label neu-card">
                            <i class="fas ${svc.icon}" style="display:block;font-size:1.35rem;margin-bottom:8px;color:var(--primary);"></i>
                            ${esc(svc.label)}
                        </div>
                    </label>`).join('')}`;
        } else if (q.type === 'radio') {
            if (state.isOfferMode && q.id === 'domain') {
                state.answers.domain = FREE_SUBDOMAIN_LABEL;
                dom.opts.innerHTML = `
                    <div class="offer-note-banner warning">
                        <i class="fas fa-ban"></i> Domain &amp; Hosting is disabled in the New Year Free Offer because it incurs real costs. Free subdomain is included.
                    </div>
                    <label>
                        <input type="radio" name="${q.id}" value="${esc(FREE_SUBDOMAIN_LABEL)}" checked>
                        <div class="option-label neu-card">${esc(FREE_SUBDOMAIN_LABEL)}</div>
                    </label>
                    <label>
                        <input type="radio" name="${q.id}" value="${esc(CUSTOM_DOMAIN_LABEL)}" disabled>
                        <div class="option-label neu-card is-disabled">
                            ${esc(CUSTOM_DOMAIN_LABEL)}
                            <span class="option-disabled-tag"><i class="fas fa-lock"></i> Disabled in Free Offer</span>
                        </div>
                    </label>`;
            } else {
                dom.opts.innerHTML = q.options.map((opt) => `<label><input type="radio" name="${q.id}" value="${esc(opt)}" ${saved === opt ? 'checked' : ''}><div class="option-label neu-card">${esc(opt)}</div></label>`).join('');
            }
        } else if (q.type === 'checkbox') {
            const note = state.isOfferMode && q.id === 'pages'
                ? '<p class="section-sub">All selected pages are FREE in the New Year Offer.</p>'
                : q.id === 'pages'
                    ? `<p class="section-sub">Up to ${state.templateInfo.pageLimit} pages included. Extra pages: ₹${CONFIG.addOnCosts.perExtraPage}/page.</p>`
                    : '';
            dom.opts.innerHTML = note + q.options.map((opt) => `<label><input type="checkbox" name="${q.id}" value="${esc(opt)}" ${Array.isArray(saved) && saved.includes(opt) ? 'checked' : ''}><div class="option-label neu-card">${esc(opt)}</div></label>`).join('');
        } else if (q.type === 'contact') {
            const c = saved || {};
            dom.opts.innerHTML = `<div class="contact-form-grid">
                <input class="neu-inset" type="text" id="contact-name" placeholder="Full Name *" required value="${esc(c.name || state.currentUser?.displayName || '')}">
                <input class="neu-inset" type="email" id="contact-email" placeholder="Email *" required value="${esc(c.email || state.currentUser?.email || '')}">
                <input class="neu-inset" type="tel" id="contact-whatsapp" placeholder="WhatsApp Number *" required value="${esc(c.whatsapp || '')}">
            </div>`;
        }

        if (['logo', 'content', 'pages', 'offerService'].includes(q.id)) {
            dom.opts.querySelectorAll('input').forEach((el) => el.addEventListener('change', recalc));
        }

        // Persist typed/selected inputs live so reloading never loses progress
        dom.opts.querySelectorAll('input, textarea').forEach((el) => {
            const evt = (el.type === 'radio' || el.type === 'checkbox') ? 'change' : 'input';
            el.addEventListener(evt, () => {
                if (q.type === 'contact') {
                    state.answers.contact = {
                        name: document.getElementById('contact-name')?.value.trim() || '',
                        email: document.getElementById('contact-email')?.value.trim() || '',
                        whatsapp: document.getElementById('contact-whatsapp')?.value.trim() || ''
                    };
                    saveDraft();
                } else {
                    validateAndSave(false);
                }
            });
        });

        const isFirst = state.idx === 0;
        const isLast = state.idx === questions.length - 1;
        const finalButtons = state.isOfferMode
            ? `<div class="nav-btn-group"><button id="confirm-free-order-btn" class="neu-btn primary"><i class="fas fa-check-circle"></i> Confirm Free Order</button></div>`
            : `<div class="nav-btn-group"><button id="save-order-btn" class="neu-btn">Save for Later</button><button id="checkout-btn" class="neu-btn primary">Proceed to Checkout</button></div>`;

        dom.nav.innerHTML = `<button id="back-btn" class="neu-btn" style="visibility:${isFirst ? 'hidden' : 'visible'}">Back</button>${isLast ? finalButtons : `<button id="next-btn" class="neu-btn primary">Next</button>`}`;
        dom.nav.querySelector('#back-btn')?.addEventListener('click', () => { state.idx = Math.max(0, state.idx - 1); saveDraft(); renderQuestion(); });
        dom.nav.querySelector('#next-btn')?.addEventListener('click', () => {
            if (validateAndSave(true)) {
                state.idx++;
                saveDraft();
                renderQuestion();
            }
        });
        dom.nav.querySelector('#save-order-btn')?.addEventListener('click', () => submitOrder('save'));
        dom.nav.querySelector('#checkout-btn')?.addEventListener('click', () => submitOrder('checkout'));
        dom.nav.querySelector('#confirm-free-order-btn')?.addEventListener('click', submitFreeOfferOrder);

        dom.progText.textContent = state.isOfferMode
            ? `New Year Gift — Step ${state.idx + 1} of ${questions.length}`
            : `Step ${state.idx + 1} of ${questions.length}`;
        dom.progBar.style.width = `${((state.idx + 1) / questions.length) * 100}%`;
    };

    const submitFreeOfferOrder = async () => {
        if (state.isSubmitting || !validateAndSave(true)) return;
        const serviceKey = state.answers.offerService;
        const serviceInfo = OFFER_SERVICES[serviceKey];
        if (!serviceInfo) {
            dom.err.textContent = 'Please select a valid service.';
            dom.err.style.display = 'block';
            return;
        }

        // Enforce domain/hosting exclusion regardless of DOM tampering
        if (serviceKey === 'website') {
            state.answers.domain = FREE_SUBDOMAIN_LABEL;
        }

        state.isSubmitting = true;
        dom.view.style.display = 'none';
        dom.spinner.querySelector('p').textContent = 'Confirming your free New Year slot...';
        dom.spinner.style.display = 'block';

        try {
            // Auto sign-in anonymously if user hasn't logged in yet
            if (!state.currentUser) {
                const cred = await state.auth.signInAnonymously();
                state.currentUser = cred.user;
            }

            const uid = state.currentUser.uid;
            const userEmail = state.currentUser.email || state.answers.contact.email;

            const result = await state.db.runTransaction(async (tx) => {
                const promoRef = state.db.collection('promotions').doc(OFFER_ID);
                const claimRef = state.db.collection('new_year_claims').doc(uid);
                const orderRef = state.db.collection('orders').doc();

                const [promoSnap, claimSnap] = await Promise.all([
                    tx.get(promoRef),
                    tx.get(claimRef)
                ]);

                if (claimSnap.exists) throw new Error('ALREADY_CLAIMED');

                const nowTs = firebase.firestore.FieldValue.serverTimestamp();
                let maxLimit = DEFAULT_OFFER_LIMIT;
                let claimedCount = 0;
                let slotNumber = 1;

                if (promoSnap.exists) {
                    const promo = promoSnap.data();
                    if (typeof promo.claimedCount !== 'number' || typeof promo.maxLimit !== 'number') {
                        throw new Error('PROMO_TYPE_ERROR');
                    }
                    maxLimit = promo.maxLimit;
                    claimedCount = Math.max(0, promo.claimedCount);
                    const expiryDate = parseExpiry(promo.expiresAt);

                    if (Date.now() > expiryDate.getTime()) throw new Error('OFFER_EXPIRED');
                    if (promo.isActive === false) throw new Error('OFFER_CLOSED');
                    if (claimedCount >= maxLimit) throw new Error('SLOTS_FULL');

                    slotNumber = claimedCount + 1;
                    tx.update(promoRef, { claimedCount: slotNumber, updatedAt: nowTs });
                } else {
                    if (Date.now() > new Date(DEFAULT_OFFER_EXPIRY_ISO).getTime()) {
                        throw new Error('OFFER_EXPIRED');
                    }
                    slotNumber = 1;
                    tx.set(promoRef, {
                        title: 'New Year Free Gift',
                        isActive: true,
                        maxLimit: DEFAULT_OFFER_LIMIT,
                        claimedCount: 1,
                        expiresAt: DEFAULT_OFFER_EXPIRY_ISO,
                        domainHostingDisabled: true,
                        updatedAt: nowTs
                    });
                }

                tx.set(claimRef, {
                    userId: uid,
                    userEmail,
                    whatsapp: state.answers.contact.whatsapp,
                    orderId: orderRef.id,
                    slotNumber,
                    serviceType: serviceKey,
                    claimedAt: nowTs
                });

                tx.set(orderRef, {
                    userId: uid,
                    userEmail,
                    isAnonymousOrder: Boolean(state.currentUser.isAnonymous),
                    contactDetails: state.answers.contact,
                    selectedTemplate: `New Year Offer — ${serviceInfo.label}`,
                    templateId: 'new-year',
                    orderType: 'new-year-offer',
                    isFreeOffer: true,
                    offerId: OFFER_ID,
                    offerSlotNumber: slotNumber,
                    selectedOfferService: serviceKey,
                    domainOption: 'Free subdomain only (Domain/Hosting excluded)',
                    priceBreakdown: {
                        basePrice: 0,
                        addOns: { logo: 0, content: 0, extraPages: 0 },
                        totalPrice: 0
                    },
                    status: 'In Progress',
                    paymentDetails: {
                        gateway: 'New Year Gift Offer',
                        paymentId: `FREE-NY2027-${slotNumber}`,
                        paidAt: nowTs
                    },
                    fullCustomizations: state.answers,
                    createdAt: nowTs
                });

                return { orderId: orderRef.id, slotNumber, maxLimit, serviceLabel: serviceInfo.label };
            });

            clearDraft();
            showDirectConfirmation(result);
        } catch (err) {
            console.error('New Year offer submit error:', err);
            state.isSubmitting = false;
            dom.spinner.style.display = 'none';

            if (err.message === 'ALREADY_CLAIMED') {
                showStatusCard('fa-gift', 'var(--primary)', 'Already Claimed', 'You have already claimed your 1 free New Year gift service.', 'View My Orders', 'my-orders.html');
            } else if (err.message === 'OFFER_NOT_INITIALIZED') {
                dom.view.style.display = 'block';
                dom.err.textContent = 'Offer is not configured yet: create Firestore document promotions/new_year_2027 (isActive: true, maxLimit: 20, claimedCount: 0).';
                dom.err.style.display = 'block';
            } else if (err.message === 'PROMO_TYPE_ERROR') {
                dom.view.style.display = 'block';
                dom.err.textContent = 'Firestore setup error: in promotions/new_year_2027, claimedCount (0) and maxLimit (20) MUST be type "number", not "string" ("0" / "20").';
                dom.err.style.display = 'block';
            } else if (err.message === 'SLOTS_FULL') {
                showStatusCard('fa-users', 'var(--warning)', 'All 20 Slots Claimed', 'Sorry! All 20 New Year Gift slots were just claimed.', 'View Pricing', 'pricing.html');
            } else if (err.message === 'OFFER_EXPIRED') {
                showStatusCard('fa-clock', 'var(--danger)', 'Offer Expired', 'The New Year Gift offer ended on 3 Jan 2027.', 'View Pricing', 'pricing.html');
            } else if (err.message === 'OFFER_CLOSED') {
                showStatusCard('fa-pause-circle', 'var(--warning)', 'Offer Paused', 'The New Year Gift offer is currently paused.', 'View Pricing', 'pricing.html');
            } else if (err.code === 'auth/operation-not-allowed' || err.code === 'auth/admin-restricted-operation') {
                dom.view.style.display = 'block';
                dom.err.textContent = 'Anonymous sign-in is disabled in Firebase Auth. Enable it under Firebase Console → Authentication → Sign-in method → Anonymous.';
                dom.err.style.display = 'block';
            } else {
                dom.view.style.display = 'block';
                dom.err.textContent = `Could not confirm order (${err.code || 'error'}): ${err.message}`;
                dom.err.style.display = 'block';
            }
        }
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
            clearDraft();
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

    const checkOfferEligibility = async () => {
        try {
            const promoSnap = await state.db.collection('promotions').doc(OFFER_ID).get();
            const claimSnap = state.currentUser
                ? await state.db.collection('new_year_claims').doc(state.currentUser.uid).get()
                : null;

            if (claimSnap && claimSnap.exists) {
                const c = claimSnap.data();
                showStatusCard(
                    'fa-gift',
                    'var(--primary)',
                    'Gift Already Claimed',
                    `You already claimed Slot #${c.slotNumber || '—'} for your New Year Gift. Each user gets 1 free service.`,
                    'Go to My Orders',
                    'my-orders.html'
                );
                return false;
            }

            const promo = promoSnap.exists
                ? promoSnap.data()
                : { isActive: true, maxLimit: DEFAULT_OFFER_LIMIT, claimedCount: 0, expiresAt: DEFAULT_OFFER_EXPIRY_ISO };

            state.offerPromo = promo;
            const maxLimit = Number(promo.maxLimit) || DEFAULT_OFFER_LIMIT;
            const claimedCount = Math.max(0, Number(promo.claimedCount) || 0);
            const expiryDate = parseExpiry(promo.expiresAt);

            if (Date.now() > expiryDate.getTime()) {
                showStatusCard('fa-clock', 'var(--danger)', 'Offer Expired', 'The New Year Gift offer ended on 3 Jan 2027.', 'View Pricing', 'pricing.html');
                return false;
            }
            if (promo.isActive === false) {
                showStatusCard('fa-pause-circle', 'var(--warning)', 'Offer Paused', 'The New Year Gift offer is currently unavailable.', 'View Pricing', 'pricing.html');
                return false;
            }
            if (claimedCount >= maxLimit) {
                showStatusCard('fa-users', 'var(--warning)', 'All 20 Slots Claimed', 'Thank you for the amazing response! All 20 free New Year Gift slots have been claimed.', 'View Pricing', 'pricing.html');
                return false;
            }
            return true;
        } catch (err) {
            showStatusCard('fa-exclamation-triangle', 'var(--danger)', 'Unable to Verify Offer', `Please refresh and try again. (${err.message})`, 'Back to Pricing', 'pricing.html');
            return false;
        }
    };

    if (!firebase.apps.length) firebase.initializeApp(CONFIG.firebase);
    state.auth = firebase.auth();
    state.db = firebase.firestore();
    state.auth.onAuthStateChanged(async (user) => {
        if (state.isSubmitting) return;
        const params = new URLSearchParams(window.location.search);
        const tplId = params.get('template') || params.get('plan');
        const isNewYearOffer = tplId === 'new-year';

        // Allow New Year Offer without login (anonymous sign-in happens on Confirm Free Order)
        if (!user && !isNewYearOffer) {
            window.location.href = `login-customer.html?redirect=${encodeURIComponent(window.location.href)}`;
            return;
        }

        state.currentUser = user || null;
        if (!CONFIG.templates[tplId]) {
            dom.main.style.display = 'block';
            dom.main.innerHTML = `<div class="neu-card" style="padding:32px;text-align:center;"><h2>Invalid Template</h2><p>Please choose a valid template to continue.</p><a href="pricing.html" class="neu-btn primary" style="margin-top:16px;">Choose Template</a></div>`;
            return;
        }

        state.templateId = tplId;
        state.templateInfo = CONFIG.templates[tplId];
        state.isOfferMode = isNewYearOffer;

        if (state.isOfferMode) {
            const ok = await checkOfferEligibility();
            if (!ok) return;
        }

        state.basePrice = state.templateInfo.price;
        loadDraft();
        dom.main.style.display = 'block';
        updateSummary();
        renderQuestion();
    });
});
