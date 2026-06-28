import { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Search,
  SlidersHorizontal,
  ChevronDown,
  ExternalLink,
  HelpCircle,
  FileSpreadsheet,
  Grid,
  Filter,
  CheckCircle,
  TrendingUp,
  RotateCcw,
  Sparkles,
  SearchCode
} from "lucide-react";
import { SheetData, ColumnMapping, ResolvedItem } from "./types";
import { DEMO_SHEET_DATA, DEMO_MAPPING } from "./demoData";
import { parseSheetUrl, parseGvizResponse, autoDetectMapping, resolveItems } from "./utils";

// Components
import ItemCard from "./components/ItemCard";
import ItemModal from "./components/ItemModal";
import SettingsPanel from "./components/SettingsPanel";
import HelpGuide from "./components/HelpGuide";

export default function App() {
  // Spreadsheet States
  const [url, setUrl] = useState("https://docs.google.com/spreadsheets/d/1XCoZWGJLXO3UbSuWsCmCeG1H6UhXEK_ex1fa6CzPO5Q/edit?usp=drive_link");
  const [sheetData, setSheetData] = useState<SheetData>(DEMO_SHEET_DATA);
  const [mapping, setMapping] = useState<ColumnMapping>(DEMO_MAPPING);
  const [isDemo, setIsDemo] = useState(true);
  
  // Status Overrides state (persisted locally)
  const [statusOverrides, setStatusOverrides] = useState<Record<string, string>>({});

  // Webhook configuration
  const [webhookUrl, setWebhookUrl] = useState("");
  const [webhookPendingId, setWebhookPendingId] = useState<string | null>(null);

  // Header row configuration
  const [firstRowIsHeader, setFirstRowIsHeader] = useState(false);

  // App UX States
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [sortBy, setSortBy] = useState("default"); // default, asc, desc
  const [selectedItem, setSelectedItem] = useState<ResolvedItem | null>(null);
  const [showHelp, setShowHelp] = useState(false);

  // Fetch the sheet data using direct public JSON endpoint
  const handleLoadSheet = async (customUrl?: string) => {
    const urlToLoad = customUrl !== undefined ? customUrl : url;
    if (!urlToLoad || urlToLoad.trim() === "") {
      setError("Please paste a Google Sheet URL first.");
      return;
    }

    setIsLoading(true);
    setError(null);

    const { spreadsheetId, gid } = parseSheetUrl(urlToLoad);
    if (!spreadsheetId) {
      setIsLoading(false);
      setError("Invalid Google Sheet URL. Please ensure it contains '/d/SPREADSHEET_ID'.");
      return;
    }

    try {
      const fetchUrl = `https://docs.google.com/spreadsheets/d/${spreadsheetId}/gviz/tq?tqx=out:json&gid=${gid || "0"}`;
      const response = await fetch(fetchUrl);
      if (!response.ok) {
        throw new Error(
          `Unable to retrieve spreadsheet. HTTP status: ${response.status}. Please confirm the sheet is shared as public (Anyone with link can view).`
        );
      }

      const text = await response.text();
      let parsed = parseGvizResponse(text);

      // When "First row is header" is enabled, use the first data row as column names
      if (firstRowIsHeader && parsed.rows.length > 0) {
        const firstRow = parsed.rows[0];
        const newHeaders = parsed.headers.map((h) => String(firstRow[h] ?? h).trim() || h);
        const newRows = parsed.rows.slice(1).map((row) => {
          const remapped: Record<string, any> = {};
          parsed.headers.forEach((oldH, i) => {
            remapped[newHeaders[i]] = row[oldH];
          });
          return remapped;
        });
        parsed = { headers: newHeaders, rows: newRows };
      }

      const autoMapping = autoDetectMapping(parsed.headers, parsed.rows);

      const loadedSheetData: SheetData = {
        headers: parsed.headers,
        rows: parsed.rows,
        spreadsheetId,
        gid,
        sheetTitle: "Google Sheet Content"
      };

      setSheetData(loadedSheetData);
      setMapping(autoMapping);
      setIsDemo(false);
      setSelectedCategory("All"); // Reset filter

      // Save credentials in local storage
      localStorage.setItem("gsv_sheet_url", urlToLoad);
      localStorage.setItem("gsv_sheet_data", JSON.stringify(loadedSheetData));
      localStorage.setItem("gsv_sheet_mapping", JSON.stringify(autoMapping));
    } catch (err: any) {
      console.error("Error parsing sheet:", err);
      setError(err.message || "An unexpected error occurred. Please verify your internet connection and sheet privacy settings.");
    } finally {
      setIsLoading(false);
    }
  };

  // Read saved state on startup
  useEffect(() => {
    try {
      const savedUrl = localStorage.getItem("gsv_sheet_url");
      const savedData = localStorage.getItem("gsv_sheet_data");
      const savedMapping = localStorage.getItem("gsv_sheet_mapping");
      const savedOverrides = localStorage.getItem("gsv_status_overrides");

      if (savedOverrides) {
        setStatusOverrides(JSON.parse(savedOverrides));
      }

      const savedWebhookUrl = localStorage.getItem("gsv_webhook_url");
      if (savedWebhookUrl) {
        setWebhookUrl(savedWebhookUrl);
      }

      const savedFirstRowIsHeader = localStorage.getItem("gsv_first_row_header");
      if (savedFirstRowIsHeader !== null) {
        setFirstRowIsHeader(savedFirstRowIsHeader === "true");
      }

      if (savedUrl && savedData && savedMapping) {
        setUrl(savedUrl);
        setSheetData(JSON.parse(savedData));
        setMapping(JSON.parse(savedMapping));
        setIsDemo(false);
      } else {
        // Automatically load the user's specific spreadsheet on first load
        const defaultUrl = "https://docs.google.com/spreadsheets/d/1XCoZWGJLXO3UbSuWsCmCeG1H6UhXEK_ex1fa6CzPO5Q/edit?usp=drive_link";
        setUrl(defaultUrl);
        handleLoadSheet(defaultUrl);
      }
    } catch (e) {
      console.error("Error loading local storage config:", e);
    }
  }, []);

  // Reset to Demo Mode
  const handleResetDemo = () => {
    setUrl("");
    setSheetData(DEMO_SHEET_DATA);
    setMapping(DEMO_MAPPING);
    setIsDemo(true);
    setSelectedCategory("All");
    setError(null);
    setStatusOverrides({});
    localStorage.removeItem("gsv_sheet_url");
    localStorage.removeItem("gsv_sheet_data");
    localStorage.removeItem("gsv_sheet_mapping");
    localStorage.removeItem("gsv_status_overrides");
  };

  // Status toggle handler
  const handleToggleStatus = async (itemId: string, currentStatus: string, rawRow?: Record<string, any>) => {
    const nextStatus = currentStatus === "complete" || currentStatus === "completed" ? "pending" : "complete";

    // Optimistic local update
    const updated = {
      ...statusOverrides,
      [itemId]: nextStatus
    };
    setStatusOverrides(updated);
    localStorage.setItem("gsv_status_overrides", JSON.stringify(updated));

    // Also update selected item if currently opened in modal so modal updates reactively!
    if (selectedItem && selectedItem.id === itemId) {
      setSelectedItem({
        ...selectedItem,
        status: nextStatus
      });
    }

    // Fire webhook if configured
    if (webhookUrl.trim()) {
      setWebhookPendingId(itemId);
      try {
        await fetch(webhookUrl.trim(), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            itemId,
            previousStatus: currentStatus,
            newStatus: nextStatus,
            row: rawRow ?? {},
            spreadsheetId: sheetData.spreadsheetId,
            gid: sheetData.gid,
            timestamp: new Date().toISOString()
          })
        });
      } catch (err) {
        console.error("Webhook request failed:", err);
      } finally {
        setWebhookPendingId(null);
        // Refresh sheet data after webhook responds
        if (!isDemo) {
          await handleLoadSheet();
        }
      }
    }
  };

  // Map raw sheet data to structured cards
  const resolvedItems = useMemo(() => {
    if (!sheetData || sheetData.rows.length === 0) return [];
    return resolveItems(sheetData.rows, mapping, statusOverrides);
  }, [sheetData, mapping, statusOverrides]);

  // Compute list of dynamic categories
  const categories = useMemo(() => {
    const cats = new Set<string>();
    resolvedItems.forEach((item) => {
      if (item.category) {
        cats.add(item.category);
      }
    });
    return ["All", ...Array.from(cats)];
  }, [resolvedItems]);

  // Filter & Sort Items
  const filteredAndSortedItems = useMemo(() => {
    let items = [...resolvedItems];

    // Filter by category
    if (selectedCategory !== "All") {
      items = items.filter((item) => item.category === selectedCategory);
    }

    // Filter by fuzzy search
    if (searchQuery.trim() !== "") {
      const q = searchQuery.toLowerCase().trim();
      items = items.filter((item) => {
        const matchTitle = item.title.toLowerCase().includes(q);
        const matchDesc = item.description.toLowerCase().includes(q);
        const matchCat = item.category.toLowerCase().includes(q);
        const matchTags = item.tags.some((tag) => tag.toLowerCase().includes(q));
        
        // Also fuzzy match raw unmapped properties for ultra versatility
        const matchRaw = Object.values(item.raw).some((val) =>
          String(val).toLowerCase().includes(q)
        );

        return matchTitle || matchDesc || matchCat || matchTags || matchRaw;
      });
    }

    // Sort items
    if (sortBy === "asc") {
      items.sort((a, b) => a.title.localeCompare(b.title));
    } else if (sortBy === "desc") {
      items.sort((a, b) => b.title.localeCompare(a.title));
    }

    return items;
  }, [resolvedItems, selectedCategory, searchQuery, sortBy]);

  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-800 font-sans antialiased selection:bg-neutral-900 selection:text-white">
      {/* Top Navigation Header */}
      <header className="sticky top-0 z-40 w-full border-b border-neutral-200/80 bg-white/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-neutral-900 text-white shadow-xs">
              <FileSpreadsheet className="h-5 w-5" />
            </div>
            <div>
              <span className="font-display font-extrabold text-neutral-900 text-lg tracking-tight block">
                SheetViewer
              </span>
              <span className="text-[10px] font-mono font-medium text-neutral-400 block -mt-1 uppercase tracking-wider">
                Google Workspace Client
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Show Original Sheet Link */}
            {(!isDemo && url) && (
              <a
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-neutral-200 hover:border-neutral-300 hover:bg-neutral-50 px-4 py-2 text-xs font-semibold text-neutral-700 shadow-2xs transition-colors"
              >
                <span>Open Google Sheet</span>
                <ExternalLink className="h-3.5 w-3.5 text-neutral-400" />
              </a>
            )}

            {/* Help Button toggle */}
            <button
              onClick={() => setShowHelp(!showHelp)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold shadow-2xs border transition-colors ${
                showHelp
                  ? "bg-neutral-900 border-neutral-900 text-white hover:bg-neutral-800"
                  : "bg-white border-neutral-200 text-neutral-700 hover:bg-neutral-50"
              }`}
            >
              <HelpCircle className="h-4 w-4" />
              <span className="hidden xs:inline">Instructions</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 flex flex-col gap-6">
        
        {/* Collapsible Help section */}
        <AnimatePresence>
          {showHelp && (
            <motion.div
              initial={{ opacity: 0, height: 0, marginBottom: 0 }}
              animate={{ opacity: 1, height: "auto", marginBottom: 12 }}
              exit={{ opacity: 0, height: 0, marginBottom: 0 }}
              transition={{ duration: 0.25 }}
              className="overflow-hidden"
            >
              <HelpGuide />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Configuration Setup Widget */}
        <SettingsPanel
          url={url}
          setUrl={setUrl}
          onLoad={handleLoadSheet}
          isLoading={isLoading}
          error={error}
          headers={sheetData.headers}
          mapping={mapping}
          setMapping={setMapping}
          onResetDemo={handleResetDemo}
          isDemo={isDemo}
          webhookUrl={webhookUrl}
          onWebhookUrlChange={(val) => {
            setWebhookUrl(val);
            localStorage.setItem("gsv_webhook_url", val);
          }}
          firstRowIsHeader={firstRowIsHeader}
          onFirstRowIsHeaderChange={(val) => {
            setFirstRowIsHeader(val);
            localStorage.setItem("gsv_first_row_header", String(val));
          }}
        />

        {/* Sheet metadata banner if loaded */}
        {sheetData.rows.length > 0 && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-neutral-200/80 bg-white px-6 py-4 shadow-3xs">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-neutral-100 text-neutral-600">
                <Grid className="h-5 w-5" />
              </div>
              <div>
                <h4 className="font-display font-bold text-neutral-900 text-sm">
                  {isDemo ? "Aesthetic Workspace Setups (Demo)" : "Connected Spreadsheet Records"}
                </h4>
                <p className="text-xs text-neutral-500 font-sans">
                  Found <strong className="text-neutral-700">{resolvedItems.length}</strong> items • Column mapping verified successfully
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-neutral-400 uppercase tracking-wider font-mono mr-1">
                Mapped Columns:
              </span>
              <span className="inline-flex items-center gap-1 rounded-md bg-neutral-100 px-2.5 py-1 text-xs font-medium text-neutral-700 border border-neutral-200">
                Title: <strong className="font-semibold text-neutral-900">{mapping.title}</strong>
              </span>
              {mapping.image && (
                <span className="inline-flex items-center gap-1 rounded-md bg-neutral-100 px-2.5 py-1 text-xs font-medium text-neutral-700 border border-neutral-200">
                  Image: <strong className="font-semibold text-neutral-900">{mapping.image}</strong>
                </span>
              )}
            </div>
          </div>
        )}

        {/* Dynamic Toolbar: Search, Category pills and Sort */}
        <div className="flex flex-col gap-5 pt-2">
          {/* Search + Sort row */}
          <div className="flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between">
            {/* Search Input */}
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-3 h-4.5 w-4.5 text-neutral-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Fuzzy search items by title, desc, tag, or metadata columns..."
                className="w-full rounded-xl border border-neutral-250 bg-white py-2.5 pl-11 pr-4 text-sm font-sans placeholder-neutral-400 focus:border-neutral-900 focus:outline-hidden transition-colors shadow-3xs"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3.5 top-2.5 rounded-md hover:bg-neutral-100 p-1 text-xs text-neutral-400 hover:text-neutral-600 transition-colors"
                >
                  Clear
                </button>
              )}
            </div>

            {/* Sort Dropdown */}
            <div className="flex items-center gap-2 shrink-0">
              <SlidersHorizontal className="h-4 w-4 text-neutral-400" />
              <span className="text-xs font-medium text-neutral-500 font-sans hidden sm:inline">Sort:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="rounded-xl border border-neutral-250 bg-white px-4 py-2.5 text-xs font-semibold text-neutral-700 hover:border-neutral-300 focus:border-neutral-900 focus:outline-hidden cursor-pointer shadow-3xs"
              >
                <option value="default">Default Order</option>
                <option value="asc">Alphabetical (A-Z)</option>
                <option value="desc">Alphabetical (Z-A)</option>
              </select>
            </div>
          </div>

          {/* Category Filter Pills */}
          {categories.length > 2 && (
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-1 text-xs font-bold text-neutral-400 uppercase tracking-wider font-mono">
                <Filter className="h-3 w-3" />
                <span>Filter by Category</span>
              </div>
              
              <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto pb-1">
                {categories.map((cat) => {
                  const isActive = selectedCategory === cat;
                  return (
                    <button
                      key={cat}
                      onClick={() => setSelectedCategory(cat)}
                      className={`rounded-full px-4 py-1.5 text-xs font-medium transition-all duration-200 cursor-pointer border ${
                        isActive
                          ? "bg-neutral-900 border-neutral-900 text-white shadow-xs scale-102"
                          : "bg-white border-neutral-200 text-neutral-600 hover:border-neutral-300 hover:bg-neutral-50"
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* View Grid Section */}
        <div className="mt-2 min-h-[300px]">
          <AnimatePresence mode="popLayout">
            {filteredAndSortedItems.length > 0 ? (
              <motion.div
                layout
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
              >
                {filteredAndSortedItems.map((item, index) => (
                  <ItemCard
                    key={item.id}
                    item={item}
                    index={index}
                    onClick={() => setSelectedItem(item)}
                    onToggleStatus={handleToggleStatus}
                    webhookPendingId={webhookPendingId}
                  />
                ))}
              </motion.div>
            ) : (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center justify-center py-20 px-4 text-center rounded-3xl border border-dashed border-neutral-250 bg-white"
              >
                <SearchCode className="h-12 w-12 text-neutral-300 stroke-[1.5]" />
                <h3 className="mt-4 font-display font-bold text-neutral-900 text-base">
                  No spreadsheet items found
                </h3>
                <p className="mt-2 text-xs text-neutral-400 max-w-md leading-relaxed">
                  {searchQuery || selectedCategory !== "All"
                    ? "We couldn't find matches for the current filters or query. Try refining your search keywords or resetting categories."
                    : "There is no readable content in the currently mapped columns. Please expand 'Spreadsheet Configuration' and verify the column mapping values match your sheet headers."}
                </p>
                {(searchQuery || selectedCategory !== "All") && (
                  <button
                    onClick={() => {
                      setSearchQuery("");
                      setSelectedCategory("All");
                    }}
                    className="mt-5 inline-flex items-center gap-1.5 rounded-xl border border-neutral-200 hover:border-neutral-300 hover:bg-neutral-50 px-4 py-2 text-xs font-semibold text-neutral-700 transition-all cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5 text-neutral-500" />
                    Reset Search & Filters
                  </button>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* Item Detail Overlay Modal */}
      <ItemModal
        item={selectedItem}
        isOpen={selectedItem !== null}
        onClose={() => setSelectedItem(null)}
        onToggleStatus={handleToggleStatus}
        webhookPendingId={webhookPendingId}
      />

      {/* Elegant minimalist footer */}
      <footer className="mt-20 border-t border-neutral-200/80 bg-white py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-center text-xs text-neutral-400">
          <div>
            <p className="font-medium">
              Google Sheet Viewer Client • Standard Spreadsheet Sandbox
            </p>
          </div>
          <div className="flex gap-4">
            <button 
              onClick={() => setShowHelp(true)} 
              className="hover:text-neutral-600 transition-colors cursor-pointer"
            >
              Formatting Guide
            </button>
            <span>•</span>
            <button 
              onClick={handleResetDemo}
              className="hover:text-neutral-600 transition-colors cursor-pointer flex items-center gap-1"
            >
              <RotateCcw className="h-3 w-3" />
              Reset App Data
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
