import React, { useEffect, useId, useMemo, useRef, useState } from "react";
import { ArrowDown01Icon } from "hugeicons-react";

export type SelectOption<T = string | number> = {
  value: T;
  label: string;
  desc?: string;
  image?: string;
  icon?: React.ReactNode;
};

type SelectDropdownProps<T = string | number> = {
  id?: string;
  label?: string;
  value: T | null;
  options: SelectOption<T>[];
  placeholder?: string;
  disabled?: boolean;
  leftIcon?: React.ReactNode;
  onChange: (value: T) => void;
  className?: string;
  helperText?: string;
};

export default function SelectDropdown<T = string | number>({
  id,
  label,
  value,
  options,
  placeholder = "Pilih",
  disabled = false,
  leftIcon,
  onChange,
  className = "",
  helperText,
}: SelectDropdownProps<T>) {
  const generatedId = useId();
  const selectId = id || generatedId;

  const [open, setOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);

  const selectedIndex = useMemo(() => {
    return options.findIndex((opt) => opt.value === value);
  }, [options, value]);

  const selectedOption = selectedIndex >= 0 ? options[selectedIndex] : null;

  // Sinkronisasi highlighted index saat dropdown dibuka
  useEffect(() => {
    if (open) {
      setHighlightedIndex(selectedIndex >= 0 ? selectedIndex : 0);
    }
  }, [open, selectedIndex]);

  // Scroll otomatis ke item yang aktif/ter-highlight saat navigasi panah
  useEffect(() => {
    if (open && highlightedIndex >= 0 && itemRefs.current[highlightedIndex]) {
      itemRefs.current[highlightedIndex]?.scrollIntoView({
        block: "nearest",
      });
    }
  }, [open, highlightedIndex]);

  // Tutup dropdown saat klik di luar area
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  function handleSelect(opt: SelectOption<T>) {
    onChange(opt.value);
    setOpen(false);
    buttonRef.current?.focus();
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (disabled) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (!open) {
        setOpen(true);
        setHighlightedIndex(selectedIndex >= 0 ? selectedIndex : 0);
      } else {
        setHighlightedIndex((prev) => (prev < options.length - 1 ? prev + 1 : 0));
      }
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (!open) {
        setOpen(true);
        setHighlightedIndex(selectedIndex >= 0 ? selectedIndex : options.length - 1);
      } else {
        setHighlightedIndex((prev) => (prev > 0 ? prev - 1 : options.length - 1));
      }
    } else if (e.key === "Enter" || e.key === " ") {
      if (open) {
        e.preventDefault();
        if (highlightedIndex >= 0 && highlightedIndex < options.length) {
          handleSelect(options[highlightedIndex]);
        }
      } else {
        e.preventDefault();
        setOpen(true);
      }
    } else if (e.key === "Escape") {
      if (open) {
        e.preventDefault();
        e.stopPropagation();
        setOpen(false);
      }
    } else if (e.key === "Tab") {
      if (open) {
        setOpen(false);
      }
    } else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
      // Typeahead: navigasi ke opsi yang diawali huruf yang ditekan
      const char = e.key.toLowerCase();
      const matchIndex = options.findIndex((opt) =>
        opt.label.toLowerCase().startsWith(char)
      );
      if (matchIndex >= 0) {
        if (!open) setOpen(true);
        setHighlightedIndex(matchIndex);
      }
    }
  }

  return (
    <div className={`flex flex-col ${className}`} ref={containerRef}>
      {label && (
        <label
          htmlFor={selectId}
          className="block text-xs font-semibold text-slate-700 mb-1"
        >
          {label}
        </label>
      )}

      <div className="relative">
        <button
          id={selectId}
          ref={buttonRef}
          type="button"
          disabled={disabled}
          aria-haspopup="listbox"
          aria-expanded={open}
          onClick={() => setOpen((prev) => !prev)}
          onKeyDown={handleKeyDown}
          className="w-full flex items-center justify-between p-3 border border-slate-200 rounded-xl cursor-pointer hover:bg-slate-50 transition bg-white text-left focus:outline-none focus:ring-2 focus:ring-black/10 focus:border-black disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            {selectedOption?.image ? (
              <img
                src={selectedOption.image}
                alt={selectedOption.label}
                className="w-5 h-5 object-contain shrink-0"
              />
            ) : selectedOption?.icon ? (
              <span className="shrink-0">{selectedOption.icon}</span>
            ) : leftIcon ? (
              <span className="text-slate-400 shrink-0">{leftIcon}</span>
            ) : null}

            <span
              className={`text-xs truncate ${
                selectedOption
                  ? "font-medium text-slate-900"
                  : "text-slate-400"
              }`}
            >
              {selectedOption ? selectedOption.label : placeholder}
            </span>
          </div>

          <ArrowDown01Icon
            size={16}
            className={`text-slate-400 shrink-0 transition-transform duration-200 ${
              open ? "rotate-180" : ""
            }`}
          />
        </button>

        {open && (
          <div
            role="listbox"
            tabIndex={-1}
            className="absolute z-30 mt-1.5 w-full max-h-56 overflow-y-auto bg-white border border-slate-100 rounded-xl shadow-lg p-1"
          >
            {options.length === 0 ? (
              <div className="p-3 text-center text-xs text-slate-400">
                Tidak ada pilihan
              </div>
            ) : (
              options.map((opt, index) => {
                const isSelected = opt.value === value;
                const isHighlighted = index === highlightedIndex;

                return (
                  <div
                    key={String(opt.value)}
                    ref={(el) => {
                      itemRefs.current[index] = el;
                    }}
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => handleSelect(opt)}
                    onMouseEnter={() => setHighlightedIndex(index)}
                    className={`flex items-center gap-2.5 p-2.5 text-xs rounded-lg cursor-pointer transition ${
                      isHighlighted
                        ? "bg-slate-100 font-semibold text-slate-900"
                        : isSelected
                        ? "bg-slate-50 font-medium text-slate-900"
                        : "hover:bg-slate-50 text-slate-700"
                    }`}
                  >
                    {opt.image && (
                      <img
                        src={opt.image}
                        alt={opt.label}
                        className="w-5 h-5 object-contain shrink-0"
                      />
                    )}
                    {opt.icon && <span className="shrink-0">{opt.icon}</span>}

                    <div className="flex flex-col min-w-0">
                      <span className="truncate">{opt.label}</span>
                      {opt.desc && (
                        <span className="text-[10px] text-slate-400 font-normal">
                          {opt.desc}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>

      {helperText && (
        <span className="text-[11px] text-slate-400 mt-1 block">
          {helperText}
        </span>
      )}
    </div>
  );
}
