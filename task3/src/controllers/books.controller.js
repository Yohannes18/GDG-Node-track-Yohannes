const booksService = require("../services/books.service");

const parseId = (id) => {
    const parsed = Number(id);
    return Number.isNaN(parsed) ? null : parsed;
};

const getAll = (req, res) => {
    const books = booksService.getAll();
    res.json({ data: books });
};

const getById = (req, res, next) => {
    const id = parseId(req.params.id);
    if (id === null) {
        return res.status(400).json({ message: "Invalid book id" });
    }

    const book = booksService.getById(id);
    if (!book) {
        return res.status(404).json({ message: "Book not found" });
    }

    return res.json({ data: book });
};

const create = (req, res, next) => {
    try {
        const book = booksService.create(req.body);
        return res.status(201).json({ data: book });
    } catch (error) {
        return next(error);
    }
};

const update = (req, res, next) => {
    const id = parseId(req.params.id);
    if (id === null) {
        return res.status(400).json({ message: "Invalid book id" });
    }

    try {
        const book = booksService.update(id, req.body);
        if (!book) {
            return res.status(404).json({ message: "Book not found" });
        }
        return res.json({ data: book });
    } catch (error) {
        return next(error);
    }
};

const remove = (req, res, next) => {
    const id = parseId(req.params.id);
    if (id === null) {
        return res.status(400).json({ message: "Invalid book id" });
    }

    const removed = booksService.remove(id);
    if (!removed) {
        return res.status(404).json({ message: "Book not found" });
    }

    return res.status(204).send();
};

module.exports = {
    getAll,
    getById,
    create,
    update,
    remove,
};
