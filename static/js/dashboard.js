document.addEventListener('DOMContentLoaded', () => {
    // --- DOM Element References ---
    const aiControlBody = document.querySelector('#ai-control-panel .card-body');
    const alertsList = document.getElementById('alerts-list');
    const laneStatusContainer = document.querySelector('#lane-status-panel .card-body');
    const alertToggleButton = document.querySelector('#alerts-panel .toggle-button');

    // Analytics Chart elements
    const chartCanvas = document.getElementById('trafficChart');
    const chartLoader = document.getElementById('chart-loader');
    const filterButtons = document.querySelectorAll('.filter-btn');
    const ctx = chartCanvas.getContext('2d');

    // --- State Management ---
    const UI_STATE = {
        ai: { active_lane: null, time_remaining: 0, reward_trend: 0.0 },
        lanes: [],
        alerts: [],
        lastSpokenAlertTimestamp: 0
    };

    let trafficChart = null;

    // --- Rendering Functions ---

    function renderAIControl(state) {
        const { active_lane, time_remaining, reward_trend } = state.ai;

        // Determine trend direction for styling
        const trendClass = reward_trend > 0 ? 'positive' : (reward_trend < 0 ? 'negative' : 'neutral');
        const trendSign = reward_trend > 0 ? '▲' : (reward_trend < 0 ? '▼' : '');

        aiControlBody.innerHTML = `
            <div class="ai-stat">
                <span class="stat-label">Active Lane</span>
                <span class="stat-value">${active_lane || 'N/A'}</span>
            </div>
            <div class="ai-stat">
                <span class="stat-label">Time Remaining</span>
                <span class="stat-value">${time_remaining}s</span>
            </div>
            <div class="ai-stat">
                <span class="stat-label">Reward Trend</span>
                <span class="stat-value ${trendClass}">${trendSign} ${Math.abs(reward_trend)}</span>
            </div>
        `;
    }

    function renderLaneStatus(state) {
        if (!state.lanes || state.lanes.length === 0) {
            laneStatusContainer.innerHTML = '<p>No lane data available.</p>';
            return;
        }
 
        const maxVehicles = 60; // Assuming a max capacity for percentage calculation
 
        laneStatusContainer.innerHTML = state.lanes.map(lane => {
            const percentage = Math.min(Math.round((lane.count / maxVehicles) * 100), 100);
            const radius = 45;
            const circumference = 2 * Math.PI * radius;
            const offset = circumference - (percentage / 100) * circumference;
 
            let colorClass = 'low';
            if (percentage > 75) {
                colorClass = 'high';
            } else if (percentage > 50) {
                colorClass = 'medium';
            }
 
            return `
                <div class="lane-info-card">
                    <h4>${lane.name}</h4>
                    <div class="progress-ring">
                        <svg class="progress-ring__svg" width="100" height="100">
                            <circle class="progress-ring__track" stroke-width="8" fill="transparent" r="${radius}" cx="50" cy="50"/>
                            <circle class="progress-ring__bar ${colorClass}"
                                stroke-width="8"
                                fill="transparent"
                                r="${radius}"
                                cx="50"
                                cy="50"
                                style="stroke-dasharray: ${circumference} ${circumference}; stroke-dashoffset: ${offset};"
                            />
                        </svg>
                        <span class="progress-ring__text">${lane.count}</span>
                    </div>
                </div>
            `;
        }).join('');
    }

    function renderAlerts(state) {
        if (!state.alerts || state.alerts.length === 0) {
            alertsList.innerHTML = '<li class="no-alerts">No active alerts.</li>';
            return;
        }

        alertsList.innerHTML = state.alerts.map(alert => `
            <li>
                <strong>${alert.type}:</strong> ${alert.message}
                <small>(${new Date(alert.timestamp).toLocaleTimeString()})</small>
            </li>
        `).join('');
    }

    /**
     * Uses the Web Speech API to announce a message.
     * @param {string} message - The text to be spoken.
     */
    function speakAlert(message) {
        if ('speechSynthesis' in window) {
            // Cancel any previous utterances to prevent overlap
            window.speechSynthesis.cancel();

            const utterance = new SpeechSynthesisUtterance(message);
            utterance.lang = 'en-US';
            utterance.rate = 0.9;
            window.speechSynthesis.speak(utterance);
        } else {
            console.warn('Speech Synthesis not supported in this browser.');
        }
    }

    function render() {
        // Schedule all DOM updates to run in the next browser paint cycle
        requestAnimationFrame(() => {
            renderAIControl(UI_STATE);
            renderLaneStatus(UI_STATE);
            renderAlerts(UI_STATE);
        });
    }

    // --- Analytics Chart Functions ---

    /**
     * Fetches analytics data from the backend for a given period.
     * @param {string} period - The time period ('daily', 'weekly', 'monthly').
     */
    async function fetchAnalyticsData(period = 'daily') {
        // Show loader and hide chart before fetching
        chartLoader.style.display = 'block';
        chartCanvas.style.display = 'none';

        try {
            const response = await fetch(`/api/analytics/trends?period=${period}`);
            if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
            const data = await response.json();
            await new Promise(resolve => setTimeout(resolve, 500)); // Simulate network delay
            updateChart(data);
        } catch (error) {
            console.error("Could not fetch analytics data:", error);
        }
    }

    /**
     * Initializes a new chart or updates an existing one with new data.
     * @param {object} data - The data object containing labels and values.
     */
    function updateChart(data) {
        const theme = document.documentElement.getAttribute('data-theme') || 'dark';
        const gridColor = theme === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)';
        const textColor = theme === 'dark' ? '#ccd6f6' : '#112240';

        if (trafficChart) {
            trafficChart.data.labels = data.labels;
            trafficChart.data.datasets[0].data = data.values;
            trafficChart.options.scales.y.grid.color = gridColor;
            trafficChart.options.scales.y.ticks.color = textColor;
            trafficChart.options.scales.x.grid.color = gridColor;
            trafficChart.options.scales.x.ticks.color = textColor;
            trafficChart.options.plugins.legend.labels.color = textColor;
            trafficChart.update();
        } else {
            trafficChart = new Chart(ctx, {
                type: 'line',
                data: {
                    labels: data.labels,
                    datasets: [{
                        label: 'Vehicle Count',
                        data: data.values,
                        borderColor: 'var(--accent-primary)',
                        backgroundColor: 'rgba(74, 144, 226, 0.2)',
                        fill: true,
                        tension: 0.3,
                    }]
                },
                options: { responsive: true, maintainAspectRatio: false, scales: { y: { beginAtZero: true, grid: { color: gridColor }, ticks: { color: textColor } }, x: { grid: { color: gridColor }, ticks: { color: textColor } } }, plugins: { legend: { labels: { color: textColor } } } }
            });
        }

        // Hide loader and show chart after rendering
        chartLoader.style.display = 'none';
        chartCanvas.style.display = 'block';
    }


    // --- Main Update Loop ---
    /**
     * Fetches the initial state of the dashboard via HTTP.
     */
    async function fetchInitialState() {
        try {
            const response = await fetch('/api/dashboard/data');
            if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
            
            const data = await response.json();

            // Check for a new alert to speak
            const latestAlert = data.alerts[0];
            if (latestAlert && latestAlert.timestamp > UI_STATE.lastSpokenAlertTimestamp) {
                speakAlert(latestAlert.message);
                UI_STATE.lastSpokenAlertTimestamp = latestAlert.timestamp;
            }

            // Update the central state object
            Object.assign(UI_STATE, data);

            render(); // Schedule the rendering of the new state
        } catch (error) {
            console.error("Failed to fetch or update dashboard:", error);
            // Optionally, display an error message in the UI
        }
    }

    /**
     * Sets up the WebSocket connection and event listeners.
     */
    function connectWebSocket() {
        const socket = io();

        socket.on('connect', () => {
            console.log('Successfully connected to WebSocket server.');
        });

        socket.on('dashboard_update', (data) => {
            console.log('Received dashboard_update via WebSocket:', data);
            // The logic for checking alerts and updating state is now handled here
            const latestAlert = data.alerts[0];
            if (latestAlert && latestAlert.timestamp > UI_STATE.lastSpokenAlertTimestamp) {
                speakAlert(latestAlert.message);
                UI_STATE.lastSpokenAlertTimestamp = latestAlert.timestamp;
            }
            Object.assign(UI_STATE, data);
            render();
        });
    }

    // --- Event Listeners ---
    alertToggleButton.addEventListener('click', () => {
        const isExpanded = alertToggleButton.getAttribute('aria-expanded') === 'true';
        alertToggleButton.setAttribute('aria-expanded', !isExpanded);
        alertToggleButton.textContent = isExpanded ? 'Expand' : 'Collapse';
        document.querySelector('#alerts-panel .collapsible').style.display = isExpanded ? 'none' : 'block';
    });

    filterButtons.forEach(button => {
        button.addEventListener('click', () => {
            filterButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');
            const period = button.dataset.period;
            fetchAnalyticsData(period);
        });
    });

    // Listen for the custom theme change event
    window.addEventListener('theme:changed', () => {
        if (trafficChart) {
            updateChart({ labels: trafficChart.data.labels, values: trafficChart.data.datasets[0].data });
        }
    });

    // --- Initial Load and Interval ---
    fetchInitialState(); // Fetch initial data via HTTP to populate the UI immediately
    connectWebSocket(); // Connect to the WebSocket for real-time updates
    fetchAnalyticsData('daily'); // Fetch initial data for the analytics chart
});