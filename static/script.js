document.getElementById('uploadForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const fileInput = document.getElementById('pdfFile');
    const file = fileInput.files[0];
    
    if (!file) {
        alert('Please select a PDF file');
        return;
    }
    
    const formData = new FormData();
    formData.append('file', file);
    
    try {
        const response = await fetch('/convert', {
            method: 'POST',
            body: formData
        });
        
        if (!response.ok) {
            throw new Error(`Conversion failed: ${response.statusText}`);
        }
        
        const blob = await response.blob();
        const imageUrl = URL.createObjectURL(blob);
        
        document.getElementById('convertedImage').src = imageUrl;
        document.getElementById('downloadLink').href = imageUrl;
        document.getElementById('resultContainer').classList.remove('hidden');
    } catch (error) {
        console.error('Error:', error);
        alert(`Error: ${error.message}`);
    }
});