import pytest
from app import app as flask_app, socketio
from api.dashboard_api import get_dashboard_data_for_socket

@pytest.fixture
def app():
    """Create and configure a new app instance for each test."""
    # You can add test-specific configurations here if needed
    # For example, app.config.update({"TESTING": True, ...})
    yield flask_app

@pytest.fixture
def client(app):
    """A test client for the app."""
    return app.test_client()

@pytest.fixture
def socketio_client(app, client):
    """A test client for the Socket.IO server."""
    return socketio.test_client(app, flask_test_client=client)

def test_socketio_connection(socketio_client):
    """Test that a client can connect to the WebSocket server."""
    assert socketio_client.is_connected()

def test_dashboard_data_endpoint(client):
    """
    Test the /api/dashboard/data endpoint to ensure it returns a valid structure.
    """
    response = client.get("/api/dashboard/data")
    assert response.status_code == 200
    
    json_data = response.get_json()
    assert "ai" in json_data
    assert "lanes" in json_data
    assert "alerts" in json_data

@pytest.mark.parametrize("period, expected_label_keys", [
    ("daily", ["00:00", "02:00", "04:00"]), # Check a few expected daily labels
    ("weekly", ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]),
    ("monthly", ["Week 1", "Week 2", "Week 3", "Week 4"]),
    ("invalid", []), # Test with an invalid period, should default to daily
])
def test_analytics_trends_endpoint(client, period, expected_label_keys):
    """
    Test the /api/analytics/trends endpoint for different periods.
    """
    response = client.get(f"/api/analytics/trends?period={period}")
    assert response.status_code == 200
    
    json_data = response.get_json()
    assert "labels" in json_data
    assert "values" in json_data
    assert isinstance(json_data["labels"], list)
    assert isinstance(json_data["values"], list)
    
    if period == "invalid": # Default to daily if invalid
        assert len(json_data["labels"]) > 0 and all(isinstance(label, str) for label in json_data["labels"])
        assert len(json_data["values"]) > 0 and all(isinstance(value, int) for value in json_data["values"])
    else:
        assert len(json_data["labels"]) == len(expected_label_keys) or period == "daily" # Daily has more labels
        for key in expected_label_keys:
            assert key in json_data["labels"]

def test_traffic_status_endpoint(client):
    """
    Test the /api/traffic/status endpoint.
    This test depends on 'data/traffic_data.json' existing.
    """
    response = client.get("/api/traffic/status")
    assert response.status_code == 200
    
    json_data = response.get_json()
    assert "lanes" in json_data
    assert isinstance(json_data["lanes"], list)
    
    # Check if the first lane has the expected keys
    if len(json_data["lanes"]) > 0:
        first_lane = json_data["lanes"][0]
        assert "name" in first_lane
        assert "count" in first_lane
        assert "status" in first_lane

def test_active_alerts_endpoint(client):
    """
    Test the /api/alerts/active endpoint.
    """
    response = client.get("/api/alerts/active")
    assert response.status_code == 200
    json_data = response.get_json()
    # The endpoint should return a list (even if empty) or an error object
    assert isinstance(json_data, (list, dict))

def test_dashboard_update_event(socketio_client):
    """Test that the server emits 'dashboard_update' with the correct data structure."""
    # Manually emit the event to the test client for a deterministic test
    test_data = get_dashboard_data_for_socket()
    socketio.emit('dashboard_update', test_data)

    # Check the messages received by the client
    received = socketio_client.get_received()
    assert len(received) > 0
    update_event = received[0]
    assert update_event['name'] == 'dashboard_update'
    assert 'ai' in update_event['args'][0]
    assert 'lanes' in update_event['args'][0]
    assert 'alerts' in update_event['args'][0]