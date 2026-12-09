import { createContext, useContext, useState, useEffect } from 'react';

// 创建上下文
const MenuContext = createContext({
  menuList: [],
  menuTree: [],
  loading: false,
  refreshMenu: () => {}
});

function buildMenuTree(list) {
  const map = {};
  const tree = [];
  list.forEach(item => {
    map[item.id] = { ...item, children: [] };
  });
  list.forEach(item => {
    const node = map[item.id];
    if (item.parentId) {
      if(map[item.parentId]){
        map[item.parentId].children.push(node);
      }
    } else {
      tree.push(node);
    }
  });
  return tree;
}

export function MenuProvider({ children }) {
  const [menuList, setMenuList] = useState([]);
  const [menuTree, setMenuTree] = useState([]);
  const [loading, setLoading] = useState(false);

  // 拉取菜单
  const refreshMenu = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/menu');
      const data = await res.json();
      setMenuList(data);
      setMenuTree(buildMenuTree(data));
    } catch (err) {
      console.error('加载全局菜单失败', err);
    } finally {
      setLoading(false);
    }
  };

  // 页面初始化加载一次菜单
  useEffect(() => {
    refreshMenu();
  }, []);

  return (
    <MenuContext.Provider value={{ menuList, menuTree, loading, refreshMenu }}>
      {children}
    </MenuContext.Provider>
  );
}

// 自定义hook，所有页面/组件直接使用
export function useMenu() {
  return useContext(MenuContext);
}
