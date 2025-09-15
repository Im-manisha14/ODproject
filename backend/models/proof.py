from app import db
from datetime import datetime

class Proof(db.Model):
    __tablename__ = 'proofs'
    
    id = db.Column(db.Integer, primary_key=True)
    od_request_id = db.Column(db.Integer, db.ForeignKey('od_requests.id'), nullable=False)
    
    # Proof details
    proof_type = db.Column(db.Enum('attendance_proof', 'certificate', name='proof_types'), nullable=False)
    file_path = db.Column(db.String(500), nullable=False)
    file_name = db.Column(db.String(200), nullable=False)
    file_size = db.Column(db.Integer, nullable=False)
    file_type = db.Column(db.String(10), nullable=False)  # jpg, png, pdf
    
    # OCR extracted text (for validation)
    extracted_text = db.Column(db.Text, nullable=True)
    validation_status = db.Column(db.Enum('pending', 'validated', 'failed', name='validation_status'), default='pending')
    validation_score = db.Column(db.Float, nullable=True)  # Similarity score (0-1)
    
    # Validation details
    extracted_name = db.Column(db.String(200), nullable=True)
    extracted_event = db.Column(db.String(200), nullable=True)
    extracted_date = db.Column(db.String(50), nullable=True)
    extracted_college = db.Column(db.String(200), nullable=True)
    
    # Timestamps
    uploaded_at = db.Column(db.DateTime, default=datetime.utcnow)
    validated_at = db.Column(db.DateTime, nullable=True)
    
    def to_dict(self):
        """Convert proof object to dictionary"""
        return {
            'id': self.id,
            'od_request_id': self.od_request_id,
            'proof_type': self.proof_type,
            'file_name': self.file_name,
            'file_size': self.file_size,
            'file_type': self.file_type,
            'validation_status': self.validation_status,
            'validation_score': self.validation_score,
            'extracted_name': self.extracted_name,
            'extracted_event': self.extracted_event,
            'extracted_date': self.extracted_date,
            'extracted_college': self.extracted_college,
            'uploaded_at': self.uploaded_at.isoformat() if self.uploaded_at else None,
            'validated_at': self.validated_at.isoformat() if self.validated_at else None
        }
    
    def __repr__(self):
        return f'<Proof {self.proof_type} for OD {self.od_request_id}>'