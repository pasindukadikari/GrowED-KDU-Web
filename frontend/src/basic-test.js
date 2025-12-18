console.log('JavaScript is loading...');

// Test if basic DOM manipulation works
document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM loaded');
    const root = document.getElementById('root');
    if (root) {
        root.innerHTML = `
            <div style="padding: 20px; text-align: center; font-family: Arial, sans-serif;">
                <h1 style="color: #2563eb;">GrowED KDU System Test</h1>
                <p>This is a basic JavaScript test - no React</p>
                <div style="margin: 20px 0;">
                    <button onclick="testBackend()" style="background: #2563eb; color: white; padding: 10px 20px; border: none; border-radius: 5px; cursor: pointer;">
                        Test Backend Connection
                    </button>
                </div>
                <div id="status"></div>
            </div>
        `;
    } else {
        console.error('Root element not found!');
    }
});

function testBackend() {
    const statusDiv = document.getElementById('status');
    statusDiv.innerHTML = '<p>Testing backend...</p>';
    
    fetch('http://localhost:4000/health')
        .then(response => response.json())
        .then(data => {
            statusDiv.innerHTML = '<p style="color: green;">✅ Backend connected successfully!</p>';
        })
        .catch(error => {
            statusDiv.innerHTML = '<p style="color: red;">❌ Backend connection failed: ' + error + '</p>';
        });
}