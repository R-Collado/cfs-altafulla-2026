import { gsap } from 'gsap';

const photo = document.querySelector<HTMLImageElement>('.hero-layer img');

if (photo) {
    const motion = gsap.matchMedia();

    motion.add('(prefers-reduced-motion: no-preference)', () => {
        // Switch from nine SVG slices to one clipped image after the reveal.
        const hero = photo.closest('section')!;
        const source = hero.querySelector<SVGImageElement>('#hero-photo')!;
        let revealing = true;
        let height = hero.offsetHeight;
        let previous = -1;

        const updateParallax = () => {
            const progress = gsap.utils.clamp(0, 1, window.scrollY / height);
            if (progress === previous) return;
            previous = progress;
            const offset = progress * 18;
            // Keep both versions aligned if scrolling starts during the reveal.
            if (revealing)
                source.setAttribute('transform', `translate(0 ${offset})`);
            photo.style.transform = `translate3d(0, ${(offset / 342) * 100}%, 0)`;
        };

        const resize = new ResizeObserver(([entry]) => {
            height = entry.contentRect.height;
            updateParallax();
        });
        resize.observe(hero);
        window.addEventListener('scroll', updateParallax, { passive: true });
        updateParallax();

        // Start below the fixed letter mask in SVG viewBox coordinates.
        const reveal = gsap.fromTo(
            '.hero-slice',
            { y: 228, opacity: 0 },
            {
                y: 0,
                opacity: 1,
                duration: 0.85,
                stagger: 0.055,
                ease: 'power3.out',
                paused: true,
                onComplete: () => {
                    revealing = false;
                    hero.classList.add('parallax-ready');
                },
            }
        );

        let active = true;
        photo.decode().then(
            () => active && reveal.play(),
            () => active && reveal.progress(1)
        );
        return () => {
            active = false;
            resize.disconnect();
            window.removeEventListener('scroll', updateParallax);
            hero.classList.remove('parallax-ready');
            source.removeAttribute('transform');
            photo.style.removeProperty('transform');
        };
    });

    if (import.meta.hot) {
        import.meta.hot.dispose(() => motion.revert());
    }
}
