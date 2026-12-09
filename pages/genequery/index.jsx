import {useEffect, useState} from 'react';
import {Form, Input, Button, Card, Table, message, theme, Layout} from 'antd';
import '../index.css';
import { useI18n } from '@/hooks/useI18n';
import { useMenu } from '../../context/MenuContext';
import {useRouter, useSearchParams} from "next/navigation";

const { Content } = Layout;
export default function GeneQueryPage() {
  const { t } = useI18n();
  const [form] = Form.useForm();
  const searchParams = useSearchParams();
  const searchId = searchParams.get('id');
  const { token: { colorBorder, borderRadiusLG }, } = theme.useToken();
  const [loading, setLoading] = useState(false);
  const [tableData, setTableData] = useState([]);
  const { menuTree, menuList } = useMenu();
  const router = useRouter()

  useEffect(() => {
    if (searchId) {
      form.setFieldsValue({ geneId: searchId })
      onSearch(form.getFieldsValue())
    }
  }, [searchId])
  // 跳转
  const goto = (param) => {
    const { matchBy, tableName } = param;
    const targetMenu = menuList.find(item => {
      if (item.path.split('/').includes(tableName)) {
        return true;
      }
      if (!item.table) return false;
      return item.table.split(',').includes(tableName);
    });

    if (targetMenu) {
      router.push({
        pathname: targetMenu.path,
        query: {
          Id: matchBy,
          table: tableName
        }
      });
    }
  }

  const onSearch = async (values) => {
    setLoading(true);
    setTableData([]);
    try {
      const res = await fetch(`/api/gene-query?geneId=${encodeURIComponent(values.geneId)}`);
      const data = await res.json();
      if (!res.ok) return message.error(data.msg);
      setTableData(data.list);
      message.success('查询成功');
    } catch {
      message.error('接口请求异常');
    } finally {
      setLoading(false);
    }
  };

  const columns = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id'
    },
    {
      title: '转换后id',
      dataIndex: 'convertId',
      key: 'convertId'
    },
    {
      title: '跳转页面',
      key: 'link',
      render: (_, record) => {
        const url = `/gene-detail?table=${record.tableName}&geneId=${encodeURIComponent(record.id)}`;
        return <a onClick={()=>goto(record)}>{t[record.tableName]}</a>;
      }
    }
  ];

  return (
    <div style={{ padding: 40 }}>
      <Content style={{ padding: '16px 48px', backgroundColor: colorBorder, minHeight: 'calc(100vh - 264px)', fontSize: '14px' }}>
        <Form form={form} layout="inline" onFinish={onSearch} style={{ marginBottom: 20 }}>
          <Form.Item name="geneId" label="基因ID" rules={[{ required: true }]}>
            <Input placeholder="VIT_xxxx / vitxxxx" style={{ width: 360 }} />
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit" loading={loading}>查询</Button>
          </Form.Item>
        </Form>
        <Table
          columns={columns}
          dataSource={tableData}
          rowKey={(row, idx) => `${row.tableName}-${idx}`}
          size="middle"
        />
      </Content>
    </div>
  );
}
