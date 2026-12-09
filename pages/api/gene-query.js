import db from '@/lib/prisma';

// gwas 组：gene_names （VIT_ 开头）
const VIT_TABLES = [
  'gwasColorFruit',
  'gwasColorPeel',
  'gwasFirmnessFruit',
  'gwasFirmnessPeer',
  'gwasFiberFruit',
  'gwasFiberFeer',
  'gwasFuzz',
  'gwasOrgan'
];

// fruit 组：gene_id （Vitvi 开头）
const VIT_CAP_TABLES = [
  'fruitDevelopment',
  'fruitAroma',
  'fruitAstringent',
  'fruitFirmness1',
  'fruitFirmness2',
  'fruitMetabolism',
  'fruitShape1',
  'fruitShape2'
];

// 根据 id 前缀返回对应的表列表 + 字段名
function getTableAndField(id) {
  if (id.startsWith('VIT_')) {
    return { tables: VIT_TABLES, field: 'gene_names' };
  }
  if (id.startsWith('Vitvi')) {
    return { tables: VIT_CAP_TABLES, field: 'gene_id' };
  }
  return null;
}

async function batchCheckTableList(tableList, targetId, fieldName, matchBy) {
  const hitTables = [];
  if (!targetId) return hitTables;
  for (const modelName of tableList) {
    try {
      const row = await db[modelName].findFirst({
        where: { [fieldName]: targetId },
        select: { [fieldName]: true }
      });
      if (row) {
        hitTables.push({
          tableName: modelName,
          searchId: targetId,
          matchBy
        });
      }
    } catch (err) {
      console.error(`[${modelName}] check error:`, err);
    }
  }
  return hitTables;
}

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ ok: false, msg: 'Method not allowed' });
  }

  const geneId = req.query.geneId?.trim();
  if (!geneId) {
    return res.status(400).json({ ok: false, msg: '请传入 geneId' });
  }

  const inputIsVitUnderscore = geneId.startsWith('VIT_');
  const inputIsVitvi = geneId.startsWith('Vitvi');

  if (!inputIsVitUnderscore && !inputIsVitvi) {
    return res.status(400).json({ ok: false, msg: 'ID 需要 VIT_ 或 Vitvi 开头' });
  }

  let row;
  if (inputIsVitUnderscore) {
    row = await db.harmonization.findFirst({ where: { qseqid: geneId } });
  } else {
    row = await db.harmonization.findFirst({ where: { sseqid: geneId } });
  }

  let convertId = null;
  if (row) {
    if (inputIsVitUnderscore) {
      convertId = row.sseqid;
    } else {
      convertId = row.qseqid;
    }
  }

  // 1. 用输入 id 查询
  const inputGroup = getTableAndField(geneId);
  let hitList = [];
  if (inputGroup) {
    hitList = await batchCheckTableList(inputGroup.tables, geneId, inputGroup.field, geneId);
  }

  // 2. 如果有转换 id，再用转换 id 查询一遍
  if (convertId) {
    const convertGroup = getTableAndField(convertId);
    if (convertGroup) {
      const convertHits = await batchCheckTableList(convertGroup.tables, convertId, convertGroup.field, convertId);
      hitList = hitList.concat(convertHits);
    }
  }

  // 组装返回，前端三列：id、转换后id、链接
  const tableRows = hitList.map(item => ({
    tableName: item.tableName,
    id: geneId,
    convertId: convertId || '-',
    matchBy: item.matchBy,
  }));

  res.json({
    ok: true,
    inputId: geneId,
    convertId: convertId || '-',
    list: tableRows
  });
}
