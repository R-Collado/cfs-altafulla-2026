import { gsap } from 'gsap';

const photo = document.querySelector<SVGImageElement>('#hero-photo');

if (photo) {
    const motion = gsap.matchMedia();

    motion.add('(prefers-reduced-motion: no-preference)', () => {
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
            }
        );

        let active = true;
        photo.decode().then(
            () => active && reveal.play(),
            () => active && reveal.progress(1)
        );
        return () => {
            active = false;
        };
    });

    if (import.meta.hot) {
        import.meta.hot.dispose(() => motion.revert());
    }
}
