document.addEventListener('DOMContentLoaded', () => {
    const themeToggle = document.getElementById('theme-toggle');
    const htmlElement = document.documentElement; // Get the <html> element

    /**
     * Updates the theme toggle button's icon based on the current theme.
     */
    function updateThemeButton() {
        const currentTheme = htmlElement.getAttribute('data-theme');
        if (currentTheme === 'dark') {
            themeToggle.innerHTML = '☀️ <strong>Switch Theme</strong>'; // Show sun icon when it's dark
        } else {
            themeToggle.innerHTML = '🌙 <strong>Switch Theme</strong>'; // Show moon icon when it's light
        }
    }

    // 1. Check for a saved theme in localStorage and apply it on load
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme) {
        htmlElement.setAttribute('data-theme', savedTheme);
    }

    // 2. Set the initial state of the button
    updateThemeButton();

    // 3. Add event listener to the toggle button
    themeToggle.addEventListener('click', () => {
        // Switch to the other theme
        const newTheme = htmlElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        htmlElement.setAttribute('data-theme', newTheme);

        // 4. Update the button's appearance
        updateThemeButton();

        // 5. Save the new theme to localStorage
        localStorage.setItem('theme', newTheme);

        // 6. Dispatch a custom event so other components can react
        window.dispatchEvent(new CustomEvent('theme:changed', { detail: { theme: newTheme } }));
    });
});