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
  Avatar,
  Progress,
  Drawer,
  Descriptions,
  Popconfirm,
  message,
} from 'antd';
import {
  PlusOutlined,
  SearchOutlined,
  EditOutlined,
  DeleteOutlined,
  EyeOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';
import { request } from '../../api/axiosClient';
import { useMoney } from '../../context/AppContext';

const DEPARTMENTS = ['Engineering', 'Sales', 'Finance', 'Operations', 'HR', 'Design', 'Support'];
const STATUS_COLORS = { active: 'success', on_leave: 'warning', inactive: 'default' };

export default function EmployeeList() {
  const { moneyFormatter } = useMoney();
  const [employees, setEmployees] = useState([]);
  const [allEmployees, setAllEmployees] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEmp, setEditingEmp] = useState(null);
  const [viewingEmp, setViewingEmp] = useState(null);
  const [form] = Form.useForm();

  const fetchEmployees = async () => {
    setLoading(true);
    try {
      const [res, allRes] = await Promise.all([
        request.list({ entity: 'employee', options: { q: search, department: deptFilter, status: statusFilter } }),
        request.listAll({ entity: 'employee' }),
      ]);
      if (res.success) setEmployees(res.result || []);
      if (allRes.success) setAllEmployees(allRes.result || []);
    } catch (e) {
      message.error(e.message || 'Failed to load employees');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, [search, deptFilter, statusFilter]);

  const openCreateModal = () => {
    setEditingEmp(null);
    form.resetFields();
    form.setFieldsValue({
      department: 'Engineering',
      status: 'active',
      salary: 85000,
      performance: 88,
      joinDate: dayjs(),
    });
    setIsModalOpen(true);
  };

  const openEditModal = (rec) => {
    setEditingEmp(rec);
    form.setFieldsValue({
      ...rec,
      joinDate: rec.joinDate ? dayjs(rec.joinDate) : dayjs(),
    });
    setIsModalOpen(true);
  };

  const handleSave = async () => {
    try {
      const values = await form.validateFields();
      const payload = {
        ...values,
        joinDate: values.joinDate ? values.joinDate.format('YYYY-MM-DD') : dayjs().format('YYYY-MM-DD'),
      };
      if (editingEmp) {
        await request.update({ entity: 'employee', id: editingEmp.id, jsonData: payload });
        message.success('Employee updated!');
      } else {
        await request.create({ entity: 'employee', jsonData: payload });
        message.success('Employee added to HR directory!');
      }
      setIsModalOpen(false);
      fetchEmployees();
    } catch (e) {
      if (e?.message) message.error(e.message);
    }
  };

  const handleDelete = async (id) => {
    try {
      await request.delete({ entity: 'employee', id });
      message.success('Employee removed.');
      fetchEmployees();
    } catch (e) {
      message.error(e.message || 'Could not remove employee');
    }
  };

  const activeCount = allEmployees.filter((e) => e.status === 'active').length;
  const totalPayroll = allEmployees.reduce((s, e) => s + (Number(e.salary) || 0), 0);
  const avgPerf =
    allEmployees.length > 0
      ? Math.round(allEmployees.reduce((s, e) => s + (Number(e.performance) || 0), 0) / allEmployees.length)
      : 0;

  const columns = [
    {
      title: 'Employee',
      dataIndex: 'name',
      key: 'name',
      render: (name, rec) => (
        <Space>
          <Avatar style={{ backgroundColor: '#6366f1' }}>{(name || 'EM').slice(0, 2).toUpperCase()}</Avatar>
          <div>
            <a onClick={() => setViewingEmp(rec)} style={{ fontWeight: 700, color: '#1e293b' }}>
              {name}
            </a>
            <div style={{ fontSize: 12, color: '#64748b' }}>
              {rec.employeeId} · {rec.role}
            </div>
          </div>
        </Space>
      ),
    },
    {
      title: 'Department',
      dataIndex: 'department',
      key: 'department',
      render: (d) => <Tag color="geekblue">{d}</Tag>,
    },
    {
      title: 'Location',
      dataIndex: 'location',
      key: 'location',
    },
    {
      title: 'Annual Salary',
      dataIndex: 'salary',
      key: 'salary',
      align: 'right',
      render: (s) => <span style={{ fontWeight: 700 }}>{moneyFormatter({ amount: s })}</span>,
    },
    {
      title: 'Performance',
      dataIndex: 'performance',
      key: 'performance',
      width: 140,
      render: (p) => (
        <Progress
          percent={Number(p) || 0}
          size="small"
          strokeColor={p >= 90 ? '#10b981' : '#6366f1'}
        />
      ),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      align: 'center',
      render: (st) => (
        <Tag color={STATUS_COLORS[st] || 'default'} style={{ textTransform: 'capitalize', borderRadius: 4 }}>
          {(st || '').replace('_', ' ')}
        </Tag>
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 130,
      render: (_, rec) => (
        <Space>
          <Button size="small" icon={<EyeOutlined />} onClick={() => setViewingEmp(rec)} />
          <Button size="small" icon={<EditOutlined />} onClick={() => openEditModal(rec)} />
          <Popconfirm title="Remove employee?" onConfirm={() => handleDelete(rec.id)} okButtonProps={{ danger: true }}>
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
            Employees & HR Directory
          </h2>
          <p style={{ color: '#64748b', fontSize: 13, margin: '4px 0 0' }}>
            Manage team members, departments, compensation, and performance tracking.
          </p>
        </div>
        <Button type="primary" icon={<PlusOutlined />} onClick={openCreateModal} style={{ backgroundColor: '#4f46e5' }}>
          Add Employee
        </Button>
      </div>

      <Row gutter={[16, 16]} style={{ marginBottom: 20 }}>
        <Col xs={24} sm={8}>
          <div className="whiteBox shadow pad20">
            <Statistic
              title="Total Headcount"
              value={allEmployees.length}
              suffix={<span style={{ fontSize: 13, color: '#10b981' }}>({activeCount} active)</span>}
              valueStyle={{ color: '#4f46e5', fontWeight: 800 }}
            />
          </div>
        </Col>
        <Col xs={24} sm={8}>
          <div className="whiteBox shadow pad20">
            <Statistic title="Annual Payroll Commitment" value={moneyFormatter({ amount: totalPayroll })} valueStyle={{ color: '#0284c7', fontWeight: 800 }} />
          </div>
        </Col>
        <Col xs={24} sm={8}>
          <div className="whiteBox shadow pad20">
            <Statistic title="Avg Performance Score" value={avgPerf} suffix="%" valueStyle={{ color: '#10b981', fontWeight: 800 }} />
          </div>
        </Col>
      </Row>

      <div className="whiteBox shadow pad20" style={{ marginBottom: 20 }}>
        <Row gutter={[16, 16]}>
          <Col xs={24} sm={12}>
            <Input
              prefix={<SearchOutlined style={{ color: '#94a3b8' }} />}
              placeholder="Search employees by name, ID, role, email, or location..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              allowClear
            />
          </Col>
          <Col xs={12} sm={6}>
            <Select
              style={{ width: '100%' }}
              value={deptFilter}
              onChange={setDeptFilter}
              options={[{ label: 'All Departments', value: 'all' }, ...DEPARTMENTS.map((d) => ({ label: d, value: d }))]}
            />
          </Col>
          <Col xs={12} sm={6}>
            <Select
              style={{ width: '100%' }}
              value={statusFilter}
              onChange={setStatusFilter}
              options={[
                { label: 'All Statuses', value: 'all' },
                { label: 'Active', value: 'active' },
                { label: 'On Leave', value: 'on_leave' },
                { label: 'Inactive', value: 'inactive' },
              ]}
            />
          </Col>
        </Row>
      </div>

      <div className="whiteBox shadow">
        <Table
          columns={columns}
          dataSource={employees}
          rowKey={(r) => r.id}
          loading={loading}
          pagination={{ pageSize: 8 }}
          scroll={{ x: true }}
        />
      </div>

      <Modal
        title={editingEmp ? 'Edit Employee' : 'Add New Employee'}
        open={isModalOpen}
        onOk={handleSave}
        onCancel={() => setIsModalOpen(false)}
        okText={editingEmp ? 'Save Changes' : 'Add Employee'}
        width={600}
      >
        <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="name" label="Full Name" rules={[{ required: true }]}>
                <Input placeholder="e.g. Jordan Patel" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="role" label="Job Title" rules={[{ required: true }]}>
                <Input placeholder="e.g. Full-Stack Developer" />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="department" label="Department">
                <Select options={DEPARTMENTS.map((d) => ({ label: d, value: d }))} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="status" label="Employment Status">
                <Select
                  options={[
                    { label: 'Active', value: 'active' },
                    { label: 'On Leave', value: 'on_leave' },
                    { label: 'Inactive', value: 'inactive' },
                  ]}
                />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="email" label="Work Email">
                <Input placeholder="name@apexglobal.io" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="phone" label="Phone">
                <Input placeholder="+1 555-0100" />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item name="salary" label="Annual Salary">
                <InputNumber min={0} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="performance" label="Performance (%)">
                <InputNumber min={0} max={100} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="joinDate" label="Join Date">
                <DatePicker style={{ width: '100%' }} format="YYYY-MM-DD" />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="location" label="Work Location">
            <Input placeholder="San Francisco, US / Remote" />
          </Form.Item>
        </Form>
      </Modal>

      <Drawer
        title="Employee Profile"
        width={450}
        open={Boolean(viewingEmp)}
        onClose={() => setViewingEmp(null)}
      >
        {viewingEmp && (
          <Descriptions column={1} bordered size="small">
            <Descriptions.Item label="Employee ID">{viewingEmp.employeeId}</Descriptions.Item>
            <Descriptions.Item label="Full Name">{viewingEmp.name}</Descriptions.Item>
            <Descriptions.Item label="Role">{viewingEmp.role}</Descriptions.Item>
            <Descriptions.Item label="Department">{viewingEmp.department}</Descriptions.Item>
            <Descriptions.Item label="Email">{viewingEmp.email || '—'}</Descriptions.Item>
            <Descriptions.Item label="Phone">{viewingEmp.phone || '—'}</Descriptions.Item>
            <Descriptions.Item label="Location">{viewingEmp.location || '—'}</Descriptions.Item>
            <Descriptions.Item label="Join Date">{viewingEmp.joinDate}</Descriptions.Item>
            <Descriptions.Item label="Annual Salary">{moneyFormatter({ amount: viewingEmp.salary })}</Descriptions.Item>
            <Descriptions.Item label="Performance">{viewingEmp.performance}%</Descriptions.Item>
            <Descriptions.Item label="Status">
              <Tag color={STATUS_COLORS[viewingEmp.status]}>{(viewingEmp.status || '').replace('_', ' ')}</Tag>
            </Descriptions.Item>
          </Descriptions>
        )}
      </Drawer>
    </div>
  );
}

