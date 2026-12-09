import React, { useEffect, useState } from 'react';
import {ConfigProvider, Input, Layout, Menu, theme} from 'antd';
import zhCN from 'antd/locale/zh_CN';
import enUS from 'antd/locale/en_US';
import { useRouter, usePathname } from 'next/navigation'
import mytheme from '../theme/themeConfig';
import './globals.css'
import {useI18n} from "../hooks/useI18n";
import { useMenu, MenuProvider } from '../context/MenuContext';
import { I18nProvider } from '../context/I18nContext';

const { Header, Content, Footer } = Layout;

function mapMenuToItems(tree, isEn) {
  return tree.map(item => ({
    key: item.path,
    label: isEn ? item.nameEn : item.name,
    // 递归子菜单
    children: item.children?.length ? mapMenuToItems(item.children, isEn) : undefined
  }))
}
const HeaderMenu = () =>
{
  const {
    token: { colorBgContainer, borderRadiusLG },
  } = theme.useToken();
  const { t, locale, setLocale } = useI18n();
  const router = useRouter()
  const pathname = usePathname();
  const isEn = locale === 'en';
  const { menuTree, loading } = useMenu();
  const menuItems = mapMenuToItems(menuTree, isEn);

  const goto = (url) => {
    if (url.startsWith('http')) {
      window.open(url, '_blank');
    } else {
      router.push(url, undefined, { scroll: false });
    }
  }
  const changeLanguage = () => {
    if (locale === 'zh') {
      setLocale('en')
    } else {
      setLocale('zh')
    }
  }
  const antdLocale = locale === 'en' ? enUS : zhCN;

  const onSearch = (id) => {
    if (id) {
      router.push({
        pathname: '/genequery',
        query: {
          id: id,
        }
      });
    }
  }
  return (
    <ConfigProvider locale={antdLocale}>
      <Layout>
      <div className={'title-container'}>
        {t('title')}
      </div>
      <Header style={{ display: 'flex', alignItems: 'center', background: colorBgContainer, padding: '0 5%'}}>
        {!loading && menuTree.length > 0 &&(<Menu
            theme="dark"
            mode="horizontal"
            items={menuItems}
            style={{ flex: 1, minWidth: 0, background: colorBgContainer }}
            onSelect={({key} )=>goto(key)}
          />
        )}
        <Input.Search
          className="gene-search-input"
          allowClear
          placeholder={t.gene_id}
          style={{ width: 160, marginRight: 20 }}
          enterButton
          onSearch={onSearch}
        />
        <svg onClick={changeLanguage} style={{ cursor: 'pointer' }} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path fill="#fff" d=" M12.87 15.07l-2.54-2.51.03-.03c1.74-1.94 2.98-4.17 3.71-6.53H17V4h-7V2H8v2H1v1.99h11.17C11.5 7.92 10.44 9.75 9 11.35 8.07 10.32 7.3 9.19 6.69 8h-2c.73 1.63 1.73 3.17 2.98 4.56l-5.09 5.02L4 19l5-5 3.11 3.11.76-2.04zM18.5 10h-2L12 22h2l1.12-3h4.75L21 22h2l-4.5-12zm-2.62 7l1.62-4.33L19.12 17h-3.24z "></path></svg>
      </Header>
    </Layout>
    </ConfigProvider>
  );
}

const App = ({ Component, pageProps }) => {
  return (
    <I18nProvider>
      <MenuProvider>
        <ConfigProvider theme={mytheme}>
          <HeaderMenu />
          <Component {...pageProps} />
        </ConfigProvider>
      </MenuProvider>
    </I18nProvider>
  );
}

export default App;
