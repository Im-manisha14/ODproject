import os
from werkzeug.utils import secure_filename
from datetime import datetime

ALLOWED_EXTENSIONS = {'jpg', 'jpeg', 'png', 'pdf'}

def allowed_file(filename):
    """Check if file extension is allowed"""
    return '.' in filename and \
           filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

def save_file(file, folder, user_id, filename):
    """Save uploaded file to appropriate directory"""
    try:
        # Create directory structure: uploads/folder/user_id/
        upload_dir = os.path.join('uploads', folder, str(user_id))
        os.makedirs(upload_dir, exist_ok=True)
        
        # Add timestamp to filename to avoid conflicts
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S_")
        filename = timestamp + secure_filename(filename)
        
        file_path = os.path.join(upload_dir, filename)
        file.save(file_path)
        
        return file_path
        
    except Exception as e:
        raise Exception(f"Error saving file: {str(e)}")

def delete_file(file_path):
    """Delete a file from the filesystem"""
    try:
        if os.path.exists(file_path):
            os.remove(file_path)
            return True
        return False
    except Exception as e:
        print(f"Error deleting file {file_path}: {str(e)}")
        return False

def get_file_info(file_path):
    """Get file information"""
    try:
        if os.path.exists(file_path):
            stat = os.stat(file_path)
            return {
                'size': stat.st_size,
                'created': datetime.fromtimestamp(stat.st_ctime),
                'modified': datetime.fromtimestamp(stat.st_mtime)
            }
        return None
    except Exception as e:
        print(f"Error getting file info for {file_path}: {str(e)}")
        return None