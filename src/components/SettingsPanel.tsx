import React, { useState, useEffect, FormEvent } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Link,
  Settings,
  RefreshCw,
  Sparkles,
  ChevronDown,
  ChevronUp,
  Sliders,
  AlertCircle,
  Check,
  FileSpreadsheet,
  Layers,
  Image as ImageIcon,
  Type,
  FileText,
  Tag,
  CheckSquare,
  Webhook
} from "lucide-react";
import { ColumnMapping } from "../types";

interface SettingsPanelProps {
  url: string;
  setUrl: (val: string) => void;
  onLoad: (customUrl?: string) => void;
  isLoading: boolean;
  error: string | null;
  headers: string[];
  mapping: ColumnMapping;
  setMapping: (val: ColumnMapping) => void;
  onResetDemo: () => void;
  isDemo: boolean;
  webhookUrl: string;
  onWebhookUrlChange: (val: string) => void;
  firstRowIsHeader: boolean;
  onFirstRowIsHeaderChange: (val: boolean) => void;
}

export default function SettingsPanel({
  url,
  setUrl,
  onLoad,
  isLoading,
  error,
  headers,
  mapping,
  setMapping,
  onResetDemo,
  isDemo,
  webhookUrl,
  onWebhookUrlChange,
  firstRowIsHeader,
  onFirstRowIsHeaderChange
}: SettingsPanelProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [showMapping, setShowMapping] = useState(false);

  // Auto-expand mapping if there are headers and we aren't in demo mode
  useEffect(() => {
    if (headers.length > 0 && !isDemo) {
      setShowMapping(true);
    } else {
      setShowMapping(false);
    }
  }, [headers, isDemo]);

  const handleFieldChange = (field: keyof ColumnMapping, val: string) => {
    setMapping({
      ...mapping,
      [field]: val
    });
  };

  const handleUrlSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (url.trim() !== "") {
      onLoad();
    }
  };

  return (
    <div className="rounded-2xl border border-neutral-200 bg-white shadow-xs overflow-hidden">
      {/* Panel Header */}
      <div 
        onClick={() => setIsExpanded(!isExpanded)}
        className="flex items-center justify-between px-6 py-4 bg-neutral-50/50 cursor-pointer select-none border-b border-neutral-150 transition-colors hover:bg-neutral-50"
      >
        <div className="flex items-center gap-2.5">
          <Settings className={`h-4.5 w-4.5 text-neutral-500 transition-transform duration-300 ${isExpanded ? "rotate-45" : ""}`} />
          <h3 className="font-display font-bold text-neutral-800 text-sm sm:text-base">
            Spreadsheet Configuration
          </h3>
          {isDemo ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 text-xs font-medium text-amber-700">
              <Sparkles className="h-3 w-3" />
              Demo Sheet Active
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
              <FileSpreadsheet className="h-3 w-3" />
              Custom Sheet Active
            </span>
          )}
        </div>
        <button className="text-neutral-400 hover:text-neutral-600">
          {isExpanded ? <ChevronUp className="h-4.5 w-4.5" /> : <ChevronDown className="h-4.5 w-4.5" />}
        </button>
      </div>

      {/* Panel Body */}
      <AnimatePresence initial={false}>
        {(isExpanded || error || headers.length === 0) && (
          <motion.div
            initial={{ height: 0 }}
            animate={{ height: "auto" }}
            exit={{ height: 0 }}
            transition={{ duration: 0.25, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <div className="p-6 border-t border-neutral-100 flex flex-col gap-5">
              {/* Load input */}
              <form onSubmit={handleUrlSubmit} className="flex flex-col gap-2">
                <label className="text-xs font-bold text-neutral-400 uppercase tracking-wider font-mono">
                  Google Sheet URL Link
                </label>
                <div className="flex flex-col sm:flex-row gap-3">
                  <div className="relative flex-1">
                    <Link className="absolute left-3.5 top-3 h-4.5 w-4.5 text-neutral-400" />
                    <input
                      type="url"
                      value={url}
                      onChange={(e) => setUrl(e.target.value)}
                      placeholder="https://docs.google.com/spreadsheets/d/.../edit#gid=0"
                      className="w-full rounded-xl border border-neutral-250 bg-white py-2.5 pl-11 pr-4 text-sm font-sans placeholder-neutral-400 focus:border-neutral-900 focus:outline-hidden transition-colors"
                    />
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="submit"
                      disabled={isLoading || url.trim() === ""}
                      className="flex-1 sm:flex-initial flex items-center justify-center gap-2 rounded-xl bg-neutral-900 hover:bg-neutral-800 disabled:bg-neutral-300 disabled:cursor-not-allowed text-white px-5 py-2.5 text-sm font-semibold shadow-xs transition-colors"
                    >
                      {isLoading ? (
                        <RefreshCw className="h-4 w-4 animate-spin" />
                      ) : (
                        <RefreshCw className="h-4 w-4" />
                      )}
                      <span>Load Data</span>
                    </button>
                    {!isDemo && (
                      <button
                        type="button"
                        onClick={onResetDemo}
                        className="flex items-center justify-center gap-2 rounded-xl border border-neutral-250 hover:bg-neutral-50 px-4 py-2.5 text-sm font-semibold text-neutral-700 transition-colors"
                      >
                        Reset to Demo
                      </button>
                    )}
                  </div>
                </div>
              </form>

              {/* First row is header checkbox */}
              <label className="inline-flex items-center gap-2.5 cursor-pointer select-none w-fit">
                <input
                  type="checkbox"
                  checked={firstRowIsHeader}
                  onChange={(e) => {
                    onFirstRowIsHeaderChange(e.target.checked);
                    if (url.trim()) onLoad();
                  }}
                  className="h-4 w-4 rounded border-neutral-300 accent-neutral-900 cursor-pointer"
                />
                <span className="text-sm font-medium text-neutral-700">First row is header</span>
                <span className="text-xs text-neutral-400 font-sans">
                  — treat row 1 as column names, not data
                </span>
              </label>

              {/* Webhook URL input */}
              <div className="flex flex-col gap-2">
                <label className="text-xs font-bold text-neutral-400 uppercase tracking-wider font-mono flex items-center gap-1.5">
                  <Webhook className="h-3.5 w-3.5" />
                  Status Webhook URL (optional)
                </label>
                <div className="relative">
                  <Webhook className="absolute left-3.5 top-3 h-4.5 w-4.5 text-neutral-400" />
                  <input
                    type="url"
                    value={webhookUrl}
                    onChange={(e) => onWebhookUrlChange(e.target.value)}
                    placeholder="https://your-webhook-endpoint.com/hook"
                    className="w-full rounded-xl border border-neutral-250 bg-white py-2.5 pl-11 pr-4 text-sm font-sans placeholder-neutral-400 focus:border-neutral-900 focus:outline-hidden transition-colors"
                  />
                </div>
                <p className="text-[11px] text-neutral-400 font-sans leading-relaxed">
                  When set, clicking a status button will POST all row data to this URL, then refresh the sheet.
                </p>
              </div>

              {/* Error box */}
              {error && (
                <div className="rounded-xl bg-red-50 border border-red-200/60 p-4 flex gap-3 text-sm text-red-800">
                  <AlertCircle className="h-5 w-5 text-red-600 shrink-0" />
                  <div>
                    <strong className="font-bold">Loading Failed:</strong> {error}
                  </div>
                </div>
              )}

              {/* Advanced Mapping Section */}
              {headers.length > 0 && (
                <div className="pt-4 border-t border-neutral-100 flex flex-col gap-3">
                  <button
                    type="button"
                    onClick={() => setShowMapping(!showMapping)}
                    className="flex items-center justify-between text-left text-neutral-700 hover:text-neutral-900"
                  >
                    <div className="flex items-center gap-2">
                      <Sliders className="h-4.5 w-4.5 text-neutral-500" />
                      <span className="font-display font-bold text-sm">
                        Manual Column Mapping
                      </span>
                    </div>
                    {showMapping ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                  </button>

                  <AnimatePresence initial={false}>
                    {showMapping && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden"
                      >
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 pt-3 pb-2">
                          {/* Title mapping */}
                          <div className="flex flex-col gap-1.5">
                            <label className="text-[11px] font-bold text-neutral-500 uppercase tracking-wider font-mono flex items-center gap-1">
                              <Type className="h-3 w-3 text-neutral-400" />
                              Title / Name
                            </label>
                            <select
                              value={mapping.title}
                              onChange={(e) => handleFieldChange("title", e.target.value)}
                              className="w-full rounded-lg border border-neutral-250 bg-white px-2 py-1.5 text-xs text-neutral-700 focus:border-neutral-900 focus:outline-hidden"
                            >
                              {headers.map((h) => (
                                <option key={h} value={h}>{h}</option>
                              ))}
                            </select>
                          </div>

                          {/* Image mapping */}
                          <div className="flex flex-col gap-1.5">
                            <label className="text-[11px] font-bold text-neutral-500 uppercase tracking-wider font-mono flex items-center gap-1">
                              <ImageIcon className="h-3 w-3 text-neutral-400" />
                              Image URL
                            </label>
                            <select
                              value={mapping.image}
                              onChange={(e) => handleFieldChange("image", e.target.value)}
                              className="w-full rounded-lg border border-neutral-250 bg-white px-2 py-1.5 text-xs text-neutral-700 focus:border-neutral-900 focus:outline-hidden"
                            >
                              <option value="">-- No Image Column --</option>
                              {headers.map((h) => (
                                <option key={h} value={h}>{h}</option>
                              ))}
                            </select>
                          </div>

                          {/* Description mapping */}
                          <div className="flex flex-col gap-1.5">
                            <label className="text-[11px] font-bold text-neutral-500 uppercase tracking-wider font-mono flex items-center gap-1">
                              <FileText className="h-3 w-3 text-neutral-400" />
                              Description
                            </label>
                            <select
                              value={mapping.description}
                              onChange={(e) => handleFieldChange("description", e.target.value)}
                              className="w-full rounded-lg border border-neutral-250 bg-white px-2 py-1.5 text-xs text-neutral-700 focus:border-neutral-900 focus:outline-hidden"
                            >
                              {headers.map((h) => (
                                <option key={h} value={h}>{h}</option>
                              ))}
                            </select>
                          </div>

                          {/* Category mapping */}
                          <div className="flex flex-col gap-1.5">
                            <label className="text-[11px] font-bold text-neutral-500 uppercase tracking-wider font-mono flex items-center gap-1">
                              <Layers className="h-3 w-3 text-neutral-400" />
                              Category
                            </label>
                            <select
                              value={mapping.category}
                              onChange={(e) => handleFieldChange("category", e.target.value)}
                              className="w-full rounded-lg border border-neutral-250 bg-white px-2 py-1.5 text-xs text-neutral-700 focus:border-neutral-900 focus:outline-hidden"
                            >
                              <option value="">-- No Category Column --</option>
                              {headers.map((h) => (
                                <option key={h} value={h}>{h}</option>
                              ))}
                            </select>
                          </div>

                          {/* Tags mapping */}
                          <div className="flex flex-col gap-1.5">
                            <label className="text-[11px] font-bold text-neutral-500 uppercase tracking-wider font-mono flex items-center gap-1">
                              <Tag className="h-3 w-3 text-neutral-400" />
                              Tags (Commas)
                            </label>
                            <select
                              value={mapping.tags}
                              onChange={(e) => handleFieldChange("tags", e.target.value)}
                              className="w-full rounded-lg border border-neutral-250 bg-white px-2 py-1.5 text-xs text-neutral-700 focus:border-neutral-900 focus:outline-hidden"
                            >
                              <option value="">-- No Tags Column --</option>
                              {headers.map((h) => (
                                <option key={h} value={h}>{h}</option>
                              ))}
                            </select>
                          </div>

                          {/* Status mapping */}
                          <div className="flex flex-col gap-1.5">
                            <label className="text-[11px] font-bold text-neutral-500 uppercase tracking-wider font-mono flex items-center gap-1">
                              <CheckSquare className="h-3 w-3 text-neutral-400" />
                              Status
                            </label>
                            <select
                              value={mapping.status || ""}
                              onChange={(e) => handleFieldChange("status", e.target.value)}
                              className="w-full rounded-lg border border-neutral-250 bg-white px-2 py-1.5 text-xs text-neutral-700 focus:border-neutral-900 focus:outline-hidden"
                            >
                              <option value="">-- No Status Column --</option>
                              {headers.map((h) => (
                                <option key={h} value={h}>{h}</option>
                              ))}
                            </select>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
