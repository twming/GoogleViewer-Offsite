import { SheetData, ColumnMapping } from "./types";

export const DEMO_HEADERS = [
  "Item Name",
  "Image URL",
  "Description",
  "Product Category",
  "Tags",
  "Price",
  "Rating",
  "Availability",
  "Status"
];

export const DEMO_ROWS = [
  {
    "Item Name": "Minimalist Mechanical Keyboard",
    "Image URL": "https://images.unsplash.com/photo-1587829741301-dc798b83add3?q=80&w=800&auto=format&fit=crop",
    "Description": "A beautiful 65% mechanical keyboard featuring hot-swappable switches, keycaps made from durable double-shot PBT, and a sleek bead-blasted aluminum frame. Perfect for writers and developers who appreciate satisfying tactile feedback and an elegant, clutter-free desk setup.",
    "Product Category": "Input Devices",
    "Tags": "Keyboard, Desk Setup, Mechanical, Productivity",
    "Price": "$149.00",
    "Rating": "4.8/5",
    "Availability": "In Stock",
    "Status": "pending"
  },
  {
    "Item Name": "Premium Walnut Headphone Stand",
    "Image URL": "https://images.unsplash.com/photo-1546435770-a3e426bf472b?q=80&w=800&auto=format&fit=crop",
    "Description": "Sculpted from a solid piece of American Walnut and anchored by a heavy matte-black steel base. This stand is designed to perfectly cradle your premium over-ear headphones while keeping your workspace organized and visually balanced. Each piece exhibits unique wood grain patterns.",
    "Product Category": "Audio Accessories",
    "Tags": "Organizer, Wood, Walnut, Audio",
    "Price": "$69.00",
    "Rating": "4.9/5",
    "Availability": "In Stock",
    "Status": "complete"
  },
  {
    "Item Name": "Aluminum Laptop Stand",
    "Image URL": "https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?q=80&w=800&auto=format&fit=crop",
    "Description": "An ergonomic laptop stand forged from aerospace-grade aluminum. It lifts your laptop by 6 inches to eye level, preventing neck strain and improving posture. The hollow center provides excellent ventilation to keep your laptop running cool under heavy workloads.",
    "Product Category": "Office Ergonomics",
    "Tags": "Stand, Aluminum, Ergonomics, Laptop",
    "Price": "$45.00",
    "Rating": "4.7/5",
    "Availability": "In Stock",
    "Status": "pending"
  },
  {
    "Item Name": "Ceramic Matte Coffee Mug",
    "Image URL": "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?q=80&w=800&auto=format&fit=crop",
    "Description": "A hand-thrown ceramic mug finished in a beautiful matte-eggshell glaze. Designed with an ergonomic circular handle and thick walls to retain heat longer. It holds 12oz of your favorite filter coffee or tea, turning your daily caffeine ritual into a tactile pleasure.",
    "Product Category": "Lifestyle",
    "Tags": "Mug, Ceramic, Coffee, Minimalist",
    "Price": "$24.00",
    "Rating": "4.6/5",
    "Availability": "In Stock",
    "Status": "complete"
  },
  {
    "Item Name": "Premium Merino Wool Desk Mat",
    "Image URL": "https://images.unsplash.com/photo-1585776245991-cf89dd7fc73a?q=80&w=800&auto=format&fit=crop",
    "Description": "Crafted from 100% natural Merino wool felt, this desk mat provides warmth, dampens keyboard vibration, and protects your desk surface. Features a non-slip natural cork backing that keeps the mat securely in place while adding a subtle natural layer to your workspace.",
    "Product Category": "Desk Accessories",
    "Tags": "Mat, Wool, Felt, Desk Protector",
    "Price": "$59.00",
    "Rating": "4.8/5",
    "Availability": "Low Stock",
    "Status": "pending"
  },
  {
    "Item Name": "Mid-Century Bauhaus Desk Lamp",
    "Image URL": "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?q=80&w=800&auto=format&fit=crop",
    "Description": "An iconic desk lamp inspired by Bauhaus geometry. Features an adjustable solid brass arm and a matte-charcoal dome shade. Outfitted with high-CRI LEDs to emit warm, eye-safe, and flicker-free lighting that reduces strain during long night projects.",
    "Product Category": "Lighting",
    "Tags": "Lamp, Bauhaus, Brass, Lighting, Warm",
    "Price": "$189.00",
    "Rating": "4.9/5",
    "Availability": "Pre-order",
    "Status": "pending"
  },
  {
    "Item Name": "Concrete Desk Tray Organizer",
    "Image URL": "https://images.unsplash.com/photo-1595079676339-1534801ad6cf?q=80&w=800&auto=format&fit=crop",
    "Description": "Cast by hand from architectural-grade concrete and finished with protective felt pads on the base. Perfect for storing fountain pens, paperclips, glasses, and keys. The raw, brutalist texture contrasts beautifully with wooden desks and metallic stationery.",
    "Product Category": "Desk Accessories",
    "Tags": "Concrete, Organizer, Desk Tray, Stationery",
    "Price": "$32.00",
    "Rating": "4.5/5",
    "Availability": "In Stock",
    "Status": "complete"
  },
  {
    "Item Name": "Architectural Monstera Plant",
    "Image URL": "https://images.unsplash.com/photo-1485955900006-10f4d324d411?q=80&w=800&auto=format&fit=crop",
    "Description": "A healthy Monstera Deliciosa housed in a contemporary matte-white terracotta planter. Renowned for its iconic split leaves, this indoor plant purifies the air and injects vibrant, natural architectural energy into any home office or creative studio.",
    "Product Category": "Plants & Decor",
    "Tags": "Plant, Monstera, Decor, Terracotta, Air Purifier",
    "Price": "$48.00",
    "Rating": "4.7/5",
    "Availability": "In Stock",
    "Status": "pending"
  }
];

export const DEMO_SHEET_DATA: SheetData = {
  headers: DEMO_HEADERS,
  rows: DEMO_ROWS,
  spreadsheetId: "demo-minimalist-workspace",
  gid: "0",
  sheetTitle: "Aesthetic Workspace Setups (Demo)"
};

export const DEMO_MAPPING: ColumnMapping = {
  title: "Item Name",
  image: "Image URL",
  description: "Description",
  category: "Product Category",
  tags: "Tags",
  status: "Status"
};
