import type { APIRoute } from 'astro';
import { uploadBuffer } from '../../lib/cloudinary';

export const POST: APIRoute = async ({ request }) => {
  const formData = await request.formData();
  const file = formData.get('file');
  if (!(file instanceof File)) return new Response(JSON.stringify({ error: 'Image file required' }), { status: 400 });
  const result = await uploadBuffer(Buffer.from(await file.arrayBuffer()), 'uploads');
  return Response.json(result);
};
