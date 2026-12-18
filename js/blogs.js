/**
 * @file Blogs & Engineering Logs — Cards linking directly to Article Globe
 * Add new articles to the BLOG_POSTS array below; they render automatically.
 */
'use strict';

const BLOG_POSTS = [
    {
        title: "Introducing Thaaw Browser: A New Approach to Privacy-First Browsing",
        excerpt: "Why we built Thaaw Browser under MD Colab — strict site isolation, zero-latency ad neutralization, and a clean user-controlled browsing experience.",
        tag: "Open Source • Technology",
        date: "Nov 9, 2026",
        url: "https://articleglobe.vercel.app/article/cq1ATx8eFytcpgDrJsCx"
    },
    {
        title: "Building MD Colab & Zainin AI: Architecting an Ecosystem from Scratch",
        excerpt: "Engineering notes on designing multiplayer browser workspaces, serverless AI pipelines, and lightweight full-stack architectures.",
        tag: "AI Engineering • MD Colab",
        date: "2026",
        url: "https://articleglobemd.vercel.app/profile/mujtabaalam"
    },
    {
        title: "Spatial Journalism on the Web with Article Globe & Three.js",
        excerpt: "How we combined React 19, TypeScript, and 3D WebGL globes to make open publishing interactive and geographically grounded.",
        tag: "Spatial Web • Research",
        date: "2026",
        url: "https://articleglobemd.vercel.app/profile/mujtabaalam"
    }
];

document.addEventListener('DOMContentLoaded', () => {
    const grid = document.getElementById('blogs-grid');
    if (!grid) return;

    const esc = (s) => {
        const d = document.createElement('div');
        d.textContent = s || '';
        return d.innerHTML;
    };

    grid.innerHTML = BLOG_POSTS.map((post, i) => `
        <a href="${esc(post.url)}" target="_blank" rel="noopener noreferrer" class="bento-card ${i % 2 === 1 ? 'glass-panel' : 'neu-card'} tilt-3d blog-card">
            <div class="bento-top">
                <span class="tag ${i % 2 === 1 ? 'neu-inset' : 'glass-panel'}">${esc(post.tag)}</span>
                <i class="fas fa-arrow-up-right-from-square card-arrow"></i>
            </div>
            <h3>${esc(post.title)}</h3>
            <p>${esc(post.excerpt)}</p>
            <div class="blog-card-foot">
                <span class="blog-date">${esc(post.date)}</span>
                <span class="inline-cta" style="padding-top:0;">Read on Article Globe <i class="fas fa-arrow-right"></i></span>
            </div>
        </a>
    `).join('');
});
