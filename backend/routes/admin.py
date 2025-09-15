from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity, get_jwt
from models.user import User
from models.od_request import ODRequest
from models.proof import Proof
from models.notification import Notification
from app import db
from datetime import datetime, date
from sqlalchemy import or_, and_

admin_bp = Blueprint('admin', __name__)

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

@admin_bp.route('/od-requests', methods=['GET'])
@jwt_required()
def get_all_od_requests():
    """Get all OD requests (faculty/admin view)"""
    try:
        claims = get_jwt()
        user_id = get_jwt_identity()
        
        if claims.get('role') not in ['faculty', 'hod', 'admin']:
            return jsonify({'error': 'Access denied'}), 403
        
        user = User.query.get(user_id)
        
        # Build query based on user role and filters
        query = ODRequest.query
        
        # Faculty can only see requests from their department
        if claims.get('role') == 'faculty':
            query = query.join(User, ODRequest.student_id == User.id).filter(
                User.department == user.department
            )
        
        # Apply filters from query parameters
        status = request.args.get('status')
        department = request.args.get('department')
        event_type = request.args.get('event_type')
        start_date = request.args.get('start_date')
        end_date = request.args.get('end_date')
        student_name = request.args.get('student_name')
        roll_number = request.args.get('roll_number')
        
        if status and status != 'all':
            query = query.filter(ODRequest.status == status)
        
        if department:
            query = query.join(User, ODRequest.student_id == User.id).filter(
                User.department == department
            )
        
        if event_type:
            query = query.filter(ODRequest.event_type == event_type)
        
        if start_date:
            try:
                start_date_obj = datetime.strptime(start_date, '%Y-%m-%d').date()
                query = query.filter(ODRequest.event_start_date >= start_date_obj)
            except ValueError:
                return jsonify({'error': 'Invalid start_date format. Use YYYY-MM-DD'}), 400
        
        if end_date:
            try:
                end_date_obj = datetime.strptime(end_date, '%Y-%m-%d').date()
                query = query.filter(ODRequest.event_end_date <= end_date_obj)
            except ValueError:
                return jsonify({'error': 'Invalid end_date format. Use YYYY-MM-DD'}), 400
        
        if student_name:
            query = query.join(User, ODRequest.student_id == User.id).filter(
                User.name.ilike(f'%{student_name}%')
            )
        
        if roll_number:
            query = query.join(User, ODRequest.student_id == User.id).filter(
                User.roll_number.ilike(f'%{roll_number}%')
            )
        
        # Get results with pagination
        page = request.args.get('page', 1, type=int)
        per_page = request.args.get('per_page', 20, type=int)
        
        od_requests = query.order_by(ODRequest.created_at.desc()).paginate(
            page=page,
            per_page=per_page,
            error_out=False
        )
        
        return jsonify({
            'od_requests': [req.to_dict() for req in od_requests.items],
            'total': od_requests.total,
            'pages': od_requests.pages,
            'current_page': page,
            'per_page': per_page
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@admin_bp.route('/od-requests/<int:od_id>', methods=['GET'])
@jwt_required()
def get_od_request_details(od_id):
    """Get detailed view of an OD request"""
    try:
        claims = get_jwt()
        user_id = get_jwt_identity()
        
        if claims.get('role') not in ['faculty', 'hod', 'admin']:
            return jsonify({'error': 'Access denied'}), 403
        
        user = User.query.get(user_id)
        
        # Get OD request
        od_request = ODRequest.query.get(od_id)
        if not od_request:
            return jsonify({'error': 'OD request not found'}), 404
        
        # Faculty can only see requests from their department
        if claims.get('role') == 'faculty' and od_request.student.department != user.department:
            return jsonify({'error': 'Access denied'}), 403
        
        # Get associated proofs
        proofs = Proof.query.filter_by(od_request_id=od_id).all()
        
        return jsonify({
            'od_request': od_request.to_dict(),
            'proofs': [proof.to_dict() for proof in proofs]
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@admin_bp.route('/od-requests/<int:od_id>/approve', methods=['PUT'])
@jwt_required()
def approve_od_request(od_id):
    """Approve an OD request"""
    try:
        claims = get_jwt()
        user_id = get_jwt_identity()
        
        if claims.get('role') not in ['faculty', 'hod', 'admin']:
            return jsonify({'error': 'Access denied'}), 403
        
        user = User.query.get(user_id)
        
        # Get OD request
        od_request = ODRequest.query.get(od_id)
        if not od_request:
            return jsonify({'error': 'OD request not found'}), 404
        
        # Faculty can only approve requests from their department
        if claims.get('role') == 'faculty' and od_request.student.department != user.department:
            return jsonify({'error': 'Access denied'}), 403
        
        if od_request.status != 'pending':
            return jsonify({'error': 'OD request is not pending'}), 400
        
        # Get approval data
        data = request.get_json()
        comments = data.get('comments', '')
        
        # Update OD request
        od_request.status = 'approved'
        od_request.approved_by = user_id
        od_request.approval_date = datetime.utcnow()
        od_request.comments = comments
        
        # Create notification for student
        create_notification(
            user_id=od_request.student_id,
            title="OD Request Approved",
            message=f"Your OD request for '{od_request.event_name}' has been approved by {user.name}." + 
                   (f" Comments: {comments}" if comments else ""),
            notification_type="od_approved",
            od_request_id=od_id
        )
        
        db.session.commit()
        
        return jsonify({
            'message': 'OD request approved successfully',
            'od_request': od_request.to_dict()
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@admin_bp.route('/od-requests/<int:od_id>/reject', methods=['PUT'])
@jwt_required()
def reject_od_request(od_id):
    """Reject an OD request"""
    try:
        claims = get_jwt()
        user_id = get_jwt_identity()
        
        if claims.get('role') not in ['faculty', 'hod', 'admin']:
            return jsonify({'error': 'Access denied'}), 403
        
        user = User.query.get(user_id)
        
        # Get OD request
        od_request = ODRequest.query.get(od_id)
        if not od_request:
            return jsonify({'error': 'OD request not found'}), 404
        
        # Faculty can only reject requests from their department
        if claims.get('role') == 'faculty' and od_request.student.department != user.department:
            return jsonify({'error': 'Access denied'}), 403
        
        if od_request.status != 'pending':
            return jsonify({'error': 'OD request is not pending'}), 400
        
        # Get rejection data
        data = request.get_json()
        comments = data.get('comments', '')
        
        if not comments:
            return jsonify({'error': 'Comments are required for rejection'}), 400
        
        # Update OD request
        od_request.status = 'rejected'
        od_request.approved_by = user_id
        od_request.approval_date = datetime.utcnow()
        od_request.comments = comments
        
        # Create notification for student
        create_notification(
            user_id=od_request.student_id,
            title="OD Request Rejected",
            message=f"Your OD request for '{od_request.event_name}' has been rejected by {user.name}. Reason: {comments}",
            notification_type="od_rejected",
            od_request_id=od_id
        )
        
        db.session.commit()
        
        return jsonify({
            'message': 'OD request rejected successfully',
            'od_request': od_request.to_dict()
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@admin_bp.route('/dashboard/stats', methods=['GET'])
@jwt_required()
def get_dashboard_stats():
    """Get dashboard statistics"""
    try:
        claims = get_jwt()
        user_id = get_jwt_identity()
        
        if claims.get('role') not in ['faculty', 'hod', 'admin']:
            return jsonify({'error': 'Access denied'}), 403
        
        user = User.query.get(user_id)
        
        # Build base query based on user role
        base_query = ODRequest.query
        if claims.get('role') == 'faculty':
            base_query = base_query.join(User, ODRequest.student_id == User.id).filter(
                User.department == user.department
            )
        
        # Get statistics
        total_requests = base_query.count()
        pending_requests = base_query.filter(ODRequest.status == 'pending').count()
        approved_requests = base_query.filter(ODRequest.status == 'approved').count()
        rejected_requests = base_query.filter(ODRequest.status == 'rejected').count()
        
        # Proof submission statistics
        approved_with_proofs = base_query.filter(
            and_(ODRequest.status == 'approved', ODRequest.proof_submitted == True)
        ).count()
        
        approved_with_certificates = base_query.filter(
            and_(ODRequest.status == 'approved', ODRequest.certificate_submitted == True)
        ).count()
        
        # Recent requests (last 7 days)
        seven_days_ago = datetime.now().date() - datetime.timedelta(days=7)
        recent_requests = base_query.filter(
            ODRequest.created_at >= seven_days_ago
        ).count()
        
        return jsonify({
            'total_requests': total_requests,
            'pending_requests': pending_requests,
            'approved_requests': approved_requests,
            'rejected_requests': rejected_requests,
            'approved_with_proofs': approved_with_proofs,
            'approved_with_certificates': approved_with_certificates,
            'recent_requests': recent_requests
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@admin_bp.route('/students', methods=['GET'])
@jwt_required()
def get_students():
    """Get list of students (admin only)"""
    try:
        claims = get_jwt()
        
        if claims.get('role') not in ['hod', 'admin']:
            return jsonify({'error': 'Access denied'}), 403
        
        # Apply filters
        department = request.args.get('department')
        year = request.args.get('year')
        search = request.args.get('search')
        
        query = User.query.filter(User.role == 'student')
        
        if department:
            query = query.filter(User.department == department)
        
        if year:
            query = query.filter(User.year == int(year))
        
        if search:
            query = query.filter(
                or_(
                    User.name.ilike(f'%{search}%'),
                    User.roll_number.ilike(f'%{search}%'),
                    User.email.ilike(f'%{search}%')
                )
            )
        
        # Pagination
        page = request.args.get('page', 1, type=int)
        per_page = request.args.get('per_page', 50, type=int)
        
        students = query.order_by(User.name).paginate(
            page=page,
            per_page=per_page,
            error_out=False
        )
        
        return jsonify({
            'students': [student.to_dict() for student in students.items],
            'total': students.total,
            'pages': students.pages,
            'current_page': page,
            'per_page': per_page
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@admin_bp.route('/departments', methods=['GET'])
@jwt_required()
def get_departments():
    """Get list of departments"""
    try:
        claims = get_jwt()
        
        if claims.get('role') not in ['faculty', 'hod', 'admin']:
            return jsonify({'error': 'Access denied'}), 403
        
        # Get distinct departments from students
        departments = db.session.query(User.department).filter(
            User.department.isnot(None),
            User.role == 'student'
        ).distinct().all()
        
        department_list = [dept[0] for dept in departments if dept[0]]
        
        return jsonify({
            'departments': sorted(department_list)
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500