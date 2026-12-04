import { v2 as cloudinary } from 'cloudinary';

cloudinary.config({
  cloud_name: import.meta.env.CLOUDINARY_CLOUD_NAME,
  api_key: import.meta.env.CLOUDINARY_API_KEY,
  api_secret: import.meta.env.CLOUDINARY_API_SECRET,
});

export async function uploadBuffer(buffer: Buffer, folder?: string) {
  return new Promise<{ secure_url: string; public_id: string }>((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream({ resource_type: 'auto', folder }, (error, result) => {
      if (error || !result) return reject(error ?? new Error('Cloudinary upload failed'));
      resolve({ secure_url: result.secure_url, public_id: result.public_id });
    });
    (stream as any).end(buffer);
  });
}

export async function uploadFile(file: string, folder?: string) {
  const result = await cloudinary.uploader.upload(file, { resource_type: 'auto', folder });
  return { secure_url: result.secure_url, public_id: result.public_id };
}
