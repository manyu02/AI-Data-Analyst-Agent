import { useState } from "react";
import { ChevronDown, ChevronRight, TableIcon } from "lucide-react";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";

interface DataTableProps {
  data: Record<string, any>[];
}

export function DataTable({ data }: DataTableProps) {
  const [expanded, setExpanded] = useState(false);

  if (!data.length) return null;
  const columns = Object.keys(data[0]);

  const formatCell = (value: any) => {
    if (value === null || value === undefined) return "—";
    if (typeof value === "number") {
      if (value > 100) return value.toLocaleString("en-US", { maximumFractionDigits: 2 });
      return value.toFixed(2);
    }
    return String(value);
  };

  return (
    <div className="rounded-lg border border-border/50 overflow-hidden">
      <button
        onClick={() => setExpanded(!expanded)}
        className="flex w-full items-center gap-2 bg-muted/50 px-3 py-2 text-xs font-medium text-muted-foreground hover:bg-muted transition-colors"
      >
        {expanded ? <ChevronDown className="h-3 w-3" /> : <ChevronRight className="h-3 w-3" />}
        <TableIcon className="h-3 w-3" />
        View raw data ({data.length} rows)
      </button>
      {expanded && (
        <div className="max-h-[300px] overflow-auto">
          <Table>
            <TableHeader>
              <TableRow>
                {columns.map((col) => (
                  <TableHead key={col} className="text-xs font-medium capitalize whitespace-nowrap">
                    {col.replace(/_/g, " ")}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.map((row, i) => (
                <TableRow key={i}>
                  {columns.map((col) => (
                    <TableCell key={col} className="text-xs whitespace-nowrap">
                      {formatCell(row[col])}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
