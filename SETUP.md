# OD Management System - Setup Instructions

This guide will help you set up the complete OD Management System with React Native frontend, Flask backend, and PostgreSQL database.

## Prerequisites

### System Requirements
- **Node.js** (v16 or later)
- **Python** (3.8 or later)
- **PostgreSQL** (12 or later)
- **Git**

### For Mobile Development
- **React Native CLI**: `npm install -g react-native-cli`
- **Android Studio** (for Android development)
- **Xcode** (for iOS development - macOS only)

## Backend Setup (Flask API)

### 1. Navigate to Backend Directory
```bash
cd backend
```

### 2. Create Python Virtual Environment
```bash
# Windows
python -m venv venv
venv\Scripts\activate

# macOS/Linux
python3 -m venv venv
source venv/bin/activate
```

### 3. Install Python Dependencies
```bash
pip install -r requirements.txt
```

### 4. Setup Environment Variables
Create a `.env` file in the backend directory with your configuration:
```env
SECRET_KEY=your-secret-key-here
JWT_SECRET_KEY=your-jwt-secret-key-here

# Database Configuration
DATABASE_URL=postgresql://username:password@localhost:5432/od_management
DB_HOST=localhost
DB_PORT=5432
DB_NAME=od_management
DB_USER=your-db-user
DB_PASSWORD=your-db-password

# Mail Configuration (Optional)
MAIL_SERVER=smtp.gmail.com
MAIL_PORT=587
MAIL_USE_TLS=True
MAIL_USERNAME=your-email@gmail.com
MAIL_PASSWORD=your-app-password

# File Upload Configuration
UPLOAD_FOLDER=uploads
MAX_CONTENT_LENGTH=16777216

# OCR Configuration (Install Tesseract first)
TESSERACT_PATH=/usr/bin/tesseract  # Update for your system
```

### 5. Install OCR Dependencies
```bash
# Windows (using Chocolatey)
choco install tesseract

# macOS
brew install tesseract

# Ubuntu/Debian
sudo apt-get install tesseract-ocr

# Additional Python packages for image processing
pip install opencv-python
```

## Database Setup (PostgreSQL)

### 1. Install PostgreSQL
Download and install PostgreSQL from [postgresql.org](https://www.postgresql.org/downloads/)

### 2. Create Database and User
```bash
# Connect to PostgreSQL
psql -U postgres

# Create database and user
CREATE DATABASE od_management;
CREATE USER od_user WITH PASSWORD 'your_secure_password';
GRANT ALL PRIVILEGES ON DATABASE od_management TO od_user;
\q
```

### 3. Run Database Schema
```bash
cd database
psql -U od_user -d od_management -f schema.sql
```

### 4. Verify Database Setup
```bash
psql -U od_user -d od_management
\dt  # List tables
\q
```

## Mobile App Setup (React Native)

### 1. Navigate to Mobile App Directory
```bash
cd mobile-app
```

### 2. Install Node Dependencies
```bash
npm install
# or
yarn install
```

### 3. Setup React Native Environment

#### For Android Development
1. Install Android Studio
2. Set up Android SDK
3. Create Android Virtual Device (AVD)
4. Add Android SDK to PATH

#### For iOS Development (macOS only)
1. Install Xcode from App Store
2. Install iOS Simulator
3. Install CocoaPods: `sudo gem install cocoapods`
4. Run: `cd ios && pod install`

### 4. Configure API Base URL
Update the API base URL in `src/services/api.ts`:
```typescript
const BASE_URL = Platform.select({
  ios: 'http://localhost:5000/api',
  android: 'http://10.0.2.2:5000/api', // For Android emulator
  default: 'http://your-server-ip:5000/api', // For physical devices
});
```

## Running the Application

### 1. Start the Backend Server
```bash
cd backend
# Activate virtual environment if not already active
python app.py
```
The Flask server will run on `http://localhost:5000`

### 2. Start the Mobile App

#### For Android
```bash
cd mobile-app
npx react-native run-android
```

#### For iOS (macOS only)
```bash
cd mobile-app
npx react-native run-ios
```

#### Metro Bundler (React Native packager)
If not started automatically:
```bash
npx react-native start
```

## Initial Data Setup

### 1. Create Admin User
Access the database and create an admin user:
```sql
INSERT INTO users (email, password_hash, role, name, employee_id, designation, department) 
VALUES (
    'admin@college.edu', 
    -- Hash the password 'admin123' using your preferred method
    'hashed_password_here',
    'admin', 
    'System Administrator', 
    'ADMIN001', 
    'System Administrator', 
    'IT'
);
```

### 2. Test the Application
1. Open the mobile app
2. Try student registration
3. Login with created credentials
4. Test OD request creation

## Troubleshooting

### Common Issues

#### Backend Issues
- **Import errors**: Make sure virtual environment is activated
- **Database connection**: Verify PostgreSQL is running and credentials are correct
- **OCR errors**: Ensure Tesseract is properly installed

#### Mobile App Issues
- **Metro bundler**: Try `npx react-native start --reset-cache`
- **Android build**: Clean build with `cd android && ./gradlew clean`
- **iOS build**: Clean build in Xcode or `cd ios && rm -rf build && xcodebuild clean`

#### Network Issues
- **API connection**: Check if backend server is running
- **CORS errors**: Ensure Flask-CORS is properly configured
- **Emulator network**: Use correct IP addresses for emulator vs physical device

### Development Tips

1. **Hot Reload**: React Native supports hot reload for faster development
2. **Debug Mode**: Use React Native Debugger for better debugging experience
3. **API Testing**: Use tools like Postman to test backend APIs independently
4. **Database GUI**: Use tools like pgAdmin or DBeaver for database management

## Production Deployment

### Backend Deployment
1. Use production-grade WSGI server (Gunicorn)
2. Set up reverse proxy (Nginx)
3. Configure SSL certificates
4. Use environment-specific configuration

### Mobile App Deployment
1. **Android**: Build APK or AAB for Google Play Store
2. **iOS**: Build IPA for App Store distribution
3. Update API URLs to production endpoints
4. Configure app signing and certificates

## Security Considerations

1. **Environment Variables**: Never commit `.env` files
2. **API Keys**: Use secure key management
3. **File Uploads**: Validate file types and sizes
4. **Authentication**: Implement rate limiting
5. **Database**: Use connection pooling and prepared statements

## Next Steps

1. Test all functionality thoroughly
2. Add error handling and logging
3. Implement push notifications
4. Add offline support
5. Setup continuous integration/deployment

For additional help or issues, refer to the documentation of individual components:
- [Flask Documentation](https://flask.palletsprojects.com/)
- [React Native Documentation](https://reactnative.dev/docs/getting-started)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)