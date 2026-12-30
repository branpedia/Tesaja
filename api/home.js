import { ongoing } from '../wibuku.js';

export default async function handler(req, res) {
  const page = parseInt(req.query.page) || 1;
  try {
    const data = await ongoing(page);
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