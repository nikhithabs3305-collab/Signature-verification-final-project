document.addEventListener('DOMContentLoaded', () => {

    const verifyBtn = document.getElementById('verify-btn');
    const resultContainer = document.getElementById('result-container');
    const debugLog = document.getElementById('debug-log');

    // Helper to log to screen
    function log(originalMsg) {
        console.log(originalMsg);
    }

    log('System initialized v5 - app.js loaded');

    // Store files
    let files = {
        ref: null,
        cur: null
    };

    // Generic function to setup upload logic
    function setupUpload(type) {
        const dropZone = document.getElementById(`drop-zone-${type}`);
        const fileInput = document.getElementById(`file-input-${type}`);
        const previewContainer = document.getElementById(`preview-container-${type}`);
        const previewImage = document.getElementById(`preview-image-${type}`);
        const fileNameDisplay = document.getElementById(`file-name-${type}`);
        const removeBtn = document.getElementById(`remove-${type}`);

        if (!dropZone) {
            log(`Error: Drop zone for ${type} not found`);
            return;
        }

        dropZone.onclick = () => fileInput.click();

        dropZone.ondragover = (e) => {
            e.preventDefault();
            dropZone.classList.add('dragover');
        };

        dropZone.ondragleave = () => {
            dropZone.classList.remove('dragover');
        };

        dropZone.ondrop = (e) => {
            e.preventDefault();
            dropZone.classList.remove('dragover');
            if (e.dataTransfer.files.length) {
                handleFileSelect(e.dataTransfer.files[0], type);
            }
        };

        fileInput.onchange = () => {
            if (fileInput.files.length) {
                handleFileSelect(fileInput.files[0], type);
            }
        };

        removeBtn.onclick = (e) => {
            e.stopPropagation();
            log(`Removed ${type} image`);
            files[type] = null;
            previewContainer.style.display = 'none';
            dropZone.style.display = 'flex';
            fileInput.value = '';
            checkVerifyState();
        };
    }

    function handleFileSelect(file, type) {
        log(`File selected for ${type}: ${file.name} (${(file.size / 1024).toFixed(1)} KB)`);

        if (!file.type.startsWith('image/')) {
            alert('Please upload an image file.');
            return;
        }

        const dropZone = document.getElementById(`drop-zone-${type}`);
        const previewContainer = document.getElementById(`preview-container-${type}`);
        const previewImage = document.getElementById(`preview-image-${type}`);
        const fileNameDisplay = document.getElementById(`file-name-${type}`);

        const reader = new FileReader();
        reader.onload = (e) => {
            files[type] = file;
            previewImage.src = e.target.result;
            previewContainer.style.display = 'block';
            fileNameDisplay.textContent = file.name;
            dropZone.style.display = 'none';

            resultContainer.style.display = 'none';
            checkVerifyState();
        };
        reader.onerror = () => log('Error reading file');
        reader.readAsDataURL(file);
    }

    function checkVerifyState() {
        if (files.ref && files.cur) {
            log('State: Both files present.');
        } else {
            const missing = !files.ref ? 'Reference' : 'Verification';
            log(`State: Waiting for ${missing} image...`);
        }
    }

    // Initialize
    setupUpload('ref');
    setupUpload('cur');

    // Handle Verification
    if (verifyBtn) {
        verifyBtn.onclick = async () => {
            log('Verify button clicked');

            if (!files.ref || !files.cur) {
                log('Error: Missing files check failed');
                alert('Please upload both signatures.');
                return;
            }

            verifyBtn.disabled = true;
            verifyBtn.innerHTML = '<div class="loader"></div> Comparing...';

            const formData = new FormData();
            formData.append('reference', files.ref);
            formData.append('current', files.cur);

            try {
                log('Sending request to server...');
                const response = await fetch('/api/verify-signature', {
                    method: 'POST',
                    body: formData
                });

                log(`Server response: ${response.status}`);

                if (!response.ok) {
                    throw new Error(`Server returned ${response.status}`);
                }

                const data = await response.json();
                log(`Result: ${data.result}`);

                resultContainer.style.display = 'block';

                // Construct the HTML for the result
                let html = `
                    <div class="result-header ${data.result === 'genuine signature' ? 'verified' : 'forged'}">
                        <h3 style="color: ${data.result === 'genuine signature' ? '#22c55e' : '#ef4444'}">${data.result.toUpperCase()}</h3>
                        <p class="confidence-score">Confidence: <strong>${data.confidence}%</strong></p>
                        ${data.comparison ? `<p class="difference-score">Difference: <strong style="color: ${data.comparison.isForgery ? '#ef4444' : '#22c55e'}">${data.comparison.difference}</strong></p>` : ''}
                    </div>
                `;

                // Add comparison details section
                if (data.comparison) {
                    html += `
                        <div class="comparison-container" style="margin-top: 1rem; border-top: 1px solid #eee; padding-top: 1rem; text-align: left;">
                            <h4 style="margin-bottom: 0.5rem; font-size: 0.9rem; color: #666;">Comparison Details:</h4>
                            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 0.5rem; font-size: 0.85rem; font-family: monospace;">
                                <div>Difference:</div>
                                <div style="font-weight: bold; color: ${data.comparison.isForgery ? '#ef4444' : '#22c55e'}">${data.comparison.difference}</div>
                                
                                <div>Threshold:</div>
                                <div style="font-weight: bold;">${data.comparison.threshold}</div>
                                
                                <div>Status:</div>
                                <div style="font-weight: bold; color: ${data.comparison.isForgery ? '#ef4444' : '#22c55e'}">${data.comparison.status}</div>
                                
                                <div>Distance:</div>
                                <div>${data.comparison.distance}</div>
                            </div>
                        </div>
                    `;
                }

                html += `<p style="margin-top: 1rem;">${data.message}</p>`;
                resultContainer.innerHTML = html;

                resultContainer.classList.remove('success', 'failure');
                if (data.result === 'genuine signature') {
                    resultContainer.classList.add('success');
                } else {
                    resultContainer.classList.add('failure');
                }

            } catch (error) {
                console.error(error);
                log(`Error: ${error.message}`);
                alert('Verification error: ' + error.message);
            } finally {
                verifyBtn.innerHTML = 'Compare & Verify';
                verifyBtn.disabled = false;
            }
        };
    } else {
        log('Error: Verify button not found in DOM');
    }

    // Login mock
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.onsubmit = async (e) => {
            e.preventDefault();
            const btn = loginForm.querySelector('button');
            const emailInput = document.getElementById('email');

            btn.innerHTML = '<div class="loader"></div> Signing in...';

            try {
                const response = await fetch('/api/login', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email: emailInput.value })
                });

                if (response.ok) {
                    setTimeout(() => window.location.href = '/dashboard', 500);
                } else {
                    alert('Login failed. Please try again.');
                    btn.innerHTML = 'Sign In';
                }
            } catch (error) {
                console.error('Login error:', error);
                btn.innerHTML = 'Sign In';
            }
        };
    }

    // Signup mock
    const signupForm = document.getElementById('signup-form');
    if (signupForm) {
        signupForm.onsubmit = async (e) => {
            e.preventDefault();
            const btn = signupForm.querySelector('button');
            const emailInput = document.getElementById('email');

            btn.innerText = 'Creating Account...';
            btn.disabled = true;

            setTimeout(async () => {
                // Redirect to login after signup
                alert('Account created successfully! Please log in.');
                window.location.href = '/login';
            }, 1000);
        };
    }
});
