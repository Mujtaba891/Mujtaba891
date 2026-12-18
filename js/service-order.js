'use strict';

document.addEventListener('DOMContentLoaded', () => {
    const serviceId = new URLSearchParams(window.location.search).get('service');
    if (serviceId === 'ai-video-production') {
        window.location.replace('https://influxra.vercel.app/');
        return;
    }

    const CONFIG = {
        firebase: {
            apiKey: 'AIzaSyCrimPYJOBcmx-ynWJ9g2GqjrT9ANsTrpg',
            authDomain: 'mujtaba-alam.firebaseapp.com',
            projectId: 'mujtaba-alam',
            storageBucket: 'mujtaba-alam.appspot.com',
            messagingSenderId: '221609343134',
            appId: '1:221609343134:web:d64123479f43e6bc66638f'
        },
        services: {
            'brand-identity': { name: 'Brand Identity', basePrice: 6999, intro: 'Build a cohesive visual identity with colors, typography, and brand guidelines.' },
            'logo-design': { name: 'Logo Design', basePrice: 1999, intro: 'Order a versatile, memorable logo engineered for digital and print.' },
            'graphic-design': { name: 'Graphic Design', basePrice: 2499, intro: 'High-impact graphics for launches, social campaigns, and presentations.' },
            'visual-design': { name: 'Visual Design', basePrice: 2999, intro: 'Polished visual systems and marketing assets for your brand.' }
        },
        packages: {
            starter: { label: 'Starter', multiplier: 1 },
            professional: { label: 'Professional', multiplier: 1.5 },
            premium: { label: 'Premium', multiplier: 2 }
        }
    };

    const service = CONFIG.services[serviceId];
    if (!service) { window.location.replace('services.html'); return; }

    const dom = {
        app: document.getElementById('service-order-app'),
        form: document.getElementById('service-order-form'),
        fields: document.getElementById('service-form-fields'),
        title: document.getElementById('service-title'),
        intro: document.getElementById('service-intro'),
        error: document.getElementById('service-order-error'),
        payLater: document.getElementById('service-order-pay-later'),
        spinner: document.getElementById('loading-spinner'),
        summaryService: document.getElementById('summary-service'),
        summaryPackage: document.getElementById('summary-package'),
        summaryPrice: document.getElementById('summary-price')
    };

    let db, currentUser;
    const money = (v) => `₹${Number(v).toLocaleString('en-IN')}`;
    const escapeHtml = (v) => { const s = document.createElement('span'); s.textContent = v || ''; return s.innerHTML; };
    const getSelectedPkg = () => document.querySelector('input[name="package"]:checked')?.value || 'starter';
    const calcPrice = () => Math.round(service.basePrice * CONFIG.packages[getSelectedPkg()].multiplier);

    const updateSummary = () => {
        dom.summaryPackage.textContent = CONFIG.packages[getSelectedPkg()].label;
        dom.summaryPrice.textContent = money(calcPrice());
    };

    const render = () => {
        dom.title.textContent = `Order ${service.name}`;
        dom.intro.textContent = service.intro;
        dom.summaryService.textContent = service.name;
        dom.fields.innerHTML = `
            <input class="full-width-input neu-inset" id="project-name" required placeholder="Business or project name *">
            <textarea class="full-width-input neu-inset" id="project-brief" rows="4" required placeholder="Describe your project, goals, and audience *"></textarea>
            <p class="section-sub">Select a package</p>
            ${Object.entries(CONFIG.packages).map(([id, item]) => `
                <label>
                    <input type="radio" name="package" value="${id}" ${id === 'starter' ? 'checked' : ''}>
                    <div class="option-label neu-card">${item.label}<br><small>${money(Math.round(service.basePrice * item.multiplier))}</small></div>
                </label>`).join('')}
            <input class="full-width-input neu-inset" id="deadline" type="date" aria-label="Preferred delivery date">
            <input class="full-width-input neu-inset" id="style" placeholder="Preferred style, colors, or reference links (optional)">
            <textarea class="full-width-input neu-inset" id="deliverables" rows="3" placeholder="Required deliverables or formats (optional)"></textarea>
            <div class="contact-form-grid">
                <input class="neu-inset" id="contact-name" required placeholder="Full Name *" value="${escapeHtml(currentUser.displayName)}">
                <input class="neu-inset" id="contact-email" type="email" required placeholder="Email *" value="${escapeHtml(currentUser.email)}">
                <input class="neu-inset" id="contact-whatsapp" required placeholder="WhatsApp Number *">
            </div>`;
        dom.fields.querySelectorAll('input[name="package"]').forEach((el) => el.addEventListener('change', updateSummary));
        updateSummary();
    };

    const saveOrder = async (action) => {
        const name = document.getElementById('contact-name').value.trim();
        const email = document.getElementById('contact-email').value.trim();
        const whatsapp = document.getElementById('contact-whatsapp').value.trim();
        const projectName = document.getElementById('project-name').value.trim();
        const brief = document.getElementById('project-brief').value.trim();
        if (!name || !email || !whatsapp || !projectName || !brief) {
            dom.error.textContent = 'Please complete all required fields.';
            dom.error.style.display = 'block';
            return;
        }

        dom.error.style.display = 'none';
        dom.app.style.display = 'none';
        dom.spinner.style.display = 'block';

        const pkgId = getSelectedPkg();
        const totalPrice = calcPrice();
        const order = {
            userId: currentUser.uid, userEmail: currentUser.email,
            contactDetails: { name, email, whatsapp },
            selectedTemplate: service.name, templateId: `service-${serviceId}`,
            orderType: 'creative-service', serviceId,
            fullCustomizations: {
                projectName, brief, package: CONFIG.packages[pkgId].label,
                preferredDeadline: document.getElementById('deadline').value,
                styleReferences: document.getElementById('style').value.trim(),
                deliverables: document.getElementById('deliverables').value.trim()
            },
            priceBreakdown: { basePrice: service.basePrice, package: CONFIG.packages[pkgId].label, totalPrice },
            status: 'Pending Payment',
            createdAt: firebase.firestore.FieldValue.serverTimestamp()
        };

        try {
            const doc = await db.collection('orders').add(order);
            if (action === 'checkout') {
                localStorage.setItem('checkoutData', JSON.stringify({
                    price: totalPrice, orderId: doc.id,
                    summary: [{ question: 'Service', text: `${service.name} — ${CONFIG.packages[pkgId].label}` }],
                    contact: order.contactDetails
                }));
                window.location.href = 'checkout.html';
            } else { window.location.href = 'my-orders.html'; }
        } catch (err) {
            dom.spinner.style.display = 'none';
            dom.app.style.display = 'block';
            dom.error.textContent = `Unable to save order: ${err.message}`;
            dom.error.style.display = 'block';
        }
    };

    if (!firebase.apps.length) firebase.initializeApp(CONFIG.firebase);
    db = firebase.firestore();
    firebase.auth().onAuthStateChanged((user) => {
        if (!user) { window.location.href = `login-customer.html?redirect=${encodeURIComponent(window.location.href)}`; return; }
        currentUser = user;
        dom.app.style.display = 'block';
        render();
    });
    dom.form.addEventListener('submit', (e) => { e.preventDefault(); saveOrder('checkout'); });
    dom.payLater.addEventListener('click', () => saveOrder('save'));
});
