import React, { useState, useEffect } from 'react';
import { Table, Button, Input, Modal, Form, Switch, Tag, Space, message, Popconfirm } from 'antd';
import { PlusOutlined, DeleteOutlined, WalletOutlined } from '@ant-design/icons';
import { request } from '../../api/axiosClient';

export default function PaymentModeList() {
  const [modes, setModes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form] = Form.useForm();

  const fetchModes = async () => {
    setLoading(true);
    try {
      const res = await request.list({ entity: 'payment-mode' });
      if (res.success) setModes(res.result || []);
    } catch (e) {
      message.error('Failed to load payment modes');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchModes();
  }, []);

  const handleSaveMode = async () => {
    try {
      const values = await form.validateFields();
      const res = await request.create({ entity: 'payment-mode', jsonData: values });
      if (res.success) {
        message.success('Payment mode added!');
        setIsModalOpen(false);
        form.resetFields();
        fetchModes();
      }
    } catch (e) {
      message.error(e.message || 'Error saving payment mode');
    }
  };

  const handleDelete = async (id) => {
    try {
      const res = await request.delete({ entity: 'payment-mode', id });
      if (res.success) {
        message.success('Payment mode deleted.');
        fetchModes();
      }
    } catch (e) {
      message.error('Could not delete payment mode');
    }
  };

  const columns = [
    {
      title: 'Payment Mode Name',
      dataIndex: 'name',
      key: 'name',
      render: (name) => <span style={{ fontWeight: 700, color: '#1e293b' }}>{name}</span>,
    },
    {
      title: 'Description',
      dataIndex: 'description',
      key: 'description',
      render: (d) => <span style={{ color: '#64748b' }}>{d || '—'}</span>,
    },
    {
      title: 'Status',
      dataIndex: 'isDefault',
      key: 'isDefault',
      render: (isDef) => isDef ? <Tag color="green">Default Mode</Tag> : <Tag>Active</Tag>,
    },
    {
      title: '',
      key: 'actions',
      width: 60,
      render: (_, record) => (
        <Popconfirm title="Delete payment mode?" onConfirm={() => handleDelete(record.id)}>
          <Button size="small" danger icon={<DeleteOutlined />} />
        </Popconfirm>
      ),
    },
  ];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div>
          <h2 style={{ fontSize: '22px', fontWeight: 800, color: '#0f172a', margin: 0 }}>
            Payment Modes
          </h2>
          <p style={{ color: '#64748b', fontSize: '13px', margin: '4px 0 0 0' }}>
            Configure banking, card processors, UPI, cash, and wire transfer channels.
          </p>
        </div>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => {
            form.resetFields();
            setIsModalOpen(true);
          }}
          style={{ backgroundColor: '#4f46e5' }}
        >
          Add Payment Mode
        </Button>
      </div>

      <div className="whiteBox shadow">
        <Table
          columns={columns}
          dataSource={modes}
          rowKey={(m) => m.id}
          loading={loading}
          pagination={false}
        />
      </div>

      <Modal
        title="Add Payment Mode"
        open={isModalOpen}
        onOk={handleSaveMode}
        onCancel={() => setIsModalOpen(false)}
        okText="Add Mode"
        width={450}
      >
        <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
          <Form.Item name="name" label="Mode Name" rules={[{ required: true }]}>
            <Input placeholder="e.g. Stripe Checkout or Cash" />
          </Form.Item>
          <Form.Item name="description" label="Instructions / Description">
            <Input.TextArea rows={2} placeholder="e.g. Cleared electronic wire transfer" />
          </Form.Item>
          <Form.Item name="isDefault" label="Set as Default" valuePropName="checked">
            <Switch />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}

