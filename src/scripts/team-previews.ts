import { gsap } from 'gsap';

const motion = gsap.matchMedia();

motion.add(
    '(width > 780px) and (prefers-reduced-motion: no-preference)',
    () => {
        const controller = new AbortController();
        const options = { signal: controller.signal };

        const tilts = Array.from({ length: 101 }, (_, i) => (i - 50) / 10);
        let lastTilt: number | undefined;

        for (const row of document.querySelectorAll<HTMLElement>(
            '#equips .team'
        )) {
            const preview = row.querySelector<HTMLElement>('.preview')!;
            const image = preview.querySelector('img')!;
            const follow = { duration: 0.55, ease: 'power3.out' };
            const moveX = gsap.quickTo(preview, 'x', follow);
            const moveY = gsap.quickTo(preview, 'y', follow);

            let tilt: number | undefined;

            function enter() {
                preview.classList.remove('is-leaving');
                // Keep the current tilt if the exit animation was interrupted.
                if (tilt === undefined) {
                    tilt = gsap.utils.random(
                        tilts.filter((angle) => angle !== lastTilt)
                    );
                    preview.style.setProperty('--tilt', `${tilt}deg`);
                }
                lastTilt = tilt;
            }

            function track(event: PointerEvent) {
                if (event.pointerType === 'touch') return;

                const bounds = row.getBoundingClientRect();
                // Map the full row to 53–73% travel around the 65% resting point.
                const pointerX = (event.clientX - bounds.left) / bounds.width;
                // Blend in a smoothstep that peaks in sensitivity near the photo.
                const near = gsap.utils.clamp(0, 1, (pointerX - 0.46) / 0.54);
                const smooth = near * near * (3 - 2 * near);
                const progress = pointerX * 0.6 + smooth * 0.4;
                const x = (progress * 0.2 - 0.12) * bounds.width;
                const distanceFromCenter =
                    event.clientY - bounds.top - bounds.height / 2;
                const y = gsap.utils.clamp(-18, 18, distanceFromCenter * 0.24);
                const hidden =
                    event.type === 'pointerenter' &&
                    getComputedStyle(image).opacity === '0';
                moveX(x, hidden ? x : undefined);
                moveY(y, hidden ? y : undefined);
            }

            function leave() {
                if (row.matches(':hover, :focus-visible')) return;
                preview.classList.add('is-leaving');
            }

            row.addEventListener(
                'pointerenter',
                (event) => {
                    enter();
                    track(event);
                },
                options
            );
            row.addEventListener('pointermove', track, options);
            row.addEventListener('pointerleave', leave, options);
            row.addEventListener(
                'focus',
                () => {
                    if (!row.matches(':focus-visible')) return;
                    enter();
                    moveX(0);
                    moveY(0);
                },
                options
            );
            row.addEventListener('blur', leave, options);
            image.addEventListener(
                'transitionend',
                (event) => {
                    if (
                        event.propertyName === 'transform' &&
                        preview.classList.contains('is-leaving')
                    ) {
                        tilt = undefined;
                        preview.classList.remove('is-leaving');
                    }
                },
                options
            );
        }

        return () => {
            controller.abort();
            document
                .querySelectorAll<HTMLElement>('#equips .preview')
                .forEach((el) => {
                    el.classList.remove('is-leaving');
                    el.style.removeProperty('--tilt');
                });
        };
    }
);

if (import.meta.hot) {
    import.meta.hot.dispose(() => motion.revert());
}
