  import { useState, useEffect, useCallback } from 'react';
import {
  Card,
  Table,
  Button,
  Input,
  Select,
  Space,
  Tag,
  Avatar,
  Modal,
  Descriptions,
  Typography,
  Row,
  Col,
  Dropdown,
  message,
} from 'antd';
import {
  SearchOutlined,
  PlusOutlined,
  LockOutlined,
  UnlockOutlined,
  EyeOutlined,
  MoreOutlined,
  UserOutlined,
  MailOutlined,
  PhoneOutlined,
  CalendarOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
} from '@ant-design/icons';
import AdminLayout from '../components/AdminLayout';
import { adminService } from '../../../services';
import { COUNTRIES } from '../../../constants/countries';
import '../css/ManageUsers.css';

const { Title, Text } = Typography;
const { Option } = Select;

// Helper function to get country flag emoji
const getCountryFlag = (countryName) => {
  if (!countryName) return '';
  
  // Tìm theo name hoặc code
  const country = COUNTRIES.find(
    c => c.name.toLowerCase() === countryName.toLowerCase() ||
         c.code.toLowerCase() === countryName.toLowerCase()
  );
  
  if (!country) {
    return '';
  }
  
  // Return country code for flag icon
  return country.code.toUpperCase();
};

const ManageUsers = () => {
  // State management
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('all');
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalRecords, setTotalRecords] = useState(0);

  // Fetch users từ backend
  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      
      const params = {
        pageIndex: currentPage,
        pageSize: pageSize,
      };

      // Add search term
      if (searchText) {
        params.searchTerm = searchText;
      }

      // Add status filter
      if (selectedStatus === 'Active') {
        params.isLockedOut = false;
      } else if (selectedStatus === 'Locked') {
        params.isLockedOut = true;
      }

      const data = await adminService.getAllUsers(params);
      
      // Normalize data - handle both camelCase and PascalCase from backend
      const normalizedUsers = data.items?.map(user => ({
        ...user,
        lockoutEnd: user.lockoutEnd || user.LockoutEnd,
        isLockedOut: user.isLockedOut ?? user.IsLockedOut ?? false,
        lockoutEnabled: user.lockoutEnabled ?? user.LockoutEnabled ?? true,
      })) || [];
      
      setUsers(normalizedUsers);
      setTotalRecords(data.totalRecords || 0);
    } catch (error) {
      console.error('Failed to fetch users:', error);
      message.error('Failed to load users. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [currentPage, pageSize, searchText, selectedStatus]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  // Handle search with debounce
  const handleSearch = (value) => {
    setSearchText(value);
    setCurrentPage(1); // Reset to page 1 khi search
  };

  const handleStatusFilter = (value) => {
    setSelectedStatus(value);
    setCurrentPage(1); // Reset to page 1 khi filter
  };

  const handleClearFilters = () => {
    setSearchText('');
    setSelectedStatus('all');
    setCurrentPage(1);
  };

  // Handle view user details
  const handleViewUser = async (user) => {
    try {
      setLoading(true);
      const userDetail = await adminService.getUserById(user.id);
      setSelectedUser(userDetail);
      setIsModalVisible(true);
    } catch (error) {
      message.error('Failed to load user details');
    } finally {
      setLoading(false);
    }
  };

  // Handle lock/unlock user
  const handleToggleLock = async (user) => {
    try {
      // Fetch user detail to get latest lockout info
      const userDetail = await adminService.getUserById(user.id);
      
      // Check if user is currently locked
      const isLocked = userDetail.isLockedOut || (userDetail.lockoutEnd && new Date(userDetail.lockoutEnd) > new Date());
      const action = isLocked ? 'reactivate' : 'deactivate';
      const actionText = isLocked ? 'Unlock' : 'Lock';
      
      // Check if account is protected
      if (!isLocked && userDetail.lockoutEnabled === false) {
        Modal.warning({
          title: 'Protected Account',
          content: 'Cannot deactivate this user. This is a protected account (VIP/Admin) with lockout protection enabled.',
        });
        return;
      }

      Modal.confirm({
        title: `${actionText} User`,
        content: `Are you sure you want to ${action} ${userDetail.userName || userDetail.email}?`,
        okText: 'Yes',
        cancelText: 'No',
        onOk: async () => {
          try {
            if (action === 'deactivate') {
              await adminService.deactivateUser(user.id);
              message.success(`User has been locked successfully!`);
            } else {
              await adminService.reactivateUser(user.id);
              message.success(`User has been unlocked successfully!`);
            }
            
            // Fetch updated user detail and update in list
            const updatedUserDetail = await adminService.getUserById(user.id);
            setUsers(prevUsers => 
              prevUsers.map(u => 
                u.id === user.id 
                  ? { ...u, ...updatedUserDetail }
                  : u
              )
            );
          } catch (error) {
            console.error('[handleToggleLock] Error:', error);
            const errorMsg = error.response?.data?.message || error.response?.data?.title || `Failed to ${action} user`;
            message.error(errorMsg);
          }
        },
      });
    } catch (error) {
      console.error('[handleToggleLock] Error fetching user detail:', error);
      message.error('Failed to load user information');
    }
  };

  // Get status color and text based on lockoutEnd or isLockedOut
  const getStatusInfo = (user) => {
    // Backend có thể trả về isLockedOut hoặc lockoutEnd
    const isLocked = user.isLockedOut || (user.lockoutEnd && new Date(user.lockoutEnd) > new Date());
    
    if (isLocked) {
      return { color: 'error', text: 'Locked' };
    } else if (user.emailConfirmed) {
      return { color: 'success', text: 'Active' };
    } else {
      return { color: 'warning', text: 'Pending' };
    }
  };

  // Get role color
  const getRoleColor = (roles) => {
    if (!roles || roles.length === 0) return 'default';
    const role = roles[0]; // Lấy role đầu tiên
    
    switch (role) {
      case 'Admin':
        return 'red';
      case 'Organizer':
        return 'gold';
      case 'Player':
        return 'green';
      default:
        return 'default';
    }
  };

  // Table columns
  const columns = [
    {
      title: 'User',
      dataIndex: 'userName',
      key: 'userName',
      width: 280,
      render: (text, record) => {
        const countryCode = getCountryFlag(record.country);
        
        return (
          <Space>
            <Avatar 
              src={record.avatarUrl || record.profilePictureUrl || record.avatar} 
              icon={!record.avatarUrl && !record.profilePictureUrl && !record.avatar ? <UserOutlined /> : null}
            />
            <div>
              <div style={{ fontWeight: 500 }}>
                {countryCode && (
                  <img 
                    src={`https://flagcdn.com/16x12/${countryCode.toLowerCase()}.png`}
                    alt={countryCode}
                    style={{ marginRight: '6px', verticalAlign: 'middle' }}
                  />
                )}
                {text || record.email}
              </div>
              <Text type="secondary" style={{ fontSize: '12px' }}>
                {record.email}
              </Text>
            </div>
          </Space>
        );
      },
    },
    {
      title: 'Role',
      dataIndex: 'roles',
      key: 'roles',
      width: 120,
      render: (roles) => {
        const role = roles && roles.length > 0 ? roles[0] : 'User';
        return <Tag color={getRoleColor(roles)}>{role}</Tag>;
      },
    },
    {
      title: 'Status',
      key: 'status',
      width: 100,
      render: (_, record) => {
        const statusInfo = getStatusInfo(record);
        return <Tag color={statusInfo.color}>{statusInfo.text}</Tag>;
      },
    },
    {
      title: 'Email Verified',
      dataIndex: 'emailConfirmed',
      key: 'emailConfirmed',
      width: 130,
      render: (confirmed) =>
        confirmed ? (
          <Tag icon={<CheckCircleOutlined />} color="success">
            Yes
          </Tag>
        ) : (
          <Tag icon={<CloseCircleOutlined />} color="default">
            No
          </Tag>
        ),
    },
    {
      title: 'Phone',
      dataIndex: 'phoneNumber',
      key: 'phoneNumber',
      width: 150,
      render: (phone) => phone || '-',
    },
    {
      title: 'Created At',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 120,
      render: (date) => (date ? new Date(date).toLocaleDateString() : '-'),
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 100,
      render: (_, record) => {
        // Backend có thể trả về isLockedOut hoặc lockoutEnd
        const isLocked = record.isLockedOut || (record.lockoutEnd && new Date(record.lockoutEnd) > new Date());
        const isProtected = record.lockoutEnabled === false;

        const menuItems = [
          {
            key: 'view',
            icon: <EyeOutlined />,
            label: 'View Details',
            onClick: () => handleViewUser(record),
          },
          {
            key: 'lock',
            icon: isLocked ? <UnlockOutlined /> : <LockOutlined />,
            label: isLocked ? 'Unlock' : 'Lock',
            onClick: () => handleToggleLock(record),
            disabled: isProtected && !isLocked,
          },
        ];

        return (
          <Dropdown 
            menu={{ items: menuItems }}
            trigger={['click']}
          >
            <Button icon={<MoreOutlined />} />
          </Dropdown>
        );
      },
    },
  ];

  return (
    <AdminLayout>
      <div className="manage-users">
        {/* Header */}
        <div className="manage-users-header">
        <div>
          <Title level={4}>Manage Users</Title>
          <Text type="secondary">
            Total {totalRecords} user{totalRecords !== 1 ? 's' : ''}
          </Text>
        </div>
        <Button type="primary" icon={<PlusOutlined />} disabled>
          Add User
        </Button>
      </div>

      {/* Filters */}
      <Card className="filters-card">
        <Row gutter={[16, 16]}>
          <Col xs={24} sm={12} md={8}>
            <Input
              placeholder="Search by name or email"
              prefix={<SearchOutlined />}
              value={searchText}
              onChange={(e) => handleSearch(e.target.value)}
              allowClear
            />
          </Col>
          <Col xs={12} sm={6} md={4}>
            <Select
              style={{ width: '100%' }}
              placeholder="Status"
              value={selectedStatus}
              onChange={handleStatusFilter}
            >
              <Option value="all">All Status</Option>
              <Option value="Active">Active</Option>
              <Option value="Locked">Locked</Option>
            </Select>
          </Col>
          <Col xs={24} sm={12} md={8}>
            <Space>
              <Button onClick={handleClearFilters}>Clear Filters</Button>
              <Text type="secondary">
                {searchText || selectedStatus !== 'all'
                  ? `Showing ${users.length} of ${totalRecords}`
                  : ''}
              </Text>
            </Space>
          </Col>
        </Row>
      </Card>

      {/* Table */}
      <Card className="table-card">
        <Table
          columns={columns}
          dataSource={users}
          rowKey="id"
          loading={loading}
          pagination={{
            current: currentPage,
            pageSize: pageSize,
            total: totalRecords,
            showSizeChanger: true,
            showTotal: (total) => `Total ${total} users`,
            onChange: (page, size) => {
              setCurrentPage(page);
              setPageSize(size);
            },
          }}
          scroll={{ x: 1200 }}
        />
      </Card>

      {/* User Detail Modal */}
      <Modal
        title="User Details"
        open={isModalVisible}
        onCancel={() => setIsModalVisible(false)}
        footer={[
          <Button key="close" onClick={() => setIsModalVisible(false)}>
            Close
          </Button>,
        ]}
        width={700}
      >
        {selectedUser && (
          <div className="user-detail-modal">
            <div className="user-detail-header">
              <Avatar 
                size={80} 
                src={selectedUser.avatarUrl || selectedUser.profilePictureUrl || selectedUser.avatar}
                icon={!selectedUser.avatarUrl && !selectedUser.profilePictureUrl && !selectedUser.avatar ? <UserOutlined /> : null}
              />
              <div className="user-detail-info">
                <Title level={4} style={{ margin: 0 }}>
                  {getCountryFlag(selectedUser.country) && (
                    <img 
                      src={`https://flagcdn.com/16x12/${getCountryFlag(selectedUser.country).toLowerCase()}.png`}
                      alt={getCountryFlag(selectedUser.country)}
                      style={{ marginRight: '8px', verticalAlign: 'middle' }}
                    />
                  )}
                  {selectedUser.userName || selectedUser.email}
                </Title>
                <Space size="large" style={{ marginTop: 8 }}>
                  <Tag color={getRoleColor(selectedUser.roles)}>
                    {selectedUser.roles && selectedUser.roles.length > 0 ? selectedUser.roles[0] : 'User'}
                  </Tag>
                  <Tag color={getStatusInfo(selectedUser).color}>
                    {getStatusInfo(selectedUser).text}
                  </Tag>
                </Space>
              </div>
            </div>

            <Descriptions column={1} bordered style={{ marginTop: 24 }}>
              <Descriptions.Item label={<><MailOutlined /> Email</>}>
                {selectedUser.email}
                {selectedUser.emailConfirmed && (
                  <Tag color="success" style={{ marginLeft: 8 }}>
                    Verified
                  </Tag>
                )}
              </Descriptions.Item>
              <Descriptions.Item label={<><PhoneOutlined /> Phone</>}>
                {selectedUser.phoneNumber || '-'}
                {selectedUser.phoneNumber && selectedUser.phoneNumberConfirmed && (
                  <Tag color="success" style={{ marginLeft: 8 }}>
                    Verified
                  </Tag>
                )}
              </Descriptions.Item>
              <Descriptions.Item label="First Name">
                {selectedUser.firstName || '-'}
              </Descriptions.Item>
              <Descriptions.Item label="Last Name">
                {selectedUser.lastName || '-'}
              </Descriptions.Item>
              <Descriptions.Item label="City">
                {selectedUser.city || '-'}
              </Descriptions.Item>
              <Descriptions.Item label="Country">
                {getCountryFlag(selectedUser.country) && (
                  <img 
                    src={`https://flagcdn.com/16x12/${getCountryFlag(selectedUser.country).toLowerCase()}.png`}
                    alt={getCountryFlag(selectedUser.country)}
                    style={{ marginRight: '6px', verticalAlign: 'middle' }}
                  />
                )}
                {selectedUser.country || '-'}
              </Descriptions.Item>
              <Descriptions.Item label={<><CalendarOutlined /> Created At</>}>
                {selectedUser.createdAt ? new Date(selectedUser.createdAt).toLocaleString() : '-'}
              </Descriptions.Item>
              <Descriptions.Item label="Last Updated">
                {selectedUser.updatedAt ? new Date(selectedUser.updatedAt).toLocaleString() : '-'}
              </Descriptions.Item>
              <Descriptions.Item label="2FA Enabled">
                {selectedUser.twoFactorEnabled ? 'Yes' : 'No'}
              </Descriptions.Item>
              <Descriptions.Item label="Lockout Enabled">
                {selectedUser.lockoutEnabled !== undefined 
                  ? (selectedUser.lockoutEnabled ? 'Yes' : 'No (Protected Account)')
                  : '-'}
              </Descriptions.Item>
              {selectedUser.lockoutEnd && new Date(selectedUser.lockoutEnd) > new Date() && (
                <Descriptions.Item label="Locked Until">
                  <Text type="danger">
                    {new Date(selectedUser.lockoutEnd).getFullYear() > 9000 
                      ? 'Permanently Locked' 
                      : new Date(selectedUser.lockoutEnd).toLocaleString()}
                  </Text>
                </Descriptions.Item>
              )}
              {selectedUser.isLockedOut && (
                <Descriptions.Item label="Account Status">
                  <Text type="danger">This account is currently locked</Text>
                </Descriptions.Item>
              )}
            </Descriptions>
          </div>
        )}
      </Modal>
      </div>
    </AdminLayout>
  );
};

export default ManageUsers;
