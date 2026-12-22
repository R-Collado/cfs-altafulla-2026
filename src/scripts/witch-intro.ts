import { gsap } from 'gsap';

const intro = document.querySelector<HTMLElement>('#witch-intro')!;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const controller = new AbortController();
const { signal } = controller;
let animation: gsap.core.Tween | undefined;

function finish() {
    controller.abort();
    animation?.kill();
    intro.remove();
}

// Stamp a reusable soft brush onto a small mask, keeping the flight sharp.
function makeBrush() {
    const brush = document.createElement('canvas');
    brush.width = brush.height = 128;
    const context = brush.getContext('2d')!;
    const fade = context.createRadialGradient(64, 64, 0, 64, 64, 64);
    fade.addColorStop(0, 'black');
    fade.addColorStop(0.52, '#0009');
    fade.addColorStop(1, 'transparent');
    context.fillStyle = fade;
    context.fillRect(0, 0, 128, 128);
    return brush;
}

function play(witch: HTMLImageElement) {
    if (signal.aborted) return;
    const veil = intro.querySelector<HTMLCanvasElement>('.veil')!;
    const flight = intro.querySelector<HTMLCanvasElement>('.flight')!;
    const mask = veil.getContext('2d');
    const ink = flight.getContext('2d');
    if (!mask || !ink) return finish();

    const width = intro.clientWidth;
    const height = intro.clientHeight;
    if (!width || !height) return finish();
    const density = Math.min(
        devicePixelRatio,
        2,
        2000 / Math.max(width, height)
    );
    flight.width = Math.round(width * density);
    flight.height = Math.round(height * density);
    ink.scale(density, density);
    veil.width = Math.ceil(width / 4);
    veil.height = Math.ceil(height / 4);
    mask.scale(veil.width / width, veil.height / height);
    const brush = makeBrush();
    const size = Math.max(72, width * 0.086);
    const duration = 1.53;
    const revealEnd = 2.3;
    const x = (t: number) => t * (width + size * 2) - size;
    // Keep the arc centred on the lettering even on tall phone screens.
    const heroHeight =
        document.querySelector<HTMLElement>('.hero')!.offsetHeight;
    const rise = Math.min(heroHeight, width * 0.7);
    const y = (t: number) =>
        heroHeight / 2 +
        rise * (0.37 - 0.65 * t - 0.112 * Math.sin(Math.PI * t));
    const radiusScale = Math.hypot(width, height) * 0.43;
    // Start at the left edge so offscreen travel doesn't extend the pause.
    const clock = { time: (duration * size * 0.5) / (width + size * 2) };

    const draw = () => {
        const time = clock.time;
        const progress = Math.min(1, time / duration);
        mask.globalCompositeOperation = 'source-over';
        mask.fillRect(0, 0, width, height);
        mask.globalCompositeOperation = 'destination-out';
        for (let i = 0; i < 48; i++) {
            const t = i / 48;
            const age = time - t * duration - 0.08;
            if (age <= 0) break;
            const r = size * 0.1 + age ** 1.55 * radiusScale;
            mask.drawImage(brush, x(t) - r, y(t) - r, 2 * r, 2 * r);
        }
        veil.style.opacity = String(
            gsap.utils.clamp(0, 1, (revealEnd - time) / 0.58)
        );

        ink.clearRect(0, 0, width, height);
        ink.strokeStyle = '#ffed00';
        ink.lineCap = 'round';
        const fade = gsap.utils.clamp(0, 1, (2.1 - time) / 0.65);
        for (let i = 0; i < 70 && fade > 0; i++) {
            const t = progress - i / 90;
            if (t < 0) break;
            const weight = 1 - i / 70;
            ink.globalAlpha = fade * weight;
            ink.lineWidth = size * 0.025 * weight;
            ink.beginPath();
            ink.moveTo(x(t) - size * 0.34, y(t) + size * 0.15);
            ink.lineTo(
                x(t - 1 / 90) - size * 0.34,
                y(t - 1 / 90) + size * 0.15
            );
            ink.stroke();
        }
        ink.globalAlpha = 1;
        ink.drawImage(
            witch,
            x(progress) - size / 2,
            y(progress) - (size * 40) / 143,
            size,
            (size * 80) / 143
        );
    };

    draw();
    intro.style.background = 'transparent';
    animation = gsap.to(clock, {
        time: revealEnd,
        delay: 0.5,
        duration: 1.4,
        ease: (progress: number) => {
            return 0.78 * progress + 0.22 * progress ** 2;
        },
        onUpdate: draw,
        onComplete: finish,
    });
}

const [navigation] = performance.getEntriesByType(
    'navigation'
) as PerformanceNavigationTiming[];
const reload = navigation?.type === 'reload';

if (reduced.matches || (!reload && (location.hash || window.scrollY))) {
    finish();
} else {
    // Scroll restoration on reload can fire after the animation starts.
    if (reload) intro.classList.add('replay');
    else window.addEventListener('scroll', finish, { passive: true, signal });

    intro.addEventListener('click', finish, { signal });
    intro.addEventListener('animationend', finish, { signal });
    reduced.addEventListener('change', finish, { signal });
    for (const event of ['wheel', 'touchmove', 'pagehide']) {
        window.addEventListener(event, finish, { passive: true, signal });
    }
    window.addEventListener(
        'keydown',
        (event) => {
            if (event.key === 'Escape' || event.key === 'Tab') finish();
        },
        { signal }
    );
    const witch = intro.querySelector('img')!;
    witch.decode().then(() => play(witch), finish);
}

if (import.meta.hot) import.meta.hot.dispose(finish);
