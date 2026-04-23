# PDF to Image Converter

A modern web application for converting PDF files to images (JPG, PNG, WebP) with full client-side and server-side processing options.

## Features

### Client-Side Processing (Browser-Based)
- ✅ **No server upload** - All processing happens in your browser
- ✅ **Privacy focused** - Your documents never leave your computer
- ✅ **Multiple output formats** - JPG, PNG, WebP
- ✅ **Adjustable quality** - Control image quality from 1-100%
- ✅ **Configurable DPI** - 72, 150, 300, or 600 DPI
- ✅ **Page selection** - Convert specific pages or ranges
- ✅ **Batch processing** - Convert multiple PDFs at once
- ✅ **Drag & drop** - Easy file upload interface
- ✅ **Real-time preview** - Preview converted images
- ✅ **Bulk download** - Download all images as ZIP archive

### Server-Side Processing (Optional)
- ✅ **Higher quality conversion** - Uses PyMuPDF for better rendering
- ✅ **Larger files** - Handles PDFs up to 50MB
- ✅ **Advanced options** - More control over conversion settings
- ✅ **Persistent storage** - Files stored temporarily on server

## Quick Start

### Option 1: Use Directly in Browser (Recommended)
1. Open `index.html` in any modern web browser
2. Drag & drop your PDF files
3. Configure conversion settings
4. Click "Convert to Images"
5. Download your converted images

**No installation required!**

### Option 2: Run with Python Server
1. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

2. Start the server:
   ```bash
   python server.py
   ```

3. Open browser to: `http://localhost:8000`

## Usage Guide

### Basic Conversion
1. **Upload PDF**: Drag files into the upload area or click to browse
2. **Configure Settings**:
   - **Output Format**: Choose JPG, PNG, or WebP
   - **Quality**: Adjust image quality slider
   - **DPI**: Select resolution (72-600 DPI)
   - **Pages**: Specify pages (e.g., "1-5, 7, 9-12") or leave empty for all
3. **Convert**: Click "Convert to Images"
4. **Download**: Download individual images or all as ZIP

### Advanced Options
- **Separate Files**: Save each page as separate image file
- **Compress Images**: Reduce file size (for JPG/WebP)
- **Maintain Aspect Ratio**: Keep original proportions

## Technical Details

### Client-Side Architecture
- **HTML5/CSS3** - Modern responsive interface
- **Vanilla JavaScript** - No framework dependencies
- **PDF.js** - Mozilla's PDF rendering library
- **JSZip** - Client-side ZIP creation
- **Font Awesome** - Icon library

### Server-Side Architecture
- **Python 3.7+** - Backend server
- **PyMuPDF** - High-quality PDF rendering
- **Pillow (PIL)** - Image processing
- **HTTP Server** - Built-in Python web server

## Browser Compatibility

| Browser | Status | Notes |
|---------|--------|-------|
| Chrome 80+ | ✅ Full Support | Recommended |
| Firefox 75+ | ✅ Full Support | Recommended |
| Safari 13+ | ✅ Full Support | |
| Edge 80+ | ✅ Full Support | |
| Opera 67+ | ✅ Full Support | |

**Minimum Requirements**: Modern browser with JavaScript enabled

## File Limits

| Mode | Max File Size | Max Pages | Output Formats |
|------|---------------|-----------|----------------|
| Client-Side | Browser memory limit (~500MB) | Unlimited | JPG, PNG, WebP |
| Server-Side | 50MB | Unlimited | JPG, PNG, WebP |

## Privacy & Security

### Client-Side Mode
- ✅ No file upload to any server
- ✅ All processing in browser memory
- ✅ Files deleted after page refresh
- ✅ No tracking or analytics

### Server-Side Mode
- ✅ Files stored temporarily in `uploads/` directory
- ✅ Auto-cleanup on server restart
- ✅ No persistent storage
- ✅ Localhost only by default

## Troubleshooting

### Common Issues

1. **"PDF.js worker failed to load"**
   - Check internet connection (CDN required)
   - Allow JavaScript in browser
   - Try refreshing the page

2. **"File too large"**
   - Use server-side mode for larger files
   - Split PDF into smaller files
   - Reduce DPI setting

3. **"Conversion failed"**
   - Ensure PDF is not password protected
   - Check PDF is not corrupted
   - Try different browser

4. **"Images look blurry"**
   - Increase DPI setting (300+ for print)
   - Increase quality setting
   - Use PNG format for lossless quality

### Server Issues
1. **"Module not found" errors**
   ```bash
   pip install PyMuPDF Pillow
   ```

2. **"Port already in use"**
   ```bash
   # Change port in server.py
   PORT = 8080  # Instead of 8000
   ```

3. **"Permission denied"**
   ```bash
   # On Linux/Mac
   chmod +x server.py
   ```

## Development

### Project Structure
```
pdf-to-image-converter/
├── index.html          # Main HTML file
├── style.css           # Stylesheet
├── script.js           # Client-side JavaScript
├── server.py           # Python server
├── requirements.txt    # Python dependencies
├── README.md           # This file
├── uploads/            # Temporary uploads (auto-created)
├── outputs/            # Converted images (auto-created)
└── static/             # Static assets (if any)
```

### Adding Features
1. **New Output Format**: Add option to format select in HTML
2. **Additional Settings**: Extend options in JavaScript converter
3. **Server Enhancements**: Modify `server.py` conversion logic

## License

Free to use for personal and commercial projects.

## Credits

- **PDF.js** by Mozilla Foundation
- **PyMuPDF** by Artifex Software
- **Pillow** by Alex Clark and contributors
- **Font Awesome** by Fonticons, Inc.
- **JSZip** by Stuart Knightley

## Support

For issues or feature requests:
1. Check the troubleshooting guide above
2. Ensure you're using a supported browser
3. Try both client-side and server-side modes

---

**Note**: This tool processes documents locally by default. For sensitive documents, use client-side mode only.