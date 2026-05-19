import { Head, usePage } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { BookOpen, AlertTriangle, CheckCircle, CreditCard, Calendar, Info, ShieldAlert } from 'lucide-react';
import { useMemo } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Denda Saya',
        href: '/my-fines',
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

interface Borrowing {
    id: number;
    book_id: number;
    member_id: number;
    borrow_date: string;
    due_date: string;
    return_date?: string;
    status: 'pending' | 'borrowed' | 'returned' | 'overdue' | 'rejected';
    book: Book;
}

interface Fine {
    id: number;
    borrowing_id: number;
    amount: number;
    payment_status: 'paid' | 'unpaid';
    created_at: string;
    borrowing: Borrowing;
}

interface Member {
    id: number;
    member_code: string;
    name: string;
    email: string;
}

interface MyFinesProps {
    fines: Fine[];
    member: Member;
}

export default function MyFinesPage({ fines, member }: MyFinesProps) {
    const { flash } = usePage().props as any;

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0,
        }).format(amount);
    };

    // Calculate sum of unpaid fines
    const totalUnpaid = useMemo(() => {
        return fines
            .filter((f) => f.payment_status === 'unpaid')
            .reduce((sum, f) => sum + Number(f.amount), 0);
    }, [fines]);

    // Calculate sum of paid fines
    const totalPaid = useMemo(() => {
        return fines
            .filter((f) => f.payment_status === 'paid')
            .reduce((sum, f) => sum + Number(f.amount), 0);
    }, [fines]);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Denda Saya" />

            <div className="flex h-full flex-1 flex-col gap-6 p-6">
                {/* Header Section */}
                <div className="flex flex-col gap-2">
                    <h1 className="text-2xl font-bold tracking-tight md:text-3xl text-foreground font-serif">Riwayat Denda Anda</h1>
                    <p className="text-sm text-muted-foreground font-sans">
                        Pantau tagihan denda keterlambatan pengembalian buku Anda. Lakukan pembayaran di meja layanan perpustakaan.
                    </p>
                </div>

                {/* Status Messages */}
                {flash?.status && (
                    <div className="flex items-center gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4 text-emerald-600 dark:text-emerald-400">
                        <CheckCircle className="h-5 w-5 shrink-0" />
                        <span className="text-sm font-medium font-sans">{flash.status}</span>
                    </div>
                )}
                {flash?.error && (
                    <div className="flex items-center gap-3 rounded-xl border border-destructive/20 bg-destructive/5 p-4 text-destructive">
                        <AlertTriangle className="h-5 w-5 shrink-0" />
                        <span className="text-sm font-medium font-sans">{flash.error}</span>
                    </div>
                )}

                {/* Summary Cards */}
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    <Card className="border-border bg-card/60 rounded-xl overflow-hidden shadow-2xs">
                        <CardHeader className="pb-2">
                            <CardDescription className="text-xs font-semibold uppercase tracking-wider text-rose-500 dark:text-rose-400">Total Belum Dibayar</CardDescription>
                            <CardTitle className="text-2xl md:text-3xl font-extrabold text-rose-600 dark:text-rose-400 font-mono">
                                {formatCurrency(totalUnpaid)}
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-[11px] text-muted-foreground leading-normal">
                                Harap segera melunasi denda keterlambatan agar dapat kembali meminjam buku.
                            </p>
                        </CardContent>
                    </Card>

                    <Card className="border-border bg-card/60 rounded-xl overflow-hidden shadow-2xs">
                        <CardHeader className="pb-2">
                            <CardDescription className="text-xs font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">Total Denda Terbayar</CardDescription>
                            <CardTitle className="text-2xl md:text-3xl font-extrabold text-emerald-600 dark:text-emerald-400 font-mono">
                                {formatCurrency(totalPaid)}
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-[11px] text-muted-foreground leading-normal">
                                Terima kasih telah mematuhi peraturan pengembalian buku dan melunasi denda Anda.
                            </p>
                        </CardContent>
                    </Card>

                    <Card className="border-border bg-card/60 rounded-xl overflow-hidden shadow-2xs sm:col-span-2 lg:col-span-1">
                        <CardHeader className="pb-2">
                            <CardDescription className="text-xs font-semibold uppercase tracking-wider text-primary">Informasi Pembayaran</CardDescription>
                            <CardTitle className="text-sm font-bold flex items-center gap-1.5 text-foreground mt-1">
                                <CreditCard className="h-4 w-4 text-primary shrink-0" />
                                Bayar di Meja Layanan
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-[11px] text-muted-foreground leading-normal">
                                Tunjukkan kode anggota Anda <span className="font-semibold text-foreground/80 font-mono">{member.member_code}</span> ke pustakawan untuk memverifikasi denda dan membayar tunai/non-tunai.
                            </p>
                        </CardContent>
                    </Card>
                </div>

                {/* Main Card with Table */}
                <Card className="border-border bg-card/40 backdrop-blur-xs rounded-xl overflow-hidden shadow-xs">
                    <CardHeader className="p-6">
                        <CardTitle className="text-lg font-bold font-serif text-foreground">Daftar Denda Peminjaman</CardTitle>
                        <CardDescription className="font-sans">
                            Daftar rincian denda keterlambatan buku untuk {member.name} ({member.member_code}).
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="p-0">
                        {fines.length > 0 ? (
                            <div className="overflow-x-auto">
                                <Table>
                                    <TableHeader>
                                        <TableRow className="hover:bg-transparent border-border/60">
                                            <TableHead className="w-[300px] pl-6 font-semibold text-foreground/80">Buku & Peminjam</TableHead>
                                            <TableHead className="font-semibold text-foreground/80">Batas Pengembalian</TableHead>
                                            <TableHead className="font-semibold text-foreground/80">Tanggal Kembali</TableHead>
                                            <TableHead className="font-semibold text-foreground/80">Status Pembayaran</TableHead>
                                            <TableHead className="pr-6 text-right font-semibold text-foreground/80">Jumlah Denda</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {fines.map((fine) => {
                                            const borrowing = fine.borrowing;
                                            return (
                                                <TableRow key={fine.id} className="transition-colors hover:bg-muted/30 border-border/40">
                                                    <TableCell className="pl-6 py-4">
                                                        <div className="flex items-center gap-3">
                                                            {borrowing.book.cover_image ? (
                                                                <img
                                                                    src={borrowing.book.cover_image}
                                                                    alt={borrowing.book.title}
                                                                    className="h-12 w-9 rounded object-cover shadow-xs shrink-0"
                                                                />
                                                            ) : (
                                                                <div className="flex h-12 w-9 items-center justify-center rounded bg-primary/10 text-primary shrink-0 border border-primary/20">
                                                                    <BookOpen className="h-5 w-5 opacity-70" />
                                                                </div>
                                                            )}
                                                            <div className="flex flex-col min-w-0">
                                                                <span className="font-bold text-sm truncate leading-none text-foreground">
                                                                    {borrowing.book.title}
                                                                </span>
                                                                <span className="text-[11px] text-muted-foreground truncate mt-1">
                                                                    Oleh {borrowing.book.author}
                                                                </span>
                                                            </div>
                                                        </div>
                                                    </TableCell>
                                                    <TableCell className="py-4 text-xs font-semibold text-muted-foreground">
                                                        <span className="flex items-center gap-1 text-rose-500/90 dark:text-rose-400/90">
                                                            <Calendar className="h-3.5 w-3.5 shrink-0" />
                                                            {borrowing.due_date}
                                                        </span>
                                                    </TableCell>
                                                    <TableCell className="py-4 text-xs font-semibold text-muted-foreground">
                                                        {borrowing.return_date ? (
                                                            <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                                                                <Calendar className="h-3.5 w-3.5 shrink-0" />
                                                                {borrowing.return_date}
                                                            </span>
                                                        ) : (
                                                            <span className="inline-flex items-center gap-1 text-rose-600 dark:text-rose-400 bg-rose-500/5 px-2 py-0.5 rounded border border-rose-500/10 text-[10px]">
                                                                <ShieldAlert className="h-3 w-3 shrink-0" />
                                                                Belum Kembali
                                                            </span>
                                                        )}
                                                    </TableCell>
                                                    <TableCell className="py-4">
                                                        <Badge
                                                            variant="outline"
                                                            className={`inline-flex items-center gap-1.5 py-1 px-2.5 rounded-full font-bold border text-[10px] ${
                                                                fine.payment_status === 'paid'
                                                                    ? 'bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-300 dark:border-emerald-800/30'
                                                                    : 'bg-rose-100 text-rose-800 border-rose-200 dark:bg-rose-950/30 dark:text-rose-300 dark:border-rose-800/30'
                                                            }`}
                                                        >
                                                            {fine.payment_status === 'paid' ? 'Lunas' : 'Belum Lunas'}
                                                        </Badge>
                                                    </TableCell>
                                                    <TableCell className="pr-6 py-4 text-right font-mono font-bold text-sm text-foreground">
                                                        {formatCurrency(fine.amount)}
                                                    </TableCell>
                                                </TableRow>
                                            );
                                        })}
                                    </TableBody>
                                </Table>
                            </div>
                        ) : (
                            <div className="flex min-h-[300px] flex-col items-center justify-center p-8 text-center bg-card/10">
                                <CheckCircle className="h-12 w-12 text-emerald-500/40 animate-pulse" />
                                <h3 className="mt-4 text-lg font-bold text-foreground">Bebas Denda</h3>
                                <p className="mt-1 text-sm text-muted-foreground max-w-xs font-sans">
                                    Selamat! Anda tidak memiliki tunggakan denda keterlambatan buku.
                                </p>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
