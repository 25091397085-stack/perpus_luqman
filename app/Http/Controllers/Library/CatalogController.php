<?php

namespace App\Http\Controllers\Library;

use App\Http\Controllers\Controller;
use App\Models\Book;
use App\Models\Borrowing;
use App\Models\Member;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

class CatalogController extends Controller
{
    public function index(Request $request)
    {
        try {
            // Automatically process overdues and fines before serving the page
            \App\Services\OverdueService::processOverdue();

            $member = Member::where('user_id', $request->user()->id)->first();

            // Load books with category and current member's active borrowings
            $books = Book::with(['category', 'borrowings' => function ($query) use ($member) {
                if ($member) {
                    $query->where('member_id', $member->id)
                          ->whereIn('status', ['pending', 'borrowed', 'overdue']);
                } else {
                    $query->whereRaw('1 = 0');
                }
            }])->get();
            
            return Inertia::render('catalog/page', [
                'books' => $books,
                'member' => $member,
            ]);
        } catch (\Exception $e) {
            Log::error('Catalog Index Error: ' . $e->getMessage());
            return back()->with('error', 'Terjadi kesalahan saat memuat katalog: ' . $e->getMessage());
        }
    }

    public function borrow(Request $request)
    {
        $validated = $request->validate([
            'book_id' => 'required|exists:books,id',
        ]);

        try {
            DB::beginTransaction();

            $user = $request->user();
            $member = Member::where('user_id', $user->id)->first();

            if (!$member) {
                return back()->with('error', 'Anda tidak terdaftar sebagai anggota perpustakaan.');
            }

            $book = Book::findOrFail($validated['book_id']);

            if ($book->stock <= 0) {
                return back()->with('error', 'Stok buku ini sedang kosong.');
            }

            // Check if the member already has a pending or borrowed copy of this book
            $existingBorrowing = Borrowing::where('member_id', $member->id)
                ->where('book_id', $book->id)
                ->whereIn('status', ['pending', 'borrowed', 'overdue'])
                ->first();

            if ($existingBorrowing) {
                return back()->with('error', 'Anda sudah meminjam atau sedang mengajukan peminjaman untuk buku ini.');
            }

            Borrowing::create([
                'book_id' => $book->id,
                'member_id' => $member->id,
                'borrow_date' => Carbon::now()->toDateString(),
                'due_date' => Carbon::now()->addDays(7)->toDateString(),
                'status' => 'pending',
            ]);

            DB::commit();

            return back()->with('status', 'Permohonan peminjaman berhasil diajukan. Silakan tunggu konfirmasi admin.');
        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Catalog Borrow Error: ' . $e->getMessage());
            return back()->with('error', 'Terjadi kesalahan saat mengajukan peminjaman: ' . $e->getMessage());
        }
    }

    public function myBorrowings(Request $request)
    {
        try {
            // Automatically process overdues and fines before serving the page
            \App\Services\OverdueService::processOverdue();

            $member = Member::where('user_id', $request->user()->id)->first();

            if (!$member) {
                return redirect()->route('catalog.index')->with('error', 'Anda tidak terdaftar sebagai anggota.');
            }

            $borrowings = Borrowing::with(['book', 'book.category', 'fine'])
                ->where('member_id', $member->id)
                ->orderBy('created_at', 'desc')
                ->get();

            return Inertia::render('catalog/my-borrowings', [
                'borrowings' => $borrowings,
                'member' => $member,
            ]);
        } catch (\Exception $e) {
            Log::error('My Borrowings Error: ' . $e->getMessage());
            return back()->with('error', 'Terjadi kesalahan saat memuat riwayat peminjaman: ' . $e->getMessage());
        }
    }

    public function myFines(Request $request)
    {
        try {
            // Automatically process overdues and fines before serving the page
            \App\Services\OverdueService::processOverdue();

            $member = Member::where('user_id', $request->user()->id)->first();

            if (!$member) {
                return redirect()->route('catalog.index')->with('error', 'Anda tidak terdaftar sebagai anggota.');
            }

            // Load fines for this member's borrowings
            $fines = \App\Models\Fine::with(['borrowing.book'])
                ->whereHas('borrowing', function ($query) use ($member) {
                    $query->where('member_id', $member->id);
                })
                ->orderBy('created_at', 'desc')
                ->get();

            return Inertia::render('catalog/my-fines', [
                'fines' => $fines,
                'member' => $member,
            ]);
        } catch (\Exception $e) {
            Log::error('My Fines Error: ' . $e->getMessage());
            return back()->with('error', 'Terjadi kesalahan saat memuat riwayat denda: ' . $e->getMessage());
        }
    }
}
