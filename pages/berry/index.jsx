import React, { useState, useEffect, useMemo } from 'react';
import { Layout, Checkbox, theme, Divider, Table, Spin, Form, Input, Button } from 'antd';
import '../index.css';
import { useI18n } from '@/hooks/useI18n';

const { Content } = Layout;
const CheckboxGroup = Checkbox.Group;

const Berry = () => {
  const { t } = useI18n();
  const { token: { colorBorder, borderRadiusLG } } = theme.useToken();

  const [data, setData] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [loading, setLoading] = useState(false);
  const [params, setParams] = useState({});
  const [form] = Form.useForm();

  const columns = useMemo(() => [
    { title: t('variety'), dataIndex: 'variety', fixed: 'start' },
    { title: t('scientific'), dataIndex: 'scientific', fixed: 'start' },
    { title: t('aromaType'), dataIndex: 'aromaType' },
    { title: t('aromaIntensity'), dataIndex: 'aromaIntensity' },
    { title: t('berrySize'), dataIndex: 'berrySize' },
    { title: t('singleBerryWeight'), dataIndex: 'singleBerryWeight' },
    { title: t('fruitShapeIndex'), dataIndex: 'fruitShapeIndex' },
    { title: t('fruitShape'), dataIndex: 'fruitShape' },
    { title: t('solubleSolidsContent'), dataIndex: 'solubleSolidsContent' },
    { title: t('titratableAcid'), dataIndex: 'titratableAcid' },
    { title: t('sugarAcidRatio'), dataIndex: 'sugarAcidRatio' },
    { title: t('tartaricAcid'), dataIndex: 'tartaricAcid' },
    { title: t('citricAcid'), dataIndex: 'citricAcid' },
    { title: t('malicAcid'), dataIndex: 'malicAcid' },
    { title: t('fructose'), dataIndex: 'fructose' },
    { title: t('glucose'), dataIndex: 'glucose' },
    { title: t('fleshFirmness'), dataIndex: 'fleshFirmness' },
    { title: t('skinFirmness'), dataIndex: 'skinFirmness' },
    { title: t('fleshCellulose'), dataIndex: 'fleshCellulose' },
    { title: t('skinCellulose'), dataIndex: 'skinCellulose' },
    { title: t('skinHemicellulose'), dataIndex: 'skinHemicellulose' },
    { title: t('fleshHemicellulose'), dataIndex: 'fleshHemicellulose' },
    { title: t('stage'), dataIndex: 'maturityPeriod' },
    {
      title: t('berryPhotos'),
      dataIndex: 'berryPhotos',
      render: (text, record) => (
        <img
          alt=""
          src={`/berry/${record.variety}.png`}
          style={{ width: 120, height: 120, objectFit: 'contain' }}
          onError={(e) => {
            const img = e.currentTarget;
            if (img.parentElement) {
              img.style.display = 'none';
              img.parentElement.innerHTML = '<div style="color: #dddddd">暂无图片</div>';
            }
          }}
        />
      )
    }
  ], [t]);

  // 每次 t 变化，自动拿到最新可选列表
  const plainOptions = useMemo(() => columns.slice(2).map(item => item.title), [columns]);

  const [checkedList, setCheckedList] = useState([]);

  // 语言切换后，同步默认选中全部
  useEffect(() => {
    setCheckedList(plainOptions);
  }, [plainOptions]);

  const checkAll = plainOptions.length > 0 && checkedList.length === plainOptions.length;
  const indeterminate = checkedList.length > 0 && checkedList.length < plainOptions.length;

  const filterColumn = useMemo(() => {
    return columns.filter(item =>
      checkedList.includes(item.title) ||
      item.title === t('variety') ||
      item.title === t('scientific')
    );
  }, [columns, checkedList, t]);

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
        setLoading(true);
        const res = await fetch(`/api/list?table=PhenomicsFruit&page=${page}&size=${pageSize}&params=${JSON.stringify(params)}`);
        if (!res.ok) {
          throw new Error('接口请求失败');
        }
        const result = await res.json();
        if (result.success) {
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
    fetchGrapeData();
  }, [page, pageSize, params]);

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
        {t('fruitComprehensive')}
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
            label={t('variety')}
            name="variety"
            rules={[{ message: 'Please input your username!' }]}
          >
            <Input style={{ width: 200 }} allowClear={true} />
          </Form.Item>
          <Form.Item label={null}>
            <Button type="primary" htmlType="submit">
              {t('query')}
            </Button>
            <Button style={{ marginLeft: 20 }} htmlType="button" type="primary" onClick={onReset}>
              {t('reset')}
            </Button>
          </Form.Item>
        </Form>
      </div>
      <div style={{ color: '#012648' }}>
        <Checkbox indeterminate={indeterminate} onChange={onCheckAllChange} checked={checkAll}>
          {t('all')}
        </Checkbox>
        <CheckboxGroup options={plainOptions} value={checkedList} onChange={onChange} />
        <Divider />
      </div>
      <Spin description="Loading" size="large" spinning={loading}>
        <Table
          columns={filterColumn}
          rowKey={(record) => record.variety}
          dataSource={data}
          scroll={{ x: 'max-content' }}
          bordered
          pagination={{ total, current: page, pageSize, onChange: onPageChange }}
        />
      </Spin>
    </Content>
  );
};

export default Berry;
