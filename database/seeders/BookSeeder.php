<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use App\Models\Book;
use App\Models\Category;

class BookSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $it = Category::where('name', 'Information Technology')->first();
        $fiction = Category::where('name', 'Fiction')->first();
        $science = Category::where('name', 'Science')->first();
        $history = Category::where('name', 'History')->first();
        $novel = Category::where('name', 'Novel')->first();

        // Information Technology
        Book::create([
            'category_id' => $it->id,
            'title' => 'Clean Code: A Handbook of Agile Software Craftsmanship',
            'author' => 'Robert C. Martin',
            'publisher' => 'Prentice Hall',
            'isbn' => '978-0132350884',
            'year' => 2008,
            'stock' => 8,
            'description' => 'A handbook of agile software craftsmanship. Clean Code is divided into three parts. The first describes the principles, patterns, and practices of writing clean code.',
            'cover_image' => null,
        ]);

        Book::create([
            'category_id' => $it->id,
            'title' => 'Design Patterns: Elements of Reusable Object-Oriented Software',
            'author' => 'Erich Gamma, Richard Helm, Ralph Johnson, John Vlissides',
            'publisher' => 'Addison-Wesley',
            'isbn' => '978-0201633610',
            'year' => 1994,
            'stock' => 4,
            'description' => 'Captures the experience of four top-notch designers in object-oriented software design. Presents 23 patterns that allow designers to create more flexible, elegant, and ultimately reusable designs.',
            'cover_image' => null,
        ]);

        Book::create([
            'category_id' => $it->id,
            'title' => 'Refactoring: Improving the Design of Existing Code',
            'author' => 'Martin Fowler',
            'publisher' => 'Addison-Wesley',
            'isbn' => '978-0134757599',
            'year' => 2018,
            'stock' => 5,
            'description' => 'Defines refactoring as the process of changing a software system in such a way that it does not alter the external behavior of the code, yet improves its internal structure.',
            'cover_image' => null,
        ]);

        Book::create([
            'category_id' => $it->id,
            'title' => 'The Pragmatic Programmer: Your Journey to Mastery',
            'author' => 'Andrew Hunt, David Thomas',
            'publisher' => 'Addison-Wesley',
            'isbn' => '978-0135957059',
            'year' => 2019,
            'stock' => 6,
            'description' => 'One of the most significant books in software development. Filled with classic and modern tips, it covers topics from personal responsibility to career development.',
            'cover_image' => null,
        ]);

        // Fiction
        Book::create([
            'category_id' => $fiction->id,
            'title' => 'The Hobbit',
            'author' => 'J.R.R. Tolkien',
            'publisher' => 'George Allen & Unwin',
            'isbn' => '978-0261102217',
            'year' => 1937,
            'stock' => 7,
            'description' => "A fantasy novel and children's book. It follows the quest of home-loving hobbit Bilbo Baggins to win a share of the treasure guarded by Smaug the dragon.",
            'cover_image' => null,
        ]);

        Book::create([
            'category_id' => $fiction->id,
            'title' => '1984',
            'author' => 'George Orwell',
            'publisher' => 'Secker & Warburg',
            'isbn' => '978-0451524935',
            'year' => 1949,
            'stock' => 10,
            'description' => 'A dystopian social science fiction novel. It examines the consequences of totalitarianism, mass surveillance, and repressive regimentation of persons and behaviours.',
            'cover_image' => null,
        ]);

        Book::create([
            'category_id' => $fiction->id,
            'title' => 'To Kill a Mockingbird',
            'author' => 'Harper Lee',
            'publisher' => 'J. B. Lippincott & Co.',
            'isbn' => '978-0061120084',
            'year' => 1960,
            'stock' => 5,
            'description' => "A novel about the growth of a young girl's awareness of the racial injustices in the deep South. Explores themes of warmth, humor, love, and hate.",
            'cover_image' => null,
        ]);

        // Science
        Book::create([
            'category_id' => $science->id,
            'title' => 'A Brief History of Time',
            'author' => 'Stephen Hawking',
            'publisher' => 'Bantam Books',
            'isbn' => '978-0553380163',
            'year' => 1988,
            'stock' => 3,
            'description' => 'A popular-science book on cosmology. It attempts to explain complex theories of the universe, such as the Big Bang and black holes, to non-specialist readers.',
            'cover_image' => null,
        ]);

        Book::create([
            'category_id' => $science->id,
            'title' => 'Cosmos',
            'author' => 'Carl Sagan',
            'publisher' => 'Random House',
            'isbn' => '978-0394502946',
            'year' => 1980,
            'stock' => 6,
            'description' => 'An illustrated book that explores the universe, the history of science, and the human condition. It covers the evolution of galaxies, life, and civilizations.',
            'cover_image' => null,
        ]);

        Book::create([
            'category_id' => $science->id,
            'title' => 'The Selfish Gene',
            'author' => 'Richard Dawkins',
            'publisher' => 'Oxford University Press',
            'isbn' => '978-0198788607',
            'year' => 1976,
            'stock' => 4,
            'description' => "A book on evolution by Richard Dawkins, in which he builds upon the principal theory of George C. Williams. Dawkins uses the term 'selfish gene' as a way of expressing the gene-centred view of evolution.",
            'cover_image' => null,
        ]);

        // History
        Book::create([
            'category_id' => $history->id,
            'title' => 'Sapiens: A Brief History of Humankind',
            'author' => 'Yuval Noah Harari',
            'publisher' => 'Harvill Secker',
            'isbn' => '978-0062316097',
            'year' => 2014,
            'stock' => 8,
            'description' => 'A survey of the history of humankind from the evolutionary perspective. Focuses on three major revolutions: Cognitive, Agricultural, and Scientific.',
            'cover_image' => null,
        ]);

        Book::create([
            'category_id' => $history->id,
            'title' => 'Guns, Germs, and Steel',
            'author' => 'Jared Diamond',
            'publisher' => 'W. W. Norton & Co.',
            'isbn' => '978-0393317558',
            'year' => 1997,
            'stock' => 5,
            'description' => 'A transdisciplinary non-fiction book. Diamond argues that environmental and geographical factors shaped the modern world rather than biological inequalities.',
            'cover_image' => null,
        ]);

        Book::create([
            'category_id' => $history->id,
            'title' => 'The Silk Roads: A New History of the World',
            'author' => 'Peter Frankopan',
            'publisher' => 'Bloomsbury Publishing',
            'isbn' => '978-1408839973',
            'year' => 2015,
            'stock' => 6,
            'description' => 'A major reassessment of world history, focusing on the East, where rise and fall of empires was determined by trade routes connecting East and West.',
            'cover_image' => null,
        ]);

        // Novel
        Book::create([
            'category_id' => $novel->id,
            'title' => 'Pride and Prejudice',
            'author' => 'Jane Austen',
            'publisher' => 'T. Egerton',
            'isbn' => '978-0141439518',
            'year' => 2002,
            'stock' => 7,
            'description' => 'A romantic novel of manners written by Jane Austen. The novel follows the character development of Elizabeth Bennet, who learns the error of making hasty judgments.',
            'cover_image' => null,
        ]);

        Book::create([
            'category_id' => $novel->id,
            'title' => 'The Catcher in the Rye',
            'author' => 'J. D. Salinger',
            'publisher' => 'Little, Brown and Company',
            'isbn' => '978-0316769174',
            'year' => 1951,
            'stock' => 4,
            'description' => 'A novel about Holden Caulfield, a teenager who is expelled from his prep school. It addresses themes of innocence, identity, belonging, loss, and connection.',
            'cover_image' => null,
        ]);

        Book::create([
            'category_id' => $novel->id,
            'title' => 'The Alchemist',
            'author' => 'Paulo Coelho',
            'publisher' => 'HarperTorch',
            'isbn' => '978-0062315007',
            'year' => 1988,
            'stock' => 12,
            'description' => 'An allegorical novel about Santiago, an Andalusian shepherd boy who yearns to travel in search of a worldly treasure, and along the way learns to listen to his heart.',
            'cover_image' => null,
        ]);
    }
}
