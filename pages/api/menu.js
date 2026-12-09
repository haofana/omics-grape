import db from '@/lib/prisma';

export default async function handler(req, res) {
  const { method } = req;

  // GET 获取全部菜单
  if (method === 'GET') {
    try {
      const menus = await db.menu.findMany({
        orderBy: { sort: 'asc' },
        where: { enabled: true }
      });
      return res.status(200).json(menus);
    } catch (err) {
      console.error(err);
      return res.status(500).json({ error: '查询菜单失败' });
    }
  }

  res.setHeader('Allow', ['GET','POST']);
  res.status(405).end(`Method ${method} Not Allowed`);
}
