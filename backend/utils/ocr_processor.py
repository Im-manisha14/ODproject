import pytesseract
import easyocr
from PIL import Image
import cv2
import numpy as np
import re
from datetime import datetime
import os

# Initialize EasyOCR reader
ocr_reader = easyocr.Reader(['en'])

def preprocess_image(image_path):
    """Preprocess image for better OCR results"""
    try:
        # Read image
        image = cv2.imread(image_path)
        
        # Convert to grayscale
        gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
        
        # Apply noise reduction
        denoised = cv2.medianBlur(gray, 3)
        
        # Apply thresholding
        _, thresh = cv2.threshold(denoised, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)
        
        return thresh
        
    except Exception as e:
        print(f"Error preprocessing image: {str(e)}")
        return None

def extract_text_with_tesseract(image_path):
    """Extract text using Tesseract OCR"""
    try:
        # Preprocess image
        processed_image = preprocess_image(image_path)
        if processed_image is None:
            # Fallback to original image
            processed_image = Image.open(image_path)
        
        # Extract text
        text = pytesseract.image_to_string(processed_image, config='--psm 6')
        return text.strip()
        
    except Exception as e:
        print(f"Tesseract OCR error: {str(e)}")
        return ""

def extract_text_with_easyocr(image_path):
    """Extract text using EasyOCR"""
    try:
        # Read and process image
        results = ocr_reader.readtext(image_path)
        
        # Combine all detected text
        text_parts = []
        for (bbox, text, confidence) in results:
            if confidence > 0.5:  # Only include text with good confidence
                text_parts.append(text)
        
        return ' '.join(text_parts)
        
    except Exception as e:
        print(f"EasyOCR error: {str(e)}")
        return ""

def extract_text_from_image(image_path):
    """Extract text from image using multiple OCR engines"""
    try:
        # Try both OCR methods and combine results
        tesseract_text = extract_text_with_tesseract(image_path)
        easyocr_text = extract_text_with_easyocr(image_path)
        
        # Use the longer result (usually more accurate)
        if len(tesseract_text) > len(easyocr_text):
            primary_text = tesseract_text
            secondary_text = easyocr_text
        else:
            primary_text = easyocr_text
            secondary_text = tesseract_text
        
        # Combine texts if they're significantly different
        combined_text = primary_text
        if secondary_text and len(secondary_text) > len(primary_text) * 0.5:
            combined_text += "\n\n" + secondary_text
        
        return combined_text
        
    except Exception as e:
        print(f"OCR extraction error: {str(e)}")
        return ""

def extract_name_from_text(text):
    """Extract potential names from text"""
    # Common patterns for names in certificates
    name_patterns = [
        r"(?:name|awarded to|presented to|this certifies that)\s*:?\s*([A-Z][a-z]+(?: [A-Z][a-z]+)*)",
        r"([A-Z][a-z]+(?: [A-Z][a-z]+)*)\s*(?:has|is hereby|successfully)",
        r"Mr\.?\s+([A-Z][a-z]+(?: [A-Z][a-z]+)*)",
        r"Ms\.?\s+([A-Z][a-z]+(?: [A-Z][a-z]+)*)",
    ]
    
    for pattern in name_patterns:
        matches = re.findall(pattern, text, re.IGNORECASE)
        if matches:
            return matches[0] if isinstance(matches[0], str) else ' '.join(matches[0])
    
    return None

def extract_event_from_text(text):
    """Extract event name from text"""
    # Common patterns for event names
    event_patterns = [
        r"(?:event|conference|workshop|seminar|competition|hackathon|symposium)\s*:?\s*([A-Za-z0-9\s\-\.,]+)",
        r"(?:participated in|attended)\s+([A-Za-z0-9\s\-\.,]+?)(?:\s+(?:held|conducted|organized))",
        r"certificate of (?:participation|attendance|completion) (?:in|for)\s+([A-Za-z0-9\s\-\.,]+)"
    ]
    
    for pattern in event_patterns:
        matches = re.findall(pattern, text, re.IGNORECASE)
        if matches:
            return matches[0].strip()
    
    return None

def extract_dates_from_text(text):
    """Extract dates from text"""
    # Common date patterns
    date_patterns = [
        r"\b(\d{1,2}[-/]\d{1,2}[-/]\d{4})\b",
        r"\b(\d{4}[-/]\d{1,2}[-/]\d{1,2})\b",
        r"\b(\d{1,2}\s+(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+\d{4})\b",
        r"\b((?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+\d{1,2},?\s+\d{4})\b"
    ]
    
    dates = []
    for pattern in date_patterns:
        matches = re.findall(pattern, text, re.IGNORECASE)
        dates.extend(matches)
    
    return dates

def extract_college_from_text(text):
    """Extract college/institution name from text"""
    # Common patterns for institution names
    college_patterns = [
        r"(?:college|university|institute|school)\s*:?\s*([A-Za-z\s]+(?:college|university|institute|school))",
        r"([A-Za-z\s]+(?:college|university|institute|school))",
        r"(?:organized by|conducted by|hosted by)\s+([A-Za-z\s\-\.,]+)"
    ]
    
    for pattern in college_patterns:
        matches = re.findall(pattern, text, re.IGNORECASE)
        if matches:
            return matches[0].strip()
    
    return None

def calculate_similarity(text1, text2):
    """Calculate similarity between two texts"""
    if not text1 or not text2:
        return 0.0
    
    # Convert to lowercase for comparison
    text1 = text1.lower().strip()
    text2 = text2.lower().strip()
    
    # Simple similarity calculation based on common words
    words1 = set(re.findall(r'\b\w+\b', text1))
    words2 = set(re.findall(r'\b\w+\b', text2))
    
    if not words1 or not words2:
        return 0.0
    
    # Calculate Jaccard similarity
    intersection = len(words1.intersection(words2))
    union = len(words1.union(words2))
    
    return intersection / union if union > 0 else 0.0

def validate_certificate(extracted_text, student_name, event_name, event_start_date, event_end_date, institution_name):
    """Validate certificate against OD request details"""
    try:
        # Extract information from certificate
        extracted_name = extract_name_from_text(extracted_text)
        extracted_event = extract_event_from_text(extracted_text)
        extracted_dates = extract_dates_from_text(extracted_text)
        extracted_college = extract_college_from_text(extracted_text)
        
        # Calculate similarity scores
        name_score = 0.0
        event_score = 0.0
        date_score = 0.0
        college_score = 0.0
        
        if extracted_name:
            name_score = calculate_similarity(extracted_name, student_name)
        
        if extracted_event:
            event_score = calculate_similarity(extracted_event, event_name)
        
        if extracted_college and institution_name:
            college_score = calculate_similarity(extracted_college, institution_name)
        
        # Check date overlap (simplified)
        if extracted_dates:
            # This is a simplified date check - in production, you'd want more robust date parsing
            date_score = 0.5  # Give partial credit for having dates
        
        # Calculate overall validation score
        weights = {'name': 0.3, 'event': 0.4, 'college': 0.2, 'date': 0.1}
        overall_score = (
            name_score * weights['name'] +
            event_score * weights['event'] +
            college_score * weights['college'] +
            date_score * weights['date']
        )
        
        # Determine validation status
        if overall_score >= 0.7:
            status = 'validated'
        elif overall_score >= 0.4:
            status = 'pending'  # Manual review needed
        else:
            status = 'failed'
        
        return {
            'status': status,
            'score': round(overall_score, 2),
            'extracted_name': extracted_name,
            'extracted_event': extracted_event,
            'extracted_date': extracted_dates[0] if extracted_dates else None,
            'extracted_college': extracted_college,
            'name_score': round(name_score, 2),
            'event_score': round(event_score, 2),
            'college_score': round(college_score, 2),
            'date_score': round(date_score, 2)
        }
        
    except Exception as e:
        print(f"Certificate validation error: {str(e)}")
        return {
            'status': 'failed',
            'score': 0.0,
            'error': str(e)
        }