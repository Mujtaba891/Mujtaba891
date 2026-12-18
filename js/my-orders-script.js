'use strict';

document.addEventListener('DOMContentLoaded', () => {
    const FIREBASE_CONFIG = {
        apiKey: "AIzaSyCrimPYJOBcmx-ynWJ9g2GqjrT9ANsTrpg",
        authDomain: "mujtaba-alam.firebaseapp.com",
        projectId: "mujtaba-alam",
        storageBucket: "mujtaba-alam.appspot.com",
        messagingSenderId: "221609343134",
        appId: "1:221609343134:web:d64123479f43e6bc66638f"
    };

    const DOM = {
        pendingContainer: document.getElementById('pending-orders-container'),
        completedContainer: document.getElementById('completed-orders-container'),
        pendingPlaceholder: document.getElementById('loading-pending-placeholder'),
        completedPlaceholder: document.getElementById('loading-completed-placeholder'),
        mainContainer: document.querySelector('.my-orders-container')
    };

    let db, auth;
    const escapeHTML = (str) => { const div = document.createElement('div'); div.textContent = str == null ? '' : String(str); return div.innerHTML; };
    const formatCurrency = (amount = 0) => `₹${Number(amount).toLocaleString('en-IN')}`;

    const initFirebase = () => {
        try {
            if (!firebase.apps.length) firebase.initializeApp(FIREBASE_CONFIG);
            auth = firebase.auth();
            db = firebase.firestore();
            return true;
        } catch {
            if (DOM.pendingPlaceholder) DOM.pendingPlaceholder.innerHTML = `<p class="status-error">Unable to connect to services. Please refresh.</p>`;
            return false;
        }
    };

    const buildPendingCard = (order) => {
        const total = order.priceBreakdown?.totalPrice ?? order.estimatedPrice ?? 0;
        const safeId = escapeHTML(order.id);
        return `
            <article class="neu-card order-card">
                <div class="order-card-info">
                    <h3>${escapeHTML(order.selectedTemplate || 'Custom Project')}</h3>
                    <p><strong>Total Price:</strong> ${formatCurrency(total)}</p>
                    <p><strong>Status:</strong> <span class="status-badge pending">${escapeHTML(order.status || 'Pending Payment')}</span></p>
                </div>
                <div class="order-card-actions">
                    <button class="neu-btn primary small pay-now-btn" data-order-id="${safeId}">Pay Now</button>
                </div>
            </article>`;
    };

    const buildCompletedCard = (order) => {
        const safeId = escapeHTML(order.id);
        const ts = order.paymentDetails?.paidAt || order.createdAt;
        let isEligible = false;
        if (ts && typeof ts.toDate === 'function') {
            const oneYearLater = new Date(ts.toDate());
            oneYearLater.setFullYear(oneYearLater.getFullYear() + 1);
            isEligible = new Date() < oneYearLater;
        }
        const actionMarkup = isEligible
            ? `<button class="neu-btn small request-update-btn" data-order-id="${safeId}">Request Update</button>`
            : `<button class="neu-btn small" disabled>Request Update</button><p class="disabled-reason">1-year free update window ended.</p>`;

        return `
            <article class="neu-card order-card">
                <div class="order-card-info">
                    <h3>${escapeHTML(order.selectedTemplate || 'Custom Project')}</h3>
                    <p><strong>Project ID:</strong> ${safeId}</p>
                    <p><strong>Status:</strong> <span class="status-badge ${order.status === 'Completed' ? 'completed' : 'active'}">${escapeHTML(order.status || 'In Progress')}</span></p>
                </div>
                <div class="order-card-actions">${actionMarkup}</div>
                <div class="update-form" id="update-form-${safeId}" style="display:none;">
                    <textarea class="neu-inset" placeholder="Describe the updates you need (min. 15 characters)..."></textarea>
                    <button class="neu-btn primary small submit-update-btn" data-order-id="${safeId}">Submit Request</button>
                    <p class="update-status-message" aria-live="polite"></p>
                </div>
            </article>`;
    };

    const fetchUserOrders = async (userId) => {
        try {
            const snapshot = await db.collection('orders').where('userId', '==', userId).orderBy('createdAt', 'desc').get();
            const pending = [], completed = [];
            snapshot.forEach((doc) => {
                const order = { id: doc.id, ...doc.data() };
                if (order.status === 'Pending Payment') pending.push(order);
                else completed.push(order);
            });
            if (pending.length) DOM.pendingContainer.innerHTML = pending.map(buildPendingCard).join('');
            else DOM.pendingPlaceholder.innerHTML = `<p>No pending orders. <a href="pricing.html">Start a new project</a>.</p>`;
            if (completed.length) DOM.completedContainer.innerHTML = completed.map(buildCompletedCard).join('');
            else DOM.completedPlaceholder.innerHTML = `<p>Your active and completed projects will appear here.</p>`;
        } catch {
            DOM.pendingPlaceholder.innerHTML = `<p class="status-error">Could not load your orders. Please try again later.</p>`;
            DOM.completedPlaceholder.style.display = 'none';
        }
    };

    const handlePayNow = async (btn, orderId) => {
        btn.disabled = true;
        btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Loading...';
        try {
            const doc = await db.collection('orders').doc(orderId).get();
            if (!doc.exists) throw new Error('Order not found.');
            const data = doc.data();
            localStorage.setItem('checkoutData', JSON.stringify({
                price: data.priceBreakdown?.totalPrice ?? data.estimatedPrice ?? 0,
                orderId,
                summary: [{ question: 'Project', text: data.selectedTemplate || 'Custom Project' }],
                contact: data.contactDetails || {}
            }));
            window.location.href = 'checkout.html';
        } catch (err) {
            alert(`Unable to start checkout: ${err.message}`);
            btn.disabled = false;
            btn.textContent = 'Pay Now';
        }
    };

    const handleSubmitUpdate = async (btn, orderId) => {
        const form = document.getElementById(`update-form-${orderId}`);
        if (!form) return;
        const textarea = form.querySelector('textarea');
        const statusEl = form.querySelector('.update-status-message');
        const text = textarea.value.trim();
        if (text.length < 15) {
            statusEl.textContent = 'Please provide at least 15 characters describing the update.';
            statusEl.className = 'update-status-message status-error';
            return;
        }
        btn.disabled = true;
        btn.textContent = 'Submitting...';
        try {
            await db.collection('update_requests').add({
                orderId, updateRequestText: text,
                requestedAt: firebase.firestore.FieldValue.serverTimestamp(),
                status: 'Pending Review', userId: auth.currentUser.uid
            });
            statusEl.textContent = 'Update request submitted successfully!';
            statusEl.className = 'update-status-message status-success';
            textarea.disabled = true;
            btn.textContent = 'Submitted';
        } catch {
            statusEl.textContent = 'Failed to submit request. Please try again.';
            statusEl.className = 'update-status-message status-error';
            btn.disabled = false;
            btn.textContent = 'Submit Request';
        }
    };

    if (!initFirebase()) return;
    auth.onAuthStateChanged((user) => {
        if (user) fetchUserOrders(user.uid);
        else {
            DOM.pendingPlaceholder.innerHTML = `<p>Please <a href="login-customer.html?redirect=my-orders.html">login or create an account</a> to view your orders.</p>`;
            DOM.completedPlaceholder.style.display = 'none';
        }
    });

    DOM.mainContainer?.addEventListener('click', (e) => {
        const btn = e.target.closest('button');
        const orderId = btn?.dataset.orderId;
        if (!btn || !orderId) return;
        if (btn.classList.contains('pay-now-btn')) handlePayNow(btn, orderId);
        if (btn.classList.contains('request-update-btn')) {
            const form = document.getElementById(`update-form-${orderId}`);
            if (form) form.style.display = form.style.display === 'block' ? 'none' : 'block';
        }
        if (btn.classList.contains('submit-update-btn')) handleSubmitUpdate(btn, orderId);
    });
});
