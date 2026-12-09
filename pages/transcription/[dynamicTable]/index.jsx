import React, { useState, useEffect } from 'react';
import { Form, Tabs, Layout, Input, theme, Button, Spin, Table } from 'antd';
import '../../index.css';
import { useI18n } from '@/hooks/useI18n';
import Modal1 from '../Modal1';
import {useParams, usePathname} from "next/navigation";
import { useSearchParams } from 'next/navigation';
import { useMenu } from '../../../context/MenuContext';

const { Content } = Layout;

const Transcription = () => {
  const { t } = useI18n();
  const searchParams = useSearchParams();
  const Id = searchParams.get('Id');
  const table = searchParams.get('table');
  const type = useParams()?.dynamicTable;
  const { token: { colorBorder, borderRadiusLG } } = theme.useToken();
  const [data, setData] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [params, setParams] = useState({});
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm();
  const [open, setOpen] = React.useState(false);

  const { menuList } = useMenu();
  const pathname = usePathname();
  const [children , setChildren] = useState([]);
  const [formItems, setFormItems] = useState([]);

  const [activeKey, setActiveKey] = useState(type);
  const [activeColumn, setActiveColumn] = useState([]);
  const createColumn = (data) => {
    if (data.length > 0) {
      const list = Object.keys(data[0]).map((name) => {
        return {
          title: t[name],
          dataIndex: name,
        }
      })
      setActiveColumn(list);
    }
  }
  const onChange = (key) => {
    setActiveKey(key);
    setParams({})
    form.resetFields();
    setPage(1);
  };

  useEffect(() => {
    if (table) {
      setParams({ gene_id: Id });
      setActiveKey(table);
      form.setFieldsValue({ gene_id: Id })
    } else {
      setActiveKey(type)
    }
  }, [Id, table, type]);

  useEffect(() => {
    if (pathname && menuList.length > 0) {
      const localMenu = menuList.find(item => item.path === pathname)
      const { table, filterConfig} = localMenu;
      // const table = menuList.find(item => item.path === pathname).table
      if (table) {
        setChildren(table?.split(',').map((item) => {
          return {
            key: item,
            label: t[item]
          }
        }))
      } else setChildren([])
      if (filterConfig) {
        setFormItems(filterConfig.split(','))
      }
    }
  }, [menuList, pathname, t]);

  useEffect(() => {
     const fetchGrapeData = async () => {
       try {
         setLoading(true);
         const res = await fetch(`/api/fruitList?table=${activeKey}&page=${page}&size=${pageSize}&params=${JSON.stringify(params)}`);
         if (!res.ok) {
           throw new Error('接口请求失败');
         }
         const result = await res.json();
         if (result.success) {
           createColumn(result.data);
           setData(result.data);
           setTotal(result.total);
         } else {
           console.error(result.msg || '查询数据失败');
         }
       } catch (err) {
         console.error('网络错误或服务器异常');
         console.error('请求失败：', err);
       } finally {
         setLoading(false);
       }
     };
     if (activeKey) fetchGrapeData();
  }, [page, pageSize, params, activeKey, t]);

  const onFinish = (values) => {
    setParams(values);
    setPage(1);
  };
  const onReset = () => {
    form.resetFields();
    setPage(1);
    setParams({});
  };
  const onPageChange = (page, pageSize) => {
    setPage(page);
    setPageSize(pageSize);
  };

  return (
    <Content style={{ padding: '16px 48px', backgroundColor: colorBorder, minHeight: 'calc(100vh - 64px)', fontSize: '14px' }}>
      <div>
        <Form
          form={form}
          name="search"
          layout="inline"
          style={{ width: '100%', marginBottom: 20 }}
          initialValues={{ remember: true }}
          onFinish={onFinish}
          autoComplete="off"
        >
          <Form.Item
            label={t.gene_id}
            name="gene_id"
          >
            <Input style={{ width: 200 }} allowClear={true} />
          </Form.Item>
          {
            formItems.map((item) => (
              <Form.Item
                key={item}
                label={t[item]}
                name={item}
              >
                <Input style={{ width: 200 }} allowClear={true} />
              </Form.Item>)
            )
          }
          <Form.Item label={null}>
            <Button type="primary" htmlType="submit">
              {t.query}
            </Button>
            <Button style={{ marginLeft: 20 }} htmlType="button" type="primary" onClick={onReset}>
              {t.reset}
            </Button>
          </Form.Item>
        </Form>
      </div>

      <Spin description="Loading" size="large" spinning={loading}>
        {
          children.length > 0 && <Tabs activeKey={activeKey} items={children} onChange={onChange} />
        }

        <Modal1 activeKey={activeKey} open={open} onCancel={() => setOpen(false)} />
        <Button className={'mb-4 mr-4'} type="primary" onClick={() => setOpen(true)}>
          {t.explanation}
        </Button>

        <Table
          columns={activeColumn}
          dataSource={data}
          scroll={{ x: 'max-content' }}
          bordered
          pagination={{ total, current: page, pageSize, onChange: onPageChange }}
        />
      </Spin>
    </Content>
  );
};

export default Transcription;
