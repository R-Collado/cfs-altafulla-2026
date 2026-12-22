const gallery = document.querySelector<HTMLElement>('#galeria');
if (gallery) initGallery(gallery);

function initGallery(gallery: HTMLElement) {
    const frames = Array.from(
        gallery.querySelectorAll<HTMLButtonElement>('.frame')
    );
    const dialog = gallery.querySelector('dialog')!;
    const preview = dialog.querySelector<HTMLElement>('.preview')!;
    const pages = Array.from(gallery.querySelectorAll<HTMLElement>('.shots'));
    const number = gallery.querySelector('[data-page]');
    let page = 0;
    let current = 0;

    function selectPage(index: number) {
        pages[page].hidden = true;
        page = (index + pages.length) % pages.length;
        pages[page].hidden = false;
        if (number) number.textContent = String(page + 1);
    }

    gallery
        .querySelectorAll<HTMLButtonElement>('.pager [data-step]')
        .forEach((button) => {
            button.onclick = () =>
                selectPage(page + Number(button.dataset.step));
        });

    function show(index: number) {
        current = (index + frames.length) % frames.length;
        const image = frames[current].querySelector('img')!;
        const enlarged = image.cloneNode() as HTMLImageElement;
        enlarged.removeAttribute('style');
        const ratio = Number(image.getAttribute('width')) / Number(image.getAttribute('height'));
        enlarged.sizes = `min(90vw, ${68 * ratio}vh)`;
        enlarged.loading = 'eager';
        preview.replaceChildren(enlarged);
    }

    frames.forEach((frame, i) => {
        frame.onclick = () => {
            show(i);
            dialog.showModal();
        };
    });
    dialog
        .querySelectorAll<HTMLButtonElement>('[data-step]')
        .forEach((button) => {
            button.onclick = () => show(current + Number(button.dataset.step));
        });
    dialog.onkeydown = (event) => {
        if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
        event.preventDefault();
        show(current + (event.key === 'ArrowRight' ? 1 : -1));
    };
    dialog.onclose = () => {
        preview.replaceChildren();
        const target = pages.findIndex((group) =>
            group.contains(frames[current])
        );
        if (target !== page) selectPage(target);
        frames[current].focus({ preventScroll: true });
    };
}
