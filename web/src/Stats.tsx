import { useEffect, useState } from 'react';
import { Card, Col, Row, Statistic, message, Table, Tag } from 'antd';
import request from './api/request';

const Stats = () => {
  const [stats, setStats] = useState({ leadCount: 0, oppCount: 0, oppByStage: [] });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await request.get('/leads/statistics/summary');
        setStats(res.data.data);
      } catch (error) {
        message.error('获取统计数据失败');
      }
    };
    fetchStats();
  }, []);

  // 表格列定义
  const columns = [
    { 
      title: '商机阶段', 
      dataIndex: 'stage', 
      key: 'stage',
      render: (stage: string) => <Tag color="blue">{stage}</Tag>
    },
    { 
      title: '商机数量', 
      dataIndex: 'count', 
      key: 'count',
      render: (count: string) => <strong>{count} 个</strong>
    },
  ];

  return (
    <div>
      <h2>数据统计</h2>
      
      {/* 第一排：总数卡片 */}
      <Row gutter={16} style={{ marginTop: 24 }}>
        <Col span={12}>
          <Card bordered={false} style={{ background: '#e6f7ff' }}>
            <Statistic
              title="线索总数"
              value={stats.leadCount}
              valueStyle={{ color: '#1890ff' }}
              suffix="条"
            />
          </Card>
        </Col>
        <Col span={12}>
          <Card bordered={false} style={{ background: '#f6ffed' }}>
            <Statistic
              title="商机总数"
              value={stats.oppCount}
              valueStyle={{ color: '#52c41a' }}
              suffix="个"
            />
          </Card>
        </Col>
      </Row>

      {/* 第二排：商机阶段分布 */}
      <div style={{ marginTop: 32 }}>
        <h3>商机阶段分布情况</h3>
        <Table 
          columns={columns} 
          dataSource={stats.oppByStage} 
          rowKey="stage" 
          pagination={false}
          style={{ marginTop: 16 }}
        />
      </div>
    </div>
  );
};

export default Stats;