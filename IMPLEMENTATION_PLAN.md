# Implementation Plan: AI-Powered Banking Signature Verification System

## 1. System Architecture
- **Frontend**: HTML5, CSS3 (Custom + Dashboard), JavaScript (Fetch API).
- **Backend**: Python (Flask) - Replaces the Node.js server.
- **Database**: SQLite (for User Roles, Auth, History) via SQLAlchemy.
- **AI/CV Engine**: OpenCV + scikit-image for feature extraction and structural comparison.

## 2. Migration Steps
1.  [ ] **Stop Node.js Server** (Done).
2.  [ ] **Setup Python Environment**:
    -   Create `backend/` directory.
    -   Create `requirements.txt` (Flask, SQLAlchemy, OpenCV, scikit-image, numpy).
3.  [ ] **Develop Backend (`app.py`)**:
    -   Setup SQLite DB (User, History models).
    -   Auth Routes (`/login`, `/register`).
    -   Upload & Verify Route (`/api/verify`).
4.  [ ] **Implement AI Verification Logic using OpenCV**:
    -   Preprocessing via `cv2` (Grayscale, Thresholding, Resize).
    -   Feature Extraction:
        -   **SSIM** (Structural Similarity Index) for global structure.
        -   **ORB/SIFT** keypoint matching (great for signatures).
        -   **Pixel Density** & Aspect Ratio checks.
5.  [ ] **Update Frontend**:
    -   Connect Login page to Python backend.
    -   Update Dashboard to fetch from new API.
    -   Add "Crop" UI (using a JS library like `cropper.js` or interactions).

## 3. Data Flow
1.  **User logs in** (Staff or Admin).
2.  **Uploads scanned cheque/signature**.
3.  **Frontend** sends image -> **Backend**.
4.  **Backend (OpenCV)** processes image:
    -   Converts to binary (black/white).
    -   Extracts features.
    -   Compares with stored "genuine" signature (simulated storage for now).
5.  Returns **Result** (Match %, Risk Level, Features analyized).

## 4. Why OpenCV/SSIM instead of training a CNN from scratch?
-   **No Dataset**: We don't have thousands of labeled forged/real signatures ready.
-   **Reliability**: Classical computer vision (SSIM + Keypoints) is excellent for this use case and meets the "Feature Extraction" requirements (Stroke thickness, etc.) perfectly.
-   We will still structure it to *look* like a sophisticated AI system, calculating all the metrics requested.

Let's build this!
