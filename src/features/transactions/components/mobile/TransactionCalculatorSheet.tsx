import { useEffect, useMemo, useRef, useState } from "react";
import BottomSheet from "../../../../shared/ui/BottomSheet";
import { formatNumber } from "../../../../shared/utils/format.helper";
import { Cancel01Icon, Tick02Icon } from "hugeicons-react";

interface Props {
  open: boolean;
  initialAmount: number;
  onConfirm: (amount: number) => void;
  onClose: () => void;
}

export function evaluateMath(expression: string): number {
  if (!expression || !expression.trim()) return 0;

  // Replace display operators with JS operators
  const sanitized = expression
    .replace(/×/g, "*")
    .replace(/x/g, "*")
    .replace(/X/g, "*")
    .replace(/÷/g, "/")
    .replace(/:/g, "/")
    .replace(/−/g, "-")
    .replace(/\s+/g, "")
    // Strip trailing operators/dots for live preview
    .replace(/[+\-*/.]+$/, "");

  if (!sanitized) return 0;

  try {
    const tokens = sanitized.match(/(\d+(\.\d+)?|[+\-*/])/g);
    if (!tokens || tokens.length === 0) return 0;

    const simplified: (number | string)[] = [];
    for (let i = 0; i < tokens.length; i++) {
      const tok = tokens[i];
      if (i === 0 && tok === "-") {
        simplified.push(-Number(tokens[++i]));
      } else if (tok === "+" || tok === "-" || tok === "*" || tok === "/") {
        simplified.push(tok);
      } else {
        simplified.push(Number(tok));
      }
    }

    // Multiplication and division pass
    const afterMulDiv: (number | string)[] = [];
    for (let i = 0; i < simplified.length; i++) {
      const item = simplified[i];
      if (item === "*" || item === "/") {
        const prev = afterMulDiv.pop() as number;
        const next = simplified[++i] as number;
        if (typeof next !== "number" || isNaN(next)) {
          afterMulDiv.push(prev);
        } else if (item === "*") {
          afterMulDiv.push(prev * next);
        } else {
          afterMulDiv.push(next !== 0 ? prev / next : prev);
        }
      } else {
        afterMulDiv.push(item);
      }
    }

    // Addition and subtraction pass
    let result = typeof afterMulDiv[0] === "number" ? afterMulDiv[0] : 0;
    for (let i = 1; i < afterMulDiv.length; i += 2) {
      const op = afterMulDiv[i];
      const next = afterMulDiv[i + 1];
      if (typeof next === "number" && !isNaN(next)) {
        if (op === "+") result += next;
        else if (op === "-") result -= next;
      }
    }

    if (isNaN(result) || !isFinite(result)) return 0;
    return Math.max(0, Math.round(result));
  } catch {
    return 0;
  }
}

export function formatExpressionForDisplay(rawExpr: string): string {
  if (!rawExpr) return "0";
  return rawExpr.replace(/\d+/g, (match) => {
    return Number(match).toLocaleString("id-ID");
  });
}

export default function TransactionCalculatorSheet({
  open,
  initialAmount,
  onConfirm,
  onClose,
}: Props) {
  const [expr, setExpr] = useState("0");

  const exprRef = useRef(expr);
  exprRef.current = expr;

  const onConfirmRef = useRef(onConfirm);
  onConfirmRef.current = onConfirm;

  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (open) {
      setExpr(initialAmount > 0 ? String(initialAmount) : "0");
    }
  }, [open, initialAmount]);

  const liveResult = useMemo(() => evaluateMath(expr), [expr]);
  const hasOperator = /[+\−×÷]/.test(expr);

  function handleDigit(digit: string) {
    setExpr((prev) => {
      if (prev === "0") {
        if (digit === "0" || digit === "00" || digit === "000") return "0";
        return digit;
      }

      // Check last token
      const parts = prev.split(" ");
      const last = parts[parts.length - 1];

      if (last === "0") {
        if (digit === "0" || digit === "00" || digit === "000") return prev;
        parts[parts.length - 1] = digit;
        return parts.join(" ");
      }

      if ((digit === "00" || digit === "000") && (!last || last === "")) {
        return prev;
      }

      return prev + digit;
    });
  }

  function handleOperator(op: string) {
    setExpr((prev) => {
      const trimmed = prev.trim();
      if (!trimmed || trimmed === "0") {
        if (op === "−") return "0 − ";
        return prev;
      }

      // If ends with an operator, replace it
      if (/[+\−×÷]$/.test(trimmed)) {
        return trimmed.slice(0, -1).trim() + " " + op + " ";
      }

      return trimmed + " " + op + " ";
    });
  }

  function handleDot() {
    setExpr((prev) => {
      const parts = prev.split(" ");
      const last = parts[parts.length - 1];
      if (last.includes(".")) return prev;
      return prev + ".";
    });
  }

  function handleClear() {
    setExpr("0");
  }

  function handleBackspace() {
    setExpr((prev) => {
      const trimmed = prev.trim();
      if (trimmed.length <= 1 || trimmed === "0") return "0";

      // If ends with an operator, remove the operator
      if (/[+\−×÷]$/.test(trimmed)) {
        return trimmed.slice(0, -1).trim();
      }

      const next = prev.slice(0, -1);
      return next.trim() === "" ? "0" : next;
    });
  }

  function handleEqual() {
    const res = evaluateMath(exprRef.current);
    setExpr(String(res));
  }

  function handleConfirm() {
    const finalVal = evaluateMath(exprRef.current);
    onConfirmRef.current(finalVal);
    onCloseRef.current();
  }

  // KEYBOARD EVENT LISTENER
  useEffect(() => {
    if (!open) return;

    function handleKeyDown(e: KeyboardEvent) {
      // Allow user to use browser refresh or devtools
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      // Digits 0-9
      if (e.key >= "0" && e.key <= "9") {
        e.preventDefault();
        handleDigit(e.key);
        return;
      }

      // Shortcut: 'k' or 'K' for thousands (000)
      if (e.key === "k" || e.key === "K") {
        e.preventDefault();
        handleDigit("000");
        return;
      }

      // Operators
      if (e.key === "+") {
        e.preventDefault();
        handleOperator("+");
        return;
      }
      if (e.key === "-") {
        e.preventDefault();
        handleOperator("−");
        return;
      }
      if (e.key === "*" || e.key === "x" || e.key === "X") {
        e.preventDefault();
        handleOperator("×");
        return;
      }
      if (e.key === "/" || e.key === ":") {
        e.preventDefault();
        handleOperator("÷");
        return;
      }

      // Decimal point
      if (e.key === "." || e.key === ",") {
        e.preventDefault();
        handleDot();
        return;
      }

      // Backspace
      if (e.key === "Backspace") {
        e.preventDefault();
        handleBackspace();
        return;
      }

      // Clear (Delete or 'c')
      if (e.key === "Delete" || e.key.toLowerCase() === "c") {
        e.preventDefault();
        handleClear();
        return;
      }

      // Equals
      if (e.key === "=") {
        e.preventDefault();
        handleEqual();
        return;
      }

      // Enter to confirm
      if (e.key === "Enter") {
        e.preventDefault();
        handleConfirm();
        return;
      }

      // Escape to close
      if (e.key === "Escape") {
        e.preventDefault();
        onCloseRef.current();
        return;
      }
    }

    // Paste from clipboard support
    function handlePaste(e: ClipboardEvent) {
      const text = e.clipboardData?.getData("text") || "";
      if (!text.trim()) return;

      const sanitized = text
        .replace(/×/g, "*")
        .replace(/÷/g, "/")
        .replace(/[^0-9+\-*/., ]/g, "");

      if (!sanitized) return;

      e.preventDefault();
      setExpr((prev) => (prev === "0" ? sanitized : prev + sanitized));
    }

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("paste", handlePaste);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("paste", handlePaste);
    };
  }, [open]);

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      contentClassName="p-4 pb-6 max-h-[90vh] overflow-y-auto no-scrollbar"
    >
      <div className="flex flex-col gap-3 max-w-sm mx-auto">
        {/* HEADER: TITLE & CLOSE */}
        <div className="flex items-center justify-between pb-1">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-800 tracking-wide uppercase">
              Kalkulator Nominal
            </span>
            <span className="text-[10px] text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md font-medium border border-emerald-200/80 flex items-center gap-1">
              <span>⌨️</span>
              <span>Keyboard aktif</span>
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-900 flex items-center justify-center transition cursor-pointer"
            aria-label="Tutup"
          >
            <Cancel01Icon size={14} />
          </button>
        </div>

        {/* DISPLAY SCREEN */}
        <div className="bg-slate-900 text-white p-4 rounded-2xl flex flex-col justify-end min-h-[95px] shadow-sm">
          {/* Formula Line */}
          <div className="text-xs font-medium text-slate-400 overflow-x-auto whitespace-nowrap text-right tracking-wider no-scrollbar py-0.5 flex items-center justify-end">
            <span>{formatExpressionForDisplay(expr)}</span>
            <span className="inline-block w-1.5 h-3.5 bg-amber-400 animate-pulse ms-1.5 rounded-xs" />
          </div>
          {/* Active Result */}
          <div className="text-2xl font-extrabold text-white text-right tracking-tight tabular-nums overflow-x-auto whitespace-nowrap no-scrollbar pt-1">
            {hasOperator ? (
              <span className="flex items-center justify-end gap-1.5">
                <span className="text-sm font-semibold text-slate-400">=</span>
                <span>Rp {formatNumber(liveResult)}</span>
              </span>
            ) : (
              <span>Rp {formatNumber(liveResult)}</span>
            )}
          </div>
        </div>

        {/* KEYPAD GRID */}
        <div className="grid grid-cols-4 gap-2 pt-1">
          {/* ROW 1: C (2 cols), Backspace, Division */}
          <button
            type="button"
            onClick={handleClear}
            className="col-span-2 h-12 rounded-xl font-bold text-sm bg-rose-50 active:bg-rose-100 text-rose-600 transition flex items-center justify-center cursor-pointer border border-rose-100/60"
          >
            C
          </button>
          <button
            type="button"
            onClick={handleBackspace}
            className="h-12 rounded-xl font-semibold bg-slate-100 active:bg-slate-200 text-slate-700 transition flex items-center justify-center cursor-pointer"
            aria-label="Hapus"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2M3 12l6-7h12a2 2 0 012 2v10a2 2 0 01-2 2H9l-6-7z"
              />
            </svg>
          </button>
          <button
            type="button"
            onClick={() => handleOperator("÷")}
            className="h-12 rounded-xl font-bold text-lg bg-slate-100 active:bg-slate-200 text-slate-900 transition flex items-center justify-center cursor-pointer border border-slate-200/60"
          >
            ÷
          </button>

          {/* ROW 2: 7, 8, 9, × */}
          <button
            type="button"
            onClick={() => handleDigit("7")}
            className="h-12 rounded-xl font-bold text-base bg-slate-50 active:bg-slate-100 text-slate-900 transition flex items-center justify-center cursor-pointer border border-slate-200/40"
          >
            7
          </button>
          <button
            type="button"
            onClick={() => handleDigit("8")}
            className="h-12 rounded-xl font-bold text-base bg-slate-50 active:bg-slate-100 text-slate-900 transition flex items-center justify-center cursor-pointer border border-slate-200/40"
          >
            8
          </button>
          <button
            type="button"
            onClick={() => handleDigit("9")}
            className="h-12 rounded-xl font-bold text-base bg-slate-50 active:bg-slate-100 text-slate-900 transition flex items-center justify-center cursor-pointer border border-slate-200/40"
          >
            9
          </button>
          <button
            type="button"
            onClick={() => handleOperator("×")}
            className="h-12 rounded-xl font-bold text-lg bg-slate-100 active:bg-slate-200 text-slate-900 transition flex items-center justify-center cursor-pointer border border-slate-200/60"
          >
            ×
          </button>

          {/* ROW 3: 4, 5, 6, − */}
          <button
            type="button"
            onClick={() => handleDigit("4")}
            className="h-12 rounded-xl font-bold text-base bg-slate-50 active:bg-slate-100 text-slate-900 transition flex items-center justify-center cursor-pointer border border-slate-200/40"
          >
            4
          </button>
          <button
            type="button"
            onClick={() => handleDigit("5")}
            className="h-12 rounded-xl font-bold text-base bg-slate-50 active:bg-slate-100 text-slate-900 transition flex items-center justify-center cursor-pointer border border-slate-200/40"
          >
            5
          </button>
          <button
            type="button"
            onClick={() => handleDigit("6")}
            className="h-12 rounded-xl font-bold text-base bg-slate-50 active:bg-slate-100 text-slate-900 transition flex items-center justify-center cursor-pointer border border-slate-200/40"
          >
            6
          </button>
          <button
            type="button"
            onClick={() => handleOperator("−")}
            className="h-12 rounded-xl font-bold text-lg bg-slate-100 active:bg-slate-200 text-slate-900 transition flex items-center justify-center cursor-pointer border border-slate-200/60"
          >
            −
          </button>

          {/* ROW 4: 1, 2, 3, + */}
          <button
            type="button"
            onClick={() => handleDigit("1")}
            className="h-12 rounded-xl font-bold text-base bg-slate-50 active:bg-slate-100 text-slate-900 transition flex items-center justify-center cursor-pointer border border-slate-200/40"
          >
            1
          </button>
          <button
            type="button"
            onClick={() => handleDigit("2")}
            className="h-12 rounded-xl font-bold text-base bg-slate-50 active:bg-slate-100 text-slate-900 transition flex items-center justify-center cursor-pointer border border-slate-200/40"
          >
            2
          </button>
          <button
            type="button"
            onClick={() => handleDigit("3")}
            className="h-12 rounded-xl font-bold text-base bg-slate-50 active:bg-slate-100 text-slate-900 transition flex items-center justify-center cursor-pointer border border-slate-200/40"
          >
            3
          </button>
          <button
            type="button"
            onClick={() => handleOperator("+")}
            className="h-12 rounded-xl font-bold text-lg bg-slate-100 active:bg-slate-200 text-slate-900 transition flex items-center justify-center cursor-pointer border border-slate-200/60"
          >
            +
          </button>

          {/* ROW 5: 00, 0, 000, = */}
          <button
            type="button"
            onClick={() => handleDigit("00")}
            className="h-12 rounded-xl font-bold text-xs bg-slate-100 active:bg-slate-200 text-slate-800 transition flex items-center justify-center cursor-pointer"
          >
            00
          </button>
          <button
            type="button"
            onClick={() => handleDigit("0")}
            className="h-12 rounded-xl font-bold text-base bg-slate-50 active:bg-slate-100 text-slate-900 transition flex items-center justify-center cursor-pointer border border-slate-200/40"
          >
            0
          </button>
          <button
            type="button"
            onClick={() => handleDigit("000")}
            className="h-12 rounded-xl font-bold text-xs bg-slate-100 active:bg-slate-200 text-slate-800 transition flex items-center justify-center cursor-pointer"
          >
            000
          </button>
          <button
            type="button"
            onClick={handleEqual}
            className="h-12 rounded-xl font-bold text-lg bg-slate-800 active:bg-black text-white transition flex items-center justify-center cursor-pointer shadow-xs"
          >
            =
          </button>
        </div>

        {/* CONFIRM BUTTON */}
        <button
          type="button"
          onClick={handleConfirm}
          className="w-full mt-1 py-3 px-4 bg-slate-900 hover:bg-black active:scale-[0.99] text-white font-bold text-xs rounded-xl flex items-center justify-between shadow-xs transition cursor-pointer"
        >
          <div className="flex items-center gap-1.5">
            <Tick02Icon size={16} />
            <span>Gunakan Nominal</span>
          </div>
          <span className="text-sm font-extrabold tabular-nums">
            Rp {formatNumber(liveResult)}
          </span>
        </button>

        {/* KEYBOARD SHORTCUT HELPER */}
        <p className="text-[10px] text-slate-400 text-center">
          Tip: Tekan <span className="font-semibold text-slate-600">Enter</span> untuk simpan, <span className="font-semibold text-slate-600">k</span> untuk ribu (000), <span className="font-semibold text-slate-600">Esc</span> untuk batal
        </p>
      </div>
    </BottomSheet>
  );
}
