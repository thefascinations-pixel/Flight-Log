import { useState, useEffect, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { RefreshCw, ChevronDown, Check, Sun, Moon, Printer } from "lucide-react";
import { getGetFlightStatsQueryKey, getGetFlightsQueryKey } from "@workspace/api-client-react";

export function DashboardControls({ 
  isDark, 
  setIsDark, 
  loading,
  lastRefreshed 
}: { 
  isDark: boolean; 
  setIsDark: (val: boolean | ((prev: boolean) => boolean)) => void;
  loading: boolean;
  lastRefreshed: string | null;
}) {
  const queryClient = useQueryClient();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(false);
  const [selectedIntervalMs, setSelectedIntervalMs] = useState(5 * 60 * 1000);
  const dropdownRef = useRef<HTMLDivElement>(null);
  
  const [isSpinning, setIsSpinning] = useState(false);
  useEffect(() => {
    if (loading) {
      setIsSpinning(true);
    } else {
      const t = setTimeout(() => setIsSpinning(false), 600);
      return () => clearTimeout(t);
    }
  }, [loading]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (!autoRefresh) return;
    const interval = setInterval(() => {
      handleRefresh();
    }, selectedIntervalMs);
    return () => clearInterval(interval);
  }, [autoRefresh, selectedIntervalMs]);

  const handleRefresh = () => {
    queryClient.invalidateQueries({ queryKey: getGetFlightStatsQueryKey() });
    queryClient.invalidateQueries({ queryKey: getGetFlightsQueryKey() });
  };

  const INTERVAL_OPTIONS = [
    { label: "Every 5 min", ms: 5 * 60 * 1000 },
    { label: "Every 15 min", ms: 15 * 60 * 1000 },
    { label: "Every 1 hour", ms: 60 * 60 * 1000 },
    { label: "Every 24 hours", ms: 24 * 60 * 60 * 1000 },
  ];

  return (
    <div className="flex flex-col items-end print:hidden">
      <div className="flex items-center gap-3 pt-2">
        <div
          className="relative flex items-center rounded-[6px] overflow-visible h-[26px] text-[12px]"
          style={{
            backgroundColor: isDark ? "rgba(255,255,255,0.1)" : "#F0F1F2",
            color: isDark ? "#c8c9cc" : "#4b5563",
          }}
          ref={dropdownRef}
        >
          <button onClick={handleRefresh} disabled={loading} className="flex items-center gap-1 px-2 h-full hover:bg-black/5 dark:hover:bg-white/10 transition-colors disabled:opacity-50 rounded-l-[6px]">
            <RefreshCw className={`w-3.5 h-3.5 ${isSpinning ? "animate-spin" : ""}`} />
            Refresh
          </button>
          <div className="w-px h-4 shrink-0" style={{ backgroundColor: isDark ? "rgba(255,255,255,0.15)" : "rgba(0,0,0,0.15)" }} />
          <button onClick={() => setDropdownOpen((o) => !o)} className="flex items-center justify-center px-1.5 h-full hover:bg-black/5 dark:hover:bg-white/10 transition-colors rounded-r-[6px]">
            <ChevronDown className="w-3.5 h-3.5" />
          </button>

          {dropdownOpen && (
            <div className="absolute top-full right-0 mt-1 w-48 rounded-md border bg-popover shadow-md z-50 py-1 overflow-hidden text-sm">
              <div className="px-3 py-2 border-b flex items-center justify-between">
                <span className="font-medium text-popover-foreground">Auto-refresh</span>
                <button 
                  onClick={() => setAutoRefresh(!autoRefresh)}
                  className={`w-8 h-4 rounded-full transition-colors relative ${autoRefresh ? "bg-blue-500" : "bg-gray-300 dark:bg-gray-600"}`}
                >
                  <div className={`absolute top-0.5 w-3 h-3 bg-white rounded-full transition-transform ${autoRefresh ? "translate-x-4" : "translate-x-0.5"}`} />
                </button>
              </div>
              <div className="py-1">
                {INTERVAL_OPTIONS.map((opt) => (
                  <button
                    key={opt.ms}
                    onClick={() => { setSelectedIntervalMs(opt.ms); setAutoRefresh(true); setDropdownOpen(false); }}
                    className="w-full text-left px-3 py-1.5 flex items-center justify-between hover:bg-muted text-popover-foreground disabled:opacity-50"
                  >
                    {opt.label}
                    {selectedIntervalMs === opt.ms && <Check className="w-4 h-4" />}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <button
          onClick={() => window.print()}
          disabled={loading}
          className="flex items-center justify-center w-[26px] h-[26px] rounded-[6px] transition-colors disabled:opacity-50"
          style={{
            backgroundColor: isDark ? "rgba(255,255,255,0.1)" : "#F0F1F2",
            color: isDark ? "#c8c9cc" : "#4b5563",
          }}
          aria-label="Export as PDF"
        >
          <Printer className="w-3.5 h-3.5" />
        </button>

        <button
          onClick={() => setIsDark((d) => !d)}
          className="flex items-center justify-center w-[26px] h-[26px] rounded-[6px] transition-colors"
          style={{
            backgroundColor: isDark ? "rgba(255,255,255,0.1)" : "#F0F1F2",
            color: isDark ? "#c8c9cc" : "#4b5563",
          }}
          aria-label="Toggle dark mode"
        >
          {isDark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
        </button>
      </div>
    </div>
  );
}