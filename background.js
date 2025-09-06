if (typeof browser === 'undefined' && typeof chrome !== 'undefined') { var browser = chrome; }
// Background script for Reel Minder extension
let timerState = {
    isActive: false,
    startTime: null,
    duration: 0, // in milliseconds
    tabId: null,
    intervalId: null
};

// Listen for messages from popup and content scripts
browser.runtime.onMessage.addListener(function(request, sender, sendResponse) {
    switch (request.action) {
        case 'startTimer':
            startTimer(request.minutes, request.tabId);
            sendResponse({success: true});
            break;
            
        case 'stopTimer':
            stopTimer();
            sendResponse({success: true});
            break;
            
        case 'getTimerStatus':
            sendResponse(getTimerStatus());
            break;
            
        case 'reelsPageEntered':
            handleReelsPageEntered(sender.tab.id, request.timestamp);
            break;
            
        case 'reelsPageLeft':
            handleReelsPageLeft(sender.tab.id, request.timestamp);
            break;
            
        default:
            sendResponse({success: false, error: 'Unknown action'});
    }
});

// Start timer function
function startTimer(minutes, tabId) {
    // Stop any existing timer
    stopTimer();
    
    const duration = minutes * 60 * 1000; // Convert to milliseconds
    
    timerState = {
        isActive: true,
        startTime: Date.now(),
        duration: duration,
        tabId: tabId,
        intervalId: null
    };
    
    // Set up interval to check timer progress
    timerState.intervalId = setInterval(function() {
        const elapsed = Date.now() - timerState.startTime;
        const remaining = timerState.duration - elapsed;
        
        if (remaining <= 0) {
            // Timer completed
            timerComplete();
        } else {
            // Send update to popup if it's open
            browser.runtime.sendMessage({
                action: 'timerUpdate',
                remainingTime: remaining
            });
        }
    }, 1000); // Update every second
    
    // Save timer state to storage
    browser.storage.local.set({timerState: timerState});
    
    console.log(`Timer started for ${minutes} minutes on tab ${tabId}`);
}

// Stop timer function
function stopTimer() {
    if (timerState.intervalId) {
        clearInterval(timerState.intervalId);
    }
    
    timerState = {
        isActive: false,
        startTime: null,
        duration: 0,
        tabId: null,
        intervalId: null
    };
    
    // Clear from storage
    browser.storage.local.remove('timerState');
    
    // Notify popup
    browser.runtime.sendMessage({
        action: 'timerComplete'
    });
    
    console.log('Timer stopped');
}

// Timer completion handler
function timerComplete() {
    const tabId = timerState.tabId;
    const minutes = Math.round(timerState.duration / 60000);
    
    // Browser notification removed - using alert in content script instead
    
    // Send message to content script to show alert
    if (tabId) {
        browser.tabs.sendMessage(tabId, {
            action: 'showTimeAlert',
            minutes: minutes
        }).catch(function(error) {
            console.log('Could not send message to content script:', error.message);
        });
    }
    
    // Stop the timer
    stopTimer();
}

// Get current timer status
function getTimerStatus() {
    if (!timerState.isActive) {
        return {
            isActive: false,
            remainingTime: 0
        };
    }
    
    const elapsed = Date.now() - timerState.startTime;
    const remaining = Math.max(0, timerState.duration - elapsed);
    
    return {
        isActive: true,
        remainingTime: remaining,
        totalDuration: timerState.duration
    };
}

// Handle when user enters reels page
function handleReelsPageEntered(tabId, timestamp) {
    console.log('User entered Instagram Reels page');
    
    // If timer is active and this is the monitored tab, ensure timer continues
    if (timerState.isActive && timerState.tabId === tabId) {
        console.log('Timer is active for this tab');
    }
}

// Handle when user leaves reels page
function handleReelsPageLeft(tabId, timestamp) {
    console.log('User left Instagram Reels page');
    
    // Optionally pause timer when user leaves reels page
    // For now, we'll let it continue running
}

// Handle tab updates (URL changes)
browser.tabs.onUpdated.addListener(function(tabId, changeInfo, tab) {
    if (changeInfo.url && timerState.isActive && timerState.tabId === tabId) {
        // Check if user navigated away from Instagram
        if (!tab.url.includes('instagram.com')) {
            console.log('User navigated away from Instagram, stopping timer');
            stopTimer();
        }
    }
});

// Handle tab closure
browser.tabs.onRemoved.addListener(function(tabId, removeInfo) {
    if (timerState.isActive && timerState.tabId === tabId) {
        console.log('Monitored tab closed, stopping timer');
        stopTimer();
    }
});

// Restore timer state on extension startup
browser.runtime.onStartup.addListener(function() {
    browser.storage.local.get('timerState').then(function(result) {
        if (result.timerState && result.timerState.isActive) {
            const savedState = result.timerState;
            const elapsed = Date.now() - savedState.startTime;
            
            if (elapsed < savedState.duration) {
                // Timer should still be running
                timerState = savedState;
                timerState.intervalId = setInterval(function() {
                    const currentElapsed = Date.now() - timerState.startTime;
                    const remaining = timerState.duration - currentElapsed;
                    
                    if (remaining <= 0) {
                        timerComplete();
                    }
                }, 1000);
                
                console.log('Timer restored from storage');
            } else {
                // Timer should have completed while extension was off
                browser.storage.local.remove('timerState');
            }
        }
    });
});

// Notification click handler removed - no longer using browser notifications

console.log('Reel Minder background script loaded');
