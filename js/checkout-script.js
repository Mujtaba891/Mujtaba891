/**
 * @file Checkout Page — Razorpay Integration, Auth-Aware Coupon Validation & XSS-Safe Rendering
 * @author Mujtaba Alam
 * @version 8.1.0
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

    const state = {
        db: null,
        auth: null,
        basePrice: 0,
        finalPrice: 0,
        appliedCoupon: null,
        checkoutData: null,
        razorpayApiKey: null
    };

    const UI = {
        summaryList: document.getElementById('order-summary-list'),
        subtotalPrice: document.getElementById('checkout-subtotal-price'),
        totalPrice: document.getElementById('checkout-total-price'),
        discountDisplay: document.getElementById('discount-display'),
        discountAmount: document.getElementById('checkout-discount-amount'),
        payButton: document.getElementById('rzp-button'),
        couponInput: document.getElementById('coupon-code-input'),
        applyCouponBtn: document.getElementById('apply-coupon-btn'),
        couponStatus: document.getElementById('coupon-status')
    };

    const escapeHTML = (str) => {
        const div = document.createElement('div');
        div.textContent = str == null ? '' : String(str);
        return div.innerHTML;
    };

    const formatCurrency = (amount) => `₹${Math.round(Number(amount || 0)).toLocaleString('en-IN')}`;

    const initFirebase = () => {
        try {
            if (!firebase.apps.length) firebase.initializeApp(FIREBASE_CONFIG);
            state.auth = firebase.auth();
            state.db = firebase.firestore();
            return true;
        } catch (err) {
            console.error('Firebase init failed:', err);
            return false;
        }
    };

    const showPageMessage = (titleHTML, message, btnText, btnLink) => {
        document.body.innerHTML = `
            <main class="container section-pad" style="max-width:560px;margin:80px auto;text-align:center;">
                <div class="glass-panel" style="padding:40px;border-radius:28px;">
                    <h2>${titleHTML}</h2>
                    <p style="margin:16px 0 28px;">${escapeHTML(message)}</p>
                    <a href="${escapeHTML(btnLink)}" class="neu-btn primary">${escapeHTML(btnText)}</a>
                </div>
            </main>`;
    };

    const loadCheckoutData = () => {
        try {
            const raw = localStorage.getItem('checkoutData');
            if (!raw) return false;
            const parsed = JSON.parse(raw);
            if (!parsed || typeof parsed.price !== 'number' || !parsed.orderId) return false;
            state.checkoutData = parsed;
            return true;
        } catch {
            return false;
        }
    };

    const updatePriceUI = () => {
        let discount = 0;
        if (state.appliedCoupon) {
            const val = Number(state.appliedCoupon.value) || 0;
            discount = state.appliedCoupon.type === 'percentage'
                ? (state.basePrice * val) / 100
                : val;
        }

        state.finalPrice = Math.max(0, Math.round(state.basePrice - discount));
        UI.subtotalPrice.textContent = formatCurrency(state.basePrice);
        UI.totalPrice.textContent = formatCurrency(state.finalPrice);

        if (discount > 0) {
            UI.discountAmount.textContent = `- ${formatCurrency(discount)}`;
            UI.discountDisplay.style.display = 'flex';
        } else {
            UI.discountDisplay.style.display = 'none';
        }
    };

    const renderOrderSummary = () => {
        const { price, summary = [] } = state.checkoutData;
        state.basePrice = price;
        state.finalPrice = price;

        UI.summaryList.innerHTML = summary
            .map((item) => `<div><span>${escapeHTML(item.question)}</span><strong>${escapeHTML(item.text)}</strong></div>`)
            .join('');

        updatePriceUI();
    };

    const handleApplyCoupon = async () => {
        const rawCode = UI.couponInput.value.trim();
        const upperCode = rawCode.toUpperCase();

        if (!upperCode) {
            UI.couponStatus.textContent = 'Please enter a coupon code.';
            UI.couponStatus.className = 'coupon-status error';
            return;
        }

        UI.applyCouponBtn.disabled = true;
        UI.couponStatus.textContent = 'Validating...';
        UI.couponStatus.className = 'coupon-status';

        try {
            // 1. Check uppercase match (standard)
            let snap = await state.db.collection('coupons').where('code', '==', upperCode).limit(1).get();

            // 2. Fallback to exact user input in case coupon was saved in lowercase/mixed-case
            if (snap.empty && rawCode !== upperCode) {
                snap = await state.db.collection('coupons').where('code', '==', rawCode).limit(1).get();
            }

            if (snap.empty) {
                state.appliedCoupon = null;
                UI.couponStatus.textContent = 'Invalid coupon code.';
                UI.couponStatus.className = 'coupon-status error';
            } else {
                const coupon = snap.docs[0].data();
                if (coupon.isActive === true) {
                    state.appliedCoupon = {
                        code: coupon.code,
                        type: coupon.type,
                        value: Number(coupon.value) || 0,
                        isActive: true
                    };
                    UI.couponStatus.textContent = `Applied '${coupon.code}' successfully.`;
                    UI.couponStatus.className = 'coupon-status success';
                    UI.couponInput.disabled = true;
                    UI.applyCouponBtn.textContent = 'Remove';
                } else {
                    state.appliedCoupon = null;
                    UI.couponStatus.textContent = 'This coupon is no longer active.';
                    UI.couponStatus.className = 'coupon-status error';
                }
            }
        } catch (err) {
            console.error('Coupon validation error:', err);
            UI.couponStatus.textContent = `Error: ${err.code || 'Could not validate coupon.'}`;
            UI.couponStatus.className = 'coupon-status error';
        } finally {
            updatePriceUI();
            UI.applyCouponBtn.disabled = false;
        }
    };

    const handleRemoveCoupon = () => {
        state.appliedCoupon = null;
        UI.couponInput.disabled = false;
        UI.couponInput.value = '';
        UI.applyCouponBtn.textContent = 'Apply';
        UI.couponStatus.textContent = 'Coupon removed.';
        UI.couponStatus.className = 'coupon-status';
        updatePriceUI();
    };

    const updateOrderAfterPayment = async (paymentResponse) => {
        const payload = {
            status: 'In Progress',
            paymentDetails: {
                paymentId: paymentResponse.razorpay_payment_id,
                gateway: 'Razorpay',
                paidAt: firebase.firestore.FieldValue.serverTimestamp()
            }
        };

        if (state.appliedCoupon) {
            payload.finalPrice = state.finalPrice;
            payload.appliedCoupon = {
                code: state.appliedCoupon.code,
                type: state.appliedCoupon.type,
                value: state.appliedCoupon.value
            };
        }

        try {
            await state.db.collection('orders').doc(state.checkoutData.orderId).update(payload);
        } catch (err) {
            console.error('Order status update failed:', err);
            alert('Payment succeeded, but order status sync failed. Please share your Payment ID with support.');
        }
    };

    const fetchRazorpayKey = async () => {
        try {
            const doc = await state.db.collection('settings').doc('api_keys').get();
            return doc.exists ? doc.data().razorpayKeyId || null : null;
        } catch (err) {
            console.error('Razorpay key fetch error:', err);
            return null;
        }
    };

    const bindPaymentButton = () => {
        UI.payButton.addEventListener('click', () => {
            if (typeof Razorpay === 'undefined') {
                alert('Payment gateway failed to load. Please refresh and try again.');
                return;
            }

            const data = state.checkoutData;
            const rzp = new Razorpay({
                key: state.razorpayApiKey,
                amount: state.finalPrice * 100,
                currency: 'INR',
                name: 'Mujtaba Alam',
                description: `Payment for ${data.summary?.[0]?.text || 'Project'}`,
                handler: async (response) => {
                    UI.payButton.disabled = true;
                    UI.payButton.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing...';
                    await updateOrderAfterPayment(response);
                    localStorage.removeItem('checkoutData');
                    showPageMessage(
                        '<i class="fas fa-check-circle" style="color: var(--success-color);"></i> Payment Confirmed',
                        'Your project is now in progress. You can track updates anytime from My Orders.',
                        'Go to My Orders',
                        'my-orders.html'
                    );
                },
                prefill: {
                    name: data.contact?.name || '',
                    email: data.contact?.email || '',
                    contact: data.contact?.whatsapp || ''
                },
                notes: { firebase_order_id: data.orderId },
                theme: { color: '#2563EB' }
            });

            rzp.on('payment.failed', (res) => alert(`Payment failed: ${res.error.description}`));
            rzp.open();
        });
    };

    const initPageAfterAuth = async () => {
        if (!loadCheckoutData()) {
            showPageMessage('No Active Order', 'Your checkout session is empty. Choose a plan to get started.', 'View Pricing', 'pricing.html');
            return;
        }

        renderOrderSummary();

        state.razorpayApiKey = await fetchRazorpayKey();
        if (state.razorpayApiKey) {
            bindPaymentButton();
        } else {
            UI.payButton.disabled = true;
            UI.payButton.innerHTML = '<i class="fas fa-times-circle"></i> Payments Unavailable';
        }

        UI.applyCouponBtn?.addEventListener('click', () => {
            state.appliedCoupon ? handleRemoveCoupon() : handleApplyCoupon();
        });

        UI.couponInput?.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                if (!state.appliedCoupon) handleApplyCoupon();
            }
        });
    };

    if (!initFirebase()) {
        UI.payButton.disabled = true;
        return;
    }

    // Wait for Firebase Auth state so Firestore rules recognize the logged-in user
    let initialized = false;
    state.auth.onAuthStateChanged(() => {
        if (!initialized) {
            initialized = true;
            initPageAfterAuth();
        }
    });
});