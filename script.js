/**
 * LA ROUTE DES VINS - Immersive Experience
 * Touch-friendly, gesture-based navigation
 */

(function() {
    'use strict';

    // State
    const state = {
        currentSection: 0,
        totalSections: 6,
        isLoading: true,
        menuOpen: false,
        isScrolling: false
    };

    // DOM Elements
    const elements = {
        loader: document.getElementById('introLoader'),
        mainContainer: document.getElementById('mainContainer'),
        dotNav: document.getElementById('dotNav'),
        dots: document.querySelectorAll('.dot'),
        menuFab: document.getElementById('menuFab'),
        fullscreenMenu: document.getElementById('fullscreenMenu'),
        menuLinks: document.querySelectorAll('.menu-link'),
        panels: document.querySelectorAll('.panel'),
        progressFill: document.querySelector('.progress-fill'),
        wineCarousel: document.getElementById('wineCarousel'),
        carouselTrack: document.querySelector('.carousel-track'),
        carouselDots: document.querySelectorAll('.carousel-dot'),
        carouselPrev: document.querySelector('.carousel-btn.prev'),
        carouselNext: document.querySelector('.carousel-btn.next'),
        newsletterForm: document.getElementById('newsletterForm')
    };

    // Initialize
    function init() {
        setupLoader();
        setupNavigation();
        setupMenu();
        setupScrollObserver();
        setupCarousel();
        setupForms();
        setupGotoButtons();

        // Initial panel visibility
        elements.panels[0].classList.add('visible');
    }

    // =====================================================
    // LOADER
    // =====================================================
    function setupLoader() {
        window.addEventListener('load', () => {
            setTimeout(() => {
                elements.loader.classList.add('hidden');
                state.isLoading = false;
                document.body.style.overflow = '';

                // Animate first panel
                animateHeroEntrance();
            }, 2000);
        });
    }

    function animateHeroEntrance() {
        // Words are animated via CSS, this handles any additional entrance logic
        const heroPanel = elements.panels[0];
        heroPanel.classList.add('visible');
    }

    // =====================================================
    // DOT NAVIGATION
    // =====================================================
    function setupNavigation() {
        elements.dots.forEach((dot, index) => {
            dot.addEventListener('click', () => {
                scrollToSection(index);
            });
        });

        // Update dots on scroll
        updateProgressBar();
    }

    function updateActiveDot(index) {
        elements.dots.forEach((dot, i) => {
            dot.classList.toggle('active', i === index);
        });
    }

    function scrollToSection(index) {
        if (state.isScrolling || index === state.currentSection) return;

        state.isScrolling = true;
        state.currentSection = index;

        const targetPanel = elements.panels[index];

        targetPanel.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
        });

        updateActiveDot(index);

        setTimeout(() => {
            state.isScrolling = false;
        }, 800);
    }

    // =====================================================
    // MENU
    // =====================================================
    function setupMenu() {
        elements.menuFab.addEventListener('click', toggleMenu);

        elements.menuLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const sectionIndex = parseInt(link.dataset.goto);
                closeMenu();
                setTimeout(() => scrollToSection(sectionIndex), 300);
            });
        });

        // Close menu on escape
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && state.menuOpen) {
                closeMenu();
            }
        });
    }

    function toggleMenu() {
        state.menuOpen = !state.menuOpen;
        elements.menuFab.classList.toggle('active', state.menuOpen);
        elements.fullscreenMenu.classList.toggle('active', state.menuOpen);
        document.body.style.overflow = state.menuOpen ? 'hidden' : '';
    }

    function closeMenu() {
        state.menuOpen = false;
        elements.menuFab.classList.remove('active');
        elements.fullscreenMenu.classList.remove('active');
        document.body.style.overflow = '';
    }

    // =====================================================
    // SCROLL OBSERVER
    // =====================================================
    function setupScrollObserver() {
        const observerOptions = {
            root: null,
            rootMargin: '-40% 0px -40% 0px',
            threshold: 0
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const index = parseInt(entry.target.dataset.index);
                    state.currentSection = index;
                    updateActiveDot(index);
                    entry.target.classList.add('visible');
                }
            });
        }, observerOptions);

        elements.panels.forEach(panel => {
            observer.observe(panel);
        });

        // Progress bar on scroll
        window.addEventListener('scroll', updateProgressBar, { passive: true });
    }

    function updateProgressBar() {
        const scrollTop = window.scrollY;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const progress = (scrollTop / docHeight) * 100;

        if (elements.progressFill) {
            elements.progressFill.style.width = `${progress}%`;
        }
    }

    // =====================================================
    // WINE CAROUSEL
    // =====================================================
    function setupCarousel() {
        if (!elements.carouselTrack) return;

        let currentSlide = 0;
        const cards = elements.carouselTrack.querySelectorAll('.wine-card');
        const totalSlides = cards.length;

        // Touch/swipe support
        let startX = 0;
        let isDragging = false;

        elements.carouselTrack.addEventListener('touchstart', (e) => {
            startX = e.touches[0].clientX;
            isDragging = true;
        }, { passive: true });

        elements.carouselTrack.addEventListener('touchend', (e) => {
            if (!isDragging) return;

            const endX = e.changedTouches[0].clientX;
            const diff = startX - endX;

            if (Math.abs(diff) > 50) {
                if (diff > 0 && currentSlide < totalSlides - 1) {
                    currentSlide++;
                } else if (diff < 0 && currentSlide > 0) {
                    currentSlide--;
                }
                scrollToCard(currentSlide);
            }

            isDragging = false;
        }, { passive: true });

        // Scroll snap detection
        elements.carouselTrack.addEventListener('scroll', debounce(() => {
            const scrollLeft = elements.carouselTrack.scrollLeft;
            const cardWidth = cards[0].offsetWidth + 24; // including gap
            currentSlide = Math.round(scrollLeft / cardWidth);
            updateCarouselDots(currentSlide);
        }, 100), { passive: true });

        // Button controls
        if (elements.carouselPrev) {
            elements.carouselPrev.addEventListener('click', () => {
                if (currentSlide > 0) {
                    currentSlide--;
                    scrollToCard(currentSlide);
                }
            });
        }

        if (elements.carouselNext) {
            elements.carouselNext.addEventListener('click', () => {
                if (currentSlide < totalSlides - 1) {
                    currentSlide++;
                    scrollToCard(currentSlide);
                }
            });
        }

        function scrollToCard(index) {
            const card = cards[index];
            if (card) {
                card.scrollIntoView({
                    behavior: 'smooth',
                    block: 'nearest',
                    inline: 'center'
                });
                updateCarouselDots(index);
            }
        }

        function updateCarouselDots(index) {
            elements.carouselDots.forEach((dot, i) => {
                dot.classList.toggle('active', i === index);
            });
        }
    }

    // =====================================================
    // FORMS
    // =====================================================
    function setupForms() {
        if (elements.newsletterForm) {
            elements.newsletterForm.addEventListener('submit', handleNewsletterSubmit);
        }
    }

    function handleNewsletterSubmit(e) {
        e.preventDefault();

        const input = e.target.querySelector('input[type="email"]');
        const button = e.target.querySelector('button');

        // Simple validation
        if (!input.value || !input.value.includes('@')) {
            shakeElement(input);
            return;
        }

        // Show loading state
        button.innerHTML = '<span class="loading-spinner"></span>';
        button.disabled = true;

        // Simulate submission
        setTimeout(() => {
            showToast('Merci ! Vous êtes inscrit à notre newsletter.');
            input.value = '';
            button.innerHTML = '<svg viewBox="0 0 24 24"><path d="M5 12h14M12 5l7 7-7 7"/></svg>';
            button.disabled = false;
        }, 1000);
    }

    // =====================================================
    // GOTO BUTTONS
    // =====================================================
    function setupGotoButtons() {
        document.querySelectorAll('[data-goto]').forEach(button => {
            button.addEventListener('click', (e) => {
                if (button.tagName === 'A' && button.href.startsWith('tel:')) return;

                e.preventDefault();
                const sectionIndex = parseInt(button.dataset.goto);
                scrollToSection(sectionIndex);
            });
        });
    }

    // =====================================================
    // UTILITIES
    // =====================================================
    function debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }

    function shakeElement(element) {
        element.style.animation = 'shake 0.5s ease';
        setTimeout(() => {
            element.style.animation = '';
        }, 500);
    }

    function showToast(message) {
        // Remove existing toast
        const existing = document.querySelector('.toast');
        if (existing) existing.remove();

        const toast = document.createElement('div');
        toast.className = 'toast';
        toast.textContent = message;
        toast.style.cssText = `
            position: fixed;
            bottom: 100px;
            left: 50%;
            transform: translateX(-50%) translateY(20px);
            background: #C9A961;
            color: #151515;
            padding: 16px 24px;
            border-radius: 12px;
            font-size: 0.9rem;
            font-weight: 500;
            z-index: 10000;
            opacity: 0;
            transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
            box-shadow: 0 10px 40px rgba(0,0,0,0.3);
        `;

        document.body.appendChild(toast);

        // Animate in
        requestAnimationFrame(() => {
            toast.style.opacity = '1';
            toast.style.transform = 'translateX(-50%) translateY(0)';
        });

        // Auto remove
        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transform = 'translateX(-50%) translateY(20px)';
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    }

    // Add shake animation
    const style = document.createElement('style');
    style.textContent = `
        @keyframes shake {
            0%, 100% { transform: translateX(0); }
            25% { transform: translateX(-10px); }
            75% { transform: translateX(10px); }
        }

        .loading-spinner {
            display: inline-block;
            width: 20px;
            height: 20px;
            border: 2px solid #C9A961;
            border-radius: 50%;
            border-top-color: transparent;
            animation: spin 0.8s linear infinite;
        }

        @keyframes spin {
            to { transform: rotate(360deg); }
        }
    `;
    document.head.appendChild(style);

    // =====================================================
    // PARALLAX & VISUAL EFFECTS
    // =====================================================
    function setupParallaxEffects() {
        const orbs = document.querySelectorAll('.gradient-orb');

        window.addEventListener('scroll', () => {
            const scrollY = window.scrollY;

            orbs.forEach((orb, index) => {
                const speed = 0.05 + (index * 0.02);
                const yPos = scrollY * speed;
                orb.style.transform = `translateY(${yPos}px)`;
            });
        }, { passive: true });
    }

    // Touch ripple effect for buttons
    function setupRippleEffect() {
        document.querySelectorAll('.btn-primary, .btn-ghost, .carousel-btn').forEach(btn => {
            btn.addEventListener('click', function(e) {
                const rect = this.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;

                const ripple = document.createElement('span');
                ripple.style.cssText = `
                    position: absolute;
                    width: 0;
                    height: 0;
                    background: rgba(255,255,255,0.3);
                    border-radius: 50%;
                    transform: translate(-50%, -50%);
                    left: ${x}px;
                    top: ${y}px;
                    animation: ripple 0.6s ease-out;
                    pointer-events: none;
                `;

                this.style.position = 'relative';
                this.style.overflow = 'hidden';
                this.appendChild(ripple);

                setTimeout(() => ripple.remove(), 600);
            });
        });

        // Add ripple animation
        const rippleStyle = document.createElement('style');
        rippleStyle.textContent = `
            @keyframes ripple {
                to {
                    width: 300px;
                    height: 300px;
                    opacity: 0;
                }
            }
        `;
        document.head.appendChild(rippleStyle);
    }

    // Image lazy loading with fade-in
    function setupLazyLoading() {
        const images = document.querySelectorAll('img[src]');

        images.forEach(img => {
            img.style.opacity = '0';
            img.style.transition = 'opacity 0.5s ease';

            if (img.complete) {
                img.style.opacity = '1';
            } else {
                img.addEventListener('load', () => {
                    img.style.opacity = '1';
                });
            }
        });
    }

    // =====================================================
    // KEYBOARD NAVIGATION
    // =====================================================
    function setupKeyboardNav() {
        document.addEventListener('keydown', (e) => {
            if (state.menuOpen) return;

            switch(e.key) {
                case 'ArrowDown':
                case 'PageDown':
                    e.preventDefault();
                    if (state.currentSection < state.totalSections - 1) {
                        scrollToSection(state.currentSection + 1);
                    }
                    break;
                case 'ArrowUp':
                case 'PageUp':
                    e.preventDefault();
                    if (state.currentSection > 0) {
                        scrollToSection(state.currentSection - 1);
                    }
                    break;
                case 'Home':
                    e.preventDefault();
                    scrollToSection(0);
                    break;
                case 'End':
                    e.preventDefault();
                    scrollToSection(state.totalSections - 1);
                    break;
            }
        });
    }

    // =====================================================
    // MOBILE OPTIMIZATIONS
    // =====================================================
    function setupMobileOptimizations() {
        // Prevent overscroll/bounce on iOS
        document.body.addEventListener('touchmove', (e) => {
            if (state.menuOpen) {
                e.preventDefault();
            }
        }, { passive: false });

        // Handle orientation change
        window.addEventListener('orientationchange', () => {
            setTimeout(() => {
                elements.panels[state.currentSection].scrollIntoView();
            }, 100);
        });

        // Improve scroll performance
        if ('scrollBehavior' in document.documentElement.style) {
            // Native smooth scroll supported
        } else {
            // Polyfill would go here
        }
    }

    // =====================================================
    // ACCESSIBILITY
    // =====================================================
    function setupAccessibility() {
        // Skip link
        const skipLink = document.createElement('a');
        skipLink.href = '#mainContainer';
        skipLink.className = 'skip-link';
        skipLink.textContent = 'Aller au contenu principal';
        skipLink.style.cssText = `
            position: fixed;
            top: -100px;
            left: 50%;
            transform: translateX(-50%);
            background: #C9A961;
            color: #151515;
            padding: 12px 24px;
            border-radius: 0 0 8px 8px;
            z-index: 10001;
            transition: top 0.3s;
            font-weight: 500;
        `;

        skipLink.addEventListener('focus', () => {
            skipLink.style.top = '0';
        });

        skipLink.addEventListener('blur', () => {
            skipLink.style.top = '-100px';
        });

        document.body.insertBefore(skipLink, document.body.firstChild);

        // Announce section changes for screen readers
        const announcer = document.createElement('div');
        announcer.setAttribute('aria-live', 'polite');
        announcer.setAttribute('aria-atomic', 'true');
        announcer.className = 'sr-only';
        announcer.style.cssText = `
            position: absolute;
            width: 1px;
            height: 1px;
            padding: 0;
            margin: -1px;
            overflow: hidden;
            clip: rect(0, 0, 0, 0);
            white-space: nowrap;
            border: 0;
        `;
        document.body.appendChild(announcer);

        // Update announcer on section change
        const originalScrollToSection = scrollToSection;
        window.scrollToSection = function(index) {
            originalScrollToSection(index);
            const sectionNames = ['Accueil', 'Notre Histoire', 'Nos Vins', 'Saveurs', 'Événements', 'Contact'];
            announcer.textContent = `Section ${sectionNames[index]}`;
        };
    }

    // =====================================================
    // PERFORMANCE
    // =====================================================
    function setupPerformance() {
        // Reduce animations when page is not visible
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                document.body.classList.add('reduce-motion');
            } else {
                document.body.classList.remove('reduce-motion');
            }
        });

        // Add reduce motion style
        const perfStyle = document.createElement('style');
        perfStyle.textContent = `
            .reduce-motion *,
            .reduce-motion *::before,
            .reduce-motion *::after {
                animation-duration: 0.01ms !important;
                transition-duration: 0.01ms !important;
            }
        `;
        document.head.appendChild(perfStyle);
    }

    // =====================================================
    // INIT ALL
    // =====================================================
    document.addEventListener('DOMContentLoaded', () => {
        init();
        setupParallaxEffects();
        setupRippleEffect();
        setupLazyLoading();
        setupKeyboardNav();
        setupMobileOptimizations();
        setupAccessibility();
        setupPerformance();
    });

    // Console branding
    console.log(
        '%c🍷 La Route des Vins',
        'font-size: 20px; font-weight: bold; color: #C9A961; background: #151515; padding: 10px 20px; border-radius: 4px;'
    );

})();
