// api/home.js
import { ongoing } from '../wibuku.js';

export default async function handler(req, res) {
  const page = parseInt(req.query.page) || 1;
  try {
    const data = await ongoing(page);
    res.setHeader('Cache-Control', 's-maxage=300'); // cache 5 menit
    res.status(200).json({ ok: true, data });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
}