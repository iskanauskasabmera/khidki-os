import React, { useEffect, useState } from 'react';
import { Download, Pin, Plus, Search, Trash2 } from 'lucide-react';
import { NoteItem } from '../types/khidki';
import { khidkiService } from '../services/khidkiService';
import { formatRelativeTime } from '../utils/format';

interface LikhoAppProps {
  onNotify: (title: string, message: string, app?: string) => void;
}

const NOTE_COLORS: Array<{ id: NoteItem['color']; dot: string; tint: string }> = [
  { id: 'blue', dot: 'bg-sky-500', tint: 'border-l-sky-500' },
  { id: 'amber', dot: 'bg-amber-500', tint: 'border-l-amber-500' },
  { id: 'emerald', dot: 'bg-emerald-500', tint: 'border-l-emerald-500' },
  { id: 'rose', dot: 'bg-rose-500', tint: 'border-l-rose-500' },
  { id: 'violet', dot: 'bg-violet-500', tint: 'border-l-violet-500' },
];

export const LikhoApp: React.FC<LikhoAppProps> = ({ onNotify }) => {
  const [notes, setNotes] = useState<NoteItem[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    khidkiService.notes.getAll().then((list) => {
      setNotes(list);
      if (list.length > 0) setActiveId(list[0].id);
      setLoaded(true);
    });
  }, []);

  const persist = (next: NoteItem[]) => {
    setNotes(next);
    khidkiService.notes.saveAll(next);
  };

  const createNote = () => {
    const now = new Date().toISOString();
    const fresh: NoteItem = {
      id: `note-${Date.now()}`,
      title: 'Naya Note',
      content: '',
      color: 'blue',
      pinned: false,
      createdAt: now,
      updatedAt: now,
    };
    const next = [fresh, ...notes];
    persist(next);
    setActiveId(fresh.id);
  };

  const updateNote = (id: string, patch: Partial<NoteItem>) => {
    const next = notes.map((n) =>
      n.id === id ? { ...n, ...patch, updatedAt: new Date().toISOString() } : n
    );
    persist(next);
  };

  const deleteNote = (id: string) => {
    const next = notes.filter((n) => n.id !== id);
    persist(next);
    if (activeId === id) setActiveId(next[0]?.id || null);
    onNotify('Note Hata Diya', 'Note safaltapoorvak delete ho gaya.', 'Likho');
  };

  const exportNote = async (note: NoteItem) => {
    const safeName =
      (note.title || 'note').replace(/[^a-zA-Z0-9_-]+/g, '_').slice(0, 32) + '.txt';
    await khidkiService.fs.writeText(
      `Users/Default/Documents/${safeName}`,
      `${note.title}\n${'='.repeat(Math.max(10, note.title.length))}\n\n${note.content}\n`
    );
    onNotify('Kagaz mein Save Hua', `"${safeName}" Documents folder mein export ho gaya.`, 'Likho');
  };

  const sorted = [...notes]
    .filter((n) => {
      const q = query.trim().toLowerCase();
      if (!q) return true;
      return n.title.toLowerCase().includes(q) || n.content.toLowerCase().includes(q);
    })
    .sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
    });

  const activeNote = notes.find((n) => n.id === activeId) || null;
  const wordCount = activeNote
    ? activeNote.content.trim().split(/\s+/).filter(Boolean).length
    : 0;

  return (
    <div className="flex h-full w-full overflow-hidden text-slate-800 dark:text-slate-100">
      {/* Sidebar list */}
      <aside className="flex w-64 shrink-0 flex-col border-r border-slate-200/70 bg-slate-50/75 dark:border-white/10 dark:bg-slate-950/35">
        <div className="flex items-center justify-between border-b border-slate-200/60 px-3 py-2.5 dark:border-white/10">
          <span className="text-sm font-semibold">Likho Notes</span>
          <button
            onClick={createNote}
            title="Naya Note"
            className="flex h-8 items-center gap-1 rounded-lg bg-sky-600 px-2.5 text-xs font-medium text-white transition hover:bg-sky-500"
          >
            <Plus className="h-3.5 w-3.5" />
            Naya
          </button>
        </div>

        <div className="p-2.5">
          <div className="flex items-center gap-2 rounded-lg border border-slate-300/70 bg-white/80 px-2.5 py-1.5 dark:border-white/10 dark:bg-white/5">
            <Search className="h-3.5 w-3.5 text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Dhoondo notes..."
              className="w-full bg-transparent text-xs outline-none placeholder:text-slate-400"
            />
          </div>
        </div>

        <div className="flex-1 space-y-1.5 overflow-y-auto px-2.5 pb-3">
          {!loaded ? (
            <p className="py-6 text-center text-xs text-slate-400">Load ho raha hai...</p>
          ) : sorted.length === 0 ? (
            <p className="py-8 text-center text-xs text-slate-400">Koi note nahi mila.</p>
          ) : (
            sorted.map((note) => {
              const colorMeta = NOTE_COLORS.find((c) => c.id === note.color) || NOTE_COLORS[0];
              const active = note.id === activeId;
              return (
                <button
                  key={note.id}
                  onClick={() => setActiveId(note.id)}
                  className={`w-full rounded-xl border-l-4 px-3 py-2.5 text-left transition ${
                    colorMeta.tint
                  } ${
                    active
                      ? 'bg-white shadow-sm dark:bg-white/12'
                      : 'bg-white/45 hover:bg-white/80 dark:bg-white/5 dark:hover:bg-white/10'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-xs font-semibold">
                      {note.title || 'Bina Naam Ka Note'}
                    </span>
                    {note.pinned && <Pin className="h-3 w-3 shrink-0 text-amber-500" />}
                  </div>
                  <p className="mt-1 line-clamp-2 text-[11px] text-slate-500 dark:text-slate-400">
                    {note.content || 'Kuch likho...'}
                  </p>
                  <div className="mt-1.5 text-[10px] text-slate-400">
                    {formatRelativeTime(note.updatedAt)}
                  </div>
                </button>
              );
            })
          )}
        </div>
      </aside>

      {/* Editor */}
      <div className="flex flex-1 flex-col overflow-hidden bg-white/80 dark:bg-[#111622]">
        {activeNote ? (
          <>
            <div className="flex items-center justify-between border-b border-slate-200/70 px-4 py-2.5 dark:border-white/10">
              <div className="flex items-center gap-2">
                {NOTE_COLORS.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => updateNote(activeNote.id, { color: c.id })}
                    className={`h-4 w-4 rounded-full transition ${c.dot} ${
                      activeNote.color === c.id ? 'ring-2 ring-slate-400 ring-offset-2 dark:ring-offset-slate-900' : 'opacity-60 hover:opacity-100'
                    }`}
                    title="Rang Badlo"
                  />
                ))}
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => updateNote(activeNote.id, { pinned: !activeNote.pinned })}
                  className={`flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
                    activeNote.pinned
                      ? 'bg-amber-500/20 text-amber-600 dark:text-amber-400'
                      : 'text-slate-500 hover:bg-slate-900/8 dark:text-slate-300 dark:hover:bg-white/10'
                  }`}
                >
                  <Pin className="h-3.5 w-3.5" />
                  <span>{activeNote.pinned ? 'Pinned' : 'Pin Karo'}</span>
                </button>
                <button
                  onClick={() => exportNote(activeNote)}
                  className="flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-900/8 dark:text-slate-300 dark:hover:bg-white/10"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Export</span>
                </button>
                <button
                  onClick={() => deleteNote(activeNote.id)}
                  className="rounded-lg p-1.5 text-rose-500 transition hover:bg-rose-500/15"
                  title="Hatao"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="flex flex-1 flex-col p-5">
              <input
                value={activeNote.title}
                onChange={(e) => updateNote(activeNote.id, { title: e.target.value })}
                placeholder="Title likho..."
                className="bg-transparent text-xl font-semibold outline-none placeholder:text-slate-400"
              />
              <textarea
                value={activeNote.content}
                onChange={(e) => updateNote(activeNote.id, { content: e.target.value })}
                placeholder="Apne vichaar yahan likho..."
                className="mt-4 flex-1 resize-none bg-transparent text-sm leading-relaxed outline-none placeholder:text-slate-400"
              />
            </div>

            <div className="flex h-7 items-center justify-between border-t border-slate-200/60 px-5 text-[11px] text-slate-400 dark:border-white/10">
              <span>{wordCount} shabd</span>
              <span>Auto-saved &bull; KHIDKI Database</span>
            </div>
          </>
        ) : (
          <div className="flex h-full flex-col items-center justify-center text-slate-400">
            <p className="text-sm font-medium">Koi note select nahi hai.</p>
            <button
              onClick={createNote}
              className="mt-3 rounded-lg bg-sky-600 px-4 py-2 text-xs font-medium text-white hover:bg-sky-500"
            >
              Naya Note Banao
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
