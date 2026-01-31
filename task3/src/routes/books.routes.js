const express = require("express");
const booksController = require("../controllers/books.controller");
const validate = require("../middleware/validate");
const {
    createBookSchema,
    updateBookSchema,
} = require("../validations/books.validation");

const router = express.Router();

router.get("/", booksController.getAll);
router.get("/:id", booksController.getById);
router.post("/", validate(createBookSchema), booksController.create);
router.put("/:id", validate(updateBookSchema), booksController.update);
router.delete("/:id", booksController.remove);

module.exports = router;
