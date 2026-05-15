import React, { useState } from 'react';
import {
  Modal, Table, Button, Space, Form, Input,
  Popconfirm, ColorPicker, Typography, Badge,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import type { Category } from '../../types';
import { useApp } from '../../context/AppContext';

const { Text } = Typography;

interface CategoryManagerProps {
  open: boolean;
  onClose: () => void;
}

const CategoryManager: React.FC<CategoryManagerProps> = ({ open, onClose }) => {
  const { categories, createCategory, updateCategory, deleteCategory } = useApp();
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [form] = Form.useForm();

  const handleEdit = (cat: Category) => {
    setEditingCategory(cat);
    form.setFieldsValue({ name: cat.name, color: cat.color });
    setFormOpen(true);
  };

  const handleNew = () => {
    setEditingCategory(null);
    form.resetFields();
    form.setFieldValue('color', '#3B82F6');
    setFormOpen(true);
  };

  const handleSubmit = async () => {
    const values = await form.validateFields();
    const color = typeof values.color === 'string'
      ? values.color
      : values.color?.toHexString?.() ?? '#3B82F6';

    if (editingCategory) {
      await updateCategory(editingCategory.id, { name: values.name, color });
    } else {
      await createCategory({ name: values.name, color });
    }
    setFormOpen(false);
    setEditingCategory(null);
    form.resetFields();
  };

  const handleDelete = async (id: number) => {
    await deleteCategory(id);
  };

  const columns: ColumnsType<Category> = [
    {
      title: 'Category',
      key: 'name',
      render: (_, record) => (
        <Badge color={record.color} text={<Text strong>{record.name}</Text>} />
      ),
    },
    {
      title: 'Color',
      key: 'color',
      width: 80,
      render: (_, record) => (
        <div style={{
          width: 24, height: 24, borderRadius: 4,
          backgroundColor: record.color, border: '1px solid #d9d9d9',
        }} />
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 100,
      render: (_, record) => (
        <Space>
          <Button type="text" size="small" icon={<EditOutlined />} onClick={() => handleEdit(record)} />
          <Popconfirm
            title="Delete this category?"
            description="Todos in this category will become uncategorized."
            onConfirm={() => handleDelete(record.id)}
            okText="Delete"
            okType="danger"
          >
            <Button type="text" size="small" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <>
      <Modal
        title="Manage Categories"
        open={open}
        onCancel={onClose}
        footer={null}
        width={500}
      >
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={handleNew}
          style={{ marginBottom: 16 }}
        >
          New Category
        </Button>

        <Table
          rowKey="id"
          dataSource={categories}
          columns={columns}
          pagination={false}
          size="small"
        />
      </Modal>

      {/* Create/Edit Category Form */}
      <Modal
        title={editingCategory ? 'Edit Category' : 'New Category'}
        open={formOpen}
        onOk={handleSubmit}
        onCancel={() => { setFormOpen(false); setEditingCategory(null); form.resetFields(); }}
        okText={editingCategory ? 'Save' : 'Create'}
        destroyOnClose
      >
        <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
          <Form.Item
            name="name"
            label="Name"
            rules={[{ required: true, message: 'Name is required' }, { max: 100 }]}
          >
            <Input placeholder="e.g. Work, Personal, Shopping..." />
          </Form.Item>
          <Form.Item name="color" label="Color" rules={[{ required: true }]}>
            <ColorPicker format="hex" />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
};

export default CategoryManager;
