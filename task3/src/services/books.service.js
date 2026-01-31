let books = [];
let nextId = 1;

const getAll = () => books;

const getById = (id) => books.find((book) => book.id === id);

const create = (payload) => {
    const newBook = {
        id: nextId,
        title: payload.title,
        author: payload.author,
        isbn: payload.isbn,
        price: payload.price,
        inStock: payload.inStock,
        quantity: payload.quantity,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
    };

    books = [...books, newBook];
    nextId += 1;
    return newBook;
};

const update = (id, payload) => {
    const existing = getById(id);
    if (!existing) {
        return null;
    }

    const updatedBook = {
        ...existing,
        ...payload,
        updatedAt: new Date().toISOString(),
    };

    books = books.map((book) => (book.id === id ? updatedBook : book));
    return updatedBook;
};

const remove = (id) => {
    const existing = getById(id);
    if (!existing) {
        return null;
    }

    books = books.filter((book) => book.id !== id);
    return existing;
};

module.exports = {
    getAll,
    getById,
    create,
    update,
    remove,
};
