from flask import Blueprint, jsonify
from utils.data_loader import load_data

alerts_bp = Blueprint('alerts', __name__)

@alerts_bp.route('/active')
def active_alerts():
    alerts = load_data('data/alerts.json')
    return jsonify(alerts)