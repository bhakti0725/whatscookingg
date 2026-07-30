import { useEffect, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import api from '../api';
import StatCard from '../components/StatCard';

const FORMAT_COLORS = { reel: '#ff6b4a', carousel: '#6c7bff', single: '#34c99b' };

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload || payload.length === 0) return null;
  return (
    <div
      style={{
        background: '#262530',
        border: '1px solid #34323f',
        borderRadius: 8,
        padding: '8px 12px',
        fontSize: 13,
        fontFamily: 'IBM Plex Mono, monospace',
      }}
    >
      <div style={{ color: '#9c98a8', marginBottom: 4 }}>{label}</div>
      <div style={{ color: '#f2f0ea' }}>{payload[0].value} avg engagement</div>
    </div>
  );
}

export default function Insights() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/insights').then((res) => {
      setData(res.data);
      setLoading(false);
    });
  }, []);

  if (loading) {
    return (
      <div className="container">
        <p>Crunching your numbers…</p>
      </div>
    );
  }

  if (!data || data.totalLoggedPosts === 0) {
    return (
      <div className="container">
        <div className="page-header">
          <span className="eyebrow">Insights</span>
          <h1>Not enough data yet</h1>
        </div>
        <div className="card empty-state">
          <p>Log results for a few posts on the Dashboard and your patterns will show up here.</p>
        </div>
      </div>
    );
  }

  const bestFormat = data.byFormat[0];
  const bestTime = data.byTimeWindow[0];
  const topHashtag = data.topHashtags[0];
  const maxHashtagEngagement = Math.max(...data.topHashtags.map((h) => h.avg_engagement || 0), 1);

  return (
    <div className="container">
      <div className="page-header">
        <span className="eyebrow">Insights</span>
        <h1>Your patterns, not the algorithm's</h1>
        <p>Based on {data.totalLoggedPosts} posts with results logged.</p>
      </div>

      <div className="stat-grid">
        <StatCard label="Best format" value={bestFormat ? bestFormat.format : '—'} />
        <StatCard label="Best time to post" value={bestTime ? bestTime.time_window.split(' ')[0] : '—'} />
        <StatCard label="Top hashtag" value={topHashtag ? `#${topHashtag.hashtag}` : '—'} />
      </div>

      <div className="pulse-divider">
        {Array.from({ length: 40 }).map((_, i) => (
          <span key={i} style={{ height: `${20 + Math.sin(i / 2) * 60 + Math.random() * 20}%` }} />
        ))}
      </div>

      <div className="card insight-card">
        <h3 className="section-title">Engagement by format</h3>
        <p className="section-subtitle">Average likes + comments per post, by post type.</p>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={data.byFormat}>
            <CartesianGrid strokeDasharray="3 3" stroke="#34323f" vertical={false} />
            <XAxis dataKey="format" stroke="#9c98a8" fontSize={13} tickLine={false} axisLine={false} />
            <YAxis stroke="#9c98a8" fontSize={12} tickLine={false} axisLine={false} />
            <Tooltip content={<ChartTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
            <Bar dataKey="avg_engagement" radius={[6, 6, 0, 0]}>
              {data.byFormat.map((entry) => (
                <Cell key={entry.format} fill={FORMAT_COLORS[entry.format] || '#ff6b4a'} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="card insight-card">
        <h3 className="section-title">Engagement by time of day</h3>
        <p className="section-subtitle">When your posts go live vs. how they perform.</p>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={data.byTimeWindow}>
            <CartesianGrid strokeDasharray="3 3" stroke="#34323f" vertical={false} />
            <XAxis dataKey="time_window" stroke="#9c98a8" fontSize={12} tickLine={false} axisLine={false} />
            <YAxis stroke="#9c98a8" fontSize={12} tickLine={false} axisLine={false} />
            <Tooltip content={<ChartTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
            <Bar dataKey="avg_engagement" fill="#6c7bff" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="card insight-card">
        <h3 className="section-title">Top hashtags by average engagement</h3>
        <p className="section-subtitle">Only hashtags you've used on posts with logged results.</p>
        <div className="hashtag-list">
          {data.topHashtags.map((h) => (
            <div className="hashtag-row" key={h.hashtag}>
              <span className="hashtag-name">#{h.hashtag}</span>
              <div className="hashtag-bar-track">
                <div
                  className="hashtag-bar-fill"
                  style={{ width: `${((h.avg_engagement || 0) / maxHashtagEngagement) * 100}%` }}
                />
              </div>
              <span className="hashtag-value">{h.avg_engagement}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="card insight-card">
        <h3 className="section-title">Caption length</h3>
        <p className="section-subtitle">Does writing more actually help?</p>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={data.captionLength} layout="vertical">
            <CartesianGrid strokeDasharray="3 3" stroke="#34323f" horizontal={false} />
            <XAxis type="number" stroke="#9c98a8" fontSize={12} tickLine={false} axisLine={false} />
            <YAxis
              dataKey="bucket"
              type="category"
              stroke="#9c98a8"
              fontSize={12}
              tickLine={false}
              axisLine={false}
              width={140}
            />
            <Tooltip content={<ChartTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
            <Bar dataKey="avg_engagement" fill="#34c99b" radius={[0, 6, 6, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="card insight-card">
        <h3 className="section-title">Questions vs. statements</h3>
        <p className="section-subtitle">Captions that ask something vs. ones that just say something.</p>
        <div className="compare-row">
          <div className="compare-box">
            <div className="compare-label">Ends with a question</div>
            <div className="compare-value">{data.captionTone.withQuestion.avg_engagement ?? '—'}</div>
          </div>
          <div className="compare-box">
            <div className="compare-label">No question</div>
            <div className="compare-value">{data.captionTone.withoutQuestion.avg_engagement ?? '—'}</div>
          </div>
        </div>
      </div>

      <div className="card insight-card">
        <h3 className="section-title">Emoji usage</h3>
        <p className="section-subtitle">Captions with at least one emoji vs. plain text.</p>
        <div className="compare-row">
          <div className="compare-box">
            <div className="compare-label">Uses emoji</div>
            <div className="compare-value">{data.emojiUsage.withEmoji.avg_engagement ?? '—'}</div>
          </div>
          <div className="compare-box">
            <div className="compare-label">No emoji</div>
            <div className="compare-value">{data.emojiUsage.withoutEmoji.avg_engagement ?? '—'}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
