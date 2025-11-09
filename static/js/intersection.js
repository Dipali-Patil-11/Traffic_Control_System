document.addEventListener('DOMContentLoaded', () => {
    // --- DOM Element References ---
    const intersectionContainer = document.querySelector('.intersection');
    const lightGroups = {
        top: document.querySelector('.light-group.top'),
        right: document.querySelector('.light-group.right'),
        bottom: document.querySelector('.light-group.bottom'),
        left: document.querySelector('.light-group.left'),
    };

    const carSpawningIntervals = {
        ns: null,
        ew: null,
    };
    let currentLightState = { ns: 'red', ew: 'red' };
    let isTransitioning = false;

    /**
     * Updates the active light for a specific light group.
     * @param {Element} group - The light group container element.
     * @param {string} color - The color to activate ('red', 'yellow', or 'green').
     */
    function setLightState(group, color) {
        // Deactivate all lights in the group first
        group.querySelectorAll('.light').forEach(light => light.classList.remove('active'));

        // Activate the specified light
        const activeLight = group.querySelector(`.light.${color}`);
        if (activeLight) {
            activeLight.classList.add('active');
        }
    }

    /**
     * Creates a car element and starts its animation.
     * @param {string} direction - 'top', 'right', 'bottom', or 'left'.
     */
    function spawnCar(direction) {
        const car = document.createElement('div');
        car.classList.add('car');

        const animationDuration = (Math.random() * 2 + 4).toFixed(2); // Random duration between 4s and 6s
        const animationName = {
            top: 'drive-down',
            bottom: 'drive-up',
            left: 'drive-right',
            right: 'drive-left',
        }[direction];

        car.style.animation = `${animationName} ${animationDuration}s linear`;
        intersectionContainer.appendChild(car);

        // Clean up the car element after its animation finishes
        car.addEventListener('animationend', () => {
            car.remove();
        });
    }

     /**
     * Sets up the WebSocket connection and event listeners.
     */
    function connectWebSocket() {
        const socket = io();

        socket.on('connect', () => {
            console.log('Intersection connected to WebSocket server.');
        });

        socket.on('dashboard_update', (data) => {
            if (isTransitioning) return; // Ignore updates while in a yellow-light phase

            // Determine the new desired state from AI data
            const activeLane = data.ai.active_lane; // e.g., "Lane 1"
            let desiredNsLight = 'red';
            let desiredEwLight = 'red';
            if (activeLane) {
                const laneNumber = parseInt(activeLane.split(' ')[1]); // Extract the lane number
                desiredNsLight = (laneNumber === 1 || laneNumber === 3) ? 'green' : 'red';
                desiredEwLight = (laneNumber === 2 || laneNumber === 4) ? 'green' : 'red';
            }

            // Check if a change is needed
            if (desiredNsLight !== currentLightState.ns || desiredEwLight !== currentLightState.ew) {
                isTransitioning = true;

                // --- Transition Logic ---
                // 1. Turn previously green lights to yellow
                if (currentLightState.ns === 'green') {
                    setLightState(lightGroups.top, 'yellow');
                    setLightState(lightGroups.bottom, 'yellow');
                    clearInterval(carSpawningIntervals.ns); // Stop spawning NS cars
                }
                if (currentLightState.ew === 'green') {
                    setLightState(lightGroups.right, 'yellow');
                    setLightState(lightGroups.left, 'yellow');
                    clearInterval(carSpawningIntervals.ew); // Stop spawning EW cars
                }

                // 2. After a delay, set the new green/red state
                setTimeout(() => {
                    setLightState(lightGroups.top, desiredNsLight);
                    setLightState(lightGroups.bottom, desiredNsLight);
                    setLightState(lightGroups.right, desiredEwLight);
                    setLightState(lightGroups.left, desiredEwLight);

                    // Update the current state
                    currentLightState = { ns: desiredNsLight, ew: desiredEwLight };
                    isTransitioning = false;

                    // 3. Start spawning cars for the new green direction
                    if (currentLightState.ns === 'green') {
                        carSpawningIntervals.ns = setInterval(() => {
                            spawnCar('top');
                            spawnCar('bottom');
                        }, 2000);
                    }
                    if (currentLightState.ew === 'green') {
                        carSpawningIntervals.ew = setInterval(() => {
                            spawnCar('left');
                            spawnCar('right');
                        }, 2500);
                    }
                }, 3000); // Yellow light duration
            }
        });
    }

    connectWebSocket();



});