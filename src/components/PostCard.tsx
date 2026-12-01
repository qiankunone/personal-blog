import { ArrowUpRight } from 'lucide-react';
import type { Post } from '@/types';
import { PunchCard } from './PunchCard';

interface PostCardProps {
  post: Post;
  index: number;
  onOpen: (id: string) => void;
}

const tapeByIndex = ['mint', 'lilac', 'apricot', 'sky', 'slate'] as const;

function formatDate(date: string) {
  const [y, m, d] = date.split('-');
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${months[Number(m) - 1]} ${Number(d)}, ${y}`;
}

/** 文章便签卡：日期/编号 + 标题 + 简介 + READ ENTRY（验收项 3.2） */
export function PostCard({ post, index, onOpen }: PostCardProps) {
  const tape = tapeByIndex[index % tapeByIndex.length];
  const tilt = [-0.7, 0.5, -0.3, 0.8, -0.5][index % 5];

  return (
    <PunchCard tape={tape} tilt={tilt} holes={3} className="h-full">
      <div className="flex min-h-[190px] flex-col">
        <div className="flex items-center justify-between text-[0.72rem] font-bold tracking-wide text-[var(--ink-muted)]">
          <time dateTime={post.date}>{formatDate(post.date)}</time>
          <span>Entry #{post.entry}</span>
        </div>

        <button
          type="button"
          onClick={() => onOpen(post.id)}
          className="mt-4 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--ink)]"
        >
          <h3 className="text-[1.12rem] font-extrabold leading-snug text-[var(--ink)] transition-colors hover:text-[#e8a95c]">
            {post.title}
          </h3>
        </button>

        <p className="mt-3 flex-1 text-[0.86rem] leading-relaxed text-[var(--ink-soft)]">{post.excerpt}</p>

        <div className="mt-5 flex items-center justify-between gap-2">
          <button type="button" onClick={() => onOpen(post.id)} className="pill">
            READ ENTRY <ArrowUpRight className="h-3 w-3" />
          </button>
          <span className="text-[0.68rem] text-[var(--ink-muted)]">{post.readTime}</span>
        </div>
      </div>
    </PunchCard>
  );
}
