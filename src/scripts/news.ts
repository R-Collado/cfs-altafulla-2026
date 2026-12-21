import { gsap } from 'gsap';

const section = document.querySelector<HTMLElement>('#actualitat');

if (section) {
    const motion = gsap.matchMedia();
    let revealed = false;

    motion.add(
        '(prefers-reduced-motion: no-preference)',
        () => {
            if (revealed) return;

            const reveal = gsap.timeline({
                paused: true,
                defaults: {
                    duration: 0.65,
                    ease: 'power3.out',
                    clearProps: 'transform,opacity',
                },
            });

            reveal
                .from('h2 span', { yPercent: 100 }, 0)
                .from('.separator', { scaleX: 0, stagger: 0.08 }, 0)
                .from('.story', { y: 24, opacity: 0, stagger: 0.08 }, 0);

            const observer = new IntersectionObserver(([entry]) => {
                if (!entry.isIntersecting) return;
                observer.disconnect();
                revealed = true;
                reveal.play();
            });

            // Keyboard navigation can reach a story before its stagger starts.
            function finish() {
                observer.disconnect();
                revealed = true;
                reveal.progress(1);
            }

            observer.observe(section);
            section.addEventListener('focusin', finish, { once: true });
            return () => {
                observer.disconnect();
                section.removeEventListener('focusin', finish);
            };
        },
        section
    );

    if (import.meta.hot) {
        import.meta.hot.dispose(() => motion.revert());
    }
}
