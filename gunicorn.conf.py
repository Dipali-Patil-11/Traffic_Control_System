# gunicorn.conf.py
import multiprocessing

# Server Socket
bind = "0.0.0.0:8000"

# Worker Processes
workers = multiprocessing.cpu_count() * 2 + 1
worker_class = "eventlet"

# Logging
accesslog = "-"  # Log to stdout
errorlog = "-"   # Log to stdout
loglevel = "info"