from flask import Flask, render_template, request
import logging
import os
from dotenv import load_dotenv
from extensions import socketio

# Import the function that generates our data
from api.dashboard_api import get_dashboard_data_for_socket

from api.traffic_api import traffic_bp
from api.alerts_api import alerts_bp
from api.analytics_api import analytics_bp
from api.dashboard_api import dashboard_bp

app = Flask(__name__)

# Load environment variables from .env file
load_dotenv()
app.config['SECRET_KEY'] = os.getenv('SECRET_KEY', 'a-fallback-secret-key-for-development')

# Configure logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')

# Initialize extensions
socketio.init_app(app)

# Register Blueprints
app.register_blueprint(traffic_bp, url_prefix='/api/traffic')
app.register_blueprint(alerts_bp, url_prefix='/api/alerts')
app.register_blueprint(analytics_bp, url_prefix='/api/analytics')
app.register_blueprint(dashboard_bp, url_prefix='/api/dashboard')

def background_data_thread():
    """Generate and emit dashboard data every 5 seconds."""
    while True:
        socketio.sleep(5)
        data = get_dashboard_data_for_socket()
        app.logger.info("Emitting dashboard_update via WebSocket.")
        socketio.emit('dashboard_update', data)

@socketio.on('connect')
def handle_connect():
    """
    This function is called when a new client connects.
    We start the background thread only on the first connection.
    """
    global thread
    if thread is None:
        thread = socketio.start_background_task(target=background_data_thread)
    app.logger.info('Client connected to WebSocket.')

@app.before_request
def log_request_info():
    """Log information about the incoming request."""
    if not request.path.startswith('/static'): # Ignore requests for static files
        app.logger.info(f"Request: {request.method} {request.path}")

@app.after_request
def log_response_info(response):
    """Log information about the outgoing response."""
    if not request.path.startswith('/static'):
        app.logger.info(f"Response: {response.status}")
    return response

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/dashboard')
def dashboard():
    return render_template('dashboard.html')

@app.route('/intersection')
def intersection():
    return render_template('intersection.html')

thread = None # Global variable to hold the background thread instance

if __name__ == '__main__':
    # Use socketio.run() instead of app.run()
    socketio.run(app, debug=True)