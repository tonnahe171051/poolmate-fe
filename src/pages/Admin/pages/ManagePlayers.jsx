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
  Statistic,
  Badge,
  Alert,
  Progress,
  List,
} from 'antd';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import {
  SearchOutlined,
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
  MergeCellsOutlined,
  WarningOutlined,
  ExclamationCircleOutlined,
  TeamOutlined,
  FilterOutlined,
  FileSearchOutlined,
} from '@ant-design/icons';
import AdminLayout from '../components/AdminLayout';
import CountryFlag from '../../../components/common/CountryFlag';
import { adminService } from '../../../services';
import { COUNTRIES } from '../../../constants/countries';
import '../css/ManagePlayers.css';

const { Title, Text } = Typography;
const { Option } = Select;

const ManagePlayers = () => {
  // State management
  const [players, setPlayers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedPlayer, setSelectedPlayer] = useState(null);
  const [isDetailModalVisible, setIsDetailModalVisible] = useState(false);
  const [isMergeModalVisible, setIsMergeModalVisible] = useState(false);
  const [isDataQualityModalVisible, setIsDataQualityModalVisible] = useState(false);
  const [isIssuesModalVisible, setIsIssuesModalVisible] = useState(false);
  
  // Filter states - theo đúng API documentation
  const [searchName, setSearchName] = useState('');
  const [selectedCountry, setSelectedCountry] = useState('all');
  const [hasEmail, setHasEmail] = useState('all');
  const [hasPhone, setHasPhone] = useState('all');
  const [activeTab, setActiveTab] = useState('players');
  const [selectedRows, setSelectedRows] = useState([]);
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalRecords, setTotalRecords] = useState(0);

  // Statistics and Data Quality
  const [statistics, setStatistics] = useState(null);
  const [dataQuality, setDataQuality] = useState(null);
  const [issuesData, setIssuesData] = useState(null);
  const [selectedIssueType, setSelectedIssueType] = useState('missing-email');
  const [issuesCount, setIssuesCount] = useState({});

  // Merge modal state
  const [mergeTarget, setMergeTarget] = useState(null);
  const [mergeSources, setMergeSources] = useState([]);
  const [mergeLoading, setMergeLoading] = useState(false);
  const [mergeConfirmText, setMergeConfirmText] = useState('');
  const [showMergeWarning, setShowMergeWarning] = useState(false);

  // Fetch players - sử dụng API mới
  const fetchPlayers = useCallback(async () => {
    try {
      setLoading(true);
      
      const params = {
        pageIndex: currentPage,
        pageSize: pageSize,
        sortBy: 'CreatedAt',
        sortOrder: 'desc',
      };

      // Add search - đúng tên param theo tài liệu
      if (searchName) {
        params.searchName = searchName;
      }

      // Add country filter
      if (selectedCountry !== 'all') {
        params.country = selectedCountry;
      }

      // Add hasEmail filter
      if (hasEmail !== 'all') {
        params.hasEmail = hasEmail === 'true';
      }

      // Add hasPhone filter
      if (hasPhone !== 'all') {
        params.hasPhone = hasPhone === 'true';
      }

      const data = await adminService.getPlayers(params);
      
      console.log('[ManagePlayers] API Response:', data);
      console.log('[ManagePlayers] Response keys:', data && typeof data === 'object' ? Object.keys(data) : 'N/A');
      
      // Handle wrapped response: { statusCode, success, message, data: {...} }
      const paginationData = data?.data || data;
      
      let playersData = [];
      let totalCount = 0;
      
      if (Array.isArray(data)) {
        playersData = data;
        totalCount = data.length;
      } else if (paginationData?.$values && Array.isArray(paginationData.$values)) {
        // Entity Framework Core response format
        playersData = paginationData.$values;
        totalCount = paginationData.totalRecords || paginationData.$values.length || 0;
      } else if (paginationData?.items && Array.isArray(paginationData.items)) {
        playersData = paginationData.items;
        totalCount = paginationData.totalRecords || 0;
      } else if (paginationData && Array.isArray(paginationData)) {
        playersData = paginationData;
        totalCount = paginationData.length;
      } else {
        console.warn('[ManagePlayers] Unexpected response format:', data);
        playersData = [];
        totalCount = 0;
      }
      
      setPlayers(playersData);
      setTotalRecords(totalCount);
    } catch (error) {
      console.error('Failed to fetch players:', error);
      message.error('Failed to load players');
    } finally {
      setLoading(false);
    }
  }, [currentPage, pageSize, searchName, selectedCountry, hasEmail, hasPhone]);

  useEffect(() => {
    fetchPlayers();
  }, [fetchPlayers]);

  // Fetch statistics
  useEffect(() => {
    const fetchStatistics = async () => {
      try {
        const response = await adminService.getPlayerStatistics();
        console.log('[ManagePlayers] Statistics response:', response);
        // Handle wrapped response: { statusCode, success, message, data: {...} }
        const stats = response?.data || response;
        console.log('[ManagePlayers] Statistics data:', stats);
        setStatistics(stats);
      } catch (error) {
        console.error('Failed to fetch statistics:', error);
      }
    };
    fetchStatistics();
  }, []);

  // Fetch Data Quality when switching to issues tab
  useEffect(() => {
    if (activeTab === 'issues' && !dataQuality) {
      const fetchDataQuality = async () => {
        try {
          setLoading(true);
          const response = await adminService.getPlayerDataQuality();
          const quality = response?.data || response;
          setDataQuality(quality);
          
          // Fetch actual counts for potential-duplicates to show correct number immediately
          if (quality?.issues?.potentialDuplicates) {
            try {
              const duplicatesResponse = await adminService.getPlayersWithIssues('potential-duplicates', 1, 50);
              let duplicatesIssues = duplicatesResponse?.data || duplicatesResponse;
              
              if (duplicatesIssues?.$values && Array.isArray(duplicatesIssues.$values)) {
                duplicatesIssues = {
                  players: duplicatesIssues.$values,
                  totalCount: duplicatesIssues.totalRecords || duplicatesIssues.$values.length
                };
              }
              
              const actualCount = duplicatesIssues?.totalCount || duplicatesIssues?.players?.length || 0;
              setIssuesCount(prev => ({
                ...prev,
                'potential-duplicates': actualCount
              }));
            } catch (error) {
              console.error('Failed to fetch duplicate issues count:', error);
            }
          }
        } catch (error) {
          console.error('Failed to fetch data quality:', error);
        } finally {
          setLoading(false);
        }
      };
      fetchDataQuality();
    }
  }, [activeTab, dataQuality]);

  // Handle search
  const handleSearch = (value) => {
    setSearchName(value);
    setCurrentPage(1);
  };

  // Handle filters
  const handleCountryFilter = (value) => {
    setSelectedCountry(value);
    setCurrentPage(1);
  };

  const handleHasEmailFilter = (value) => {
    setHasEmail(value);
    setCurrentPage(1);
  };

  const handleHasPhoneFilter = (value) => {
    setHasPhone(value);
    setCurrentPage(1);
  };

  const handleClearFilters = () => {
    setSearchName('');
    setSelectedCountry('all');
    setHasEmail('all');
    setHasPhone('all');
    setCurrentPage(1);
  };

  // View player detail
  const handleViewPlayer = async (player) => {
    try {
      setLoading(true);
      const response = await adminService.getPlayerById(player.id);
      console.log('[ManagePlayers] getPlayerById response:', response);
      
      // Handle wrapped response: { statusCode, success, message, data: {...} }
      const playerDetail = response?.data || response;
      console.log('[ManagePlayers] playerDetail:', playerDetail);
      
      setSelectedPlayer(playerDetail);
      setIsDetailModalVisible(true);
    } catch (error) {
      console.error('[ManagePlayers] Failed to load player details:', error);
      message.error('Failed to load player details');
    } finally {
      setLoading(false);
    }
  };

  // View data quality report
  const handleViewDataQuality = async () => {
    try {
      setLoading(true);
      const response = await adminService.getPlayerDataQuality();
      // Handle wrapped response
      const quality = response?.data || response;
      setDataQuality(quality);
      setIsDataQualityModalVisible(true);
    } catch (error) {
      console.error('[ManagePlayers] Failed to load data quality:', error);
      message.error('Failed to load data quality report');
    } finally {
      setLoading(false);
    }
  };

  // View players with issues
  const handleViewIssues = async (issueType) => {
    try {
      setLoading(true);
      setSelectedIssueType(issueType);
      const response = await adminService.getPlayersWithIssues(issueType, 1, 50);
      // Handle wrapped response
      let issues = response?.data || response;
      
      // Handle Entity Framework Core response format
      if (issues?.$values && Array.isArray(issues.$values)) {
        issues = {
          players: issues.$values,
          totalCount: issues.totalRecords || issues.$values.length
        };
      }
      
      
      // Lưu lại số lượng thực tế của issue type này
      const actualCount = issues?.totalCount || issues?.players?.length || 0;
      setIssuesCount(prev => ({
        ...prev,
        [issueType]: actualCount
      }));
      
      setIssuesData(issues);
      setIsIssuesModalVisible(true);
    } catch (error) {
      console.error('[ManagePlayers] Failed to load issues:', error);
      message.error('Failed to load players with issues');
    } finally {
      setLoading(false);
    }
  };

  // Open merge modal - Backend hỗ trợ merge nhiều players vào 1 target
  const handleOpenMergeModal = () => {
    if (selectedRows.length < 2) {
      message.warning('Please select at least 2 players to merge');
      return;
    }
    const selectedPlayers = players.filter(p => selectedRows.includes(p.id));
    setMergeTarget(selectedPlayers[0]);
    setMergeSources(selectedPlayers.slice(1));
    setMergeConfirmText('');
    
    // Check similarity - nếu merge nhiều thì cảnh báo nếu có player không tương đồng
    const target = selectedPlayers[0];
    const hasNonSimilar = selectedPlayers.slice(1).some(source => !checkPlayerSimilarity(target, source));
    setShowMergeWarning(hasNonSimilar);
    
    setIsMergeModalVisible(true);
  };

  // Tính độ tương đồng giữa 2 chuỗi (Levenshtein-based)
  const calculateSimilarity = (str1, str2) => {
    if (!str1 || !str2) return 0;
    str1 = str1.toLowerCase().trim();
    str2 = str2.toLowerCase().trim();
    
    if (str1 === str2) return 1;
    
    // Simple word overlap check
    const words1 = str1.split(/\s+/);
    const words2 = str2.split(/\s+/);
    const commonWords = words1.filter(w => words2.includes(w));
    const totalWords = Math.max(words1.length, words2.length);
    
    return commonWords.length / totalWords;
  };

  // Kiểm tra độ tương đồng giữa 2 player
  const checkPlayerSimilarity = (player1, player2) => {
    const nameSimilarity = calculateSimilarity(
      player1.fullName || player1.nickname || '', 
      player2.fullName || player2.nickname || ''
    );
    const emailSimilarity = calculateSimilarity(
      player1.email || '', 
      player2.email || ''
    );
    
    // Nếu tên hoặc email giống nhau >= 50% thì coi là tương đồng
    return nameSimilarity >= 0.5 || emailSimilarity >= 0.5;
  };

  // Confirm merge
  const handleConfirmMerge = async () => {
    if (!mergeTarget || mergeSources.length === 0) {
      message.warning('Please select target and source players');
      return;
    }

    // Nếu có cảnh báo, yêu cầu gõ CONFIRM
    if (showMergeWarning && mergeConfirmText !== 'CONFIRM') {
      message.error('Please type "CONFIRM" to proceed with merge');
      return;
    }

    const sourceNames = mergeSources.map(s => s.fullName || s.nickname || `ID: ${s.id}`).join(', ');
    const sourceCount = mergeSources.length;

    Modal.confirm({
      title: showMergeWarning ? '⚠️ HIGH RISK MERGE' : 'Confirm Merge Players',
      icon: <ExclamationCircleOutlined style={{ color: showMergeWarning ? '#ff4d4f' : undefined }} />,
      content: (
        <div>
          {showMergeWarning && (
            <Alert 
              message="WARNING: Some players appear to be DIFFERENT people!" 
              description="Their names and emails do not match. Merging them will combine their tournament history, which may cause data integrity issues."
              type="error" 
              showIcon 
              style={{ marginBottom: 16 }}
            />
          )}
          <p><strong>Merge Summary:</strong></p>
          <ul>
            <li><Text type="success">Target (Keep):</Text> <strong>{mergeTarget.fullName || mergeTarget.nickname}</strong> (ID: {mergeTarget.id})</li>
            <li><Text type="danger">Source(s) (Delete):</Text> {sourceCount} player(s) - {sourceNames}</li>
          </ul>
          <p><strong>What will happen:</strong></p>
          <ul>
            <li>All tournament history from {sourceCount} source player(s) will be transferred to target</li>
            <li>Missing data (phone, skill level, etc.) will be filled from sources</li>
            <li>{sourceCount} source player(s) will be <Text type="danger">permanently deleted</Text></li>
          </ul>
          <Alert 
            message="This action CANNOT be undone!" 
            type="warning" 
            showIcon 
          />
        </div>
      ),
      okText: showMergeWarning ? 'I Understand, Merge Anyway' : 'Yes, Merge',
      okType: 'danger',
      cancelText: 'Cancel',
      width: 600,
      onOk: async () => {
        try {
          setMergeLoading(true);
          // Backend nhận array sourcePlayerIds
          const sourceIds = mergeSources.map(s => s.id);
          await adminService.mergePlayers(mergeTarget.id, sourceIds);
          message.success(`Successfully merged ${sourceCount + 1} players into 1!`);
          setIsMergeModalVisible(false);
          setSelectedRows([]);
          setMergeTarget(null);
          setMergeSources([]);
          setMergeConfirmText('');
          setShowMergeWarning(false);
          fetchPlayers();
        } catch (error) {
          const errorMsg = error.response?.data?.message || 'Failed to merge players';
          message.error(errorMsg);
        } finally {
          setMergeLoading(false);
        }
      },
    });
  };

  // Export players - theo đúng API params
  const handleExport = async (includeTournamentHistory = false) => {
    try {
      const params = {
        includeTournamentHistory,
        format: 'csv',
      };
      
      if (searchName) params.searchName = searchName;
      if (selectedCountry !== 'all') params.country = selectedCountry;
      if (hasEmail !== 'all') params.hasEmail = hasEmail === 'true';
      if (hasPhone !== 'all') params.hasPhone = hasPhone === 'true';

      const blob = await adminService.exportPlayers(params);

      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `players_${includeTournamentHistory ? 'with_history_' : ''}${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
      message.success('Players exported successfully!');
    } catch (error) {
      message.error('Failed to export players');
    }
  };

  // Issue type options
  const issueTypes = [
    { key: 'missing-email', label: 'Missing Email', icon: <MailOutlined /> },
    { key: 'missing-phone', label: 'Missing Phone', icon: <PhoneOutlined /> },
    { key: 'missing-skill', label: 'Missing Skill Level', icon: <StarOutlined /> },
    { key: 'inactive-1y', label: 'Inactive (1 Year)', icon: <CloseCircleOutlined /> },
    { key: 'never-played', label: 'Never Played', icon: <TrophyOutlined /> },
    { key: 'invalid-email', label: 'Invalid Email', icon: <WarningOutlined /> },
    { key: 'invalid-phone', label: 'Invalid Phone', icon: <WarningOutlined /> },
    { key: 'potential-duplicates', label: 'Potential Duplicates', icon: <MergeCellsOutlined /> },
  ];

  // Table columns
  const columns = [
    {
      title: 'Player',
      dataIndex: 'fullName',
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
      ) : <Tag color="default">N/A</Tag>,
    },
    {
      title: 'Contact',
      key: 'contact',
      width: 150,
      render: (_, record) => (
        <Space direction="vertical" size={0}>
          {record.email ? (
            <Text style={{ fontSize: '12px' }}>
              <MailOutlined /> {record.email.length > 20 ? record.email.substring(0, 20) + '...' : record.email}
            </Text>
          ) : (
            <Text type="secondary" style={{ fontSize: '12px' }}>
              <MailOutlined /> No email
            </Text>
          )}
          {record.phone ? (
            <Text style={{ fontSize: '12px' }}>
              <PhoneOutlined /> {record.phone}
            </Text>
          ) : (
            <Text type="secondary" style={{ fontSize: '12px' }}>
              <PhoneOutlined /> No phone
            </Text>
          )}
        </Space>
      ),
    },
    {
      title: 'Tournaments',
      dataIndex: 'tournamentCount',
      key: 'tournamentCount',
      width: 100,
      render: (count) => (
        <Space>
          <TrophyOutlined />
          <span>{count || 0}</span>
        </Space>
      ),
    },
    {
      title: 'Created',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 100,
      render: (date) => date ? new Date(date).toLocaleDateString() : '-',
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 80,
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

        return (
          <Dropdown menu={{ items: menuItems }} trigger={['click']}>
            <Button icon={<MoreOutlined />} />
          </Dropdown>
        );
      },
    },
  ];

  // Tab items
  const tabItems = [
    {
      key: 'players',
      label: (
        <span>
          <TeamOutlined />
          All Players
        </span>
      ),
    },
    {
      key: 'statistics',
      label: (
        <span>
          <FileSearchOutlined />
          Statistics
        </span>
      ),
    },
    {
      key: 'issues',
      label: (
        <span>
          <WarningOutlined />
          Data Issues
        </span>
      ),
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
          <Space>
            {selectedRows.length >= 2 && (
              <Button 
                type="primary"
                danger
                icon={<MergeCellsOutlined />}
                onClick={handleOpenMergeModal}
              >
                Merge {selectedRows.length} Players
              </Button>
            )}
            {selectedRows.length === 1 && (
              <Text type="secondary">
                Select at least 1 more player to merge ({selectedRows.length} selected)
              </Text>
            )}
            <Dropdown
              menu={{
                items: [
                  { key: 'simple', label: 'Export (Simple)', onClick: () => handleExport(false) },
                  { key: 'full', label: 'Export with Tournament History', onClick: () => handleExport(true) },
                ]
              }}
            >
              <Button icon={<DownloadOutlined />}>
                Export CSV
              </Button>
            </Dropdown>
          </Space>
        </div>

        {/* Tabs */}
        <Card>
          <Tabs 
            activeKey={activeTab} 
            onChange={setActiveTab}
            items={tabItems}
          />

          {/* Players Tab */}
          {activeTab === 'players' && (
            <>
              {/* Filters */}
              <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
                <Col xs={24} sm={12} md={6}>
                  <Input
                    placeholder="Search by name, email, phone..."
                    prefix={<SearchOutlined />}
                    value={searchName}
                    onChange={(e) => handleSearch(e.target.value)}
                    allowClear
                  />
                </Col>
                <Col xs={12} sm={6} md={4}>
                  <Select
                    style={{ width: '100%' }}
                    placeholder="Has Email"
                    value={hasEmail}
                    onChange={handleHasEmailFilter}
                  >
                    <Option value="all">Email Status</Option>
                    <Option value="true">Has Email</Option>
                    <Option value="false">No Email</Option>
                  </Select>
                </Col>
                <Col xs={12} sm={6} md={4}>
                  <Select
                    style={{ width: '100%' }}
                    placeholder="Has Phone"
                    value={hasPhone}
                    onChange={handleHasPhoneFilter}
                  >
                    <Option value="all">Phone Status</Option>
                    <Option value="true">Has Phone</Option>
                    <Option value="false">No Phone</Option>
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
                <Col xs={12} sm={6} md={3}>
                  <Button onClick={handleClearFilters} icon={<FilterOutlined />}>
                    Clear
                  </Button>
                </Col>
              </Row>

              {/* Table */}
              <Table
                columns={columns}
                dataSource={players}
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
                  showTotal: (total) => `Total ${total} players`,
                  onChange: (page, size) => {
                    setCurrentPage(page);
                    setPageSize(size);
                  },
                }}
                scroll={{ x: 1000 }}
              />
            </>
          )}

          {/* Statistics Tab */}
          {activeTab === 'statistics' && (
            <div style={{ padding: '16px 0' }}>
              {statistics ? (
                <>
                  <Row gutter={[16, 16]}>
                    <Col xs={12} sm={6}>
                      <Card>
                        <Statistic 
                          title="Total Players" 
                          value={statistics.totalPlayers || 0}
                          prefix={<TeamOutlined />}
                        />
                      </Card>
                    </Col>
                    <Col xs={12} sm={6}>
                      <Card>
                        <Statistic 
                          title="Claimed Players" 
                          value={statistics.claimedPlayers || 0}
                          valueStyle={{ color: '#52c41a' }}
                          prefix={<CheckCircleOutlined />}
                        />
                      </Card>
                    </Col>
                    <Col xs={12} sm={6}>
                      <Card>
                        <Statistic 
                          title="Unclaimed Players" 
                          value={statistics.unclaimedPlayers || 0}
                          valueStyle={{ color: '#faad14' }}
                          prefix={<CloseCircleOutlined />}
                        />
                      </Card>
                    </Col>
                    <Col xs={12} sm={6}>
                      <Card>
                        <Statistic 
                          title="Active (30 days)" 
                          value={statistics.activePlayersLast30Days || 0}
                          valueStyle={{ color: '#1890ff' }}
                          prefix={<TrophyOutlined />}
                        />
                      </Card>
                    </Col>
                  </Row>

                  <Row gutter={[16, 16]} style={{ marginTop: 24 }}>
                    <Col xs={24} md={12}>
                      <Card title="Players Created (Recent)">
                        <Space direction="vertical" style={{ width: '100%' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                            <Text>Today:</Text>
                            <Badge count={statistics.playersCreatedToday || 0} showZero style={{ backgroundColor: '#52c41a' }} />
                          </div>
                          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                            <Text>Last 7 days:</Text>
                            <Badge count={statistics.playersCreatedLast7Days || 0} showZero style={{ backgroundColor: '#1890ff' }} />
                          </div>
                          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                            <Text>Last 30 days:</Text>
                            <Badge count={statistics.playersCreatedLast30Days || 0} showZero style={{ backgroundColor: '#722ed1' }} />
                          </div>
                        </Space>
                      </Card>
                    </Col>
                    <Col xs={24} md={12}>
                      <Card title="Tournament Participation">
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
                          <Text>With Tournaments:</Text>
                          <Text strong>{statistics.playersWithTournaments || 0}</Text>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                          <Text>Without Tournaments:</Text>
                          <Text strong>{statistics.playersWithoutTournaments || 0}</Text>
                        </div>
                        {statistics.totalPlayers > 0 && (
                          <Progress 
                            percent={Math.round((statistics.playersWithTournaments / statistics.totalPlayers) * 100)} 
                            status="active"
                            format={(percent) => `${percent}% participated`}
                            style={{ marginTop: 16 }}
                          />
                        )}
                      </Card>
                    </Col>
                  </Row>

                  {/* Skill Level Distribution */}
                  {statistics.skillLevelDistribution && statistics.skillLevelDistribution.length > 0 && (
                    <Card title="Skill Level Distribution" style={{ marginTop: 24 }}>
                      <Row gutter={[8, 8]}>
                        {statistics.skillLevelDistribution.map((item, index) => (
                          <Col key={item.skillLevel || index} xs={12} sm={8} md={4}>
                            <Card size="small">
                              <Statistic 
                                title={item.skillLevel ? `Level ${item.skillLevel}` : 'No Level'} 
                                value={item.count}
                                suffix={<Text type="secondary" style={{ fontSize: 12 }}>({item.percentage}%)</Text>}
                                valueStyle={{ fontSize: 20 }}
                              />
                            </Card>
                          </Col>
                        ))}
                      </Row>
                    </Card>
                  )}

                  {/* Top Countries */}
                  {statistics.topCountries && statistics.topCountries.length > 0 && (
                    <Row gutter={[16, 16]} style={{ marginTop: 24 }}>
                      <Col xs={24} md={12}>
                        <Card title={<><GlobalOutlined /> Top Countries</>}>
                          <List
                            size="small"
                            dataSource={statistics.topCountries}
                            renderItem={(item, index) => (
                              <List.Item>
                                <Space>
                                  <Badge count={index + 1} style={{ backgroundColor: index === 0 ? '#faad14' : index === 1 ? '#8c8c8c' : '#cd7f32' }} />
                                  <CountryFlag countryCode={item.location} size="small" />
                                  <Text>{item.location}</Text>
                                </Space>
                                <Space>
                                  <Text strong>{item.count}</Text>
                                  <Text type="secondary">({item.percentage}%)</Text>
                                </Space>
                              </List.Item>
                            )}
                          />
                        </Card>
                      </Col>
                      <Col xs={24} md={12}>
                        <Card title="Top Cities">
                          <List
                            size="small"
                            dataSource={statistics.topCities || []}
                            renderItem={(item, index) => (
                              <List.Item>
                                <Space>
                                  <Badge count={index + 1} style={{ backgroundColor: index === 0 ? '#faad14' : index === 1 ? '#8c8c8c' : '#cd7f32' }} />
                                  <Text>{item.location || 'Unknown'}</Text>
                                </Space>
                                <Space>
                                  <Text strong>{item.count}</Text>
                                  <Text type="secondary">({item.percentage}%)</Text>
                                </Space>
                              </List.Item>
                            )}
                          />
                        </Card>
                      </Col>
                    </Row>
                  )}

                  {/* Monthly Growth Chart */}
                  {statistics.monthlyGrowth && statistics.monthlyGrowth.length > 0 && (
                    <Card title="Monthly Growth" style={{ marginTop: 24 }}>
                      <ResponsiveContainer width="100%" height={300}>
                        <LineChart data={statistics.monthlyGrowth.filter(item => item.totalUsers > 0 || item.newPlayers > 0)}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis 
                            dataKey="monthName" 
                            angle={-45}
                            textAnchor="end"
                            height={80}
                          />
                          <YAxis />
                          <Tooltip 
                            formatter={(value) => value}
                            labelFormatter={(label) => `Month: ${label}`}
                          />
                          <Legend />
                          <Line 
                            type="monotone" 
                            dataKey="newPlayers" 
                            stroke="#1890ff" 
                            name="New Players"
                            strokeWidth={2}
                            dot={{ r: 4 }}
                          />
                          <Line 
                            type="monotone" 
                            dataKey="totalPlayers" 
                            stroke="#52c41a" 
                            name="Total Players"
                            strokeWidth={2}
                            dot={{ r: 4 }}
                          />
                        </LineChart>
                      </ResponsiveContainer>
                    </Card>
                  )}
                </>
              ) : (
                <div style={{ textAlign: 'center', padding: '40px' }}>
                  <Text type="secondary">Loading statistics...</Text>
                </div>
              )}
            </div>
          )}

          {/* Data Issues Tab */}
          {activeTab === 'issues' && (
            <div style={{ padding: '16px 0' }}>
              {/* Data Quality Overview */}
              {dataQuality ? (
                <>
                  <Row gutter={[16, 16]}>
                    <Col xs={12} sm={6}>
                      <Card>
                        <Statistic 
                          title="Total Players" 
                          value={dataQuality.overview?.totalPlayers || 0}
                          prefix={<TeamOutlined />}
                        />
                      </Card>
                    </Col>
                  </Row>

                  {/* Issues Breakdown */}
                  <Card title="Issues Breakdown" style={{ marginTop: 24 }}>
                    <Row gutter={[16, 16]}>
                      <Col xs={12} sm={8} md={6}>
                        <Card size="small" hoverable onClick={() => handleViewIssues('missing-email')} style={{ cursor: 'pointer' }}>
                          <Statistic title={<><MailOutlined /> Missing Email</>} value={dataQuality.issues?.missingEmail || 0} valueStyle={{ color: '#faad14' }} />
                        </Card>
                      </Col>
                      <Col xs={12} sm={8} md={6}>
                        <Card size="small" hoverable onClick={() => handleViewIssues('missing-phone')} style={{ cursor: 'pointer' }}>
                          <Statistic title={<><PhoneOutlined /> Missing Phone</>} value={dataQuality.issues?.missingPhone || 0} valueStyle={{ color: '#faad14' }} />
                        </Card>
                      </Col>
                      <Col xs={12} sm={8} md={6}>
                        <Card size="small" hoverable onClick={() => handleViewIssues('missing-skill')} style={{ cursor: 'pointer' }}>
                          <Statistic title={<><StarOutlined /> Missing Skill</>} value={dataQuality.issues?.missingSkillLevel || 0} valueStyle={{ color: '#faad14' }} />
                        </Card>
                      </Col>
                      <Col xs={12} sm={8} md={6}>
                        <Card size="small" hoverable onClick={() => handleViewIssues('never-played')} style={{ cursor: 'pointer' }}>
                          <Statistic title={<><TrophyOutlined /> Never Played</>} value={dataQuality.issues?.neverPlayedTournament || 0} valueStyle={{ color: '#faad14' }} />
                        </Card>
                      </Col>
                      <Col xs={12} sm={8} md={6}>
                        <Card size="small" hoverable onClick={() => handleViewIssues('invalid-email')} style={{ cursor: 'pointer' }}>
                          <Statistic title="Invalid Email" value={dataQuality.issues?.invalidEmail || 0} valueStyle={{ color: '#ff4d4f' }} />
                        </Card>
                      </Col>
                      <Col xs={12} sm={8} md={6}>
                        <Card size="small" hoverable onClick={() => handleViewIssues('invalid-phone')} style={{ cursor: 'pointer' }}>
                          <Statistic title="Invalid Phone" value={dataQuality.issues?.invalidPhone || 0} valueStyle={{ color: '#ff4d4f' }} />
                        </Card>
                      </Col>
                      <Col xs={12} sm={8} md={6}>
                        <Card size="small" hoverable onClick={() => handleViewIssues('inactive-1y')} style={{ cursor: 'pointer' }}>
                          <Statistic title="Inactive (1 year)" value={dataQuality.issues?.inactivePlayers || 0} valueStyle={{ color: '#faad14' }} />
                        </Card>
                      </Col>
                      <Col xs={12} sm={8} md={6}>
                        <Card size="small" hoverable onClick={() => handleViewIssues('potential-duplicates')} style={{ cursor: 'pointer' }}>
                          <Statistic 
                            title="Potential Duplicates" 
                            value={issuesCount['potential-duplicates'] || (dataQuality.issues?.potentialDuplicates ?? 0)}
                            valueStyle={{ color: '#ff4d4f' }} 
                          />
                        </Card>
                      </Col>
                    </Row>
                  </Card>

                  {/* Generated At */}
                  {dataQuality.generatedAt && (
                    <Text type="secondary" style={{ display: 'block', marginTop: 16, textAlign: 'right' }}>
                      Report generated: {new Date(dataQuality.generatedAt).toLocaleString()}
                    </Text>
                  )}
                </>
              ) : (
                <div style={{ textAlign: 'center', padding: '40px' }}>
                  <Button type="primary" onClick={handleViewDataQuality} loading={loading}>
                    Load Data Quality Report
                  </Button>
                </div>
              )}
            </div>
          )}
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
                  src={selectedPlayer.linkedUserAvatar}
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
                <Descriptions.Item label="Nickname">
                  {selectedPlayer.nickname || '-'}
                </Descriptions.Item>
                <Descriptions.Item label={<><GlobalOutlined /> Country</>}>
                  {selectedPlayer.country || '-'}
                </Descriptions.Item>
                <Descriptions.Item label="City">
                  {selectedPlayer.city || '-'}
                </Descriptions.Item>
                <Descriptions.Item label="Skill Level">
                  {selectedPlayer.skillLevel || '-'}
                </Descriptions.Item>
                <Descriptions.Item label="Created At">
                  {selectedPlayer.createdAt ? new Date(selectedPlayer.createdAt).toLocaleString() : '-'}
                </Descriptions.Item>
                
                {/* Linked User Info */}
                {selectedPlayer.linkedUserId && (
                  <>
                    <Descriptions.Item label="Linked User ID">
                      <Tag color="blue">{selectedPlayer.linkedUserId}</Tag>
                    </Descriptions.Item>
                    <Descriptions.Item label="Linked User Email">
                      {selectedPlayer.linkedUserEmail || '-'}
                    </Descriptions.Item>
                  </>
                )}

                {/* Tournament Statistics */}
                {selectedPlayer.tournamentStats && (
                  <>
                    <Descriptions.Item label={<><TrophyOutlined /> Total Tournaments</>}>
                      {selectedPlayer.tournamentStats.totalTournaments || 0}
                    </Descriptions.Item>
                    <Descriptions.Item label="Completed Tournaments">
                      {selectedPlayer.tournamentStats.completedTournaments || 0}
                    </Descriptions.Item>
                    <Descriptions.Item label="Active Tournaments">
                      {selectedPlayer.tournamentStats.activeTournaments || 0}
                    </Descriptions.Item>
                    {selectedPlayer.tournamentStats.firstTournamentDate && selectedPlayer.tournamentStats.firstTournamentDate !== '0001-01-01T00:00:00' && (
                      <Descriptions.Item label="First Tournament">
                        {new Date(selectedPlayer.tournamentStats.firstTournamentDate).toLocaleDateString()}
                      </Descriptions.Item>
                    )}
                    {selectedPlayer.tournamentStats.lastTournamentDate && selectedPlayer.tournamentStats.lastTournamentDate !== '0001-01-01T00:00:00' && (
                      <Descriptions.Item label="Last Tournament">
                        {new Date(selectedPlayer.tournamentStats.lastTournamentDate).toLocaleDateString()}
                      </Descriptions.Item>
                    )}
                  </>
                )}

                {/* Recent Tournaments */}
                {selectedPlayer.recentTournaments && selectedPlayer.recentTournaments.length > 0 && (
                  <Descriptions.Item label={<><TrophyOutlined /> Recent Tournaments</>}>
                    <List
                      size="small"
                      dataSource={selectedPlayer.recentTournaments}
                      renderItem={item => (
                        <List.Item>
                          <Text>{item.tournamentName || item.name}</Text>
                          <Text type="secondary" style={{ marginLeft: 8 }}>
                            {item.date ? new Date(item.date).toLocaleDateString() : ''}
                          </Text>
                        </List.Item>
                      )}
                    />
                  </Descriptions.Item>
                )}

                {/* Data Quality Issues */}
                {selectedPlayer.dataIssues && selectedPlayer.dataIssues.length > 0 && (
                  <Descriptions.Item label={<><WarningOutlined /> Data Quality Issues</>}>
                    <Space wrap>
                      {selectedPlayer.dataIssues.map((issue, idx) => (
                        <Tag key={idx} color="warning">{issue}</Tag>
                      ))}
                    </Space>
                  </Descriptions.Item>
                )}
              </Descriptions>
            </div>
          )}
        </Modal>

        {/* Merge Players Modal */}
        <Modal
          title={<><MergeCellsOutlined /> Merge {selectedRows.length} Players {showMergeWarning && <Tag color="error">HIGH RISK</Tag>}</>}
          open={isMergeModalVisible}
          onCancel={() => {
            setIsMergeModalVisible(false);
            setMergeTarget(null);
            setMergeSources([]);
            setMergeConfirmText('');
            setShowMergeWarning(false);
          }}
          onOk={handleConfirmMerge}
          confirmLoading={mergeLoading}
          okText="Merge Players"
          okType="danger"
          okButtonProps={{ 
            disabled: showMergeWarning && mergeConfirmText !== 'CONFIRM' 
          }}
          width={750}
        >
          {/* Warning Alert when players don't match */}
          {showMergeWarning && (
            <Alert
              message="⚠️ HIGH RISK: Some Players Appear to be DIFFERENT People!"
              description={
                <div>
                  <p>The names and emails of some selected players are <strong>significantly different</strong>.</p>
                  <p>Merging them will:</p>
                  <ul>
                    <li>Combine their tournament history (may cause incorrect data)</li>
                    <li>Use Target's info, discard Sources' info</li>
                    <li>Delete all source players permanently</li>
                  </ul>
                </div>
              }
              type="error"
              showIcon
              icon={<WarningOutlined />}
              style={{ marginBottom: 16 }}
            />
          )}

          <Alert
            message="Select Target Player"
            description="The target player will be kept. All tournament history from source players will be merged into the target. Source players will be deleted."
            type="info"
            showIcon
            style={{ marginBottom: 16 }}
          />

          {/* Select Target */}
          <div style={{ marginBottom: 16 }}>
            <Text strong>Choose Target Player (will be kept):</Text>
            <Select
              style={{ width: '100%', marginTop: 8 }}
              value={mergeTarget?.id}
              onChange={(value) => {
                const allPlayers = [...(mergeTarget ? [mergeTarget] : []), ...mergeSources];
                const newTarget = allPlayers.find(p => p.id === value);
                const newSources = allPlayers.filter(p => p.id !== value);
                setMergeTarget(newTarget);
                setMergeSources(newSources);
                
                // Re-check similarity
                if (newTarget && newSources.length > 0) {
                  const hasNonSimilar = newSources.some(source => !checkPlayerSimilarity(newTarget, source));
                  setShowMergeWarning(hasNonSimilar);
                }
              }}
            >
              {mergeTarget && (
                <Option value={mergeTarget.id}>
                  <Space>
                    <Tag color="green">TARGET</Tag>
                    <CountryFlag countryCode={mergeTarget.country} size="small" />
                    {mergeTarget.fullName || mergeTarget.nickname} 
                    <Text type="secondary">(ID: {mergeTarget.id})</Text>
                  </Space>
                </Option>
              )}
              {mergeSources.map(p => (
                <Option key={p.id} value={p.id}>
                  <Space>
                    <Tag color="red">SOURCE</Tag>
                    <CountryFlag countryCode={p.country} size="small" />
                    {p.fullName || p.nickname}
                    <Text type="secondary">(ID: {p.id})</Text>
                  </Space>
                </Option>
              ))}
            </Select>
          </div>

          {/* Players Comparison Table */}
          {mergeTarget && mergeSources.length > 0 && (
            <div style={{ marginBottom: 16 }}>
              <Text strong style={{ display: 'block', marginBottom: 8 }}>Players to Merge:</Text>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ background: '#f5f5f5' }}>
                    <th style={{ padding: 10, border: '1px solid #d9d9d9', textAlign: 'left', width: 80 }}>Role</th>
                    <th style={{ padding: 10, border: '1px solid #d9d9d9', textAlign: 'left' }}>Name</th>
                    <th style={{ padding: 10, border: '1px solid #d9d9d9', textAlign: 'left' }}>Email</th>
                    <th style={{ padding: 10, border: '1px solid #d9d9d9', textAlign: 'center', width: 80 }}>Tournaments</th>
                    <th style={{ padding: 10, border: '1px solid #d9d9d9', textAlign: 'center', width: 100 }}>Similarity</th>
                  </tr>
                </thead>
                <tbody>
                  {/* Target Row */}
                  <tr style={{ background: '#f6ffed' }}>
                    <td style={{ padding: 8, border: '1px solid #d9d9d9' }}>
                      <Tag color="green">🎯 TARGET</Tag>
                    </td>
                    <td style={{ padding: 8, border: '1px solid #d9d9d9', fontWeight: 500 }}>
                      <Space>
                        <CountryFlag countryCode={mergeTarget.country} size="small" />
                        {mergeTarget.fullName || mergeTarget.nickname || '-'}
                      </Space>
                    </td>
                    <td style={{ padding: 8, border: '1px solid #d9d9d9' }}>
                      {mergeTarget.email || <Text type="secondary">No email</Text>}
                    </td>
                    <td style={{ padding: 8, border: '1px solid #d9d9d9', textAlign: 'center' }}>
                      <Badge count={mergeTarget.tournamentCount || 0} showZero style={{ backgroundColor: '#52c41a' }} />
                    </td>
                    <td style={{ padding: 8, border: '1px solid #d9d9d9', textAlign: 'center' }}>
                      <Tag color="blue">Reference</Tag>
                    </td>
                  </tr>
                  {/* Source Rows */}
                  {mergeSources.map((source, index) => {
                    const isSimilar = checkPlayerSimilarity(mergeTarget, source);
                    const nameSimilarity = Math.round(calculateSimilarity(
                      mergeTarget.fullName || mergeTarget.nickname || '',
                      source.fullName || source.nickname || ''
                    ) * 100);
                    return (
                      <tr key={source.id} style={{ background: isSimilar ? '#fff' : '#fff2f0' }}>
                        <td style={{ padding: 8, border: '1px solid #d9d9d9' }}>
                          <Tag color="red">❌ SOURCE {index + 1}</Tag>
                        </td>
                        <td style={{ padding: 8, border: '1px solid #d9d9d9', textDecoration: 'line-through', color: '#ff4d4f' }}>
                          <Space>
                            <CountryFlag countryCode={source.country} size="small" />
                            {source.fullName || source.nickname || '-'}
                          </Space>
                        </td>
                        <td style={{ padding: 8, border: '1px solid #d9d9d9', textDecoration: 'line-through', color: '#ff4d4f' }}>
                          {source.email || <Text type="secondary">No email</Text>}
                        </td>
                        <td style={{ padding: 8, border: '1px solid #d9d9d9', textAlign: 'center' }}>
                          <Badge count={source.tournamentCount || 0} showZero style={{ backgroundColor: '#1890ff' }} />
                        </td>
                        <td style={{ padding: 8, border: '1px solid #d9d9d9', textAlign: 'center' }}>
                          {isSimilar ? (
                            <Tag color="success">{nameSimilarity}% ✓</Tag>
                          ) : (
                            <Tag color="error">{nameSimilarity}% ⚠</Tag>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                  {/* Summary Row */}
                  <tr style={{ background: '#e6f7ff' }}>
                    <td colSpan={3} style={{ padding: 8, border: '1px solid #d9d9d9', fontWeight: 500 }}>
                      <Text strong>Result after merge:</Text>
                    </td>
                    <td style={{ padding: 8, border: '1px solid #d9d9d9', textAlign: 'center' }}>
                      <Badge 
                        count={(mergeTarget.tournamentCount || 0) + mergeSources.reduce((sum, s) => sum + (s.tournamentCount || 0), 0)} 
                        showZero 
                        style={{ backgroundColor: '#722ed1' }} 
                      />
                    </td>
                    <td style={{ padding: 8, border: '1px solid #d9d9d9', textAlign: 'center' }}>
                      <Text type="secondary">{mergeSources.length + 1} → 1</Text>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          )}

          {/* Confirmation Input for High-Risk Merge */}
          {showMergeWarning && (
            <div style={{ marginTop: 16, padding: 16, background: '#fff2f0', borderRadius: 8, border: '1px solid #ffccc7' }}>
              <Text strong style={{ color: '#ff4d4f', display: 'block', marginBottom: 8 }}>
                ⚠️ To proceed with this high-risk merge, type "CONFIRM" below:
              </Text>
              <Input
                placeholder="Type CONFIRM to enable merge button"
                value={mergeConfirmText}
                onChange={(e) => setMergeConfirmText(e.target.value.toUpperCase())}
                status={mergeConfirmText && mergeConfirmText !== 'CONFIRM' ? 'error' : undefined}
              />
              {mergeConfirmText === 'CONFIRM' && (
                <Text type="success" style={{ display: 'block', marginTop: 8 }}>
                  ✓ Confirmation accepted. You can now click "Merge Players".
                </Text>
              )}
            </div>
          )}
        </Modal>

        {/* Data Quality Report Modal */}
        <Modal
          title="Data Quality Report"
          open={isDataQualityModalVisible}
          onCancel={() => setIsDataQualityModalVisible(false)}
          footer={[
            <Button key="close" onClick={() => setIsDataQualityModalVisible(false)}>
              Close
            </Button>,
          ]}
          width={800}
        >
          {dataQuality ? (
            <div>
              {dataQuality.overview && (
                <Card title="Overview" style={{ marginBottom: 16 }}>
                  <Row gutter={16}>
                    <Col span={8}>
                      <Statistic title="Total Players" value={dataQuality.overview.totalPlayers || 0} />
                    </Col>
                    <Col span={8}>
                      <Statistic 
                        title="Complete Records" 
                        value={dataQuality.overview.completeRecords || 0}
                        valueStyle={{ color: '#52c41a' }}
                      />
                    </Col>
                    <Col span={8}>
                      <Statistic 
                        title="Incomplete Records" 
                        value={dataQuality.overview.incompleteRecords || 0}
                        valueStyle={{ color: '#ff4d4f' }}
                      />
                    </Col>
                  </Row>
                </Card>
              )}

              {dataQuality.issuesBreakdown && (
                <Card title="Issues Breakdown">
                  <List
                    dataSource={Object.entries(dataQuality.issuesBreakdown)}
                    renderItem={([key, value]) => (
                      <List.Item>
                        <Text>{key.replace(/([A-Z])/g, ' $1').trim()}:</Text>
                        <Badge count={value} showZero style={{ marginLeft: 8 }} />
                      </List.Item>
                    )}
                  />
                </Card>
              )}
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '40px' }}>
              <Text type="secondary">Loading data quality report...</Text>
            </div>
          )}
        </Modal>

        {/* Issues Modal */}
        <Modal
          title={`Players with Issue: ${issueTypes.find(i => i.key === selectedIssueType)?.label}`}
          open={isIssuesModalVisible}
          onCancel={() => setIsIssuesModalVisible(false)}
          footer={[
            <Button key="close" onClick={() => setIsIssuesModalVisible(false)}>
              Close
            </Button>,
          ]}
          width={800}
        >
          {issuesData ? (
            <>
              <Alert 
                message={`Found ${issuesData.totalCount || issuesData.players?.length || 0} players with this issue`}
                type="info"
                style={{ marginBottom: 16 }}
              />
              <Table
                dataSource={issuesData.players || issuesData.items || issuesData || []}
                rowKey="id"
                size="small"
                pagination={{ pageSize: 10 }}
                columns={[
                  {
                    title: 'ID',
                    dataIndex: 'id',
                    width: 60,
                  },
                  {
                    title: 'Name',
                    dataIndex: 'fullName',
                    render: (text, record) => text || record.nickname || '-',
                  },
                  {
                    title: 'Email',
                    dataIndex: 'email',
                    render: (text) => text || '-',
                  },
                  {
                    title: 'Phone',
                    dataIndex: 'phone',
                    render: (text) => text || '-',
                  },
                  {
                    title: 'Skill',
                    dataIndex: 'skillLevel',
                    width: 60,
                    render: (level) => level || '-',
                  },
                ]}
              />
            </>
          ) : (
            <div style={{ textAlign: 'center', padding: '40px' }}>
              <Text type="secondary">Loading...</Text>
            </div>
          )}
        </Modal>
      </div>
    </AdminLayout>
  );
};

export default ManagePlayers;
