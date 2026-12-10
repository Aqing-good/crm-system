import { useEffect, useState } from 'react';
import { Table, Button, message, Modal, Form, Input, DatePicker, Drawer, Timeline } from 'antd';
import request from './api/request';

const LeadList = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form] = Form.useForm();

  // 新增：控制右侧抽屉（跟进记录）的状态
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [followUps, setFollowUps] = useState([]);

  const fetchLeads = async () => {
    setLoading(true);
    try {
      const res = await request.get('/leads');
      setData(res.data.data);
    } catch (error) {
      message.error('获取线索列表失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeads();
  }, []);

  // 提交新建线索
  const handleOk = async () => {
    try {
      const values = await form.validateFields();
      values.foundDate = values.foundDate.format('YYYY-MM-DD');
      
      setLoading(true);
      await request.post('/leads', values);
      message.success('线索创建成功');
      setIsModalOpen(false);
      form.resetFields();
      fetchLeads();
    } catch (error: any) {
      if (error.response) {
        message.error('保存失败：' + error.response.data.message);
      }
    } finally {
      setLoading(false);
    }
  };

  // 线索转商机
  const handleConvert = async (id: number) => {
    try {
      await request.post(`/leads/${id}/convert`);
      message.success('转化商机成功！');
      fetchLeads();
    } catch (error: any) {
      message.error(error.response?.data?.message || '转化失败');
    }
  };

  // 写跟进
  const handleFollowUp = async (leadId: number) => {
    const feedback = prompt('请输入客户反馈内容：');
    if (!feedback) return;
    
    try {
      await request.post('/leads/follow-ups', {
        followTime: new Date().toISOString(),
        customerFeedback: feedback,
        recordType: 'lead',
        leadId: leadId,
      });
      message.success('跟进记录已保存');
    } catch (error) {
      message.error('保存跟进记录失败');
    }
  };

  // 新增：打开抽屉并加载跟进记录
  const showFollowUps = async (leadId: number) => {
    setIsDrawerOpen(true);
    try {
      const res = await request.get(`/leads/follow-ups/lead/${leadId}`);
      setFollowUps(res.data.data);
    } catch (error) {
      message.error('获取跟进记录失败');
    }
  };

  const columns = [
    { title: '线索名称', dataIndex: 'name', key: 'name' },
    { title: '客户名称', dataIndex: 'customerName', key: 'customerName' },
    { title: '线索来源', dataIndex: 'source', key: 'source' },
    { title: '状态', dataIndex: 'status', key: 'status' },
    { title: '发现日期', dataIndex: 'foundDate', key: 'foundDate' },
    {
      title: '操作',
      key: 'action',
      render: (_: any, record: any) => (
        <div style={{ display: 'flex', gap: '8px' }}>
          <Button 
            type="link" 
            disabled={record.status === '已转商机'}
            onClick={() => handleConvert(record.id)}
          >
            {record.status === '已转商机' ? '已转化' : '转商机'}
          </Button>
          <Button type="link" onClick={() => handleFollowUp(record.id)}>写跟进</Button>
          {/* 新增的查看按钮 */}
          <Button type="link" onClick={() => showFollowUps(record.id)}>查看跟进</Button>
        </div>
      ),
    },
  ];

  return (
    <div>
      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between' }}>
        <h2>线索列表</h2>
        <Button type="primary" onClick={() => setIsModalOpen(true)}>+ 新建线索</Button>
      </div>
      
      <Table columns={columns} dataSource={data} rowKey="id" loading={loading} />

      {/* 新建线索的弹窗 */}
      <Modal 
        title="新建线索" 
        open={isModalOpen} 
        onOk={handleOk} 
        onCancel={() => setIsModalOpen(false)}
        confirmLoading={loading}
        okText="保存"
        cancelText="取消"
      >
        <Form form={form} layout="vertical">
          <Form.Item name="name" label="线索名称" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="customerName" label="客户名称" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="source" label="线索来源" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="foundDate" label="发现日期" rules={[{ required: true }]}>
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="demandDesc" label="初步需求描述" rules={[{ required: true }]}>
            <Input.TextArea rows={3} />
          </Form.Item>
          <Form.Item name="valueAssessment" label="线索价值评估" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
        </Form>
      </Modal>

      {/* 查看跟进记录的抽屉 */}
      <Drawer
        title="跟进记录历史"
        placement="right"
        onClose={() => setIsDrawerOpen(false)}
        open={isDrawerOpen}
        width={400}
      >
        {followUps.length === 0 ? (
          <p style={{ color: '#999' }}>暂无跟进记录</p>
        ) : (
          <Timeline
            items={followUps.map((item: any) => ({
              children: (
                <div>
                  <p style={{ fontWeight: 'bold' }}>{item.customerFeedback}</p>
                  <p style={{ fontSize: '12px', color: '#999' }}>
                    {new Date(item.followTime).toLocaleString()}
                  </p>
                </div>
              ),
            }))}
          />
        )}
      </Drawer>
    </div>
  );
};

export default LeadList;