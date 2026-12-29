'use strict';

document.addEventListener('DOMContentLoaded', () => {
    const OFFER_ID = 'new_year_2027';
    const DEFAULT_MAX_LIMIT = 20;
    const DEFAULT_EXPIRY_ISO = '2027-01-03T23:59:59+05:30';

    const FIREBASE_CONFIG = {
        apiKey: 'AIzaSyCrimPYJOBcmx-ynWJ9g2GqjrT9ANsTrpg',
        authDomain: 'mujtaba-alam.firebaseapp.com',
        projectId: 'mujtaba-alam',
        storageBucket: 'mujtaba-alam.appspot.com',
        messagingSenderId: '221609343134',
        appId: '1:221609343134:web:d64123479f43e6bc66638f'
    };

    const card = document.getElementById('new-year-offer-card');
    const badge = document.getElementById('ny-offer-badge');
    const expiryEl = document.getElementById('ny-offer-expiry');
    const slotsText = document.getElementById('ny-slots-text');
    const slotsCount = document.getElementById('ny-slots-count');
    const slotsFill = document.getElementById('ny-slots-fill');
    const cta = document.getElementById('ny-offer-cta');

    if (!card || !cta) return;

    const parseExpiry = (val) => {
        if (!val) return new Date(DEFAULT_EXPIRY_ISO);
        if (typeof val.toDate === 'function') return val.toDate();
        const parsed = new Date(val);
        return Number.isNaN(parsed.getTime()) ? new Date(DEFAULT_EXPIRY_ISO) : parsed;
    };

    const disableCTA = (label, statusText, badgeText) => {
        card.classList.add('offer-closed');
        cta.classList.add('disabled');
        cta.setAttribute('aria-disabled', 'true');
        cta.removeAttribute('href');
        cta.innerHTML = `<i class="fas fa-lock"></i> ${label}`;
        if (slotsText) slotsText.textContent = statusText;
        if (badge && badgeText) badge.innerHTML = `<i class="fas fa-clock"></i> ${badgeText}`;
    };

    const applyPromoState = (promo) => {
        const maxLimit = Number(promo?.maxLimit) || DEFAULT_MAX_LIMIT;
        const claimedCount = Math.max(0, Number(promo?.claimedCount) || 0);
        const remaining = Math.max(0, maxLimit - claimedCount);
        const isActive = promo ? promo.isActive === true : true;
        const expiryDate = parseExpiry(promo?.expiresAt);
        const isExpired = Date.now() > expiryDate.getTime();
        const pct = Math.min(100, Math.round((claimedCount / maxLimit) * 100));

        if (slotsCount) slotsCount.textContent = `${claimedCount} / ${maxLimit}`;
        if (slotsFill) slotsFill.style.width = `${pct}%`;
        if (expiryEl) {
            expiryEl.innerHTML = `<i class="far fa-clock"></i> Ends ${expiryDate.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}`;
        }

        if (isExpired) {
            disableCTA('Offer Expired', 'Offer ended on 3 Jan 2027', 'Offer Ended');
        } else if (claimedCount >= maxLimit) {
            disableCTA('All 20 Slots Claimed', 'Sold out — 0 slots left', '20 / 20 Claimed');
        } else if (!isActive) {
            disableCTA('Offer Paused', 'Currently unavailable', 'Offer Paused');
        } else {
            card.classList.remove('offer-closed');
            cta.classList.remove('disabled');
            cta.removeAttribute('aria-disabled');
            cta.setAttribute('href', 'order.html?plan=new-year');
            cta.innerHTML = '<i class="fas fa-gift"></i> Claim Free Gift';
            if (slotsText) slotsText.textContent = `${remaining} slot${remaining === 1 ? '' : 's'} remaining`;
            if (badge) badge.innerHTML = `<i class="fas fa-gift"></i> New Year Gift · ${remaining} Left`;
        }
    };

    // Fallback check even if Firestore doc hasn't been created yet
    applyPromoState({
        isActive: true,
        maxLimit: DEFAULT_MAX_LIMIT,
        claimedCount: 0,
        expiresAt: DEFAULT_EXPIRY_ISO
    });

    try {
        if (typeof firebase === 'undefined') return;
        if (!firebase.apps.length) firebase.initializeApp(FIREBASE_CONFIG);
        const db = firebase.firestore();
        db.collection('promotions').doc(OFFER_ID).onSnapshot(
            (snap) => {
                if (snap.exists) {
                    applyPromoState(snap.data());
                } else {
                    applyPromoState({
                        isActive: true,
                        maxLimit: DEFAULT_MAX_LIMIT,
                        claimedCount: 0,
                        expiresAt: DEFAULT_EXPIRY_ISO
                    });
                }
            },
            () => {
                if (slotsText) slotsText.textContent = 'Limited to first 20 users';
            }
        );
    } catch {
        if (slotsText) slotsText.textContent = 'Limited to first 20 users';
    }
});
