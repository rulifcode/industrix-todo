import React, { useEffect, useState } from 'react';
import {
  Layout, Typography, Button, Space, Card,
  Statistic, Row, Col, Divider, theme,
} from 'antd';
import {
  PlusOutlined, AppstoreOutlined,
  CheckCircleOutlined, ClockCircleOutlined, UnorderedListOutlined,
} from '@ant-design/icons';
import { useApp } from '../../context/AppContext';
import TodoList from '../todo/TodoList';
import TodoFilters from '../todo/TodoFilters';
import TodoForm from '../todo/TodoForm';
import CategoryManager from '../category/CategoryManager';

const { Header, Content, Footer } = Layout;
const { Title, Text } = Typography;

const AppLayout: React.FC = () => {
  const { todos, pagination, fetchTodos, fetchCategories } = useApp();
  const [createOpen, setCreateOpen] = useState(false);
  const [categoryOpen, setCategoryOpen] = useState(false);
  const { token } = theme.useToken();

  useEffect(() => {
    fetchTodos();
    fetchCategories();
  }, []);

  const completedCount = todos.filter(t => t.completed).length;
  const pendingCount = todos.length - completedCount;

  return (
    <Layout style={{ minHeight: '100vh', background: token.colorBgLayout }}>
      <Header style={{
        background: token.colorPrimary,
        padding: '0 24px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        position: 'sticky',
        top: 0,
        zIndex: 100,
      }}>
        <Space>
          <CheckCircleOutlined style={{ color: '#fff', fontSize: 20 }} />
          <Title level={4} style={{ color: '#fff', margin: 0 }}>
            Industrix Todo
          </Title>
        </Space>

        <Space>
          <Button
            icon={<AppstoreOutlined />}
            onClick={() => setCategoryOpen(true)}
            style={{ borderColor: 'rgba(255,255,255,0.5)', color: '#fff' }}
            ghost
          >
            <span className="hide-mobile">Categories</span>
          </Button>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => setCreateOpen(true)}
            style={{ background: '#fff', color: token.colorPrimary, border: 'none' }}
          >
            <span className="hide-mobile">New Todo</span>
          </Button>
        </Space>
      </Header>

      <Content style={{ padding: '24px 16px', maxWidth: 1200, margin: '0 auto', width: '100%' }}>
        {/* Stats */}
        <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
          <Col xs={8} sm={8} md={8}>
            <Card size="small" style={{ textAlign: 'center' }}>
              <Statistic
                title="Total"
                value={pagination.total}
                prefix={<UnorderedListOutlined />}
                valueStyle={{ color: token.colorPrimary, fontSize: 24 }}
              />
            </Card>
          </Col>
          <Col xs={8} sm={8} md={8}>
            <Card size="small" style={{ textAlign: 'center' }}>
              <Statistic
                title="Completed"
                value={completedCount}
                prefix={<CheckCircleOutlined />}
                valueStyle={{ color: '#52c41a', fontSize: 24 }}
              />
            </Card>
          </Col>
          <Col xs={8} sm={8} md={8}>
            <Card size="small" style={{ textAlign: 'center' }}>
              <Statistic
                title="Pending"
                value={pendingCount}
                prefix={<ClockCircleOutlined />}
                valueStyle={{ color: '#faad14', fontSize: 24 }}
              />
            </Card>
          </Col>
        </Row>

        {/* Main card */}
        <Card
          title={<Text strong>My Todos</Text>}
          extra={
            <Button type="primary" icon={<PlusOutlined />} onClick={() => setCreateOpen(true)} size="small">
              Add Todo
            </Button>
          }
        >
          <TodoFilters />
          <Divider style={{ margin: '16px 0' }} />
          <TodoList />
        </Card>
      </Content>

      <Footer style={{ textAlign: 'center', color: token.colorTextSecondary }}>
        Industrix Todo App — Built with Go + React + Ant Design
      </Footer>

      {/* Modals */}
      <TodoForm open={createOpen} editingTodo={null} onClose={() => setCreateOpen(false)} />
      <CategoryManager open={categoryOpen} onClose={() => setCategoryOpen(false)} />
    </Layout>
  );
};

export default AppLayout;
