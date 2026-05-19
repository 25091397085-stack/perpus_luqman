<?php

namespace App\Http\Controllers\Library;

use App\Http\Controllers\Controller;
use App\Models\Book;
use App\Models\Category;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\DB;

class BookController extends Controller
{
    public function index()
    {
        try {
            return Inertia::render('books/page', [
                'books' => Book::with('category')->get(),
                'categories' => Category::all(),
            ]);
        } catch (\Exception $e) {
            Log::error('Book Index Error: ' . $e->getMessage());
            return back()->with('error', 'Terjadi kesalahan saat memuat data buku: ' . $e->getMessage());
        }
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'category_id' => 'required|exists:categories,id',
            'title' => 'required',
            'author' => 'required',
            'publisher' => 'required',
            'isbn' => 'required|unique:books,isbn',
            'year' => 'required|integer',
            'stock' => 'required|integer|min:0',
            'description' => 'nullable|string',
            'cover_image' => 'nullable|image|mimes:jpeg,png,jpg,gif,webp|max:2048',
        ]);

        try {
            DB::beginTransaction();
            
            if ($request->hasFile('cover_image')) {
                $path = $request->file('cover_image')->store('covers', 'public');
                $validated['cover_image'] = '/storage/' . $path;
            }

            Book::create($validated);
            DB::commit();

            return back()->with('status', 'Buku berhasil ditambahkan.');
        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Book Store Error: ' . $e->getMessage());
            return back()->with('error', 'Terjadi kesalahan saat menambahkan buku: ' . $e->getMessage());
        }
    }

    public function update(Request $request, Book $book)
    {
        $validated = $request->validate([
            'category_id' => 'required|exists:categories,id',
            'title' => 'required',
            'author' => 'required',
            'publisher' => 'required',
            'isbn' => 'required|unique:books,isbn,' . $book->id,
            'year' => 'required|integer',
            'stock' => 'required|integer|min:0',
            'description' => 'nullable|string',
            'cover_image' => 'nullable', // could be file or string
        ]);

        try {
            DB::beginTransaction();

            if ($request->hasFile('cover_image')) {
                // Delete old cover image if it exists in storage
                if ($book->cover_image) {
                    $oldPath = str_replace('/storage/', '', $book->cover_image);
                    \Illuminate\Support\Facades\Storage::disk('public')->delete($oldPath);
                }
                $path = $request->file('cover_image')->store('covers', 'public');
                $validated['cover_image'] = '/storage/' . $path;
            } elseif ($request->input('remove_cover') === 'true') {
                if ($book->cover_image) {
                    $oldPath = str_replace('/storage/', '', $book->cover_image);
                    \Illuminate\Support\Facades\Storage::disk('public')->delete($oldPath);
                }
                $validated['cover_image'] = null;
            } else {
                // Keep the current cover image if no new file is uploaded and not removed
                unset($validated['cover_image']);
            }

            $book->update($validated);
            DB::commit();

            return back()->with('status', 'Data buku berhasil diperbarui.');
        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Book Update Error: ' . $e->getMessage());
            return back()->with('error', 'Terjadi kesalahan saat memperbarui buku: ' . $e->getMessage());
        }
    }

    public function destroy(Book $book)
    {
        try {
            DB::beginTransaction();
            if ($book->cover_image) {
                $oldPath = str_replace('/storage/', '', $book->cover_image);
                \Illuminate\Support\Facades\Storage::disk('public')->delete($oldPath);
            }
            $book->delete();
            DB::commit();

            return back()->with('status', 'Buku berhasil dihapus.');
        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Book Destroy Error: ' . $e->getMessage());
            return back()->with('error', 'Terjadi kesalahan saat menghapus buku: ' . $e->getMessage());
        }
    }
}
