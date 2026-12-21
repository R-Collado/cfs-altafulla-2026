const pause = document.querySelector<HTMLButtonElement>(
    '[aria-controls="sponsor-rows"]'
);

pause?.addEventListener('click', () => {
    pause.ariaPressed = String(pause.ariaPressed !== 'true');
});
