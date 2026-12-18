'use strict';

document.addEventListener('DOMContentLoaded', () => {
    const firebaseConfig = {
        apiKey: "AIzaSyCrimPYJOBcmx-ynWJ9g2GqjrT9ANsTrpg",
        authDomain: "mujtaba-alam.firebaseapp.com",
        projectId: "mujtaba-alam",
        storageBucket: "mujtaba-alam.appspot.com",
        messagingSenderId: "221609343134",
        appId: "1:221609343134:web:d64123479f43e6bc66638f"
    };

    if (typeof firebase !== 'undefined' && !firebase.apps.length) {
        firebase.initializeApp(firebaseConfig);
    }
    const db = typeof firebase !== 'undefined' ? firebase.firestore() : null;

    const contactForm = document.getElementById('contact-form');
    const formStatus = document.getElementById('form-status');
    if (!contactForm || !formStatus) return;

    const COOLDOWN_MS = 60_000;

    contactForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const lastSent = Number(sessionStorage.getItem('lastContactSubmit') || 0);
        if (Date.now() - lastSent < COOLDOWN_MS) {
            formStatus.textContent = 'Please wait a minute before sending another message.';
            formStatus.className = 'form-status status-error';
            return;
        }

        const name = contactForm.querySelector('input[name="name"]').value.trim();
        const email = contactForm.querySelector('input[name="email"]').value.trim();
        const message = contactForm.querySelector('textarea[name="message"]').value.trim();
        const submitBtn = contactForm.querySelector('button[type="submit"]');

        if (!name || !/^\S+@\S+\.\S+$/.test(email) || message.length < 10) {
            formStatus.textContent = 'Please enter a valid name, email, and a message (min. 10 characters).';
            formStatus.className = 'form-status status-error';
            return;
        }

        if (!db) {
            formStatus.textContent = 'Service temporarily unavailable. Please email mujtabaalam010@gmail.com directly.';
            formStatus.className = 'form-status status-error';
            return;
        }

        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
        formStatus.textContent = '';

        try {
            await db.collection('contact_messages').add({
                name, email, message, source: 'portfolio-2026',
                timestamp: firebase.firestore.FieldValue.serverTimestamp()
            });
            sessionStorage.setItem('lastContactSubmit', String(Date.now()));
            formStatus.textContent = 'Message sent! I will get back to you shortly.';
            formStatus.className = 'form-status status-success';
            contactForm.reset();
        } catch {
            formStatus.textContent = 'Could not send message. Please try again or email directly.';
            formStatus.className = 'form-status status-error';
        } finally {
            submitBtn.disabled = false;
            submitBtn.innerHTML = 'Send Message <i class="fas fa-paper-plane"></i>';
        }
    });
});
