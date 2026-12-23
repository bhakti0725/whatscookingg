'use client';

import dynamic from 'next/dynamic';
import { useEffect, useRef, useState, type ComponentProps, type ReactNode } from 'react';
import type { Average, Insights, PostFormat } from '@/lib/types';
import { useAppDispatch, useAppSelector } from '@/store';
import { fetchInsights } from '@/store/insights-slice';
import LoadError from './LoadError';

// Recharts is by far the heaviest dependency, so it loads after the rest of the page.
const EngagementChart = dynamic(() => import('./EngagementChart'), { ssr: false });

/** Draws a chart once it is near the screen. Drawing all three at once blocks slow phones. */
function LazyChart(props: ComponentProps<typeof EngagementChart>) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: '100px' }
    );
    observer.observe(ref.current!);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="chart" ref={ref}>
      {visible && <EngagementChart {...props} />}
    </div>
  );
}

const FORMAT_COLORS: Record<PostFormat, string> = {
  reel: '#ff6b4a',
  carousel: '#6c7bff',
  single: '#34c99b',
};

const DIVIDER_BARS = Array.from(
  { length: 40 },
  (_, i) => `${Math.round(50 + Math.sin(i / 2) * 40)}%`
);

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="stat-card">
      <div className="label">{label}</div>
      <div className="value">{value}</div>
    </div>
  );
}

function InsightCard({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  return (
    <section className="card insight-card">
      <h2 className="section-title">{title}</h2>
      <p className="section-subtitle">{subtitle}</p>
      {children}
    </section>
  );
}

function Compare({ items }: { items: [label: string, average: Average][] }) {
  return (
    <div className="compare-row">
      {items.map(([label, { avg_engagement }]) => (
        <div className="compare-box" key={label}>
          <div className="compare-label">{label}</div>
          <div className="compare-value">{avg_engagement ?? '—'}</div>
        </div>
      ))}
    </div>
  );
}

function Report({ data }: { data: Insights }) {
  const [bestFormat] = data.byFormat;
  const [bestTime] = data.byTimeWindow;
  const [topHashtag] = data.topHashtags;
  const maxHashtag = Math.max(...data.topHashtags.map((h) => h.avg_engagement ?? 0), 1);

  return (
    <>
      <div className="stat-grid">
        <StatCard label="Best format" value={bestFormat?.format ?? '—'} />
        <StatCard label="Best time to post" value={bestTime?.time_window.split(' ')[0] ?? '—'} />
        <StatCard label="Top hashtag" value={topHashtag ? `#${topHashtag.hashtag}` : '—'} />
      </div>

      <div className="pulse-divider" aria-hidden="true">
        {DIVIDER_BARS.map((height, i) => (
          <span key={i} style={{ height }} />
        ))}
      </div>

      <InsightCard
        title="Engagement by format"
        subtitle="Average likes + comments per post, by post type."
      >
        <LazyChart
          rows={data.byFormat.map((row) => ({
            label: row.format,
            value: row.avg_engagement,
            color: FORMAT_COLORS[row.format],
          }))}
        />
      </InsightCard>

      <InsightCard
        title="Engagement by time of day"
        subtitle="When your posts go live vs. how they perform."
      >
        <LazyChart
          rows={data.byTimeWindow.map((row) => ({
            label: row.time_window,
            value: row.avg_engagement,
            color: '#6c7bff',
          }))}
        />
      </InsightCard>

      <InsightCard
        title="Top hashtags by average engagement"
        subtitle="Only hashtags you've used on posts with logged results."
      >
        {data.topHashtags.length === 0 && <p>None of these posts had hashtags.</p>}
        <div className="hashtag-list">
          {data.topHashtags.map((h) => (
            <div className="hashtag-row" key={h.hashtag}>
              <span className="hashtag-name">#{h.hashtag}</span>
              <div className="hashtag-bar-track">
                <div
                  className="hashtag-bar-fill"
                  style={{ width: `${((h.avg_engagement ?? 0) / maxHashtag) * 100}%` }}
                />
              </div>
              <span className="hashtag-value">{h.avg_engagement}</span>
            </div>
          ))}
        </div>
      </InsightCard>

      <InsightCard title="Caption length" subtitle="Does writing more actually help?">
        <LazyChart
          horizontal
          rows={data.captionLength.map((row) => ({
            label: row.bucket,
            value: row.avg_engagement,
            color: '#34c99b',
          }))}
        />
      </InsightCard>

      <InsightCard
        title="Questions vs. statements"
        subtitle="Captions that ask something vs. ones that just say something."
      >
        <Compare
          items={[
            ['Asks a question', data.captionTone.withQuestion],
            ['No question', data.captionTone.withoutQuestion],
          ]}
        />
      </InsightCard>

      <InsightCard title="Emoji usage" subtitle="Captions with at least one emoji vs. plain text.">
        <Compare
          items={[
            ['Uses emoji', data.emojiUsage.withEmoji],
            ['No emoji', data.emojiUsage.withoutEmoji],
          ]}
        />
      </InsightCard>
    </>
  );
}

export default function InsightsView() {
  const dispatch = useAppDispatch();
  const { data, status, error } = useAppSelector((state) => state.insights);

  useEffect(() => {
    if (status === 'idle') dispatch(fetchInsights());
  }, [status, dispatch]);

  const ready = status === 'ready' && data !== null;
  const empty = ready && data.totalLoggedPosts === 0;

  return (
    <div className="container">
      <div className="page-header">
        <span className="eyebrow">Insights</span>
        <h1>{empty ? 'Not enough data yet' : "Your patterns, not the algorithm's"}</h1>
        <p>
          {ready && !empty
            ? `Based on ${data.totalLoggedPosts} ${data.totalLoggedPosts === 1 ? 'post' : 'posts'} with results logged.`
            : 'What works, worked out from your own posts.'}
        </p>
      </div>

      {status === 'failed' ? (
        <LoadError message={error!} onRetry={() => dispatch(fetchInsights())} />
      ) : !ready ? (
        <p role="status">Crunching your numbers…</p>
      ) : empty ? (
        <div className="card empty-state">
          <p>Log results for a few posts on the Dashboard and your patterns will show up here.</p>
        </div>
      ) : (
        <Report data={data} />
      )}
    </div>
  );
}
