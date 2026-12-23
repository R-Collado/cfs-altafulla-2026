const form = document.querySelector<HTMLFormElement>('#contacte form');

if (form) {
    const reasons = form.elements.namedItem('motiu') as RadioNodeList;
    const company = form.querySelector<HTMLElement>('#company')!;
    const message = form.querySelector('textarea')!;
    const count = form.querySelector('.count')!;
    const submit = form.querySelector<HTMLButtonElement>(
        'button[type="submit"]'
    )!;
    const status = form.querySelector<HTMLElement>('[role="status"]')!;
    const fields = form.querySelectorAll<
        HTMLInputElement | HTMLTextAreaElement
    >('input, textarea');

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
    form.addEventListener('submit', async (event) => {
        event.preventDefault();
        if (submit.disabled) return;

        const data = new FormData(form);
        const sponsorship = reasons.value === 'patrocini';
        if (!sponsorship) data.delete('company');
        data.set(
            'subject',
            sponsorship
                ? 'CFS Altafulla — Proposta de patrocini'
                : 'CFS Altafulla — Consulta general'
        );

        submit.disabled = true;
        fields.forEach((field) => (field.disabled = true));
        status.textContent = status.dataset.sending!;
        try {
            const response = await fetch(form.action, {
                method: 'POST',
                headers: { Accept: 'application/json' },
                body: data,
                signal: AbortSignal.timeout(20000),
            });
            if (!response.ok) {
                status.textContent =
                    response.status === 429
                        ? status.dataset.limited!
                        : status.dataset.error!;
                return;
            }

            form.reset();
            reasons.value = sponsorship ? 'patrocini' : 'general';
            updateReason();
            updateCount();
            status.textContent = status.dataset.success!;
        } catch {
            status.textContent = status.dataset.error!;
        } finally {
            fields.forEach((field) => (field.disabled = false));
            submit.disabled = false;
        }
    });
    form.addEventListener('input', () => {
        status.textContent = '';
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
