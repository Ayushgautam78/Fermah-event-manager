/**
 * Process and convert image files of any resolution or size into an optimized base64 data URI.
 * Automatically scales down massive 4K/8K images to maximum 1920px while preserving aspect ratio,
 * ensuring fast uploads and zero payload limit errors.
 */
export const processImageFile = (file, maxWidth = 1920, maxHeight = 1080, quality = 0.88) => {
  return new Promise((resolve, reject) => {
    if (!file) return resolve(null);

    const reader = new FileReader();
    reader.readAsDataURL(file);

    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target.result;

      img.onload = () => {
        // If image is already smaller than max dimensions, return as-is
        if (img.width <= maxWidth && img.height <= maxHeight && file.size < 1.5 * 1024 * 1024) {
          return resolve(event.target.result);
        }

        // Calculate new dimensions preserving aspect ratio
        let width = img.width;
        let height = img.height;

        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }

        if (height > maxHeight) {
          width = Math.round((width * maxHeight) / height);
          height = maxHeight;
        }

        // Render on canvas
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, 0, 0, width, height);

        // Convert to web-friendly JPEG/PNG
        const outputFormat = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
        const dataUrl = canvas.toDataURL(outputFormat, quality);
        resolve(dataUrl);
      };

      img.onerror = () => {
        // Fallback to raw data url if canvas rendering fails
        resolve(event.target.result);
      };
    };

    reader.onerror = (error) => reject(error);
  });
};
