import React, { useState, useEffect } from 'react';
import { Layout, Checkbox, theme, Divider, Table, Spin, Form, Input, Button } from 'antd';
import '../../index.css';
import { useI18n } from '@/hooks/useI18n';
import { useParams } from 'next/navigation';
import { useAntdLocale } from '@/hooks/useAntdLocale';

const { Content } = Layout;
const CheckboxGroup = Checkbox.Group;

const Page = () => {
  const tableName = useParams()?.dynamicTable;
const { t } = useI18n();
  const { locale } = useAntdLocale();
  const { token: { colorBorder, borderRadiusLG } } = theme.useToken();

  const [data, setData] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [loading, setLoading] = useState(false);
  const [params, setParams] = useState({});
  const [form] = Form.useForm();
  const [column, setColumn] = useState([]);
  const [plainOptions, setPlainOptions] = useState([]);
  const [filterColumn, setFilterColumn] = useState(column);
  const [checkedList, setCheckedList] = useState(plainOptions);
  const [checkAll, setCheckAll] = useState(false);
  const indeterminate = checkedList.length > 0 && checkedList.length < plainOptions.length;

  const createColumn = (data) => {
    if (data.length > 0) {
      const list = Object.keys(data[0]).map((name) => {
        if (name.includes('Photos')) {
          return {
            title: t[name] || name,
            dataIndex: name,
            render: (text, record) => (
              <img
                alt=""
                src={`/berry/${record.variety}.png`}
                style={{ width: 120, height: 120, objectFit: 'contain' }}
                onError={(e) => {
                  const img = e.currentTarget;
                  if (img.parentElement) {
                    e.currentTarget.style.display = 'none';
                    e.currentTarget.parentElement.innerHTML = '<div style="color: #dddddd">暂无图片</div>';
                  }
                }}
              />
            )
          }
        }
        return {
          title: t[name] || name,
          dataIndex: name
        }
      })
      setColumn(list);
      setCheckedList(list.slice(1).map(item => item.title));
    }
  }

  useEffect(() => {
    const arr = column.slice(1).map(item => item.title);
    setPlainOptions(arr)
    setFilterColumn(
      column.filter(item =>
        checkedList.includes(item.title) ||
        item.title === t.variety ||
        item.title === t.scientific
      )
    );
    setCheckAll(arr.length === checkedList.length)
  }, [checkedList, t, column]);
  useEffect(() => {
    createColumn(data)
  }, [t]);
  const onChange = (list) => {
    setCheckedList(list);
  };

  const onCheckAllChange = (e) => {
    if (e.target.checked) {
      setCheckedList(plainOptions);
    } else {
      setCheckedList([]);
    }
  };

  useEffect(() => {
    const fetchGrapeData = async () => {
      try {
        if (tableName) {
          setLoading(true);
          const res = await fetch(`/api/list?table=${tableName}&page=${page}&size=${pageSize}&params=${JSON.stringify(params)}`);
          if (!res.ok) {
            throw new Error('接口请求失败');
          }
          const result = await res.json();
          if (result.success) {
            createColumn(result.data)
            setData(result.data);
            setTotal(result.total);
          } else {
            console.error(result.msg || '查询数据失败');
          }
        }
      } catch (err) {
        console.error('网络错误或服务器异常');
        console.error('请求失败：', err);
      } finally {
        setLoading(false);
      }
    };
    fetchGrapeData();
  }, [page, pageSize, params, tableName]);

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
      <div className={'item-title '}>
        {t.fruitComprehensive}
      </div>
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
            label={t.variety}
            name="variety"
            rules={[{ message: 'Please input your username!' }]}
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
      <div style={{ color: '#012648' }}>
        <Checkbox indeterminate={indeterminate} onChange={onCheckAllChange} checked={checkAll}>
          {t.all}
        </Checkbox>
        <CheckboxGroup options={plainOptions} value={checkedList} onChange={onChange} />
        <Divider />
      </div>
      <Spin description="Loading" size="large" spinning={loading}>
        <Table
          columns={filterColumn}
          rowKey={record => record.variety}
          dataSource={data}
          scroll={{ x: 'max-content' }}
          bordered
          pagination={{ total, current: page, pageSize, onChange: onPageChange }}
        />
      </Spin>
    </Content>
  );
};

export default Page;
