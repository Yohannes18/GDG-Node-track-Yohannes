const express = require("express");
const booksRouter = require("./routes/books.routes");
const notFound = require("./middleware/notFound");
const errorHandler = require("./middleware/errorHandler");

const app = express();

app.use(express.json());

app.get("/", (req, res) => {
    res.json({ message: "Bookstore API is running" });
});

app.use("/api/books", booksRouter);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
