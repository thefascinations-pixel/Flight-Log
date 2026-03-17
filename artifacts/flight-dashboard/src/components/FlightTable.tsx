import { useState } from "react";
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  flexRender,
  type ColumnDef,
  type SortingState,
} from "@tanstack/react-table";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Plane, Search, ArrowRight } from "lucide-react";
import type { Flight } from "@workspace/api-client-react/src/generated/api.schemas";

const columns: ColumnDef<Flight>[] = [
  {
    accessorKey: "date",
    header: "Date",
    cell: ({ row }) => {
      const d = new Date(row.original.date);
      return <span className="whitespace-nowrap">{d.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })}</span>;
    },
  },
  {
    accessorKey: "flight",
    header: "Flight",
    cell: ({ row }) => <span className="font-mono text-sm">{row.original.flight}</span>,
  },
  {
    id: "route",
    accessorFn: (row) => `${row.originCode} to ${row.destinationCode}`,
    header: "Route",
    cell: ({ row }) => (
      <div className="flex items-center gap-2">
        <span className="font-semibold text-xs text-foreground bg-secondary px-2 py-0.5 rounded-md" title={row.original.origin}>{row.original.originCode}</span>
        <ArrowRight className="w-3 h-3 text-muted-foreground" />
        <span className="font-semibold text-xs text-foreground bg-secondary px-2 py-0.5 rounded-md" title={row.original.destination}>{row.original.destinationCode}</span>
      </div>
    ),
  },
  {
    accessorKey: "airline",
    header: "Airline",
    cell: ({ row }) => <span className="font-medium">{row.original.airline}</span>
  },
  {
    accessorKey: "miles",
    header: () => <div className="text-right">Miles</div>,
    cell: ({ row }) => <div className="text-right tabular-nums">{row.original.miles.toLocaleString()}</div>,
  },
  {
    accessorKey: "km",
    header: () => <div className="text-right">KM</div>,
    cell: ({ row }) => <div className="text-right tabular-nums text-muted-foreground">{row.original.km.toLocaleString()}</div>,
  },
];

export function FlightTable({ data }: { data: Flight[] }) {
  const [sorting, setSorting] = useState<SortingState>([{ id: "date", desc: true }]);
  const [globalFilter, setGlobalFilter] = useState("");

  const table = useReactTable({
    data,
    columns,
    state: { sorting, globalFilter },
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageSize: 10 } },
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center relative max-w-sm">
        <Search className="w-4 h-4 absolute left-3 text-muted-foreground" />
        <Input
          placeholder="Search flights, routes, airlines..."
          value={globalFilter}
          onChange={(e) => setGlobalFilter(e.target.value)}
          className="pl-9 h-9 border-muted-foreground/20"
        />
      </div>

      <div className="rounded-md border bg-card overflow-hidden">
        <Table>
          <TableHeader className="bg-muted/30">
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead 
                    key={header.id} 
                    onClick={header.column.getToggleSortingHandler()} 
                    className="cursor-pointer select-none hover:bg-muted/50 transition-colors h-10"
                  >
                    <div className="flex items-center gap-1 text-xs uppercase tracking-wider text-muted-foreground font-semibold">
                      {flexRender(header.column.columnDef.header, header.getContext())}
                      {header.column.getIsSorted() ? (
                        <span className="text-[10px] text-muted-foreground/80">
                          {{ asc: " ▲", desc: " ▼" }[header.column.getIsSorted() as string]}
                        </span>
                      ) : (
                        <span className="w-3" />
                      )}
                    </div>
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows.length > 0 ? (
              table.getRowModel().rows.map((row) => (
                <TableRow key={row.id} className="hover:bg-muted/30 border-b border-border/40">
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id} className="py-2.5">
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={columns.length} className="h-24 text-center text-muted-foreground">
                  No flights found matching your search.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <div className="flex items-center justify-between mt-4">
        <div className="text-sm text-muted-foreground">
          Showing <span className="font-medium text-foreground">{table.getState().pagination.pageIndex * table.getState().pagination.pageSize + 1}</span> to{" "}
          <span className="font-medium text-foreground">{Math.min((table.getState().pagination.pageIndex + 1) * table.getState().pagination.pageSize, table.getFilteredRowModel().rows.length)}</span>{" "}
          of <span className="font-medium text-foreground">{table.getFilteredRowModel().rows.length}</span> flights
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => table.previousPage()} disabled={!table.getCanPreviousPage()} className="h-8">Previous</Button>
          <Button variant="outline" size="sm" onClick={() => table.nextPage()} disabled={!table.getCanNextPage()} className="h-8">Next</Button>
        </div>
      </div>
    </div>
  );
}