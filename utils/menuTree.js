export function buildMenuTree(list) {
  const map = {};
  const tree = [];

  // 建立id映射
  list.forEach(item => {
    map[item.id] = { ...item, children: [] };
  });

  list.forEach(item => {
    const node = map[item.id];
    if (item.parentId) {
      // 有父id，挂到父节点children
      if(map[item.parentId]){
        map[item.parentId].children.push(node);
      }
    } else {
      // parentId null → 一级菜单
      tree.push(node);
    }
  });
  return tree;
}

// Select父菜单下拉
export function getParentOptions(list) {
  return list.filter(item => item.parentId === null).map(item => ({
    label: item.name,
    value: item.id
  }))
}
