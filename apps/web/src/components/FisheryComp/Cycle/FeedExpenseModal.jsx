import { useState, useEffect } from 'react';
import { toast } from 'sonner';

const getDefaultForm = () => ({
  feed_id: '',
  expense_date: new Date().toISOString().split('T')[0],
  volume: '',
  unit_price: '',
});

export default function FeedExpenseModal({
  open,
  expense,
  feeds,
  cycleId,
  onClose,
  onSaved,
}) {
  const [form, setForm] = useState(getDefaultForm());
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;

    if (expense) {
      console.log('>> expense vol', expense.volume, Number(expense.volume))
      setForm({
        feed_id: String(expense.feed_id),
        expense_date: new Date(expense.expense_date)
          .toISOString()
          .split('T')[0],
        volume: Number(expense.volume),
        unit_price: Number(expense.unit_price),
      });
    } else {
      setForm(getDefaultForm());
    }

    setError('');
  }, [open, expense]);

  async function handleSubmit(e) {
    e.preventDefault();

    if (!form.feed_id || !form.volume || !form.unit_price) {
      setError('Semua field harus diisi.');
      return;
    }

    const selectedFeed = feeds.find(
      (f) => String(f.id) === String(form.feed_id)
    );

    try {
      const isEdit = !!expense;

      if (expense) {
        console.log('>> expense : ', expense.volume)
      }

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
            category: 'pakan',
            feed_id: Number(form.feed_id),
            description: selectedFeed ? selectedFeed.name : 'Pakan',
            expense_date: form.expense_date,
            volume: Number(form.volume),
            unit: 'Sak',
            unit_price: Number(form.unit_price),
          }),
        }
      );

      const json = await res.json();

      if (!json.success) {
        setError(json.message || 'Gagal menyimpan biaya pakan.');
        toast.error(json.message || 'Gagal menyimpan biaya pakan.');
        return;
      }

      const updatedExpense = {
        id: expense ? expense.id : json.data.expenseId,
        category: 'pakan',
        feed_id: Number(form.feed_id),
        description: selectedFeed ? selectedFeed.name : 'Pakan',
        expense_date: form.expense_date,
        volume: Number(form.volume),
        unit: 'Sak',
        unit_price: Number(form.unit_price),
        amount: Number(form.volume) * Number(form.unit_price),
      };

      onSaved(updatedExpense);
      onClose();

      toast.success(
        isEdit
          ? 'Biaya pakan berhasil diperbarui.'
          : 'Biaya pakan berhasil ditambahkan.'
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
          <h2>{expense ? 'Edit Biaya Pakan' : 'Tambah Biaya Pakan'}</h2>

          <button className="fishery-modal-close" onClick={onClose}>
            &times;
          </button>
        </div>

        <form className="fishery-form" onSubmit={handleSubmit}>
          {error && <p className="fishery-error">{error}</p>}

          <div className="fishery-form-group">
            <label htmlFor="feed-select">Jenis Pakan</label>

            <select
              id="feed-select"
              value={form.feed_id}
              onChange={(e) =>
                setForm({ ...form, feed_id: e.target.value })
              }
              required
            >
              <option value="">-- Pilih Pakan --</option>

              {feeds.map((feed) => (
                <option key={feed.id} value={feed.id}>
                  {feed.name}
                </option>
              ))}
            </select>
          </div>

          <div className="fishery-form-group">
            <label htmlFor="feed-date">Tanggal</label>

            <input
              id="feed-date"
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
              <label htmlFor="feed-volume">Volume</label>

              <input
                id="feed-volume"
                type="number"
                min="0"
                step="1"
                value={form.volume}
                onChange={(e) =>
                  setForm({ ...form, volume: e.target.value })
                }
                placeholder="mis. 10"
                required
              />
            </div>

            <div className="fishery-form-group">
              <label htmlFor="feed-unit">Satuan</label>

              <input
                id="feed-unit"
                type="text"
                value="Sak"
                disabled
                style={{ backgroundColor: '#F0F0F0' }}
              />
            </div>
          </div>

          <div className="fishery-form-group">
            <label htmlFor="feed-price">Harga Satuan</label>

            <input
              id="feed-price"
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