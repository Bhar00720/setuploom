document.addEventListener('DOMContentLoaded', () => {
    const toggle = document.getElementById('navToggle');
    const links = document.getElementById('navLinks');
    if (toggle && links) {
        toggle.addEventListener('click', () => {
            links.classList.toggle('open');
        });
    }

    // Category filter on blog.html
    const filterBtns = document.querySelectorAll('.filter-btn');
    const cards = document.querySelectorAll('.article-card[data-category]');
    if (filterBtns.length && cards.length) {
        filterBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                filterBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                const cat = btn.dataset.filter;
                cards.forEach(card => {
                    card.style.display = (cat === 'all' || card.dataset.category === cat) ? 'flex' : 'none';
                });
            });
        });
    }

    // Reading progress bar on article pages
    const articleBody = document.querySelector('.article-body');
    if (articleBody) {
        const bar = document.createElement('div');
        bar.className = 'read-progress';
        document.body.appendChild(bar);
        window.addEventListener('scroll', () => {
            const rect = articleBody.getBoundingClientRect();
            const total = articleBody.offsetHeight - window.innerHeight * 0.6;
            const scrolled = Math.max(0, -rect.top + 90);
            const pct = total > 0 ? Math.min(100, (scrolled / total) * 100) : 0;
            bar.style.width = pct.toFixed(1) + '%';
        }, { passive: true });
    }
});
