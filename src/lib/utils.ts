import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const result = reader.result as string;
      resolve(result.split(',')[1]);
    };
    reader.onerror = error => reject(error);
  });
}

export function generateFileHash(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      if (!e.target?.result) {
        return reject('Failed to read file for hashing');
      }
      const arrayBuffer = e.target.result as ArrayBuffer;
      const uint8Array = new Uint8Array(arrayBuffer);
      let hash = 0;
      const sampleSize = Math.min(uint8Array.length, 1024); // Sample first 1KB
      
      for (let i = 0; i < sampleSize; i++) {
        hash = ((hash << 5) - hash) + uint8Array[i];
        hash |= 0; // Convert to 32bit integer
      }
      
      const combinedHash = `${Math.abs(hash)}_${file.size}_${file.name}`;
      resolve(combinedHash);
    };
    reader.onerror = (e) => reject(e);
    reader.readAsArrayBuffer(file.slice(0, 1024));
  });
}
