import { environment } from '../../environments/environment';

export function readFileAsDataURL(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => {
      resolve(reader.result as string);
    };

    reader.onerror = (error) => {
      reject(new Error(error as any));
    };

    reader.readAsDataURL(file);
  });
}

export function getImageURLByFilename(filename: string) {
  return `${environment.apiUrl}uploads/${filename}`;
}
