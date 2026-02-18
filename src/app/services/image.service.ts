import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class ImageService {
  resizeImage(file: File, maxSize: number = 1024): Promise<File> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();

      reader.readAsDataURL(file);
      reader.onload = () => {
        const img = new Image();
        img.src = reader.result as string;

        img.onload = () => {
          let width = img.width;
          let height = img.height;

          // Only resize if one dimension exceeds maxSize
          if (width > maxSize || height > maxSize) {
            const scale = Math.min(maxSize / width, maxSize / height);

            width = Math.round(width * scale);
            height = Math.round(height * scale);
          }

          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;

          const ctx = canvas.getContext('2d');
          if (!ctx) {
            reject('Canvas not supported');
            return;
          }

          ctx.drawImage(img, 0, 0, width, height);

          canvas.toBlob(
            (blob) => {
              if (!blob) {
                reject('Resize failed');
                return;
              }

              const resizedFile = new File([blob], file.name, {
                type: file.type,
                lastModified: Date.now(),
              });

              resolve(resizedFile);
            },
            file.type,
            0.9, // quality (for jpeg/webp)
          );
        };

        img.onerror = reject;
      };

      reader.onerror = reject;
    });
  }
}
