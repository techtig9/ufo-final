'use client';

import { useMemo, useState } from 'react';
import { PrototypeViewer } from '@/components/prototype-viewer/prototype-viewer';
import { CommentsPanel } from '@/components/prototype-viewer/comments-panel';
import type { Screen } from '@/lib/types';

type Comment = {
  id: string;
  author_name: string;
  body: string;
  created_at: string;
  screen_id: string;
};

export function PublicPrototype({
  shareId,
  screens,
  comments,
}: {
  shareId: string;
  screens: Screen[];
  comments: Comment[];
}) {
  const sorted = useMemo(() => [...screens].sort((a, b) => a.order_index - b.order_index), [screens]);
  const [activeScreenId, setActiveScreenId] = useState(sorted[0]?.id ?? '');

  const activeComments = comments.filter((c) => c.screen_id === activeScreenId);

  return (
    <>
      <PrototypeViewer
        screens={sorted}
        initialScreenId={activeScreenId}
        onScreenChange={setActiveScreenId}
      />
      <CommentsPanel
        shareId={shareId}
        screenId={activeScreenId}
        initialComments={activeComments}
      />
    </>
  );
}
