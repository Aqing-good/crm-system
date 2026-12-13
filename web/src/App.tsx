import UserManage from './UserManage';
import Stats from './Stats';
import OppList from './OppList';
import { useState } from 'react';
import { BrowserRouter, Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import Login from './LoginPage';
import LeadList from './LeadList'; // 确保你的文件名是大写的 L
import { Layout, Menu, Button } from 'antd';
import { UserOutlined, LaptopOutlined, NotificationOutlined } from '@ant-design/icons';

const { Header, Content, Sider } = Layout;

const items = [
  { key: '/leads', icon: <UserOutlined />, label: '线索管理' },
  { key: '/opportunities', icon: <LaptopOutlined />, label: '商机管理' },
  { key: '/statistics', icon: <NotificationOutlined />, label: '数据统计' },
  { key: '/users', icon: <UserOutlined />, label: '员工管理' }, // 加这行
];

// 这个组件包含了左侧菜单和右侧内容区
function MainLayout({ onLogout }: { onLogout: () => void }) {
  const navigate = useNavigate();
  const location = useLocation();
    // 如果直接在根路径 /，自动跳转到 /leads
  if (location.pathname === '/') {
    navigate('/leads');
  }
  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: '#001529' }}>
        <div style={{ color: 'white', fontSize: '20px', fontWeight: 'bold' }}>
          商机管理系统
        </div>
        <Button type="primary" danger onClick={onLogout}>退出登录</Button>
      </Header>
      <Layout>
        <Sider width={200}>
          <Menu
            mode="inline"
            selectedKeys={[location.pathname]}
            onClick={({ key }) => navigate(key)}
            style={{ height: '100%', borderRight: 0 }}
            items={items}
          />
        </Sider>
        <Layout style={{ padding: '24px' }}>
          <Content
            style={{
              padding: 24,
              margin: 0,
              minHeight: 280,
              background: '#fff',
              borderRadius: '8px',
            }}
          >
            {/* 这里根据路径切换显示的内容 */}
            <Routes>
              <Route path="/leads" element={<LeadList />} />
              <Route path="/opportunities" element={<OppList />} /> 
              <Route path="/statistics" element={<Stats />} />
              <Route path="/users" element={<UserManage />} /> 
              <Route path="*" element={<div>请点击左侧菜单</div>} />
            </Routes>
          </Content>
        </Layout>
      </Layout>
    </Layout>
  );
}

// 顶层 App 组件
function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(!!localStorage.getItem('token'));

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setIsLoggedIn(false);
  };

  if (!isLoggedIn) {
    return <Login onLoginSuccess={() => setIsLoggedIn(true)} />;
  }

  return (
    <BrowserRouter>
      <MainLayout onLogout={handleLogout} />
    </BrowserRouter>
  );
}

export default App;