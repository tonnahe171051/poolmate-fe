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
  Statistic,
} from 'antd';
import {
  SearchOutlined,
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
  DownloadOutlined,
  HistoryOutlined,
  TeamOutlined,
  SafetyCertificateOutlined,
  FilterOutlined,
} from '@ant-design/icons';
import AdminLayout from '../components/AdminLayout';
import CountryFlag from '../../../components/common/CountryFlag';
import { adminService } from '../../../services';
import { COUNTRIES } from '../../../constants/countries';
import '../css/ManageUsers.css';

const { Title, Text } = Typography;
const { Option } = Select;

const ManageUsers = () => {
  // State management
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isActivityLogVisible, setIsActivityLogVisible] = useState(false);
  const [activityLog, setActivityLog] = useState(null);
  const [statistics, setStatistics] = useState(null);
  
  // Filter states - theo đúng API documentation
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [selectedCountry, setSelectedCountry] = useState('all');
  const [selectedRole, setSelectedRole] = useState('all');
  const [emailConfirmed, setEmailConfirmed] = useState('all');
  // const [twoFactorEnabled, setTwoFactorEnabled] = useState('all'); // Removed 2FA filter
  const [selectedRows, setSelectedRows] = useState([]);
  const [sortBy] = useState('createdAt');
  const [isDescending] = useState(true);
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalRecords, setTotalRecords] = useState(0);

  // Fetch users từ backend - sử dụng API mới
  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      
      const params = {
        pageIndex: currentPage,
        pageSize: pageSize,
        sortBy: sortBy,
        isDescending: isDescending,
      };

      // Add search term (theo đúng tên param trong tài liệu)
      if (searchTerm) {
        params.searchTerm = searchTerm;
      }

      // Add status filter
      if (selectedStatus === 'Active') {
        params.isLockedOut = false;
      } else if (selectedStatus === 'Locked') {
        params.isLockedOut = true;
      }

      // Add country filter
      if (selectedCountry !== 'all') {
        params.country = selectedCountry;
      }

      // Add role filter (Backend supports: Admin, Player)
      if (selectedRole !== 'all') {
        params.role = selectedRole;
      }

      // Add email confirmed filter
      if (emailConfirmed !== 'all') {
        params.emailConfirmed = emailConfirmed === 'true';
      }

      // 2FA filter removed

      const data = await adminService.getUsers(params);
      
      console.log('[ManageUsers] API Response:', data);
      console.log('[ManageUsers] Response type:', typeof data);
      console.log('[ManageUsers] Is Array?:', Array.isArray(data));
      console.log('[ManageUsers] Response keys:', data && typeof data === 'object' ? Object.keys(data) : 'N/A');
      
      // Handle both response formats:
      // Format 1: { items: [...], pageIndex, pageSize, totalRecords, totalPages }
      // Format 2: { pageIndex, pageSize, totalRecords, totalPages, items: [...] }
      // Format 3: { data: [...] } - wrapped in data
      // Format 4: Direct array [...]
      let usersData = [];
      let totalCount = 0;
      
      console.log('[ManageUsers] Checking response structure...');
      console.log('[ManageUsers] data.data:', data.data);
      console.log('[ManageUsers] data.success:', data.success);
      console.log('[ManageUsers] All top-level keys:', Object.keys(data));
      
      // data.data có thể là object pagination wrapper
      const paginationData = data.data;
      console.log('[ManageUsers] paginationData type:', typeof paginationData);
      console.log('[ManageUsers] paginationData keys:', paginationData ? Object.keys(paginationData) : 'null/undefined');
      console.log('[ManageUsers] paginationData.$values:', paginationData?.$values);
      console.log('[ManageUsers] paginationData.users:', paginationData?.users);
      console.log('[ManageUsers] paginationData.items:', paginationData?.items);
      
      if (Array.isArray(data)) {
        // If response is direct array
        usersData = data;
        totalCount = data.length;
        console.log('[ManageUsers] Using format: Direct array');
      } else if (paginationData?.$values && Array.isArray(paginationData.$values)) {
        // Entity Framework Core response format - data.data.$values
        usersData = paginationData.$values;
        totalCount = paginationData.totalRecords || paginationData.$values.length || 0;
        console.log('[ManageUsers] Using format: data.data.$values (EF Core)');
      } else if (paginationData?.users && Array.isArray(paginationData.users)) {
        // If data.data has users property
        usersData = paginationData.users;
        totalCount = paginationData.totalRecords || 0;
        console.log('[ManageUsers] Using format: data.data.users');
      } else if (paginationData?.items && Array.isArray(paginationData.items)) {
        // If data.data has items property
        usersData = paginationData.items;
        totalCount = paginationData.totalRecords || 0;
        console.log('[ManageUsers] Using format: data.data.items');
      } else if (data.items && Array.isArray(data.items)) {
        // If response has items property
        usersData = data.items;
        totalCount = data.totalRecords || 0;
        console.log('[ManageUsers] Using format: items property');
      } else if (data.data && Array.isArray(data.data)) {
        // If response has data property containing array
        usersData = data.data;
        totalCount = data.totalRecords || data.data.length || 0;
        console.log('[ManageUsers] Using format: data property (direct array)');
      } else {
        // If entire response is single user or object, wrap in array
        console.warn('[ManageUsers] Unexpected response format:', data);
        usersData = [];
        totalCount = 0;
      }
      
      // Normalize data - handle both camelCase and PascalCase from backend
      const normalizedUsers = usersData.map(user => ({
        ...user,
        lockoutEnd: user.lockoutEnd || user.LockoutEnd,
        isLockedOut: user.isLockedOut ?? user.IsLockedOut ?? false,
        lockoutEnabled: user.lockoutEnabled ?? user.LockoutEnabled ?? true,
      }));
      
      console.log('[ManageUsers] Normalized users count:', normalizedUsers.length);
      console.log('[ManageUsers] First user:', normalizedUsers[0]);
      
      setUsers(normalizedUsers);
      setTotalRecords(totalCount);
    } catch (error) {
      console.error('Failed to fetch users:', error);
      message.error('Failed to load users. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [currentPage, pageSize, searchTerm, selectedStatus, selectedCountry, selectedRole, emailConfirmed, sortBy, isDescending]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  // Fetch statistics
  useEffect(() => {
    const fetchStatistics = async () => {
      try {
        const response = await adminService.getUserStatistics();
        console.log('[ManageUsers] Statistics FULL response:', response);
        console.log('[ManageUsers] Statistics response type:', typeof response);
        console.log('[ManageUsers] Statistics response keys:', Object.keys(response));
        
        // Handle wrapped response: { statusCode, success, message, data: {...} }
        const stats = response?.data || response;
        console.log('[ManageUsers] Statistics data:', stats);
        console.log('[ManageUsers] Statistics data keys:', stats ? Object.keys(stats) : 'null');
        console.log('[ManageUsers] totalUsers:', stats?.totalUsers);
        console.log('[ManageUsers] activeUsers:', stats?.activeUsers);
        console.log('[ManageUsers] lockedUsers:', stats?.lockedUsers);
        console.log('[ManageUsers] emailConfirmationRate:', stats?.emailConfirmationRate);
        
        setStatistics(stats);
      } catch (error) {
        console.error('Failed to fetch statistics:', error);
      }
    };
    fetchStatistics();
  }, []);

  // Handle search with debounce
  const handleSearch = (value) => {
    setSearchTerm(value);
    setCurrentPage(1); // Reset to page 1 khi search
  };

  const handleStatusFilter = (value) => {
    setSelectedStatus(value);
    setCurrentPage(1); // Reset to page 1 khi filter
  };

  const handleCountryFilter = (value) => {
    setSelectedCountry(value);
    setCurrentPage(1);
  };

  const handleRoleFilter = (value) => {
    setSelectedRole(value);
    setCurrentPage(1);
  };

  const handleEmailConfirmedFilter = (value) => {
    setEmailConfirmed(value);
    setCurrentPage(1);
  };

  // 2FA filter handler removed

  const handleClearFilters = () => {
    setSearchTerm('');
    setSelectedStatus('all');
    setSelectedCountry('all');
    setSelectedRole('all');
    setEmailConfirmed('all');
    setCurrentPage(1);
  };

  // Handle view user details
  const handleViewUser = async (user) => {
    try {
      setLoading(true);
      const response = await adminService.getUserById(user.id);
      console.log('[ManageUsers] getUserById response:', response);
      
      // Handle wrapped response: { statusCode, success, message, data: {...} }
      const userDetail = response?.data || response;
      console.log('[ManageUsers] userDetail:', userDetail);
      
      setSelectedUser(userDetail);
      setIsModalVisible(true);
    } catch (error) {
      console.error('[ManageUsers] Failed to load user details:', error);
      message.error('Failed to load user details');
    } finally {
      setLoading(false);
    }
  };

  // Handle lock/unlock user
  const handleToggleLock = async (user) => {
    try {
      // Use the current user data from table, không cần fetch lại
      const isLocked = user.isLockedOut || (user.lockoutEnd && new Date(user.lockoutEnd) > new Date());
      const action = isLocked ? 'reactivate' : 'deactivate';
      const actionText = isLocked ? 'Unlock' : 'Lock';
      
      // Check if account is protected (only when trying to lock)
      if (!isLocked && user.lockoutEnabled === false) {
        Modal.warning({
          title: 'Protected Account',
          content: 'Cannot deactivate this user. This is a protected account (VIP/Admin) with lockout protection enabled.',
        });
        return;
      }

      // Check if already in desired state
      if (isLocked && action === 'deactivate') {
        message.info('User is already deactivated');
        return;
      }
      if (!isLocked && action === 'reactivate') {
        message.info('User is already active');
        return;
      }

      Modal.confirm({
        title: `${actionText} User`,
        content: `Are you sure you want to ${action} ${user.userName || user.email}?`,
        okText: 'Yes',
        cancelText: 'No',
        onOk: async () => {
          try {
            let response;
            if (action === 'deactivate') {
              response = await adminService.deactivateUser(user.id);
              console.log('[handleToggleLock] Deactivate response:', response);
            } else {
              response = await adminService.reactivateUser(user.id);
              console.log('[handleToggleLock] Reactivate response:', response);
            }
            
            // Immediately update user in list without refetching
            setUsers(prevUsers => 
              prevUsers.map(u => 
                u.id === user.id 
                  ? { 
                      ...u, 
                      isLockedOut: action === 'deactivate',
                      lockoutEnd: action === 'deactivate' ? '9999-12-31T23:59:59Z' : null
                    }
                  : u
              )
            );
            
            message.success(`User has been ${action === 'deactivate' ? 'locked' : 'unlocked'} successfully!`);
            
            // Re-fetch statistics to update locked users count
            try {
              const statsResponse = await adminService.getUserStatistics();
              const updatedStats = statsResponse?.data || statsResponse;
              console.log('[handleToggleLock] Updated statistics:', updatedStats);
              setStatistics(updatedStats);
            } catch (statsError) {
              console.error('[handleToggleLock] Failed to update statistics:', statsError);
            }
          } catch (error) {
            console.error('[handleToggleLock] Error:', error);
            const errorData = error.response?.data;
            // Handle wrapped error response
            const errorMsg = errorData?.message || errorData?.data?.message || errorData?.title || `Failed to ${action} user`;
            message.error(errorMsg);
          }
        },
      });
    } catch (error) {
      console.error('[handleToggleLock] Error:', error);
      message.error('Failed to process request');
    }
  };

  // NEW: Handle view activity log
  const handleViewActivityLog = async (user) => {
    try {
      setLoading(true);
      const response = await adminService.getUserActivityLog(user.id);
      console.log('[ManageUsers] getUserActivityLog response:', response);
      
      // Handle wrapped response: { statusCode, success, message, data: {...} }
      const log = response?.data || response;
      console.log('[ManageUsers] activityLog data:', log);
      
      // Backend returns activitySummary structure
      const activitySummary = log?.activitySummary || {};
      
      // Set default values if API returns null/empty
      const logData = {
        userId: log?.userId || user.id,
        userName: log?.userName || user.userName || user.email,
        email: log?.email || user.email,
        // Use activitySummary fields from backend
        totalPlayers: activitySummary.totalPlayers || 0,
        totalTournaments: activitySummary.totalTournaments || 0,
        totalPosts: activitySummary.totalPosts || 0,
        failedLoginAttempts: activitySummary.failedLoginAttempts || 0,
        accountCreatedAt: activitySummary.accountCreatedAt || null,
        lastActivityAt: activitySummary.lastActivityAt || null,
        lockoutEnd: activitySummary.lockoutEnd || null,
        isLockedOut: activitySummary.isLockedOut || false,
        recentActivities: log?.recentActivities || []
      };
      
      setActivityLog(logData);
      setSelectedUser(user);
      setIsActivityLogVisible(true);
    } catch (error) {
      message.error('Failed to load activity log');
      console.error('Activity log error:', error);
    } finally {
      setLoading(false);
    }
  };

  // NEW: Handle export users - theo đúng API params
  const handleExportUsers = async () => {
    try {
      const params = {};
      
      if (searchTerm) params.searchTerm = searchTerm;
      if (selectedStatus === 'Locked') params.isLockedOut = true;
      if (selectedStatus === 'Active') params.isLockedOut = false;
      if (selectedCountry !== 'all') params.country = selectedCountry;
      if (selectedRole !== 'all') params.role = selectedRole;
      if (emailConfirmed !== 'all') params.emailConfirmed = emailConfirmed === 'true';
      
      const blob = await adminService.exportUsers(params);

      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `users_${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
      message.success('Users exported successfully!');
    } catch (error) {
      message.error('Failed to export users');
    }
  };

  // NEW: Handle bulk lock users
  const handleBulkLock = () => {
    if (selectedRows.length === 0) {
      message.warning('Please select users to lock');
      return;
    }

    Modal.confirm({
      title: 'Bulk Lock Users',
      content: `Are you sure you want to lock ${selectedRows.length} user(s)?`,
      okText: 'Yes, Lock',
      okType: 'danger',
      onOk: async () => {
        try {
          await adminService.bulkDeactivateUsers(selectedRows, 'Bulk lock operation');
          message.success(`${selectedRows.length} user(s) locked successfully!`);
          setSelectedRows([]);
          fetchUsers();
          
          // Re-fetch statistics to update counts
          try {
            const statsResponse = await adminService.getUserStatistics();
            const updatedStats = statsResponse?.data || statsResponse;
            setStatistics(updatedStats);
          } catch (statsError) {
            console.error('Failed to update statistics:', statsError);
          }
        } catch (error) {
          message.error('Failed to lock users');
        }
      },
    });
  };

  // NEW: Handle bulk unlock users
  const handleBulkUnlock = () => {
    if (selectedRows.length === 0) {
      message.warning('Please select users to unlock');
      return;
    }

    Modal.confirm({
      title: 'Bulk Unlock Users',
      content: `Are you sure you want to unlock ${selectedRows.length} user(s)?`,
      okText: 'Yes, Unlock',
      onOk: async () => {
        try {
          await adminService.bulkReactivateUsers(selectedRows, 'Bulk unlock operation');
          message.success(`${selectedRows.length} user(s) unlocked successfully!`);
          setSelectedRows([]);
          fetchUsers();
          
          // Re-fetch statistics to update counts
          try {
            const statsResponse = await adminService.getUserStatistics();
            const updatedStats = statsResponse?.data || statsResponse;
            setStatistics(updatedStats);
          } catch (statsError) {
            console.error('Failed to update statistics:', statsError);
          }
        } catch (error) {
          message.error('Failed to unlock users');
        }
      },
    });
  };

  // Get status color and text based on lockoutEnd or isLockedOut
  // Status chỉ có: Active (không bị lock) hoặc Lock (bị lock)
  const getStatusInfo = (user) => {
    // Backend có thể trả về isLockedOut hoặc lockoutEnd
    const isLocked = user.isLockedOut || (user.lockoutEnd && new Date(user.lockoutEnd) > new Date());
    
    if (isLocked) {
      return { color: 'error', text: 'Locked' };
    } else {
      return { color: 'success', text: 'Active' };
    }
  };

  // Get role color
  // Roles: Admin, Player (2 roles only)
  const getRoleColor = (roles) => {
    if (!roles || roles.length === 0) return 'blue'; // Default Player color
    const role = roles[0]; // Lấy role đầu tiên
    
    switch (role) {
      case 'Admin':
        return 'red';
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
      render: (text, record) => (
        <Space>
          <Avatar 
            src={record.avatarUrl || record.profilePictureUrl || record.avatar} 
            icon={!record.avatarUrl && !record.profilePictureUrl && !record.avatar ? <UserOutlined /> : null}
          />
          <div>
            <div style={{ fontWeight: 500 }}>
              {record.country && (
                <>
                  <CountryFlag 
                    countryCode={record.country} 
                    size="small"
                    showTooltip={true}
                  />
                  {' '}
                </>
              )}
              {text || record.email}
            </div>
            <Text type="secondary" style={{ fontSize: '12px' }}>
              {record.email}
            </Text>
          </div>
        </Space>
      ),
    },
    {
      title: 'Role',
      dataIndex: 'roles',
      key: 'roles',
      width: 120,
      render: (roles) => {
        const role = roles && roles.length > 0 ? roles[0] : 'Player';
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
            key: 'activity',
            icon: <HistoryOutlined />,
            label: 'Activity Log',
            onClick: () => handleViewActivityLog(record),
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
          <Title level={2}>Manage Users</Title>
          <Text type="secondary">
            Total {totalRecords} user{totalRecords !== 1 ? 's' : ''}
          </Text>
        </div>
        <Space>
          <Button 
            type="default" 
            icon={<DownloadOutlined />} 
            onClick={handleExportUsers}
          >
            Export
          </Button>
          {selectedRows.length > 0 && (
            <>
              <Button 
                danger
                icon={<LockOutlined />} 
                onClick={handleBulkLock}
              >
                Lock ({selectedRows.length})
              </Button>
              <Button 
                type="primary"
                icon={<UnlockOutlined />} 
                onClick={handleBulkUnlock}
              >
                Unlock ({selectedRows.length})
              </Button>
            </>
          )}
        </Space>
      </div>

      {/* Statistics Cards */}
      {statistics && (
        <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
          <Col xs={12} sm={6}>
            <Card size="small">
              <Statistic 
                title="Total Users" 
                value={statistics.totalUsers || 0}
                prefix={<TeamOutlined />}
              />
            </Card>
          </Col>
          <Col xs={12} sm={6}>
            <Card size="small">
              <Statistic 
                title="Active Users" 
                value={statistics.activeUsers || 0}
                valueStyle={{ color: '#52c41a' }}
                prefix={<CheckCircleOutlined />}
              />
            </Card>
          </Col>
          <Col xs={12} sm={6}>
            <Card size="small">
              <Statistic 
                title="Deactivated Users" 
                value={statistics.deactivatedUsers || 0}
                valueStyle={{ color: '#ff4d4f' }}
                prefix={<LockOutlined />}
              />
            </Card>
          </Col>
          <Col xs={12} sm={6}>
            <Card size="small">
              <Statistic 
                title="Email Confirmed %" 
                value={statistics.emailConfirmationRate || 0}
                suffix="%"
                precision={1}
                prefix={<SafetyCertificateOutlined />}
              />
            </Card>
          </Col>
        </Row>
      )}

      {/* Filters */}
      <Card className="filters-card">
        <Row gutter={[16, 16]}>
          <Col xs={24} sm={12} md={6}>
            <Input
              placeholder="Search by name, email, phone..."
              prefix={<SearchOutlined />}
              value={searchTerm}
              onChange={(e) => handleSearch(e.target.value)}
              allowClear
            />
          </Col>
          <Col xs={12} sm={6} md={3}>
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
          <Col xs={12} sm={6} md={3}>
            <Select
              style={{ width: '100%' }}
              placeholder="Role"
              value={selectedRole}
              onChange={handleRoleFilter}
            >
              <Option value="all">All Roles</Option>
              <Option value="Admin">Admin</Option>
              <Option value="Organizer">Organizer</Option>
              <Option value="Player">Player</Option>
            </Select>
          </Col>
          <Col xs={12} sm={6} md={3}>
            <Select
              style={{ width: '100%' }}
              placeholder="Email Verified"
              value={emailConfirmed}
              onChange={handleEmailConfirmedFilter}
            >
              <Option value="all">Email Status</Option>
              <Option value="true">Verified</Option>
              <Option value="false">Not Verified</Option>
            </Select>
          </Col>
          <Col xs={12} sm={6} md={3}>
            <Select
              style={{ width: '100%' }}
              placeholder="Country"
              value={selectedCountry}
              onChange={handleCountryFilter}
              showSearch
              filterOption={(input, option) =>
                option.children.toLowerCase().includes(input.toLowerCase())
              }
            >
              <Option value="all">All Countries</Option>
              {COUNTRIES.map(country => (
                <Option key={country.code} value={country.code}>
                  {country.name}
                </Option>
              ))}
            </Select>
          </Col>
          <Col xs={24} sm={12} md={3}>
            <Space>
              <Button onClick={handleClearFilters} icon={<FilterOutlined />}>
                Clear
              </Button>
            </Space>
          </Col>
        </Row>
        {/* Active filters summary */}
        {(searchTerm || selectedStatus !== 'all' || selectedCountry !== 'all' || selectedRole !== 'all' || emailConfirmed !== 'all') && (
          <div style={{ marginTop: 12 }}>
            <Text type="secondary">
              Showing {users.length} of {totalRecords} users with active filters
            </Text>
          </div>
        )}
      </Card>

      {/* Table */}
      <Card className="table-card">
        <Table
          columns={columns}
          dataSource={users}
          rowKey="id"
          loading={loading}
          rowSelection={{
            selectedRowKeys: selectedRows,
            onChange: (keys) => setSelectedRows(keys),
          }}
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
                  {selectedUser.country && (
                    <span style={{ marginRight: '8px', verticalAlign: 'middle' }}>
                      <CountryFlag countryCode={selectedUser.country} size="small" />
                    </span>
                  )}
                  {selectedUser.userName || selectedUser.email}
                </Title>
                <Space size="large" style={{ marginTop: 8 }}>
                  <Tag color={getRoleColor(selectedUser.roles)}>
                    {selectedUser.roles && selectedUser.roles.length > 0 ? selectedUser.roles[0] : 'Player'}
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
              <Descriptions.Item label="Nickname">
                {selectedUser.nickname || '-'}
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
                {selectedUser.country && (
                  <span style={{ marginRight: '6px', verticalAlign: 'middle' }}>
                    <CountryFlag countryCode={selectedUser.country} size="small" />
                  </span>
                )}
                {selectedUser.country || '-'}
              </Descriptions.Item>
              <Descriptions.Item label={<><CalendarOutlined /> Created At</>}>
                {selectedUser.createdAt ? new Date(selectedUser.createdAt).toLocaleString() : '-'}
              </Descriptions.Item>
              <Descriptions.Item label="2FA Enabled">
                {selectedUser.twoFactorEnabled ? 'Yes' : 'No'}
              </Descriptions.Item>
              <Descriptions.Item label="Lockout Enabled">
                {selectedUser.lockoutEnabled !== undefined 
                  ? (selectedUser.lockoutEnabled ? 'Yes' : 'No (Protected Account)')
                  : '-'}
              </Descriptions.Item>
              {selectedUser.isLockedOut && (
                <Descriptions.Item label="Account Status">
                  <Tag color="error"><LockOutlined /> Locked</Tag>
                  {selectedUser.lockoutEnd && (
                    <Text type="secondary" style={{ marginLeft: 8 }}>
                      until {new Date(selectedUser.lockoutEnd).getFullYear() > 9000 
                        ? 'Permanently' 
                        : new Date(selectedUser.lockoutEnd).toLocaleString()}
                    </Text>
                  )}
                </Descriptions.Item>
              )}
              {/* Linked Player Info */}
              {selectedUser.linkedPlayerId && (
                <Descriptions.Item label="Linked Player">
                  <Tag color="blue">{selectedUser.linkedPlayerName || `Player #${selectedUser.linkedPlayerId}`}</Tag>
                </Descriptions.Item>
              )}
              {/* Activity Stats */}
              {selectedUser.activityStats && (
                <>
                  <Descriptions.Item label="Last Activity">
                    {selectedUser.activityStats.lastActivityDate 
                      ? new Date(selectedUser.activityStats.lastActivityDate).toLocaleString()
                      : 'Never'}
                    {selectedUser.activityStats.daysSinceLastActivity > 0 && (
                      <Text type="secondary" style={{ marginLeft: 8 }}>
                        ({selectedUser.activityStats.daysSinceLastActivity} days ago)
                      </Text>
                    )}
                  </Descriptions.Item>
                  <Descriptions.Item label="Failed Login Attempts">
                    <Text type={selectedUser.activityStats.failedLoginAttempts > 0 ? 'danger' : 'secondary'}>
                      {selectedUser.activityStats.failedLoginAttempts || 0}
                    </Text>
                  </Descriptions.Item>
                  <Descriptions.Item label="Account Status">
                    {selectedUser.activityStats.isActive 
                      ? <Tag color="success">Active</Tag> 
                      : <Tag color="default">Inactive</Tag>}
                  </Descriptions.Item>
                </>
              )}
              {/* Related Data */}
              {selectedUser.relatedData && (
                <>
                  <Descriptions.Item label="Claimed Players">
                    {selectedUser.relatedData.claimedPlayersCount || 0}
                  </Descriptions.Item>
                  <Descriptions.Item label="Tournaments Joined">
                    {selectedUser.relatedData.tournamentsJoinedCount || 0}
                  </Descriptions.Item>
                  <Descriptions.Item label="Tournaments Organized">
                    {selectedUser.relatedData.tournamentsOrganizedCount || 0}
                  </Descriptions.Item>
                  <Descriptions.Item label="Posts Created">
                    {selectedUser.relatedData.postsCreatedCount || 0}
                  </Descriptions.Item>
                  <Descriptions.Item label="Venues Created">
                    {selectedUser.relatedData.venuesCreatedCount || 0}
                  </Descriptions.Item>
                </>
              )}
            </Descriptions>
          </div>
        )}
      </Modal>

      {/* Activity Log Modal */}
      <Modal
        title={
          <Space>
            <HistoryOutlined />
            <span>Activity Log</span>
            {activityLog && activityLog.userName && (
              <Tag color="blue">{activityLog.userName}</Tag>
            )}
          </Space>
        }
        open={isActivityLogVisible}
        onCancel={() => setIsActivityLogVisible(false)}
        footer={[
          <Button key="close" onClick={() => setIsActivityLogVisible(false)}>
            Close
          </Button>,
        ]}
        width={700}
      >
        {activityLog ? (
          <div style={{ padding: '16px 0' }}>
            {/* User Info Header */}
            <Card style={{ marginBottom: 16 }}>
              <Space>
                <Text strong>User:</Text>
                <Text>{activityLog.userName}</Text>
                <Text type="secondary">({activityLog.email})</Text>
              </Space>
            </Card>

            {/* Statistics Summary */}
            <Row gutter={16} style={{ marginBottom: 24 }}>
              <Col span={6}>
                <Card>
                  <div style={{ textAlign: 'center' }}>
                    <Text type="secondary">Players Created</Text>
                    <div style={{ fontSize: 24, fontWeight: 'bold', color: '#1890ff' }}>
                      {activityLog.totalPlayers || 0}
                    </div>
                  </div>
                </Card>
              </Col>
              <Col span={6}>
                <Card>
                  <div style={{ textAlign: 'center' }}>
                    <Text type="secondary">Tournaments</Text>
                    <div style={{ fontSize: 24, fontWeight: 'bold', color: '#52c41a' }}>
                      {activityLog.totalTournaments || 0}
                    </div>
                  </div>
                </Card>
              </Col>
              <Col span={6}>
                <Card>
                  <div style={{ textAlign: 'center' }}>
                    <Text type="secondary">Posts</Text>
                    <div style={{ fontSize: 24, fontWeight: 'bold', color: '#faad14' }}>
                      {activityLog.totalPosts || 0}
                    </div>
                  </div>
                </Card>
              </Col>
              <Col span={6}>
                <Card>
                  <div style={{ textAlign: 'center' }}>
                    <Text type="secondary">Failed Login</Text>
                    <div style={{ fontSize: 24, fontWeight: 'bold', color: '#ff4d4f' }}>
                      {activityLog.failedLoginAttempts || 0}
                    </div>
                  </div>
                </Card>
              </Col>
            </Row>

            {/* Account Info */}
            <Row gutter={16} style={{ marginBottom: 16 }}>
              {activityLog.accountCreatedAt && (
                <Col span={12}>
                  <Card size="small" style={{ backgroundColor: '#f6ffed' }}>
                    <Text type="secondary">Account Created: </Text>
                    <Text strong>{new Date(activityLog.accountCreatedAt).toLocaleString()}</Text>
                  </Card>
                </Col>
              )}
              {activityLog.lastActivityAt && (
                <Col span={12}>
                  <Card size="small" style={{ backgroundColor: '#f0f5ff' }}>
                    <Text type="secondary">Last Activity: </Text>
                    <Text strong>{new Date(activityLog.lastActivityAt).toLocaleString()}</Text>
                  </Card>
                </Col>
              )}
            </Row>

            {/* Lockout Status */}
            {activityLog.isLockedOut && (
              <Card size="small" style={{ marginBottom: 16, backgroundColor: '#fff2f0', borderColor: '#ffccc7' }}>
                <Space>
                  <LockOutlined style={{ color: '#ff4d4f' }} />
                  <Text type="danger">Account is Locked</Text>
                  {activityLog.lockoutEnd && (
                    <Text type="secondary">
                      until {new Date(activityLog.lockoutEnd).getFullYear() > 9000 
                        ? 'Permanently' 
                        : new Date(activityLog.lockoutEnd).toLocaleString()}
                    </Text>
                  )}
                </Space>
              </Card>
            )}

            {/* Recent Activities */}
            <Title level={5}>Recent Activities</Title>
            {activityLog.recentActivities && activityLog.recentActivities.length > 0 ? (
              <div style={{ maxHeight: 400, overflowY: 'auto' }}>
                {activityLog.recentActivities.map((activity, index) => (
                  <Card 
                    key={index} 
                    size="small" 
                    style={{ marginBottom: 8 }}
                  >
                    <Row justify="space-between" align="middle">
                      <Col>
                        <Space direction="vertical" size={0}>
                          <Text strong>{activity.activityType}</Text>
                          {activity.description && (
                            <Text type="secondary" style={{ fontSize: 12 }}>
                              {activity.description}
                            </Text>
                          )}
                          {activity.relatedEntityName && (
                            <Text type="secondary" style={{ fontSize: 12 }}>
                              Related: {activity.relatedEntityName}
                            </Text>
                          )}
                        </Space>
                      </Col>
                      <Col>
                        <Text type="secondary" style={{ fontSize: 12 }}>
                          {new Date(activity.activityDate).toLocaleString()}
                        </Text>
                      </Col>
                    </Row>
                  </Card>
                ))}
              </div>
            ) : (
              <div style={{ textAlign: 'center', padding: '40px 0' }}>
                <Text type="secondary">
                  No recent activity records available.
                </Text>
              </div>
            )}
          </div>
        ) : (
          <div style={{ textAlign: 'center', padding: '40px 0' }}>
            <Text type="secondary">Loading activity log...</Text>
          </div>
        )}
      </Modal>
      </div>
    </AdminLayout>
  );
};

export default ManageUsers;
