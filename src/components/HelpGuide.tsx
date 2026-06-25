import { motion } from "motion/react";
import { Info, CheckCircle, Share2, HelpCircle, FileSpreadsheet, Compass } from "lucide-react";

export default function HelpGuide() {
  return (
    <div className="rounded-2xl border border-neutral-200 bg-neutral-50/50 p-6 shadow-xs">
      <div className="flex items-center gap-2 border-b border-neutral-200 pb-4">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-neutral-900 text-white shadow-sm">
          <HelpCircle className="h-5 w-5" />
        </div>
        <div>
          <h3 className="font-display font-bold text-neutral-900">
            How to display your own Google Sheet
          </h3>
          <p className="text-xs text-neutral-500">
            Follow these 3 simple steps to connect and visualize any spreadsheet
          </p>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Step 1: Share the sheet */}
        <div className="flex gap-3">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-neutral-200 text-xs font-mono font-bold text-neutral-700 shadow-xs">
            1
          </div>
          <div>
            <h4 className="font-display text-sm font-bold text-neutral-800 flex items-center gap-1">
              <Share2 className="h-4 w-4 text-neutral-500" />
              Make it Public
            </h4>
            <p className="mt-1 text-xs text-neutral-500 leading-relaxed">
              Open your sheet, click the <strong className="text-neutral-700">Share</strong> button at the top-right. Change General access from <span className="italic">Restricted</span> to <strong className="text-neutral-700">"Anyone with the link can view"</strong>.
            </p>
          </div>
        </div>

        {/* Step 2: Copy Link */}
        <div className="flex gap-3">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-neutral-200 text-xs font-mono font-bold text-neutral-700 shadow-xs">
            2
          </div>
          <div>
            <h4 className="font-display text-sm font-bold text-neutral-800 flex items-center gap-1">
              <FileSpreadsheet className="h-4 w-4 text-neutral-500" />
              Copy URL Link
            </h4>
            <p className="mt-1 text-xs text-neutral-500 leading-relaxed">
              Copy the full URL address from your browser's address bar. It should look like:
              <span className="mt-1 block font-mono text-[10px] bg-neutral-100 p-1 rounded border border-neutral-150 text-neutral-600 break-all select-all">
                https://docs.google.com/spreadsheets/d/.../edit#gid=0
              </span>
            </p>
          </div>
        </div>

        {/* Step 3: Column mapping */}
        <div className="flex gap-3">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-neutral-200 text-xs font-mono font-bold text-neutral-700 shadow-xs">
            3
          </div>
          <div>
            <h4 className="font-display text-sm font-bold text-neutral-800 flex items-center gap-1">
              <Compass className="h-4 w-4 text-neutral-500" />
              Auto Column Detection
            </h4>
            <p className="mt-1 text-xs text-neutral-500 leading-relaxed">
              Paste the link and load. The app automatically detects headers like <strong className="text-neutral-700">Title</strong>, <strong className="text-neutral-700">Image URL</strong>, <strong className="text-neutral-700">Description</strong>, etc. You can manually adjust mapping if needed!
            </p>
          </div>
        </div>
      </div>

      <div className="mt-5 rounded-xl bg-amber-50/50 border border-amber-200/60 p-4 flex gap-3 text-xs text-amber-800">
        <Info className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
        <div>
          <strong className="font-bold">Image Formats:</strong> Ensure your image column contains fully qualified URLs starting with <code className="font-mono bg-amber-100/50 px-1 rounded">https://</code> (e.g., Unsplash, Imgur, or direct links). Google Drive file share links are supported if they are directly embeddable, but general direct web URLs work best.
        </div>
      </div>
    </div>
  );
}
