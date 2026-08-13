'use client';

import { useMemo, useState } from 'react';
import { ProjectCard } from './project-card';

interface Project {
  id: string;
  name: string;
  project_type: string;
  created_at: string;
  is_favorite?: boolean | null;
  tags?: string[] | null;
}

export function ProjectSearch({ projects }: { projects: Project[] }) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'all' | 'favorites'>('all');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects.filter((project) => {
      const matchesQuery =
        !q ||
        project.name.toLowerCase().includes(q) ||
        project.project_type.toLowerCase().includes(q) ||
        project.tags?.some((tag) => tag.toLowerCase().includes(q));

      const matchesFilter = filter === 'all' || project.is_favorite;
      return matchesQuery && matchesFilter;
    });
  }, [projects, query, filter]);

  return (
    <>
      <div className="flex flex-col gap-3 rounded-panel border border-white/10 bg-white/[0.02] p-3 sm:flex-row">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search projects, type, tags…"
          className="min-w-0 flex-1 rounded-lg border border-white/10 bg-black/20 px-3 py-2 text-sm outline-none placeholder:text-white/25 focus:border-studio-citron/50"
        />
        <div className="flex rounded-lg bg-white/5 p-1">
          <button
            onClick={() => setFilter('all')}
            className={`rounded-md px-3 py-1.5 text-xs ${filter === 'all' ? 'bg-white/15 text-white' : 'text-white/40'}`}
          >
            All
          </button>
          <button
            onClick={() => setFilter('favorites')}
            className={`rounded-md px-3 py-1.5 text-xs ${filter === 'favorites' ? 'bg-white/15 text-white' : 'text-white/40'}`}
          >
            Favorites
          </button>
        </div>
      </div>

      {!filtered.length ? (
        <div className="rounded-panel border border-dashed border-white/10 p-10 text-center text-sm text-white/35">
          No projects match your search.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((project) => <ProjectCard key={project.id} project={project} />)}
        </div>
      )}
    </>
  );
}
