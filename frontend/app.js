// MAD-P Frontend JavaScript with API Integration
import './three_animation.js';

// API Base URL
const API_BASE = 'http://localhost:8000';

// Initialize Lucide icons
document.addEventListener('DOMContentLoaded', function() {
    lucide.createIcons();
    
    // Initialize Three.js background
    initBackground();
    
    // Setup event listeners
    setupEventListeners();
    
    // Check backend status
    checkBackendStatus();
});

// Event Listeners
function setupEventListeners() {
    // Individual control buttons
    document.getElementById('analyze-btn').addEventListener('click', () => startAnalysis());
    document.getElementById('test-btn').addEventListener('click', () => runTests());
    document.getElementById('record-btn').addEventListener('click', () => startRecording());
    document.getElementById('produce-btn').addEventListener('click', () => produceVideo());
    
    // Complete pipeline button
    document.getElementById('pipeline-btn').addEventListener('click', () => runCompletePipeline());
}

// API Functions
async function checkBackendStatus() {
    try {
        const response = await fetch(`${API_BASE}/health`);
        if (response.ok) {
            updateStatus('ready', 'Backend connected and ready');
        } else {
            updateStatus('error', 'Backend connection failed');
        }
    } catch (error) {
        updateStatus('error', 'Cannot connect to backend server');
        console.error('Backend connection error:', error);
    }
}

async function startAnalysis() {
    updateStatus('loading', 'Analyzing project structure...');
    updateCardStatus('analyze-card', 'loading');
    
    try {
        const response = await fetch(`${API_BASE}/analyze`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ project_path: '/home/tabs/universal-knowledge-synthesizer' })
        });
        
        if (response.ok) {
            const result = await response.json();
            updateStatus('success', `Analysis complete: ${result.features_found} features found`);
            updateCardStatus('analyze-card', 'success');
            showNotification('Project analysis completed successfully!', 'success');
        } else {
            throw new Error('Analysis failed');
        }
    } catch (error) {
        updateStatus('error', 'Analysis failed');
        updateCardStatus('analyze-card', 'error');
        showNotification('Analysis failed. Please check backend.', 'error');
    }
}

async function runTests() {
    updateStatus('loading', 'Running system tests...');
    updateCardStatus('test-card', 'loading');
    
    try {
        const response = await fetch(`${API_BASE}/test`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' }
        });
        
        if (response.ok) {
            const result = await response.json();
            updateStatus('success', `Tests passed: ${result.tests_passed}/${result.total_tests}`);
            updateCardStatus('test-card', 'success');
            showNotification('All tests passed! System is ready.', 'success');
        } else {
            throw new Error('Tests failed');
        }
    } catch (error) {
        updateStatus('error', 'Tests failed');
        updateCardStatus('test-card', 'error');
        showNotification('Some tests failed. Check console for details.', 'error');
    }
}

async function startRecording() {
    updateStatus('loading', 'Starting demo recording...');
    updateCardStatus('record-card', 'loading');
    
    try {
        const response = await fetch(`${API_BASE}/record`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' }
        });
        
        if (response.ok) {
            const result = await response.json();
            updateStatus('success', 'Demo recording completed');
            updateCardStatus('record-card', 'success');
            showNotification('Demo recording finished successfully!', 'success');
        } else {
            throw new Error('Recording failed');
        }
    } catch (error) {
        updateStatus('error', 'Recording failed');
        updateCardStatus('record-card', 'error');
        showNotification('Recording failed. Please try again.', 'error');
    }
}

async function produceVideo() {
    updateStatus('loading', 'Generating studio-quality video...');
    updateCardStatus('produce-card', 'loading');
    
    try {
        const response = await fetch(`${API_BASE}/produce`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' }
        });
        
        if (response.ok) {
            const result = await response.json();
            updateStatus('success', 'Video production completed!');
            updateCardStatus('produce-card', 'success');
            showNotification('Studio-quality video generated!', 'success');
            
            // Show download link if available
            if (result.video_path) {
                showDownloadLink(result.video_path);
            }
        } else {
            throw new Error('Video production failed');
        }
    } catch (error) {
        updateStatus('error', 'Video production failed');
        updateCardStatus('produce-card', 'error');
        showNotification('Video production failed. Please check dependencies.', 'error');
    }
}

async function runCompletePipeline() {
    updateStatus('loading', 'Starting complete demo pipeline...');
    
    try {
        // Run all steps sequentially
        await startAnalysis();
        await runTests();
        await startRecording();
        await produceVideo();
        
        updateStatus('success', 'Complete pipeline finished! Demo ready.');
        showNotification('🎉 Complete demo pipeline executed successfully!', 'success');
        
    } catch (error) {
        updateStatus('error', 'Pipeline failed');
        showNotification('Pipeline execution failed.', 'error');
    }
}

// UI Update Functions
function updateStatus(status, message) {
    const statusDot = document.getElementById('status-dot');
    const statusText = document.getElementById('status-text');
    
    // Remove all status classes
    statusDot.className = 'status-dot';
    
    // Add current status class
    statusDot.classList.add(`status-${status}`);
    statusText.textContent = message;
}

function updateCardStatus(cardId, status) {
    const card = document.getElementById(cardId);
    const button = card.querySelector('.control-button');
    
    // Remove all status classes
    card.className = card.className.replace(/\b(loading|success|error)\b/g, '');
    button.className = button.className.replace(/\b(loading|success|error)\b/g, '');
    
    // Add current status
    card.classList.add(status);
    button.classList.add(status);
    
    // Update button text based on status
    const originalText = button.textContent;
    if (status === 'loading') {
        button.innerHTML = '<i data-lucide="loader" class="w-4 h-4 animate-spin"></i> Processing...';
        lucide.createIcons();
    } else if (status === 'success') {
        button.innerHTML = '<i data-lucide="check" class="w-4 h-4"></i> Done!';
        lucide.createIcons();
    } else if (status === 'error') {
        button.innerHTML = '<i data-lucide="x" class="w-4 h-4"></i> Failed';
        lucide.createIcons();
    }
    
    // Reset after 3 seconds for success/error
    if (status === 'success' || status === 'error') {
        setTimeout(() => {
            button.textContent = originalText;
            card.className = card.className.replace(/\b(loading|success|error)\b/g, '');
            button.className = button.className.replace(/\b(loading|success|error)\b/g, '');
        }, 3000);
    }
}

function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `fixed top-4 right-4 p-4 rounded-lg shadow-lg z-50 transition-all duration-300 transform translate-x-full ${type === 'success' ? 'bg-green-500' : type === 'error' ? 'bg-red-500' : 'bg-blue-500'} text-white`;
    notification.innerHTML = `
        <div class="flex items-center">
            <i data-lucide="${type === 'success' ? 'check-circle' : type === 'error' ? 'alert-circle' : 'info'}" class="w-5 h-5 mr-2"></i>
            <span>${message}</span>
        </div>
    `;
    
    document.body.appendChild(notification);
    lucide.createIcons();
    
    // Animate in
    setTimeout(() => {
        notification.classList.remove('translate-x-full');
    }, 100);
    
    // Remove after 5 seconds
    setTimeout(() => {
        notification.classList.add('translate-x-full');
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 5000);
}

function showDownloadLink(videoPath) {
    const downloadBtn = document.createElement('a');
    downloadBtn.href = `${API_BASE}/download/${videoPath}`;
    downloadBtn.className = 'mt-4 inline-flex items-center px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors';
    downloadBtn.innerHTML = '<i data-lucide="download" class="w-4 h-4 mr-2"></i>Download Video';
    downloadBtn.download = 'madp_demo.mp4';
    
    const statusDiv = document.getElementById('status');
    statusDiv.appendChild(downloadBtn);
    lucide.createIcons();
}

// Three.js Background Animation
function initBackground() {
    const canvas = document.getElementById('bg-canvas');
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true });
    
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x000000, 0);
    
    // Create floating particles
    const particlesGeometry = new THREE.BufferGeometry();
    const particlesCount = 1000;
    const posArray = new Float32Array(particlesCount * 3);
    
    for (let i = 0; i < particlesCount * 3; i++) {
        posArray[i] = (Math.random() - 0.5) * 10;
    }
    
    particlesGeometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
    const particlesMaterial = new THREE.PointsMaterial({
        size: 0.02,
        color: 0x4f46e5,
        transparent: true,
        opacity: 0.6
    });
    
    const particlesMesh = new THREE.Points(particlesGeometry, particlesMaterial);
    scene.add(particlesMesh);
    
    camera.position.z = 5;
    
    // Animation
    function animate() {
        requestAnimationFrame(animate);
        
        particlesMesh.rotation.x += 0.001;
        particlesMesh.rotation.y += 0.002;
        
        renderer.render(scene, camera);
    }
    
    animate();
    
    // Handle resize
    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    });
}
