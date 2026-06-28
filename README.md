# Sri Nirvana Plaza | Luxury Hotel Booking & Enterprise Automation Platform

An enterprise-grade, full-stack luxury hotel booking platform and property management system (PMS) designed with modern architecture and automated workflows.

## Technology Stack

### Frontend
- **Framework:** React 19 with TypeScript
- **Build Tool:** Vite
- **Styling:** Tailwind CSS & Custom Glassmorphism UI
- **State Management:** React Context API (`HotelContext.tsx`)
- **Key Views:** Arena-Inspired Guest Home Page, Enterprise Admin Portal, Enterprise Record Detail Inspector

### Backend
- **Framework:** Python Flask (`app.py`, `config.py`)
- **Production Server:** Gunicorn
- **Database & Storage:** Firebase / Firestore Client with Mock Firestore Fallback
- **Authentication:** Google OAuth 2.0 & JWT Session Tokens
- **Core Automation:** Notification Scheduler (Email, SMS, Push), Automated GST Invoice Engine in INR, Local PDF Download Engine

## Directory Hierarchy

- `backend/`: Python Flask web server, REST routes, automated task schedulers, and Firestore service connectors.
- `src/`: React frontend source code, Context providers, API service abstractions, and modular page layouts.
- `docs/`: System architecture documentation, literature survey, deployment guide, and ER diagrams.
- `tests/`: Automated API validation collection and Python unittest scripts.

## Quick Start

### 1. Frontend Development (Vite)
```bash
npm install
npm run dev
```

### 2. Backend Development (Flask)
```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
python app.py
```

### 3. Production Build
```bash
npm run build
```
