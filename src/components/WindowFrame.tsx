import React, { useRef, useState } from 'react';
import { Minus, Square, X, Copy } from 'lucide-react';
import { SnapZone, WindowState } from '../types/khidki';
import { AppIcon } from './KhidkiIcons';

interface WindowFrameProps {
  win: WindowState;
  isActive: boolean;
  animationsEnabled: boolean;
  onFocus: () => void;
  onClose: () => void;
  onMinimize: () => void;
  onToggleMaximize: () => void;
  onUpdateBounds: (bounds: Partial<WindowState>) => void;
  onSnap: (zone: SnapZone) => void;
  onPreviewSnap: (zone: SnapZone) => void;
  children: React.ReactNode;
}

const TASKBAR_HEIGHT = 48;

export const WindowFrame: React.FC<WindowFrameProps> = ({
  win,
  isActive,
  animationsEnabled,
  onFocus,
  onClose,
  onMinimize,
  onToggleMaximize,
  onUpdateBounds,
  onSnap,
  onPreviewSnap,
  children,
}) => {
  const [showSnapMenu, setShowSnapMenu] = useState(false);
  const snapTimer = useRef<number | null>(null);

  if (win.isMinimized) return null;

  const detectSnapZone = (clientX: number, clientY: number): SnapZone => {
    const w = window.innerWidth;
    const h = window.innerHeight - TASKBAR_HEIGHT;
    const edge = 20;
    const corner = 110;
    if (clientX <= edge) {
      if (clientY <= corner) return 'top-left';
      if (clientY >= h - corner) return 'bottom-left';
      return 'left';
    }
    if (clientX >= w - edge) {
      if (clientY <= corner) return 'top-right';
      if (clientY >= h - corner) return 'bottom-right';
      return 'right';
    }
    if (clientY <= 10) return 'maximized';
    return 'none';
  };

  const handleTitleMouseDown = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest('button')) return;
    if (e.button !== 0) return;
    onFocus();

    const startX = e.clientX;
    const startY = e.clientY;
    let initX = win.x;
    let initY = win.y;
    let moved = false;
    let wasMaximized = win.isMaximized || win.snapZone !== 'none';
    let lastZone: SnapZone = 'none';

    const onMouseMove = (ev: MouseEvent) => {
      const dx = ev.clientX - startX;
      const dy = ev.clientY - startY;
      if (!moved && Math.abs(dx) < 4 && Math.abs(dy) < 4) return;
      moved = true;

      if (wasMaximized && win.prevBounds) {
        const ratio = ev.clientX / window.innerWidth;
        initX = ev.clientX - win.prevBounds.width * ratio;
        initY = Math.max(0, ev.clientY - 14);
        onUpdateBounds({
          isMaximized: false,
          snapZone: 'none',
          width: win.prevBounds.width,
          height: win.prevBounds.height,
          x: initX,
          y: initY,
        });
        wasMaximized = false;
      } else {
        onUpdateBounds({
          x: initX + dx,
          y: Math.max(0, Math.min(ev.clientY - (startY - initY), window.innerHeight - TASKBAR_HEIGHT - 32)),
          isMaximized: false,
          snapZone: 'none',
        });
      }

      lastZone = detectSnapZone(ev.clientX, ev.clientY);
      onPreviewSnap(lastZone);
    };

    const onMouseUp = () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      if (lastZone !== 'none') onSnap(lastZone);
      onPreviewSnap('none');
    };

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
  };

  const handleResizeMouseDown = (e: React.MouseEvent, dir: 'e' | 's' | 'se' | 'w' | 'sw') => {
    e.stopPropagation();
    e.preventDefault();
    onFocus();

    const startX = e.clientX;
    const startY = e.clientY;
    const startW = win.width;
    const startH = win.height;
    const startLeft = win.x;

    const onMouseMove = (ev: MouseEvent) => {
      const dx = ev.clientX - startX;
      const dy = ev.clientY - startY;
      const next: Partial<WindowState> = { snapZone: 'none', isMaximized: false };
      if (dir.includes('e')) next.width = Math.max(win.minWidth, startW + dx);
      if (dir.includes('s')) next.height = Math.max(win.minHeight, startH + dy);
      if (dir.includes('w')) {
        const proposedW = Math.max(win.minWidth, startW - dx);
        next.width = proposedW;
        next.x = startLeft + (startW - proposedW);
      }
      onUpdateBounds(next);
    };

    const onMouseUp = () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
  };

  const isFullEdge = win.isMaximized || win.snapZone === 'maximized';

  const openSnapPopover = () => {
    if (snapTimer.current) window.clearTimeout(snapTimer.current);
    snapTimer.current = window.setTimeout(() => setShowSnapMenu(true), 220);
  };

  const closeSnapPopover = () => {
    if (snapTimer.current) window.clearTimeout(snapTimer.current);
    snapTimer.current = window.setTimeout(() => setShowSnapMenu(false), 180);
  };

  return (
    <div
      onMouseDown={onFocus}
      style={{
        left: win.x,
        top: win.y,
        width: win.width,
        height: win.height,
        zIndex: win.zIndex,
      }}
      className={`fixed flex flex-col overflow-hidden border transition-shadow duration-150 ${
        isFullEdge ? 'rounded-none border-transparent' : 'rounded-lg'
      } ${
        isActive
          ? 'border-[#757575]/45 shadow-[0_24px_56px_rgba(0,0,0,0.34),0_2px_10px_rgba(0,0,0,0.18)] dark:border-white/20'
          : 'border-[#757575]/25 shadow-[0_10px_28px_rgba(0,0,0,0.18)] dark:border-white/10'
      } ${animationsEnabled ? 'animate-win-open' : ''} mica-surface`}
    >
      {/* Authentic Windows 11 32px Title Bar with flush caption buttons */}
      <div
        onMouseDown={handleTitleMouseDown}
        onDoubleClick={onToggleMaximize}
        className={`flex h-8 shrink-0 items-center justify-between pl-3 select-none ${
          isActive
            ? 'bg-transparent'
            : 'opacity-75'
        }`}
      >
        <div className="flex min-w-0 items-center gap-2">
          <AppIcon appId={win.appId} size={16} />
          <span className="truncate text-[12px] font-normal text-slate-800 dark:text-slate-100">
            {win.title}
          </span>
        </div>

        {/* Flush 46px Windows 11 caption controls */}
        <div className="relative flex h-full items-center">
          <button
            onClick={onMinimize}
            title="Chhota Karo"
            className="flex h-full w-[46px] items-center justify-center text-slate-700 transition hover:bg-black/[0.06] dark:text-slate-200 dark:hover:bg-white/[0.08]"
          >
            <Minus className="h-3 w-3" strokeWidth={1.6} />
          </button>

          <div
            className="relative h-full"
            onMouseEnter={openSnapPopover}
            onMouseLeave={closeSnapPopover}
          >
            <button
              onClick={onToggleMaximize}
              title={isFullEdge ? 'Wapas Chhota Karo' : 'Bada Karo'}
              className="flex h-full w-[46px] items-center justify-center text-slate-700 transition hover:bg-black/[0.06] dark:text-slate-200 dark:hover:bg-white/[0.08]"
            >
              {isFullEdge ? (
                <Copy className="h-2.5 w-2.5 rotate-90" strokeWidth={1.6} />
              ) : (
                <Square className="h-2.5 w-2.5" strokeWidth={1.6} />
              )}
            </button>

            {showSnapMenu && (
              <div
                onMouseEnter={openSnapPopover}
                onMouseLeave={closeSnapPopover}
                className="win11-flyout absolute right-0 top-9 z-50 grid grid-cols-2 gap-2.5 rounded-lg p-3"
              >
                {/* 50/50 split */}
                <div className="flex h-12 w-20 gap-1">
                  <button
                    onClick={() => { onSnap('left'); setShowSnapMenu(false); }}
                    title="Left Half"
                    className="h-full flex-1 rounded-[3px] border border-slate-400/50 bg-slate-300/60 transition hover:border-[#0078d4] hover:bg-[#0078d4] dark:border-white/20 dark:bg-white/15"
                  />
                  <button
                    onClick={() => { onSnap('right'); setShowSnapMenu(false); }}
                    title="Right Half"
                    className="h-full flex-1 rounded-[3px] border border-slate-400/50 bg-slate-300/60 transition hover:border-[#0078d4] hover:bg-[#0078d4] dark:border-white/20 dark:bg-white/15"
                  />
                </div>
                {/* 66/33 split */}
                <div className="flex h-12 w-20 gap-1">
                  <button
                    onClick={() => { onSnap('left'); setShowSnapMenu(false); }}
                    title="Left Main"
                    className="h-full w-2/3 rounded-[3px] border border-slate-400/50 bg-slate-300/60 transition hover:border-[#0078d4] hover:bg-[#0078d4] dark:border-white/20 dark:bg-white/15"
                  />
                  <button
                    onClick={() => { onSnap('right'); setShowSnapMenu(false); }}
                    title="Right Side"
                    className="h-full w-1/3 rounded-[3px] border border-slate-400/50 bg-slate-300/60 transition hover:border-[#0078d4] hover:bg-[#0078d4] dark:border-white/20 dark:bg-white/15"
                  />
                </div>
                {/* 4-corner quad */}
                <div className="grid h-12 w-20 grid-cols-2 gap-1">
                  <button onClick={() => { onSnap('top-left'); setShowSnapMenu(false); }} title="Top Left" className="rounded-[3px] border border-slate-400/50 bg-slate-300/60 transition hover:border-[#0078d4] hover:bg-[#0078d4] dark:border-white/20 dark:bg-white/15" />
                  <button onClick={() => { onSnap('top-right'); setShowSnapMenu(false); }} title="Top Right" className="rounded-[3px] border border-slate-400/50 bg-slate-300/60 transition hover:border-[#0078d4] hover:bg-[#0078d4] dark:border-white/20 dark:bg-white/15" />
                  <button onClick={() => { onSnap('bottom-left'); setShowSnapMenu(false); }} title="Bottom Left" className="rounded-[3px] border border-slate-400/50 bg-slate-300/60 transition hover:border-[#0078d4] hover:bg-[#0078d4] dark:border-white/20 dark:bg-white/15" />
                  <button onClick={() => { onSnap('bottom-right'); setShowSnapMenu(false); }} title="Bottom Right" className="rounded-[3px] border border-slate-400/50 bg-slate-300/60 transition hover:border-[#0078d4] hover:bg-[#0078d4] dark:border-white/20 dark:bg-white/15" />
                </div>
                {/* Maximize */}
                <button
                  onClick={() => { onSnap('maximized'); setShowSnapMenu(false); }}
                  title="Poora Screen"
                  className="h-12 w-20 rounded-[3px] border border-slate-400/50 bg-slate-300/60 transition hover:border-[#0078d4] hover:bg-[#0078d4] dark:border-white/20 dark:bg-white/15"
                />
              </div>
            )}
          </div>

          <button
            onClick={onClose}
            title="Band Karo"
            className="flex h-full w-[46px] items-center justify-center text-slate-700 transition hover:bg-[#c42b1c] hover:text-white dark:text-slate-200"
          >
            <X className="h-3.5 w-3.5" strokeWidth={1.6} />
          </button>
        </div>
      </div>

      {/* App Content */}
      <div className="relative flex-1 overflow-hidden bg-white/90 dark:bg-[#202020]/95">
        {children}
      </div>

      {/* Resize handles */}
      {!isFullEdge && (
        <>
          <div onMouseDown={(e) => handleResizeMouseDown(e, 'e')} className="absolute bottom-2 right-0 top-8 w-1.5 cursor-ew-resize" />
          <div onMouseDown={(e) => handleResizeMouseDown(e, 'w')} className="absolute bottom-2 left-0 top-8 w-1.5 cursor-ew-resize" />
          <div onMouseDown={(e) => handleResizeMouseDown(e, 's')} className="absolute bottom-0 left-2 right-2 h-1.5 cursor-ns-resize" />
          <div onMouseDown={(e) => handleResizeMouseDown(e, 'se')} className="absolute bottom-0 right-0 h-3.5 w-3.5 cursor-nwse-resize" />
          <div onMouseDown={(e) => handleResizeMouseDown(e, 'sw')} className="absolute bottom-0 left-0 h-3.5 w-3.5 cursor-nesw-resize" />
        </>
      )}
    </div>
  );
};
