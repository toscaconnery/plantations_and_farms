import { useState, useEffect } from 'react';
import { convertTimbangToKg } from '../../../../../api/src/utils/converter';
import HarvestModal from './HarvestModal';

const CATEGORY_LABELS = {
  besar: 'Panen Besar',
  salai: 'Panen Salai',
  langsir: 'Panen Langsir',
};

export default function FisheryCycleHarvestTab({
  cycleId,
  harvest,
  onDataLoaded,
}) {
  const [loading, setLoading] = useState(harvest === null);

  const [modal, setModal] = useState({
    category: null, // "besar" | "salai" | "langsir"
    harvest: null,
  });

  useEffect(() => {
    if (harvest !== null) return;

    const loadHarvests = async () => {
      try {
        const res = await fetch(`/api/v1/fishery/cycle/harvest/${cycleId}`);
        const json = await res.json();
        onDataLoaded(json.data || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    loadHarvests();
  }, [harvest, cycleId, onDataLoaded]);

  const list = harvest || [];

  const besarHarvests = list.filter((h) => h.category === 'besar');
  const salaiHarvests = list.filter((h) => h.category === 'salai');
  const langsirHarvests = list.filter((h) => h.category === 'langsir');

  function openModal({category, existing}) {
    setModal({ category: category, harvest: existing });
  }

  function closeModal() {
    setModal({ category: null, harvest: null })
  }

  function upsertHarvest(updatedHarvest) {
    const current = harvest || [];
    const exists = current.some((h) => h.id === updatedHarvest.id);

    if (exists) {
      onDataLoaded(
        current.map((h) => (h.id === updatedHarvest.id ? updatedHarvest : h))
      );
    } else {
      onDataLoaded([...current, updatedHarvest]);
    }
  }

  function formatHarvestDay(dateStr) {
    if (!dateStr) return '-';
    return new Intl.DateTimeFormat('id-ID', {
      weekday: 'long',
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    }).format(new Date(dateStr));
  }

  function totalHarvestKg(h) {
    return convertTimbangToKg(Number(h.scale_count)) + Number(h.extra_kg);
  }

  function sortByDate(items) {
    return [...items].sort(
      (a, b) => new Date(a.harvest_date) - new Date(b.harvest_date)
    );
  }

  function renderCategorySection(category, items) {
    const title = CATEGORY_LABELS[category];

    return (
      <div className="fishery-detail-section">
        <div className="fishery-section-header">
          <h2 className="fishery-detail-section-title">{title}</h2>
          <button className="fishery-add-btn" onClick={() => openModal({category: category, existing: null})}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            Pembeli
          </button>
        </div>
        <div className="fishery-info-card">
          {items.length === 0 ? (
            <div className="fishery-detail-row">
              <span className="fishery-detail-label">Belum ada panen tercatat.</span>
            </div>
          ) : (
            <div className="fishery-table-wrap">
              <table className="fishery-table">
                <thead>
                  <tr>
                    <th>Hari/Tgl</th>
                    <th>Pembeli</th>
                    <th className="text-right">Jumlah timbang</th>
                    <th className="text-right">Jumlah KG</th>
                    <th className="text-right">Total KG</th>
                  </tr>
                </thead>
                <tbody>
                  {sortByDate(items).map((h) => (
                    <tr key={h.id} onClick={() => openModal({category: category, existing: h})} style={{ cursor: 'pointer' }}>
                      <td>{formatHarvestDay(h.harvest_date)}</td>
                      <td>{h.name}</td>
                      <td className="text-right">{h.scale_count} Timbang</td>
                      <td className="text-right">{h.extra_kg} KG</td>
                      <td className="text-right fishery-table-total">{totalHarvestKg(h)} KG</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr>
                    <td colSpan="2" className="text-right fishery-table-grand-label">Total</td>
                    <td className="text-right fishery-table-grand-total">
                      {items.reduce((sum, h) => sum + Number(h.scale_count), 0)} Timbang
                    </td>
                    <td className="text-right fishery-table-grand-total">
                      {items.reduce((sum, h) => sum + Number(h.extra_kg), 0)} KG
                    </td>
                    <td className="text-right fishery-table-grand-total">
                      {items.reduce((sum, h) => sum + totalHarvestKg(h), 0)} KG
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <>
      {loading ? (
        <div className="fishery-detail-section">
          <div className="fishery-info-card">
            <p className="fishery-empty">Loading...</p>
          </div>
        </div>
      ) : (
        <>
          {renderCategorySection('besar', besarHarvests)}

          {renderCategorySection('salai', salaiHarvests)}

          {renderCategorySection('langsir', langsirHarvests)}
        </>
      )}

      <HarvestModal
        open={modal.category !== null}
        harvest={modal.harvest}
        cycleId={cycleId}
        onClose={closeModal}
        onSaved={upsertHarvest}
        category={modal.category}
      />
      
    </>
  );
}
