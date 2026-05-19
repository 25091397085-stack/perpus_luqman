import { Head, router, usePage } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { BookOpen, Search, Check, AlertTriangle, Info, Bookmark, Calendar } from 'lucide-react';
import { useState, useMemo } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Katalog Buku',
        href: '/catalog',
    },
];

interface Book {
    id: number;
    category_id: number;
    title: string;
    author: string;
    publisher: string;
    isbn: string;
    year: number;
    stock: number;
    description?: string;
    cover_image?: string;
    category: {
        id: number;
        name: string;
    };
    borrowings?: {
        id: number;
        status: 'pending' | 'borrowed' | 'returned' | 'overdue' | 'rejected';
    }[];
}

interface Member {
    id: number;
    member_code: string;
    name: string;
    email: string;
}

interface CatalogPageProps {
    books: Book[];
    member?: Member;
}

// Elegant CSS Book Cover Placeholder for books without a cover image
const BookCoverPlaceholder = ({ title, author, categoryName }: { title: string; author: string; categoryName: string }) => {
    const themes = [
        'from-amber-800 to-amber-950 text-amber-100 border-amber-600/20',
        'from-emerald-800 to-emerald-950 text-emerald-100 border-emerald-600/20',
        'from-indigo-900 to-indigo-950 text-indigo-100 border-indigo-600/20',
        'from-rose-900 to-rose-950 text-rose-100 border-rose-600/20',
        'from-slate-800 to-slate-950 text-slate-100 border-slate-600/20',
        'from-teal-800 to-teal-950 text-teal-100 border-teal-600/20',
    ];
    
    // Stable hash based on book title to select a consistent color theme
    const getThemeIndex = (str: string) => {
        let hash = 0;
        for (let i = 0; i < str.length; i++) {
            hash = str.charCodeAt(i) + ((hash << 5) - hash);
        }
        return Math.abs(hash) % themes.length;
    };

    const theme = themes[getThemeIndex(title)];
    
    return (
        <div className={`relative flex h-full w-full flex-col justify-between bg-gradient-to-br ${theme} p-5 text-center select-none shadow-md overflow-hidden`}>
            {/* Spine Effect */}
            <div className="absolute left-0 top-0 bottom-0 w-2.5 bg-black/20 border-r border-white/5 shadow-[inset_-1px_0_0_rgba(255,255,255,0.1)]"></div>
            
            {/* Classical Inner Frame */}
            <div className="absolute inset-2 border border-white/10 rounded pointer-events-none"></div>
            <div className="absolute inset-2.5 border border-dashed border-white/5 rounded pointer-events-none"></div>

            {/* Top Category Tag */}
            <div className="z-10 mt-1">
                <span className="text-[9px] uppercase tracking-widest font-semibold opacity-70 bg-white/10 px-2 py-0.5 rounded backdrop-blur-xs font-sans">
                    {categoryName}
                </span>
            </div>

            {/* Title & Decorative Emblem */}
            <div className="z-10 flex flex-col items-center justify-center flex-1 my-2 px-1">
                <div className="mb-2 opacity-50">
                    <svg className="w-4 h-4 mx-auto fill-current" viewBox="0 0 24 24">
                        <path d="M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2M12,4A2,2 0 0,1 14,6A2,2 0 0,1 12,8A2,2 0 0,1 10,6A2,2 0 0,1 12,4M12,18A2,2 0 0,1 10,16A2,2 0 0,1 12,14A2,2 0 0,1 14,16A2,2 0 0,1 12,18Z" />
                    </svg>
                </div>
                
                <h3 className="font-serif text-[13px] font-bold leading-snug line-clamp-3 text-center tracking-wide px-1 drop-shadow-md">
                    {title}
                </h3>
            </div>

            {/* Bottom Author */}
            <div className="z-10 mb-1">
                <div className="w-8 h-px bg-white/20 mx-auto mb-1.5"></div>
                <span className="font-sans text-[9px] uppercase tracking-wider font-semibold opacity-80 block truncate max-w-full">
                    {author}
                </span>
            </div>
        </div>
    );
};

export default function CatalogPage({ books, member }: CatalogPageProps) {
    const { flash } = usePage().props as any;
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState<string>('all');
    const [borrowingBookId, setBorrowingBookId] = useState<number | null>(null);
    const [selectedBook, setSelectedBook] = useState<Book | null>(null);

    // Extract unique categories
    const categories = useMemo(() => {
        const unique = new Set(books.map((b) => b.category.name));
        return ['all', ...Array.from(unique)];
    }, [books]);

    // Filter books based on search & category
    const filteredBooks = useMemo(() => {
        return books.filter((book) => {
            const matchesSearch =
                book.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                book.author.toLowerCase().includes(searchQuery.toLowerCase()) ||
                book.publisher.toLowerCase().includes(searchQuery.toLowerCase());
            
            const matchesCategory =
                selectedCategory === 'all' || book.category.name === selectedCategory;

            return matchesSearch && matchesCategory;
        });
    }, [books, searchQuery, selectedCategory]);

    const handleBorrow = (bookId: number) => {
        setBorrowingBookId(bookId);
        router.post(
            '/catalog/borrow',
            { book_id: bookId },
            {
                onFinish: () => setBorrowingBookId(null),
                preserveScroll: true,
            }
        );
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Katalog Buku" />

            <div className="flex h-full flex-1 flex-col gap-6 p-6">
                {/* Header Banner with theme variables */}
                <div className="relative overflow-hidden rounded-2xl border border-primary/20 bg-gradient-to-br from-primary/10 via-primary/5 to-transparent p-8 text-foreground shadow-xs">
                    <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-primary/10 blur-2xl"></div>
                    <div className="absolute -bottom-10 -left-10 h-40 w-40 rounded-full bg-accent/15 blur-2xl"></div>
                    <div className="relative z-10 max-w-2xl">
                        <Badge variant="outline" className="mb-3 border-primary/30 bg-primary/5 text-primary font-semibold uppercase tracking-wider backdrop-blur-md">
                            Katalog Digital
                        </Badge>
                        <h1 className="text-3xl font-bold md:text-4xl text-foreground font-serif leading-tight">
                            Temukan Buku Favorit Anda
                        </h1>
                        <p className="mt-2 text-muted-foreground md:text-base leading-relaxed">
                            Jelajahi berbagai koleksi buku berkualitas tinggi. Temukan referensi akademik dan novel menarik untuk dipinjam secara digital dengan mudah.
                        </p>
                        {member && (
                            <div className="mt-4 flex items-center gap-2 rounded-lg bg-card/60 border border-border/80 px-3 py-2 text-xs font-semibold text-foreground/80 w-fit shadow-2xs">
                                <Bookmark className="h-3.5 w-3.5 text-primary" />
                                <span>Halo, {member.name} ({member.member_code})</span>
                            </div>
                        )}
                    </div>
                </div>

                {/* Status Messages */}
                {flash?.status && (
                    <div className="flex items-center gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4 text-emerald-600 dark:text-emerald-400">
                        <Check className="h-5 w-5 shrink-0" />
                        <span className="text-sm font-medium font-sans">{flash.status}</span>
                    </div>
                )}
                {flash?.error && (
                    <div className="flex items-center gap-3 rounded-xl border border-destructive/20 bg-destructive/5 p-4 text-destructive">
                        <AlertTriangle className="h-5 w-5 shrink-0" />
                        <span className="text-sm font-medium font-sans">{flash.error}</span>
                    </div>
                )}

                {/* Search and Filters */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="relative flex-1 max-w-md">
                        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                            type="text"
                            placeholder="Cari judul, penulis, atau penerbit..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="pl-9 bg-card border-border rounded-xl focus-visible:ring-primary focus-visible:border-primary text-foreground"
                        />
                    </div>

                    <div className="flex flex-wrap gap-2">
                        {categories.map((cat) => (
                            <Button
                                key={cat}
                                variant={selectedCategory === cat ? 'default' : 'outline'}
                                onClick={() => setSelectedCategory(cat)}
                                className={`capitalize rounded-xl text-xs font-semibold tracking-wide ${
                                    selectedCategory === cat
                                        ? 'bg-primary hover:bg-primary/90 text-primary-foreground border-none'
                                        : 'border-border bg-card text-muted-foreground hover:bg-accent hover:text-foreground'
                                }`}
                            >
                                {cat === 'all' ? 'Semua Kategori' : cat}
                            </Button>
                        ))}
                    </div>
                </div>

                {/* Books Grid */}
                {filteredBooks.length > 0 ? (
                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                        {filteredBooks.map((book) => (
                            <Card key={book.id} className={`group relative flex flex-col overflow-hidden border-border bg-card/40 transition-all duration-300 hover:-translate-y-1 hover:shadow-md hover:border-primary/30 rounded-xl pt-0 gap-0 pb-4 ${book.borrowings?.[0]?.status === 'overdue' ? 'ring-2 ring-rose-500 dark:ring-rose-600 border-rose-500/50' : ''}`}>
                                {/* Book Cover Container */}
                                <div className="relative aspect-[3/4] w-full overflow-hidden bg-muted/40 cursor-pointer" onClick={() => setSelectedBook(book)}>
                                    {book.cover_image ? (
                                        <img
                                            src={book.cover_image}
                                            alt={book.title}
                                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                                        />
                                    ) : (
                                        <BookCoverPlaceholder title={book.title} author={book.author} categoryName={book.category.name} />
                                    )}

                                    {/* Stock Badge */}
                                    <div className="absolute right-3 top-3 z-10">
                                        <Badge
                                            className={`font-semibold shadow-xs text-[10px] ${
                                                book.stock > 0
                                                    ? 'bg-emerald-600 text-white hover:bg-emerald-600/90'
                                                    : 'bg-destructive text-white hover:bg-destructive/90'
                                            }`}
                                        >
                                            {book.stock > 0 ? `Stok: ${book.stock}` : 'Habis'}
                                        </Badge>
                                    </div>

                                    {/* Category Overlay - only on images */}
                                    {book.cover_image && (
                                        <div className="absolute left-3 bottom-3 z-10">
                                            <Badge variant="secondary" className="bg-black/60 text-white border-none hover:bg-black/85 backdrop-blur-xs text-[10px]">
                                                {book.category.name}
                                            </Badge>
                                        </div>
                                    )}

                                    {/* Overdue Banner Overlay */}
                                    {book.borrowings?.[0]?.status === 'overdue' && (
                                        <div className="absolute inset-x-0 bottom-0 bg-rose-600/90 text-white text-[10px] font-bold py-1.5 text-center uppercase tracking-wider backdrop-blur-xs z-10 animate-pulse font-sans">
                                            Terlambat Mengembalikan!
                                        </div>
                                    )}
                                </div>

                                <CardHeader className="p-4 pb-0 flex-1 cursor-pointer" onClick={() => setSelectedBook(book)}>
                                    <CardTitle className="line-clamp-2 text-base font-bold leading-tight group-hover:text-primary transition-colors font-serif">
                                        {book.title}
                                    </CardTitle>
                                    <CardDescription className="text-xs font-medium text-muted-foreground mt-1 font-sans">
                                        Oleh <span className="font-semibold text-foreground/80">{book.author}</span>
                                    </CardDescription>
                                </CardHeader>

                                <CardContent className="p-4 pt-2 flex flex-col gap-2">
                                    {book.description && (
                                        <p className="line-clamp-2 text-xs text-muted-foreground/80 leading-relaxed font-sans">
                                            {book.description}
                                        </p>
                                    )}
                                    <div className="mt-auto flex items-center justify-between text-[10px] text-muted-foreground/75 border-t border-border/60 pt-2 font-mono">
                                        <span className="flex items-center gap-1 truncate max-w-[60%]">
                                            <Info className="h-3.5 w-3.5 shrink-0 text-primary/70" /> {book.publisher}
                                        </span>
                                        <span className="flex items-center gap-1 shrink-0">
                                            <Calendar className="h-3.5 w-3.5 text-primary/70" /> {book.year}
                                        </span>
                                    </div>
                                </CardContent>

                                <CardFooter className="p-4 pt-0 gap-2">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => setSelectedBook(book)}
                                        className="rounded-lg border-border hover:bg-muted font-medium text-xs px-3"
                                    >
                                        Detail
                                    </Button>
                                    {(() => {
                                        const activeBorrowing = book.borrowings?.[0];
                                        if (activeBorrowing) {
                                            if (activeBorrowing.status === 'pending') {
                                                return (
                                                    <span className="flex-1 text-center py-2 text-xs font-semibold rounded-lg bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/20 select-none">
                                                        Diajukan
                                                    </span>
                                                );
                                            } else if (activeBorrowing.status === 'borrowed') {
                                                return (
                                                    <span className="flex-1 text-center py-2 text-xs font-semibold rounded-lg bg-blue-500/10 text-blue-700 dark:text-blue-400 border border-blue-500/20 select-none">
                                                        Dipinjam
                                                    </span>
                                                );
                                            } else if (activeBorrowing.status === 'overdue') {
                                                return (
                                                    <span className="flex-1 text-center py-2 text-xs font-bold rounded-lg bg-rose-500/10 text-rose-750 dark:text-rose-400 border border-rose-500/25 select-none animate-pulse">
                                                        Terlambat
                                                    </span>
                                                );
                                            }
                                        }
                                        return (
                                            <Button
                                                size="sm"
                                                onClick={() => handleBorrow(book.id)}
                                                disabled={book.stock <= 0 || borrowingBookId === book.id}
                                                className="flex-1 rounded-lg transition-all duration-300 font-semibold text-xs active:scale-95 shadow-xs bg-primary hover:bg-primary/90 text-primary-foreground disabled:bg-muted disabled:text-muted-foreground"
                                            >
                                                {borrowingBookId === book.id ? (
                                                    <span className="flex items-center gap-1 justify-center">
                                                        <svg className="h-3 w-3 animate-spin text-current" viewBox="0 0 24 24" fill="none">
                                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                                                        </svg>
                                                        Proses
                                                    </span>
                                                ) : (
                                                    'Ajukan Pinjam'
                                                )}
                                            </Button>
                                        );
                                    })()}
                                </CardFooter>
                            </Card>
                        ))}
                    </div>
                ) : (
                    <div className="flex min-h-[300px] flex-col items-center justify-center rounded-2xl border border-dashed border-border p-8 text-center bg-card/20">
                        <BookOpen className="h-12 w-12 text-muted-foreground/50 animate-pulse" />
                        <h3 className="mt-4 text-lg font-bold text-foreground">Buku Tidak Ditemukan</h3>
                        <p className="mt-1 text-sm text-muted-foreground max-w-xs font-sans">
                            Tidak ada koleksi buku yang cocok dengan pencarian atau filter Anda.
                        </p>
                        <Button
                            variant="link"
                            onClick={() => {
                                setSearchQuery('');
                                setSelectedCategory('all');
                            }}
                            className="mt-2 text-primary font-semibold"
                        >
                            Reset filter pencarian
                        </Button>
                    </div>
                )}
            </div>

            {/* Book Details Modal */}
            <Dialog open={!!selectedBook} onOpenChange={(open) => !open && setSelectedBook(null)}>
                <DialogContent className="sm:max-w-[780px] rounded-2xl border-border bg-card text-card-foreground p-0 overflow-hidden shadow-lg">
                    {selectedBook && (
                        <div className="flex flex-col md:flex-row h-full">
                            {/* Cover column */}
                            <div className="w-full md:w-[240px] aspect-[2/3] md:h-auto bg-muted/20 relative flex-shrink-0 border-b md:border-b-0 md:border-r border-border/40 overflow-hidden">
                                {selectedBook.cover_image ? (
                                    <img
                                        src={selectedBook.cover_image}
                                        alt={selectedBook.title}
                                        className="h-full w-full object-cover"
                                    />
                                ) : (
                                    <BookCoverPlaceholder 
                                        title={selectedBook.title} 
                                        author={selectedBook.author} 
                                        categoryName={selectedBook.category.name} 
                                    />
                                )}
                            </div>

                            {/* Info column */}
                            <div className="p-6 flex flex-col justify-between flex-1 gap-4">
                                <div>
                                    <div className="flex items-center gap-2 mb-2">
                                        <Badge className="bg-primary/10 text-primary border-none text-[10px] hover:bg-primary/15 font-semibold">
                                            {selectedBook.category.name}
                                        </Badge>
                                        <Badge
                                            className={`text-[10px] font-semibold ${
                                                selectedBook.stock > 0
                                                    ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400 border-none'
                                                    : 'bg-destructive/10 text-destructive border-none'
                                            }`}
                                        >
                                            {selectedBook.stock > 0 ? `Tersedia: ${selectedBook.stock} Buku` : 'Stok Habis'}
                                        </Badge>
                                    </div>
                                    
                                    <h2 className="text-xl font-bold font-serif text-foreground leading-tight">
                                        {selectedBook.title}
                                    </h2>
                                    <p className="text-sm text-muted-foreground mt-1 font-sans">
                                        Ditulis oleh <span className="font-semibold text-foreground/80">{selectedBook.author}</span>
                                    </p>

                                    <div className="grid grid-cols-2 gap-x-4 gap-y-2 mt-4 text-xs border-y border-border/40 py-3 font-sans text-muted-foreground">
                                        <div>
                                            <span className="block text-[10px] text-muted-foreground/60 uppercase tracking-wider">Penerbit</span>
                                            <span className="font-semibold text-foreground/90">{selectedBook.publisher}</span>
                                        </div>
                                        <div>
                                            <span className="block text-[10px] text-muted-foreground/60 uppercase tracking-wider">Tahun Terbit</span>
                                            <span className="font-semibold text-foreground/90">{selectedBook.year}</span>
                                        </div>
                                        <div className="mt-1">
                                            <span className="block text-[10px] text-muted-foreground/60 uppercase tracking-wider">ISBN</span>
                                            <span className="font-semibold text-foreground/90 font-mono">{selectedBook.isbn}</span>
                                        </div>
                                        <div className="mt-1">
                                            <span className="block text-[10px] text-muted-foreground/60 uppercase tracking-wider">Kategori</span>
                                            <span className="font-semibold text-foreground/90">{selectedBook.category.name}</span>
                                        </div>
                                    </div>

                                    {selectedBook.description && (
                                        <div className="mt-4">
                                            <span className="block text-[10px] text-muted-foreground/60 uppercase tracking-wider mb-1 font-semibold">Sinopsis / Ringkasan</span>
                                            <p className="text-xs text-muted-foreground/85 leading-relaxed font-sans max-h-[140px] overflow-y-auto pr-1">
                                                {selectedBook.description}
                                            </p>
                                        </div>
                                    )}
                                </div>

                                <div className="flex gap-2 mt-2 w-full items-center">
                                    <Button
                                        variant="outline"
                                        onClick={() => setSelectedBook(null)}
                                        className="flex-1 rounded-xl text-xs"
                                    >
                                        Tutup
                                    </Button>
                                    {(() => {
                                        const activeBorrowing = selectedBook.borrowings?.[0];
                                        if (activeBorrowing) {
                                            if (activeBorrowing.status === 'pending') {
                                                return (
                                                    <span className="flex-1 text-center py-2 text-xs font-semibold rounded-xl bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/20 select-none">
                                                        Sudah Diajukan
                                                    </span>
                                                );
                                            } else if (activeBorrowing.status === 'borrowed') {
                                                return (
                                                    <span className="flex-1 text-center py-2 text-xs font-semibold rounded-xl bg-blue-500/10 text-blue-700 dark:text-blue-400 border border-blue-500/20 select-none">
                                                        Sedang Dipinjam
                                                    </span>
                                                );
                                            } else if (activeBorrowing.status === 'overdue') {
                                                return (
                                                    <span className="flex-1 text-center py-2.5 text-xs font-bold rounded-xl bg-rose-500/10 text-rose-700 dark:text-rose-400 border border-rose-500/25 select-none animate-pulse">
                                                        Terlambat Mengembalikan
                                                    </span>
                                                );
                                            }
                                        }
                                        return (
                                            <Button
                                                onClick={() => {
                                                    handleBorrow(selectedBook.id);
                                                    setSelectedBook(null);
                                                }}
                                                disabled={selectedBook.stock <= 0 || borrowingBookId === selectedBook.id}
                                                className="flex-1 rounded-xl transition-all duration-300 font-semibold text-xs active:scale-95 shadow-xs bg-primary hover:bg-primary/90 text-primary-foreground"
                                            >
                                                {borrowingBookId === selectedBook.id ? 'Memproses...' : 'Ajukan Pinjam'}
                                            </Button>
                                        );
                                    })()}
                                </div>
                            </div>
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </AppLayout>
    );
}
