# SigVer - Signature Verification System

A comprehensive signature verification system with dual backend implementations (Node.js and Python Flask) for detecting forged signatures using advanced computer vision techniques.

## Features

- **Dual Backend Architecture**: Node.js (Express + Jimp) and Python Flask (OpenCV + scikit-image)
- **Real-time Signature Verification**: Compare reference and current signatures
- **Dashboard Analytics**: Track verification statistics and fraud detection rates
- **Modern UI**: Responsive web interface with authentication
- **Image Processing**: Advanced algorithms for signature analysis

## Technology Stack

### Node.js Backend
- **Express.js**: Web framework
- **Jimp**: Image processing library
- **Multer**: File upload handling
- **Express Session**: User authentication

### Python Flask Backend
- **Flask**: Web framework
- **OpenCV**: Computer vision library
- **NumPy**: Numerical computing
- **Flask-CORS**: Cross-origin resource sharing

### Frontend
- **HTML5/CSS3/JavaScript**: Modern web technologies
- **Responsive Design**: Mobile-friendly interface
- **FontAwesome**: Icon library

## Installation & Setup

### Prerequisites
- Node.js (v14 or higher)
- Python (v3.7 or higher)
- npm or yarn
- pip

### Backend Setup

#### Node.js Backend (Port 3000)
```bash
cd sign
npm install
node server.js
```

#### Python Flask Backend (Port 5000)
```bash
cd sign/backend
pip install -r requirements.txt
python app.py
```

### Running the Application

1. **Start Node.js Backend**:
   ```bash
   cd sign
   node server.js
   ```
   - Server runs on: http://localhost:3000
   - Serves frontend static files

2. **Start Python Backend** (Optional alternative):
   ```bash
   cd sign/backend
   python app.py
   ```
   - Server runs on: http://localhost:5000

## Project Structure

```
sign/
├── backend/                 # Python Flask backend
│   ├── app.py              # Flask application
│   ├── requirements.txt    # Python dependencies
│   ├── static/            # Static files
│   └── templates/         # HTML templates
├── public/                 # Frontend static files
│   ├── css/               # Stylesheets
│   ├── js/                # JavaScript files
│   ├── images/            # Image assets
│   ├── about.html         # About page
│   ├── dashboard.html     # Dashboard page
│   ├── login.html         # Login page
│   ├── signup.html        # Signup page
│   └── verify.html        # Verification page
├── uploads/               # File upload directory
├── node_modules/          # Node.js dependencies
├── package.json           # Node.js configuration
├── server.js              # Node.js server
└── IMPLEMENTATION_PLAN.md # Project documentation
```

## API Endpoints

### Authentication
- `POST /api/login` - User login
- `GET /logout` - User logout

### Signature Verification
- `POST /api/verify-signature` - Verify signature comparison
- `GET /api/dashboard-data` - Get dashboard statistics

### Pages
- `GET /` - Root redirect
- `GET /login` - Login page
- `GET /signup` - Signup page
- `GET /dashboard` - Dashboard (protected)
- `GET /verify` - Verification page (protected)
- `GET /about` - About page

## Verification Algorithm

The system uses multiple techniques for signature verification:

1. **Image Preprocessing**: Grayscale conversion and noise reduction
2. **Structural Similarity (SSIM)**: Measures perceived quality and structural alignment
3. **Pixel Analysis (MSE)**: Detects subtle deviations in stroke patterns
4. **Distance Metrics**: Calculates pixel-level differences

## Usage

1. **Login**: Use any email address for mock authentication
2. **Upload Signatures**: Submit reference and suspect signature images
3. **Verify**: System analyzes and provides authenticity results
4. **Dashboard**: View verification statistics and trends

## Development

### Adding New Features
- Frontend: Modify files in `/public`
- Node.js Backend: Edit `server.js`
- Python Backend: Edit `backend/app.py`

### Customization
- Adjust verification thresholds in server files
- Modify UI styling in `/public/css/`
- Add new verification algorithms in backend files

## License

ISC License

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## Support

For issues and questions, please open an issue on GitHub.
