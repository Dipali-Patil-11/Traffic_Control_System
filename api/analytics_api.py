from flask import Blueprint, jsonify, request
import random

analytics_bp = Blueprint('analytics', __name__)

@analytics_bp.route('/trends')
def traffic_trends():
    """
    Provides historical trend data based on a specified period.
    """
    period = request.args.get('period', 'daily')

    labels = []
    values = []

    if period == 'daily':
        labels = [f"{h:02d}:00" for h in range(0, 24, 2)]  # Labels for every 2 hours
        values = [random.randint(200, 800) for _ in labels]
    elif period == 'weekly':
        labels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
        values = [random.randint(3000, 5000) for _ in labels]
    elif period == 'monthly':
        labels = ["Week 1", "Week 2", "Week 3", "Week 4"]
        values = [random.randint(20000, 35000) for _ in labels]

    return jsonify({"labels": labels, "values": values})