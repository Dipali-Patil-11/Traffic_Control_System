document.addEventListener('DOMContentLoaded', () => {
    // --- DOM Element References ---
    const camCards = Array.from(document.querySelectorAll('.cam-card'));
    const maxVehicles = 60; // Max capacity for a lane to calculate percentage

    // Modal elements
    const modalContainer = document.getElementById('camera-modal');
    const modalImage = document.getElementById('modal-image');
    const modalCaption = document.getElementById('modal-caption');
    const modalCloseBtn = document.querySelector('.modal-close-btn');

    // --- Image Resources ---
    const availableImages = [
        'traffic-view-1.jpg',
        'traffic-view-2.jpg',
        'traffic-view-3.jpg',
        'traffic-view-4.jpg',
    ];

    // --- State Management ---
    // Create a state object for each card to manage its data
    const cardStates = camCards.map(() => ({
        count: 0,
        status: 'Offline',
        congestionPercent: 0,
        isDisabled: false,
    }));

    /**
     * Updates the state of a single card based on new data.
     * @param {number} index - The index of the card to update.
     * @param {object} laneData - The new data for the lane.
     */
    function updateCardState(index, laneData) {
        const state = cardStates[index];
        state.count = laneData.count;
        state.status = laneData.status;
        state.congestionPercent = Math.min(laneData.count / maxVehicles, 1.0);
    }

    /**
     * Renders a single card based on its current state.
     * @param {number} index - The index of the card to render.
     */
    function renderCard(index) {
        const card = camCards[index];
        const state = cardStates[index];

        // Update DOM elements based on the state
        card.querySelector('.vehicle-count').textContent = state.count;
        card.querySelector('.timestamp').textContent = new Date().toLocaleTimeString();

        // Handle disabled state rendering
        card.classList.toggle('is-disabled', state.isDisabled);
        card.querySelector('.disable-btn').textContent = state.isDisabled ? 'Enable' : 'Disable';

        // Update the image source randomly to simulate a live feed
        const imgElement = card.querySelector('.card-image-container img');
        if (imgElement && !state.isDisabled) {
            const newImageSrc = `/static/images/${availableImages[Math.floor(Math.random() * availableImages.length)]}`;
            
            // Only change the image if the source is different, and apply a cross-fade effect
            if (imgElement.src !== newImageSrc) {
                imgElement.style.opacity = '0'; // Fade out
                setTimeout(() => {
                    imgElement.src = newImageSrc;
                    imgElement.style.opacity = '1'; // Fade in
                }, 400); // Must match the transition duration in CSS
            }
        }
    }

    function updateAndRenderAllCards(lanes) {
        lanes.forEach((lane, index) => {
            updateCardState(index, lane);
            renderCard(index);
        });
    }

    /**
     * Fetches the initial state for the heatmaps via HTTP.
     */
    async function fetchInitialState() {
        try {
            // The /api/dashboard/data endpoint provides vehicle counts, which is what we need.
            const dashboardResponse = await fetch('/api/dashboard/data');
            if (!dashboardResponse.ok) throw new Error(`HTTP error! status: ${dashboardResponse.status}`);
            const dashboardData = await dashboardResponse.json();
            updateAndRenderAllCards(dashboardData.lanes);
        } catch (error) {
            console.error("Failed to fetch traffic data for heatmaps:", error);
        }
    }

    /**
     * Sets up the WebSocket connection and event listeners.
     */
    function connectWebSocket() {
        const socket = io();

        socket.on('connect', () => {
            console.log('Camera grid connected to WebSocket server.');
        });

        socket.on('dashboard_update', (data) => {
            updateAndRenderAllCards(data.lanes);
        });
    }

    // --- Event Listeners for Card Buttons ---
    camCards.forEach((card, cardIndex) => {
        const disableBtn = card.querySelector('.disable-btn');
        if (disableBtn) {
            disableBtn.addEventListener('click', () => {
                // 1. Update the state
                cardStates[cardIndex].isDisabled = !cardStates[cardIndex].isDisabled;
                // 2. Re-render the card from the new state
                renderCard(cardIndex);
            });
        }

        const expandBtn = card.querySelector('.expand-btn');
        if (expandBtn) {
            expandBtn.addEventListener('click', () => {
                const cardImage = card.querySelector('.card-image-container img');
                const cardTitle = card.querySelector('.card-body h4').textContent;
                modalContainer.style.display = "block";
                modalImage.src = cardImage.src;
                modalCaption.textContent = cardTitle;
            });
        }
    });

    // Close the modal when the close button is clicked
    if (modalCloseBtn) {
        modalCloseBtn.addEventListener('click', () => {
            modalContainer.style.display = "none";
        });
    }

    // Close the modal when clicking outside the image
    window.addEventListener('click', (event) => {
        if (event.target == modalContainer) {
            modalContainer.style.display = "none";
        }
    });

    // Close the modal when the 'Escape' key is pressed
    window.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && modalContainer.style.display === "block") {
            modalContainer.style.display = "none";
        }
    });

    // --- Initial Load and Interval ---
    fetchInitialState(); // Fetch initial data to populate UI immediately
    connectWebSocket(); // Connect to WebSocket for real-time updates
});