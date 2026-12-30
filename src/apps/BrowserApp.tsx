import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Globe,
  Home,
  Lock,
  Plus,
  RotateCw,
  Search,
  Star,
  X,
} from 'lucide-react';
import { KhidkiLogo } from '../components/KhidkiIcons';

interface BrowserTab {
  id: string;
  title: string;
  url: string;
  inputValue: string;
  isLoading: boolean;
  canGoBack: boolean;
  canGoForward: boolean;
}

interface BookmarkItem {
  id: string;
  title: string;
  url: string;
}

const DEFAULT_BOOKMARKS: BookmarkItem[] = [
  { id: 'bm-google', title: 'Google', url: 'https://www.google.com' },
  { id: 'bm-youtube', title: 'YouTube', url: 'https://www.youtube.com' },
  { id: 'bm-wiki', title: 'Wikipedia', url: 'https://www.wikipedia.org' },
  { id: 'bm-github', title: 'GitHub', url: 'https://github.com' },
  { id: 'bm-mdn', title: 'MDN Docs', url: 'https://developer.mozilla.org' },
];

const NEW_TAB_URL = 'khidki://newtab';

function normalizeInputToUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed || trimmed === NEW_TAB_URL) return NEW_TAB_URL;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (trimmed.includes('.') && !trimmed.includes(' ')) {
    return `https://${trimmed}`;
  }
  return `https://www.google.com/search?q=${encodeURIComponent(trimmed)}`;
}

function createTab(initialUrl = NEW_TAB_URL): BrowserTab {
  return {
    id: `tab-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    title: initialUrl === NEW_TAB_URL ? 'Naya Tab' : initialUrl,
    url: initialUrl,
    inputValue: initialUrl === NEW_TAB_URL ? '' : initialUrl,
    isLoading: false,
    canGoBack: false,
    canGoForward: false,
  };
}

interface WebviewElement extends HTMLElement {
  src: string;
  goBack: () => void;
  goForward: () => void;
  reload: () => void;
  stop: () => void;
  canGoBack: () => boolean;
  canGoForward: () => boolean;
  getURL: () => string;
}

const isElectronEnv =
  typeof window !== 'undefined' && Boolean(window.khidkiAPI);

export const BrowserApp: React.FC = () => {
  const [tabs, setTabs] = useState<BrowserTab[]>(() => [createTab(NEW_TAB_URL)]);
  const [activeTabId, setActiveTabId] = useState<string>(() => '');
  const [bookmarks, setBookmarks] = useState<BookmarkItem[]>(() => {
    try {
      const saved = localStorage.getItem('khidki_browser_bookmarks');
      return saved ? JSON.parse(saved) : DEFAULT_BOOKMARKS;
    } catch {
      return DEFAULT_BOOKMARKS;
    }
  });
  const [newTabSearch, setNewTabSearch] = useState('');
  const webviewRefs = useRef<Record<string, WebviewElement | null>>({});
  const omniboxRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!activeTabId && tabs.length > 0) {
      setActiveTabId(tabs[0].id);
    }
  }, [activeTabId, tabs]);

  const activeTab = tabs.find((t) => t.id === activeTabId) || tabs[0];

  const updateTab = (id: string, patch: Partial<BrowserTab>) => {
    setTabs((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch } : t)));
  };

  const navigateTab = (id: string, raw: string) => {
    const targetUrl = normalizeInputToUrl(raw);
    updateTab(id, {
      url: targetUrl,
      inputValue: targetUrl === NEW_TAB_URL ? '' : targetUrl,
      title: targetUrl === NEW_TAB_URL ? 'Naya Tab' : targetUrl.replace(/^https?:\/\//, ''),
      isLoading: targetUrl !== NEW_TAB_URL,
    });
    setNewTabSearch('');
  };

  const addNewTab = (url = NEW_TAB_URL) => {
    const next = createTab(url);
    setTabs((prev) => [...prev, next]);
    setActiveTabId(next.id);
    setTimeout(() => omniboxRef.current?.focus(), 40);
  };

  const closeTab = (id: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    setTabs((prev) => {
      if (prev.length <= 1) {
        const fresh = createTab(NEW_TAB_URL);
        setActiveTabId(fresh.id);
        return [fresh];
      }
      const idx = prev.findIndex((t) => t.id === id);
      const next = prev.filter((t) => t.id !== id);
      if (id === activeTabId) {
        const fallback = next[Math.max(0, idx - 1)] || next[0];
        setActiveTabId(fallback.id);
      }
      return next;
    });
  };

  const toggleBookmark = () => {
    if (!activeTab || activeTab.url === NEW_TAB_URL) return;
    const exists = bookmarks.some((b) => b.url === activeTab.url);
    const next = exists
      ? bookmarks.filter((b) => b.url !== activeTab.url)
      : [
          ...bookmarks,
          {
            id: `bm-${Date.now()}`,
            title: activeTab.title.slice(0, 22) || activeTab.url,
            url: activeTab.url,
          },
        ];
    setBookmarks(next);
    try {
      localStorage.setItem('khidki_browser_bookmarks', JSON.stringify(next));
    } catch {
      // ignore quota error
    }
  };

  const isBookmarked =
    activeTab && activeTab.url !== NEW_TAB_URL && bookmarks.some((b) => b.url === activeTab.url);

  // Attach Electron webview event listeners safely
  const attachWebviewListeners = (tabId: string, el: WebviewElement | null) => {
    if (!el || webviewRefs.current[tabId] === el) return;
    webviewRefs.current[tabId] = el;

    el.addEventListener('did-start-loading', () => {
      updateTab(tabId, { isLoading: true });
    });
    el.addEventListener('did-stop-loading', () => {
      let back = false;
      let fwd = false;
      let currUrl = '';
      try {
        back = el.canGoBack();
        fwd = el.canGoForward();
        currUrl = el.getURL();
      } catch {
        // ignore before ready
      }
      updateTab(tabId, {
        isLoading: false,
        canGoBack: back,
        canGoForward: fwd,
        ...(currUrl ? { url: currUrl, inputValue: currUrl } : {}),
      });
    });
    el.addEventListener('page-title-updated', (ev: Event) => {
      const title = (ev as Event & { title?: string }).title;
      if (title) updateTab(tabId, { title });
    });
    el.addEventListener('did-navigate', (ev: Event) => {
      const nextUrl = (ev as Event & { url?: string }).url;
      if (nextUrl) updateTab(tabId, { url: nextUrl, inputValue: nextUrl });
    });
    el.addEventListener('did-navigate-in-page', (ev: Event) => {
      const nextUrl = (ev as Event & { url?: string }).url;
      if (nextUrl) updateTab(tabId, { url: nextUrl, inputValue: nextUrl });
    });
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'l') {
      e.preventDefault();
      e.stopPropagation();
      omniboxRef.current?.focus();
      omniboxRef.current?.select();
    } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 't') {
      e.preventDefault();
      e.stopPropagation();
      addNewTab(NEW_TAB_URL);
    }
  };

  const activeWebview = activeTab ? webviewRefs.current[activeTab.id] : null;

  return (
    <div
      tabIndex={-1}
      onKeyDown={handleKeyDown}
      className="flex h-full w-full flex-col bg-[#f1f3f4] text-slate-900 outline-none dark:bg-[#202124] dark:text-slate-100"
    >
      {/* Chrome-Style Tab Bar */}
      <div className="flex h-10 shrink-0 items-end gap-1 bg-[#dee1e6] px-2 pt-1.5 dark:bg-[#17171a]">
        <div className="flex min-w-0 flex-1 items-end gap-1 overflow-x-auto">
          {tabs.map((tab) => {
            const isActive = tab.id === activeTab?.id;
            return (
              <div
                key={tab.id}
                onClick={() => setActiveTabId(tab.id)}
                className={`group flex h-8 max-w-[210px] min-w-[120px] flex-1 cursor-pointer items-center justify-between gap-2 rounded-t-lg px-3 text-[12px] transition ${
                  isActive
                    ? 'bg-white text-slate-900 shadow-sm dark:bg-[#2b2d31] dark:text-white'
                    : 'text-slate-600 hover:bg-white/45 dark:text-slate-400 dark:hover:bg-white/[0.06]'
                }`}
              >
                <div className="flex min-w-0 items-center gap-2">
                  {tab.isLoading ? (
                    <span className="h-3 w-3 shrink-0 animate-spin rounded-full border-2 border-[#0078d4] border-t-transparent" />
                  ) : (
                    <Globe className="h-3.5 w-3.5 shrink-0 opacity-75" />
                  )}
                  <span className="truncate">{tab.title || 'Naya Tab'}</span>
                </div>
                <button
                  onClick={(e) => closeTab(tab.id, e)}
                  title="Tab Band Karo"
                  className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-slate-500 opacity-70 transition hover:bg-black/10 hover:opacity-100 dark:hover:bg-white/15"
                >
                  <X className="h-2.5 w-2.5" />
                </button>
              </div>
            );
          })}
        </div>

        <button
          onClick={() => addNewTab(NEW_TAB_URL)}
          title="Naya Tab (Cmd+T)"
          className="mb-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-slate-700 transition hover:bg-black/10 dark:text-slate-200 dark:hover:bg-white/10"
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>

      {/* Omnibox Navigation Toolbar */}
      <div className="flex h-11 shrink-0 items-center gap-1.5 border-b border-slate-200/80 bg-white px-2.5 dark:border-white/[0.08] dark:bg-[#2b2d31]">
        <button
          onClick={() => {
            try {
              activeWebview?.goBack();
            } catch {
              // ignore
            }
          }}
          disabled={!activeTab?.canGoBack}
          title="Piche"
          className="flex h-8 w-8 items-center justify-center rounded-full text-slate-600 transition hover:bg-black/[0.06] disabled:opacity-35 dark:text-slate-300 dark:hover:bg-white/10"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>
        <button
          onClick={() => {
            try {
              activeWebview?.goForward();
            } catch {
              // ignore
            }
          }}
          disabled={!activeTab?.canGoForward}
          title="Aage"
          className="flex h-8 w-8 items-center justify-center rounded-full text-slate-600 transition hover:bg-black/[0.06] disabled:opacity-35 dark:text-slate-300 dark:hover:bg-white/10"
        >
          <ArrowRight className="h-4 w-4" />
        </button>
        <button
          onClick={() => {
            if (!activeTab) return;
            if (activeTab.isLoading) {
              activeWebview?.stop();
            } else {
              try {
                activeWebview?.reload();
              } catch {
                // ignore
              }
            }
          }}
          title="Taza Karo"
          className="flex h-8 w-8 items-center justify-center rounded-full text-slate-600 transition hover:bg-black/[0.06] dark:text-slate-300 dark:hover:bg-white/10"
        >
          <RotateCw className={`h-3.5 w-3.5 ${activeTab?.isLoading ? 'animate-spin' : ''}`} />
        </button>
        <button
          onClick={() => activeTab && navigateTab(activeTab.id, NEW_TAB_URL)}
          title="Home"
          className="flex h-8 w-8 items-center justify-center rounded-full text-slate-600 transition hover:bg-black/[0.06] dark:text-slate-300 dark:hover:bg-white/10"
        >
          <Home className="h-3.5 w-3.5" />
        </button>

        {/* Pill URL / Search Bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (activeTab) navigateTab(activeTab.id, activeTab.inputValue);
          }}
          className="mx-1 flex h-8 flex-1 items-center gap-2 rounded-full border border-transparent bg-[#f1f3f4] px-3.5 transition focus-within:border-[#0078d4] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#0078d4]/20 dark:bg-[#1e1f22] dark:focus-within:bg-[#1e1f22]"
        >
          {activeTab?.url.startsWith('https://') ? (
            <Lock className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
          ) : (
            <Search className="h-3.5 w-3.5 shrink-0 text-slate-400" />
          )}
          <input
            ref={omniboxRef}
            value={activeTab?.inputValue || ''}
            onChange={(e) => activeTab && updateTab(activeTab.id, { inputValue: e.target.value })}
            placeholder="Dhoondo ya website ka URL likho (jaise google.com)"
            className="w-full bg-transparent text-[12.5px] outline-none placeholder:text-slate-500 dark:placeholder:text-slate-400"
          />
          {activeTab && activeTab.url !== NEW_TAB_URL && (
            <button
              type="button"
              onClick={toggleBookmark}
              title={isBookmarked ? 'Bookmark Hatao' : 'Bookmark Karo'}
              className="shrink-0 text-slate-400 transition hover:text-amber-500"
            >
              <Star
                className={`h-3.5 w-3.5 ${isBookmarked ? 'fill-amber-400 text-amber-400' : ''}`}
              />
            </button>
          )}
        </form>
      </div>

      {/* Bookmarks Bar */}
      <div className="flex h-8 shrink-0 items-center gap-1 overflow-x-auto border-b border-slate-200/70 bg-white px-3 text-[11.5px] dark:border-white/[0.07] dark:bg-[#2b2d31]">
        {bookmarks.map((bm) => (
          <button
            key={bm.id}
            onClick={() => activeTab && navigateTab(activeTab.id, bm.url)}
            className="flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-slate-700 transition hover:bg-black/[0.06] dark:text-slate-200 dark:hover:bg-white/10"
          >
            <Globe className="h-3 w-3 text-[#0078d4]" />
            <span>{bm.title}</span>
          </button>
        ))}
      </div>

      {/* Viewport */}
      <div className="relative flex-1 bg-white dark:bg-[#202124]">
        {tabs.map((tab) => {
          const isCurrent = tab.id === activeTab?.id;
          if (tab.url === NEW_TAB_URL) {
            return (
              <div
                key={tab.id}
                className={`${
                  isCurrent ? 'flex' : 'hidden'
                } h-full w-full flex-col items-center justify-center bg-gradient-to-b from-slate-50 to-slate-100 p-6 dark:from-[#1f222a] dark:to-[#15171c]`}
              >
                <div className="flex items-center gap-3">
                  <KhidkiLogo size={52} />
                  <div>
                    <h2 className="text-3xl font-semibold tracking-tight text-slate-800 dark:text-white">
                      KHIDKI <span className="text-[#0078d4]">Browser</span>
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Tez, surakshit aur aapki apni khidki
                    </p>
                  </div>
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (newTabSearch.trim()) navigateTab(tab.id, newTabSearch);
                  }}
                  className="mt-8 flex h-12 w-full max-w-xl items-center gap-3 rounded-full border border-slate-300/80 bg-white px-5 shadow-md transition focus-within:border-[#0078d4] focus-within:ring-2 focus-within:ring-[#0078d4]/20 dark:border-white/10 dark:bg-[#2b2d31]"
                >
                  <Search className="h-4.5 w-4.5 text-slate-400" />
                  <input
                    value={newTabSearch}
                    onChange={(e) => setNewTabSearch(e.target.value)}
                    placeholder="Google par dhoondo ya URL daalo..."
                    autoFocus
                    className="w-full bg-transparent text-sm outline-none placeholder:text-slate-400"
                  />
                </form>

                <div className="mt-8 grid grid-cols-3 gap-4 sm:grid-cols-5">
                  {bookmarks.slice(0, 5).map((bm) => (
                    <button
                      key={bm.id}
                      onClick={() => navigateTab(tab.id, bm.url)}
                      className="group flex flex-col items-center gap-2 rounded-xl px-4 py-3 transition hover:bg-black/[0.05] dark:hover:bg-white/[0.07]"
                    >
                      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white shadow-sm ring-1 ring-black/[0.06] transition group-hover:scale-105 dark:bg-[#2b2d31] dark:ring-white/10">
                        <Globe className="h-5 w-5 text-[#0078d4]" />
                      </div>
                      <span className="text-xs font-medium text-slate-700 dark:text-slate-200">
                        {bm.title}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            );
          }

          return isElectronEnv ? (
            <webview
              key={tab.id}
              ref={(el) => attachWebviewListeners(tab.id, el as unknown as WebviewElement | null)}
              src={tab.url}
              className={`${isCurrent ? 'flex' : 'hidden'} h-full w-full`}
              style={{ width: '100%', height: '100%' }}
            />
          ) : (
            <iframe
              key={tab.id}
              src={tab.url}
              title={tab.title}
              className={`${isCurrent ? 'block' : 'hidden'} h-full w-full border-0`}
            />
          );
        })}
      </div>
    </div>
  );
};
