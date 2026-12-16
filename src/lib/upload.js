import { apiFetch } from '@/lib/api';

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read selected file'));
    reader.readAsDataURL(file);
  });
}

export async function uploadImageFile(file, name = 'caresync-upload') {
  if (!file) {
    throw new Error('Please choose an image file');
  }
  if (!file.type.startsWith('image/')) {
    throw new Error('Only image files (PNG, JPG, WEBP) are allowed');
  }
  if (file.size > 4 * 1024 * 1024) {
    throw new Error('Image size must be 4 MB or smaller');
  }

  const imageBase64 = await readFileAsDataUrl(file);
  const data = await apiFetch('/api/users/upload-image', {
    method: 'POST',
    body: { imageBase64, name },
  });

  return data.url;
}
