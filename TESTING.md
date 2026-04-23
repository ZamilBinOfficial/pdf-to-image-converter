# Testing the PDF to Image Converter

## Quick Test Methods

### Method 1: Direct Browser Test (Easiest)
1. Simply open `index.html` in any modern web browser
2. The interface will load with sample instructions
3. Upload any PDF file to test conversion

### Method 2: With Sample Files
1. Place any PDF file in the same directory
2. Open `index.html` in browser
3. Drag & drop the PDF file onto the upload area
4. Configure settings and click "Convert to Images"

## Creating Test PDFs

### Option A: Use Existing PDF
- Any PDF document from your computer
- Can be multi-page or single-page

### Option B: Create Simple Test PDF
1. **Using Microsoft Word**:
   - Create a document with text and images
   - Save As → PDF

2. **Using Google Chrome**:
   - Open any webpage
   - Print → Save as PDF

3. **Online generators**:
   - [PDF24 Tools](https://tools.pdf24.org/)
   - [SmallPDF](https://smallpdf.com/)

## Expected Behavior

### Successful Conversion
1. File uploads successfully
2. Progress bar shows conversion status
3. Images appear in results section
4. Download buttons work
5. ZIP download works for multiple images

### Common Test Scenarios

#### Test 1: Basic Single-Page PDF
- Upload a 1-page PDF
- Convert to JPG, 90% quality, 150 DPI
- Expected: Single JPG image downloads

#### Test 2: Multi-Page PDF
- Upload a 3+ page PDF
- Enable "Save each page as separate file"
- Expected: Multiple image files or ZIP archive

#### Test 3: Format Testing
- Same PDF, convert to:
  - JPG (with quality slider)
  - PNG (lossless)
  - WebP (modern format)
- Compare file sizes and quality

#### Test 4: Page Selection
- Upload multi-page PDF
- Enter "1,3,5" in pages field
- Expected: Only pages 1, 3, 5 convert

#### Test 5: DPI Testing
- Convert same PDF at:
  - 72 DPI (screen resolution)
  - 300 DPI (print resolution)
- Compare image dimensions and clarity

## Troubleshooting Test Issues

### "PDF.js worker failed to load"
- Ensure internet connection (CDN required)
- Refresh page
- Try different browser

### "Conversion taking too long"
- Reduce DPI setting
- Convert fewer pages
- Use smaller PDF file

### "Download not working"
- Check browser download settings
- Ensure pop-ups not blocked
- Try single image download first

### "Images look blurry"
- Increase DPI to 300+
- Use PNG format
- Check original PDF resolution

## Server-Side Testing

If testing the Python server:
1. Install dependencies: `pip install -r requirements.txt`
2. Start server: `python server.py`
3. Open `http://localhost:8000`
4. Test with larger files (up to 50MB)

## Verification Checklist

- [ ] HTML page loads without errors
- [ ] CSS styles applied correctly
- [ ] JavaScript loads without console errors
- [ ] File upload works (drag & drop + click)
- [ ] Settings controls respond
- [ ] Conversion completes successfully
- [ ] Images display in results
- [ ] Individual downloads work
- [ ] ZIP download works (for multiple files)
- [ ] Clear/reset functions work
- [ ] Responsive design works on mobile

## Performance Notes

- Client-side: Limited by browser memory
- Server-side: Limited by system resources
- Large PDFs (>100 pages) may be slow
- High DPI (600+) increases processing time

## Security Notes for Testing

- Client-side mode: No data leaves your computer
- Server-side mode: Files stored temporarily locally
- No external API calls or tracking
- All processing happens locally