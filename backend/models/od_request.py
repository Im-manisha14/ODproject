from app import db
from datetime import datetime

class ODRequest(db.Model):
    __tablename__ = 'od_requests'
    
    id = db.Column(db.Integer, primary_key=True)
    student_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    
    # Event details
    event_name = db.Column(db.String(200), nullable=False)
    event_start_date = db.Column(db.Date, nullable=False)
    event_end_date = db.Column(db.Date, nullable=False)
    event_type = db.Column(db.Enum('intra_college', 'inter_college', name='event_types'), nullable=False)
    
    # Organizer details
    college_name = db.Column(db.String(200), nullable=True)  # For intra-college events
    host_institution = db.Column(db.String(200), nullable=True)  # For inter-college events
    
    # OD Application file
    od_file_path = db.Column(db.String(500), nullable=False)
    od_file_name = db.Column(db.String(200), nullable=False)
    
    # Status and approval
    status = db.Column(db.Enum('pending', 'approved', 'rejected', name='od_status'), default='pending')
    approved_by = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=True)
    approval_date = db.Column(db.DateTime, nullable=True)
    comments = db.Column(db.Text, nullable=True)
    
    # Proof submission status
    proof_submitted = db.Column(db.Boolean, default=False)
    certificate_submitted = db.Column(db.Boolean, default=False)
    
    # Timestamps
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    proofs = db.relationship('Proof', backref='od_request', lazy=True, cascade='all, delete-orphan')
    approver = db.relationship('User', foreign_keys=[approved_by])
    
    def to_dict(self):
        """Convert OD request object to dictionary"""
        return {
            'id': self.id,
            'student_id': self.student_id,
            'student_name': self.student.name if self.student else None,
            'student_roll': self.student.roll_number if self.student else None,
            'student_department': self.student.department if self.student else None,
            'event_name': self.event_name,
            'event_start_date': self.event_start_date.isoformat() if self.event_start_date else None,
            'event_end_date': self.event_end_date.isoformat() if self.event_end_date else None,
            'event_type': self.event_type,
            'college_name': self.college_name,
            'host_institution': self.host_institution,
            'od_file_name': self.od_file_name,
            'status': self.status,
            'approved_by': self.approved_by,
            'approver_name': self.approver.name if self.approver else None,
            'approval_date': self.approval_date.isoformat() if self.approval_date else None,
            'comments': self.comments,
            'proof_submitted': self.proof_submitted,
            'certificate_submitted': self.certificate_submitted,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None
        }
    
    def __repr__(self):
        return f'<ODRequest {self.event_name} - {self.student.name if self.student else "Unknown"}>'