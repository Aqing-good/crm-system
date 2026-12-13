import { useEffect, useState } from 'react';
import { Table, Button, message, Modal, Form, Input, Select } from 'antd';
import request from './api/request';

const UserManage = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form] = Form.useForm();

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await request.get('/auth/users');
      setData(res.data.data);
    } catch (error) {
      message.error('获取员工列表失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleOk = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);
      await request.post('/auth/users', values);
      message.success('员工创建成功');
      setIsModalOpen(false);
      form.resetFields();
      fetchUsers();
    } catch (error: any) {
      message.error('创建失败，可能账号已存在');
    } finally {
      setLoading(false);
    }
  };

  const columns = [
    { title: 'ID', dataIndex: 'id', key: 'id' },
    { title: '登录账号', dataIndex: 'username', key: 'username' },
    { title: '真实姓名', dataIndex: 'realName', key: 'realName' },
    { 
      title: '角色', 
      dataIndex: 'role', 
      key: 'role',
      render: (role: string) => {
        if (role === 'top_leader') return '上级领导';
        if (role === 'dept_leader') return '部门领导';
        return '普通销售';
      }
    },
    { title: '直属领导ID', dataIndex: 'managerId', key: 'managerId', render: (val: any) => val || '无' },
  ];

  return (
    <div>
      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between' }}>
        <h2>员工管理</h2>
        <Button type="primary" onClick={() => setIsModalOpen(true)}>+ 新增员工</Button>
      </div>
      <Table columns={columns} dataSource={data} rowKey="id" loading={loading} />

      <Modal 
        title="新增员工" 
        open={isModalOpen} 
        onOk={handleOk} 
        onCancel={() => setIsModalOpen(false)}
        confirmLoading={loading}
        okText="保存"
        cancelText="取消"
      >
        <Form form={form} layout="vertical">
          <Form.Item name="username" label="登录账号" rules={[{ required: true }]}>
            <Input placeholder="例如：wangwu" />
          </Form.Item>
          <Form.Item name="password" label="初始密码" rules={[{ required: true }]} initialValue="123456">
            <Input />
          </Form.Item>
          <Form.Item name="realName" label="真实姓名" rules={[{ required: true }]}>
            <Input placeholder="例如：王五" />
          </Form.Item>
          <Form.Item name="role" label="角色" rules={[{ required: true }]} initialValue="sales">
            <Select>
              <Select.Option value="sales">普通销售</Select.Option>
              <Select.Option value="dept_leader">部门领导</Select.Option>
              <Select.Option value="top_leader">上级领导</Select.Option>
            </Select>
          </Form.Item>
          <Form.Item name="managerId" label="直属领导ID (可选)">
            <Input placeholder="填领导的数字ID，不知道可先留空" type="number" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default UserManage;