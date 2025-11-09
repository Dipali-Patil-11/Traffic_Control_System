# AI Traffic Management System

A real-time, data-driven web application for monitoring and visualizing an AI-powered traffic management system. Built with Flask, Socket.IO, and modern frontend technologies.

## Features

- **Real-Time Dashboard**: Live updates pushed from the server via WebSockets.
- **AI Control Visualization**: See the AI's current decisions, including active lane and reward trends.
- **Lane Congestion Rings**: Animated SVG progress rings show vehicle counts and congestion levels at a glance.
- **Live Alerts**: Collapsible alerts panel with client-side voice announcements for critical events.
- **Camera Grid**: A 2x2 grid of "camera feeds" with dynamic heatmap overlays indicating traffic density.
- **Animated Intersection**: A full-screen visualization of the intersection with traffic lights and vehicles synchronized with the AI's state.
- **Historical Analytics**: A filterable, responsive line chart showing traffic volume over daily, weekly, and monthly periods.
- **Modern UI/UX**:
  - Dark/Light theme support with persistence in `localStorage`.
  - Responsive design for various screen sizes.
  - Skeleton loading screens for a better user experience.
  - Enhanced accessibility with ARIA tags.

## Folder Structure

The project follows a modular structure for scalability and maintainability.

```
ai_traffic_management_system/
├── api/              # Flask API blueprints
├── data/             # Mock JSON data
├── static/           # CSS, JS, Images
├── templates/        # HTML templates
├── tests/            # Pytest unit tests
├── utils/            # Helper modules
├── app.py            # Main Flask entry file
├── config.py         # Configuration constants
├── requirements.txt  # Python dependencies
└── README.md         # This file
```

## Setup and Usage

### 1. Create a Virtual Environment

It is recommended to use a virtual environment to manage project dependencies.

```bash
python -m venv venv
source venv/bin/activate  # On Windows, use `venv\Scripts\activate`
```

### 2. Install Dependencies

Install all required Python packages.

```bash
pip install -r requirements.txt
```

### 3. Run the Application

Start the Flask-SocketIO development server.

```bash
python app.py
```

The application will be available at `http://127.0.0.1:5000`.

### 4. Run Tests

To run the automated tests for the backend API, use `pytest`.

```bash
pytest
```