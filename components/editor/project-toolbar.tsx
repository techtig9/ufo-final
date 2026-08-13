'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import QRCode from 'qrcode';
import toast from 'react-hot-toast';
import { Button } from '@/components/ui/button';
import { Panel } from '@/components/ui/panel';
import { exportProjectZip } from '@/lib/export';
import type { Plan, Project, Screen } from '@/lib/types';

export function ProjectToolbar({
  project,
  screens,
  shareSlug,
  isPublic: initialPublic,
}: {
  project: Project;
  screens: Screen[];
  shareSlug: string;
  isPublic: boolean;
}) {
  const router = useRouter();
  const [isPublic, setIsPublic] = useState(initialPublic);
  const [qr, setQr] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);
  const [plan, setPlan] = useState<Plan>('free');
  const [role, setRole] = useState<'user' | 'admin'>('user');

  const shareUrl = typeof window !== 'undefined' ? `${window.location.origin}/proto/${shareSlug}` : '';
  useEffect(() => {
    let cancelled = false;
    fetch('/api/account/plan')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && data) {
          setPlan(data.plan ?? 'free');
          setRole(data.role ?? 'user');
        }
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  async function handlePublish() {
    const res = await fetch('/api/shares/publish', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ projectId: project.id, isPublic: !isPublic }),
    });
    if (!res.ok) {
      toast.error('Could not update the share link');
      return;
    }
    const next = !isPublic;
    setIsPublic(next);
    if (next) {
      const dataUrl = await QRCode.toDataURL(shareUrl, { margin: 1 });
      setQr(dataUrl);
      toast.success('Prototype published');
    } else {
      setQr(null);
      toast.success('Prototype unpublished');
    }
  }

  async function handleExportZip() {
    setExporting(true);
    try {
      await exportProjectZip(project, screens);
    } catch {
      toast.error('Export failed — please try again');
    }
    setExporting(false);
  }


  async function handleDuplicate() {
    const res = await fetch(`/api/projects/${project.id}/duplicate`, { method: 'POST' });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error ?? 'Could not duplicate the project');
      return;
    }
    toast.success('Project duplicated');
    router.push(`/dashboard/projects/${data.projectId}`);
  }

  return (
    <Panel hover={false} className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {role === 'admin' || plan !== 'free' ? (
          <Button size="sm" variant="secondary" onClick={handleExportZip} disabled={exporting}>
            {exporting ? 'Exporting\u2026' : 'Export ZIP'}
          </Button>
        ) : (
          <Button size="sm" variant="secondary" disabled title="Upgrade to Starter to export code">
            Export ZIP — Starter+
          </Button>
        )}
        <Button size="sm" variant="secondary" disabled title="Figma export is coming soon">
          Figma export — coming soon
        </Button>
        <Button size="sm" variant="secondary" onClick={handleDuplicate}>
          Duplicate
        </Button>
      </div>

      <div className="border-t border-white/10 pt-4">
        <div className="flex items-center justify-between">
          <span className="text-sm text-white/60">Shareable prototype link</span>
          <Button size="sm" onClick={handlePublish}>
            {isPublic ? 'Unpublish' : 'Publish'}
          </Button>
        </div>
        {isPublic && (
          <div className="mt-3 flex items-center gap-3">
            {qr && <img src={qr} alt="QR code" className="h-16 w-16 rounded bg-white p-1" />}
            <code className="truncate rounded bg-white/5 px-2 py-1 text-xs text-white/60">{shareUrl}</code>
          </div>
        )}
      </div>
    </Panel>
  );
}
