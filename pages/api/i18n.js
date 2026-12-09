/* eslint-disable */
import db from '@/lib/prisma';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }
  try {
    const items = await db.i18nEntry.findMany();
    const map = {};
    items.forEach(row => {
      map[row.key] = {
        zh: row.zh,
        en: row.en
      };
    });
    return res.status(200).json(map);
  } catch (err) {
    console.error('i18n api error:', err);
    return res.status(500).json({ error: err.message });
  }
}
