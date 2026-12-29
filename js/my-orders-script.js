/**
 * @file Client Orders Dashboard — Real-Time Orders + Live Update Request Timeline
 * @author Mujtaba Alam
 * @version 7.0.0
 */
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

    const state = {
        db: null,
        auth: null,
        orders: [],
        updatesByOrder: new Map()
    };

    const escapeHTML = (str) => {
        const div = document.createElement('div');
        div.textContent = str == null ? '' : String(str);
        return div.innerHTML;
    };

    const formatCurrency = (amount = 0) => `₹${Number(amount).toLocaleString('en-IN')}`;

    const formatDate = (ts) => {
        if (!ts || typeof ts.toDate !== 'function') return 'Just now';
        return ts.toDate().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
    };

    const initFirebase = () => {
        try {
            if (!firebase.apps.length) firebase.initializeApp(FIREBASE_CONFIG);
            state.auth = firebase.auth();
            state.db = firebase.firestore();
            return true;
        } catch (err) {
            console.error('Firebase init failed:', err);
            if (DOM.pendingPlaceholder) {
                DOM.pendingPlaceholder.innerHTML = `<p class="status-error">Unable to connect to services. Please refresh.</p>`;
            }
            return false;
        }
    };

    // Real-time listeners for BOTH orders and update_requests
    const subscribeToUserData = (userId) => {
        state.db.collection('orders')
            .where('userId', '==', userId)
            .orderBy('createdAt', 'desc')
            .onSnapshot(
                (snapshot) => {
                    state.orders = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
                    renderAll();
                },
                (err) => {
                    console.error('Orders listener error:', err);
                    DOM.pendingPlaceholder.innerHTML = `<p class="status-error">Could not load your orders.</p>`;
                    DOM.completedPlaceholder.style.display = 'none';
                }
            );

        state.db.collection('update_requests')
            .where('userId', '==', userId)
            .onSnapshot(
                (snapshot) => {
                    const grouped = new Map();
                    const allUpdates = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));

                    // Sort newest first on client (avoids needing an extra composite index)
                    allUpdates.sort((a, b) => (b.requestedAt?.seconds || 0) - (a.requestedAt?.seconds || 0));

                    allUpdates.forEach((req) => {
                        if (!grouped.has(req.orderId)) grouped.set(req.orderId, []);
                        grouped.get(req.orderId).push(req);
                    });

                    state.updatesByOrder = grouped;
                    renderAll();
                },
                (err) => console.error('Update requests listener error:', err)
            );
    };

    const renderAll = () => {
        const pending = [];
        const completed = [];

        state.orders.forEach((order) => {
            if (order.status === 'Pending Payment') pending.push(order);
            else completed.push(order);
        });

        if (pending.length) {
            DOM.pendingContainer.innerHTML = pending.map(buildPendingCard).join('');
        } else {
            DOM.pendingContainer.innerHTML = `
                <div class="neu-card order-card">
                    <p>No pending orders. <a href="pricing.html">Start a new project</a>.</p>
                </div>`;
        }

        if (completed.length) {
            DOM.completedContainer.innerHTML = completed.map(buildCompletedCard).join('');
        } else {
            DOM.completedContainer.innerHTML = `
                <div class="neu-card order-card">
                    <p>Your active and completed projects will appear here.</p>
                </div>`;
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
                    <p><strong>Status:</strong> <span class="status-badge pending">${escapeHTML(order.status)}</span></p>
                </div>
                <div class="order-card-actions">
                    <button class="neu-btn primary small pay-now-btn" data-order-id="${safeId}">Pay Now</button>
                </div>
            </article>`;
    };

    // Renders the live 3-step timeline for each update request
    const buildUpdateTimelineHTML = (requests) => {
        if (!requests || !requests.length) return '';

        const itemsHTML = requests.map((req) => {
            const status = req.status || 'Pending Review';
            const isRejected = status === 'Rejected';
            const stepIndex = status === 'Completed' ? 2 : (status === 'In Progress' || status === 'Processing') ? 1 : 0;

            const stepper = isRejected
                ? `<div class="timeline-rejected"><i class="fas fa-times-circle"></i> Request Rejected</div>`
                : `
                <div class="update-stepper">
                    <div class="u-step ${stepIndex >= 0 ? 'done' : ''} ${stepIndex === 0 ? 'current' : ''}">
                        <span class="u-dot"></span><span class="u-label">Pending</span>
                    </div>
                    <div class="u-line ${stepIndex >= 1 ? 'done' : ''}"></div>
                    <div class="u-step ${stepIndex >= 1 ? 'done' : ''} ${stepIndex === 1 ? 'current' : ''}">
                        <span class="u-dot"></span><span class="u-label">In Progress</span>
                    </div>
                    <div class="u-line ${stepIndex >= 2 ? 'done' : ''}"></div>
                    <div class="u-step ${stepIndex >= 2 ? 'done' : ''} ${stepIndex === 2 ? 'current' : ''}">
                        <span class="u-dot"></span><span class="u-label">Completed</span>
                    </div>
                </div>`;

            return `
                <div class="update-timeline-item neu-inset">
                    <div class="update-item-top">
                        <span class="update-date"><i class="far fa-clock"></i> ${formatDate(req.requestedAt)}</span>
                        <span class="update-pill status-${status.toLowerCase().replace(/\s+/g, '-')}">${escapeHTML(status)}</span>
                    </div>
                    <p class="update-text">${escapeHTML(req.updateRequestText)}</p>
                    ${stepper}
                </div>`;
        }).join('');

        return `
            <div class="order-updates-history">
                <h4><i class="fas fa-stream"></i> Update Request Timeline (${requests.length})</h4>
                <div class="update-timeline-list">${itemsHTML}</div>
            </div>`;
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

        const requests = state.updatesByOrder.get(order.id) || [];
        const giftBadge = order.isFreeOffer
            ? ` <span class="status-badge gift"><i class="fas fa-gift"></i> New Year Gift${order.offerSlotNumber ? ` #${escapeHTML(order.offerSlotNumber)}` : ''}</span>`
            : '';

        return `
            <article class="neu-card order-card">
                <div class="order-card-info">
                    <h3>${escapeHTML(order.selectedTemplate || 'Custom Project')}${giftBadge}</h3>
                    <p><strong>Project ID:</strong> ${safeId}</p>
                    <p><strong>Status:</strong> <span class="status-badge ${order.status === 'Completed' ? 'completed' : 'active'}">${escapeHTML(order.status || 'In Progress')}</span></p>
                </div>
                <div class="order-card-actions">${actionMarkup}</div>

                <div class="update-form" id="update-form-${safeId}" style="display:none;">
                    <textarea class="neu-inset" placeholder="Describe the updates you need (min. 15 characters)..."></textarea>
                    <button class="neu-btn primary small submit-update-btn" data-order-id="${safeId}">Submit Request</button>
                    <p class="update-status-message" aria-live="polite"></p>
                </div>

                ${buildUpdateTimelineHTML(requests)}
            </article>`;
    };

    const handlePayNow = async (btn, orderId) => {
        btn.disabled = true;
        btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Loading...';
        try {
            const doc = await state.db.collection('orders').doc(orderId).get();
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
            await state.db.collection('update_requests').add({
                orderId,
                updateRequestText: text,
                requestedAt: firebase.firestore.FieldValue.serverTimestamp(),
                status: 'Pending Review',
                userId: state.auth.currentUser.uid
            });
            textarea.value = '';
            form.style.display = 'none';
            // Timeline updates automatically via onSnapshot!
        } catch (err) {
            console.error('Update request error:', err);
            statusEl.textContent = 'Failed to submit request. Please try again.';
            statusEl.className = 'update-status-message status-error';
        } finally {
            btn.disabled = false;
            btn.textContent = 'Submit Request';
        }
    };

    if (!initFirebase()) return;

    state.auth.onAuthStateChanged((user) => {
        if (user) {
            subscribeToUserData(user.uid);
        } else {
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