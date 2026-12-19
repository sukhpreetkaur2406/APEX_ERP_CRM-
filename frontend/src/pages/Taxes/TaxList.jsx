import React, { useState, useEffect } from 'react';
import { Table, Button, Input, Modal, Form, InputNumber, Switch, Tag, Space, message, Popconfirm } from 'antd';
import { PlusOutlined, DeleteOutlined, ShopOutlined } from '@ant-design/icons';
import { request } from '../../api/axiosClient';

export default function TaxList() {
  const [taxes, setTaxes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form] = Form.useForm();

  const fetchTaxes = async () => {
    setLoading(true);
    try {
      const res = await request.list({ entity: 'tax' });
      if (res.success) setTaxes(res.result || []);
    } catch (e) {
      message.error('Failed to load taxes');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTaxes();
  }, []);

  const handleSaveTax = async () => {
    try {
      const values = await form.validateFields();
      const res = await request.create({ entity: 'tax', jsonData: values });
      if (res.success) {
        message.success('Tax rate added!');
        setIsModalOpen(false);
        form.resetFields();
        fetchTaxes();
      }
    } catch (e) {
      message.error(e.message || 'Error saving tax');
    }
  };

  const handleDelete = async (id) => {
    try {
      const res = await request.delete({ entity: 'tax', id });
      if (res.success) {
        message.success('Tax deleted.');
        fetchTaxes();
      }
    } catch (e) {
      message.error('Could not delete tax');
    }
  };

  const columns = [
    {
      title: 'Tax Name',
      dataIndex: 'taxName',
      key: 'taxName',
      render: (name) => <span style={{ fontWeight: 600, color: '#1e293b' }}>{name}</span>,
    },
    {
      title: 'Rate (%)',
      dataIndex: 'taxValue',
      key: 'taxValue',
      align: 'right',
      render: (val) => <span style={{ fontWeight: 700, fontSize: '15px', color: '#4f46e5' }}>{val}%</span>,
    },
    {
      title: 'Default Tax',
      dataIndex: 'isDefault',
      key: 'isDefault',
      render: (isDef) => isDef ? <Tag color="green">Default</Tag> : <Tag>Optional</Tag>,
    },
    {
      title: '',
      key: 'actions',
      width: 60,
      render: (_, record) => (
        <Popconfirm title="Delete tax?" onConfirm={() => handleDelete(record.id)}>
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
            Taxes & Surcharges
          </h2>
          <p style={{ color: '#64748b', fontSize: '13px', margin: '4px 0 0 0' }}>
            Configure regional VAT, GST, and standard sales tax rates.
          </p>
        </div>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => {
            form.resetFields();
            form.setFieldsValue({ taxValue: 10, isDefault: false });
            setIsModalOpen(true);
          }}
          style={{ backgroundColor: '#4f46e5' }}
        >
          Add Tax Rate
        </Button>
      </div>

      <div className="whiteBox shadow">
        <Table
          columns={columns}
          dataSource={taxes}
          rowKey={(t) => t.id}
          loading={loading}
          pagination={false}
        />
      </div>

      <Modal
        title="Add Tax Rate"
        open={isModalOpen}
        onOk={handleSaveTax}
        onCancel={() => setIsModalOpen(false)}
        okText="Add Tax"
        width={450}
      >
        <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
          <Form.Item name="taxName" label="Tax Name" rules={[{ required: true }]}>
            <Input placeholder="e.g. GST (18%) or VAT (20%)" />
          </Form.Item>
          <Form.Item name="taxValue" label="Tax Value (%)" rules={[{ required: true }]}>
            <InputNumber min={0} max={100} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="isDefault" label="Set as Default Tax" valuePropName="checked">
            <Switch />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}

