// ============================================
// E AGORA? — VERSÃO LOUCA (GLITCH)
// Pedaços ao centro + efeito glitch nos títulos
// ============================================

(function() {
    'use strict';

    if ('scrollRestoration' in history) {
        history.scrollRestoration = 'manual';
    }
    window.scrollTo(0, 0);
    document.body.scrollTop = 0;
    document.documentElement.scrollTop = 0;

    let loaderCompleted = false;

    window.addEventListener('loaderComplete', () => {
        loaderCompleted = true;
        setTimeout(() => {
            if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
                initializeApp();
            }
        }, 100);
    });

    let retryCount = 0;
    const MAX_RETRIES = 50;

    function initializeApp() {
        if (!loaderCompleted) return;

        if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') {
            retryCount++;
            if (retryCount < MAX_RETRIES) {
                setTimeout(initializeApp, 100);
            }
            return;
        }

        gsap.registerPlugin(ScrollTrigger);
        ScrollTrigger.config({
            limitCallbacks: true,
            ignoreMobileResize: true
        });

        setTrueVHeight();
        startApp();
    }

    function setTrueVHeight() {
        const vh = window.innerHeight * 0.01;
        document.documentElement.style.setProperty('--vh', `${vh}px`);
    }

    function startApp() {
        const isMobile = () => window.innerWidth <= 768;
        const viewW = window.innerWidth;
        const viewH = window.innerHeight;

        const runFromTop = -viewH * 0.5;
        const runFromBottom = viewH * 0.5;
        const runFromLeft = -viewW * 0.45;
        const runFromRight = viewW * 0.45;

        // Slide 1 — da esquerda para direita + pedaços sincronizados
        function animateFirstSlidePieces(onComplete) {
            const section = document.querySelector('#section-1');
            if (!section) return;

            const panel = section.querySelector('.louca-panel');
            const pieceTop = section.querySelector('.piece-top');
            const pieceLeft = section.querySelector('.piece-left');
            const pieceRight = section.querySelector('.piece-right');
            const pieceBottom = section.querySelector('.piece-bottom');

            gsap.set(section, { display: 'flex', opacity: 1, visibility: 'visible' });
            
            // Slide entra da esquerda
            gsap.set(panel, { x: -viewW, opacity: 0 });
            
            // Pedaços começam fora da tela também
            gsap.set(pieceTop, { y: runFromTop, opacity: 0 });
            gsap.set(pieceLeft, { x: runFromLeft, opacity: 0 });
            gsap.set(pieceRight, { x: runFromRight, opacity: 0 });
            gsap.set(pieceBottom, { y: runFromBottom, opacity: 0 });

            const tl = gsap.timeline({
                onComplete: () => {
                    document.documentElement.style.overflowY = 'auto';
                    document.body.style.overflowY = 'hidden';
                    ScrollTrigger.refresh(true);
                    if (onComplete) onComplete();
                }
            });

            // Slide e pedaços animam juntos
            tl.to(panel, { x: 0, opacity: 1, duration: 0.9, ease: 'power3.out' })
              .to(pieceTop, { y: 0, opacity: 1, duration: 0.75, ease: 'power3.out' }, '-=0.6')
              .to(pieceLeft, { x: 0, opacity: 1, duration: 0.75, ease: 'power3.out' }, '-=0.6')
              .to(pieceRight, { x: 0, opacity: 1, duration: 0.75, ease: 'power3.out' }, '-=0.6')
              .to(pieceBottom, { y: 0, opacity: 1, duration: 0.75, ease: 'power3.out' }, '-=0.5');
        }

        // Slides 2–7 — movimento alternado + pedaços sincronizados
        function animatePiecesOnScroll() {
            const sections = document.querySelectorAll('.story-section');

            sections.forEach((section, index) => {
                if (index === 0 || index === 7) return;

                gsap.set(section, { opacity: 1, visibility: 'visible', pointerEvents: 'auto', display: 'flex' });

                const panel = section.querySelector('.louca-panel');
                const pieceTop = section.querySelector('.piece-top');
                const pieceLeft = section.querySelector('.piece-left');
                const pieceRight = section.querySelector('.piece-right');
                const pieceBottom = section.querySelector('.piece-bottom');
                const title = section.querySelector('.louca-title');

                // Determina direção: par = esquerda para direita, ímpar = direita para esquerda
                // index 1 = slide 2 (ímpar) = direita para esquerda
                // index 2 = slide 3 (par) = esquerda para direita
                const isEven = index % 2 === 0;
                const slideStartX = isEven ? -viewW : viewW;
                const slideEndX = 0;

                // Slide começa fora da tela
                gsap.set(panel, { x: slideStartX, opacity: 0 });
                
                // Pedaços começam fora da tela também
                gsap.set(pieceTop, { y: runFromTop, opacity: 0 });
                gsap.set(pieceLeft, { x: runFromLeft, opacity: 0 });
                gsap.set(pieceRight, { x: runFromRight, opacity: 0 });
                gsap.set(pieceBottom, { y: runFromBottom, opacity: 0 });

                const tl = gsap.timeline({
                    scrollTrigger: {
                        trigger: section,
                        start: 'top bottom',
                        end: 'center center',
                        scrub: isMobile() ? 2 : 1.2,
                        invalidateOnRefresh: true,
                        preventOverlaps: true
                    }
                });

                // Slide e pedaços animam juntos e sincronizados
                tl.to(panel, { x: slideEndX, opacity: 1, duration: 1, ease: 'power3.out' })
                  .to(pieceTop, { y: 0, opacity: 1, duration: 0.85, ease: 'power3.out' }, '-=0.7')
                  .to(pieceLeft, { x: 0, opacity: 1, duration: 0.85, ease: 'power3.out' }, '-=0.7')
                  .to(pieceRight, { x: 0, opacity: 1, duration: 0.85, ease: 'power3.out' }, '-=0.7')
                  .to(pieceBottom, { y: 0, opacity: 1, duration: 0.85, ease: 'power3.out' }, '-=0.6');

                // Glitch burst no título quando a seção entra
                if (title) {
                    ScrollTrigger.create({
                        trigger: section,
                        start: 'top 85%',
                        once: true,
                        onEnter: () => {
                            title.classList.add('glitch-burst');
                            setTimeout(() => title.classList.remove('glitch-burst'), 500);
                        }
                    });
                }
            });
        }

        // Slide 8 — da direita para esquerda (seguindo padrão alternado) + logo e frase sincronizados
        function animateFinalPieces() {
            const section = document.querySelector('#section-8');
            if (!section) return;

            gsap.set(section, { opacity: 1, visibility: 'visible', display: 'flex' });

            const panelFinal = section.querySelector('.louca-final');
            const logoPiece = section.querySelector('.logo-piece');
            const frasePiece = section.querySelector('.frase-piece');
            const mobile = isMobile();

            // Slide 8 (índice 7) = par = direita para esquerda
            gsap.set(panelFinal, { x: viewW, opacity: 0 });
            gsap.set(logoPiece, { y: runFromBottom * 0.8, opacity: 0, scale: 0.8 });
            gsap.set(frasePiece, { y: runFromTop * 0.5, opacity: 0 });

            const tl = gsap.timeline({
                scrollTrigger: mobile
                    ? { trigger: section, start: 'top 80%', toggleActions: 'play none none none' }
                    : { trigger: section, start: 'top bottom', end: 'center center', scrub: 2, invalidateOnRefresh: true }
            });

            // Slide e elementos internos animam juntos e sincronizados
            tl.to(panelFinal, { x: 0, opacity: 1, duration: mobile ? 1.3 : 1.8, ease: 'power3.out' })
              .to(logoPiece, { y: 0, opacity: 1, scale: 1, duration: mobile ? 1.3 : 1.8, ease: 'power3.out' }, '-=0.7')
              .to(frasePiece, { y: 0, opacity: 1, duration: 1, ease: 'power2.out' }, '-=0.5');

            const footer = document.querySelector('#hq-footer');
            if (footer) {
                gsap.set(footer, { opacity: 0, y: 30, visibility: 'hidden', display: 'block' });
                ScrollTrigger.create({
                    trigger: section,
                    start: 'bottom bottom',
                    end: 'bottom top',
                    onEnter: () => {
                        gsap.to(footer, {
                            opacity: 1,
                            y: 0,
                            visibility: 'visible',
                            duration: 1.5,
                            ease: 'expo.out'
                        });
                        footer.classList.add('visible');
                    },
                    once: true
                });
            }
        }

        animateFirstSlidePieces(() => {
            animatePiecesOnScroll();
            animateFinalPieces();
            requestAnimationFrame(() => ScrollTrigger.refresh());
            setTimeout(() => ScrollTrigger.refresh(), 400);
        });
    }

    window.addEventListener('resize', () => {
        setTrueVHeight();
        clearTimeout(window.resizeTimer);
        window.resizeTimer = setTimeout(() => {
            if (typeof ScrollTrigger !== 'undefined') ScrollTrigger.refresh();
        }, 200);
    });
})();

