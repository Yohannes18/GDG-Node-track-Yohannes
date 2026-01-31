const Joi = require("joi");

const baseBookSchema = {
    title: Joi.string().min(2).max(200).trim().required(),
    author: Joi.string().min(2).max(100).trim().required(),
    isbn: Joi.string().pattern(/^[0-9-]+$/).min(10).max(17).required(),
    price: Joi.number().precision(2).min(0).required(),
    inStock: Joi.boolean().required(),
    quantity: Joi.number().integer().min(0).required(),
};

const createBookSchema = Joi.object(baseBookSchema).required();

const updateBookSchema = Joi.object({
    title: Joi.string().min(2).max(200).trim(),
    author: Joi.string().min(2).max(100).trim(),
    isbn: Joi.string().pattern(/^[0-9-]+$/).min(10).max(17),
    price: Joi.number().precision(2).min(0),
    inStock: Joi.boolean(),
    quantity: Joi.number().integer().min(0),
}).min(1);

module.exports = {
    createBookSchema,
    updateBookSchema,
};
