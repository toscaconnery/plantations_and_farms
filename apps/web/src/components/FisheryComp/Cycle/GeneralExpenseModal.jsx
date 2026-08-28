import { useState, useEffect } from 'react';
import { toast } from 'sonner';

const getDefaultForm = () => ({
  description: '',
  expense_date: new Date().toISOString().split('T')[0],
  volume: '',
  unit: '',
  unit_price: '',
});

export default function GeneralExpenseModal({
  open,
  expense,
  cycleId,
  onClose,
  onSaved,
}) {
  const [form, setForm] = useState(getDefaultForm());
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;

    if (expense) {
      setForm({
        description: expense.description,
        expense_date: new Date(expense.expense_date)
          .toISOString()
          .split('T')[0],
        volume: Number(expense.volume),
        unit: expense.unit,
        unit_price: Number(expense.unit_price),
      });
    } else {
      setForm(getDefaultForm());
    }

    setError('');
  }, [open, expense]);

  async function handleSubmit(e) {
    e.preventDefault();

    if (
      !form.description ||
      !form.volume ||
      !form.unit ||
      !form.unit_price
    ) {
      setError('Semua field harus diisi.');
      return;
    }

    try {
      const isEdit = !!expense;

      const res = await fetch(
        isEdit
          ? '/api/v1/fishery/cycle/expense/edit'
          : '/api/v1/fishery/cycle/expense/add',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            expense_id: expense?.id,
            pool_cycle_id: cycleId,
            category: 'umum',
            description: form.description,
            expense_date: form.expense_date,
            volume: Number(form.volume),
            unit: form.unit,
            unit_price: Number(form.unit_price),
          }),
        }
      );

      const json = await res.json();

      if (!json.success) {
        setError(json.message || 'Gagal menyimpan biaya.');
        toast.error(json.message || 'Gagal menyimpan biaya.');
        return;
      }

      const updatedExpense = {
        id: expense ? expense.id : json.data.expenseId,
        category: 'umum',
        description: form.description,
        expense_date: form.expense_date,
        volume: Number(form.volume),
        unit: form.unit,
        unit_price: Number(form.unit_price),
        amount: Number(form.volume) * Number(form.unit_price),
      };

      onSaved(updatedExpense);
      onClose();

      toast.success(
        isEdit
          ? 'Biaya berhasil diperbarui.'
          : 'Biaya berhasil ditambahkan.'
      );
    } catch (err) {
      console.error(err);
      setError('Terjadi kesalahan. Silakan coba lagi.');
      toast.error('Terjadi kesalahan. Silakan coba lagi.');
    }
  }

  if (!open) return null;

  return (
    <div className="fishery-modal-overlay" onClick={onClose}>
      <div className="fishery-modal" onClick={(e) => e.stopPropagation()}>
        <div className="fishery-modal-header">
          <h2>{expense ? 'Edit Biaya' : 'Tambah Biaya'}</h2>

          <button className="fishery-modal-close" onClick={onClose}>
            &times;
          </button>
        </div>

        <form className="fishery-form" onSubmit={handleSubmit}>
          {error && <p className="fishery-error">{error}</p>}

          <div className="fishery-form-group">
            <label htmlFor="expense-desc">Keterangan</label>

            <input
              id="expense-desc"
              type="text"
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              placeholder="mis. Listrik, Transportasi, Booster"
              required
            />
          </div>

          <div className="fishery-form-group">
            <label htmlFor="expense-date">Tanggal</label>

            <input
              id="expense-date"
              type="date"
              value={form.expense_date}
              onChange={(e) =>
                setForm({ ...form, expense_date: e.target.value })
              }
              required
            />
          </div>

          <div className="fishery-form-row">
            <div className="fishery-form-group">
              <label htmlFor="expense-volume">Volume</label>

              <input
                id="expense-volume"
                type="number"
                min="0"
                step="0.1"
                value={form.volume}
                onChange={(e) =>
                  setForm({ ...form, volume: e.target.value })
                }
                placeholder="mis. 10"
                required
              />
            </div>

            <div className="fishery-form-group">
              <label htmlFor="expense-unit">Satuan</label>

              <input
                id="expense-unit"
                type="text"
                value={form.unit}
                onChange={(e) =>
                  setForm({ ...form, unit: e.target.value })
                }
                placeholder="mis. bulan, bks, -"
                required
              />
            </div>
          </div>

          <div className="fishery-form-group">
            <label htmlFor="expense-price">Harga Satuan</label>

            <input
              id="expense-price"
              type="number"
              min="0"
              step="1"
              value={form.unit_price}
              onChange={(e) =>
                setForm({ ...form, unit_price: e.target.value })
              }
              placeholder="mis. 150000"
              required
            />
          </div>

          <div className="fishery-form-actions">
            <button
              type="button"
              className="fishery-btn-secondary"
              onClick={onClose}
            >
              Batal
            </button>

            <button type="submit" className="fishery-add-btn">
              Simpan
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}