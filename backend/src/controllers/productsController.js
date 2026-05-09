const pool = require("../db");

const getProducts = async (req, res) => {

    try {

        const { category_id } = req.query;

        let query = `
            SELECT 
                products.id,
                products.name,
                products.price,
                products.stock,
                products.category_id,
                categories.name AS category_name
            FROM products
            JOIN categories
                ON products.category_id = categories.id
        `;

        let values = [];

        if (category_id !== undefined) {

            const parsedCategoryId = Number(category_id);

            if (
                !Number.isInteger(parsedCategoryId) ||
                parsedCategoryId <= 0
            ) {

                return res.status(400).json({
                    error: "Invalid category_id"
                });

            }

            query += ` WHERE products.category_id = ?`;

            values.push(parsedCategoryId);

        }

        const [rows] = await pool.query(query, values);

        res.status(200).json(rows);

    } catch (error) {

        res.status(500).json({
            error: error.message
        });

    }

};
const getProductById = async (req, res) => {

    try {

        const { id } = req.params;

        const parsedId = Number(id);

        if (
            !Number.isInteger(parsedId) ||
            parsedId <= 0
        ) {

            return res.status(400).json({
                error: "Invalid product id"
            });

        }

        const query = `
            SELECT
                products.id,
                products.name,
                products.price,
                products.stock,
                products.category_id,
                categories.name AS category_name,
                products.created_at
            FROM products
            JOIN categories
                ON products.category_id = categories.id
            WHERE products.id = ?
        `;

        const [rows] = await pool.query(query, [parsedId]);

        if (rows.length === 0) {

            return res.status(404).json({
                error: "Product not found"
            });

        }

        res.status(200).json(rows[0]);

    } catch (error) {

        res.status(500).json({
            error: error.message
        });

    }

};

module.exports = {
    getProducts,
    getProductById
};