import { Head, usePage } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { BookOpen, Clock, AlertTriangle, CheckCircle, XCircle, Info, Calendar, DollarSign } from 'lucide-react';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Riwayat Pinjam',
        href: '/my-borrowings',
    },
];

interface Book {
    id: number;
    title: string;
    author: string;
    publisher: string;
    cover_image?: string;
    category: {
        name: string;
    };
}

interface Fine {
    id: number;
    amount: number;
    payment_status: 'paid' | 'unpaid';
}

interface Borrowing {
    id: number;
    book_id: number;
    member_id: number;
    borrow_date: string;
    due_date: string;
    return_date?: string;
    status: 'pending' | 'borrowed' | 'returned' | 'overdue' | 'rejected';
    created_at: string;
    book: Book;
    fine?: Fine;
}

interface Member {
    id: number;
    member_code: string;
    name: string;
    email: string;
}

interface MyBorrowingsProps {
    borrowings: Borrowing[];
    member: Member;
}

export default function MyBorrowingsPage({ borrowings, member }: MyBorrowingsProps) {
    const { flash } = usePage().props as any;

    const getStatusConfig = (status: Borrowing['status']) => {
        switch (status) {
            case 'pending':
                return {
                    label: 'Menunggu Persetujuan',
                    className: 'bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-900/30',
                    icon: Clock,
                };
            case 'borrowed':
                return {
                    label: 'Sedang Dipinjam',
                    className: 'bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-950/40 dark:text-blue-300 dark:border-blue-900/30',
                    icon: BookOpen,
                };
            case 'returned':
                return {
                    label: 'Sudah Dikembalikan',
                    className: 'bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-900/30',
                    icon: CheckCircle,
                };
            case 'overdue':
                return {
                    label: 'Terlambat / Denda',
                    className: 'bg-rose-100 text-rose-800 border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-900/30 animate-pulse',
                    icon: AlertTriangle,
                };
            case 'rejected':
                return {
                    label: 'Pengajuan Ditolak',
                    className: 'bg-muted text-muted-foreground border-muted-foreground/20',
                    icon: XCircle,
                };
            default:
                return {
                    label: status,
                    className: 'bg-secondary text-secondary-foreground',
                    icon: Info,
                };
        }
    };

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0,
        }).format(amount);
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Riwayat Peminjaman" />

            <div className="flex h-full flex-1 flex-col gap-6 p-6">
                {/* Header Section */}
                <div className="flex flex-col gap-2">
                    <h1 className="text-2xl font-bold tracking-tight md:text-3xl">Riwayat Peminjaman Anda</h1>
                    <p className="text-sm text-muted-foreground">
                        Pantau status pengajuan pinjam, batas waktu pengembalian, dan denda peminjaman buku Anda.
                    </p>
                </div>

                {/* Status Messages */}
                {flash?.status && (
                    <div className="flex items-center gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4 text-emerald-600 dark:text-emerald-400">
                        <CheckCircle className="h-5 w-5 shrink-0" />
                        <span className="text-sm font-medium">{flash.status}</span>
                    </div>
                )}
                {flash?.error && (
                    <div className="flex items-center gap-3 rounded-xl border border-destructive/20 bg-destructive/5 p-4 text-destructive">
                        <AlertTriangle className="h-5 w-5 shrink-0" />
                        <span className="text-sm font-medium">{flash.error}</span>
                    </div>
                )}

                {/* Main Card with Table */}
                <Card className="border-muted/30 bg-card/50 backdrop-blur-md rounded-2xl shadow-lg">
                    <CardHeader className="p-6">
                        <CardTitle className="text-lg font-bold">Daftar Peminjaman Buku</CardTitle>
                        <CardDescription>
                            Daftar lengkap transaksi peminjaman buku untuk {member.name} ({member.member_code}).
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="p-0">
                        {borrowings.length > 0 ? (
                            <div className="overflow-x-auto">
                                <Table>
                                    <TableHeader>
                                        <TableRow className="hover:bg-transparent">
                                            <TableHead className="w-[300px] pl-6 font-semibold">Buku</TableHead>
                                            <TableHead className="font-semibold">Tanggal Pinjam</TableHead>
                                            <TableHead className="font-semibold">Batas Pengembalian</TableHead>
                                            <TableHead className="font-semibold">Tanggal Kembali</TableHead>
                                            <TableHead className="font-semibold">Status Peminjaman</TableHead>
                                            <TableHead className="pr-6 text-right font-semibold">Denda</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {borrowings.map((borrowing) => {
                                            const config = getStatusConfig(borrowing.status);
                                            const StatusIcon = config.icon;

                                            return (
                                                <TableRow key={borrowing.id} className="transition-colors hover:bg-muted/30">
                                                    <TableCell className="pl-6 py-4">
                                                        <div className="flex items-center gap-3">
                                                            {borrowing.book.cover_image ? (
                                                                <img
                                                                    src={borrowing.book.cover_image}
                                                                    alt={borrowing.book.title}
                                                                    className="h-12 w-9 rounded object-cover shadow-sm shrink-0"
                                                                />
                                                            ) : (
                                                                <div className="flex h-12 w-9 items-center justify-center rounded bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300 shrink-0">
                                                                    <BookOpen className="h-5 w-5" />
                                                                </div>
                                                            )}
                                                            <div className="flex flex-col min-w-0">
                                                                <span className="font-semibold text-sm truncate leading-none max-w-[200px]">
                                                                    {borrowing.book.title}
                                                                </span>
                                                                <span className="text-[11px] text-muted-foreground truncate mt-1">
                                                                    {borrowing.book.author}
                                                                </span>
                                                            </div>
                                                        </div>
                                                    </TableCell>
                                                    <TableCell className="py-4 text-sm font-medium">
                                                        <span className="flex items-center gap-1.5">
                                                            <Calendar className="h-3.5 w-3.5 text-muted-foreground" />
                                                            {borrowing.status === 'pending' || borrowing.status === 'rejected' ? '-' : borrowing.borrow_date}
                                                        </span>
                                                    </TableCell>
                                                    <TableCell className="py-4 text-sm font-medium">
                                                        <span className="flex items-center gap-1.5 text-amber-600 dark:text-amber-400">
                                                            <Calendar className="h-3.5 w-3.5" />
                                                            {borrowing.status === 'pending' || borrowing.status === 'rejected' ? '-' : borrowing.due_date}
                                                        </span>
                                                    </TableCell>
                                                    <TableCell className="py-4 text-sm font-medium">
                                                        {borrowing.return_date ? (
                                                            <span className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400">
                                                                <Calendar className="h-3.5 w-3.5" />
                                                                {borrowing.return_date}
                                                            </span>
                                                        ) : (
                                                            <span className="text-muted-foreground/60">-</span>
                                                        )}
                                                    </TableCell>
                                                    <TableCell className="py-4">
                                                        <Badge variant="outline" className={`inline-flex items-center gap-1.5 py-1 px-2.5 rounded-full font-semibold border ${config.className}`}>
                                                            <StatusIcon className="h-3.5 w-3.5" />
                                                            {config.label}
                                                        </Badge>
                                                    </TableCell>
                                                    <TableCell className="pr-6 py-4 text-right">
                                                        {borrowing.fine ? (
                                                            <div className="flex flex-col items-end">
                                                                <span className="text-sm font-bold text-rose-600 dark:text-rose-400 flex items-center gap-0.5">
                                                                    {formatCurrency(borrowing.fine.amount)}
                                                                </span>
                                                                <Badge
                                                                    variant="secondary"
                                                                    className={`text-[10px] font-bold mt-1 uppercase ${
                                                                        borrowing.fine.payment_status === 'paid'
                                                                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-300'
                                                                            : 'bg-rose-100 text-rose-800 dark:bg-rose-950/30 dark:text-rose-300'
                                                                    }`}
                                                                >
                                                                    {borrowing.fine.payment_status === 'paid' ? 'Lunas' : 'Belum Bayar'}
                                                                </Badge>
                                                            </div>
                                                        ) : (
                                                            <span className="text-sm text-muted-foreground/50">-</span>
                                                        )}
                                                    </TableCell>
                                                </TableRow>
                                            );
                                        })}
                                    </TableBody>
                                </Table>
                            </div>
                        ) : (
                            <div className="flex min-h-[300px] flex-col items-center justify-center p-8 text-center">
                                <Clock className="h-12 w-12 text-muted-foreground/40 animate-pulse" />
                                <h3 className="mt-4 text-lg font-bold">Belum Ada Riwayat</h3>
                                <p className="mt-1 text-sm text-muted-foreground max-w-xs">
                                    Anda belum mengajukan peminjaman buku apapun saat ini.
                                </p>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
