import { detail } from '../wibuku.js';

export default async function handler(req, res) {
  const id = req.query.id;
  if (!id) return res.status(400).json({ ok: false, error: 'Parameter id wajib' });
  try {
    const data = await detail(id);
    if (data && data.__error) {
      return res.status(data.statusCode === 403 ? 403 : 502).json({
        ok: false,
        error: data.message,
        upstreamStatus: data.statusCode,
      });
    }
    res.setHeader('Cache-Control', 's-maxage=300');
    res.status(200).json({ ok: true, data });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
}