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

    // Dual-Store Affiliate Geo-Router (US Amazon.com vs India Amazon.in)
    function detectDefaultStore() {
        try {
            const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
            if (tz === 'Asia/Kolkata' || tz === 'Asia/Calcutta') return 'in';
            const lang = (navigator.language || (navigator.languages && navigator.languages[0]) || '');
            if (/-IN$/i.test(lang)) return 'in';
        } catch (e) {}
        return 'us';
    }

    function applyStore(store) {
        const target = (store === 'in') ? 'in' : 'us';
        const domain = (target === 'in') ? 'Amazon.in' : 'Amazon.com';
        document.querySelectorAll('a[data-us][data-in]').forEach(a => {
            a.href = (target === 'in') ? a.dataset.in : a.dataset.us;
            if (a.classList.contains('gear-btn') || a.classList.contains('quick-shop-cta')) {
                a.textContent = `Check on ${domain} \u2192`;
            } else if (a.classList.contains('btn-price')) {
                a.textContent = `${domain} \u2192`;
            }
        });
        document.querySelectorAll('.store-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.store === target);
        });
    }

    function bindStoreButtons(root) {
        (root || document).querySelectorAll('.store-btn').forEach(btn => {
            if (btn.dataset.bound === '1') return;
            btn.dataset.bound = '1';
            btn.addEventListener('click', () => {
                const chosen = btn.dataset.store;
                localStorage.setItem('setuploom_store', chosen);
                applyStore(chosen);
            });
        });
    }

    // Conversion upgrades on article pages
    if (articleBody) {
        // 1. Auto-inject Inline US/IN Store Switcher above the first product grid or BOM card
        if (!articleBody.querySelector('.inline-store-bar')) {
            const firstShop = articleBody.querySelector('.gear-grid, .bom-card, .tier-split');
            if (firstShop && firstShop.parentNode) {
                const bar = document.createElement('div');
                bar.className = 'inline-store-bar';
                bar.innerHTML =
                    '<div class="inline-store-label">Amazon Store:<span class="inline-store-sub">Auto-matched to your region</span></div>' +
                    '<div class="inline-store-pills" role="group" aria-label="Choose Amazon Store">' +
                    '<button type="button" class="store-btn" data-store="us">Amazon.com (US)</button>' +
                    '<button type="button" class="store-btn" data-store="in">Amazon.in (India)</button>' +
                    '</div>';
                firstShop.parentNode.insertBefore(bar, firstShop);
            }
        }

        // 2. Auto-inject above-the-fold Quick Shop box if not already present
        if (!articleBody.querySelector('.quick-shop')) {
            const seenUs = new Set();
            const picks = [];
            const candidates = articleBody.querySelectorAll('.gear-card a[data-us][data-in], .bom-card a[data-us][data-in], .tier-card a[data-us][data-in]');
            candidates.forEach(a => {
                if (picks.length >= 3) return;
                const us = a.dataset.us;
                const inn = a.dataset.in;
                if (!us || !inn || seenUs.has(us)) return;
                let name = '';
                const card = a.closest('.gear-card');
                if (card && card.querySelector('h4')) {
                    name = card.querySelector('h4').textContent.trim();
                } else {
                    const li = a.closest('li');
                    if (li) {
                        const txt = li.textContent.replace(/Check [^\u2192]+\u2192|Check Price|Amazon\.(com|in)/gi, '').trim();
                        name = txt.split(/[:\u2014-]/)[0].trim().slice(0, 48);
                    } else {
                        name = a.textContent.replace(/\u2192/g, '').trim();
                    }
                }
                if (!name) return;
                seenUs.add(us);
                picks.push({ name, us, in: inn });
            });

            if (picks.length >= 2) {
                const qs = document.createElement('section');
                qs.className = 'quick-shop';
                qs.setAttribute('aria-label', 'Quick Shop Top Picks');
                const itemsHtml = picks.map((p, idx) => {
                    const safeName = p.name.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
                    const badge = idx === 0 ? 'Top Pick' : (idx === 1 ? 'Popular Upgrade' : 'Essential');
                    return `<div class="quick-shop-item"><div><div class="quick-shop-note">${badge}</div><div class="quick-shop-name">${safeName}</div></div><a href="${p.us}" data-us="${p.us}" data-in="${p.in}" target="_blank" rel="nofollow sponsored noopener" class="quick-shop-cta">Check on Amazon.com &rarr;</a></div>`;
                }).join('');
                qs.innerHTML =
                    '<div class="quick-shop-head">' +
                    '<h3 class="quick-shop-title">Quick Shop: Top Picks in This Guide</h3>' +
                    '<span class="quick-shop-meta">US &amp; India Links</span>' +
                    '</div>' +
                    `<div class="quick-shop-grid">${itemsHtml}</div>`;
                const disclosure = articleBody.querySelector('.alert-box');
                if (disclosure && disclosure.parentNode) {
                    disclosure.insertAdjacentElement('afterend', qs);
                } else {
                    articleBody.insertBefore(qs, articleBody.firstChild);
                }
            }
        }

        // 3. Auto-inject Sticky Mobile Shop Bar
        const shopTarget = articleBody.querySelector('#kit-quick-shop, #bom, #zone-desk, .gear-grid, .bom-card, .quick-shop');
        if (shopTarget && sessionStorage.getItem('sl_bar_closed') !== '1') {
            if (!shopTarget.id) shopTarget.id = 'featured-gear';
            const mbar = document.createElement('div');
            mbar.className = 'mobile-shop-bar';
            mbar.innerHTML =
                `<a href="#${shopTarget.id}" class="mobile-shop-jump">Shop Featured Gear &darr;</a>` +
                '<div class="store-toggle" aria-label="Amazon Store Region">' +
                '<button type="button" class="store-btn" data-store="us">US</button>' +
                '<button type="button" class="store-btn" data-store="in">IN</button>' +
                '</div>' +
                '<button type="button" class="mobile-shop-close" aria-label="Dismiss">&times;</button>';
            document.body.appendChild(mbar);
            mbar.querySelector('.mobile-shop-close').addEventListener('click', () => {
                sessionStorage.setItem('sl_bar_closed', '1');
                mbar.classList.remove('visible');
            });
            window.addEventListener('scroll', () => {
                if (sessionStorage.getItem('sl_bar_closed') === '1') return;
                mbar.classList.toggle('visible', window.scrollY > 260);
            }, { passive: true });
        }
    }

    // Bind store switcher buttons & apply initial region
    bindStoreButtons(document);
    const savedStore = localStorage.getItem('setuploom_store') || detectDefaultStore();
    applyStore(savedStore);

    // Lightweight outbound affiliate click tracking (local + optional GA/Pinterest tags)
    document.addEventListener('click', (e) => {
        const link = e.target && e.target.closest ? e.target.closest('a[data-us][data-in]') : null;
        if (!link) return;
        try {
            const store = localStorage.getItem('setuploom_store') || detectDefaultStore();
            const payload = {
                href: link.href,
                store,
                page: location.pathname,
                ts: Date.now()
            };
            const log = JSON.parse(localStorage.getItem('setuploom_clicks') || '[]');
            log.push(payload);
            localStorage.setItem('setuploom_clicks', JSON.stringify(log.slice(-50)));
            if (typeof window.gtag === 'function') {
                window.gtag('event', 'affiliate_click', { link_url: payload.href, store: payload.store, page_path: payload.page });
            }
            if (typeof window.pintrk === 'function') {
                window.pintrk('track', 'lead', { lead_type: 'affiliate_click', event_id: String(payload.ts) });
            }
        } catch (err) {}
    });
});
