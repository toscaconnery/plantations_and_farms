import pool from '../config/db.js';

export const listFisheryPoolCycleHarvestsById = async (poolCycleId) => {
    const [rows] = await pool.query(
        `
            SELECT h.*
            FROM fishery_harvests h
            WHERE h.pool_cycle_id = ?
            AND h.deleted_at IS NULL
            ORDER BY h.harvest_date ASC, h.created_at ASC
        `,
        [poolCycleId]
    );
    return rows;
}

export const createFisheryPoolCycleHarvest = async ({pool_cycle_id, category, harvest_date, name, scale_count, extra_kg}) => {
    const [result] = await pool.query(
        `INSERT INTO fishery_harvests
        (pool_cycle_id, category, harvest_date, name, scale_count, extra_kg)
        VALUES (?, ?, ?, ?, ?, ?)`,
        [pool_cycle_id, category, harvest_date, name, scale_count, extra_kg]
    );

    return result.insertId;
}

export const editFisheryPoolCycleHarvest = async ({ harvest_id, harvest_date, name, scale_count, extra_kg}) => {
    const [result] = await pool.query(
        `UPDATE fishery_harvests
        SET harvest_date = ?, name = ?, scale_count = ?, extra_kg = ?
        WHERE id = ?`,
        [harvest_date, name, scale_count, extra_kg, harvest_id]
    );

    return result.affectedRows;
}

// export const editFisheryPoolCycleExpense = async ({ expense_id, description, expense_date, volume, unit, unit_price, amount }) => {
//     const [result] = await pool.query(
//         `UPDATE fishery_expenses
//          SET description = ?, expense_date = ?, volume = ?, unit = ?, unit_price = ?, amount = ?
//          WHERE id = ?`,
//         [description, expense_date, volume, unit, unit_price, amount, expense_id]
//     );
//     return result.affectedRows;
// }