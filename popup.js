if (typeof browser === 'undefined' && typeof chrome !== 'undefined') { var browser = chrome; }
document.addEventListener('DOMContentLoaded', function() {
    const timeButtons = document.querySelectorAll('.time-btn');
    const customMinutesInput = document.getElementById('customMinutes');
    const startTimerBtn = document.getElementById('startTimer');
    const stopTimerBtn = document.getElementById('stopTimer');
    const statusDiv = document.getElementById('status');
    const statusText = document.getElementById('statusText');
    
    let selectedMinutes = 0;
    
    // Load current timer status
    loadTimerStatus();
    
    // Handle preset time button clicks
    timeButtons.forEach(button => {
        button.addEventListener('click', function() {
            // Remove active class from all buttons
            timeButtons.forEach(btn => btn.classList.remove('active'));
            // Add active class to clicked button
            this.classList.add('active');
            // Clear custom input
            customMinutesInput.value = '';
            // Set selected minutes
            selectedMinutes = parseInt(this.dataset.minutes);
        });
    });
    
    // Handle custom input
    customMinutesInput.addEventListener('input', function() {
        // Remove active class from preset buttons
        timeButtons.forEach(btn => btn.classList.remove('active'));
        // Set selected minutes
        selectedMinutes = parseInt(this.value) || 0;
    });
    
    // Start timer
    startTimerBtn.addEventListener('click', function() {
        if (selectedMinutes <= 0) {
            alert('Please select a time limit first!');
            return;
        }
        
        // Check if user is on Instagram Reels page
        browser.tabs.query({active: true, currentWindow: true}).then(function(tabs) {
            const currentTab = tabs[0];
            if (!currentTab.url.includes('instagram.com/reels')) {
                alert('Please navigate to Instagram Reels page first!');
                return;
            }
            
            // Send message to background script to start timer
            browser.runtime.sendMessage({
                action: 'startTimer',
                minutes: selectedMinutes,
                tabId: currentTab.id
            }).then(function(response) {
                if (response.success) {
                    updateStatus('Timer started for ' + selectedMinutes + ' minutes', true);
                } else {
                    alert('Failed to start timer: ' + response.error);
                }
            });
        });
    });
    
    // Stop timer
    stopTimerBtn.addEventListener('click', function() {
        browser.runtime.sendMessage({
            action: 'stopTimer'
        }).then(function(response) {
            if (response.success) {
                updateStatus('Timer stopped', false);
            }
        });
    });
    
    // Load and display current timer status
    function loadTimerStatus() {
        browser.runtime.sendMessage({
            action: 'getTimerStatus'
        }).then(function(response) {
            if (response.isActive) {
                const remainingTime = Math.ceil(response.remainingTime / 60000); // Convert to minutes
                updateStatus(`Timer active: ${remainingTime} min remaining`, true);
            } else {
                updateStatus('No active timer', false);
            }
        });
    }
    
    // Update status display
    function updateStatus(message, isActive) {
        statusText.textContent = message;
        statusDiv.classList.remove('hidden');
        
        if (isActive) {
            statusDiv.style.background = 'rgba(74, 222, 128, 0.2)';
            statusDiv.style.border = '1px solid rgba(74, 222, 128, 0.5)';
        } else {
            statusDiv.style.background = 'rgba(255, 255, 255, 0.1)';
            statusDiv.style.border = '1px solid rgba(255, 255, 255, 0.3)';
        }
    }
    
    // Listen for timer updates from background script
    browser.runtime.onMessage.addListener(function(request, sender, sendResponse) {
        if (request.action === 'timerUpdate') {
            const remainingMinutes = Math.ceil(request.remainingTime / 60000);
            updateStatus(`Timer: ${remainingMinutes} min remaining`, true);
        } else if (request.action === 'timerComplete') {
            updateStatus('Timer completed!', false);
        }
    });
});
