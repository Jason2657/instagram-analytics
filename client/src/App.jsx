import { useState } from 'react';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';

const COLORS = ['#e1306c', '#f77737', '#fcaf45', '#5851db', '#405de6', '#833ab4'];

function App() {
  const [data, setData] = useState(null);
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [selectedPost, setSelectedPost] = useState(null);
  const [sortBy, setSortBy] = useState('engagement');

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
  };

  const handleUpload = async () => {
    if (!file) return;

    setLoading(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await fetch('http://localhost:3001/api/upload', {
        method: 'POST',
        body: formData,
      });
      const result = await response.json();
      setData(result.data);
    } catch (error) {
      console.error('Upload failed:', error);
    } finally {
      setLoading(false);
    }
  };

  // Calculate summary stats
  const getSummaryStats = () => {
    if (!data) return null;

    const totalPosts = data.length;
    const totalReach = data.reduce((sum, row) => sum + (row.reach || 0), 0);
    const totalEngagement = data.reduce(
      (sum, row) => sum + (row.likes || 0) + (row.comments || 0),
      0
    );
    const avgEngagementRate =
      data.reduce((sum, row) => sum + (row.engagement_rate || 0), 0) / data.length;
    const totalFollowersGained = data.reduce(
      (sum, row) => sum + (row.followers_gained || 0),
      0
    );

    return {
      totalPosts,
      totalReach,
      totalEngagement,
      avgEngagementRate: avgEngagementRate.toFixed(2),
      totalFollowersGained,
    };
  };

  // Process data for line chart - engagement rate over time
  const getChartData = () => {
    if (!data) return [];

    const byDate = {};
    data.forEach((row) => {
      const date = row.upload_date?.split(' ')[0];
      if (!date) return;

      if (!byDate[date]) {
        byDate[date] = { total: 0, count: 0 };
      }
      byDate[date].total += row.engagement_rate || 0;
      byDate[date].count += 1;
    });

    return Object.entries(byDate)
      .map(([date, { total, count }]) => ({
        date,
        avgEngagementRate: parseFloat((total / count).toFixed(2)),
      }))
      .sort((a, b) => new Date(a.date) - new Date(b.date));
  };

  // Performance by Media Type - answers "What format works?"
  const getMediaTypePerformance = () => {
    if (!data) return [];

    const byType = {};
    data.forEach((row) => {
      const type = row.media_type || 'Unknown';
      if (!byType[type]) {
        byType[type] = { totalEngagement: 0, totalReach: 0, count: 0 };
      }
      byType[type].totalEngagement +=
        (row.likes || 0) + (row.comments || 0) + (row.shares || 0) + (row.saves || 0);
      byType[type].totalReach += row.reach || 0;
      byType[type].count += 1;
    });

    return Object.entries(byType)
      .map(([type, stats]) => ({
        type,
        avgEngagement: Math.round(stats.totalEngagement / stats.count),
        avgReach: Math.round(stats.totalReach / stats.count),
        posts: stats.count,
      }))
      .sort((a, b) => b.avgEngagement - a.avgEngagement);
  };

  // Performance by Content Category - answers "What topics work?"
  const getCategoryPerformance = () => {
    if (!data) return [];

    const byCategory = {};
    data.forEach((row) => {
      const category = row.content_category || 'Unknown';
      if (!byCategory[category]) {
        byCategory[category] = { totalEngagement: 0, count: 0 };
      }
      byCategory[category].totalEngagement +=
        (row.likes || 0) + (row.comments || 0) + (row.shares || 0) + (row.saves || 0);
      byCategory[category].count += 1;
    });

    return Object.entries(byCategory)
      .map(([category, stats]) => ({
        category,
        avgEngagement: Math.round(stats.totalEngagement / stats.count),
        posts: stats.count,
      }))
      .sort((a, b) => b.avgEngagement - a.avgEngagement)
      .slice(0, 8); // Top 8 categories
  };

  // Get sorted top posts based on selected metric
  const getTopPosts = () => {
    if (!data) return [];

    const postsWithMetrics = data.map((row) => ({
      ...row,
      totalEngagement:
        (row.likes || 0) + (row.comments || 0) + (row.shares || 0) + (row.saves || 0),
    }));

    let sorted;
    switch (sortBy) {
      case 'reach':
        sorted = postsWithMetrics.sort((a, b) => (b.reach || 0) - (a.reach || 0));
        break;
      case 'engagement_rate':
        sorted = postsWithMetrics.sort(
          (a, b) => (b.engagement_rate || 0) - (a.engagement_rate || 0)
        );
        break;
      case 'followers':
        sorted = postsWithMetrics.sort(
          (a, b) => (b.followers_gained || 0) - (a.followers_gained || 0)
        );
        break;
      default: // engagement
        sorted = postsWithMetrics.sort((a, b) => b.totalEngagement - a.totalEngagement);
    }

    return sorted.slice(0, 10);
  };

  const formatNumber = (num) => {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num?.toLocaleString() || '0';
  };

  const stats = getSummaryStats();
  const chartData = getChartData();
  const mediaTypeData = getMediaTypePerformance();
  const categoryData = getCategoryPerformance();
  const topPosts = getTopPosts();

  // Find best performing media type
  const bestMediaType = mediaTypeData[0];
  const bestCategory = categoryData[0];

  return (
    <div className="container">
      <h1>Instagram Analytics Dashboard</h1>

      <div className="upload-section">
        <input type="file" accept=".csv" onChange={handleFileChange} />
        <button onClick={handleUpload} disabled={!file || loading}>
          {loading ? 'Uploading...' : 'Upload CSV'}
        </button>
      </div>

      {!data && <p className="placeholder">Upload CSV to begin</p>}

      {data && stats && (
        <>
          {/* Summary Cards */}
          <div className="summary-cards">
            <div className="card">
              <div className="card-label">Total Posts</div>
              <div className="card-value">{formatNumber(stats.totalPosts)}</div>
            </div>
            <div className="card">
              <div className="card-label">Total Reach</div>
              <div className="card-value">{formatNumber(stats.totalReach)}</div>
            </div>
            <div className="card">
              <div className="card-label">Total Engagement</div>
              <div className="card-value">{formatNumber(stats.totalEngagement)}</div>
            </div>
            <div className="card">
              <div className="card-label">Avg Engagement Rate</div>
              <div className="card-value">{stats.avgEngagementRate}%</div>
            </div>
            <div className="card">
              <div className="card-label">Followers Gained</div>
              <div className="card-value">{formatNumber(stats.totalFollowersGained)}</div>
            </div>
          </div>

          {/* Key Insights */}
          {bestMediaType && bestCategory && (
            <div className="insights-row">
              <div className="insight-card">
                <div className="insight-icon">🏆</div>
                <div className="insight-text">
                  <strong>{bestMediaType.type}</strong> posts perform best with{' '}
                  <strong>{formatNumber(bestMediaType.avgEngagement)}</strong> avg engagement
                </div>
              </div>
              <div className="insight-card">
                <div className="insight-icon">📈</div>
                <div className="insight-text">
                  <strong>{bestCategory.category}</strong> content drives the most engagement (
                  {formatNumber(bestCategory.avgEngagement)} avg)
                </div>
              </div>
            </div>
          )}

          {/* Line Chart - Engagement Over Time */}
          <div className="chart-section">
            <h2>Engagement Rate Over Time</h2>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={chartData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" tick={{ fontSize: 12 }} interval="preserveStartEnd" />
                <YAxis tick={{ fontSize: 12 }} domain={[0, 'dataMax + 1']} />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="avgEngagementRate"
                  stroke="#e1306c"
                  strokeWidth={2}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Two charts side by side */}
          <div className="charts-row">
            {/* Performance by Media Type */}
            <div className="chart-section half">
              <h2>Performance by Media Type</h2>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={mediaTypeData} margin={{ top: 10, right: 20, bottom: 5, left: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="type" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip
                    formatter={(value, name) => [
                      formatNumber(value),
                      name === 'avgEngagement' ? 'Avg Engagement' : name,
                    ]}
                  />
                  <Bar dataKey="avgEngagement" radius={[4, 4, 0, 0]}>
                    {mediaTypeData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Performance by Content Category */}
            <div className="chart-section half">
              <h2>Performance by Content Category</h2>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart
                  data={categoryData}
                  layout="vertical"
                  margin={{ top: 10, right: 20, bottom: 5, left: 80 }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" tick={{ fontSize: 12 }} />
                  <YAxis type="category" dataKey="category" tick={{ fontSize: 11 }} width={75} />
                  <Tooltip formatter={(value) => [formatNumber(value), 'Avg Engagement']} />
                  <Bar dataKey="avgEngagement" fill="#5851db" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Top Posts Table with Sorting */}
          <div className="chart-section">
            <div className="section-header">
              <h2>Top Posts</h2>
              <select
                className="sort-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="engagement">Sort by: Total Engagement</option>
                <option value="reach">Sort by: Reach</option>
                <option value="engagement_rate">Sort by: Engagement Rate</option>
                <option value="followers">Sort by: Followers Gained</option>
              </select>
            </div>
            <div className="posts-table">
              <div className="table-header">
                <span className="col-rank">#</span>
                <span className="col-id">Post ID</span>
                <span className="col-type">Type</span>
                <span className="col-category">Category</span>
                <span className="col-metric">
                  {sortBy === 'reach'
                    ? 'Reach'
                    : sortBy === 'engagement_rate'
                    ? 'Eng. Rate'
                    : sortBy === 'followers'
                    ? 'Followers'
                    : 'Engagement'}
                </span>
              </div>
              {topPosts.map((post, index) => (
                <div
                  key={post.post_id}
                  className={`table-row ${selectedPost?.post_id === post.post_id ? 'selected' : ''}`}
                  onClick={() => setSelectedPost({ ...post })}
                >
                  <span className="col-rank">{index + 1}</span>
                  <span className="col-id">{post.post_id}</span>
                  <span className="col-type">
                    <span className={`type-badge ${post.media_type?.toLowerCase()}`}>
                      {post.media_type}
                    </span>
                  </span>
                  <span className="col-category">{post.content_category}</span>
                  <span className="col-metric">
                    {sortBy === 'reach'
                      ? formatNumber(post.reach)
                      : sortBy === 'engagement_rate'
                      ? `${post.engagement_rate}%`
                      : sortBy === 'followers'
                      ? formatNumber(post.followers_gained)
                      : formatNumber(post.totalEngagement)}
                  </span>
                </div>
              ))}
            </div>
            <p className="table-hint">Click a row to see full details</p>
          </div>

          {/* Post Detail Panel */}
          {selectedPost && (
            <div className="detail-panel">
              <h2>Post Details</h2>
              <button className="close-btn" onClick={() => setSelectedPost(null)}>
                Close
              </button>
              <div className="detail-grid">
                <div className="detail-item">
                  <span className="detail-label">Post ID</span>
                  <span className="detail-value">{selectedPost.post_id}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Upload Date</span>
                  <span className="detail-value">{selectedPost.upload_date}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Media Type</span>
                  <span className="detail-value">{selectedPost.media_type}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Content Category</span>
                  <span className="detail-value">{selectedPost.content_category}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Likes</span>
                  <span className="detail-value">{formatNumber(selectedPost.likes)}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Comments</span>
                  <span className="detail-value">{formatNumber(selectedPost.comments)}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Shares</span>
                  <span className="detail-value">{formatNumber(selectedPost.shares)}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Saves</span>
                  <span className="detail-value">{formatNumber(selectedPost.saves)}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Reach</span>
                  <span className="detail-value">{formatNumber(selectedPost.reach)}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Impressions</span>
                  <span className="detail-value">{formatNumber(selectedPost.impressions)}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Engagement Rate</span>
                  <span className="detail-value">{selectedPost.engagement_rate}%</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Followers Gained</span>
                  <span className="detail-value">{formatNumber(selectedPost.followers_gained)}</span>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default App;
