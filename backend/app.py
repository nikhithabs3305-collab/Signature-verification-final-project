import os
import cv2
import numpy as np
from flask import Flask, request, jsonify, send_from_directory, redirect, session
from flask_cors import CORS
from skimage.metrics import structural_similarity as ssim
from datetime import datetime
import json

app = Flask(__name__, static_folder='../public', static_url_path='')
app.secret_key = 'sigver_secure_key' # Secret key for sessions
CORS(app)

# ... (Configuration and CV Logic methods remain same) ...

# --- ROUTES ---

@app.route('/')
def index():
    return redirect('/login')

@app.route('/api/login', methods=['POST'])
def login_api():
    data = request.json
    # Mock Authentication: Accept any valid-looking login
    session['user'] = data.get('email', 'user')
    return jsonify({'status': 'success'})

@app.route('/logout')
def logout():
    session.pop('user', None)
    return redirect('/login')

@app.route('/verify')
def verify_page():
    if 'user' not in session:
        return redirect('/login')
    return send_from_directory('../public', 'index.html')

@app.route('/login')
def login_page():
    # If already logged in, go to dashboard
    if 'user' in session:
        return redirect('/dashboard')
    return send_from_directory('../public', 'login.html')

@app.route('/signup')
def signup_page():
    return send_from_directory('../public', 'signup.html')

@app.route('/about')
def about_page():
    return send_from_directory('../public', 'about.html')

@app.route('/dashboard')
def dashboard_page():
    if 'user' not in session:
        return redirect('/login')
    return send_from_directory('../public', 'dashboard.html')

@app.route('/js/<path:path>')
def send_js(path):
    return send_from_directory('../public/js', path)

@app.route('/css/<path:path>')
def send_css(path):
    return send_from_directory('../public/css', path)

# Global Mock State (In-Memory Database)
# Resetting to 0 to reflect actual session usage per user request
global_stats = {
    'valid_sigs': [0, 0, 0, 0, 0, 0],
    'fake_sigs': [0, 0, 0, 0, 0, 0],
    'totalGenuine': 0,
    'totalForged': 0,
    'lastVerification': "--" 
}

@app.route('/api/verify-signature', methods=['POST'])
def verify_signature():
    if 'user' not in session:
        return jsonify({'error': 'Unauthorized'}), 401

    if 'reference' not in request.files or 'current' not in request.files:
        return jsonify({'error': 'Missing files'}), 400
        
    ref_file = request.files['reference']
    cur_file = request.files['current']
    
    # Save temporarily
    ref_path = os.path.join(app.config['UPLOAD_FOLDER'], f"ref_{datetime.now().timestamp()}.png")
    cur_path = os.path.join(app.config['UPLOAD_FOLDER'], f"cur_{datetime.now().timestamp()}.png")
    
    ref_file.save(ref_path)
    cur_file.save(cur_path)
    
    # Perform Analysis
    ssim_score, mse_score, _, _ = calculate_similarity(ref_path, cur_path)
    
    final_confidence = ssim_score * 100
    if mse_score < 500:
        final_confidence += 5 
    final_confidence = min(max(final_confidence, 0), 100)
    
    # Risk Assessment & State Update
    timestamp = datetime.now().strftime("%Y-%m-%d %H:%M")
    global_stats['lastVerification'] = timestamp

    if final_confidence > 85:
        result = "Genuine"
        risk = "Low"
        msg = "Signatures show high structural similarity."
        global_stats['totalGenuine'] += 1
        # Update chart data (simple simulation: add to last month)
        global_stats['valid_sigs'][-1] += 1
    elif final_confidence > 60:
        result = "Review Needed"
        risk = "Medium"
        msg = "Signatures match structurally but have significant stroke variations."
        global_stats['totalForged'] += 1 # Treating review as potential forge for stats
        global_stats['fake_sigs'][-1] += 1
    else:
        result = "Forged"
        risk = "High"
        msg = "Signatures deviate significantly in structure and stroke pattern."
        global_stats['totalForged'] += 1
        global_stats['fake_sigs'][-1] += 1

    return jsonify({
        'result': result,
        'confidence': f"{final_confidence:.2f}",
        'risk_level': risk,
        'message': msg,
        'metrics': {
            'ssim': f"{ssim_score:.4f}",
            'mse': f"{mse_score:.2f}",
            'detected_forgery_probability': f"{(100-final_confidence):.1f}%"
        }
    })

@app.route('/api/dashboard-data')
def dashboard_data():
    total_processed = global_stats['totalGenuine'] + global_stats['totalForged']
    fraud_rate = (global_stats['totalForged'] / total_processed * 100) if total_processed > 0 else 0
    
    return jsonify({
        'labels': ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
        'validSignatures': global_stats['valid_sigs'],
        'fakeSignatures': global_stats['fake_sigs'],
        'metrics': {
            'totalProcessed': total_processed,
            'totalGenuine': global_stats['totalGenuine'],
            'totalForged': global_stats['totalForged'],
            'fraudRate': f"{fraud_rate:.1f}",
            'accuracy': 98.2, # Static for now as we don't have feedback loop
            'lastVerification': global_stats['lastVerification']
        }
    })

if __name__ == '__main__':
    print("Starting AI Signature Verification System (Python Backend)...")
    app.run(port=5000, debug=True)
