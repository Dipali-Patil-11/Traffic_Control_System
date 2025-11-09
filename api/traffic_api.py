from flask import Blueprint, jsonify
from utils.data_loader import load_data

traffic_bp = Blueprint('traffic', __name__)

@traffic_bp.route('/status')
def traffic_status():
    data = load_data('data/traffic_data.json')
    return jsonify(data)