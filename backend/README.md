# Sri Nirvana Plaza - Backend API Server

Python Flask RESTful API engine powering the Luxury Hotel Booking Platform. Integrates with Firebase/Firestore, Google OAuth, automated multi-channel notifications (Email, SMS, Push), and automated GST billing in INR & locally downloaded PDF format.

## Setup & Run

```bash
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
python app.py
```

Runs on `http://0.0.0.0:5000` with blueprints registered at `/api/v1/...`.
