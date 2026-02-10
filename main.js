let books = [];

// Event ketika DOM sudah siap
document.addEventListener('DOMContentLoaded', function() {
  // Load data dari localStorage
  loadDataFromStorage();
  
  // Event listener untuk form tambah buku
  const bookForm = document.getElementById('bookForm');
  bookForm.addEventListener('submit', handleBookFormSubmit);
  
  // Event listener untuk checkbox "Selesai dibaca"
  const bookFormIsComplete = document.getElementById('bookFormIsComplete');
  bookFormIsComplete.addEventListener('change', updateSubmitButtonText);
  
  // Event listener untuk form pencarian
  const searchForm = document.getElementById('searchBook');
  searchForm.addEventListener('submit', handleSearchSubmit);
  
  // Event listener untuk input pencarian (real-time search)
  const searchInput = document.getElementById('searchBookTitle');
  searchInput.addEventListener('input', handleSearchInput);
  
  // Render buku pertama kali
  renderBooks();
});

// Fungsi untuk generate ID unik
function generateId() {
  return +new Date();
}

// Fungsi untuk menambah buku
function addBook(title, author, year, isComplete) {
  const book = {
    id: generateId(),
    title: title,
    author: author,
    year: parseInt(year),
    isComplete: isComplete
  };
  
  books.push(book);
  saveDataToStorage();
  renderBooks();
}

// Fungsi untuk mencari buku berdasarkan ID
function findBook(bookId) {
  return books.find(book => book.id === bookId);
}

// Fungsi untuk mencari index buku berdasarkan ID
function findBookIndex(bookId) {
  return books.findIndex(book => book.id === bookId);
}

// Fungsi untuk toggle status buku (selesai/belum selesai)
function toggleBookComplete(bookId) {
  const book = findBook(bookId);
  if (book) {
    book.isComplete = !book.isComplete;
    saveDataToStorage();
    renderBooks();
  }
}

// Fungsi untuk menghapus buku
function removeBook(bookId) {
  const bookIndex = findBookIndex(bookId);
  if (bookIndex !== -1) {
    const book = books[bookIndex];
    if (confirm(`Apakah Anda yakin ingin menghapus buku "${book.title}"?`)) {
      books.splice(bookIndex, 1);
      saveDataToStorage();
      renderBooks();
    }
  }
}

// Fungsi untuk edit buku
function editBook(bookId) {
  const book = findBook(bookId);
  if (book) {
    // Isi form dengan data buku yang akan diedit
    document.getElementById('bookFormTitle').value = book.title;
    document.getElementById('bookFormAuthor').value = book.author;
    document.getElementById('bookFormYear').value = book.year;
    document.getElementById('bookFormIsComplete').checked = book.isComplete;
    
    // Update teks tombol submit
    updateSubmitButtonText();
    
    // Hapus buku lama
    const bookIndex = findBookIndex(bookId);
    books.splice(bookIndex, 1);
    saveDataToStorage();
    renderBooks();
    
    // Scroll ke form
    document.getElementById('bookForm').scrollIntoView({ behavior: 'smooth' });
  }
}

// Fungsi untuk menyimpan data ke localStorage
function saveDataToStorage() {
  localStorage.setItem('bookshelfApp', JSON.stringify(books));
}

// Fungsi untuk load data dari localStorage
function loadDataFromStorage() {
  const data = localStorage.getItem('bookshelfApp');
  if (data) {
    books = JSON.parse(data);
  }
}

// Fungsi untuk membuat elemen buku
function createBookElement(book) {
  const bookItem = document.createElement('div');
  bookItem.setAttribute('data-bookid', book.id);
  bookItem.setAttribute('data-testid', 'bookItem');
  
  const title = document.createElement('h3');
  title.setAttribute('data-testid', 'bookItemTitle');
  title.innerText = book.title;
  
  const author = document.createElement('p');
  author.setAttribute('data-testid', 'bookItemAuthor');
  author.innerText = `Penulis: ${book.author}`;
  
  const year = document.createElement('p');
  year.setAttribute('data-testid', 'bookItemYear');
  year.innerText = `Tahun: ${book.year}`;
  
  const buttonContainer = document.createElement('div');
  
  // Tombol toggle complete
  const toggleButton = document.createElement('button');
  toggleButton.setAttribute('data-testid', 'bookItemIsCompleteButton');
  toggleButton.innerText = book.isComplete ? 'Belum selesai dibaca' : 'Selesai dibaca';
  toggleButton.addEventListener('click', function() {
    toggleBookComplete(book.id);
  });
  
  // Tombol hapus
  const deleteButton = document.createElement('button');
  deleteButton.setAttribute('data-testid', 'bookItemDeleteButton');
  deleteButton.innerText = 'Hapus Buku';
  deleteButton.addEventListener('click', function() {
    removeBook(book.id);
  });
  
  // Tombol edit
  const editButton = document.createElement('button');
  editButton.setAttribute('data-testid', 'bookItemEditButton');
  editButton.innerText = 'Edit Buku';
  editButton.addEventListener('click', function() {
    editBook(book.id);
  });
  
  buttonContainer.append(toggleButton, deleteButton, editButton);
  bookItem.append(title, author, year, buttonContainer);
  
  return bookItem;
}

// Fungsi untuk render semua buku
function renderBooks(filteredBooks = null, searchQuery = '') {
  const incompleteBookList = document.getElementById('incompleteBookList');
  const completeBookList = document.getElementById('completeBookList');
  
  // Kosongkan daftar
  incompleteBookList.innerHTML = '';
  completeBookList.innerHTML = '';
  
  // Hapus indikator pencarian yang lama jika ada
  const oldSearchIndicator = document.getElementById('searchIndicator');
  if (oldSearchIndicator) {
    oldSearchIndicator.remove();
  }
  
  // Tentukan buku mana yang akan dirender
  const booksToRender = filteredBooks !== null ? filteredBooks : books;
  
  // Tampilkan indikator pencarian jika sedang melakukan pencarian
  if (searchQuery !== '') {
    const searchIndicator = document.createElement('div');
    searchIndicator.id = 'searchIndicator';
    searchIndicator.style.cssText = 'background-color: #e3f2fd; padding: 15px; margin: 20px 0; border-radius: 5px; border-left: 4px solid #2196f3;';
    
    if (booksToRender.length === 0) {
      searchIndicator.innerHTML = `
        <p style="margin: 0; color: #1976d2;">
          <strong>Hasil Pencarian:</strong> Tidak ada buku dengan judul "<em>${searchQuery}</em>"
        </p>
      `;
    } else {
      searchIndicator.innerHTML = `
        <p style="margin: 0; color: #1976d2;">
          <strong>Hasil Pencarian:</strong> Ditemukan ${booksToRender.length} buku dengan judul "<em>${searchQuery}</em>"
        </p>
      `;
    }
    
    // Tambahkan indikator sebelum section "Belum selesai dibaca"
    const incompleteSection = incompleteBookList.parentElement;
    incompleteSection.parentElement.insertBefore(searchIndicator, incompleteSection);
  }
  
  // Render buku
  for (const book of booksToRender) {
    const bookElement = createBookElement(book);
    
    if (book.isComplete) {
      completeBookList.appendChild(bookElement);
    } else {
      incompleteBookList.appendChild(bookElement);
    }
  }
  
  // Tampilkan pesan jika tidak ada buku di rak
  if (booksToRender.length === 0 && searchQuery === '') {
    const emptyMessageIncomplete = document.createElement('p');
    emptyMessageIncomplete.innerText = 'Belum ada buku di rak ini';
    emptyMessageIncomplete.style.color = '#999';
    incompleteBookList.appendChild(emptyMessageIncomplete);
    
    const emptyMessageComplete = document.createElement('p');
    emptyMessageComplete.innerText = 'Belum ada buku di rak ini';
    emptyMessageComplete.style.color = '#999';
    completeBookList.appendChild(emptyMessageComplete);
  }
}

// Handler untuk submit form buku
function handleBookFormSubmit(event) {
  event.preventDefault();
  
  const title = document.getElementById('bookFormTitle').value;
  const author = document.getElementById('bookFormAuthor').value;
  const year = document.getElementById('bookFormYear').value;
  const isComplete = document.getElementById('bookFormIsComplete').checked;
  
  addBook(title, author, year, isComplete);
  
  // Reset form
  event.target.reset();
  updateSubmitButtonText();
}

// Fungsi untuk update teks tombol submit
function updateSubmitButtonText() {
  const isComplete = document.getElementById('bookFormIsComplete').checked;
  const submitButton = document.getElementById('bookFormSubmit');
  const span = submitButton.querySelector('span');
  
  if (isComplete) {
    span.innerText = 'Selesai dibaca';
  } else {
    span.innerText = 'Belum selesai dibaca';
  }
}

// Handler untuk submit form pencarian
function handleSearchSubmit(event) {
  event.preventDefault();
  const searchTitle = document.getElementById('searchBookTitle').value.toLowerCase();
  
  if (searchTitle === '') {
    renderBooks();
  } else {
    const filteredBooks = books.filter(book => 
      book.title.toLowerCase().includes(searchTitle)
    );
    renderBooks(filteredBooks, searchTitle);
  }
}

// Handler untuk input pencarian real-time
function handleSearchInput(event) {
  const searchTitle = event.target.value.toLowerCase();
  
  if (searchTitle === '') {
    renderBooks();
  } else {
    const filteredBooks = books.filter(book => 
      book.title.toLowerCase().includes(searchTitle)
    );
    renderBooks(filteredBooks, searchTitle);
  }
}