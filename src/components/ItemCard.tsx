import { motion } from "motion/react";
import { Layers, Tag, Loader2 } from "lucide-react";
import { ResolvedItem } from "../types";

interface ItemCardProps {
  key?: string | number;
  item: ResolvedItem;
  onClick: () => void;
  onToggleStatus: (id: string, currentStatus: string, rawRow?: Record<string, any>) => void;
  index: number;
  webhookPendingId: string | null;
}

export default function ItemCard({ item, onClick, onToggleStatus, index, webhookPendingId }: ItemCardProps) {
  const isComplete = item.status === "complete" || item.status === "completed";
  const isPending = webhookPendingId === item.id;

  return (
    <motion.div
      id={`item-card-${item.id}`}
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.3, delay: Math.min(index * 0.05, 0.4) }}
      onClick={onClick}
      className="group flex flex-col overflow-hidden rounded-2xl border border-neutral-200/80 bg-white shadow-xs transition-all duration-300 hover:border-neutral-300 hover:shadow-md cursor-pointer h-full"
    >
      {/* Image container on top */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-neutral-100">
        <img
          src={item.imageUrl}
          alt={item.title}
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
          onError={(e) => {
            // Fallback if image fails to load
            (e.target as HTMLImageElement).src =
              "https://images.unsplash.com/photo-1544383835-bda2bc66a55d?q=80&w=600&auto=format&fit=crop";
          }}
        />
        {/* Soft shadow overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        
        {/* Category badge */}
        {item.category && (
          <div className="absolute top-3 left-3 flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-neutral-800 shadow-sm backdrop-blur-xs">
            <Layers className="h-3.5 w-3.5 text-neutral-500" />
            <span>{item.category}</span>
          </div>
        )}
      </div>

      {/* Content description below */}
      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-display text-lg font-bold text-neutral-900 group-hover:text-neutral-700 transition-colors line-clamp-1 tracking-tight">
          {item.title}
        </h3>
        
        <div className="mt-2.5 flex items-start gap-3 justify-between">
          <p className="text-sm text-neutral-500 line-clamp-3 leading-relaxed flex-1">
            {item.description}
          </p>
          <button
            onClick={(e) => {
              e.stopPropagation();
              if (!isPending) onToggleStatus(item.id, item.status, item.raw);
            }}
            disabled={isPending}
            className={`shrink-0 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold border transition-all ${
              isPending
                ? "bg-neutral-50 border-neutral-200 text-neutral-400 cursor-wait"
                : isComplete
                ? "bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100 cursor-pointer"
                : "bg-amber-50 border-amber-200 text-amber-700 hover:bg-amber-100 cursor-pointer"
            }`}
            title={isPending ? "Waiting for webhook..." : "Click to toggle status"}
          >
            {isPending ? (
              <Loader2 className="h-3 w-3 animate-spin" />
            ) : (
              <span className={`h-1.5 w-1.5 rounded-full ${
                isComplete ? "bg-emerald-500" : "bg-amber-500"
              }`} />
            )}
            <span className="capitalize">{isPending ? "syncing..." : item.status}</span>
          </button>
        </div>

        {/* Tags footer */}
        {item.tags.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5 pt-3 border-t border-neutral-100">
            {item.tags.slice(0, 3).map((tag, i) => (
              <span
                key={i}
                className="inline-flex items-center gap-1 rounded-md bg-neutral-50 px-2 py-0.5 text-[11px] font-medium text-neutral-600 border border-neutral-150"
              >
                <Tag className="h-2.5 w-2.5 text-neutral-400" />
                {tag}
              </span>
            ))}
            {item.tags.length > 3 && (
              <span className="inline-flex items-center rounded-md bg-neutral-50 px-1.5 py-0.5 text-[11px] font-medium text-neutral-400 border border-neutral-100">
                +{item.tags.length - 3}
              </span>
            )}
          </div>
        )}
      </div>
    </motion.div>
  );
}
