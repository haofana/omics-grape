import React, { useState, useEffect } from 'react';
import { Form, Col, Layout, Input, theme, Button, Select, Spin, Table, Tabs } from 'antd';
import '../../index.css';
import { useI18n } from '@/hooks/useI18n';
import Modal1 from '../Modal1';
import Modal2 from '../Modal';
import { useParams } from "next/navigation";

const { Content } = Layout;

const Metabolism = () => {
  const activeKey = useParams()?.dynamicTable;
const { t } = useI18n();
  const { token: { colorBorder, borderRadiusLG } } = theme.useToken();
  const [data, setData] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [params, setParams] = useState({});
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm();
  const [open, setOpen] = React.useState(false);
  const [title, setTitle] = React.useState('');
  const items = [
    {
      key: 'matUnvolatilize',
      label: t.hanxiangmi_non_volatile
    },
    {
      key: 'matVolatilize',
      label: t.hanxiangmi_volatile
    },
    {
      key: 'matOther',
      label: t.puzhimeng_conglin_meigui_molixiang
    }
  ];

  const [activeColumn, setActiveColumn] = useState([]);
  const createColumn = (data) => {
    if (data.length > 0) {
      const list = Object.keys(data[0]).map((name) => {
        return {
          title: t[name],
          dataIndex: name
        }
      })
      setActiveColumn(list);
    }
  }


  useEffect(() => {
    const fetchGrapeData = async () => {
      try {
        // 调用 Page Router 的 API 接口
        setLoading(true);
        const res = await fetch(`/api/matList?table=${activeKey}&page=${page}&size=${pageSize}&params=${JSON.stringify(params)}`);
        if (!res.ok) {
          throw new Error('接口请求失败');
        }
        const result = await res.json();
        if (result.success) {
          createColumn(result.data)
          setData(result.data);
          setTotal(result.total);
          setTitle(items.filter(item => item.key === activeKey)[0].label);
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
    // setActiveColumn(activeKey === 'matUnvolatilize' ? columnsMatUnvolatilize : activeKey === 'matVolatilize' ? columnsMatVolatilize : columnsMatOther);
    fetchGrapeData();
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
            label={t.id}
            name="id"
          >
            <Input style={{ width: 200 }} allowClear={true} />
          </Form.Item>
          <Form.Item
            label={t.metabolite}
            name="metabolite"
          >
            <Input style={{ width: 200 }} allowClear={true} />
          </Form.Item>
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
      {/*<Tabs activeKey={activeKey} items={items} onChange={onChange} />*/}
      <Spin description="Loading" size="large" spinning={loading}>
        {
          activeKey !== 'matOther'
            ? <Modal1 title={title} open={open} onCancel={() => setOpen(false)} />
            : <Modal2 open={open} onCancel={() => setOpen(false)} />
        }
        <Button className={'mb-4'} type="primary" onClick={() => setOpen(true)}>
          {t.explanation}
        </Button>
        <Table
          columns={activeColumn}
          dataSource={data}
          scroll={{ x: 'max-content' }}
          bordered
          rowKey={'no'}
          pagination={{ total, current: page, pageSize, onChange: onPageChange }}
        />
      </Spin>
    </Content>
  );
};

export default Metabolism;
