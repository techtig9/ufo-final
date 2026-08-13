'use client';

import { useEffect, useRef, useState } from 'react';
import Editor from '@monaco-editor/react';
import toast from 'react-hot-toast';
import { Button } from '@/components/ui/button';
import type { Screen } from '@/lib/types';

export function CodeEditorPanel({
  screen,
  onSaved,
}: {
  screen: Screen;
  onSaved?: (screen: Screen) => void;
}) {
  const [code, setCode] = useState(screen.code);
  const [saving, setSaving] = useState(false);
  const originalRef = useRef(screen.code);
  const dirty = code !== originalRef.current;

  useEffect(() => {
    setCode(screen.code);
    originalRef.current = screen.code;
  }, [screen.id, screen.code]);

  async function handleSave() {
    setSaving(true);
    const res = await fetch(`/api/screens/${screen.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code }),
    });
    const data = await res.json();
    setSaving(false);

    if (!res.ok) {
      toast.error(data.error ?? 'Could not save — try again');
      return;
    }

    originalRef.current = code;
    onSaved?.(data.screen);
    toast.success('Saved');
  }

  return (
    <div className="flex h-[680px] flex-col overflow-hidden rounded-panel border border-white/10 bg-black/10">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-white/5 px-4 py-2">
        <div>
          <span className="text-sm text-white/70">{screen.name}.html</span>
          <span className="ml-2 text-[10px] text-white/25">HTML + Tailwind</span>
        </div>
        <Button size="sm" onClick={handleSave} disabled={!dirty || saving}>
          {saving ? 'Saving…' : dirty ? 'Save version' : 'Saved'}
        </Button>
      </div>
      <Editor
        height="100%"
        language="html"
        theme="vs-dark"
        value={code}
        onChange={(v) => setCode(v ?? '')}
        options={{
          minimap: { enabled: false },
          fontSize: 13,
          wordWrap: 'on',
          padding: { top: 12 },
          automaticLayout: true,
        }}
      />
    </div>
  );
}
