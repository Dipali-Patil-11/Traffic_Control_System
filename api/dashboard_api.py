from flask import Blueprint, jsonify
import random
import time

dashboard_bp = Blueprint('dashboard', __name__)

def get_dashboard_data_for_socket():
    """
    Generates a consolidated data object for the dashboard.
    This simulates a real-time data feed from the AI backend.
    """
    # --- Mock Lane Data Generation ---
    lanes = []
    statuses = ["Normal", "Congested", "Clear", "Normal"] # Skew towards Normal
    for i in range(1, 5):
        count = random.randint(5, 60)
        status = "Congested" if count > 45 else ("Clear" if count < 15 else "Normal")
        lanes.append({
            "name": f"Lane {i}",
            "count": count,
            "status": status
        })

    # --- "AI" Logic: Find the most congested lane ---
    most_congested_lane = max(lanes, key=lambda lane: lane['count'])

    # --- Mock AI Control Data Generation ---
    ai_data = {
        "active_lane": most_congested_lane['name'],
        "time_remaining": random.randint(10, 90),
        "reward_trend": round(random.uniform(-0.5, 0.5), 3)
    }

    # --- Mock Alerts Data Generation ---
    alerts = []
    congested_lanes = [lane['name'] for lane in lanes if lane['status'] == 'Congested']
    if congested_lanes:
        alerts.append({
            "type": "High Congestion",
            "message": f"Heavy traffic in {', '.join(congested_lanes)}.",
            "timestamp": int(time.time() * 1000) # milliseconds
        })

    return {
        "ai": ai_data,
        "lanes": lanes,
        "alerts": alerts
    }

@dashboard_bp.route('/data')
def get_dashboard_data():
    """
    Provides a consolidated JSON object for the main dashboard UI via HTTP.
    """
    return jsonify(get_dashboard_data_for_socket())