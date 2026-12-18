'use strict';

document.addEventListener('DOMContentLoaded', () => {
    const body = document.body;

    // 1. Mobile Glass Drawer
    const setupMobileDrawer = () => {
        const hamburger = document.querySelector('.hamburger');
        const drawer = document.querySelector('.mobile-drawer');
        const closeBtn = document.querySelector('.close-drawer');
        const backdrop = document.querySelector('.drawer-backdrop');
        const navLinks = document.querySelectorAll('.nav-mobile a');
        if (!hamburger || !drawer) return;

        const toggleDrawer = (open) => {
            drawer.classList.toggle('active', open);
            backdrop?.classList.toggle('active', open);
            hamburger.setAttribute('aria-expanded', String(open));
            drawer.setAttribute('aria-hidden', String(!open));
            body.style.overflow = open ? 'hidden' : '';
        };

        hamburger.addEventListener('click', (e) => {
            e.stopPropagation();
            toggleDrawer(!drawer.classList.contains('active'));
        });
        closeBtn?.addEventListener('click', () => toggleDrawer(false));
        backdrop?.addEventListener('click', () => toggleDrawer(false));
        navLinks.forEach((link) => link.addEventListener('click', () => toggleDrawer(false)));
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && drawer.classList.contains('active')) toggleDrawer(false);
        });
    };

    // 2. Floating Header Scroll State
    const setupHeaderScroll = () => {
        const header = document.querySelector('.site-header');
        if (!header) return;
        const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 24);
        window.addEventListener('scroll', onScroll, { passive: true });
        onScroll();
    };

    // 3. Hero Rotating Headlines with Different Animations Each Cycle
    const setupHeroRotator = () => {
        const el = document.getElementById('hero-rotator');
        if (!el) return;

        const slides = [
            { html: 'Founder &amp; <span class="gradient-text">AI Engineer.</span>', anim: 'anim-slide-up' },
            { html: 'AI Developer &amp; <span class="gradient-text">Researcher.</span>', anim: 'anim-flip-3d' },
            { html: 'Architecting <span class="gradient-text">Agentic AI.</span>', anim: 'anim-blur-in' },
            { html: 'Building <span class="gradient-text">MD Colab &amp; Influxra.</span>', anim: 'anim-zoom-glide' }
        ];
        const animClasses = ['anim-slide-up', 'anim-flip-3d', 'anim-blur-in', 'anim-zoom-glide'];
        let idx = 0;

        setInterval(() => {
            idx = (idx + 1) % slides.length;
            el.classList.remove(...animClasses);
            void el.offsetWidth; // trigger reflow for fresh animation
            el.innerHTML = slides[idx].html;
            el.classList.add(slides[idx].anim);
        }, 3200);
    };

    // 4. Mobile & Scroll Image Morph (shrinks, becomes circular with animated boundary, recedes to background)
    const setupProfileScrollMorph = () => {
        const card = document.getElementById('hero-profile-card');
        const morph = document.getElementById('hero-profile-morph');
        if (!card || !morph) return;

        const updateMorph = () => {
            const y = window.scrollY;
            const progress = Math.min(1, Math.max(0, y / 280));
            const isMobile = window.innerWidth <= 900;

            if (isMobile && progress > 0.05) {
                morph.classList.add('morph-active');
                const scale = 1 - progress * 0.42;
                const radius = 22 + progress * 28; // -> 50% circle
                const opacity = 1 - progress * 0.72;
                const translateY = progress * 45;
                card.style.transform = `translateY(${translateY}px) scale(${scale})`;
                card.style.opacity = String(opacity);
                morph.style.borderRadius = `${radius}%`;
            } else {
                morph.classList.remove('morph-active');
                card.style.transform = '';
                card.style.opacity = '';
                morph.style.borderRadius = '';
            }
        };

        window.addEventListener('scroll', updateMorph, { passive: true });
        window.addEventListener('resize', updateMorph);
        updateMorph();
    };

    // 5. 3D Perspective Tilt on Cards
    const setup3DTilt = () => {
        if (window.matchMedia('(pointer: coarse)').matches) return;
        const cards = document.querySelectorAll('.tilt-3d');
        cards.forEach((card) => {
            card.addEventListener('mousemove', (e) => {
                const rect = card.getBoundingClientRect();
                const x = (e.clientX - rect.left) / rect.width - 0.5;
                const y = (e.clientY - rect.top) / rect.height - 0.5;
                card.style.transform = `perspective(900px) rotateX(${(-y * 7).toFixed(2)}deg) rotateY(${(x * 7).toFixed(2)}deg) translateY(-4px)`;
            });
            card.addEventListener('mouseleave', () => {
                card.style.transform = '';
            });
        });
    };

    // 6. Scroll Reveal Animations (Glide / Show)
    const setupScrollAnimations = () => {
        const targets = document.querySelectorAll('.animate-on-scroll');
        if (!targets.length) return;
        if (!('IntersectionObserver' in window)) {
            targets.forEach((el) => el.classList.add('visible'));
            return;
        }
        const observer = new IntersectionObserver((entries, obs) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                const delay = Number(entry.target.dataset.delay || 0);
                if (delay > 0) entry.target.style.transitionDelay = `${delay}ms`;
                entry.target.classList.add('visible');
                obs.unobserve(entry.target);
            });
        }, { threshold: 0.12, rootMargin: '0px 0px -30px 0px' });
        targets.forEach((el) => observer.observe(el));
    };

    // 7. FAQ Accordion
    const setupFaqAccordion = () => {
        const questions = document.querySelectorAll('.faq-question');
        if (!questions.length) return;
        questions.forEach((btn) => {
            btn.addEventListener('click', () => {
                const isOpen = btn.getAttribute('aria-expanded') === 'true';
                const answer = btn.nextElementSibling;
                questions.forEach((other) => {
                    if (other !== btn) {
                        other.setAttribute('aria-expanded', 'false');
                        other.classList.remove('active');
                        if (other.nextElementSibling) other.nextElementSibling.style.maxHeight = null;
                    }
                });
                btn.setAttribute('aria-expanded', String(!isOpen));
                btn.classList.toggle('active', !isOpen);
                if (answer) answer.style.maxHeight = !isOpen ? `${answer.scrollHeight}px` : null;
            });
        });
    };

    // 8. Projects Filter
    const setupProjectFilters = () => {
        const filterBtns = document.querySelectorAll('.filter-btn');
        const cards = document.querySelectorAll('.project-card[data-category]');
        if (!filterBtns.length || !cards.length) return;
        filterBtns.forEach((btn) => {
            btn.addEventListener('click', () => {
                const filter = btn.dataset.filter;
                filterBtns.forEach((b) => b.classList.remove('active'));
                btn.classList.add('active');
                cards.forEach((card) => {
                    card.style.display = (filter === 'all' || card.dataset.category === filter) ? '' : 'none';
                });
            });
        });
    };

    setupMobileDrawer();
    setupHeaderScroll();
    setupHeroRotator();
    setupProfileScrollMorph();
    setup3DTilt();
    setupScrollAnimations();
    setupFaqAccordion();
    setupProjectFilters();
});
