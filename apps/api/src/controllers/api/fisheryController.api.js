import ExcelJS from 'exceljs';
import * as FisheryPoolModel from '../../models/fisheryPool.model.js';
import * as FisheryFeedModel from '../../models/fisheryFeed.model.js';
import * as FisheryPoolCycleModel from '../../models/fisheryPoolCycle.model.js';
import * as FisheryPoolCycleExpenseModel from '../../models/fisheryPoolCycleExpense.model.js';
import * as FisheryPoolCycleHarvestModel from '../../models/fisheryPoolCycleHarvest.model.js';
import { formatDateIDN, formatDateWithDayIDN } from '../../utils/formatter.js';

export const getFisheryPoolList = async (req, res, next) => {
    try {
        const { withNoCycle } = req.query || false;
        
        let pools = []

        if (withNoCycle) {
            pools = await FisheryPoolModel.listFisheryPoolsWithNoCycle()
        } else {
            pools = await FisheryPoolModel.listFisheryPools()
        }

        res.json({ success: true, data: pools })
    } catch (error) {
        next(error)
    }
}

export const getFisheryPoolDetail = async (req, res, next) => {
    try {
        const id = req.params.id;
        const pool = await FisheryPoolModel.findFisheryPoolById(id);

        res.json({ success: true, data: pool, id })
    } catch (error) {
        next(error)
    }
}

export const addFisheryPool = async (req, res, next) => {
    try {
        const { 
            name,
        } = req.body

        const userId = res?.locals?.user?.id

        if (!name) {
            return res.status(400).json({ success: false, message: 'Nama kolam tidak boleh kosong.' });
        }

        if (!userId) {
            return res.status(400).json({ success: false, message: 'Anda harus login.' });
        }

        const poolId = await FisheryPoolModel.createFisheryPool({name, userId})

        console.log('--- add pool params :', name, userId)

        res.json({ success: true, data: {
            name,
            userId
        }})

    } catch (error) {
        next(error)
    }
}

export const editFisheryPool = async (req, res, next) => {
    try {
        const { 
            name,
        } = req.body

        const poolId = req.params.id;

        const userId = res?.locals?.user?.id

        if (!poolId) {
            return res.status(400).json({ success: false, message: 'Anda belum memilih kolam.' });
        }

        if (!name) {
            return res.status(400).json({ success: false, message: 'Nama kolam tidak boleh kosong.' });
        }

        if (!userId) {
            return res.status(400).json({ success: false, message: 'Anda harus login.' });
        }

        // check existing pool
        const poolData = await FisheryPoolModel.findFisheryPoolById(poolId);
        let editPoolData;

        if (poolData) {
            if (poolData.user_id !== userId) {
                return res.status(400).json({ success: false, message: 'Anda tidak bisa mengedit kolam ini.' });
            }

            editPoolData = await FisheryPoolModel.editFisheryPool({id: poolId, name})
        }

        res.json({ success: true, data: {
            name,
            userId,
            editPoolData
        }})

    } catch (error) {
        next(error)
    }
}

export const getFisheryFeedList = async (req, res, next) => {
    try {
        const feeds = await FisheryFeedModel.listFisheryFeeds();

        res.json({ success: true, data: feeds })
    } catch (error) {
        next(error)
    }
}

export const addFisheryFeed = async (req, res, next) => {
    try {
        const { 
            name,
            type,
            weight
        } = req.body

        const userId = res?.locals?.user?.id

        if (!userId) {
            return res.status(400).json({ success: false, message: 'Anda harus login.' });
        }

        if (!name) {
            return res.status(400).json({ success: false, message: 'Nama pakan tidak boleh kosong.' });
        }

        if (!type) {
            return res.status(400).json({ success: false, message: 'Tipe pakan tidak boleh kosong.' });
        }

        if (!weight) {
            return res.status(400).json({ success: false, message: 'Berat pakan tidak boleh kosong.' });
        }

        const feedId = await FisheryFeedModel.createFisheryFeed({name, type, weight});

        console.log('--- add pool params :', name, userId)

        res.json({ success: true, data: {
            name,
            type,
            weight,
            feedId
        }})

    } catch (error) {
        next(error)
    }
}

export const getFisheryFeedDetail = async (req, res, next) => {
    try {
        const id = req.params.id;
        const feed = await FisheryFeedModel.findFeedById(id);

        res.json({ success: true, data: feed, id })
    } catch (error) {
        next(error)
    }
}

export const getFisheryPoolCycleList = async (req, res, next) => {
    try {
        const poolCycles = await FisheryPoolCycleModel.listFisheryPoolCycles()

        res.json({ success: true, data: poolCycles })
    } catch (error) {
        next(error)
    }
}

export const addFisheryPoolCycle = async (req, res, next) => {
    try {
        const { 
            pool_id,
            seed_date,
            label,
            seed_count,
            seed_price
        } = req.body

        const status = 'ongoing';

        const userId = res?.locals?.user?.id;

        const endDate = null;

        if (!pool_id) {
            return res.status(400).json({ success: false, message: 'Kolam tidak boleh kosong.' });
        }

        if (!userId) {
            return res.status(400).json({ success: false, message: 'Anda harus login.' });
        }

        if (!label) {
            return res.status(400).json({ success: false, message: 'Label siklus tidak boleh kosong.' });
        }

        if (!seed_date) {
            return res.status(400).json({ success: false, message: 'Tanggal masuk bibit tidak boleh kosong.' });
        }

        if (!seed_count) {
            return res.status(400).json({ success: false, message: 'Jumlah bibit tidak boleh kosong.' });
        }

        if (!seed_price) {
            return res.status(400).json({ success: false, message: 'Biaya bibit tidak boleh kosong.' });
        }

        const poolCycleParams = {
            pool_id,
            user_id: userId,
            label,
            seed_date,
            seed_count,
            seed_price,
            status: status,
            end_date: endDate
        }

        const poolCycleId = await FisheryPoolCycleModel.createFisheryPoolCycleWithSeedExpense({
            poolCycleParams,
            seedExpenseParams: {
                category: 'bibit',
                feed_id: null,
                description: 'Bibit',
                expense_date: seed_date,
                volume: seed_count,
                unit: 'Ekor',
                unit_price: Math.floor(seed_price / seed_count),
                amount: seed_price
            }
        })

        res.json({ success: true, data: {
            poolCycleParams,
            poolCycleId
        }})

    } catch (error) {
        next(error)
    }
}

export const getFisheryPoolCycleDetail = async (req, res, next) => {
    try {
        const id = req.params.id;
        const poolCycle = await FisheryPoolCycleModel.findFisheryPoolCycleById(id);

        res.json({ success: true, data: poolCycle, id })
    } catch (error) {
        next(error)
    }
}

export const getFisheryPoolCycleExpenses = async (req, res, next) => {
    try {
        const id = req.params.id;
        const expenses = await FisheryPoolCycleExpenseModel.listFisheryPoolCycleExpensesById(id);

        res.json({ success: true, data: expenses, id })
    } catch (error) {
        next(error)
    }
}

export const addFisheryPoolCycleExpense = async (req, res, next) => {
    try {
        const {
            pool_cycle_id,
            category,
            feed_id,
            description,
            expense_date,
            volume,
            unit,
            unit_price,
        } = req.body;

        if (!pool_cycle_id) {
            return res.status(400).json({ success: false, message: 'Siklus tidak boleh kosong.' });
        }

        if (!description) {
            return res.status(400).json({ success: false, message: 'Keterangan tidak boleh kosong.' });
        }

        if (!volume) {
            return res.status(400).json({ success: false, message: 'Volume tidak boleh kosong.' });
        }

        if (!unit_price) {
            return res.status(400).json({ success: false, message: 'Harga satuan tidak boleh kosong.' });
        }

        const amount = Number(volume) * Number(unit_price);

        const expenseId = await FisheryPoolCycleExpenseModel.createFisheryPoolCycleExpense({
            pool_cycle_id,
            category: category || 'operasional_lain',
            feed_id: feed_id || null,
            description,
            expense_date: expense_date || null,
            volume,
            unit: unit || null,
            unit_price,
            amount,
        });

        res.json({ success: true, data: { expenseId } });
    } catch (error) {
        next(error);
    }
}

export const editFisheryPoolCycleExpense = async (req, res, next) => {
    try {
        const {
            expense_id,
            pool_cycle_id,
            description,
            expense_date,
            volume,
            unit,
            unit_price,
        } = req.body;

        if (!pool_cycle_id) {
            return res.status(400).json({ success: false, message: 'Siklus tidak boleh kosong.' });
        }

        if (!description) {
            return res.status(400).json({ success: false, message: 'Keterangan tidak boleh kosong.' });
        }

        if (!volume) {
            return res.status(400).json({ success: false, message: 'Volume tidak boleh kosong.' });
        }

        if (!unit_price) {
            return res.status(400).json({ success: false, message: 'Harga satuan tidak boleh kosong.' });
        }

        const amount = Number(volume) * Number(unit_price);

        const expenseId = await FisheryPoolCycleExpenseModel.editFisheryPoolCycleExpense({
            expense_id,
            description,
            expense_date: expense_date || null,
            volume,
            unit: unit || null,
            unit_price,
            amount,
        });

        res.json({ success: true, data: { expenseId } });
    } catch (error) {
        next(error);
    }
}

export const getFisheryPoolCycleHarvests = async (req, res, next) => {
    try {
        const id = req.params.id;
        const harvests = await FisheryPoolCycleHarvestModel.listFisheryPoolCycleHarvestsById(id);

        res.json({ success: true, data: harvests, id })
    } catch (error) {
        next(error)
    }
}

export const addFisheryPoolCycleHarvest = async (req, res, next) => {
    try {
        const {
            pool_cycle_id,
            category,
            harvest_date,
            name,
            scale_count,
            extra_kg,
        } = req.body;

        if (!pool_cycle_id) {
            return res.status(400).json({ success: false, message: 'Siklus tidak boleh kosong.' });
        }

        if (!category) {
            return res.status(400).json({ success: false, message: 'Kategori tidak boleh kosong.' });
        }

        if (!harvest_date) {
            return res.status(400).json({ success: false, message: 'Tanggal panen tidak boleh kosong.' });
        }

        if (!name) {
            return res.status(400).json({ success: false, message: 'Nama pembeli tidak boleh kosong.' });
        }

        if (Number.isNaN(scale_count) || scale_count < 0) {
            return res.status(400).json({
                success: false,
                message: 'Jumlah timbang tidak valid.',
            });
        }

        if (Number.isNaN(extra_kg) || extra_kg < 0) {
            return res.status(400).json({
                success: false,
                message: 'Jumlah tambahan (kg) tidak valid.',
            });
        }

        const harvestId = await FisheryPoolCycleHarvestModel.createFisheryPoolCycleHarvest({
            pool_cycle_id,
            category,
            harvest_date,
            name,
            scale_count,
            extra_kg
        })

        res.json({ success: true, data: { harvestId } });
    } catch (error) {
        next(error)
    }
}

export const editFisheryPoolCycleHarvest = async (req, res, next) => {
    try {
        const {
            harvest_id,
            harvest_date,
            name,
            scale_count,
            extra_kg,
        } = req.body;

        if (!harvest_id) {
            return res.status(400).json({ success: false, message: 'ID Panen tidak boleh kosong.' });
        }

        if (!harvest_date) {
            return res.status(400).json({ success: false, message: 'Tanggal panen tidak boleh kosong.' });
        }

        if (!name) {
            return res.status(400).json({ success: false, message: 'Nama pembeli tidak boleh kosong.' });
        }

        if (Number.isNaN(scale_count) || scale_count < 0) {
            return res.status(400).json({
                success: false,
                message: 'Jumlah timbang tidak valid.',
            });
        }

        if (Number.isNaN(extra_kg) || extra_kg < 0) {
            return res.status(400).json({
                success: false,
                message: 'Jumlah tambahan (kg) tidak valid.',
            });
        }

        const harvestId = await FisheryPoolCycleHarvestModel.editFisheryPoolCycleHarvest({
            harvest_id,
            harvest_date,
            name,
            scale_count,
            extra_kg
        })

        res.json({ success: true, data: { harvestId } });
    } catch (error) {
        next(error)
    }
}

export const exportPoolCycleExpenseReportXLSX = async (req, res, next) => {
    try {
        const id = req.params.id;
        const poolCycle = await FisheryPoolCycleModel.findFisheryPoolCycleById(id);
        const expenses = await FisheryPoolCycleExpenseModel.listFisheryPoolCycleExpensesById(id);

        const poolName = poolCycle.label;
        const startDate = poolCycle.seed_date;

        const workbook = new ExcelJS.Workbook();
        const sheet = workbook.addWorksheet('BIAYA');

        const CURRENCY_FMT = '_-* #,##0_-;\\-* #,##0_-;_-* "-"_-;_-@_-';
        const thin = { style: 'thin' };
        const hair = { style: 'hair' };

        // Apply formatting to each data row
        const applyRowStyle = (row) => {
            // No.
            row.getCell(1).alignment = {
                horizontal: 'center',
                vertical: 'middle',
            };

            // Date (B:D merged)
            row.getCell(2).alignment = {
                horizontal: 'center',
                vertical: 'middle',
            };

            // Description (E:M merged) - wrapped text
            row.getCell(5).alignment = {
                horizontal: 'left',
                vertical: 'top',
                wrapText: true,
            };

            // Volume (N:O merged)
            row.getCell(14).alignment = {
                horizontal: 'center',
                vertical: 'middle',
            };

            // Unit (P:Q merged)
            row.getCell(16).alignment = {
                horizontal: 'center',
                vertical: 'middle',
            };

            // Unit Price (R:T merged)
            row.getCell(18).alignment = {
                horizontal: 'right',
                vertical: 'middle',
            };

            // Amount (U:X merged)
            row.getCell(21).alignment = {
                horizontal: 'right',
                vertical: 'middle',
            };

            // Borders
            row.getCell(1).border = {
                top: hair,
                bottom: hair,
                left: thin,
                right: hair,
            };

            row.getCell(2).border = {
                top: hair,
                bottom: hair,
                left: hair,
                right: hair,
            };

            row.getCell(5).border = {
                top: hair,
                bottom: hair,
                left: hair,
                right: hair,
            };

            row.getCell(14).border = {
                top: hair,
                bottom: hair,
                left: hair,
                right: hair,
            };

            row.getCell(16).border = {
                top: hair,
                bottom: hair,
                left: hair,
                right: hair,
            };

            row.getCell(18).border = {
                top: hair,
                bottom: hair,
                left: hair,
                right: hair,
            };

            row.getCell(21).border = {
                top: hair,
                bottom: hair,
                left: hair,
                right: thin,
            };
        };

        const applyTotalRowStyle = (row) => {
            // Borders
            row.getCell(1).border = {
                top: hair,
                bottom: hair,
                left: thin,
                right: hair,
            };

            row.getCell(14).border = {
                top: hair,
                bottom: hair,
                left: hair,
                right: hair,
            };

            row.getCell(16).border = {
                top: hair,
                bottom: hair,
                left: hair,
                right: hair,
            };

            row.getCell(18).border = {
                top: hair,
                bottom: hair,
                left: hair,
                right: hair,
            };
        };

        sheet.getRow(1).height = 9
        sheet.getRow(2).height = 9
        sheet.getRow(3).height = 9
        sheet.getRow(4).height = 9

        // Column widths (only the leading column of each merged group matters)
        sheet.getColumn('A').width = 6;
        sheet.getColumn('B').width = 4;
        sheet.getColumn('C').width = 4;
        sheet.getColumn('D').width = 4;
        sheet.getColumn('E').width = 3;
        sheet.getColumn('F').width = 3;
        sheet.getColumn('G').width = 3;
        sheet.getColumn('H').width = 3;
        sheet.getColumn('I').width = 3;
        sheet.getColumn('J').width = 4;
        sheet.getColumn('K').width = 4;
        sheet.getColumn('L').width = 4;
        sheet.getColumn('M').width = 4;
        sheet.getColumn('N').width = 4;
        sheet.getColumn('O').width = 4;
        sheet.getColumn('P').width = 4;
        sheet.getColumn('Q').width = 4;
        sheet.getColumn('R').width = 4;
        sheet.getColumn('S').width = 4;
        sheet.getColumn('T').width = 4;
        sheet.getColumn('U').width = 4;
        sheet.getColumn('V').width = 4;
        sheet.getColumn('W').width = 4;
        sheet.getColumn('X').width = 4;

        // --- Title ---
        sheet.mergeCells('A5:X5');

        const title = sheet.getCell('A5');
        title.value = 'BIAYA DAN PENGGUNAAN PAKAN KOLAM IKAN';
        title.font = {
            name: 'Arial',
            size: 14,
            bold: true,
        };
        title.alignment = {
            horizontal: 'center',
            vertical: 'center',
        };

        // --- Pool info ---
        sheet.getCell('A9').value = 'NAMA KOLAM';
        sheet.getCell('F9').value = `:  ${poolName}`;

        const startDateFormatted = formatDateIDN(startDate)
        sheet.getCell('A10').value = 'TGL. MASUK BIBIT';
        sheet.getCell('F10').value = `:  ${startDateFormatted}`;

        ['A9', 'F9', 'A10', 'F10'].forEach((addr) => {
            sheet.getCell(addr).font = {
                name: 'Arial',
                size: 11,
            };
        });

        // --- Header row ---
        const headerRow = 12;
        sheet.getRow(headerRow).height = 31.5;

        const headers = [
            ['A', 'A', 'No.'],
            ['B', 'D', 'Hari/Tangggal'],
            ['E', 'M', 'Uraian'],
            ['N', 'O', 'Volume'],
            ['P', 'Q', 'Satuan'],
            ['R', 'T', 'Harga Satuan'],
            ['U', 'X', 'Jumlah'],
        ];

        headers.forEach(([from, to, label]) => {
            if (from !== to) {
                sheet.mergeCells(`${from}${headerRow}:${to}${headerRow}`);
            }

            const cell = sheet.getCell(`${from}${headerRow}`);

            cell.value = label;
            cell.font = {
                name: 'Arial',
                size: 11,
            };
            cell.alignment = {
                horizontal: 'center',
                vertical: 'center',
                wrapText: true,
            };
            cell.border = {
                top: thin,
                bottom: thin,
                left: hair,
                right: hair,
            };
        });

        sheet.getCell(`A${headerRow}`).border = {
            top: thin,
            bottom: thin,
            left: thin,
            right: hair,
        };

        sheet.getCell(`U${headerRow}`).border = {
            top: thin,
            bottom: thin,
            left: hair,
            right: thin,
        };

        // --- Data rows ---
        const startRow = 13;
        let r = startRow;

        expenses.forEach((e, idx) => {
            sheet.mergeCells(`B${r}:D${r}`);
            sheet.mergeCells(`E${r}:M${r}`);
            sheet.mergeCells(`N${r}:O${r}`);
            sheet.mergeCells(`P${r}:Q${r}`);
            sheet.mergeCells(`R${r}:T${r}`);
            sheet.mergeCells(`U${r}:X${r}`);

            sheet.getCell(`A${r}`).value = idx + 1;
            sheet.getCell(`B${r}`).value = e.expense_date;
            sheet.getCell(`E${r}`).value = e.description;
            sheet.getCell(`N${r}`).value = Number(e.volume);
            sheet.getCell(`P${r}`).value = e.unit;
            sheet.getCell(`R${r}`).value = Number(e.unit_price);
            sheet.getCell(`U${r}`).value = {
                formula: `N${r}*R${r}`,
            };

            // Font
            ['A', 'B', 'E', 'N', 'P', 'R', 'U'].forEach((col) => {
                sheet.getCell(`${col}${r}`).font = {
                    name: 'Arial',
                    size: 11,
                };
            });

            // Number formats
            sheet.getCell(`B${r}`).numFmt = 'dd/mm/yyyy';
            sheet.getCell(`R${r}`).numFmt = CURRENCY_FMT;
            sheet.getCell(`U${r}`).numFmt = CURRENCY_FMT;

            // Apply alignment, borders, and wrapping
            applyRowStyle(sheet.getRow(r));

            // Manually adjust height for wrapped text in merged cells
            const text = String(e.description || '');
            const charsPerLine = 40; // adjust if needed
            const lineCount = Math.max(1, Math.ceil(text.length / charsPerLine));
            sheet.getRow(r).height = Math.max(16, lineCount * 16);

            r++;
        });

        // --- Divider ---
        sheet.mergeCells(`B${r}:D${r}`);
        sheet.mergeCells(`E${r}:M${r}`);
        sheet.mergeCells(`N${r}:O${r}`);
        sheet.mergeCells(`P${r}:Q${r}`);
        sheet.mergeCells(`R${r}:T${r}`);
        sheet.mergeCells(`U${r}:X${r}`);
        sheet.getCell(`U${r}`).value = '-';
        applyRowStyle(sheet.getRow(r));
        r++;


        // --- Total row ---
        sheet.mergeCells(`N${r}:O${r}`);
        sheet.mergeCells(`P${r}:Q${r}`);
        sheet.mergeCells(`R${r}:T${r}`);
        sheet.mergeCells(`U${r}:X${r}`);

        const totalRow = r;
        applyTotalRowStyle(sheet.getRow(r));

        sheet.mergeCells(`B${totalRow}:M${totalRow}`);

        const jumlahLabel = sheet.getCell(`B${totalRow}`);
        jumlahLabel.value = 'JUMLAH';
        jumlahLabel.font = {
            name: 'Arial',
            size: 11,
            bold: true,
        };
        jumlahLabel.alignment = {
            horizontal: 'center',
            vertical: 'center',
        };
        jumlahLabel.border = {
            top: hair,
            bottom: hair,
            left: hair,
            right: hair,
        };

        const totalCell = sheet.getCell(`U${totalRow}`);
        totalCell.value = {
            formula: `SUM(U${startRow}:X${totalRow - 1})`,
        };
        totalCell.font = {
            name: 'Arial',
            size: 11,
            bold: true,
        };
        totalCell.alignment = {
            horizontal: 'right',
            vertical: 'middle',
        };
        totalCell.numFmt = CURRENCY_FMT;
        totalCell.border = {
            top: hair,
            bottom: hair,
            left: hair,
            right: thin,
        };

        // --- Place and Date row ---
        r += 2;
        const today = new Date();
        const formatDateToday = formatDateIDN(today);
        sheet.getCell(`P${r}`).value = `Koto Mesjid, ${formatDateToday}`;

        // --- Name row ---
        r += 4;
        const userName = res?.locals?.user?.name
        sheet.getCell(`P${r}`).value = userName || 'ADMIN';

        // --- Print / Page setup ---
        sheet.views = [
            { style: 'pageBreakPreview' }
        ];

        sheet.pageSetup = {
            paperSize: 9,          // 9 = A4. Use 1 for Letter.
            orientation: 'portrait',
            fitToPage: true,
            fitToWidth: 1,         // fit all columns onto 1 page width
            fitToHeight: 0,        // 0 = don't constrain page height, paginate vertically as needed
            margins: {
                left: 0.3, right: 0.3,
                top: 0.4, bottom: 0.4,
                header: 0.2, footer: 0.2,
            },
            printArea: `A1:X50`,   // only print the table area
            horizontalCentered: true,
        };


        const fileName = `Laporan_Biaya ${poolCycle.label}.xlsx`;

        res.setHeader(
            'Content-Type',
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        );

        res.setHeader(
            'Content-Disposition',
            `attachment; filename="${fileName}"`
        );

        await workbook.xlsx.write(res);
        res.end();

    } catch (err) {
        next(err);
    }
};

export const exportPoolCycleHarvestReportXLSX = async (req, res, next) => {
    try {
        const id = req.params.id;
        const poolCycle = await FisheryPoolCycleModel.findFisheryPoolCycleById(id);
        const harvests = await FisheryPoolCycleHarvestModel.getFisheryPoolCycleBigHarvestsById(id);

        const workbook = new ExcelJS.Workbook();
        const sheet = workbook.addWorksheet('PANEN');

        const thin = { style: 'thin' };
        const KG_FMT = '_(* #,##0_);_(* \\(#,##0\\);_(* "-"??_);_(@_)';

        // --- Column widths ---
        sheet.getColumn('A').width = 5;
        sheet.getColumn('B').width = 19.71;
        sheet.getColumn('C').width = 21;
        sheet.getColumn('D').width = 4.57;
        sheet.getColumn('E').width = 13.29;
        sheet.getColumn('F').width = 5.57;
        sheet.getColumn('G').width = 7.57;
        sheet.getColumn('H').width = 10.29;

        // --- Title ---
        sheet.mergeCells('A2:H2');
        sheet.getRow(2).height = 20.4;
        const title = sheet.getCell('A2');
        title.value = `RINCIAN PANEN KOLAM ${poolCycle.label}`;
        title.font = { name: 'Calibri', size: 14, bold: true };
        title.alignment = { horizontal: 'center' };

        // --- Header (rows 4-5) ---
        sheet.mergeCells('A4:A5');
        sheet.mergeCells('B4:B5');
        sheet.mergeCells('C4:C5');
        sheet.mergeCells('D4:G4');
        sheet.mergeCells('H4:H5');
        sheet.mergeCells('D5:E5');
        sheet.mergeCells('F5:G5');

        sheet.getRow(4).height = 23.25;
        sheet.getRow(5).height = 27.75;

        sheet.getCell('A4').value = 'NO.';
        sheet.getCell('B4').value = 'HARI/TGL.';
        sheet.getCell('C4').value = 'PEMBELI';
        sheet.getCell('D4').value = 'JUMLAH';
        sheet.getCell('H4').value = 'TOTAL KG';
        sheet.getCell('D5').value = 'Jumlah Timbang';
        sheet.getCell('F5').value = 'Jumlah Kg';

        sheet.getCell('A4').alignment = { vertical: 'middle', horizontal: 'center' };

        ['A4', 'B4', 'C4', 'D4', 'H4', 'D5', 'F5'].forEach((addr) => {
            const cell = sheet.getCell(addr);
            cell.font = { name: 'Calibri', size: 11 };
            cell.alignment = { horizontal: 'center', vertical: 'middle' };
            cell.border = { top: thin, bottom: thin, left: thin, right: thin };
        });

        // --- Data rows ---
        const startRow = 6;
        let r = startRow;

        harvests.forEach((h, idx) => {
            sheet.getCell(`A${r}`).value = idx + 1;
            sheet.getCell(`B${r}`).value = formatDateWithDayIDN(h.harvest_date);
            sheet.getCell(`C${r}`).value = h.name;
            sheet.getCell(`D${r}`).value = Number(h.scale_count);
            sheet.getCell(`E${r}`).value = 'Timbang';
            sheet.getCell(`F${r}`).value = Number(h.extra_kg);
            sheet.getCell(`G${r}`).value = 'Kg';
            sheet.getCell(`H${r}`).value = { formula: `(D${r}*45)+F${r}` };

            sheet.getRow(r).height = 24.95;

            ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'].forEach((col) => {
                const cell = sheet.getCell(`${col}${r}`);
                cell.font = { name: 'Calibri', size: 12 };
                cell.alignment = {
                    horizontal: ['C', 'E', 'G'].includes(col) ? undefined : 'center', // C/E/G left as general, matching template
                    vertical: 'middle',
                };
            });

            ['A', 'B', 'C', 'H'].forEach((col) => {
                const cell = sheet.getCell(`${col}${r}`);
                cell.border = { top: thin, bottom: thin, left: thin, right: thin };
            });

            sheet.getCell(`D${r}`).border = { top: thin, bottom: thin, left: thin };
            sheet.getCell(`E${r}`).border = { top: thin, bottom: thin, right: thin };

            sheet.getCell(`F${r}`).border = { top: thin, bottom: thin, left: thin };
            sheet.getCell(`G${r}`).border = { top: thin, bottom: thin, right: thin };

            sheet.getCell(`H${r}`).alignment = { horizontal: 'right' }

            r++;
        });

        // --- Total row ---
        const totalRow = r;
        sheet.mergeCells(`B${totalRow}:C${totalRow}`);
        sheet.getRow(totalRow).height = 24.95;

        sheet.getCell(`B${totalRow}`).value = 'JUMLAH KOLAM';
        sheet.getCell(`D${totalRow}`).value = { formula: `SUM(D${startRow}:D${totalRow - 1})` };
        sheet.getCell(`E${totalRow}`).value = 'Timbang';
        sheet.getCell(`F${totalRow}`).value = { formula: `SUM(F${startRow}:F${totalRow - 1})` };
        sheet.getCell(`G${totalRow}`).value = 'Kg';
        sheet.getCell(`H${totalRow}`).value = { formula: `SUM(H${startRow}:H${totalRow - 1})` };
        sheet.getCell(`H${totalRow}`).numFmt = KG_FMT;

        ['A', 'B', 'D', 'F', 'H'].forEach((col) => {
            const cell = sheet.getCell(`${col}${totalRow}`);
            cell.font = { name: 'Calibri', size: 12, bold: true };
            cell.alignment = { horizontal: 'center', vertical: 'middle' };
        });

        ['E', 'G'].forEach((col) => {
            const cell = sheet.getCell(`${col}${totalRow}`);
            cell.font = { name: 'Calibri', size: 12, bold: true };
            cell.alignment = { horizontal: 'left', vertical: 'middle' };
        });

        ['A', 'B', 'H'].forEach((col) => {
            const cell = sheet.getCell(`${col}${totalRow}`);
            cell.border = { top: thin, bottom: thin, left: thin, right: thin };
        });

        sheet.getCell(`D${totalRow}`).border = { top: thin, bottom: thin, left: thin };
        sheet.getCell(`E${totalRow}`).border = { top: thin, bottom: thin, right: thin };

        sheet.getCell(`F${totalRow}`).border = { top: thin, bottom: thin, left: thin };
        sheet.getCell(`G${totalRow}`).border = { top: thin, bottom: thin, right: thin };

        // --- Print / Page setup ---
        sheet.views = [
            { style: 'pageBreakPreview' }
        ];

        sheet.pageSetup = {
            paperSize: 9,          // 9 = A4. Use 1 for Letter.
            orientation: 'portrait',
            fitToPage: true,
            fitToWidth: 1,
            fitToHeight: 0,
            margins: {
                left: 0.3, right: 0.3,
                top: 0.4, bottom: 0.4,
                header: 0.2, footer: 0.2,
            },
            printArea: `A1:H${totalRow+2}`,
            horizontalCentered: true,
        };

        const fileName = `Laporan_Panen ${poolCycle.label}.xlsx`;
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);

        await workbook.xlsx.write(res);
        res.end();
    } catch (err) {
        next(err);
    }
};