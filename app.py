from flask import Flask, request, send_file, render_template
import fitz  # PyMuPDF
from io import BytesIO
import os

app = Flask(__name__)

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/convert', methods=['POST'])
def convert_pdf_to_image():
    if 'file' not in request.files:
        return 'No file part', 400
    
    file = request.files['file']
    if file.filename == '':
        return 'No selected file', 400
    
    if file:
        # Read PDF and convert first page to image
        pdf_data = file.read()
        doc = fitz.open(stream=pdf_data, filetype="pdf")
        page = doc.load_page(0)
        pix = page.get_pixmap()
        
        # Create in-memory image
        img_bytes = pix.tobytes(output="png")
        img_io = BytesIO(img_bytes)
        img_io.seek(0)
        
        return send_file(img_io, mimetype='image/png')

if __name__ == '__main__':
    app.run(debug=True)