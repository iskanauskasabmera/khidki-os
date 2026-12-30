import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  CheckSquare,
  ChevronRight,
  Edit3,
  File,
  FilePlus,
  FileText,
  Folder,
  FolderPlus,
  Grid,
  Image as ImageIcon,
  List,
  RefreshCw,
  Save,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { HINGLISH_FOLDERS } from '../constants/apps';
import { FsEntry } from '../types/khidki';
import { khidkiService } from '../services/khidkiService';
import { formatBytes, formatRelativeTime, isImageFile, isTextFile } from '../utils/format';

interface FilesAppProps {
  initialPath?: string;
  onOpenKachra: () => void;
  onOpenYaadein: () => void;
  onNotify: (title: string, message: string, app?: string) => void;
}

export const FilesApp: React.FC<FilesAppProps> = ({
  initialPath = 'Users/Default/Desktop',
  onOpenKachra,
  onOpenYaadein,
  onNotify,
}) => {
  const [currentPath, setCurrentPath] = useState(initialPath);
  const [history, setHistory] = useState<string[]>([initialPath]);
  const [entries, setEntries] = useState<FsEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedPaths, setSelectedPaths] = useState<Set<string>>(new Set());
  const [lastAnchorPath, setLastAnchorPath] = useState<string | null>(null);
  const [modalMode, setModalMode] = useState<'none' | 'new-folder' | 'new-file' | 'rename'>('none');
  const [modalInput, setModalInput] = useState('');
  const [editorFile, setEditorFile] = useState<{ path: string; name: string; content: string } | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const loadDir = useCallback(async (dir: string) => {
    setLoading(true);
    try {
      const list = await khidkiService.fs.list(dir);
      setEntries(list);
      setSelectedPaths(new Set());
      setLastAnchorPath(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDir(currentPath);
  }, [currentPath, loadDir]);

  const navigate = (nextPath: string) => {
    if (nextPath === currentPath) return;
    setHistory((h) => [...h, nextPath]);
    setCurrentPath(nextPath);
    setSearch('');
  };

  const goBack = () => {
    if (history.length <= 1) return;
    const prev = history[history.length - 2];
    setHistory((h) => h.slice(0, -1));
    setCurrentPath(prev);
  };

  const filtered = useMemo(
    () =>
      search.trim()
        ? entries.filter((e) => e.name.toLowerCase().includes(search.trim().toLowerCase()))
        : entries,
    [entries, search]
  );

  const selectedEntries = useMemo(
    () => filtered.filter((e) => selectedPaths.has(e.path)),
    [filtered, selectedPaths]
  );

  const singleSelected = selectedEntries.length === 1 ? selectedEntries[0] : null;
  const allSelected = filtered.length > 0 && selectedPaths.size === filtered.length;

  const toggleSelectAll = useCallback(() => {
    if (allSelected) {
      setSelectedPaths(new Set());
    } else {
      setSelectedPaths(new Set(filtered.map((e) => e.path)));
    }
  }, [allSelected, filtered]);

  const handleEntryClick = (e: React.MouseEvent, entry: FsEntry) => {
    e.stopPropagation();
    const isToggle = e.metaKey || e.ctrlKey;
    const isRange = e.shiftKey && lastAnchorPath;

    if (isRange) {
      const startIdx = filtered.findIndex((x) => x.path === lastAnchorPath);
      const endIdx = filtered.findIndex((x) => x.path === entry.path);
      if (startIdx !== -1 && endIdx !== -1) {
        const [from, to] = startIdx < endIdx ? [startIdx, endIdx] : [endIdx, startIdx];
        const next = new Set(isToggle ? selectedPaths : []);
        for (let i = from; i <= to; i++) next.add(filtered[i].path);
        setSelectedPaths(next);
        return;
      }
    }

    if (isToggle) {
      const next = new Set(selectedPaths);
      if (next.has(entry.path)) next.delete(entry.path);
      else next.add(entry.path);
      setSelectedPaths(next);
      setLastAnchorPath(entry.path);
    } else {
      setSelectedPaths(new Set([entry.path]));
      setLastAnchorPath(entry.path);
    }
  };

  const handleCheckboxClick = (e: React.MouseEvent, entry: FsEntry) => {
    e.stopPropagation();
    const next = new Set(selectedPaths);
    if (next.has(entry.path)) next.delete(entry.path);
    else next.add(entry.path);
    setSelectedPaths(next);
    setLastAnchorPath(entry.path);
  };

  const handleOpenEntry = async (entry: FsEntry) => {
    if (entry.isDirectory) {
      navigate(entry.path);
      return;
    }
    if (isImageFile(entry.name)) {
      onOpenYaadein();
      return;
    }
    if (isTextFile(entry.name)) {
      const content = await khidkiService.fs.readText(entry.path);
      setEditorFile({ path: entry.path, name: entry.name, content });
    } else {
      onNotify('Preview Nahi Mila', `"${entry.name}" abhi editor mein khul nahi sakta.`, 'Files');
    }
  };

  const handleCreateFolder = async () => {
    const name = modalInput.trim();
    if (!name) return;
    await khidkiService.fs.mkdir(`${currentPath}/${name}`);
    setModalMode('none');
    setModalInput('');
    await loadDir(currentPath);
    onNotify('Naya Folder Bana', `"${name}" folder ready hai.`, 'Files');
  };

  const handleCreateFile = async () => {
    let name = modalInput.trim();
    if (!name) return;
    if (!name.includes('.')) name += '.txt';
    await khidkiService.fs.writeText(`${currentPath}/${name}`, '');
    setModalMode('none');
    setModalInput('');
    await loadDir(currentPath);
    setEditorFile({ path: `${currentPath}/${name}`, name, content: '' });
  };

  const handleRename = async () => {
    if (!singleSelected) return;
    const name = modalInput.trim();
    if (!name || name === singleSelected.name) {
      setModalMode('none');
      return;
    }
    const parent = singleSelected.path.split('/').slice(0, -1).join('/');
    const nextPath = parent ? `${parent}/${name}` : name;
    await khidkiService.fs.rename(singleSelected.path, nextPath);
    setModalMode('none');
    setModalInput('');
    await loadDir(currentPath);
  };

  const handleMoveSelectedToTrash = useCallback(async () => {
    if (selectedEntries.length === 0) return;
    for (const entry of selectedEntries) {
      await khidkiService.fs.moveToTrash(entry.path);
    }
    const count = selectedEntries.length;
    await loadDir(currentPath);
    onNotify(
      'Kachra mein Bheja',
      count === 1
        ? `"${selectedEntries[0].name}" Kachra mein chala gaya.`
        : `${count} items Kachra mein chale gaye.`,
      'Files'
    );
  }, [selectedEntries, loadDir, currentPath, onNotify]);

  const handleSaveEditor = async () => {
    if (!editorFile) return;
    await khidkiService.fs.writeText(editorFile.path, editorFile.content);
    onNotify('Save Ho Gaya', `"${editorFile.name}" surakshit save ho gaya.`, 'Files');
    await loadDir(currentPath);
  };

  // MacBook keyboard shortcuts scoped to Files Explorer container
  const handleKeyDown = (e: React.KeyboardEvent) => {
    const tag = (e.target as HTMLElement).tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;

    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'a') {
      e.preventDefault();
      e.stopPropagation();
      setSelectedPaths(new Set(filtered.map((x) => x.path)));
    } else if (e.key === 'Escape') {
      setSelectedPaths(new Set());
    } else if (e.key === 'F2' && singleSelected) {
      e.preventDefault();
      setModalInput(singleSelected.name);
      setModalMode('rename');
    } else if ((e.metaKey || e.ctrlKey) && e.key === 'Backspace' && selectedEntries.length > 0) {
      e.preventDefault();
      e.stopPropagation();
      handleMoveSelectedToTrash();
    } else if (e.key === 'Enter' && singleSelected) {
      e.preventDefault();
      handleOpenEntry(singleSelected);
    } else if (((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'r') || e.key === 'F5') {
      e.preventDefault();
      loadDir(currentPath);
    }
  };

  const breadcrumbs = currentPath.split('/').filter(Boolean);

  return (
    <div
      ref={containerRef}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      className="flex h-full w-full flex-col text-slate-800 outline-none dark:text-slate-100"
    >
      {/* Windows 11 Command Bar */}
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-slate-200/80 bg-white/60 px-3 py-2 dark:border-white/10 dark:bg-slate-900/45">
        <div className="flex flex-wrap items-center gap-1">
          <button
            onClick={goBack}
            disabled={history.length <= 1}
            title="Piche"
            className="flex h-8 w-8 items-center justify-center rounded-md text-slate-600 transition hover:bg-black/[0.06] disabled:opacity-35 dark:text-slate-300 dark:hover:bg-white/[0.08]"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <button
            onClick={() => loadDir(currentPath)}
            title="Taza Karo (Cmd+R)"
            className="flex h-8 w-8 items-center justify-center rounded-md text-slate-600 transition hover:bg-black/[0.06] dark:text-slate-300 dark:hover:bg-white/[0.08]"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <div className="mx-1 h-5 w-px bg-slate-300/70 dark:bg-white/15" />
          <button
            onClick={() => {
              setModalInput('');
              setModalMode('new-folder');
            }}
            className="flex h-8 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium transition hover:bg-black/[0.06] dark:hover:bg-white/[0.08]"
          >
            <FolderPlus className="h-3.5 w-3.5 text-amber-500" />
            <span>Naya Folder</span>
          </button>
          <button
            onClick={() => {
              setModalInput('');
              setModalMode('new-file');
            }}
            className="flex h-8 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium transition hover:bg-black/[0.06] dark:hover:bg-white/[0.08]"
          >
            <FilePlus className="h-3.5 w-3.5 text-[#0078d4]" />
            <span>Nayi File</span>
          </button>

          <button
            onClick={toggleSelectAll}
            title="Sab Chuno (Cmd+A)"
            className={`flex h-8 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium transition ${
              allSelected
                ? 'bg-[#0078d4]/15 text-[#0078d4]'
                : 'hover:bg-black/[0.06] dark:hover:bg-white/[0.08]'
            }`}
          >
            <CheckSquare className="h-3.5 w-3.5" />
            <span>{allSelected ? 'Sab Hatao' : 'Sab Chuno'}</span>
          </button>

          {singleSelected && (
            <button
              onClick={() => {
                setModalInput(singleSelected.name);
                setModalMode('rename');
              }}
              title="Naam Badlo (F2)"
              className="flex h-8 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium transition hover:bg-black/[0.06] dark:hover:bg-white/[0.08]"
            >
              <Edit3 className="h-3.5 w-3.5" />
              <span>Naam Badlo</span>
            </button>
          )}

          {selectedEntries.length > 0 && (
            <button
              onClick={handleMoveSelectedToTrash}
              title="Kachra mein Bhejo (Cmd+Backspace)"
              className="flex h-8 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium text-rose-600 transition hover:bg-rose-500/15 dark:text-rose-400"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>
                Hatao{selectedEntries.length > 1 ? ` (${selectedEntries.length})` : ''}
              </span>
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 rounded-md border border-black/[0.08] bg-white/80 px-2.5 py-1.5 dark:border-white/10 dark:bg-white/5">
            <Search className="h-3.5 w-3.5 text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Dhoondo..."
              className="w-32 bg-transparent text-xs outline-none placeholder:text-slate-400 sm:w-40"
            />
          </div>
          <div className="flex rounded-md border border-black/[0.08] p-0.5 dark:border-white/10">
            <button
              onClick={() => setViewMode('grid')}
              title="Grid View"
              className={`rounded p-1.5 ${
                viewMode === 'grid'
                  ? 'bg-[#0078d4]/15 text-[#0078d4]'
                  : 'text-slate-500 hover:text-slate-800 dark:hover:text-white'
              }`}
            >
              <Grid className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              title="List View"
              className={`rounded p-1.5 ${
                viewMode === 'list'
                  ? 'bg-[#0078d4]/15 text-[#0078d4]'
                  : 'text-slate-500 hover:text-slate-800 dark:hover:text-white'
              }`}
            >
              <List className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <aside className="hidden w-48 shrink-0 flex-col gap-0.5 border-r border-slate-200/70 bg-slate-50/70 p-2 sm:flex dark:border-white/10 dark:bg-black/20">
          <div className="px-3 pb-1 pt-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            Mukhya Folders
          </div>
          {HINGLISH_FOLDERS.map((folder) => {
            const active = currentPath === folder.path;
            return (
              <button
                key={folder.id}
                onClick={() => navigate(folder.path)}
                className={`relative flex items-center gap-2.5 rounded-[5px] px-3 py-2 text-left text-xs font-normal transition ${
                  active
                    ? 'bg-black/[0.06] font-medium text-slate-900 dark:bg-white/[0.08] dark:text-white'
                    : 'text-slate-700 hover:bg-black/[0.04] dark:text-slate-300 dark:hover:bg-white/[0.06]'
                }`}
              >
                {active && (
                  <span className="absolute bottom-1.5 left-0 top-1.5 w-[3px] rounded-full bg-[#0078d4]" />
                )}
                <Folder className={`h-4 w-4 ${active ? 'text-[#0078d4]' : 'text-amber-500'}`} />
                <span>{folder.label}</span>
              </button>
            );
          })}

          <div className="my-2 h-px bg-slate-200 dark:bg-white/10" />
          <button
            onClick={onOpenKachra}
            className="flex items-center gap-2.5 rounded-[5px] px-3 py-2 text-left text-xs font-normal text-slate-700 transition hover:bg-black/[0.04] dark:text-slate-300 dark:hover:bg-white/[0.06]"
          >
            <Trash2 className="h-4 w-4 text-slate-500" />
            <span>Kachra</span>
          </button>
        </aside>

        {/* Main listing */}
        <div className="flex flex-1 flex-col overflow-hidden">
          {/* Breadcrumbs */}
          <div className="flex shrink-0 items-center gap-1 overflow-x-auto border-b border-slate-200/50 px-4 py-2 text-xs text-slate-500 dark:border-white/5 dark:text-slate-400">
            <span className="font-semibold text-[#0078d4]">KHIDKI-OS</span>
            {breadcrumbs.map((part, idx) => {
              const pathUpTo = breadcrumbs.slice(0, idx + 1).join('/');
              return (
                <React.Fragment key={pathUpTo}>
                  <ChevronRight className="h-3.5 w-3.5 shrink-0 opacity-60" />
                  <button
                    onClick={() => navigate(pathUpTo)}
                    className="rounded px-1.5 py-0.5 hover:bg-black/[0.06] hover:text-slate-800 dark:hover:bg-white/10 dark:hover:text-white"
                  >
                    {part}
                  </button>
                </React.Fragment>
              );
            })}
          </div>

          <div
            className="flex-1 overflow-y-auto p-4"
            onClick={() => setSelectedPaths(new Set())}
          >
            {filtered.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center text-center text-slate-400">
                <Folder className="mb-2 h-12 w-12 opacity-30" />
                <p className="text-sm font-medium">Yeh folder abhi khali hai.</p>
                <p className="mt-1 text-xs">Upar se "Naya Folder" ya "Nayi File" bana sakte ho.</p>
              </div>
            ) : viewMode === 'grid' ? (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                {filtered.map((entry) => {
                  const isSel = selectedPaths.has(entry.path);
                  return (
                    <div
                      key={entry.path}
                      onClick={(e) => handleEntryClick(e, entry)}
                      onDoubleClick={(e) => {
                        e.stopPropagation();
                        handleOpenEntry(entry);
                      }}
                      className={`group relative flex cursor-default flex-col items-center gap-2 rounded-lg border p-3 text-center transition ${
                        isSel
                          ? 'border-[#0078d4]/60 bg-[#0078d4]/15'
                          : 'border-transparent hover:bg-black/[0.04] dark:hover:bg-white/[0.06]'
                      }`}
                    >
                      {/* Windows 11 Item Checkbox */}
                      <button
                        onClick={(e) => handleCheckboxClick(e, entry)}
                        title={isSel ? 'Unselect' : 'Select'}
                        className={`absolute left-2 top-2 flex h-4.5 w-4.5 items-center justify-center rounded-[4px] border transition ${
                          isSel
                            ? 'border-[#0078d4] bg-[#0078d4] text-white opacity-100'
                            : 'border-slate-400/70 bg-white/80 opacity-0 group-hover:opacity-100 dark:bg-slate-800/80'
                        }`}
                        style={{ width: 18, height: 18 }}
                      >
                        {isSel && <Check className="h-3 w-3" strokeWidth={3} />}
                      </button>

                      {entry.isDirectory ? (
                        <Folder className="h-11 w-11 fill-amber-400/90 text-amber-500" />
                      ) : isImageFile(entry.name) ? (
                        <ImageIcon className="h-10 w-10 text-violet-500" />
                      ) : isTextFile(entry.name) ? (
                        <FileText className="h-10 w-10 text-sky-500" />
                      ) : (
                        <File className="h-10 w-10 text-slate-400" />
                      )}
                      <span className="line-clamp-2 w-full break-words text-xs font-medium">
                        {entry.name}
                      </span>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="space-y-1">
                {filtered.map((entry) => {
                  const isSel = selectedPaths.has(entry.path);
                  return (
                    <div
                      key={entry.path}
                      onClick={(e) => handleEntryClick(e, entry)}
                      onDoubleClick={(e) => {
                        e.stopPropagation();
                        handleOpenEntry(entry);
                      }}
                      className={`group flex w-full cursor-default items-center justify-between rounded-md border px-3 py-2 text-left text-xs transition ${
                        isSel
                          ? 'border-[#0078d4]/60 bg-[#0078d4]/15'
                          : 'border-transparent hover:bg-black/[0.04] dark:hover:bg-white/[0.06]'
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <button
                          onClick={(e) => handleCheckboxClick(e, entry)}
                          className={`flex shrink-0 items-center justify-center rounded-[4px] border transition ${
                            isSel
                              ? 'border-[#0078d4] bg-[#0078d4] text-white opacity-100'
                              : 'border-slate-400/70 opacity-30 group-hover:opacity-100'
                          }`}
                          style={{ width: 16, height: 16 }}
                        >
                          {isSel && <Check className="h-2.5 w-2.5" strokeWidth={3} />}
                        </button>
                        {entry.isDirectory ? (
                          <Folder className="h-4 w-4 shrink-0 fill-amber-400/90 text-amber-500" />
                        ) : isImageFile(entry.name) ? (
                          <ImageIcon className="h-4 w-4 shrink-0 text-violet-500" />
                        ) : (
                          <FileText className="h-4 w-4 shrink-0 text-sky-500" />
                        )}
                        <span className="truncate font-medium">{entry.name}</span>
                      </div>
                      <div className="flex shrink-0 items-center gap-6 text-[11px] text-slate-500 dark:text-slate-400">
                        <span>{entry.isDirectory ? 'Folder' : formatBytes(entry.size)}</span>
                        <span className="hidden sm:inline">
                          {formatRelativeTime(entry.modifiedAt)}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Status bar */}
          <div className="flex h-7 shrink-0 items-center justify-between border-t border-slate-200/60 bg-slate-50/70 px-4 text-[11px] text-slate-500 dark:border-white/10 dark:bg-black/20 dark:text-slate-400">
            <span>
              {filtered.length} items
              {selectedPaths.size > 0 && `  •  ${selectedPaths.size} chune gaye`}
            </span>
            <span>Cmd+Click multi-select &bull; Shift+Click range &bull; Cmd+A sab</span>
          </div>
        </div>
      </div>

      {/* Create / Rename Modal */}
      {modalMode !== 'none' && (
        <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/40 backdrop-blur-sm">
          <div className="w-80 rounded-lg border border-slate-300/60 bg-white p-5 shadow-2xl dark:border-white/15 dark:bg-[#2c2c2c]">
            <h4 className="text-sm font-semibold">
              {modalMode === 'new-folder'
                ? 'Naya Folder Banao'
                : modalMode === 'new-file'
                  ? 'Nayi File Banao'
                  : 'Naam Badlo'}
            </h4>
            <input
              value={modalInput}
              onChange={(e) => setModalInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  if (modalMode === 'new-folder') handleCreateFolder();
                  else if (modalMode === 'new-file') handleCreateFile();
                  else handleRename();
                } else if (e.key === 'Escape') {
                  setModalMode('none');
                }
              }}
              placeholder={modalMode === 'new-folder' ? 'Folder ka naam...' : 'File ka naam...'}
              autoFocus
              className="mt-3 w-full rounded-md border border-slate-300 bg-transparent px-3 py-2 text-xs outline-none focus:border-[#0078d4] dark:border-white/20"
            />
            <div className="mt-4 flex justify-end gap-2">
              <button
                onClick={() => setModalMode('none')}
                className="rounded-md px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-black/[0.06] dark:text-slate-300 dark:hover:bg-white/10"
              >
                Radd Karo
              </button>
              <button
                onClick={() => {
                  if (modalMode === 'new-folder') handleCreateFolder();
                  else if (modalMode === 'new-file') handleCreateFile();
                  else handleRename();
                }}
                className="rounded-md bg-[#0078d4] px-3.5 py-1.5 text-xs font-medium text-white hover:bg-[#106ebe]"
              >
                Theek Hai
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Built-in Text File Editor */}
      {editorFile && (
        <div className="absolute inset-0 z-20 flex flex-col bg-white dark:bg-[#1e1e1e]">
          <div className="flex items-center justify-between border-b border-slate-200 px-4 py-2.5 dark:border-white/10">
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-[#0078d4]" />
              <span className="text-xs font-semibold">{editorFile.name}</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={handleSaveEditor}
                className="flex items-center gap-1.5 rounded-md bg-[#0078d4] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#106ebe]"
              >
                <Save className="h-3.5 w-3.5" />
                Save Karo
              </button>
              <button
                onClick={() => setEditorFile(null)}
                className="rounded-md p-1.5 text-slate-500 hover:bg-black/[0.06] dark:hover:bg-white/10"
                title="Band Karo"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
          <textarea
            value={editorFile.content}
            onChange={(e) => setEditorFile({ ...editorFile, content: e.target.value })}
            className="flex-1 resize-none bg-transparent p-4 font-mono text-xs leading-relaxed outline-none"
            placeholder="Yahan likhna shuru karein..."
          />
        </div>
      )}
    </div>
  );
};
