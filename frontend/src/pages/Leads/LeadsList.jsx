import React, { useState, useEffect } from 'react';
import {
  Table,
  Button,
  Input,
  Modal,
  Form,
  Select,
  InputNumber,
  DatePicker,
  Tag,
  Space,
  Row,
  Col,
  Statistic,
  Popconfirm,
  message,
} from 'antd';
import {
  PlusOutlined,
  SearchOutlined,
  EditOutlined,
  DeleteOutlined,
  UserAddOutlined,
  MailOutlined,
  PhoneOutlined,
} from '@ant-design/icons';
import { useLocation, useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import { request } from '../../api/axiosClient';
import { useMoney } from '../../context/AppContext';

const STAGE_COLORS = {
  new: 'blue',
  contacted: 'cyan',
  qualified: 'geekblue',
  proposal: 'purple',
  negotiation: 'orange',
  converted: 'success',
  lost: 'error',
};

const SOURCE_OPTIONS = ['Website', 'Referral', 'LinkedIn', 'Trade Show', 'Cold Outreach', 'Partner'];
const STAGE_OPTIONS = [
  { label: 'New', value: 'new' },
  { label: 'Contacted', value: 'contacted' },
  { label: 'Qualified', value: 'qualified' },
  { label: 'Proposal', value: 'proposal' },
  { label: 'Negotiation', value: 'negotiation' },
  { label: 'Converted', value: 'converted' },
  { label: 'Lost', value: 'lost' },
];

export default function LeadsList() {
  const location = useLocation();
  const navigate = useNavigate();
  const { moneyFormatter } = useMoney();
  const [leads, setLeads] = useState([]);
  const [allLeads, setAllLeads] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [stageFilter, setStageFilter] = useState('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingLead, setEditingLead] = useState(null);
  const [form] = Form.useForm();

  const fetchLeads = async () => {
    setLoading(true);
    try {
      const [filteredRes, allRes] = await Promise.all([
        request.list({ entity: 'lead', options: { q: search, stage: stageFilter } }),
        request.listAll({ entity: 'lead' }),
      ]);
      if (filteredRes.success) setLeads(filteredRes.result || []);
      if (allRes.success) setAllLeads(allRes.result || []);
    } catch (e) {
      message.error(e.message || 'Failed to load leads');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeads();
  }, [search, stageFilter]);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (params.get('action') === 'create') {
      openCreateModal();
    }
  }, [location]);

  const openCreateModal = () => {
    setEditingLead(null);
    form.resetFields();
    form.setFieldsValue({
      stage: 'new',
      source: 'Website',
      owner: 'Priya Sharma',
      value: 10000,
      nextFollowUp: dayjs().add(3, 'day'),
    });
    setIsModalOpen(true);
  };

  const openEditModal = (record) => {
    setEditingLead(record);
    form.setFieldsValue({
      ...record,
      nextFollowUp: record.nextFollowUp ? dayjs(record.nextFollowUp) : null,
    });
    setIsModalOpen(true);
  };

  const handleSave = async () => {
    try {
      const values = await form.validateFields();
      const payload = {
        ...values,
        nextFollowUp: values.nextFollowUp ? values.nextFollowUp.format('YYYY-MM-DD') : '',
      };
      if (editingLead) {
        const res = await request.update({ entity: 'lead', id: editingLead.id, jsonData: payload });
        if (res.success) message.success('Lead updated!');
      } else {
        const res = await request.create({ entity: 'lead', jsonData: payload });
        if (res.success) message.success('Lead added to pipeline!');
      }
      setIsModalOpen(false);
      fetchLeads();
    } catch (e) {
      if (e?.message) message.error(e.message);
    }
  };

  const handleDelete = async (id) => {
    try {
      await request.delete({ entity: 'lead', id });
      message.success('Lead deleted.');
      fetchLeads();
    } catch (e) {
      message.error(e.message || 'Could not delete lead');
    }
  };

  const handleConvert = async (record) => {
    try {
      const res = await request.convertLead({ id: record.id });
      if (res.success) {
        message.success(res.message);
        fetchLeads();
      }
    } catch (e) {
      message.error(e.message || 'Conversion failed');
    }
  };

  const openLeads = allLeads.filter((l) => !['converted', 'lost'].includes(l.stage));
  const pipelineValue = openLeads.reduce((s, l) => s + (Number(l.value) || 0), 0);
  const convertedCount = allLeads.filter((l) => l.stage === 'converted').length;
  const conversionRate = allLeads.length > 0 ? Math.round((convertedCount / allLeads.length) * 100) : 0;

  const columns = [
    {
      title: 'Lead / Company',
      dataIndex: 'name',
      key: 'name',
      render: (name, rec) => (
        <div>
          <div style={{ fontWeight: 700, color: '#1e293b' }}>{name}</div>
          <div style={{ fontSize: 12, color: '#64748b' }}>{rec.company}</div>
        </div>
      ),
    },
    {
      title: 'Contact',
      key: 'contact',
      render: (_, rec) => (
        <div style={{ fontSize: 12, color: '#475569' }}>
          <div><MailOutlined style={{ marginRight: 6, color: '#94a3b8' }} />{rec.email || '—'}</div>
          <div><PhoneOutlined style={{ marginRight: 6, color: '#94a3b8' }} />{rec.phone || '—'}</div>
        </div>
      ),
    },
    {
      title: 'Source',
      dataIndex: 'source',
      key: 'source',
      render: (src) => <Tag>{src}</Tag>,
    },
    {
      title: 'Deal Value',
      dataIndex: 'value',
      key: 'value',
      align: 'right',
      render: (v) => <span style={{ fontWeight: 700, color: '#0f172a' }}>{moneyFormatter({ amount: v })}</span>,
    },
    {
      title: 'Stage',
      dataIndex: 'stage',
      key: 'stage',
      align: 'center',
      render: (st) => (
        <Tag color={STAGE_COLORS[st] || 'default'} style={{ textTransform: 'capitalize', borderRadius: 4, fontWeight: 600 }}>
          {st}
        </Tag>
      ),
    },
    {
      title: 'Owner',
      dataIndex: 'owner',
      key: 'owner',
    },
    {
      title: 'Follow-Up',
      dataIndex: 'nextFollowUp',
      key: 'nextFollowUp',
      render: (d) => d || '—',
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 200,
      render: (_, rec) => (
        <Space>
          {rec.stage !== 'converted' && (
            <Button
              size="small"
              icon={<UserAddOutlined />}
              style={{ color: '#059669', borderColor: '#059669' }}
              onClick={() => handleConvert(rec)}
            >
              Convert
            </Button>
          )}
          <Button size="small" icon={<EditOutlined />} onClick={() => openEditModal(rec)} />
          <Popconfirm
            title="Delete this lead?"
            onConfirm={() => handleDelete(rec.id)}
            okText="Delete"
            okButtonProps={{ danger: true }}
          >
            <Button size="small" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 20 }}>
        <div>
          <h2 style={{ fontSize: 22, fontWeight: 800, color: '#0f172a', margin: 0 }}>
            CRM Leads Pipeline
          </h2>
          <p style={{ color: '#64748b', fontSize: 13, margin: '4px 0 0' }}>
            Track prospects, manage follow-ups, and convert qualified leads into customers in 1 click.
          </p>
        </div>
        <Space>
          <Button onClick={() => navigate('/customer')}>View Customers</Button>
          <Button type="primary" icon={<PlusOutlined />} onClick={openCreateModal} style={{ backgroundColor: '#4f46e5' }}>
            Add Lead
          </Button>
        </Space>
      </div>

      <Row gutter={[16, 16]} style={{ marginBottom: 20 }}>
        <Col xs={24} sm={8}>
          <div className="whiteBox shadow pad20">
            <Statistic title="Open Pipeline Leads" value={openLeads.length} valueStyle={{ color: '#4f46e5', fontWeight: 800 }} />
          </div>
        </Col>
        <Col xs={24} sm={8}>
          <div className="whiteBox shadow pad20">
            <Statistic
              title="Projected Pipeline Value"
              value={moneyFormatter({ amount: pipelineValue })}
              valueStyle={{ color: '#0284c7', fontWeight: 800 }}
            />
          </div>
        </Col>
        <Col xs={24} sm={8}>
          <div className="whiteBox shadow pad20">
            <Statistic
              title="Conversion Rate"
              value={conversionRate}
              suffix="%"
              valueStyle={{ color: '#10b981', fontWeight: 800 }}
            />
          </div>
        </Col>
      </Row>

      <div className="whiteBox shadow pad20" style={{ marginBottom: 20 }}>
        <Row gutter={[16, 16]}>
          <Col xs={24} sm={16} md={18}>
            <Input
              prefix={<SearchOutlined style={{ color: '#94a3b8' }} />}
              placeholder="Search leads by name, company, email, source, or owner..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              allowClear
            />
          </Col>
          <Col xs={24} sm={8} md={6}>
            <Select
              style={{ width: '100%' }}
              value={stageFilter}
              onChange={setStageFilter}
              options={[{ label: 'All Stages', value: 'all' }, ...STAGE_OPTIONS]}
            />
          </Col>
        </Row>
      </div>

      <div className="whiteBox shadow">
        <Table
          columns={columns}
          dataSource={leads}
          rowKey={(r) => r.id}
          loading={loading}
          pagination={{ pageSize: 8 }}
          scroll={{ x: true }}
        />
      </div>

      <Modal
        title={editingLead ? 'Edit Lead' : 'Add New Lead'}
        open={isModalOpen}
        onOk={handleSave}
        onCancel={() => setIsModalOpen(false)}
        okText={editingLead ? 'Save Changes' : 'Create Lead'}
        width={600}
      >
        <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="name" label="Contact Name" rules={[{ required: true }]}>
                <Input placeholder="e.g. Elena Rostova" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="company" label="Company" rules={[{ required: true }]}>
                <Input placeholder="e.g. Helios Robotics" />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="email" label="Email">
                <Input placeholder="contact@company.com" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="phone" label="Phone">
                <Input placeholder="+1 555-0199" />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item name="source" label="Lead Source">
                <Select options={SOURCE_OPTIONS.map((s) => ({ label: s, value: s }))} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="stage" label="Pipeline Stage">
                <Select options={STAGE_OPTIONS} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="value" label="Estimated Value">
                <InputNumber min={0} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="owner" label="Assigned Owner">
                <Input placeholder="Priya Sharma" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="nextFollowUp" label="Next Follow-Up Date">
                <DatePicker style={{ width: '100%' }} format="YYYY-MM-DD" />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="notes" label="Notes">
            <Input.TextArea rows={2} placeholder="Qualification notes or context..." />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}

