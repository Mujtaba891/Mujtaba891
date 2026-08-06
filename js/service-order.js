'use strict';

document.addEventListener('DOMContentLoaded', () => {
    const CONFIG = {
        firebase: { apiKey: 'AIzaSyCrimPYJOBcmx-ynWJ9g2GqjrT9ANsTrpg', authDomain: 'mujtaba-alam.firebaseapp.com', projectId: 'mujtaba-alam', storageBucket: 'mujtaba-alam.appspot.com', messagingSenderId: '221609343134', appId: '1:221609343134:web:d64123479f43e6bc66638f' },
        services: {
            'graphic-design': { name: 'Graphic Design', basePrice: 2499, intro: 'Order professional graphics for campaigns, social media, presentations, and more.' },
            'ai-video-production': { name: 'AI Video Production', basePrice: 4999, intro: 'Order an AI-powered promotional, explainer, product, or social-media video.' },
            'brand-identity': { name: 'Brand Identity', basePrice: 6999, intro: 'Build a clear, memorable brand with a coordinated visual direction.' },
            'logo-design': { name: 'Logo Design', basePrice: 1999, intro: 'Order a distinctive, versatile logo for your business or project.' },
            'visual-design': { name: 'Visual Design', basePrice: 2999, intro: 'Order a cohesive set of visual assets for your digital presence.' }
        },
        packages: { starter: { label: 'Starter', multiplier: 1 }, professional: { label: 'Professional', multiplier: 1.5 }, premium: { label: 'Premium', multiplier: 2 } }
    };

    const dom = {
        app: document.getElementById('service-order-app'), form: document.getElementById('service-order-form'), fields: document.getElementById('service-form-fields'), title: document.getElementById('service-title'), intro: document.getElementById('service-intro'), error: document.getElementById('service-order-error'), submit: document.getElementById('service-order-submit'), payLater: document.getElementById('service-order-pay-later'), spinner: document.getElementById('loading-spinner'), summaryService: document.getElementById('summary-service'), summaryPackage: document.getElementById('summary-package'), summaryPrice: document.getElementById('summary-price')
    };
    let db, currentUser, service;

    const price = () => Math.round(service.basePrice * CONFIG.packages[document.querySelector('input[name="package"]:checked')?.value || 'starter'].multiplier);
    const money = value => `₹${Number(value).toLocaleString('en-IN')}`;

    function render() {
        dom.title.textContent = `Order ${service.name}`;
        dom.intro.textContent = service.intro;
        dom.summaryService.textContent = service.name;
        dom.fields.innerHTML = `
            <input class="full-width-input" id="project-name" required placeholder="Business or project name *">
            <textarea class="full-width-input" id="project-brief" rows="5" required placeholder="Tell me about your project, audience, and what you need *"></textarea>
            <p class="section-subtitle">Choose a package</p>
            ${Object.entries(CONFIG.packages).map(([id, item]) => `<label><input type="radio" name="package" value="${id}" ${id === 'starter' ? 'checked' : ''}><div class="option-label">${item.label}<br><small>${money(Math.round(service.basePrice * item.multiplier))}</small></div></label>`).join('')}
            <input class="full-width-input" id="deadline" type="date" aria-label="Preferred delivery date">
            <input class="full-width-input" id="style" placeholder="Preferred style, colors, references, or links (optional)">
            <textarea class="full-width-input" id="deliverables" rows="3" placeholder="Required deliverables or formats (optional)"></textarea>
            <div class="contact-form-grid">
                <input id="contact-name" required placeholder="Your full name *" value="${escapeHtml(currentUser.displayName || '')}">
                <input id="contact-email" type="email" required placeholder="Your email *" value="${escapeHtml(currentUser.email || '')}">
                <input id="contact-whatsapp" required placeholder="Your WhatsApp number *">
            </div>`;
        dom.fields.querySelectorAll('input[name="package"]').forEach(input => input.addEventListener('change', updateSummary));
        updateSummary();
    }

    function updateSummary() {
        const selected = document.querySelector('input[name="package"]:checked')?.value || 'starter';
        dom.summaryPackage.textContent = CONFIG.packages[selected].label;
        dom.summaryPrice.textContent = money(price());
    }

    function escapeHtml(value) { const node = document.createElement('span'); node.textContent = value; return node.innerHTML; }
    function showError(message) { dom.error.textContent = message; dom.error.style.display = 'block'; }

    async function saveOrder(action) {
        const name = document.getElementById('contact-name').value.trim();
        const email = document.getElementById('contact-email').value.trim();
        const whatsapp = document.getElementById('contact-whatsapp').value.trim();
        const projectName = document.getElementById('project-name').value.trim();
        const brief = document.getElementById('project-brief').value.trim();
        if (!name || !email || !whatsapp || !projectName || !brief) return showError('Please complete all required fields.');
        if (!/^\S+@\S+\.\S+$/.test(email)) return showError('Please enter a valid email address.');

        dom.error.style.display = 'none'; dom.app.style.display = 'none'; dom.spinner.style.display = 'block';
        const packageId = document.querySelector('input[name="package"]:checked').value;
        const totalPrice = price();
        const answers = { projectName, brief, package: CONFIG.packages[packageId].label, preferredDeadline: document.getElementById('deadline').value, styleReferences: document.getElementById('style').value.trim(), deliverables: document.getElementById('deliverables').value.trim() };
        const order = {
            userId: currentUser.uid, userEmail: currentUser.email, contactDetails: { name, email, whatsapp },
            selectedTemplate: service.name, templateId: `service-${new URLSearchParams(window.location.search).get('service')}`,
            orderType: 'creative-service', serviceId: new URLSearchParams(window.location.search).get('service'),
            fullCustomizations: answers, priceBreakdown: { basePrice: service.basePrice, package: CONFIG.packages[packageId].label, totalPrice },
            status: 'Pending Payment', createdAt: firebase.firestore.FieldValue.serverTimestamp()
        };
        try {
            const doc = await db.collection('orders').add(order);
            if (action === 'checkout') {
                localStorage.setItem('checkoutData', JSON.stringify({ price: totalPrice, orderId: doc.id, summary: [{ question: 'Service', text: `${service.name} — ${CONFIG.packages[packageId].label}` }], contact: order.contactDetails }));
                window.location.href = 'checkout.html';
            } else {
                window.location.href = 'my-orders.html';
            }
        } catch (error) {
            console.error('Service order:', error); dom.spinner.style.display = 'none'; dom.app.style.display = 'block'; showError(`Unable to save your order: ${error.message}`);
        }
    }

    function initialise() {
        const serviceId = new URLSearchParams(window.location.search).get('service');
        service = CONFIG.services[serviceId];
        if (!service) { window.location.replace('services.html'); return; }
        if (!firebase.apps.length) firebase.initializeApp(CONFIG.firebase);
        db = firebase.firestore();
        firebase.auth().onAuthStateChanged(user => {
            if (!user) { window.location.href = `login-customer.html?redirect=${encodeURIComponent(window.location.href)}`; return; }
            currentUser = user; dom.app.style.display = 'block'; render();
        });
        dom.form.addEventListener('submit', event => { event.preventDefault(); saveOrder('checkout'); });
        dom.payLater.addEventListener('click', () => saveOrder('save'));
    }
    initialise();
});
