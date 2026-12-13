import { useEffect, useState } from 'react';
import { Table, message, Tag, Button, Modal, Form, Select, InputNumber, Drawer, Timeline, Input, Row, Col } from 'antd';
import request from './api/request';

const OppList = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [createForm] = Form.useForm();
  const [editingOpp, setEditingOpp] = useState<any>(null);
  const [form] = Form.useForm();

  // 抽屉状态
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [followUps, setFollowUps] = useState([]);

  const stages = ['初步接触', '需求确认', '方案准备', '方案报价', '商务谈判', '合同审批'];
  const statuses = ['正常', '暂停', '延期', '关闭'];
  const defaultProbs: any = {
    '初步接触': 10, '需求确认': 30, '方案准备': 50, 
    '方案报价': 70, '商务谈判': 90, '合同审批': 100
  };

  const fetchOpps = async () => {
    setLoading(true);
    try {
      const res = await request.get('/leads/opportunities/list');
      setData(res.data.data);
    } catch (error) {
      message.error('获取商机列表失败');
    } finally {
      setLoading(false);
    }
  };
  const handleCreateStageChange = (value: string) => {
    createForm.setFieldsValue({ probability: defaultProbs[value] || 0 });
  };
  useEffect(() => {
    fetchOpps();
  }, []);
  const handleCreateOk = async () => {
    try {
      const values = await createForm.validateFields();
      setLoading(true);
      await request.post('/leads/opportunities', { ...values, projectType: '待定' });
      message.success('商机创建成功');
      setIsCreateModalOpen(false);
      createForm.resetFields();
      fetchOpps();
    } catch (error: any) {
      message.error('保存失败');
    } finally {
      setLoading(false);
    }
  };
  // 点击修改
  const handleEdit = (record: any) => {
    setEditingOpp(record);
    // 将当前行的所有数据填入表单
    form.setFieldsValue(record);
    setIsModalOpen(true);
  };
  
  const handleStageChange = (value: string) => {
    if (!editingOpp.probabilityIsManual) {
      form.setFieldsValue({ probability: defaultProbs[value] || 0 });
    }
  };

  // 提交修改（调用后端的 PATCH 接口）
  const handleOk = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);
      await request.patch(`/leads/opportunities/${editingOpp.id}`, values);
      message.success('商机更新成功');
      setIsModalOpen(false);
      fetchOpps();
    } catch (error: any) {
      message.error('更新失败');
    } finally {
      setLoading(false);
    }
  };

  const handleFollowUp = async (oppId: number) => {
    const feedback = prompt('请输入客户反馈内容：');
    if (!feedback) return;
    
    try {
      await request.post('/leads/follow-ups', {
        followTime: new Date().toISOString(),
        customerFeedback: feedback,
        recordType: 'opportunity',
        opportunityId: oppId,
      });
      message.success('跟进记录已保存');
    } catch (error) {
      message.error('保存跟进记录失败');
    }
  };

  const showFollowUps = async (oppId: number) => {
    setIsDrawerOpen(true);
    try {
      const res = await request.get(`/leads/follow-ups/opportunity/${oppId}`);
      setFollowUps(res.data.data);
    } catch (error) {
      message.error('获取跟进记录失败');
    }
  };

  const columns = [
    { title: '商机名称', dataIndex: 'name', key: 'name' },
    { title: '客户名称', dataIndex: 'customerName', key: 'customerName' },
    { 
      title: '商机阶段', 
      dataIndex: 'stage', 
      key: 'stage',
      render: (stage: string) => <Tag color="blue">{stage}</Tag>
    },
    { 
      title: '商机状态', 
      dataIndex: 'status', 
      key: 'status',
      render: (status: string) => {
        let color = 'default';
        if (status === '正常') color = 'success';
        if (status === '暂停') color = 'warning';
        if (status === '延期') color = 'error';
        if (status === '关闭') color = 'default';
        return <Tag color={color}>{status}</Tag>;
      }
    },
    { title: '项目预算', dataIndex: 'projectBudget', key: 'projectBudget', render: (val: number) => `¥ ${val}` },
    { title: '成交概率', dataIndex: 'probability', key: 'probability', render: (val: number) => `${val}%` },
       { title: '主要风险', dataIndex: 'mainRisk', key: 'mainRisk', render: (text: string) => <span style={{ color: '#ff4d4f' }}>{text}</span> },
    {
      title: '操作',
      key: 'action',
      render: (_: any, record: any) => (
        <div style={{ display: 'flex', gap: '8px' }}>
          <Button type="link" onClick={() => handleEdit(record)}>修改</Button>
          <Button type="link" onClick={() => handleFollowUp(record.id)}>写跟进</Button>
          <Button type="link" onClick={() => showFollowUps(record.id)}>查看跟进</Button>
        </div>
      ),
    },
  ];

  return (
    <div>
      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between' }}>
        <h2>商机列表</h2>
        <Button type="primary" onClick={() => setIsCreateModalOpen(true)}>+ 新建商机</Button>
      </div>
      <Table columns={columns} dataSource={data} rowKey="id" loading={loading} />
            <Modal 
        title="新建商机" 
        open={isCreateModalOpen} 
        onOk={handleCreateOk} 
        onCancel={() => setIsCreateModalOpen(false)}
        confirmLoading={loading}
        okText="保存"
        cancelText="取消"
        width={600}
      >
        <Form form={createForm} layout="vertical">
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="name" label="商机名称" rules={[{ required: true }]}>
                <Input />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="customerName" label="客户名称" rules={[{ required: true }]}>
                <Input />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="stage" label="商机阶段" rules={[{ required: true }]} initialValue="初步接触">
                <Select onChange={handleCreateStageChange}>
                  {['初步接触', '需求确认', '方案准备', '方案报价', '商务谈判', '合同审批'].map(s => <Select.Option key={s} value={s}>{s}</Select.Option>)}
                </Select >
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="status" label="商机状态" rules={[{ required: true }]} initialValue="正常">
                <Select>
                  {['正常', '暂停', '延期', '关闭'].map(s => <Select.Option key={s} value={s}>{s}</Select.Option>)}
                </Select>
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="probability" label="成交概率 (%)" rules={[{ required: true }]} initialValue={10}>
                <InputNumber min={0} max={100} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="projectBudget" label="项目预算" rules={[{ required: true }]}>
                <InputNumber min={0} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="mainRisk" label="项目主要风险">
            <Input.TextArea rows={2} />
          </Form.Item>
        </Form>
      </Modal>

      {/* 功能大升级的弹窗 */}
      <Modal 
        title="编辑商机信息" 
        open={isModalOpen} 
        onOk={handleOk} 
        onCancel={() => setIsModalOpen(false)}
        confirmLoading={loading}
        okText="保存"
        cancelText="取消"
        width={600}
      >
        <Form form={form} layout="vertical">
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="name" label="商机名称" rules={[{ required: true }]}>
                <Input />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="customerName" label="客户名称" rules={[{ required: true }]}>
                <Input />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="stage" label="商机阶段" rules={[{ required: true }]}>
                <Select onChange={handleStageChange}>
                  {stages.map(s => <Select.Option key={s} value={s}>{s}</Select.Option>)}
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="status" label="商机状态" rules={[{ required: true }]}>
                <Select>
                  {statuses.map(s => <Select.Option key={s} value={s}>{s}</Select.Option>)}
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="probability" label="成交概率 (%)" rules={[{ required: true }]}>
                <InputNumber min={0} max={100} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="projectBudget" label="项目预算" rules={[{ required: true }]}>
                <InputNumber min={0} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item name="mainRisk" label="项目主要风险">
            <Input.TextArea rows={2} placeholder="请输入项目风险" />
          </Form.Item>
        </Form>
      </Modal>

      <Drawer
        title="商机跟进历史"
        placement="right"
        onClose={() => setIsDrawerOpen(false)}
        open={isDrawerOpen}
        size="large"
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

export default OppList;