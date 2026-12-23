export const POST_FORMATS = ['reel', 'carousel', 'single'] as const;
export type PostFormat = (typeof POST_FORMATS)[number];

export interface User {
  id: number;
  username: string;
  email: string;
}

export interface Post {
  id: number;
  format: PostFormat;
  caption_text: string;
  hashtags: string[];
  /** Wall-clock time with no timezone, e.g. "2026-12-20T18:30:00" */
  posted_at: string;
  likes: number | null;
  comments: number | null;
  reach: number | null;
  results_logged: boolean;
}

export interface NewPost {
  format: PostFormat;
  caption_text: string;
  hashtags: string[];
  posted_at: string;
}

export interface PostResults {
  likes: number;
  comments: number;
  reach: number;
}

export interface Average {
  avg_engagement: number | null;
  post_count: number;
}

export interface CaptionInsights {
  captionLength: (Average & { bucket: string })[];
  captionTone: { withQuestion: Average; withoutQuestion: Average };
  emojiUsage: { withEmoji: Average; withoutEmoji: Average };
}

export interface Insights extends CaptionInsights {
  byFormat: (Average & { format: PostFormat; avg_reach: number | null })[];
  byTimeWindow: (Average & { time_window: string })[];
  topHashtags: (Average & { hashtag: string })[];
  totalLoggedPosts: number;
}
