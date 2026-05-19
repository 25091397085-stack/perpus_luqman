"use client"

import { ColumnDef } from "@tanstack/react-table"
import { ArrowUpDown, MoreHorizontal, Edit, Trash, CreditCard } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Badge } from "@/components/ui/badge"
import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { BorrowingForm } from "@/components/library/borrowing-form"
import { FineForm } from "@/components/library/fine-form"
import { router } from "@inertiajs/react"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

export type Borrowing = {
    id: string
    book_title: string
    member_name: string
    borrow_date: string
    due_date: string
    status: "pending" | "borrowed" | "returned" | "overdue" | "rejected"
    suggested_fine?: number
    book?: {
        id: string
        title: string
    }
    member?: {
        id: string
        name: string
    }
}

export const columns: ColumnDef<Borrowing>[] = [
    {
        id: "select",
        header: ({ table }) => (
            <Checkbox
                checked={
                    table.getIsAllPageRowsSelected() ||
                    (table.getIsSomePageRowsSelected() && "indeterminate")
                }
                onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
                aria-label="Select all"
            />
        ),
        cell: ({ row }) => (
            <Checkbox
                checked={row.getIsSelected()}
                onCheckedChange={(value) => row.toggleSelected(!!value)}
                aria-label="Select row"
            />
        ),
        enableSorting: false,
        enableHiding: false,
    },
    {
        accessorKey: "book.title",
        id: "title",
        header: ({ column }) => {
            return (
                <Button
                    variant="ghost"
                    onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                >
                    Judul Buku
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
            )
        },
    },
    {
        accessorKey: "member.name",
        header: "Nama Anggota",
    },
    {
        accessorKey: "borrow_date",
        header: "Tgl Pinjam",
        cell: ({ row }) => {
            const dateStr = row.getValue("borrow_date") as string;
            const status = row.getValue("status") as string;
            if (!dateStr || status === "pending" || status === "rejected") return "-";
            return new Date(dateStr).toLocaleDateString("id-ID", {
                day: "numeric",
                month: "long",
                year: "numeric",
            });
        },
    },
    {
        accessorKey: "due_date",
        header: "Batas Kembali",
        cell: ({ row }) => {
            const dateStr = row.getValue("due_date") as string;
            const status = row.getValue("status") as string;
            if (!dateStr || status === "pending" || status === "rejected") return "-";
            return new Date(dateStr).toLocaleDateString("id-ID", {
                day: "numeric",
                month: "long",
                year: "numeric",
            });
        },
    },
    {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => {
            const status = row.getValue("status") as string
            let variant: "default" | "secondary" | "destructive" | "outline" | "success" = "secondary";
            let customClass = "";
            let label = status;

            if (status === "returned") {
                variant = "success";
                label = "Dikembalikan";
            } else if (status === "overdue") {
                variant = "destructive";
                label = "Terlambat";
            } else if (status === "pending") {
                variant = "outline";
                customClass = "bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-900/30";
                label = "Menunggu Persetujuan";
            } else if (status === "rejected") {
                variant = "outline";
                customClass = "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/20 dark:text-rose-400 dark:border-rose-900/30";
                label = "Pengajuan Ditolak";
            } else if (status === "borrowed") {
                variant = "secondary";
                customClass = "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/20 dark:text-blue-300 dark:border-blue-900/30";
                label = "Dipinjam";
            }

            return (
                <Badge variant={variant} className={customClass}>
                    {label}
                </Badge>
            )
        },
    },
    {
        id: "actions",
        header: "Aksi",
        cell: ({ row }) => {
            const borrowing = row.original
            const [showEditDialog, setShowEditDialog] = useState(false)

            const onDelete = () => {
                if (confirm("Apakah Anda yakin ingin menghapus data peminjaman ini?")) {
                    router.delete(`/borrowings/${borrowing.id}`)
                }
            }

            const handleStatusChange = (newStatus: "borrowed" | "returned" | "rejected") => {
                router.put(`/borrowings/${borrowing.id}`, {
                    status: newStatus
                })
            }

            return (
                <div className="flex items-center gap-2">
                    {borrowing.status === "pending" && (
                        <>
                            <Button
                                size="sm"
                                variant="outline"
                                className="h-7 border-green-500 text-green-600 hover:bg-green-50 dark:hover:bg-green-950/20 text-xs font-semibold px-2"
                                onClick={() => handleStatusChange("borrowed")}
                            >
                                Setuju
                            </Button>
                            <Button
                                size="sm"
                                variant="outline"
                                className="h-7 border-rose-500 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20 text-xs font-semibold px-2"
                                onClick={() => handleStatusChange("rejected")}
                            >
                                Tolak
                            </Button>
                        </>
                    )}

                    {(borrowing.status === "borrowed" || borrowing.status === "overdue") && (
                        <Button
                            size="sm"
                            variant="outline"
                            className="h-7 border-blue-500 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/20 text-xs font-semibold px-2"
                            onClick={() => handleStatusChange("returned")}
                        >
                            Kembalikan
                        </Button>
                    )}

                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0">
                                <span className="sr-only">Buka menu</span>
                                <MoreHorizontal className="h-4 w-4" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                            <DropdownMenuLabel>Aksi</DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem onClick={() => setShowEditDialog(true)}>
                                <Edit className="mr-2 h-4 w-4" /> Update Status
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem className="text-destructive" onClick={onDelete}>
                                <Trash className="mr-2 h-4 w-4" /> Hapus
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>

                    <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>Update Status Peminjaman</DialogTitle>
                            </DialogHeader>
                            <BorrowingForm
                                borrowing={borrowing}
                                onSuccess={() => setShowEditDialog(false)}
                            />
                        </DialogContent>
                    </Dialog>
                </div>
            )
        },
    },
]
