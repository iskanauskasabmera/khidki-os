import React, { useEffect, useState } from 'react';
import { Delete, History } from 'lucide-react';

export const HisabApp: React.FC = () => {
  const [display, setDisplay] = useState('0');
  const [expression, setExpression] = useState('');
  const [prevValue, setPrevValue] = useState<number | null>(null);
  const [operator, setOperator] = useState<string | null>(null);
  const [waitingForOperand, setWaitingForOperand] = useState(false);
  const [history, setHistory] = useState<Array<{ expr: string; result: string }>>([]);
  const [showHistory, setShowHistory] = useState(false);

  const calculate = (a: number, b: number, op: string): number => {
    switch (op) {
      case '+':
        return a + b;
      case '-':
        return a - b;
      case '×':
        return a * b;
      case '÷':
        return b === 0 ? NaN : a / b;
      default:
        return b;
    }
  };

  const formatResult = (val: number): string => {
    if (!Number.isFinite(val)) return 'Galti';
    const str = Number(val.toPrecision(12)).toString();
    return str.length > 14 ? val.toExponential(6) : str;
  };

  const inputDigit = (digit: string) => {
    if (display === 'Galti') {
      setDisplay(digit);
      setWaitingForOperand(false);
      return;
    }
    if (waitingForOperand) {
      setDisplay(digit);
      setWaitingForOperand(false);
    } else {
      setDisplay(display === '0' ? digit : display + digit);
    }
  };

  const inputDot = () => {
    if (waitingForOperand) {
      setDisplay('0.');
      setWaitingForOperand(false);
      return;
    }
    if (!display.includes('.')) {
      setDisplay(display + '.');
    }
  };

  const clearAll = () => {
    setDisplay('0');
    setExpression('');
    setPrevValue(null);
    setOperator(null);
    setWaitingForOperand(false);
  };

  const backspace = () => {
    if (waitingForOperand || display === 'Galti') return;
    setDisplay(display.length > 1 ? display.slice(0, -1) : '0');
  };

  const toggleSign = () => {
    if (display === '0' || display === 'Galti') return;
    setDisplay(display.startsWith('-') ? display.slice(1) : '-' + display);
  };

  const percentage = () => {
    const val = parseFloat(display);
    if (Number.isFinite(val)) {
      setDisplay(formatResult(val / 100));
    }
  };

  const handleOperator = (nextOp: string) => {
    const inputValue = parseFloat(display);
    if (Number.isNaN(inputValue)) return;

    if (prevValue === null) {
      setPrevValue(inputValue);
      setExpression(`${inputValue} ${nextOp}`);
    } else if (operator && !waitingForOperand) {
      const result = calculate(prevValue, inputValue, operator);
      const formatted = formatResult(result);
      setDisplay(formatted);
      setPrevValue(Number.isFinite(result) ? result : null);
      setExpression(`${formatted} ${nextOp}`);
    } else {
      setExpression(`${prevValue} ${nextOp}`);
    }

    setWaitingForOperand(true);
    setOperator(nextOp);
  };

  const handleEquals = () => {
    if (operator === null || prevValue === null) return;
    const inputValue = parseFloat(display);
    const result = calculate(prevValue, inputValue, operator);
    const formatted = formatResult(result);
    const fullExpr = `${prevValue} ${operator} ${inputValue} =`;
    setHistory((h) => [{ expr: fullExpr, result: formatted }, ...h.slice(0, 14)]);
    setDisplay(formatted);
    setExpression(fullExpr);
    setPrevValue(null);
    setOperator(null);
    setWaitingForOperand(true);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key >= '0' && e.key <= '9') inputDigit(e.key);
      else if (e.key === '.') inputDot();
      else if (e.key === '+') handleOperator('+');
      else if (e.key === '-') handleOperator('-');
      else if (e.key === '*') handleOperator('×');
      else if (e.key === '/') {
        e.preventDefault();
        handleOperator('÷');
      } else if (e.key === 'Enter' || e.key === '=') handleEquals();
      else if (e.key === 'Backspace') backspace();
      else if (e.key === 'Escape') clearAll();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const btnBase =
    'flex h-14 items-center justify-center rounded-xl text-lg font-medium transition active:scale-95 select-none';
  const numBtn = `${btnBase} bg-white/80 text-slate-900 shadow-sm hover:bg-white dark:bg-slate-800/80 dark:text-slate-100 dark:hover:bg-slate-700/85`;
  const opBtn = `${btnBase} bg-slate-200/80 text-slate-800 hover:bg-slate-300/80 dark:bg-slate-700/60 dark:text-sky-300 dark:hover:bg-slate-700`;

  return (
    <div className="relative flex h-full w-full flex-col bg-slate-100/70 p-3 dark:bg-[#111622]">
      {/* Header */}
      <div className="mb-2 flex items-center justify-between px-1">
        <span className="text-xs font-semibold tracking-wide text-slate-500 dark:text-slate-400">
          Saadharan Hisab
        </span>
        <button
          onClick={() => setShowHistory((v) => !v)}
          className={`flex items-center gap-1 rounded-lg px-2 py-1 text-xs transition ${
            showHistory
              ? 'bg-sky-500/20 text-sky-600 dark:text-sky-400'
              : 'text-slate-500 hover:bg-slate-900/8 dark:text-slate-400 dark:hover:bg-white/10'
          }`}
          title="Pichhla Hisab"
        >
          <History className="h-3.5 w-3.5" />
          <span>History</span>
        </button>
      </div>

      {/* Display */}
      <div className="mb-3 flex flex-1 flex-col items-end justify-end rounded-2xl bg-white/70 px-4 py-4 dark:bg-slate-900/65">
        <div className="min-h-[18px] text-xs text-slate-500 dark:text-slate-400">
          {expression}
        </div>
        <div className="mt-1 w-full truncate text-right text-4xl font-semibold tracking-tight text-slate-900 dark:text-white">
          {display}
        </div>
      </div>

      {/* Keypad */}
      <div className="grid grid-cols-4 gap-2">
        <button onClick={clearAll} className={`${opBtn} text-rose-500 dark:text-rose-400`}>
          C
        </button>
        <button onClick={percentage} className={opBtn}>
          %
        </button>
        <button onClick={backspace} className={opBtn} title="Hatao">
          <Delete className="h-4.5 w-4.5" />
        </button>
        <button onClick={() => handleOperator('÷')} className={opBtn}>
          ÷
        </button>

        <button onClick={() => inputDigit('7')} className={numBtn}>7</button>
        <button onClick={() => inputDigit('8')} className={numBtn}>8</button>
        <button onClick={() => inputDigit('9')} className={numBtn}>9</button>
        <button onClick={() => handleOperator('×')} className={opBtn}>×</button>

        <button onClick={() => inputDigit('4')} className={numBtn}>4</button>
        <button onClick={() => inputDigit('5')} className={numBtn}>5</button>
        <button onClick={() => inputDigit('6')} className={numBtn}>6</button>
        <button onClick={() => handleOperator('-')} className={opBtn}>-</button>

        <button onClick={() => inputDigit('1')} className={numBtn}>1</button>
        <button onClick={() => inputDigit('2')} className={numBtn}>2</button>
        <button onClick={() => inputDigit('3')} className={numBtn}>3</button>
        <button onClick={() => handleOperator('+')} className={opBtn}>+</button>

        <button onClick={toggleSign} className={numBtn}>+/-</button>
        <button onClick={() => inputDigit('0')} className={numBtn}>0</button>
        <button onClick={inputDot} className={numBtn}>.</button>
        <button
          onClick={handleEquals}
          className={`${btnBase} bg-sky-600 text-white shadow-md hover:bg-sky-500`}
        >
          =
        </button>
      </div>

      {/* History drawer */}
      {showHistory && (
        <div className="absolute inset-x-3 bottom-3 top-11 z-10 flex flex-col overflow-hidden rounded-2xl border border-slate-300/70 bg-white/95 p-4 shadow-xl backdrop-blur-xl dark:border-white/15 dark:bg-slate-900/95">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-xs font-semibold">Pichhla Hisab</span>
            <button
              onClick={() => setHistory([])}
              className="text-[11px] text-rose-500 hover:underline"
            >
              Saaf Karo
            </button>
          </div>
          <div className="flex-1 space-y-2 overflow-y-auto">
            {history.length === 0 ? (
              <p className="py-10 text-center text-xs text-slate-400">
                Abhi koi hisab nahi kiya hai.
              </p>
            ) : (
              history.map((item, i) => (
                <button
                  key={i}
                  onClick={() => {
                    setDisplay(item.result);
                    setShowHistory(false);
                  }}
                  className="flex w-full flex-col items-end rounded-xl px-3 py-2 hover:bg-slate-100 dark:hover:bg-white/10"
                >
                  <span className="text-[11px] text-slate-400">{item.expr}</span>
                  <span className="text-base font-semibold">{item.result}</span>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};
