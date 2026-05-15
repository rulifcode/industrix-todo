import React, { useState } from 'react';
import {
  Table, Tag, Button, Space, Popconfirm, Checkbox,
  Typography, Tooltip, Badge, Empty,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { EditOutlined, DeleteOutlined, CalendarOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import type { Todo } from '../../types';
import { useApp } from '../../context/AppContext';
import TodoForm from './TodoForm';

const { Text } = Typography;

const PRIORITY_COLOR: Record<string, string> = {
  high:   'red',
  medium: 'orange',
  low:    'green',
};

const TodoList: React.FC = () => {
  const { todos, pagination, loading, filter, fetchTodos, toggleTodo, deleteTodo } = useApp();
  const [editingTodo, setEditingTodo] = useState<Todo | null>(null);
  const [formOpen, setFormOpen] = useState(false);

  const handleToggle = async (id: number) => {
    await toggleTodo(id);
  };

  const handleDelete = async (id: number) => {
    await deleteTodo(id);
    await fetchTodos(filter);
  };

  const handleEdit = (todo: Todo) => {
    setEditingTodo(todo);
    setFormOpen(true);
  };

  const handleFormClose = () => {
    setFormOpen(false);
    setEditingTodo(null);
  };

  const handlePageChange = (page: number, pageSize?: number) => {
    fetchTodos({ page, limit: pageSize ?? filter.limit });
  };

  const columns: ColumnsType<Todo> = [
    {
      title: '',
      key: 'completed',
      width: 48,
      render: (_, record) => (
        <Checkbox
          checked={record.completed}
          onChange={() => handleToggle(record.id)}
        />
      ),
    },
    {
      title: 'Title',
      key: 'title',
      ellipsis: true,
      render: (_, record) => (
        <Space direction="vertical" size={0}>
          <Text
            delete={record.completed}
            strong={!record.completed}
            style={{ color: record.completed ? '#999' : undefined }}
          >
            {record.title}
          </Text>
          {record.description && (
            <Text type="secondary" style={{ fontSize: 12 }} ellipsis>
              {record.description}
            </Text>
          )}
        </Space>
      ),
    },
    {
      title: 'Priority',
      key: 'priority',
      width: 100,
      responsive: ['sm'],
      render: (_, record) => (
        <Tag color={PRIORITY_COLOR[record.priority]}>
          {record.priority.toUpperCase()}
        </Tag>
      ),
    },
    {
      title: 'Category',
      key: 'category',
      width: 120,
      responsive: ['md'],
      render: (_, record) =>
        record.category ? (
          <Badge color={record.category.color} text={record.category.name} />
        ) : (
          <Text type="secondary">—</Text>
        ),
    },
    {
      title: 'Due Date',
      key: 'due_date',
      width: 130,
      responsive: ['lg'],
      render: (_, record) =>
        record.due_date ? (
          <Tooltip title={dayjs(record.due_date).format('YYYY-MM-DD HH:mm')}>
            <Space size={4}>
              <CalendarOutlined style={{ color: '#999' }} />
              <Text type="secondary" style={{ fontSize: 12 }}>
                {dayjs(record.due_date).format('MMM D, YYYY')}
              </Text>
            </Space>
          </Tooltip>
        ) : (
          <Text type="secondary">—</Text>
        ),
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 100,
      render: (_, record) => (
        <Space>
          <Tooltip title="Edit">
            <Button
              type="text"
              size="small"
              icon={<EditOutlined />}
              onClick={() => handleEdit(record)}
            />
          </Tooltip>
          <Popconfirm
            title="Delete this todo?"
            description="This action cannot be undone."
            onConfirm={() => handleDelete(record.id)}
            okText="Delete"
            okType="danger"
          >
            <Tooltip title="Delete">
              <Button type="text" size="small" danger icon={<DeleteOutlined />} />
            </Tooltip>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <>
      <Table
        rowKey="id"
        dataSource={todos}
        columns={columns}
        loading={loading}
        locale={{ emptyText: <Empty description="No todos found" /> }}
        rowClassName={(record) => record.completed ? 'todo-completed-row' : ''}
        pagination={{
          current:  pagination.current_page,
          pageSize: pagination.per_page,
          total:    pagination.total,
          onChange: handlePageChange,
          showSizeChanger: true,
          pageSizeOptions: ['10', '20', '50'],
          showTotal: (total) => `Total ${total} todos`,
          responsive: true,
        }}
      />

      <TodoForm
        open={formOpen}
        editingTodo={editingTodo}
        onClose={handleFormClose}
      />
    </>
  );
};

export default TodoList;
