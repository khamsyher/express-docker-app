const pool = require("../config/db");

// GET /api/products
const getAll = async (req, res) => {
  try {
    const { page = 1, limit = 10, search = "" } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);

    const query = search
      ? `SELECT * FROM products WHERE name ILIKE $1 ORDER BY created_at DESC LIMIT $2 OFFSET $3`
      : `SELECT * FROM products ORDER BY created_at DESC LIMIT $1 OFFSET $2`;

    const params = search
      ? [`%${search}%`, parseInt(limit), offset]
      : [parseInt(limit), offset];

    const [rows, count] = await Promise.all([
      pool.query(query, params),
      pool.query(
        search
          ? "SELECT COUNT(*) FROM products WHERE name ILIKE $1"
          : "SELECT COUNT(*) FROM products",
        search ? [`%${search}%`] : []
      ),
    ]);

    res.json({
      success: true,
      data: rows.rows,
      pagination: {
        total:       parseInt(count.rows[0].count),
        page:        parseInt(page),
        limit:       parseInt(limit),
        totalPages:  Math.ceil(count.rows[0].count / limit),
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// GET /api/products/:id
const getOne = async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM products WHERE id = $1", [req.params.id]);
    if (!result.rows[0]) return res.status(404).json({ success: false, message: "Product not found" });
    res.json({ success: true, data: result.rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// POST /api/products  [admin only]
const create = async (req, res) => {
  const { name, description, price, stock } = req.body;
  if (!name || price === undefined) {
    return res.status(400).json({ success: false, message: "name and price are required" });
  }

  try {
    const result = await pool.query(
      "INSERT INTO products (name, description, price, stock) VALUES ($1,$2,$3,$4) RETURNING *",
      [name, description || null, price, stock || 0]
    );
    res.status(201).json({ success: true, message: "Product created", data: result.rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// PUT /api/products/:id  [admin only]
const update = async (req, res) => {
  const { name, description, price, stock } = req.body;
  try {
    const result = await pool.query(
      `UPDATE products
       SET name=$1, description=$2, price=$3, stock=$4
       WHERE id=$5 RETURNING *`,
      [name, description, price, stock, req.params.id]
    );
    if (!result.rows[0]) return res.status(404).json({ success: false, message: "Product not found" });
    res.json({ success: true, message: "Product updated", data: result.rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// DELETE /api/products/:id  [admin only]
const remove = async (req, res) => {
  try {
    const result = await pool.query("DELETE FROM products WHERE id=$1 RETURNING *", [req.params.id]);
    if (!result.rows[0]) return res.status(404).json({ success: false, message: "Product not found" });
    res.json({ success: true, message: "Product deleted", data: result.rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: "Server error" });
  }
};

module.exports = { getAll, getOne, create, update, remove };
