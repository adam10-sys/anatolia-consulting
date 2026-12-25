/* ============================================================
   ANATOLIA CONSULTING — SCRIPTS
   ============================================================ */

/* ---------- 1. ANNÉE DYNAMIQUE ---------- */
(function () {
    document.querySelectorAll('#year').forEach(el => {
        el.textContent = new Date().getFullYear();
    });
})();

/* ---------- 2. MENU BURGER ---------- */
(function () {
    const burger   = document.querySelector('.burger');
    const navBar   = document.querySelector('.nav-bar');
    const overlay  = document.querySelector('.nav-overlay');
    const navLinks = document.querySelectorAll('.nav-links a');
    const body     = document.body;

    if (!burger || !navBar) return;

    function toggleMenu(open) {
        const shouldOpen = open !== undefined ? open : !navBar.classList.contains('active');
        navBar.classList.toggle('active', shouldOpen);
        burger.classList.toggle('active', shouldOpen);
        if (overlay) overlay.classList.toggle('active', shouldOpen);
        body.classList.toggle('menu-open', shouldOpen);
        burger.setAttribute('aria-expanded', shouldOpen);
    }

    burger.addEventListener('click', () => toggleMenu());
    burger.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            toggleMenu();
        }
    });

    if (overlay) overlay.addEventListener('click', () => toggleMenu(false));
    navLinks.forEach(link => link.addEventListener('click', () => toggleMenu(false)));

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && navBar.classList.contains('active')) toggleMenu(false);
    });

    window.addEventListener('resize', () => {
        if (window.innerWidth > 1024 && navBar.classList.contains('active')) toggleMenu(false);
    });
})();

/* ---------- 3. HEADER SCROLL ---------- */
(function () {
    const header = document.querySelector('.header');
    if (!header) return;

    const onScroll = () => {
        header.classList.toggle('scrolled', window.scrollY > 30);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
})();

/* ---------- 4. REVEAL AU SCROLL ---------- */
(function () {
    const elements = document.querySelectorAll('.reveal');
    if (!elements.length) return;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        elements.forEach(el => el.classList.add('is-visible'));
        return;
    }

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12, rootMargin: '0px 0px -80px 0px' });

    elements.forEach(el => observer.observe(el));
})();

/* ---------- 5. COMPTEURS STATS ---------- */
(function () {
    const nums = document.querySelectorAll('.stat-num');
    if (!nums.length) return;

    const animate = (el) => {
        const target = parseInt(el.dataset.target, 10);
        const suffix = el.dataset.suffix || '';
        const text   = el.dataset.text;

        if (text) { el.textContent = text; return; }
        if (isNaN(target)) return;

        const duration = 1500;
        const t0 = performance.now();

        const step = (now) => {
            const p = Math.min((now - t0) / duration, 1);
            const eased = 1 - Math.pow(1 - p, 3);
            el.textContent = Math.floor(eased * target) + suffix;
            if (p < 1) requestAnimationFrame(step);
            else el.textContent = target + suffix;
        };

        requestAnimationFrame(step);
    };

    const obs = new IntersectionObserver((entries) => {
        entries.forEach(e => {
            if (e.isIntersecting) {
                animate(e.target);
                obs.unobserve(e.target);
            }
        });
    }, { threshold: 0.5 });

    nums.forEach(n => obs.observe(n));
})();

/* ---------- 6. PARALLAXE HERO ---------- */
(function () {
    const img = document.querySelector('.hero-media img');
    if (!img) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let ticking = false;

    const update = () => {
        const y = window.scrollY;
        if (y < window.innerHeight) {
            img.style.transform = `scale(1.08) translateY(${y * 0.25}px)`;
        }
        ticking = false;
    };

    window.addEventListener('scroll', () => {
        if (!ticking) {
            requestAnimationFrame(update);
            ticking = true;
        }
    }, { passive: true });
})();

/* ---------- 7. CARROUSEL SERVICES ---------- */
(function () {
    const scroller = document.getElementById('service-scroll');
    const progress = document.querySelector('.scroll-progress');
    const hint     = document.getElementById('scroll-hint');
    const section  = document.querySelector('.service');

    if (!scroller || !progress) return;

    function updateProgress() {
        const maxScroll = scroller.scrollWidth - scroller.clientWidth;
        const ratio = maxScroll > 0 ? scroller.scrollLeft / maxScroll : 0;
        progress.style.width = (ratio * 100) + '%';
        if (hint) {
            if (ratio > 0.95) hint.classList.add('hidden');
            else hint.classList.remove('hidden');
        }
    }

    scroller.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress);
    updateProgress();

    let autoTimer = null;
    let isPaused = false;
    let isUserScrolling = false;
    let direction = 1;
    const SPEED = 0.8;

    function autoScroll() {
        if (isPaused || isUserScrolling) return;
        const maxScroll = scroller.scrollWidth - scroller.clientWidth;
        if (maxScroll <= 0) return;
        if (scroller.scrollLeft >= maxScroll - 1) direction = -1;
        else if (scroller.scrollLeft <= 0) direction = 1;
        scroller.scrollLeft += SPEED * direction;
        updateProgress();
    }

    function startAutoScroll() {
        stopAutoScroll();
        autoTimer = setInterval(autoScroll, 16);
    }

    function stopAutoScroll() {
        if (autoTimer) { clearInterval(autoTimer); autoTimer = null; }
    }

    if (section) {
        section.addEventListener('mouseenter', () => { isPaused = true; });
        section.addEventListener('mouseleave', () => { isPaused = false; });
        section.addEventListener('touchstart', () => { isPaused = true; }, { passive: true });
        section.addEventListener('touchend',   () => { isPaused = false; }, { passive: true });
    }

    let scrollTimeout;
    scroller.addEventListener('scroll', () => {
        isUserScrolling = true;
        clearTimeout(scrollTimeout);
        scrollTimeout = setTimeout(() => { isUserScrolling = false; }, 200);
    }, { passive: true });

    if (hint) {
        hint.addEventListener('click', () => {
            const card = scroller.querySelector('.s-card');
            if (!card) return;
            const step = card.offsetWidth + 24;
            scroller.scrollBy({ left: step, behavior: 'smooth' });
        });
    }

    document.addEventListener('visibilitychange', () => {
        if (document.hidden) stopAutoScroll();
        else startAutoScroll();
    });

    startAutoScroll();
})();

/* ---------- 8. LIEN NAV ACTIF ---------- */
(function () {
    const path = window.location.pathname.split('/').pop() || 'index.html';
    const links = document.querySelectorAll('.nav-links a');

    links.forEach(link => {
        const href = link.getAttribute('href') || '';
        if (href === path) link.classList.add('active');
    });
})();

/* ---------- 9. SMOOTH SCROLL avec offset header ---------- */
(function () {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const targetId = this.getAttribute('href');
            if (targetId === '#' || targetId.length < 2) return;

            const target = document.querySelector(targetId);
            if (!target) return;

            e.preventDefault();

            const headerH = document.querySelector('.header')?.offsetHeight || 80;
            const top = target.getBoundingClientRect().top + window.scrollY - headerH - 10;

            window.scrollTo({ top, behavior: 'smooth' });
        });
    });
})();