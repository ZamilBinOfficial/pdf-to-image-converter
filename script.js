class PDFToImageConverter {
    constructor() {
        this.files = [];
        this.convertedImages = [];
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.updateUI();
    }

    setupEventListeners() {
        const dropArea = document.getElementById('dropArea');
        const fileInput = document.getElementById('fileInput');
        const convertBtn = document.getElementById('convertBtn');
        const clearBtn = document.getElementById('clearBtn');
        const downloadAllBtn = document.getElementById('downloadAllBtn');
        const qualitySlider = document.getElementById('quality');
        const qualityValue = document.getElementById('qualityValue');

        dropArea.addEventListener('click', () => fileInput.click());
        
        dropArea.addEventListener('dragover', (e) => {
            e.preventDefault();
            dropArea.classList.add('drag-over');
        });

        dropArea.addEventListener('dragleave', () => {
            dropArea.classList.remove('drag-over');
        });

        dropArea.addEventListener('drop', (e) => {
            e.preventDefault();
            dropArea.classList.remove('drag-over');
            const files = Array.from(e.dataTransfer.files).filter(file => 
                file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')
            );
            this.addFiles(files);
        });

        fileInput.addEventListener('change', (e) => {
            const files = Array.from(e.target.files);
            this.addFiles(files);
            fileInput.value = '';
        });

        convertBtn.addEventListener('click', () => this.convertFiles());
        clearBtn.addEventListener('click', () => this.clearAll());
        downloadAllBtn.addEventListener('click', () => this.downloadAllImages());

        qualitySlider.addEventListener('input', () => {
            qualityValue.textContent = `${qualitySlider.value}%`;
        });
    }

    addFiles(newFiles) {
        const validFiles = newFiles.filter(file => 
            file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')
        );

        if (validFiles.length === 0) {
            alert('Please select PDF files only.');
            return;
        }

        this.files.push(...validFiles);
        this.updateUI();
    }

    removeFile(index) {
        this.files.splice(index, 1);
        this.updateUI();
    }

    updateUI() {
        const fileList = document.getElementById('fileList');
        const emptyFileList = document.getElementById('emptyFileList');
        const convertBtn = document.getElementById('convertBtn');
        const downloadAllBtn = document.getElementById('downloadAllBtn');
        const resultsContainer = document.getElementById('resultsContainer');

        if (this.files.length === 0) {
            emptyFileList.style.display = 'block';
            fileList.innerHTML = '<h3><i class="fas fa-file-alt"></i> Selected Files</h3>' + 
                                '<div class="file-list-empty" id="emptyFileList"><p>No files selected yet</p></div>';
            convertBtn.disabled = true;
        } else {
            emptyFileList.style.display = 'none';
            let fileListHTML = '<h3><i class="fas fa-file-alt"></i> Selected Files</h3>';
            
            this.files.forEach((file, index) => {
                const fileSize = this.formatFileSize(file.size);
                fileListHTML += `
                    <div class="file-item">
                        <div class="file-info">
                            <div class="file-icon">
                                <i class="fas fa-file-pdf"></i>
                            </div>
                            <div class="file-details">
                                <h4>${file.name}</h4>
                                <p>${fileSize} • ${file.type}</p>
                            </div>
                        </div>
                        <div class="file-actions">
                            <button class="btn-icon" onclick="pdfConverter.removeFile(${index})" title="Remove">
                                <i class="fas fa-times"></i>
                            </button>
                        </div>
                    </div>
                `;
            });
            
            fileList.innerHTML = fileListHTML;
            convertBtn.disabled = false;
        }

        if (this.convertedImages.length === 0) {
            downloadAllBtn.disabled = true;
            resultsContainer.style.display = 'none';
        } else {
            downloadAllBtn.disabled = false;
        }
    }

    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    async convertFiles() {
        if (this.files.length === 0) return;

        const progressContainer = document.getElementById('progressContainer');
        const progressFill = document.getElementById('progressFill');
        const progressText = document.getElementById('progressText');
        const progressPercent = document.getElementById('progressPercent');
        const resultsContainer = document.getElementById('resultsContainer');
        const resultsGrid = document.getElementById('resultsGrid');

        progressContainer.style.display = 'block';
        resultsContainer.style.display = 'none';
        this.convertedImages = [];

        const format = document.getElementById('format').value;
        const quality = parseInt(document.getElementById('quality').value) / 100;
        const dpi = parseInt(document.getElementById('dpi').value);
        const pagesInput = document.getElementById('pages').value.trim();
        const separateFiles = document.getElementById('separateFiles').checked;
        const compressImages = document.getElementById('compressImages').checked;
        const keepAspectRatio = document.getElementById('keepAspectRatio').checked;

        let pagesToConvert = [];
        if (pagesInput) {
            pagesToConvert = this.parsePages(pagesInput);
        }

        try {
            for (let i = 0; i < this.files.length; i++) {
                const file = this.files[i];
                
                progressText.textContent = `Processing: ${file.name}`;
                progressPercent.textContent = `${Math.round((i / this.files.length) * 100)}%`;
                progressFill.style.width = `${(i / this.files.length) * 100}%`;

                const images = await this.convertPDFToImages(
                    file, 
                    format, 
                    quality, 
                    dpi, 
                    pagesToConvert, 
                    separateFiles, 
                    compressImages, 
                    keepAspectRatio
                );

                this.convertedImages.push(...images);
            }

            progressText.textContent = 'Conversion complete!';
            progressPercent.textContent = '100%';
            progressFill.style.width = '100%';

            setTimeout(() => {
                progressContainer.style.display = 'none';
                this.showResults();
            }, 1000);

        } catch (error) {
            console.error('Conversion error:', error);
            alert('Error converting PDF: ' + error.message);
            progressContainer.style.display = 'none';
        }
    }

    parsePages(pagesInput) {
        const pages = new Set();
        const ranges = pagesInput.split(',');
        
        for (let range of ranges) {
            range = range.trim();
            if (range.includes('-')) {
                const [start, end] = range.split('-').map(num => parseInt(num.trim()));
                for (let i = start; i <= end; i++) {
                    pages.add(i);
                }
            } else {
                pages.add(parseInt(range));
            }
        }
        
        return Array.from(pages).sort((a, b) => a - b);
    }

    async convertPDFToImages(file, format, quality, dpi, pagesToConvert, separateFiles, compressImages, keepAspectRatio) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            
            reader.onload = async (e) => {
                try {
                    const pdfData = new Uint8Array(e.target.result);
                    const pdf = await pdfjsLib.getDocument({ data: pdfData }).promise;
                    const images = [];
                    
                    const numPages = pagesToConvert.length > 0 ? pagesToConvert.length : pdf.numPages;
                    const pageIndices = pagesToConvert.length > 0 ? pagesToConvert : Array.from({length: pdf.numPages}, (_, i) => i + 1);
                    
                    for (let i = 0; i < pageIndices.length; i++) {
                        const pageNumber = pageIndices[i];
                        const page = await pdf.getPage(pageNumber);
                        
                        const viewport = page.getViewport({ scale: dpi / 72 });
                        
                        const canvas = document.createElement('canvas');
                        const context = canvas.getContext('2d');
                        
                        canvas.width = viewport.width;
                        canvas.height = viewport.height;
                        
                        const renderContext = {
                            canvasContext: context,
                            viewport: viewport
                        };
                        
                        await page.render(renderContext).promise;
                        
                        let imageData;
                        if (format === 'png') {
                            imageData = canvas.toDataURL('image/png');
                        } else if (format === 'webp') {
                            imageData = canvas.toDataURL('image/webp', quality);
                        } else {
                            imageData = canvas.toDataURL('image/jpeg', quality);
                        }
                        
                        const imageName = separateFiles 
                            ? `${file.name.replace('.pdf', '')}_page${pageNumber}.${format}`
                            : `${file.name.replace('.pdf', '')}.${format}`;
                        
                        images.push({
                            name: imageName,
                            data: imageData,
                            page: pageNumber,
                            format: format,
                            size: Math.round(imageData.length * 3 / 4)
                        });
                    }
                    
                    resolve(images);
                } catch (error) {
                    reject(error);
                }
            };
            
            reader.onerror = (error) => reject(error);
            reader.readAsArrayBuffer(file);
        });
    }

    showResults() {
        const resultsContainer = document.getElementById('resultsContainer');
        const resultsGrid = document.getElementById('resultsGrid');
        
        resultsContainer.style.display = 'block';
        resultsGrid.innerHTML = '';
        
        this.convertedImages.forEach((image, index) => {
            const size = this.formatFileSize(image.size);
            const resultItem = document.createElement('div');
            resultItem.className = 'result-item';
            resultItem.innerHTML = `
                <div class="result-preview">
                    <img src="${image.data}" alt="${image.name}">
                </div>
                <div class="result-info">
                    <h4>${image.name}</h4>
                    <p>Page ${image.page} • ${size} • ${image.format.toUpperCase()}</p>
                    <div class="result-actions">
                        <button class="btn btn-primary" onclick="pdfConverter.downloadImage(${index})" style="padding: 8px 15px; font-size: 0.9rem;">
                            <i class="fas fa-download"></i> Download
                        </button>
                        <button class="btn btn-secondary" onclick="pdfConverter.previewImage(${index})" style="padding: 8px 15px; font-size: 0.9rem;">
                            <i class="fas fa-eye"></i> Preview
                        </button>
                    </div>
                </div>
            `;
            resultsGrid.appendChild(resultItem);
        });
        
        this.updateUI();
    }

    downloadImage(index) {
        const image = this.convertedImages[index];
        const link = document.createElement('a');
        link.href = image.data;
        link.download = image.name;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }

    previewImage(index) {
        const image = this.convertedImages[index];
        const previewWindow = window.open();
        previewWindow.document.write(`
            <html>
                <head>
                    <title>${image.name} - Preview</title>
                    <style>
                        body { margin: 0; padding: 20px; background: #f5f5f5; display: flex; justify-content: center; align-items: center; min-height: 100vh; }
                        img { max-width: 90vw; max-height: 90vh; box-shadow: 0 5px 20px rgba(0,0,0,0.2); border-radius: 10px; }
                        .info { position: fixed; top: 20px; left: 20px; background: white; padding: 15px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
                    </style>
                </head>
                <body>
                    <div class="info">
                        <strong>${image.name}</strong><br>
                        Page ${image.page} • ${this.formatFileSize(image.size)}
                    </div>
                    <img src="${image.data}" alt="${image.name}">
                </body>
            </html>
        `);
    }

    async downloadAllImages() {
        if (this.convertedImages.length === 0) return;

        try {
            if (this.convertedImages.length === 1) {
                this.downloadImage(0);
            } else {
                const zip = new JSZip();
                
                this.convertedImages.forEach((image, index) => {
                    const base64Data = image.data.split(',')[1];
                    zip.file(image.name, base64Data, { base64: true });
                });

                const content = await zip.generateAsync({ type: 'blob' });
                const link = document.createElement('a');
                link.href = URL.createObjectURL(content);
                link.download = 'converted_images.zip';
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                
                setTimeout(() => URL.revokeObjectURL(link.href), 1000);
            }
        } catch (error) {
            console.error('Download error:', error);
            alert('Error downloading images: ' + error.message);
        }
    }

    clearAll() {
        this.files = [];
        this.convertedImages = [];
        this.updateUI();
        
        document.getElementById('progressContainer').style.display = 'none';
        document.getElementById('resultsContainer').style.display = 'none';
        document.getElementById('pages').value = '';
        document.getElementById('quality').value = 90;
        document.getElementById('qualityValue').textContent = '90%';
    }
}

let pdfConverter;

window.addEventListener('DOMContentLoaded', () => {
    pdfConverter = new PDFToImageConverter();
    window.pdfConverter = pdfConverter;
    
    const pdfjsLibScript = document.createElement('script');
    pdfjsLibScript.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
    pdfjsLibScript.onload = () => {
        pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
    };
    document.head.appendChild(pdfjsLibScript);

    const jsZipScript = document.createElement('script');
    jsZipScript.src = 'https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js';
    document.head.appendChild(jsZipScript);
});