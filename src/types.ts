export interface SheetRow {
  [columnLabel: string]: any;
}

export interface SheetData {
  headers: string[];
  rows: SheetRow[];
  spreadsheetId: string | null;
  gid: string | null;
  sheetTitle?: string;
}

export interface ColumnMapping {
  title: string;
  image: string;
  description: string;
  category: string;
  tags: string;
  status: string;
}

export interface ResolvedItem {
  id: string;
  title: string;
  imageUrl: string;
  description: string;
  category: string;
  tags: string[];
  status: string;
  raw: SheetRow;
}
