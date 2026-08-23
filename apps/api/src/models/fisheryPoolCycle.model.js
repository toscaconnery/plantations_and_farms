import pool from '../config/db.js';

export const listFisheryPoolCycles = async () => {
    const [rows] = await pool.query(`
        SELECT c.*
        FROM fishery_pool_cycles c
        WHERE c.deleted_at IS NULL;
    `)
    return rows
}

export const createFisheryPoolCycle = async ({ pool_id, user_id, label, seed_date, seed_count, seed_price, status, end_date}) => {
    const [result] = await pool.query(
        'INSERT INTO fishery_pool_cycles (pool_id, user_id, label, seed_date, seed_count, seed_price, status, end_date) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        [pool_id, user_id, label, seed_date, seed_count, seed_price, status, end_date]
    )

    return result.insertId;
}

export const createFisheryPoolCycleWithSeedExpense = async ({ poolCycleParams, seedExpenseParams }) => {
    const conn = await pool.getConnection();
    try {
        await conn.beginTransaction();

        const [cycleResult] = await conn.query(
            `INSERT INTO fishery_pool_cycles (pool_id, user_id, label, seed_date, seed_count, seed_price, status, end_date)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [poolCycleParams.pool_id, poolCycleParams.user_id, poolCycleParams.label, poolCycleParams.seed_date, poolCycleParams.seed_count, poolCycleParams.seed_price, poolCycleParams.status, poolCycleParams.end_date]
        );
        const poolCycleId = cycleResult.insertId;

        await conn.query(
            `INSERT INTO fishery_expenses
            (pool_cycle_id, category, feed_id, description, expense_date, volume, unit, unit_price, amount)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                poolCycleId,
                seedExpenseParams.category,
                seedExpenseParams.feed_id,
                seedExpenseParams.description,
                seedExpenseParams.expense_date,
                seedExpenseParams.volume,
                seedExpenseParams.unit,
                seedExpenseParams.unit_price,
                seedExpenseParams.amount
            ]
        );

        await conn.commit();
        return poolCycleId;
    } catch (error) {
        await conn.rollback();
        throw error;
    } finally {
        conn.release();
    }
};

export const findFisheryPoolCycleById = async (id) => {
    const [rows] = await pool.query(
        'SELECT * FROM fishery_pool_cycles WHERE id = ?',
        [id]
    );
    return rows[0] ?? null;
};