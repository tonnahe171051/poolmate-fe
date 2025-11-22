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
  Tabs,
  Form,
  AutoComplete,
  Empty,
} from 'antd';
import {
  SearchOutlined,
  LinkOutlined,
  DisconnectOutlined,
  EyeOutlined,
  MoreOutlined,
  UserOutlined,
  MailOutlined,
  PhoneOutlined,
  TrophyOutlined,
  DownloadOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  StarOutlined,
  GlobalOutlined,
} from '@ant-design/icons';
import AdminLayout from '../components/AdminLayout';
import CountryFlag from '../../../components/common/CountryFlag';
import { adminService } from '../../../services';
import { COUNTRIES } from '../../../constants/countries';
import '../css/ManagePlayers.css';

const { Title, Text } = Typography;
const { Option } = Select;
const { TabPane } = Tabs;

const ManagePlayers = () => {
  // State management
  const [players, setPlayers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedPlayer, setSelectedPlayer] = useState(null);
  const [isDetailModalVisible, setIsDetailModalVisible] = useState(false);
  const [isLinkModalVisible, setIsLinkModalVisible] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [selectedSkillLevel, setSelectedSkillLevel] = useState('all');
  const [selectedCountry, setSelectedCountry] = useState('all');
  const [activeTab, setActiveTab] = useState('all');
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalRecords, setTotalRecords] = useState(0);

  // Link modal state
  const [userSearchText, setUserSearchText] = useState('');
  const [userOptions, setUserOptions] = useState([]);
  const [selectedUserId, setSelectedUserId] = useState(null);
  const [linkLoading, setLinkLoading] = useState(false);

  // Fetch players
  const fetchPlayers = useCallback(async () => {
    try {
      setLoading(true);
      
      const params = {
        pageIndex: currentPage,
        pageSize: pageSize,
      };

      // Add search
      if (searchText) {
        params.search = searchText;
      }

      // Add filters
      if (selectedSkillLevel !== 'all') {
        params.skillLevel = parseInt(selectedSkillLevel);
      }

      if (selectedCountry !== 'all') {
        params.country = selectedCountry;
      }

      // Filter by linked status based on tab
      if (activeTab === 'linked') {
        params.isLinked = true;
      } else if (activeTab === 'unclaimed') {
        params.isLinked = false;
      }

      const data = await adminService.getAllPlayers(params);
      
      setPlayers(data.items || []);
      // Backend may return totalCount or totalRecords
      setTotalRecords(data.totalCount || data.totalRecords || 0);
    } catch (error) {
      console.error('Failed to fetch players:', error);
      message.error('Failed to load players');
    } finally {
      setLoading(false);
    }
  }, [currentPage, pageSize, searchText, selectedSkillLevel, selectedCountry, activeTab]);

  useEffect(() => {
    fetchPlayers();
  }, [fetchPlayers]);

  // Handle search
  const handleSearch = (value) => {
    setSearchText(value);
    setCurrentPage(1);
  };

  // Handle filters
  const handleSkillLevelFilter = (value) => {
    setSelectedSkillLevel(value);
    setCurrentPage(1);
  };

  const handleCountryFilter = (value) => {
    setSelectedCountry(value);
    setCurrentPage(1);
  };

  const handleClearFilters = () => {
    setSearchText('');
    setSelectedSkillLevel('all');
    setSelectedCountry('all');
    setCurrentPage(1);
  };

  // View player detail
  const handleViewPlayer = async (player) => {
    try {
      setLoading(true);
      const playerDetail = await adminService.getPlayerById(player.id);
      setSelectedPlayer(playerDetail);
      setIsDetailModalVisible(true);
    } catch (error) {
      message.error('Failed to load player details');
    } finally {
      setLoading(false);
    }
  };

  // Handle link player to user
  const handleShowLinkModal = (player) => {
    setSelectedPlayer(player);
    setIsLinkModalVisible(true);
    setUserSearchText('');
    setUserOptions([]);
    setSelectedUserId(null);
  };

  // Search users for linking
  const handleUserSearch = async (value) => {
    if (!value || value.length < 2) {
      setUserOptions([]);
      return;
    }

    try {
      const data = await adminService.getAllUsers({
        search: value,
        pageSize: 10,
      });

      const options = data.items?.map(user => ({
        value: user.id,
        label: `${user.userName} (${user.email})`,
        user: user,
      })) || [];

      setUserOptions(options);
    } catch (error) {
      console.error('Failed to search users:', error);
    }
  };

  // Confirm link
  const handleConfirmLink = async () => {
    if (!selectedUserId) {
      message.warning('Please select a user');
      return;
    }

    try {
      setLinkLoading(true);
      await adminService.linkPlayerToUser(selectedPlayer.id, selectedUserId);
      message.success('Player linked successfully!');
      setIsLinkModalVisible(false);
      fetchPlayers();
    } catch (error) {
      const errorMsg = error.response?.data?.message || 'Failed to link player';
      message.error(errorMsg);
    } finally {
      setLinkLoading(false);
    }
  };

  // Handle unlink
  const handleUnlinkPlayer = async (player) => {
    Modal.confirm({
      title: 'Unlink Player',
      content: `Are you sure you want to unlink ${player.displayName} from their user account?`,
      okText: 'Yes, Unlink',
      okType: 'danger',
      cancelText: 'No',
      onOk: async () => {
        try {
          await adminService.unlinkPlayerFromUser(player.id);
          message.success('Player unlinked successfully!');
          fetchPlayers();
        } catch (error) {
          const errorMsg = error.response?.data?.message || 'Failed to unlink player';
          message.error(errorMsg);
        }
      },
    });
  };

  // Export players
  const handleExport = async () => {
    try {
      const blob = await adminService.exportPlayers({
        search: searchText,
        skillLevel: selectedSkillLevel !== 'all' ? selectedSkillLevel : undefined,
        country: selectedCountry !== 'all' ? selectedCountry : undefined,
      });

      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `players_${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
      message.success('Players exported successfully!');
    } catch (error) {
      message.error('Failed to export players');
    }
  };

  // Table columns
  const columns = [
    {
      title: 'Player',
      dataIndex: 'fullName', // Backend returns 'fullName' not 'displayName'
      key: 'fullName',
      width: 280,
      render: (text, record) => (
        <Space>
          <Avatar 
            src={record.profileImageUrl} 
            icon={<UserOutlined />}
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
              {text || record.nickname || '-'}
            </div>
            {record.email && (
              <Text type="secondary" style={{ fontSize: '12px' }}>
                {record.email}
              </Text>
            )}
          </div>
        </Space>
      ),
    },
    {
      title: 'Skill Level',
      dataIndex: 'skillLevel',
      key: 'skillLevel',
      width: 120,
      render: (level) => level ? (
        <Tag color="blue">
          <StarOutlined /> {level}
        </Tag>
      ) : '-',
    },
    {
      title: 'Linked Status',
      key: 'linkedStatus',
      width: 130,
      render: (_, record) => record.linkedUserId ? (
        <Tag icon={<CheckCircleOutlined />} color="success">
          Linked
        </Tag>
      ) : (
        <Tag icon={<CloseCircleOutlined />} color="default">
          Unclaimed
        </Tag>
      ),
    },
    {
      title: 'Tournaments',
      dataIndex: 'tournamentCount',
      key: 'tournamentCount',
      width: 120,
      render: (count) => (
        <Space>
          <TrophyOutlined />
          {count || 0}
        </Space>
      ),
    },
    {
      title: 'Phone',
      dataIndex: 'phone',
      key: 'phone',
      width: 150,
      render: (phone) => phone || '-',
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 100,
      fixed: 'right',
      render: (_, record) => {
        const menuItems = [
          {
            key: 'view',
            icon: <EyeOutlined />,
            label: 'View Details',
            onClick: () => handleViewPlayer(record),
          },
        ];

        if (record.linkedUserId) {
          menuItems.push({
            key: 'unlink',
            icon: <DisconnectOutlined />,
            label: 'Unlink User',
            onClick: () => handleUnlinkPlayer(record),
            danger: true,
          });
        } else {
          menuItems.push({
            key: 'link',
            icon: <LinkOutlined />,
            label: 'Link to User',
            onClick: () => handleShowLinkModal(record),
          });
        }

        return (
          <Dropdown menu={{ items: menuItems }} trigger={['click']}>
            <Button icon={<MoreOutlined />} />
          </Dropdown>
        );
      },
    },
  ];

  return (
    <AdminLayout>
      <div className="manage-players">
        {/* Header */}
        <div className="manage-players-header">
          <div>
            <Title level={4}>Manage Players</Title>
            <Text type="secondary">
              Total {totalRecords} player{totalRecords !== 1 ? 's' : ''}
            </Text>
          </div>
          <Button 
            type="primary" 
            icon={<DownloadOutlined />}
            onClick={handleExport}
          >
            Export CSV
          </Button>
        </div>

        {/* Tabs */}
        <Card>
          <Tabs activeKey={activeTab} onChange={setActiveTab}>
            <TabPane tab="All Players" key="all" />
            <TabPane tab="Linked" key="linked" />
            <TabPane tab="Unclaimed" key="unclaimed" />
          </Tabs>

          {/* Filters */}
          <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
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
                placeholder="Skill Level"
                value={selectedSkillLevel}
                onChange={handleSkillLevelFilter}
              >
                <Option value="all">All Levels</Option>
                {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(level => (
                  <Option key={level} value={level.toString()}>Level {level}</Option>
                ))}
              </Select>
            </Col>
            <Col xs={12} sm={6} md={4}>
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
            <Col xs={24} sm={12} md={8}>
              <Button onClick={handleClearFilters}>Clear Filters</Button>
            </Col>
          </Row>

          {/* Table */}
          <Table
            columns={columns}
            dataSource={players}
            rowKey="id"
            loading={loading}
            pagination={{
              current: currentPage,
              pageSize: pageSize,
              total: totalRecords,
              showSizeChanger: true,
              showTotal: (total) => `Total ${total} players`,
              onChange: (page, size) => {
                setCurrentPage(page);
                setPageSize(size);
                // Scroll to top when page changes
                window.scrollTo({ top: 0, behavior: 'smooth' });
              },
            }}
            scroll={{ x: 1200 }}
            locale={{
              emptyText: (
                <div style={{ padding: '40px', textAlign: 'center' }}>
                  <Text type="secondary" style={{ fontSize: 16 }}>
                    No players found
                  </Text>
                  <br />
                  <Text type="secondary" style={{ fontSize: 14, marginTop: 8, display: 'block' }}>
                    Players are created when users participate in tournaments or when manually imported.
                  </Text>
                  <Text type="secondary" style={{ fontSize: 12, marginTop: 4, display: 'block' }}>
                    💡 Note: Users (Dat1...Dat16) in the database are not automatically Players. 
                    <br />
                    Players must be created separately through tournament registration or admin import.
                  </Text>
                </div>
              )
            }}
          />
        </Card>

        {/* Player Detail Modal */}
        <Modal
          title="Player Details"
          open={isDetailModalVisible}
          onCancel={() => setIsDetailModalVisible(false)}
          footer={[
            <Button key="close" onClick={() => setIsDetailModalVisible(false)}>
              Close
            </Button>,
          ]}
          width={700}
        >
          {selectedPlayer && (
            <div className="player-detail-modal">
              <div className="player-detail-header">
                <Avatar 
                  size={80} 
                  src={selectedPlayer.profileImageUrl}
                  icon={<UserOutlined />}
                />
                <div className="player-detail-info">
                  <Title level={4} style={{ margin: 0 }}>
                    {selectedPlayer.country && (
                      <CountryFlag 
                        countryCode={selectedPlayer.country} 
                        size="medium"
                        style={{ marginRight: 8 }}
                      />
                    )}
                    {selectedPlayer.fullName || selectedPlayer.nickname || '-'}
                  </Title>
                  <Space size="large" style={{ marginTop: 8 }}>
                    {selectedPlayer.skillLevel && (
                      <Tag color="blue">
                        <StarOutlined /> Level {selectedPlayer.skillLevel}
                      </Tag>
                    )}
                    {selectedPlayer.linkedUserId ? (
                      <Tag color="success" icon={<CheckCircleOutlined />}>
                        Linked
                      </Tag>
                    ) : (
                      <Tag color="default" icon={<CloseCircleOutlined />}>
                        Unclaimed
                      </Tag>
                    )}
                  </Space>
                </div>
              </div>

              <Descriptions column={1} bordered style={{ marginTop: 24 }}>
                <Descriptions.Item label={<><MailOutlined /> Email</>}>
                  {selectedPlayer.email || '-'}
                </Descriptions.Item>
                <Descriptions.Item label={<><PhoneOutlined /> Phone</>}>
                  {selectedPlayer.phone || '-'}
                </Descriptions.Item>
                <Descriptions.Item label={<><GlobalOutlined /> Country</>}>
                  {selectedPlayer.country || '-'}
                </Descriptions.Item>
                <Descriptions.Item label="City">
                  {selectedPlayer.city || '-'}
                </Descriptions.Item>
                {selectedPlayer.linkedUser && (
                  <>
                    <Descriptions.Item label="Linked User">
                      {selectedPlayer.linkedUser.username} ({selectedPlayer.linkedUser.email})
                    </Descriptions.Item>
                    <Descriptions.Item label="Linked At">
                      {new Date(selectedPlayer.linkedUser.linkedAt).toLocaleString()}
                    </Descriptions.Item>
                  </>
                )}
                {selectedPlayer.tournamentStats && (
                  <>
                    <Descriptions.Item label={<><TrophyOutlined /> Tournaments</>}>
                      Total: {selectedPlayer.tournamentStats.totalTournaments || 0}
                    </Descriptions.Item>
                    <Descriptions.Item label="Win Rate">
                      {selectedPlayer.tournamentStats.winRate || 0}%
                    </Descriptions.Item>
                  </>
                )}
              </Descriptions>
            </div>
          )}
        </Modal>

        {/* Link Player Modal */}
        <Modal
          title="Link Player to User"
          open={isLinkModalVisible}
          onCancel={() => setIsLinkModalVisible(false)}
          onOk={handleConfirmLink}
          confirmLoading={linkLoading}
          okText="Link"
        >
          {selectedPlayer && (
            <div>
              <Text strong>Player: </Text>
              <Text>{selectedPlayer.displayName}</Text>
              <br /><br />
              
              <Form.Item label="Search User" required>
                <AutoComplete
                  style={{ width: '100%' }}
                  options={userOptions}
                  onSearch={handleUserSearch}
                  onSelect={(value) => setSelectedUserId(value)}
                  placeholder="Type username or email"
                  notFoundContent={
                    userSearchText.length >= 2 ? (
                      <Empty 
                        image={Empty.PRESENTED_IMAGE_SIMPLE}
                        description="No users found"
                      />
                    ) : (
                      <Text type="secondary">Type at least 2 characters to search</Text>
                    )
                  }
                />
              </Form.Item>
            </div>
          )}
        </Modal>
      </div>
    </AdminLayout>
  );
};

export default ManagePlayers;
