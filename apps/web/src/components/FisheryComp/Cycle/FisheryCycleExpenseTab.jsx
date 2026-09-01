import { useState, useEffect, Fragment } from 'react';
import { Package, Fish, PaperBag } from 'lucide-react';
import {
  formatDateShort,
  formatStringToNumber,
  formatCurrency,
} from '../../../../../api/src/utils/formatter';

import GeneralExpenseModal from './GeneralExpenseModal';
import FeedExpenseModal from './FeedExpenseModal';
import SeedExpenseModal from './SeedExpenseModal';

export default function FisheryCycleExpenseTab({
  cycleId,
  expenses,
  onDataLoaded,
}) {
  const [loading, setLoading] = useState(expenses === null);
  const [feeds, setFeeds] = useState([]);

  const [modal, setModal] = useState({
    type: null, // "bibit" | "umum" | "pakan"
    expense: null,
  });

  useEffect(() => {
    const loadFeeds = async () => {
      try {
        const res = await fetch('/api/v1/fishery/feed/list');
        const json = await res.json();
        setFeeds(json.data || []);
      } catch (err) {
        console.error(err);
      }
    };

    loadFeeds();
  }, []);

  useEffect(() => {
    if (expenses !== null) {
      setLoading(false);
      return;
    }

    const loadExpenses = async () => {
      try {
        const res = await fetch(`/api/v1/fishery/cycle/expense/${cycleId}`);
        const json = await res.json();
        onDataLoaded(json.data || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    loadExpenses();
  }, [expenses, cycleId, onDataLoaded]);

  function openCreateExpense() {
    setModal({ type: 'umum', expense: null });
  }

  function openCreateFeed() {
    setModal({ type: 'pakan', expense: null });
  }

  function openEdit(expense) {
    // if (expense.category === 'bibit') return;
    setModal({
      type: expense.category,
      expense,
    });
  }

  function closeModal() {
    setModal({ type: null, expense: null });
  }

  function upsertExpense(updatedExpense) {
    console.log('🚀 upsertExpense', updatedExpense)
    const list = expenses || [];

    const exists = list.some((e) => e.id === updatedExpense.id);

    if (exists) {
      onDataLoaded(
        list.map((e) => (e.id === updatedExpense.id ? updatedExpense : e))
      );
    } else {
      onDataLoaded([...list, updatedExpense]);
    }
  }

  const categoryOrder = {
    bibit: 1,
    umum: 2,
    pakan: 3,
  };

  const categoryLabels = {
    bibit: 'Bibit',
    umum: 'Umum',
    pakan: 'Pakan',
  };

  function sortExpenses(list) {
    if (!list) return [];

    return [...list].sort((a, b) => {
      const catDiff =
        (categoryOrder[a.category] || 99) -
        (categoryOrder[b.category] || 99);

      if (catDiff !== 0) return catDiff;

      return new Date(a.expense_date) - new Date(b.expense_date);
    });
  }

  function totalExpenses(list) {
    if (!list?.length) return 0;

    return list.reduce(
      (sum, e) => sum + Number(e.volume) * Number(e.unit_price),
      0
    );
  }

  return (
    <div className="fishery-detail-section">
      <div className="fishery-section-header">
        <h2 className="fishery-detail-section-title">Biaya</h2>

        <div>
          <button className="fishery-add-btn mr-10" onClick={openCreateFeed}>
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
            >
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            Pakan
          </button>

          <button className="fishery-add-btn" onClick={openCreateExpense}>
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
            >
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            Biaya
          </button>
        </div>
      </div>

      <div className="fishery-info-card">
        {loading ? (
          <p className="fishery-empty">Loading...</p>
        ) : !expenses?.length ? (
          <div className="fishery-detail-row">
            <span className="fishery-detail-label">
              Belum ada biaya tercatat.
            </span>
          </div>
        ) : (
          <div className="fishery-table-wrap">
            <table className="fishery-table">
              <thead>
                <tr>
                  <th></th>
                  <th>Keterangan</th>
                  <th>Jumlah</th>
                  <th className="text-right">Harga Satuan</th>
                  <th className="text-right">Jumlah</th>
                </tr>
              </thead>

              <tbody>
                {sortExpenses(expenses).map((ex, index, sorted) => {
                  const prev = index > 0 ? sorted[index - 1] : null;
                  const isNewCategory =
                    !prev || prev.category !== ex.category;

                  return (
                    <Fragment key={ex.id}>
                      {isNewCategory && (
                        <tr className="fishery-table-category-divider">
                          <td
                            colSpan="5"
                            className="fishery-table-category-label"
                          >
                            {categoryLabels[ex.category]}
                          </td>
                        </tr>
                      )}

                      <tr onClick={() => openEdit(ex)}>
                        <td>
                          {ex.category === 'bibit' ? (
                            <Fish size={15} />
                          ) : ex.category === 'pakan' ? (
                            <PaperBag size={15} />
                          ) : (
                            <Package size={15} />
                          )}
                        </td>

                        <td className="fishery-table-desc">
                          <div>{ex.description}</div>
                          <div className="fishery-table-date">
                            {formatDateShort(ex.expense_date)}
                          </div>
                        </td>

                        <td className="fishery-table-date">
                          <div className="expense-volume">
                            {formatStringToNumber(ex.volume)}
                          </div>
                          <div className="expense-unit">{ex.unit}</div>
                        </td>

                        <td className="text-right">
                          {formatCurrency(ex.unit_price)}
                        </td>

                        <td className="text-right fishery-table-total">
                          {formatCurrency(ex.volume * ex.unit_price)}
                        </td>
                      </tr>
                    </Fragment>
                  );
                })}
              </tbody>

              <tfoot>
                <tr>
                  <td
                    colSpan="4"
                    className="text-right fishery-table-grand-label"
                  >
                    Total
                  </td>
                  <td className="text-right fishery-table-grand-total">
                    {formatCurrency(totalExpenses(expenses))}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </div>

      <SeedExpenseModal
        open={modal.type === 'bibit'}
        expense={modal.expense}
        cycleId={cycleId}
        onClose={closeModal}
        onSaved={upsertExpense}
      />

      <GeneralExpenseModal
        open={modal.type === 'umum'}
        expense={modal.expense}
        cycleId={cycleId}
        onClose={closeModal}
        onSaved={upsertExpense}
      />

      <FeedExpenseModal
        open={modal.type === 'pakan'}
        expense={modal.expense}
        feeds={feeds}
        cycleId={cycleId}
        onClose={closeModal}
        onSaved={upsertExpense}
      />
    </div>
  );
}