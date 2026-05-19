import { useForm } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Book } from '@/pages/books/columns';
import * as React from 'react';
import { Image as ImageIcon, Upload, X } from 'lucide-react';

interface BookFormProps {
    book?: Book & { category_id?: string };
    categories: { id: string; name: string }[];
    onSuccess: () => void;
}

export function BookForm({ book, categories, onSuccess }: BookFormProps) {
    const [previewUrl, setPreviewUrl] = React.useState<string | null>(book?.cover_image || null);

    const { data, setData, post, processing, errors } = useForm({
        _method: book ? 'PUT' : 'POST',
        category_id: book?.category_id || (categories.length > 0 ? categories[0].id : ''),
        title: book?.title || '',
        author: book?.author || '',
        publisher: book?.publisher || '',
        isbn: book?.isbn || '',
        year: book?.year || new Date().getFullYear(),
        stock: book?.stock || 0,
        description: book?.description || '',
        cover_image: null as File | null,
        remove_cover: 'false',
    });

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setData((prev) => ({
                ...prev,
                cover_image: file,
                remove_cover: 'false',
            }));
            setPreviewUrl(URL.createObjectURL(file));
        }
    };

    const handleRemoveFile = () => {
        setData((prev) => ({
            ...prev,
            cover_image: null,
            remove_cover: 'true',
        }));
        setPreviewUrl(null);
    };

    const onSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        
        // Since we may be uploading files, we use POST with _method = PUT for updates
        // so Laravel can parse the multipart/form-data.
        if (book) {
            post(`/books/${book.id}`, {
                onSuccess: () => onSuccess(),
            });
        } else {
            post('/books', {
                onSuccess: () => onSuccess(),
            });
        }
    };

    return (
        <form onSubmit={onSubmit} className="space-y-4 max-h-[80vh] overflow-y-auto px-1">
            <div className="space-y-2">
                <Label htmlFor="cover_image">Cover Buku</Label>
                <div className="flex items-center gap-4">
                    {previewUrl ? (
                        <div className="relative h-24 w-18 overflow-hidden rounded border bg-muted shadow-sm flex items-center justify-center">
                            <img src={previewUrl} alt="Preview Cover" className="h-full w-full object-cover" />
                            <button
                                type="button"
                                onClick={handleRemoveFile}
                                className="absolute -right-1 -top-1 rounded-full bg-destructive p-1 text-white shadow hover:bg-destructive/80 transition-colors"
                            >
                                <X className="h-3 w-3" />
                            </button>
                        </div>
                    ) : (
                        <div className="flex h-24 w-18 flex-col items-center justify-center rounded border border-dashed bg-muted/30 text-muted-foreground">
                            <ImageIcon className="h-6 w-6 opacity-55" />
                            <span className="text-[10px] mt-1 font-medium">No Cover</span>
                        </div>
                    )}
                    <div className="flex-1">
                        <Label
                            htmlFor="cover_file_input"
                            className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-input bg-background p-3 text-sm font-medium hover:bg-accent transition-colors"
                        >
                            <Upload className="h-4 w-4" />
                            <span>Pilih Gambar Cover</span>
                        </Label>
                        <input
                            id="cover_file_input"
                            type="file"
                            accept="image/*"
                            onChange={handleFileChange}
                            className="hidden"
                        />
                        <p className="mt-1 text-xs text-muted-foreground">
                            Format JPG, PNG, atau WebP. Maksimal 2MB.
                        </p>
                    </div>
                </div>
                {errors.cover_image && <p className="text-sm text-destructive">{errors.cover_image}</p>}
            </div>

            <div className="space-y-2">
                <Label htmlFor="category_id">Kategori</Label>
                <Select
                    value={data.category_id}
                    onValueChange={(value) => setData('category_id', value)}
                >
                    <SelectTrigger id="category_id">
                        <SelectValue placeholder="Pilih kategori" />
                    </SelectTrigger>
                    <SelectContent>
                        {categories.map((category) => (
                            <SelectItem key={category.id} value={category.id}>
                                {category.name}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
                {errors.category_id && <p className="text-sm text-destructive">{errors.category_id}</p>}
            </div>
            
            <div className="space-y-2">
                <Label htmlFor="title">Judul Buku</Label>
                <Input
                    id="title"
                    value={data.title}
                    onChange={(e) => setData('title', e.target.value)}
                    required
                />
                {errors.title && <p className="text-sm text-destructive">{errors.title}</p>}
            </div>
            
            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label htmlFor="author">Penulis</Label>
                    <Input
                        id="author"
                        value={data.author}
                        onChange={(e) => setData('author', e.target.value)}
                        required
                    />
                    {errors.author && <p className="text-sm text-destructive">{errors.author}</p>}
                </div>
                <div className="space-y-2">
                    <Label htmlFor="publisher">Penerbit</Label>
                    <Input
                        id="publisher"
                        value={data.publisher}
                        onChange={(e) => setData('publisher', e.target.value)}
                        required
                    />
                    {errors.publisher && <p className="text-sm text-destructive">{errors.publisher}</p>}
                </div>
            </div>
            
            <div className="space-y-2">
                <Label htmlFor="isbn">ISBN</Label>
                <Input
                    id="isbn"
                    value={data.isbn}
                    onChange={(e) => setData('isbn', e.target.value)}
                    required
                />
                {errors.isbn && <p className="text-sm text-destructive">{errors.isbn}</p>}
            </div>
            
            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label htmlFor="year">Tahun</Label>
                    <Input
                        id="year"
                        type="number"
                        value={data.year}
                        onChange={(e) => setData('year', parseInt(e.target.value))}
                        required
                    />
                    {errors.year && <p className="text-sm text-destructive">{errors.year}</p>}
                </div>
                <div className="space-y-2">
                    <Label htmlFor="stock">Stok</Label>
                    <Input
                        id="stock"
                        type="number"
                        value={data.stock}
                        onChange={(e) => setData('stock', parseInt(e.target.value))}
                        required
                        min="0"
                    />
                    {errors.stock && <p className="text-sm text-destructive">{errors.stock}</p>}
                </div>
            </div>

            <div className="space-y-2">
                <Label htmlFor="description">Deskripsi</Label>
                <textarea
                    id="description"
                    value={data.description}
                    onChange={(e) => setData('description', e.target.value)}
                    className="border-input placeholder:text-muted-foreground selection:bg-primary selection:text-primary-foreground flex min-h-20 w-full min-w-0 rounded-md border bg-transparent px-3 py-1.5 text-base shadow-xs transition-[color,box-shadow] outline-none disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive"
                    placeholder="Tulis ringkasan atau sinopsis buku..."
                />
                {errors.description && <p className="text-sm text-destructive">{errors.description}</p>}
            </div>
            
            <div className="flex justify-end space-x-2 pt-4">
                <Button type="submit" disabled={processing}>
                    {book ? 'Simpan Perubahan' : 'Tambah Buku'}
                </Button>
            </div>
        </form>
    );
}
