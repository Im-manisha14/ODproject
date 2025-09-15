# OD Management System

A comprehensive On-Duty (OD) management system for educational institutions with separate login portals for students and faculty.

## Tech Stack

- **Frontend**: React Native (Mobile App)
- **Backend**: Flask (Python)
- **Database**: PostgreSQL
- **Authentication**: JWT-based with role separation
- **OCR**: Python libraries (Tesseract/EasyOCR)

## Project Structure

```
od-management-system/
├── backend/                 # Flask API server
│   ├── app.py              # Main Flask application
│   ├── models/             # Database models
│   ├── routes/             # API routes
│   ├── utils/              # Utility functions (OCR, file handling)
│   └── requirements.txt    # Python dependencies
├── mobile-app/             # React Native mobile application
│   ├── src/               # Source code
│   ├── components/        # Reusable components
│   ├── screens/           # App screens
│   └── package.json       # Node.js dependencies
├── database/              # Database setup and migrations
│   ├── schema.sql         # Database schema
│   └── migrations/        # Database migrations
└── README.md             # This file
```

## Features

### Student Features
- Login using College Email/Roll Number + Password
- Submit OD requests with required documents
- Upload proofs after OD completion
- Track OD request status
- Receive notifications and reminders

### Faculty/Admin Features
- Role-based login (Faculty/HOD/Admin)
- View and approve/reject OD requests
- Search and filter OD applications
- Receive notifications for new requests and proof uploads
- Certificate validation through OCR

## Setup Instructions

### Prerequisites
- Node.js and npm
- Python 3.8+
- PostgreSQL
- React Native CLI

### Backend Setup
1. Navigate to backend folder
2. Install dependencies: `pip install -r requirements.txt`
3. Setup PostgreSQL database
4. Run migrations
5. Start Flask server: `python app.py`

### Mobile App Setup
1. Navigate to mobile-app folder
2. Install dependencies: `npm install`
3. For Android: `npx react-native run-android`
4. For iOS: `npx react-native run-ios`

## API Endpoints

- `/api/auth/student-login` - Student authentication
- `/api/auth/faculty-login` - Faculty authentication
- `/api/od/create` - Create OD request
- `/api/od/upload-proof` - Upload proof documents
- `/api/od/list` - List OD requests (faculty)
- `/api/od/approve` - Approve/reject OD request

## Database Schema

- **users** - Student and faculty user information
- **od_requests** - OD request details
- **proofs** - Proof submissions
- **notifications** - System notifications