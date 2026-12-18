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

    if (!firebase.apps.length) firebase.initializeApp(firebaseConfig);
    const auth = firebase.auth();
    const loginForm = document.getElementById('login-form');
    const signupForm = document.getElementById('signup-form');
    const loginError = document.getElementById('login-error');
    const signupError = document.getElementById('signup-error');
    const loginContainer = document.getElementById('login-form-container');
    const signupContainer = document.getElementById('signup-form-container');

    const getSafeRedirect = () => {
        const raw = new URLSearchParams(window.location.search).get('redirect') || 'my-orders.html';
        try {
            const parsed = new URL(raw, window.location.origin);
            return parsed.origin === window.location.origin ? parsed.href : 'my-orders.html';
        } catch {
            return 'my-orders.html';
        }
    };
    const redirectUrl = getSafeRedirect();

    loginForm?.addEventListener('submit', async (e) => {
        e.preventDefault();
        loginError.textContent = '';
        try {
            await auth.signInWithEmailAndPassword(
                document.getElementById('login-email').value.trim(),
                document.getElementById('login-password').value
            );
            window.location.href = redirectUrl;
        } catch (err) { loginError.textContent = err.message; }
    });

    signupForm?.addEventListener('submit', async (e) => {
        e.preventDefault();
        signupError.textContent = '';
        try {
            await auth.createUserWithEmailAndPassword(
                document.getElementById('signup-email').value.trim(),
                document.getElementById('signup-password').value
            );
            window.location.href = redirectUrl;
        } catch (err) { signupError.textContent = err.message; }
    });

    document.getElementById('show-signup')?.addEventListener('click', (e) => {
        e.preventDefault();
        loginContainer.style.display = 'none';
        signupContainer.style.display = 'block';
    });
    document.getElementById('show-login')?.addEventListener('click', (e) => {
        e.preventDefault();
        signupContainer.style.display = 'none';
        loginContainer.style.display = 'block';
    });
});
