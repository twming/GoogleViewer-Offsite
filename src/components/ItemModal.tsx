import { useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { X, Layers, Tag, FileSpreadsheet, Globe, Loader2 } from "lucide-react";
import { ResolvedItem } from "../types";

interface ItemModalProps {
  item: ResolvedItem | null;
  isOpen: boolean;
  onClose: () => void;
  onToggleStatus: (id: string, currentStatus: string, rawRow?: Record<string, any>) => void;
  webhookPendingId: string | null;
}

export default function ItemModal({ item, isOpen, onClose, onToggleStatus, webhookPendingId }: ItemModalProps) {
  const isPending = item !== null && webhookPendingId === item.id;
  // Listen to escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (isOpen) {
      document.body.style.overflow = "hidden";
      window.addEventListener("keydown", handleEscape);
    }
    return () => {
      document.body.style.overflow = "unset";
      window.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen, onClose]);

  if (!item) return null;

  // Find other columns that aren't mapped or are part of raw row but not represented
  const rawEntries = Object.entries(item.raw);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 md:p-10 overflow-y-auto">
          {/* Backdrop with elegant blur */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-neutral-900/60 backdrop-blur-md"
          />

          {/* Modal Container */}
          <motion.div
            id={`item-modal-${item.id}`}
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ type: "spring", duration: 0.4, bounce: 0.15 }}
            className="relative flex flex-col w-full max-w-5xl bg-white rounded-3xl shadow-2xl border border-neutral-100 overflow-hidden z-10 max-h-[90vh] md:max-h-[85vh]"
          >
            {/* Header / Absolute buttons */}
            <button
              onClick={onClose}
              className="absolute top-4 right-4 z-20 flex items-center justify-center h-10 w-10 rounded-full bg-white/90 text-neutral-500 hover:text-neutral-800 shadow-md backdrop-blur-xs transition-transform duration-200 hover:scale-105 active:scale-95 border border-neutral-100"
            >
              <X className="h-5 w-5" />
            </button>

            {/* Content area: Split Grid */}
            <div className="flex-1 overflow-y-auto">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-0 md:h-full">
                {/* Left Side: Stunning Large Image */}
                <div className="md:col-span-5 relative bg-neutral-50 md:h-full min-h-[250px] md:min-h-[450px]">
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover md:absolute md:inset-0"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src =
                        "https://images.unsplash.com/photo-1544383835-bda2bc66a55d?q=80&w=600&auto=format&fit=crop";
                    }}
                  />
                  {/* Subtle vignette layer */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent md:bg-gradient-to-r md:from-black/10 md:to-transparent" />
                  
                  {/* Category overlay */}
                  {item.category && (
                    <div className="absolute bottom-5 left-5 flex items-center gap-1.5 rounded-full bg-neutral-900/80 px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm backdrop-blur-sm">
                      <Layers className="h-3.5 w-3.5" />
                      <span>{item.category}</span>
                    </div>
                  )}
                </div>

                {/* Right Side: Detailed Metadata & Description */}
                <div className="md:col-span-7 flex flex-col p-6 sm:p-8 md:p-10">
                  <div>
                    {/* Item Title */}
                    <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-neutral-900 tracking-tight leading-tight">
                      {item.title}
                    </h2>

                    {/* Tags List */}
                    {item.tags.length > 0 && (
                      <div className="mt-4 flex flex-wrap gap-2">
                        {item.tags.map((tag, i) => (
                          <span
                            key={i}
                            className="inline-flex items-center gap-1 rounded-full bg-neutral-100/80 px-3 py-1 text-xs font-medium text-neutral-700 border border-neutral-150"
                          >
                            <Tag className="h-3 w-3 text-neutral-500" />
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Body Text */}
                  <div className="mt-6 flex-1">
                    <div className="flex items-center justify-between gap-4 border-b border-neutral-100 pb-2">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-400 font-mono">
                        Description
                      </h4>
                      <button
                        onClick={() => { if (!isPending) onToggleStatus(item.id, item.status, item.raw); }}
                        disabled={isPending}
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold border transition-all ${
                          isPending
                            ? "bg-neutral-50 border-neutral-200 text-neutral-400 cursor-wait"
                            : item.status === "complete" || item.status === "completed"
                            ? "bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100 cursor-pointer"
                            : "bg-amber-50 border-amber-200 text-amber-700 hover:bg-amber-100 cursor-pointer"
                        }`}
                        title={isPending ? "Waiting for webhook..." : "Click to toggle status"}
                      >
                        {isPending ? (
                          <Loader2 className="h-3 w-3 animate-spin" />
                        ) : (
                          <span className={`h-1.5 w-1.5 rounded-full ${
                            item.status === "complete" || item.status === "completed" ? "bg-emerald-500" : "bg-amber-500"
                          }`} />
                        )}
                        <span className="capitalize">{isPending ? "syncing..." : item.status}</span>
                      </button>
                    </div>
                    <p className="mt-3 text-neutral-600 leading-relaxed text-base whitespace-pre-line">
                      {item.description}
                    </p>
                  </div>

                  {/* Other Metadata Grid */}
                  <div className="mt-8 pt-6 border-t border-neutral-100">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-400 font-mono flex items-center gap-1.5">
                      <FileSpreadsheet className="h-3.5 w-3.5" />
                      Spreadsheet Details
                    </h4>
                    
                    <div className="mt-3 overflow-hidden rounded-xl border border-neutral-150 bg-neutral-50/50">
                      <table className="w-full text-left border-collapse text-sm">
                        <tbody>
                          {rawEntries.map(([key, val], idx) => {
                            // Check if values look like clickable URLs
                            const isUrl = String(val).startsWith("http://") || String(val).startsWith("https://");
                            
                            return (
                              <tr 
                                key={idx} 
                                className="border-b border-neutral-150 last:border-b-0 hover:bg-neutral-100/30 transition-colors"
                              >
                                <td className="px-4 py-2.5 font-medium text-neutral-500 bg-neutral-100/20 w-1/3 border-r border-neutral-150 font-sans">
                                  {key}
                                </td>
                                <td className="px-4 py-2.5 text-neutral-800 break-words font-sans selection:bg-neutral-200">
                                  {isUrl ? (
                                    <a
                                      href={String(val)}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-800 hover:underline font-medium"
                                    >
                                      <span>Open Link</span>
                                      <Globe className="h-3.5 w-3.5" />
                                    </a>
                                  ) : (
                                    String(val) || <span className="text-neutral-300 italic">Empty</span>
                                  )}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
