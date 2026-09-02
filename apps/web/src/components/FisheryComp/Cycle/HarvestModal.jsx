import { useState, useEffect } from 'react';
import { toast } from 'sonner';

const getDefaultForm = () => ({
  harvest_date: new Date().toISOString().split('T')[0],
  name: '',
  scale_count: 0,
  extra_kg: 0,
});

export default function HarvestModal({
  open,
  harvest,
  cycleId,
  onClose,
  onSaved,
  category,
}) {
  const [form, setForm] = useState(getDefaultForm());
  const [error, setError] = useState('');
  const isEdit = !!harvest;
  const editId = harvest ? harvest.id : null;

  useEffect(() => {
    if (!open) return;

    if (harvest) {
      setForm({
        harvest_date: new Date(harvest.harvest_date)
          .toISOString()
          .split('T')[0],
        name: harvest.name,
        scale_count: Number(harvest.scale_count),
        extra_kg: Number(harvest.extra_kg),
      });
    } else {
      setForm(getDefaultForm());
    }

    setError('');
  }, [open, harvest]);

  async function handleSubmit(e) {
    e.preventDefault();

    console.log(' A ', form.name)
    console.log(' D ', form.scale_count)
    console.log(' C ', form.extra_kg)
    console.log(' D ', form.harvest_date)


    if (
      !form.name.trim() ||
      Number.isNaN(form.scale_count) ||
      Number.isNaN(form.extra_kg)) 
    {
      setError('Semua field harus diisi.');
      return;
    }

    try {
      if (harvest) {
        console.log('>> harvest : ', harvest.volume)
      }

      const res = await fetch(
        isEdit
          ? '/api/v1/fishery/cycle/harvest/edit'
          : '/api/v1/fishery/cycle/harvest/add',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            harvest_id: harvest ? harvest.id : null,
            category: category,
            pool_cycle_id: cycleId,
            harvest_date: form.harvest_date,
            name: form.name,
            scale_count: form.scale_count,
            extra_kg: form.extra_kg
          }),
        }
      );

      const json = await res.json();

      if (!json.success) {
        setError(json.message || 'Gagal menyimpan data panen.');
        toast.error(json.message || 'Gagal menyimpan data panen.');
        return;
      }

      const updatedHarvest = {
        id: harvest ? harvest.id : json.data.harvestId,
        category: category,
        harvest_date: form.harvest_date,
        name: form.name,
        scale_count: Number(form.scale_count),
        extra_kg: Number(form.extra_kg),
      }

      onSaved(updatedHarvest);
      onClose();

      toast.success(
        isEdit
          ? 'Data panen berhasil diperbarui.'
          : 'Data panen berhasil ditambahkan.'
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
      <div className="fishery-modal" onClick={e => e.stopPropagation()}>
        <div className="fishery-modal-header">
          <h2>{editId ? 'Edit Pembeli' : 'Tambah Pembeli'}</h2>
          <button className="fishery-modal-close" onClick={onClose}>&times;</button>
        </div>
        <form className="fishery-form" onSubmit={handleSubmit}>
          {error && <p className="fishery-error">{error}</p>}

          <div className="fishery-form-group">
            <label htmlFor="harvest-date">Hari/Tgl</label>
            <input
              id="harvest-date"
              type="date"
              value={form.harvest_date}
              onChange={e => setForm({ ...form, harvest_date: e.target.value })}
              required
            />
          </div>

          <div className="fishery-form-group">
            <label htmlFor="harvest-name">Pembeli</label>
            <input
              id="harvest-name"
              type="text"
              value={form.name}
              onChange={e => setForm({ ...form, name: e.target.value })}
              placeholder="mis. Daniel"
              required
            />
          </div>

          <div className="fishery-form-row">
            <div className="fishery-form-group">
              <label htmlFor="harvest-units">Jumlah timbang</label>
              <input
                id="harvest-units"
                type="number"
                min="0"
                value={form.scale_count}
                onChange={e => setForm({ ...form, scale_count: e.target.value })}
                placeholder="mis. 6"
                required
              />
            </div>
            <div className="fishery-form-group">
              <label htmlFor="harvest-kg">Jumlah KG</label>
              <input
                id="harvest-kg"
                type="number"
                min="0"
                value={form.extra_kg}
                onChange={e => setForm({ ...form, extra_kg: e.target.value })}
                placeholder="mis. 15"
                required
              />
            </div>
          </div>

          <div className="fishery-form-actions">
            <button type="button" className="fishery-btn-secondary" onClick={onClose}>
              Batal
            </button>
            <button type="submit" className="fishery-add-btn">
              {editId ? 'Perbarui' : 'Simpan'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}