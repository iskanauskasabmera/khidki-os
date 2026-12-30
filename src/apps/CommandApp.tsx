import React, { useEffect, useRef, useState } from 'react';
import { AppId, KhidkiSettings } from '../types/khidki';
import { khidkiService } from '../services/khidkiService';
import { formatBytes, formatUptime } from '../utils/format';

interface CommandAppProps {
  settings: KhidkiSettings;
  onUpdateSettings: (patch: Partial<KhidkiSettings>) => void;
  onOpenApp: (appId: AppId) => void;
}

interface TermLine {
  id: number;
  type: 'input' | 'output' | 'error' | 'accent';
  text: string;
}

export const CommandApp: React.FC<CommandAppProps> = ({
  settings,
  onUpdateSettings,
  onOpenApp,
}) => {
  const [cwd, setCwd] = useState('Users/Default');
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [historyIdx, setHistoryIdx] = useState(-1);
  const [lines, setLines] = useState<TermLine[]>([
    { id: 1, type: 'accent', text: 'KHIDKI OS Command v1.0 — "Apni Duniya, Apni Khidki"' },
    { id: 2, type: 'output', text: 'Madad ke liye "help" type karein aur Enter dabayein.\n' },
  ]);
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [lines]);

  const append = (text: string, type: TermLine['type'] = 'output') => {
    setLines((prev) => [...prev, { id: Date.now() + Math.random(), type, text }]);
  };

  const resolveRel = (arg: string): string => {
    if (!arg || arg === '~') return 'Users/Default';
    if (arg === '/') return '';
    const base = arg.startsWith('/') ? [] : cwd.split('/').filter(Boolean);
    for (const part of arg.split('/')) {
      if (!part || part === '.') continue;
      if (part === '..') base.pop();
      else base.push(part);
    }
    return base.join('/');
  };

  const runCommand = async (raw: string) => {
    const trimmed = raw.trim();
    append(`${settings.userName.toLowerCase()}@khidki:~/${cwd}$ ${trimmed}`, 'input');
    if (!trimmed) return;

    setHistory((h) => [trimmed, ...h.slice(0, 49)]);
    setHistoryIdx(-1);

    const parts = trimmed.match(/(?:[^\s"]+|"[^"]*")+/g) || [];
    const cmd = (parts[0] || '').toLowerCase();
    const args = parts.slice(1).map((a) => a.replace(/^"|"$/g, ''));

    try {
      switch (cmd) {
        case 'help':
          append(
            [
              'Uplabdh Commands:',
              '  help          - Sabhi commands dikhao',
              '  ls [folder]   - Files aur folders ki list',
              '  cd <folder>   - Folder badlo',
              '  pwd           - Abhi ka folder path',
              '  cat <file>    - File ka text padho',
              '  mkdir <name>  - Naya folder banao',
              '  touch <name>  - Nayi file banao',
              '  rm <name>     - File ko Kachra mein bhejo',
              '  echo <text>   - Text print karo',
              '  open <app>    - App kholo (files, browser, hisab, tasveer, yaadein, likho, jugaad, kachra)',
              '  theme <mode>  - dark ya light mode lagao',
              '  neofetch      - KHIDKI OS system details',
              '  whoami        - Current user ka naam',
              '  date          - Aaj ki tareekh aur samay',
              '  clear         - Screen saaf karo',
            ].join('\n')
          );
          break;

        case 'clear':
        case 'cls':
          setLines([]);
          break;

        case 'pwd':
          append(`KHIDKI-OS/${cwd}`);
          break;

        case 'whoami':
          append(`${settings.userFullName} (${settings.userRole})`);
          break;

        case 'date':
          append(new Date().toString());
          break;

        case 'echo':
          append(args.join(' '));
          break;

        case 'khidki':
          append('Namaste! KHIDKI OS — Apni Duniya, Apni Khidki.', 'accent');
          break;

        case 'ls': {
          const target = resolveRel(args[0] || cwd);
          const list = await khidkiService.fs.list(target);
          if (list.length === 0) {
            append('(folder khali hai)');
          } else {
            append(
              list
                .map((e) => (e.isDirectory ? `[DIR]  ${e.name}/` : `       ${e.name}  (${formatBytes(e.size)})`))
                .join('\n')
            );
          }
          break;
        }

        case 'cd': {
          const target = resolveRel(args[0] || '~');
          const exists = await khidkiService.fs.exists(target);
          if (!exists && target !== '') {
            append(`Folder nahi mila: ${args[0]}`, 'error');
          } else {
            setCwd(target);
          }
          break;
        }

        case 'cat': {
          if (!args[0]) {
            append('Istemal: cat <filename>', 'error');
            break;
          }
          const target = resolveRel(args[0]);
          const text = await khidkiService.fs.readText(target);
          append(text || '(file khali hai)');
          break;
        }

        case 'mkdir': {
          if (!args[0]) {
            append('Istemal: mkdir <foldername>', 'error');
            break;
          }
          await khidkiService.fs.mkdir(resolveRel(args[0]));
          append(`Folder ban gaya: ${args[0]}`);
          break;
        }

        case 'touch': {
          if (!args[0]) {
            append('Istemal: touch <filename>', 'error');
            break;
          }
          await khidkiService.fs.writeText(resolveRel(args[0]), '');
          append(`File ban gayi: ${args[0]}`);
          break;
        }

        case 'rm': {
          if (!args[0]) {
            append('Istemal: rm <filename>', 'error');
            break;
          }
          await khidkiService.fs.moveToTrash(resolveRel(args[0]));
          append(`Kachra mein bhej diya: ${args[0]}`);
          break;
        }

        case 'theme': {
          if (args[0] === 'dark' || args[0] === 'light') {
            onUpdateSettings({ theme: args[0] });
            append(`Theme ab "${args[0]}" ho gayi hai.`);
          } else {
            append('Istemal: theme dark | theme light', 'error');
          }
          break;
        }

        case 'open': {
          const allowed: AppId[] = [
            'files',
            'browser',
            'hisab',
            'tasveer',
            'yaadein',
            'likho',
            'command',
            'jugaad',
            'kachra',
          ];
          const appName = (args[0] || '').toLowerCase() as AppId;
          if (allowed.includes(appName)) {
            onOpenApp(appName);
            append(`${appName} khul raha hai...`);
          } else {
            append(`App nahi mila. Try karo: ${allowed.join(', ')}`, 'error');
          }
          break;
        }

        case 'neofetch': {
          const info = await khidkiService.system.getInfo();
          append(
            [
              '  ┌────┬────┐   KHIDKI OS v' + info.version,
              '  │    │    │   --------------------------',
              '  ├────┼────┤   Tagline : ' + info.tagline,
              '  │    │    │   User    : ' + settings.userFullName,
              '  └────┴────┘   CPU     : ' + info.cpuCores + ' cores',
              '                RAM     : ' + formatBytes(info.totalMemoryBytes),
              '                Storage : ' + formatBytes(info.khidkiStorageUsedBytes) + ' used',
              '                Uptime  : ' + formatUptime(info.uptimeSeconds),
              '                Theme   : ' + settings.theme,
            ].join('\n'),
            'accent'
          );
          break;
        }

        case 'history':
          append(history.slice().reverse().join('\n') || '(koi history nahi)');
          break;

        default:
          append(`Command nahi mila: "${cmd}". "help" likh kar dekho.`, 'error');
      }
    } catch (err) {
      append(`Galti: ${err instanceof Error ? err.message : String(err)}`, 'error');
    }
  };

  return (
    <div
      className="flex h-full w-full flex-col bg-[#0c111d] p-4 font-mono text-[13px] text-slate-100"
      onClick={() => inputRef.current?.focus()}
    >
      <div className="flex-1 space-y-1.5 overflow-y-auto whitespace-pre-wrap break-words pr-1">
        {lines.map((line) => (
          <div
            key={line.id}
            className={
              line.type === 'error'
                ? 'text-rose-400'
                : line.type === 'accent'
                  ? 'text-sky-400'
                  : line.type === 'input'
                    ? 'text-emerald-400'
                    : 'text-slate-200'
            }
          >
            {line.text}
          </div>
        ))}
        <div ref={endRef} />
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          const val = input;
          setInput('');
          runCommand(val);
        }}
        className="mt-2 flex items-center gap-2 border-t border-white/10 pt-2.5"
      >
        <span className="shrink-0 text-emerald-400">
          {settings.userName.toLowerCase()}@khidki:~/{cwd}$
        </span>
        <input
          ref={inputRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'ArrowUp') {
              e.preventDefault();
              const next = Math.min(historyIdx + 1, history.length - 1);
              if (history[next]) {
                setHistoryIdx(next);
                setInput(history[next]);
              }
            } else if (e.key === 'ArrowDown') {
              e.preventDefault();
              const next = historyIdx - 1;
              if (next < 0) {
                setHistoryIdx(-1);
                setInput('');
              } else {
                setHistoryIdx(next);
                setInput(history[next] || '');
              }
            }
          }}
          autoFocus
          spellCheck={false}
          className="w-full bg-transparent text-slate-100 outline-none"
        />
      </form>
    </div>
  );
};
