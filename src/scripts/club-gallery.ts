const gallery = document.querySelector<HTMLElement>('#galeria')!;
const frames = Array.from(
    gallery.querySelectorAll<HTMLButtonElement>('.frame')
);
const dialog = gallery.querySelector('dialog')!;
const preview = dialog.querySelector<HTMLElement>('.preview')!;
const title = dialog.querySelector('#photo-title')!;
const counter = gallery.querySelector('[data-counter]')!;
const caption = gallery.querySelector('[data-caption]')!;
let current = 0;

function show(index: number) {
    current = (index + frames.length) % frames.length;
    frames.forEach((frame, i) => {
        const slot = (i - current + frames.length) % frames.length;
        frame.hidden = slot >= 3;
        frame.dataset.slot = String(slot);
    });
    const image = frames[current].querySelector('img')!;
    counter.textContent = [current + 1, frames.length]
        .map((n) => String(n).padStart(2, '0'))
        .join(' / ');
    caption.textContent = image.alt;
    if (dialog.open) {
        const enlarged = image.cloneNode() as HTMLImageElement;
        enlarged.sizes = '90vw';
        enlarged.loading = 'eager';
        preview.replaceChildren(enlarged);
        title.textContent = image.alt;
    }
}

frames.forEach((frame, i) => {
    frame.onclick = () => {
        dialog.showModal();
        show(i);
    };
});
gallery.querySelectorAll<HTMLButtonElement>('[data-step]').forEach((button) => {
    button.onclick = () => show(current + Number(button.dataset.step));
});
gallery.onkeydown = (event) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    show(current + (event.key === 'ArrowRight' ? 1 : -1));
    if (
        !dialog.open &&
        event.target instanceof Element &&
        event.target.closest('.frame')
    ) {
        frames[current].focus({ preventScroll: true });
    }
};
dialog.onclose = () => {
    preview.replaceChildren();
    frames[current].focus({ preventScroll: true });
};
