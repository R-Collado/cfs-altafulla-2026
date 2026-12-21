const triggers = document.querySelectorAll<HTMLButtonElement>(
    'button[aria-haspopup="dialog"][aria-controls]'
);
for (const trigger of triggers) {
    const dialog = document.getElementById(
        trigger.getAttribute('aria-controls')!
    );
    if (dialog instanceof HTMLDialogElement) {
        trigger.addEventListener('click', () => dialog.showModal());
    }
}
