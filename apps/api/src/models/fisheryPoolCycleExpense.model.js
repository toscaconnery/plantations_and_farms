import pool from '../config/db.js';

export const listFisheryPoolCycleExpensesById = async (poolCycleId) => {
    const [rows] = await pool.query(
        `
            SELECT e.*, f.name AS feed_name
            FROM fishery_expenses e
            LEFT JOIN fishery_feeds f
            ON e.feed_id = f.id
            WHERE e.pool_cycle_id = ? 
            AND e.deleted_at IS NULL`,
        [poolCycleId]
    );
    return rows;
}

export const createFisheryPoolCycleExpense = async ({ pool_cycle_id, category, feed_id, description, expense_date, volume, unit, unit_price, amount }) => {
    const [result] = await pool.query(
        `INSERT INTO fishery_expenses 
        (pool_cycle_id, category, feed_id, description, expense_date, volume, unit, unit_price, amount) 
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [pool_cycle_id, category, feed_id, description, expense_date, volume, unit, unit_price, amount]
    );

    return result.insertId;
}

export const editFisheryPoolCycleExpense = async ({ expense_id, description, expense_date, volume, unit, unit_price, amount }) => {
    const [result] = await pool.query(
        `UPDATE fishery_expenses
         SET description = ?, expense_date = ?, volume = ?, unit = ?, unit_price = ?, amount = ?
         WHERE id = ?`,
        [description, expense_date, volume, unit, unit_price, amount, expense_id]
    );
    return result.affectedRows;
}