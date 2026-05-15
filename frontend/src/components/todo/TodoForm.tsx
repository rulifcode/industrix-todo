import React, { useEffect } from 'react';
import { Modal, Form, Input, Select, DatePicker, Switch, Row, Col } from 'antd';
import dayjs from 'dayjs';
import type { Todo, Priority } from '../../types';
import { useApp } from '../../context/AppContext';

interface TodoFormProps {
  open: boolean;
  editingTodo: Todo | null;
  onClose: () => void;
}

const PRIORITY_OPTIONS: { label: string; value: Priority }[] = [
  { label: '🔴 High',   value: 'high'   },
  { label: '🟡 Medium', value: 'medium' },
  { label: '🟢 Low',    value: 'low'    },
];

const TodoForm: React.FC<TodoFormProps> = ({ open, editingTodo, onClose }) => {
  const { categories, createTodo, updateTodo, fetchTodos, filter } = useApp();
  const [form] = Form.useForm();

  useEffect(() => {
    if (open) {
      if (editingTodo) {
        form.setFieldsValue({
          title:       editingTodo.title,
          description: editingTodo.description,
          priority:    editingTodo.priority,
          category_id: editingTodo.category_id,
          due_date:    editingTodo.due_date ? dayjs(editingTodo.due_date) : null,
          completed:   editingTodo.completed,
        });
      } else {
        form.resetFields();
        form.setFieldValue('priority', 'medium');
      }
    }
  }, [open, editingTodo, form]);

  const handleSubmit = async () => {
    const values = await form.validateFields();
    const payload = {
      title:       values.title,
      description: values.description || '',
      priority:    values.priority as Priority,
      category_id: values.category_id ?? null,
      due_date:    values.due_date ? values.due_date.toISOString() : null,
      ...(editingTodo ? { completed: values.completed } : {}),
    };

    if (editingTodo) {
      await updateTodo(editingTodo.id, payload);
    } else {
      await createTodo(payload);
    }
    await fetchTodos(filter);
    onClose();
  };

  return (
    <Modal
      title={editingTodo ? 'Edit Todo' : 'Create New Todo'}
      open={open}
      onOk={handleSubmit}
      onCancel={onClose}
      okText={editingTodo ? 'Save Changes' : 'Create'}
      width={600}
      destroyOnClose
    >
      <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
        <Form.Item name="title" label="Title" rules={[{ required: true, message: 'Title is required' }, { max: 255 }]}>
          <Input placeholder="What needs to be done?" />
        </Form.Item>

        <Form.Item name="description" label="Description" rules={[{ max: 1000 }]}>
          <Input.TextArea rows={3} placeholder="Add details (optional)" />
        </Form.Item>

        <Row gutter={16}>
          <Col xs={24} sm={12}>
            <Form.Item name="priority" label="Priority" rules={[{ required: true }]}>
              <Select options={PRIORITY_OPTIONS} />
            </Form.Item>
          </Col>
          <Col xs={24} sm={12}>
            <Form.Item name="category_id" label="Category">
              <Select
                allowClear
                placeholder="Select category"
                options={categories.map(c => ({
                  label: <><span style={{ color: c.color }}>●</span> {c.name}</>,
                  value: c.id,
                }))}
              />
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col xs={24} sm={12}>
            <Form.Item name="due_date" label="Due Date">
              <DatePicker style={{ width: '100%' }} showTime format="YYYY-MM-DD HH:mm" />
            </Form.Item>
          </Col>
          {editingTodo && (
            <Col xs={24} sm={12}>
              <Form.Item name="completed" label="Completed" valuePropName="checked">
                <Switch />
              </Form.Item>
            </Col>
          )}
        </Row>
      </Form>
    </Modal>
  );
};

export default TodoForm;
