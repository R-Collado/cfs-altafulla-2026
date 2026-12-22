const form = document.querySelector<HTMLFormElement>('#contacte form');

if (form) {
    const reasons = form.elements.namedItem('motiu') as RadioNodeList;
    const company = form.querySelector<HTMLElement>('#company')!;
    const message = form.querySelector('textarea')!;
    const count = form.querySelector('.count')!;
    const preview =
        document.querySelector<HTMLDialogElement>('#contact-preview')!;

    function updateReason() {
        company.hidden = reasons.value !== 'patrocini';
    }

    function selectReason(hash: string) {
        if (hash === '#patrocini') reasons.value = 'patrocini';
        if (hash === '#contacte') reasons.value = 'general';
        updateReason();
    }

    function updateCount() {
        count.textContent = `${message.value.length} / ${message.maxLength}`;
    }

    form.addEventListener('change', updateReason);
    message.addEventListener('input', updateCount);
    form.addEventListener('submit', (event) => {
        event.preventDefault();
        preview.showModal();
    });

    // Lenis updates history without firing hashchange.
    document
        .querySelectorAll<HTMLAnchorElement>(
            'a[href="#patrocini"], a[href="#contacte"]'
        )
        .forEach((link) => {
            link.addEventListener('click', () => selectReason(link.hash));
        });
    window.addEventListener('hashchange', () => selectReason(location.hash));
    selectReason(location.hash);
    updateCount();
}
