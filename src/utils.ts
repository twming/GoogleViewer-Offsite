import { SheetRow, ColumnMapping, ResolvedItem, SheetData } from "./types";

/**
 * Parses a Google Sheet URL to extract the Spreadsheet ID and gid parameter.
 */
export function parseSheetUrl(url: string): { spreadsheetId: string | null; gid: string | null } {
  if (!url || url.trim() === "") {
    return { spreadsheetId: null, gid: null };
  }
  
  try {
    // Standard URL format: https://docs.google.com/spreadsheets/d/SPREADSHEET_ID/edit...
    const spreadSheetIdMatch = url.match(/\/d\/([a-zA-Z0-9-_]+)/);
    const spreadsheetId = spreadSheetIdMatch ? spreadSheetIdMatch[1] : null;

    // Gid format: gid=NUM
    const gidMatch = url.match(/[#&?]gid=([0-9]+)/);
    const gid = gidMatch ? gidMatch[1] : "0";

    return { spreadsheetId, gid };
  } catch (e) {
    console.error("Error parsing Google Sheet URL:", e);
    return { spreadsheetId: null, gid: null };
  }
}

/**
 * Parses the response text from the Google Sheets Visualization API.
 */
export function parseGvizResponse(text: string): { headers: string[]; rows: SheetRow[] } {
  // The gviz API returns a string like: google.visualization.Query.setResponse({...});
  const match = text.match(/google\.visualization\.Query\.setResponse\(([\s\S]*?)\);/);
  if (!match) {
    throw new Error(
      "Invalid response format. Please make sure the sheet is public (Anyone with the link can view) and you pasted the correct URL."
    );
  }
  
  let json;
  try {
    json = JSON.parse(match[1]);
  } catch (e) {
    throw new Error("Failed to parse spreadsheet data. Please check if the URL is valid.");
  }
  
  if (json.status === "error") {
    const errorDetails = json.errors?.[0]?.detailed_message || json.errors?.[0]?.message || "Access denied.";
    throw new Error(`Google Sheets API Error: ${errorDetails}`);
  }
  
  const table = json.table;
  if (!table || !table.cols || !table.rows) {
    throw new Error("No readable data columns or rows found in the spreadsheet. Make sure the first row contains headers.");
  }
  
  // Extract headers
  const headers = table.cols.map((col: any, index: number) => {
    if (col.label && col.label.trim() !== "") {
      return col.label.trim();
    }
    return `Column ${String.fromCharCode(65 + index)}`; // Fallback to letters A, B, C...
  });
  
  // Extract rows
  const rows = table.rows.map((row: any) => {
    const rowData: SheetRow = {};
    headers.forEach((header, index) => {
      const cell = row.c?.[index];
      if (cell) {
        // v is raw value, f is formatted text value. Prefer formatted value for displaying, except if we need raw numbers
        if (cell.f !== undefined && cell.f !== null) {
          rowData[header] = cell.f;
        } else if (cell.v !== undefined && cell.v !== null) {
          rowData[header] = cell.v;
        } else {
          rowData[header] = "";
        }
      } else {
        rowData[header] = "";
      }
    });
    return rowData;
  });
  
  return { headers, rows };
}

/**
 * Automatically attempts to find the best headers to map to standard viewer fields.
 */
export function autoDetectMapping(headers: string[], rows: SheetRow[]): ColumnMapping {
  const mapping: ColumnMapping = {
    title: "",
    image: "",
    description: "",
    category: "",
    tags: "",
    status: ""
  };

  if (headers.length === 0) return mapping;

  const lowercaseHeaders = headers.map(h => h.toLowerCase());

  // 1. Detect Title (Name, Item, Title, Product...)
  const titleKeywords = ["item name", "product name", "title", "name", "item", "product", "label", "heading", "subject"];
  for (const keyword of titleKeywords) {
    const index = lowercaseHeaders.findIndex(h => h.includes(keyword));
    if (index !== -1) {
      mapping.title = headers[index];
      break;
    }
  }
  if (!mapping.title) {
    // Fallback to first column
    mapping.title = headers[0];
  }

  // 2. Detect Image (Image, Pic, Photo, Img, Thumbnail, Link, URL...)
  const imageKeywords = ["image url", "photo url", "image", "pic", "photo", "img", "thumbnail", "picture", "illustration", "src", "link", "url"];
  for (const keyword of imageKeywords) {
    const index = lowercaseHeaders.findIndex(h => h.toLowerCase() === keyword || h.toLowerCase().includes(keyword));
    if (index !== -1) {
      mapping.image = headers[index];
      break;
    }
  }
  if (!mapping.image && rows.length > 0) {
    // If no keyword match, scan rows to find a column containing image-like URLs
    for (const header of headers) {
      const sampleCell = String(rows[0][header] || "").trim();
      if (sampleCell.startsWith("http") && (
        sampleCell.includes(".jpg") || 
        sampleCell.includes(".jpeg") || 
        sampleCell.includes(".png") || 
        sampleCell.includes(".webp") || 
        sampleCell.includes("unsplash.com") ||
        sampleCell.includes("images")
      )) {
        mapping.image = header;
        break;
      }
    }
  }

  // 3. Detect Description (Description, Desc, Details, About, Bio, Notes, Summary...)
  const descKeywords = ["description", "desc", "about", "details", "info", "bio", "notes", "summary", "text", "specification", "specs"];
  for (const keyword of descKeywords) {
    const index = lowercaseHeaders.findIndex(h => h.includes(keyword));
    if (index !== -1) {
      mapping.description = headers[index];
      break;
    }
  }
  if (!mapping.description && headers.length > 1) {
    // Find the column with the highest average string length (excluding image URLs)
    let bestHeader = "";
    let maxLength = -1;
    headers.forEach(h => {
      if (h === mapping.title || h === mapping.image) return;
      const avgLen = rows.slice(0, 5).reduce((acc, row) => acc + String(row[h] || "").length, 0) / Math.min(rows.length, 5);
      if (avgLen > maxLength && !String(rows[0]?.[h] || "").startsWith("http")) {
        maxLength = avgLen;
        bestHeader = h;
      }
    });
    if (bestHeader) {
      mapping.description = bestHeader;
    } else {
      mapping.description = headers[Math.min(headers.length - 1, 2)];
    }
  }

  // 4. Detect Category (Category, Group, Department, Type, Genre...)
  const catKeywords = ["product category", "category", "group", "type", "department", "genre", "class"];
  for (const keyword of catKeywords) {
    const index = lowercaseHeaders.findIndex(h => h.includes(keyword));
    if (index !== -1) {
      mapping.category = headers[index];
      break;
    }
  }

  // 5. Detect Tags (Tags, Tag, Keywords, Labels...)
  const tagsKeywords = ["tags", "tag", "keywords", "labels", "attributes"];
  for (const keyword of tagsKeywords) {
    const index = lowercaseHeaders.findIndex(h => h.includes(keyword));
    if (index !== -1) {
      mapping.tags = headers[index];
      break;
    }
  }

  // 6. Detect Status (Status, State, Progress, Level, Complete, Done, Pending, Condition...)
  const statusKeywords = ["status", "state", "progress", "availability", "completed", "done", "pending", "condition"];
  for (const keyword of statusKeywords) {
    const index = lowercaseHeaders.findIndex(h => h.includes(keyword));
    if (index !== -1) {
      mapping.status = headers[index];
      break;
    }
  }

  return mapping;
}

/**
 * Transforms a Google Drive share link into a direct streamable image URL.
 */
export function transformGoogleDriveLink(url: string): string {
  if (!url) return url;
  
  // Format 1: https://drive.google.com/file/d/FILE_ID/view...
  const fileDMatch = url.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9-_]+)/);
  if (fileDMatch && fileDMatch[1]) {
    return `https://lh3.googleusercontent.com/d/${fileDMatch[1]}`;
  }

  // Format 2: https://drive.google.com/open?id=FILE_ID... or https://drive.google.com/uc?id=FILE_ID
  const idMatch = url.match(/drive\.google\.com\/(?:open|uc)\?.*?id=([a-zA-Z0-9-_]+)/);
  if (idMatch && idMatch[1]) {
    return `https://lh3.googleusercontent.com/d/${idMatch[1]}`;
  }

  // Format 3: https://docs.google.com/file/d/FILE_ID...
  const docsDMatch = url.match(/docs\.google\.com\/file\/d\/([a-zA-Z0-9-_]+)/);
  if (docsDMatch && docsDMatch[1]) {
    return `https://lh3.googleusercontent.com/d/${docsDMatch[1]}`;
  }

  return url;
}

/**
 * Resolves standard visual items from the spreadsheet rows based on mappings.
 */
export function resolveItems(
  rows: SheetRow[],
  mapping: ColumnMapping,
  statusOverrides: Record<string, string> = {}
): ResolvedItem[] {
  return rows.map((row, index) => {
    const id = String(row[mapping.title] || index) + "-" + index;
    const title = String(row[mapping.title] || `Unnamed Item ${index + 1}`).trim();
    
    // Resolve Image URL
    let imageUrl = String(row[mapping.image] || "").trim();
    imageUrl = transformGoogleDriveLink(imageUrl);

    if (!imageUrl || !imageUrl.startsWith("http")) {
      // Create a nice placeholder icon or fallback image using public elegant image
      imageUrl = `https://images.unsplash.com/photo-1544383835-bda2bc66a55d?q=80&w=600&auto=format&fit=crop`; // Neutral neat grid background
    }

    // Resolve Description
    const description = String(row[mapping.description] || "No description provided.").trim();

    // Resolve Category
    const category = mapping.category ? String(row[mapping.category] || "General").trim() : "General";

    // Resolve Tags (split by commas or semicolons)
    let tags: string[] = [];
    if (mapping.tags && row[mapping.tags]) {
      const rawTags = String(row[mapping.tags]);
      tags = rawTags
        .split(/[,,;;\n]/)
        .map(t => t.trim())
        .filter(t => t.length > 0);
    }

    // Resolve Status
    let status = "pending";
    if (mapping.status && row[mapping.status] !== undefined) {
      const rawVal = String(row[mapping.status]).trim().toLowerCase();
      if (rawVal) {
        status = rawVal;
      }
    }

    // Apply local toggle overrides
    if (statusOverrides[id]) {
      status = statusOverrides[id];
    }

    return {
      id,
      title,
      imageUrl,
      description,
      category,
      tags,
      status,
      raw: row
    };
  });
}
