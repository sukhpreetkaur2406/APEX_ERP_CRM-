import React, { useState, useEffect } from 'react';
import { Table, Button, Input, Modal, Form, Select, DatePicker, InputNumber, Tag, Space, message, Popconfirm, Row, Col, Card, Statistic } from 'antd';
import {
  PlusOutlined,
  SearchOutlined,
  DeleteOutlined,
  AccountBookOutlined,
  DollarOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';
import { request } from '../../api/axiosClient';
import { useMoney } from '../../context/AppContext';

export default function ExpenseList() {
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form] = Form.useForm();
  const { moneyFormatter } = useMoney();

  const fetchExpenses = async () => {
    setLoading(true);
    try {
      const res = await request.list({
        entity: 'expense',
        options: { q: search, category: categoryFilter },
      });
      if (res.success) setExpenses(res.result || []);
    } catch (e) {
      message.error('Failed to load expenses');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExpenses();
  }, [search, categoryFilter]);

  const handleSaveExpense = async () => {
    try {
      const values = await form.validateFields();
      const res = await request.create({
        entity: 'expense',
        jsonData: {
          ...values,
          date: values.date.format('YYYY-MM-DD'),
        },
      });
      if (res.success) {
        message.success('Expense recorded!');
        setIsModalOpen(false);
        form.resetFields();
        fetchExpenses();
      }
    } catch (e) {
      message.error('Error saving expense');
    }
  };

  const handleDelete = async (id) => {
    try {
      const res = await request.delete({ entity: 'expense', id });
      if (res.success) {
        message.success('Expense deleted.');
        fetchExpenses();
      }
    } catch (e) {
      message.error('Could not delete expense');
    }
  };

  const totalExpenseAmount = expenses.reduce((sum, e) => sum + (Number(e.amount) || 0), 0);

  const columns = [
    {
      title: 'Expense Title / Description',
      dataIndex: 'title',
      key: 'title',
      render: (t, r) => (
        <div>
          <span style={{ fontWeight: 700, color: '#1e293b' }}>{t}</span>
          {r.notes && <div style={{ fontSize: '12px', color: '#64748b' }}>{r.notes}</div>}
        </div>
      ),
    },
    {
      title: 'Category',
      dataIndex: 'category',
      key: 'category',
      render: (cat) => <Tag color="purple">{cat || 'Operating'}</Tag>,
    },
    {
      title: 'Date',
      dataIndex: 'date',
      key: 'date',
    },
    {
      title: 'Payment Mode',
      dataIndex: 'paymentMode',
      key: 'paymentMode',
      render: (pm) => <Tag>{pm || 'Cash'}</Tag>,
    },
    {
      title: 'Reference / Invoice #',
      dataIndex: 'reference',
      key: 'reference',
      render: (ref) => ref || '—',
    },
    {
      title: 'Amount',
      dataIndex: 'amount',
      key: 'amount',
      align: 'right',
      render: (amt) => (
        <span style={{ fontWeight: 800, color: '#ef4444', fontSize: '15px' }}>
          -{moneyFormatter({ amount: amt })}
        </span>
      ),
    },
    {
      title: '',
      key: 'actions',
      width: 60,
      render: (_, record) => (
        <Popconfirm
          title="Delete expense?"
          onConfirm={() => handleDelete(record.id)}
          okText="Delete"
          cancelText="Cancel"
          okButtonProps={{ danger: true }}
        >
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
            Operating Expenses & Overhead
          </h2>
          <p style={{ color: '#64748b', fontSize: '13px', margin: '4px 0 0 0' }}>
            Record cloud infrastructure, software licenses, rent, and overheads.
          </p>
        </div>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => {
            form.resetFields();
            form.setFieldsValue({ date: dayjs(), paymentMode: 'Credit / Debit Card', category: 'Software & Infrastructure' });
            setIsModalOpen(true);
          }}
          style={{ backgroundColor: '#ef4444' }}
        >
          Record Expense
        </Button>
      </div>

      <Row gutter={16} style={{ marginBottom: 20 }}>
        <Col span={8}>
          <div className="whiteBox shadow pad20">
            <Statistic
              title="Total Expenses Logged"
              value={totalExpenseAmount}
              precision={2}
              valueStyle={{ color: '#ef4444', fontWeight: 800 }}
              prefix="$"
            />
          </div>
        </Col>
      </Row>

      <div className="whiteBox shadow pad20" style={{ marginBottom: 20 }}>
        <Input
          prefix={<SearchOutlined style={{ color: '#94a3b8' }} />}
          placeholder="Search by title, reference, or category..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          allowClear
          style={{ maxWidth: 450 }}
        />
      </div>

      <div className="whiteBox shadow">
        <Table
          columns={columns}
          dataSource={expenses}
          rowKey={(e) => e.id}
          loading={loading}
          pagination={{ pageSize: 8 }}
        />
      </div>

      <Modal
        title="Record New Business Expense"
        open={isModalOpen}
        onOk={handleSaveExpense}
        onCancel={() => setIsModalOpen(false)}
        okText="Save Expense"
        width={500}
      >
        <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
          <Form.Item name="title" label="Expense Title" rules={[{ required: true }]}>
            <Input placeholder="e.g. AWS Cloud Infrastructure Billing" />
          </Form.Item>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="category" label="Category" rules={[{ required: true }]}>
                <Select
                  options={[
                    { label: 'Software & Infrastructure', value: 'Software & Infrastructure' },
                    { label: 'Software & Tools', value: 'Software & Tools' },
                    { label: 'Office & Facilities', value: 'Office & Facilities' },
                    { label: 'Marketing & Ads', value: 'Marketing' },
                    { label: 'Consulting & Legal', value: 'Consulting & Legal' },
                    { label: 'Other', value: 'Other' },
                  ]}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="amount" label="Amount ($)" rules={[{ required: true }]}>
                <InputNumber min={0.01} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="date" label="Date" rules={[{ required: true }]}>
                <DatePicker style={{ width: '100%' }} format="YYYY-MM-DD" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="paymentMode" label="Payment Mode">
                <Select
                  options={[
                    { label: 'Credit / Debit Card', value: 'Credit / Debit Card' },
                    { label: 'Bank Transfer (ACH / Wire)', value: 'Bank Transfer (ACH / Wire)' },
                    { label: 'PayPal', value: 'PayPal' },
                    { label: 'Cash / Check', value: 'Cash / Check' },
                  ]}
                />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item name="reference" label="Vendor Invoice / Receipt Ref">
            <Input placeholder="e.g. AWS-INV-77341" />
          </Form.Item>

          <Form.Item name="notes" label="Notes / Purpose">
            <Input.TextArea rows={2} placeholder="Optional memo..." />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}

