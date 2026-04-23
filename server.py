#!/usr/bin/env python3
"""
PDF to Image Converter Server
A simple HTTP server that serves the static files and provides API endpoints for PDF conversion
"""

import http.server
import socketserver
import json
import os
import base64
import mimetypes
from urllib.parse import urlparse, parse_qs
import io
import hashlib
import tempfile
import shutil
from datetime import datetime

# Try to import optional PDF processing libraries
try:
    import fitz  # PyMuPDF

    HAS_PYMUPDF = True
except ImportError:
    HAS_PYMUPDF = False

try:
    from PIL import Image

    HAS_PIL = True
except ImportError:
    HAS_PIL = False

PORT = 8000
UPLOAD_DIR = "uploads"
OUTPUT_DIR = "outputs"
MAX_FILE_SIZE = 50 * 1024 * 1024  # 50MB


class PDFConverterServer(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs, directory=os.path.dirname(__file__))

    def do_GET(self):
        """Handle GET requests - serve static files or API endpoints"""
        parsed_path = urlparse(self.path)

        # API endpoints
        if parsed_path.path == "/api/status":
            self.send_json_response(
                {
                    "status": "online",
                    "timestamp": datetime.now().isoformat(),
                    "has_pymupdf": HAS_PYMUPDF,
                    "has_pil": HAS_PIL,
                    "upload_dir": os.path.exists(UPLOAD_DIR),
                    "output_dir": os.path.exists(OUTPUT_DIR),
                }
            )

        elif parsed_path.path.startswith("/api/download/"):
            filename = parsed_path.path.split("/")[-1]
            filepath = os.path.join(OUTPUT_DIR, filename)

            if os.path.exists(filepath):
                self.serve_file(filepath)
            else:
                self.send_error(404, "File not found")

        # Serve static files
        else:
            super().do_GET()

    def do_POST(self):
        """Handle POST requests - PDF upload and conversion"""
        parsed_path = urlparse(self.path)

        if parsed_path.path == "/api/convert":
            self.handle_conversion()
        elif parsed_path.path == "/api/upload":
            self.handle_upload()
        else:
            self.send_error(404, "Endpoint not found")

    def handle_upload(self):
        """Handle file upload"""
        try:
            content_length = int(self.headers["Content-Length"])
            if content_length > MAX_FILE_SIZE:
                self.send_error(
                    413,
                    f"File too large. Maximum size is {MAX_FILE_SIZE // 1024 // 1024}MB",
                )
                return

            content_type = self.headers.get("Content-Type", "")
            if "multipart/form-data" not in content_type:
                self.send_error(400, "Only multipart/form-data uploads are supported")
                return

            # Parse multipart data
            boundary = content_type.split("boundary=")[1].encode()
            data = self.rfile.read(content_length)

            # Simple multipart parsing
            parts = data.split(b"--" + boundary)
            for part in parts:
                if b"filename=" in part:
                    # Extract filename
                    headers, file_data = part.split(b"\r\n\r\n", 1)
                    filename_line = [
                        line for line in headers.split(b"\r\n") if b"filename=" in line
                    ][0]
                    filename = filename_line.decode().split("filename=")[1].strip('"')

                    # Save file
                    os.makedirs(UPLOAD_DIR, exist_ok=True)
                    filepath = os.path.join(UPLOAD_DIR, filename)

                    with open(filepath, "wb") as f:
                        f.write(file_data.rstrip(b"\r\n--"))

                    # Generate file info
                    file_size = os.path.getsize(filepath)
                    file_hash = hashlib.md5(file_data).hexdigest()[:8]

                    self.send_json_response(
                        {
                            "success": True,
                            "filename": filename,
                            "size": file_size,
                            "hash": file_hash,
                            "path": filepath,
                        }
                    )
                    return

            self.send_error(400, "No file found in upload")

        except Exception as e:
            self.send_error(500, f"Upload error: {str(e)}")

    def handle_conversion(self):
        """Handle PDF to image conversion"""
        if not HAS_PYMUPDF:
            self.send_json_response(
                {
                    "success": False,
                    "error": "PyMuPDF library not available. Please install with: pip install PyMuPDF",
                }
            )
            return

        try:
            content_length = int(self.headers["Content-Length"])
            post_data = self.rfile.read(content_length)
            request_data = json.loads(post_data.decode("utf-8"))

            pdf_path = request_data.get("pdf_path")
            format = request_data.get("format", "jpg")
            dpi = int(request_data.get("dpi", 150))
            pages = request_data.get("pages", [])
            separate_files = request_data.get("separate_files", True)
            quality = int(request_data.get("quality", 90))

            if not os.path.exists(pdf_path):
                self.send_error(404, "PDF file not found")
                return

            # Convert PDF to images
            results = self.convert_pdf_to_images(
                pdf_path, format, dpi, pages, separate_files, quality
            )

            self.send_json_response({"success": True, "results": results})

        except Exception as e:
            self.send_error(500, f"Conversion error: {str(e)}")

    def convert_pdf_to_images(
        self,
        pdf_path,
        format="jpg",
        dpi=150,
        pages=None,
        separate_files=True,
        quality=90,
    ):
        """Convert PDF to images using PyMuPDF"""
        doc = fitz.open(pdf_path)
        results = []

        # Determine which pages to convert
        if pages:
            page_numbers = [int(p) for p in pages if 1 <= int(p) <= doc.page_count]
        else:
            page_numbers = list(range(1, doc.page_count + 1))

        os.makedirs(OUTPUT_DIR, exist_ok=True)

        for page_num in page_numbers:
            page = doc[page_num - 1]

            # Calculate zoom factor for desired DPI
            zoom = dpi / 72
            mat = fitz.Matrix(zoom, zoom)

            # Render page to pixmap
            pix = page.get_pixmap(matrix=mat)

            # Convert to PIL Image for format handling
            if HAS_PIL:
                img_data = pix.tobytes("ppm")
                img = Image.open(io.BytesIO(img_data))

                # Save image
                base_name = os.path.splitext(os.path.basename(pdf_path))[0]
                if separate_files:
                    filename = f"{base_name}_page{page_num}.{format}"
                else:
                    filename = f"{base_name}.{format}"

                output_path = os.path.join(OUTPUT_DIR, filename)

                # Save with specified quality
                if format.lower() == "png":
                    img.save(output_path, "PNG", optimize=True)
                elif format.lower() == "webp":
                    img.save(output_path, "WEBP", quality=quality)
                else:  # jpg
                    img.save(output_path, "JPEG", quality=quality, optimize=True)

                # Get file info
                file_size = os.path.getsize(output_path)

                results.append(
                    {
                        "filename": filename,
                        "page": page_num,
                        "format": format,
                        "size": file_size,
                        "path": output_path,
                        "url": f"/api/download/{filename}",
                    }
                )

        doc.close()
        return results

    def send_json_response(self, data, status=200):
        """Send JSON response"""
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Access-Control-Allow-Origin", "*")
        self.end_headers()
        self.wfile.write(json.dumps(data).encode("utf-8"))

    def serve_file(self, filepath):
        """Serve a file with proper headers"""
        try:
            with open(filepath, "rb") as f:
                content = f.read()

            # Determine MIME type
            mime_type, _ = mimetypes.guess_type(filepath)
            if mime_type is None:
                mime_type = "application/octet-stream"

            self.send_response(200)
            self.send_header("Content-Type", mime_type)
            self.send_header("Content-Length", str(len(content)))
            self.send_header("Access-Control-Allow-Origin", "*")
            self.end_headers()
            self.wfile.write(content)

        except Exception as e:
            self.send_error(500, f"Error serving file: {str(e)}")

    def log_message(self, format, *args):
        """Custom log format"""
        print(f"{datetime.now().strftime('%Y-%m-%d %H:%M:%S')} - {format % args}")


def setup_directories():
    """Create necessary directories"""
    os.makedirs(UPLOAD_DIR, exist_ok=True)
    os.makedirs(OUTPUT_DIR, exist_ok=True)

    # Clean up old files (optional)
    for dir_path in [UPLOAD_DIR, OUTPUT_DIR]:
        for filename in os.listdir(dir_path):
            filepath = os.path.join(dir_path, filename)
            try:
                if os.path.isfile(filepath):
                    os.unlink(filepath)
            except Exception as e:
                print(f"Error deleting {filepath}: {e}")


def check_dependencies():
    """Check for required dependencies"""
    missing_deps = []

    if not HAS_PYMUPDF:
        missing_deps.append("PyMuPDF (install with: pip install PyMuPDF)")

    if not HAS_PIL:
        missing_deps.append("Pillow (install with: pip install Pillow)")

    if missing_deps:
        print("Warning: Some dependencies are missing:")
        for dep in missing_deps:
            print(f"  - {dep}")
        print(
            "\nBasic file serving will work, but PDF conversion requires these libraries."
        )

    return len(missing_deps) == 0


def main():
    """Main server function"""
    print("=" * 60)
    print("PDF to Image Converter Server")
    print("=" * 60)

    # Check dependencies
    deps_ok = check_dependencies()

    if not deps_ok:
        print("\nNote: Install missing dependencies for full functionality.")
        print("You can still use the client-side converter in the browser.\n")

    # Setup directories
    setup_directories()

    # Start server
    with socketserver.TCPServer(("", PORT), PDFConverterServer) as httpd:
        print(f"\nServer started at http://localhost:{PORT}")
        print(f"Upload directory: {UPLOAD_DIR}")
        print(f"Output directory: {OUTPUT_DIR}")
        print(f"Max file size: {MAX_FILE_SIZE // 1024 // 1024}MB")
        print("\nPress Ctrl+C to stop the server")
        print("=" * 60)

        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\n\nShutting down server...")
            httpd.shutdown()


if __name__ == "__main__":
    main()
