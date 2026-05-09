const pool = require("../db");

const createOrder = async (req, res) => {

    const connection = await pool.getConnection();

    try {

        const {
            product_id,
            quantity,
            customer_email
        } = req.body;

        // VALIDARI

        if (
            !Number.isInteger(product_id) ||
            product_id <= 0
        ) {

            return res.status(400).json({
                error: "Invalid product_id"
            });

        }

        if (
            !Number.isInteger(quantity) ||
            quantity <= 0
        ) {

            return res.status(400).json({
                error: "Invalid quantity"
            });

        }

        if (
            typeof customer_email !== "string" ||
            customer_email.length > 150 ||
            !customer_email.includes("@")
        ) {

            return res.status(400).json({
                error: "Invalid customer_email"
            });

        }

        // START TRANZACTIE

        await connection.beginTransaction();

        // PRODUS

        const [products] = await connection.query(
            `
            SELECT *
            FROM products
            WHERE id = ?
            `,
            [product_id]
        );

        if (products.length === 0) {

            await connection.rollback();

            return res.status(404).json({
                error: "Product not found"
            });

        }

        const product = products[0];

        // STOCK

        if (quantity > product.stock) {

            await connection.rollback();

            return res.status(400).json({
                error: "Insufficient stock"
            });

        }

        // TOTAL

        const total = product.price * quantity;

        // INSERT ORDER

        const [orderResult] = await connection.query(
            `
            INSERT INTO orders (
                product_id,
                quantity,
                customer_email,
                total
            )
            VALUES (?, ?, ?, ?)
            `,
            [
                product_id,
                quantity,
                customer_email,
                total
            ]
        );

        // UPDATE STOCK

        await connection.query(
            `
            UPDATE products
            SET stock = stock - ?
            WHERE id = ?
            `,
            [
                quantity,
                product_id
            ]
        );

        // COMMIT

        await connection.commit();

        // RESPONSE

        res.status(201).json({
            order_id: orderResult.insertId,
            product_id,
            quantity,
            total,
            created_at: new Date()
        });

    } catch (error) {

        await connection.rollback();

        res.status(500).json({
            error: error.message
        });

    } finally {

        connection.release();

    }

};

module.exports = {
    createOrder
};