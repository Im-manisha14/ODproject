from flask import Blueprint, request, jsonify, current_app
from flask_jwt_extended import jwt_required, get_jwt_identity, get_jwt
from werkzeug.utils import secure_filename
from models.user import User
from models.od_request import ODRequest
from models.proof import Proof
from models.notification import Notification
from utils.file_handler import save_file, allowed_file
from utils.ocr_processor import extract_text_from_image, validate_certificate
from app import db
from datetime import datetime, date
import os

od_bp = Blueprint('od', __name__)

def create_notification(user_id, title, message, notification_type, od_request_id=None):
    """Create a new notification"""
    notification = Notification(
        user_id=user_id,
        title=title,
        message=message,
        notification_type=notification_type,
        od_request_id=od_request_id
    )
    db.session.add(notification)
    return notification

@od_bp.route('/create', methods=['POST'])
@jwt_required()
def create_od_request():
    """Create a new OD request"""
    try:
        user_id = get_jwt_identity()
        claims = get_jwt()
        
        # Only students can create OD requests
        if claims.get('role') != 'student':
            return jsonify({'error': 'Only students can create OD requests'}), 403
        
        user = User.query.get(user_id)
        if not user:
            return jsonify({'error': 'User not found'}), 404
        
        # Check if student has an active OD request
        active_od = ODRequest.query.filter_by(
            student_id=user_id,
            status='pending'
        ).first()
        
        if active_od:
            return jsonify({'error': 'You already have a pending OD request'}), 409
        
        # Get form data
        event_name = request.form.get('event_name')
        event_start_date = request.form.get('event_start_date')
        event_end_date = request.form.get('event_end_date')
        event_type = request.form.get('event_type')
        college_name = request.form.get('college_name')
        host_institution = request.form.get('host_institution')
        
        # Validation
        if not all([event_name, event_start_date, event_end_date, event_type]):
            return jsonify({'error': 'All required fields must be provided'}), 400
        
        if event_type not in ['intra_college', 'inter_college']:
            return jsonify({'error': 'Invalid event type'}), 400
        
        if event_type == 'intra_college' and not college_name:
            return jsonify({'error': 'College name is required for intra-college events'}), 400
        
        if event_type == 'inter_college' and not host_institution:
            return jsonify({'error': 'Host institution is required for inter-college events'}), 400
        
        # Parse dates
        try:
            start_date = datetime.strptime(event_start_date, '%Y-%m-%d').date()
            end_date = datetime.strptime(event_end_date, '%Y-%m-%d').date()
        except ValueError:
            return jsonify({'error': 'Invalid date format. Use YYYY-MM-DD'}), 400
        
        if start_date < date.today():
            return jsonify({'error': 'Event start date cannot be in the past'}), 400
        
        if end_date < start_date:
            return jsonify({'error': 'Event end date cannot be before start date'}), 400
        
        # Handle file upload
        if 'od_file' not in request.files:
            return jsonify({'error': 'OD application file is required'}), 400
        
        file = request.files['od_file']
        if file.filename == '':
            return jsonify({'error': 'No file selected'}), 400
        
        if not allowed_file(file.filename):
            return jsonify({'error': 'Invalid file type. Only JPG, PNG, PDF are allowed'}), 400
        
        # Save file
        filename = secure_filename(file.filename)
        file_path = save_file(file, 'od_applications', user_id, filename)
        
        # Create OD request
        od_request = ODRequest(
            student_id=user_id,
            event_name=event_name,
            event_start_date=start_date,
            event_end_date=end_date,
            event_type=event_type,
            college_name=college_name,
            host_institution=host_institution,
            od_file_path=file_path,
            od_file_name=filename
        )
        
        db.session.add(od_request)
        db.session.flush()  # Get the ID
        
        # Create notification for student
        create_notification(
            user_id=user_id,
            title="OD Request Submitted",
            message=f"Your OD request for '{event_name}' has been submitted successfully.",
            notification_type="od_submitted",
            od_request_id=od_request.id
        )
        
        # Notify faculty/admins
        faculty_users = User.query.filter(
            User.role.in_(['faculty', 'hod', 'admin']),
            User.department == user.department
        ).all()
        
        for faculty in faculty_users:
            create_notification(
                user_id=faculty.id,
                title="New OD Request",
                message=f"New OD request submitted by {user.name} ({user.roll_number}) for '{event_name}'.",
                notification_type="od_submitted",
                od_request_id=od_request.id
            )
        
        db.session.commit()
        
        return jsonify({
            'message': 'OD request created successfully',
            'od_request': od_request.to_dict()
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@od_bp.route('/my-requests', methods=['GET'])
@jwt_required()
def get_my_od_requests():
    """Get current user's OD requests"""
    try:
        user_id = get_jwt_identity()
        claims = get_jwt()
        
        if claims.get('role') != 'student':
            return jsonify({'error': 'Only students can view their OD requests'}), 403
        
        od_requests = ODRequest.query.filter_by(student_id=user_id).order_by(
            ODRequest.created_at.desc()
        ).all()
        
        return jsonify({
            'od_requests': [req.to_dict() for req in od_requests]
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@od_bp.route('/upload-proof/<int:od_id>', methods=['POST'])
@jwt_required()
def upload_proof(od_id):
    """Upload proof for an OD request"""
    try:
        user_id = get_jwt_identity()
        claims = get_jwt()
        
        if claims.get('role') != 'student':
            return jsonify({'error': 'Only students can upload proofs'}), 403
        
        # Get OD request
        od_request = ODRequest.query.filter_by(id=od_id, student_id=user_id).first()
        if not od_request:
            return jsonify({'error': 'OD request not found'}), 404
        
        if od_request.status != 'approved':
            return jsonify({'error': 'OD request must be approved before uploading proofs'}), 400
        
        # Check if event has ended
        if od_request.event_end_date > date.today():
            return jsonify({'error': 'Cannot upload proof before OD completion'}), 400
        
        proof_type = request.form.get('proof_type')
        if proof_type not in ['attendance_proof', 'certificate']:
            return jsonify({'error': 'Invalid proof type'}), 400
        
        # Handle file upload
        if 'proof_file' not in request.files:
            return jsonify({'error': 'Proof file is required'}), 400
        
        file = request.files['proof_file']
        if file.filename == '':
            return jsonify({'error': 'No file selected'}), 400
        
        if not allowed_file(file.filename):
            return jsonify({'error': 'Invalid file type. Only JPG, PNG, PDF are allowed'}), 400
        
        # Check for duplicate proofs
        existing_proof = Proof.query.filter_by(
            od_request_id=od_id,
            proof_type=proof_type
        ).first()
        
        if existing_proof:
            return jsonify({'error': f'{proof_type.replace("_", " ").title()} already uploaded'}), 409
        
        # Save file
        filename = secure_filename(file.filename)
        file_path = save_file(file, 'proofs', user_id, filename)
        
        # Create proof record
        proof = Proof(
            od_request_id=od_id,
            proof_type=proof_type,
            file_path=file_path,
            file_name=filename,
            file_size=len(file.read()),
            file_type=filename.rsplit('.', 1)[1].lower()
        )
        
        db.session.add(proof)
        
        # Update OD request status
        if proof_type == 'attendance_proof':
            od_request.proof_submitted = True
        elif proof_type == 'certificate':
            od_request.certificate_submitted = True
        
        db.session.flush()
        
        # Process OCR for certificate validation
        if proof_type == 'certificate':
            try:
                # Extract text from image/PDF
                extracted_text = extract_text_from_image(file_path)
                proof.extracted_text = extracted_text
                
                # Validate certificate
                validation_result = validate_certificate(
                    extracted_text,
                    od_request.student.name,
                    od_request.event_name,
                    od_request.event_start_date,
                    od_request.event_end_date,
                    od_request.college_name or od_request.host_institution
                )
                
                proof.validation_status = validation_result['status']
                proof.validation_score = validation_result['score']
                proof.extracted_name = validation_result.get('extracted_name')
                proof.extracted_event = validation_result.get('extracted_event')
                proof.extracted_date = validation_result.get('extracted_date')
                proof.extracted_college = validation_result.get('extracted_college')
                proof.validated_at = datetime.utcnow()
                
            except Exception as ocr_error:
                print(f"OCR processing error: {ocr_error}")
                # Don't fail the upload if OCR fails
                proof.validation_status = 'failed'
        
        # Notify faculty about proof upload
        faculty_users = User.query.filter(
            User.role.in_(['faculty', 'hod', 'admin']),
            User.department == od_request.student.department
        ).all()
        
        for faculty in faculty_users:
            create_notification(
                user_id=faculty.id,
                title="Proof Uploaded",
                message=f"{proof_type.replace('_', ' ').title()} uploaded by {od_request.student.name} for '{od_request.event_name}'.",
                notification_type="proof_submitted",
                od_request_id=od_id
            )
        
        db.session.commit()
        
        return jsonify({
            'message': 'Proof uploaded successfully',
            'proof': proof.to_dict()
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@od_bp.route('/proofs/<int:od_id>', methods=['GET'])
@jwt_required()
def get_od_proofs(od_id):
    """Get proofs for an OD request"""
    try:
        user_id = get_jwt_identity()
        claims = get_jwt()
        
        # Students can only view their own OD proofs
        if claims.get('role') == 'student':
            od_request = ODRequest.query.filter_by(id=od_id, student_id=user_id).first()
        else:
            od_request = ODRequest.query.get(od_id)
        
        if not od_request:
            return jsonify({'error': 'OD request not found'}), 404
        
        proofs = Proof.query.filter_by(od_request_id=od_id).all()
        
        return jsonify({
            'proofs': [proof.to_dict() for proof in proofs]
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@od_bp.route('/reminder/<int:od_id>', methods=['POST'])
@jwt_required()
def send_proof_reminder(od_id):
    """Send reminder to student for proof submission (faculty only)"""
    try:
        claims = get_jwt()
        
        if claims.get('role') not in ['faculty', 'hod', 'admin']:
            return jsonify({'error': 'Only faculty can send reminders'}), 403
        
        od_request = ODRequest.query.get(od_id)
        if not od_request:
            return jsonify({'error': 'OD request not found'}), 404
        
        if od_request.status != 'approved':
            return jsonify({'error': 'OD request must be approved to send reminders'}), 400
        
        # Check if proof submission is pending
        missing_proofs = []
        if not od_request.proof_submitted:
            missing_proofs.append('attendance proof')
        if not od_request.certificate_submitted:
            missing_proofs.append('certificate')
        
        if not missing_proofs:
            return jsonify({'error': 'All proofs have been submitted'}), 400
        
        # Create reminder notification
        reminder_text = ' and '.join(missing_proofs)
        create_notification(
            user_id=od_request.student_id,
            title="Proof Submission Reminder",
            message=f"Please upload your {reminder_text} for the OD request '{od_request.event_name}'.",
            notification_type="proof_reminder" if 'attendance proof' in missing_proofs else "certificate_reminder",
            od_request_id=od_id
        )
        
        db.session.commit()
        
        return jsonify({
            'message': 'Reminder sent successfully'
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500