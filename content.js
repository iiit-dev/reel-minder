if (typeof browser === 'undefined' && typeof chrome !== 'undefined') { var browser = chrome; }
// Content script for Instagram Reels time tracking
(function() {
    'use strict';
    
    let isReelsPage = false;
    let pageStartTime = null;
    let timerActive = false;
    
    // Check if we're on Instagram Reels page
    function checkReelsPage() {
        const currentPath = window.location.pathname;
        const newIsReelsPage = currentPath.includes('/reels/') || currentPath === '/reels';
        
        if (newIsReelsPage && !isReelsPage) {
            // Just entered Reels page
            isReelsPage = true;
            pageStartTime = Date.now();
            notifyPageEntered();
        } else if (!newIsReelsPage && isReelsPage) {
            // Left Reels page
            isReelsPage = false;
            pageStartTime = null;
            notifyPageLeft();
        }
    }
    
    // Notify background script that user entered Reels page
    function notifyPageEntered() {
        browser.runtime.sendMessage({
            action: 'reelsPageEntered',
            timestamp: pageStartTime
        });
    }
    
    // Notify background script that user left Reels page
    function notifyPageLeft() {
        browser.runtime.sendMessage({
            action: 'reelsPageLeft',
            timestamp: Date.now()
        });
    }
    
    // Listen for messages from background script
    browser.runtime.onMessage.addListener(function(request, sender, sendResponse) {
        if (request.action === 'showTimeAlert') {
            showTimeAlert(request.minutes);
            sendResponse({success: true});
        } else if (request.action === 'checkReelsPage') {
            sendResponse({isReelsPage: isReelsPage, pageStartTime: pageStartTime});
        }
    });
    
    // Show time limit alert
    function showTimeAlert(minutes) {
        try { window.alert("Time's Up! You've been watching reels for " + minutes + " minutes."); } catch (e) {}
        // Create a custom alert overlay
        const alertOverlay = document.createElement('div');
        alertOverlay.id = 'reel-minder-alert';
        alertOverlay.innerHTML = `
            <div style="
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: rgba(0, 0, 0, 0.8);
                z-index: 10000;
                display: flex;
                align-items: center;
                justify-content: center;
                font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            ">
                <div style="
                    background: white;
                    padding: 30px;
                    border-radius: 15px;
                    text-align: center;
                    max-width: 400px;
                    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
                ">
                    <div style="font-size: 48px; margin-bottom: 15px;">⏰</div>
                    <h2 style="margin: 0 0 10px 0; color: #333; font-size: 24px;">Time's Up!</h2>
                    <p style="margin: 0 0 20px 0; color: #666; font-size: 16px;">
                        You've been watching reels for ${minutes} minutes.
                        <br>Time to take a break!
                    </p>
                    <button id="reel-minder-ok" style="
                        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                        color: white;
                        border: none;
                        padding: 12px 30px;
                        border-radius: 8px;
                        font-size: 16px;
                        cursor: pointer;
                        margin-right: 10px;
                    ">OK</button>
                    <button id="reel-minder-continue" style="
                        background: #f0f0f0;
                        color: #333;
                        border: none;
                        padding: 12px 20px;
                        border-radius: 8px;
                        font-size: 16px;
                        cursor: pointer;
                    ">Continue Watching</button>
                </div>
            </div>
        `;
        
        document.body.appendChild(alertOverlay);
        
        // Handle button clicks
        document.getElementById('reel-minder-ok').addEventListener('click', function() {
            document.body.removeChild(alertOverlay);
            // Optionally redirect away from reels
            window.location.href = 'https://www.instagram.com/';
        });
        
        document.getElementById('reel-minder-continue').addEventListener('click', function() {
            document.body.removeChild(alertOverlay);
        });
        
        // Auto-remove after 30 seconds if no interaction
        setTimeout(function() {
            if (document.getElementById('reel-minder-alert')) {
                document.body.removeChild(alertOverlay);
            }
        }, 30000);
    }
    
    // Monitor for navigation changes (Instagram is a SPA)
    let lastPath = window.location.pathname;
    
    function checkForNavigation() {
        const currentPath = window.location.pathname;
        if (currentPath !== lastPath) {
            lastPath = currentPath;
            checkReelsPage();
        }
    }
    
    // Initial check
    checkReelsPage();
    
    // Monitor for URL changes in SPA
    setInterval(checkForNavigation, 1000);
    
    // Also listen for popstate events
    window.addEventListener('popstate', checkReelsPage);
    
    // Listen for pushstate/replacestate (Instagram SPA navigation)
    const originalPushState = history.pushState;
    const originalReplaceState = history.replaceState;
    
    history.pushState = function() {
        originalPushState.apply(history, arguments);
        setTimeout(checkReelsPage, 100);
    };
    
    history.replaceState = function() {
        originalReplaceState.apply(history, arguments);
        setTimeout(checkReelsPage, 100);
    };
    
})();
