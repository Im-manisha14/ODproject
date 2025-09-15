# 📱 OD Management System

> **A comprehensive On-Duty (OD) management system for educational institutions with separate mobile portals for students and faculty.**

[![React Native](https://img.shields.io/badge/React_Native-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://reactnative.dev/)
[![Flask](https://img.shields.io/badge/Flask-000000?style=for-the-badge&logo=flask&logoColor=white)](https://flask.palletsprojects.com/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-316192?style=for-the-badge&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![JWT](https://img.shields.io/badge/JWT-black?style=for-the-badge&logo=JSON%20web%20tokens)](https://jwt.io/)

## 🎯 Features

### 👨‍🎓 **For Students**
- ✅ **Dual Login Options** - Email or Roll Number + Password
- ✅ **Smart OD Requests** - Event details with file attachments
- ✅ **Proof Management** - Upload attendance proofs and certificates
- ✅ **Real-time Status** - Track approval/rejection status
- ✅ **Push Notifications** - Instant updates on request status
- ✅ **One Active OD** - System prevents duplicate requests

### 👨‍🏫 **For Faculty/Admin**
- ✅ **Role-based Access** - Faculty/HOD/Admin permissions
- ✅ **Dashboard Analytics** - Quick overview of pending requests
- ✅ **Smart Filtering** - Search by department, date, student, status
- ✅ **OCR Validation** - Automatic certificate verification
- ✅ **Bulk Operations** - Approve/reject multiple requests
- ✅ **Audit Trail** - Complete activity logs

### 🔐 **Security & Compliance**
- ✅ **JWT Authentication** - Secure token-based auth
- ✅ **File Validation** - Safe upload with type checking
- ✅ **Data Encryption** - Secure data transmission
- ✅ **Role Separation** - Strict access controls

## 🏗️ **System Architecture**

```
📁 od-management-system/
├── 📱 mobile-app/           # React Native Mobile Application
│   ├── 📂 src/
│   │   ├── 🖼️ screens/      # Login, Dashboard, OD Forms
│   │   ├── 🧩 components/   # Reusable UI components
│   │   ├── 🔗 navigation/   # App navigation structure
│   │   ├── 🌐 services/     # API integration
│   │   ├── 🎨 contexts/     # State management
│   │   └── 🛠️ utils/        # Helper functions
│   └── 📋 package.json
├── 🐍 backend/              # Flask API Server
│   ├── 🚀 app.py           # Main application entry
│   ├── 📊 models/          # Database models
│   ├── 🛣️ routes/          # API endpoints
│   ├── 🔧 utils/           # OCR, file handling
│   └── 📋 requirements.txt
├── 🗄️ database/            # PostgreSQL Setup
│   ├── 📜 schema.sql       # Complete database schema
│   └── 📖 README.md        # Database documentation
├── 📚 SETUP.md             # Detailed setup guide
└── 📖 README.md            # This file
```

## 🚀 **Quick Start**

### Prerequisites
```bash
# Required software
✅ Node.js 16+
✅ Python 3.8+
✅ PostgreSQL 12+
✅ Git
```

### 1️⃣ **Clone Repository**
```bash
git clone https://github.com/Im-manisha14/ODproject.git
cd ODproject
```

### 2️⃣ **Backend Setup**
```bash
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
```

### 3️⃣ **Database Setup**
```bash
# Create PostgreSQL database
createdb od_management

# Run schema
psql -d od_management -f database/schema.sql
```

### 4️⃣ **Mobile App Setup**
```bash
cd mobile-app
npm install
# For Android
npx react-native run-android
```

📖 **For detailed setup instructions, see [SETUP.md](SETUP.md)**

## 🔧 **Technology Stack**

| Component | Technology | Purpose |
|-----------|------------|---------|
| **Mobile Frontend** | React Native | Cross-platform mobile app |
| **Backend API** | Flask (Python) | RESTful API server |
| **Database** | PostgreSQL | Relational data storage |
| **Authentication** | JWT | Secure token-based auth |
| **OCR Engine** | Tesseract/EasyOCR | Certificate validation |
| **File Storage** | Local filesystem | Document management |
| **UI Framework** | React Native Paper | Material Design components |

## 📋 **API Documentation**

### Authentication Endpoints
```http
POST /api/auth/student-login     # Student authentication
POST /api/auth/faculty-login     # Faculty authentication  
POST /api/auth/register-student  # Student registration
GET  /api/auth/profile          # Get user profile
```

### OD Management Endpoints
```http
POST /api/od/create             # Create OD request
GET  /api/od/my-requests        # Get user's OD requests
POST /api/od/upload-proof/{id}  # Upload proof documents
GET  /api/od/proofs/{id}        # Get OD proofs
```

### Admin Panel Endpoints
```http
GET  /admin/od-requests         # List all OD requests (filtered)
PUT  /admin/od-requests/{id}/approve  # Approve OD request
PUT  /admin/od-requests/{id}/reject   # Reject OD request
GET  /admin/dashboard/stats     # Dashboard analytics
```

## 🗃️ **Database Schema**

### Core Tables
- **`users`** - Student and faculty information with role-based access
- **`od_requests`** - Complete OD request lifecycle management  
- **`proofs`** - File attachments with OCR validation results
- **`notifications`** - Real-time notification system

### Key Features
- **Foreign key constraints** for data integrity
- **Enum types** for status management  
- **Indexes** for query optimization
- **Triggers** for automatic timestamps

## 📱 **Mobile App Features**

### Student Portal
- **Modern UI/UX** with Material Design
- **Form Validation** with real-time feedback
- **File Upload** with progress indicators
- **Push Notifications** for status updates
- **Offline Support** for viewing requests

### Faculty Portal  
- **Dashboard Analytics** with charts and stats
- **Advanced Filtering** by multiple criteria
- **Bulk Operations** for efficiency
- **Certificate Validation** with OCR confidence scores
- **Export Capabilities** for reporting

## 🛡️ **Security Features**

- **JWT Token Authentication** with expiration
- **Password Hashing** using bcrypt
- **File Type Validation** to prevent malicious uploads
- **SQL Injection Protection** with parameterized queries
- **CORS Configuration** for API security
- **Role-based Authorization** at endpoint level

## 🤝 **Contributing**

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 **License**

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 👩‍💻 **Author**

**Manisha** - [@Im-manisha14](https://github.com/Im-manisha14)

## 🙏 **Acknowledgments**

- React Native community for excellent documentation
- Flask team for the lightweight web framework  
- PostgreSQL for robust database capabilities
- Material Design for UI/UX guidelines

---

<div align="center">

### 🌟 **Star this repository if you found it helpful!** 

[![GitHub stars](https://img.shields.io/github/stars/Im-manisha14/ODproject?style=social)](https://github.com/Im-manisha14/ODproject/stargazers)
[![GitHub forks](https://img.shields.io/github/forks/Im-manisha14/ODproject?style=social)](https://github.com/Im-manisha14/ODproject/network/members)

</div>