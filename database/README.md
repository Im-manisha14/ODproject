# Database Setup Instructions

## Prerequisites
- PostgreSQL installed and running
- Database user with appropriate privileges

## Setup Steps

### 1. Create Database
```sql
-- Connect to PostgreSQL as superuser
CREATE DATABASE od_management;
CREATE USER od_user WITH PASSWORD 'your_secure_password';
GRANT ALL PRIVILEGES ON DATABASE od_management TO od_user;
```

### 2. Run Schema
```bash
# Connect to the database and run the schema
psql -U od_user -d od_management -f schema.sql
```

### 3. Environment Configuration
Update the `.env` file in the backend directory with your database credentials:

```
DATABASE_URL=postgresql://od_user:your_secure_password@localhost:5432/od_management
DB_HOST=localhost
DB_PORT=5432
DB_NAME=od_management
DB_USER=od_user
DB_PASSWORD=your_secure_password
```

### 4. Verify Installation
Run the following commands to verify the database setup:

```sql
-- Check tables
\dt

-- Verify sample data
SELECT * FROM users WHERE role = 'admin';

-- Check constraints and indexes
\d users
\d od_requests
\d proofs
\d notifications
```

## Database Features

### User Management
- Role-based access control (student, faculty, hod, admin)
- Separate fields for students and faculty
- Unique constraints on email, roll_number, and employee_id

### OD Request Workflow
- Complete lifecycle tracking (pending → approved/rejected)
- Event type classification (intra_college, inter_college)
- File upload tracking with paths and metadata

### Proof Management
- Dual proof system (attendance_proof + certificate)
- OCR integration for certificate validation
- Validation scoring and status tracking

### Notification System
- Multiple notification types for different events
- Read/unread status tracking
- Timestamp tracking for audit trail

### Performance Optimization
- Strategic indexes on frequently queried columns
- Foreign key constraints for data integrity
- Automatic timestamp updates via triggers

## Sample Queries

### Get pending OD requests for a department
```sql
SELECT od.*, u.name, u.roll_number, u.department
FROM od_requests od
JOIN users u ON od.student_id = u.id
WHERE od.status = 'pending' AND u.department = 'CSE'
ORDER BY od.created_at DESC;
```

### Get proof submission status
```sql
SELECT od.event_name, od.proof_submitted, od.certificate_submitted,
       COUNT(p.id) as proof_count
FROM od_requests od
LEFT JOIN proofs p ON od.id = p.od_request_id
WHERE od.status = 'approved'
GROUP BY od.id, od.event_name, od.proof_submitted, od.certificate_submitted;
```

### Get notification summary for a user
```sql
SELECT notification_type, COUNT(*) as count, 
       SUM(CASE WHEN is_read THEN 1 ELSE 0 END) as read_count
FROM notifications 
WHERE user_id = 1
GROUP BY notification_type;
```