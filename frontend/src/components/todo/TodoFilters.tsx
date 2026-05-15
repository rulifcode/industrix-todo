import React from 'react';
import { Input, Select, Button, Row, Col, Space } from 'antd';
import { SearchOutlined, ClearOutlined } from '@ant-design/icons';
import type { Priority } from '../../types';
import { useApp } from '../../context/AppContext';

const { Search } = Input;

const PRIORITY_OPTIONS = [
  { label: 'All Priorities', value: '' },
  { label: '🔴 High',        value: 'high'   },
  { label: '🟡 Medium',      value: 'medium' },
  { label: '🟢 Low',         value: 'low'    },
];

const STATUS_OPTIONS = [
  { label: 'All Status',  value: ''      },
  { label: '✅ Completed', value: 'true'  },
  { label: '⏳ Pending',   value: 'false' },
];

const TodoFilters: React.FC = () => {
  const { categories, filter, fetchTodos } = useApp();

  const categoryOptions = [
    { label: 'All Categories', value: '' },
    ...categories.map(c => ({
      label: <><span style={{ color: c.color }}>●</span> {c.name}</>,
      value: String(c.id),
    })),
  ];

  const handleSearch = (value: string) => {
    fetchTodos({ search: value, page: 1 });
  };

  const handlePriority = (value: string) => {
    fetchTodos({ priority: value as Priority | '', page: 1 });
  };

  const handleStatus = (value: string) => {
    const completed = value === '' ? null : value === 'true';
    fetchTodos({ completed, page: 1 });
  };

  const handleCategory = (value: string) => {
    const category_id = value === '' ? null : Number(value);
    fetchTodos({ category_id, page: 1 });
  };

  const handleClear = () => {
    fetchTodos({ search: '', priority: '', completed: null, category_id: null, page: 1 });
  };

  return (
    <Row gutter={[12, 12]} align="middle">
      <Col xs={24} sm={24} md={8} lg={8}>
        <Search
          placeholder="Search todos..."
          defaultValue={filter.search}
          onSearch={handleSearch}
          allowClear
          prefix={<SearchOutlined />}
        />
      </Col>
      <Col xs={24} sm={8} md={4} lg={4}>
        <Select
          style={{ width: '100%' }}
          options={STATUS_OPTIONS}
          defaultValue=""
          onChange={handleStatus}
        />
      </Col>
      <Col xs={24} sm={8} md={4} lg={4}>
        <Select
          style={{ width: '100%' }}
          options={PRIORITY_OPTIONS}
          defaultValue=""
          onChange={handlePriority}
        />
      </Col>
      <Col xs={24} sm={8} md={5} lg={5}>
        <Select
          style={{ width: '100%' }}
          options={categoryOptions}
          defaultValue=""
          onChange={handleCategory}
        />
      </Col>
      <Col xs={24} sm={24} md={3} lg={3}>
        <Space>
          <Button icon={<ClearOutlined />} onClick={handleClear}>Clear</Button>
        </Space>
      </Col>
    </Row>
  );
};

export default TodoFilters;
