# 🎬 Reel Minder - Instagram Reels Time Tracker

A Mozilla Firefox extension that helps you manage your time spent watching Instagram Reels by setting custom time limits and receiving alerts when you've reached your limit.

## Features

- ⏰ **Custom Time Limits**: Set predefined limits (5, 10, 15, 30 minutes) or enter custom durations
- 🔔 **Smart Notifications**: Get browser notifications and in-page alerts when time is up
- 📱 **Instagram Integration**: Automatically detects when you're on Instagram Reels pages
- 🎨 **Beautiful UI**: Modern, gradient-based popup interface
- 💾 **State Persistence**: Timer continues running even if you close/reopen the extension
- 🚀 **Lightweight**: Minimal impact on browser performance

## Installation

### Method 1: Developer Mode (Recommended for testing)

1. **Download/Clone** this repository to your local machine
2. **Generate Icons**: 
   - Open `generate_icons.html` in your browser
   - Right-click each icon and save as PNG in the `icons/` folder
   - Or create your own 16x16, 32x32, 48x48, and 128x128 pixel PNG icons
3. **Open Firefox** and navigate to `about:debugging`
4. **Click** "This Firefox" in the left sidebar
5. **Click** "Load Temporary Add-on"
6. **Select** the `manifest.json` file from this project folder
7. The extension will be loaded and ready to use!

### Method 2: Package as XPI (For distribution)

1. **Zip** all files in the project folder (excluding README.md and generate_icons.html)
2. **Rename** the zip file to have a `.xpi` extension
3. **Drag and drop** the XPI file into Firefox to install

## Usage

1. **Navigate** to Instagram Reels (`https://www.instagram.com/reels/`)
2. **Click** the Reel Minder extension icon in your browser toolbar
3. **Select** a time limit:
   - Choose from preset options (5, 10, 15, 30 minutes)
   - Or enter a custom duration in minutes
4. **Click** "Start Timer" to begin tracking
5. **Continue** watching reels normally
6. **Get notified** when your time limit is reached with:
   - Browser notification
   - Custom in-page alert overlay
7. **Choose** to stop watching or continue (timer will reset)

## File Structure

```
reel-minder/
├── manifest.json          # Extension configuration
├── popup.html            # Extension popup interface
├── popup.js              # Popup functionality
├── content.js            # Instagram page interaction
├── background.js         # Timer management & notifications
├── generate_icons.html   # Icon generation utility
├── icons/
│   ├── README.md         # Icon instructions
│   ├── icon-16.png       # 16x16 icon
│   ├── icon-32.png       # 32x32 icon
│   ├── icon-48.png       # 48x48 icon
│   └── icon-128.png      # 128x128 icon
└── README.md             # This file
```

## Technical Details

### Permissions Required

- `activeTab`: Access to current tab for Instagram detection
- `storage`: Save timer state between sessions
- `notifications`: Show time-up notifications
- `*://www.instagram.com/*`: Access Instagram pages

### Browser Compatibility

- **Firefox**: Full support (Manifest V2, WebExtensions API)
- **Chrome/Edge**: Would require modifications to use Chrome APIs instead of browser APIs

### Key Components

1. **Content Script**: Monitors Instagram Reels page navigation and displays alerts
2. **Background Script**: Manages timer state, notifications, and persistence
3. **Popup Interface**: User-friendly timer configuration and control
4. **Storage**: Maintains timer state across browser sessions

## Customization

### Modifying Time Presets

Edit the preset buttons in `popup.html`:

```html
<button class="time-btn" data-minutes="5">5 min</button>
<button class="time-btn" data-minutes="10">10 min</button>
<!-- Add more presets -->
```

### Styling Changes

Modify the CSS in `popup.html` to change colors, fonts, or layout:

```css
body {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    /* Change gradient colors here */
}
```

### Alert Customization

Modify the alert appearance in `content.js` within the `showTimeAlert()` function.

## Troubleshooting

### Extension Not Working

1. **Check URL**: Ensure you're on `instagram.com/reels/` (not just `/reels`)
2. **Reload Extension**: Go to `about:debugging` and reload the extension
3. **Check Console**: Open Developer Tools to see any error messages

### Timer Not Persisting

1. **Check Storage**: Ensure Firefox allows extension storage
2. **Reinstall**: Remove and reinstall the extension if issues persist

### Notifications Not Showing

1. **Enable Notifications**: Check Firefox notification permissions
2. **Check Settings**: Ensure notifications are enabled for the extension

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly on Instagram Reels
5. Submit a pull request

## License

This project is open source and available under the MIT License.

## Privacy

This extension:
- ✅ Only monitors Instagram Reels pages
- ✅ Stores timer data locally on your device
- ✅ Does not collect or transmit any personal data
- ✅ Does not track your browsing outside of timer functionality

## Support

If you encounter issues or have feature requests, please open an issue in the project repository.

---

**Enjoy mindful social media consumption! 🧘‍♀️**
