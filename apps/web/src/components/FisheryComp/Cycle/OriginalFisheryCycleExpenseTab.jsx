import { useState, useEffect, Fragment } from 'react';
import { toast } from 'sonner';
import { formatDateShort, formatStringToNumber, formatCurrency } from '../../../../../api/src/utils/formatter';
import { Package, Fish, PaperBag} from 'lucide-react';

export default function FisheryCycleExpenseTab({cycleId, expenses, onDataLoaded}) {

  const [loading, setLoading] = useState(expenses === null);

  const [showExpenseModal, setShowExpenseModal] = useState(false);
  const [showFeedModal, setShowFeedModal] = useState(false);

  const [modal, setModal] = useState({
    type: null, // "umum" | "pakan"
    expense: null,
  });

  const [expenseForm, setExpenseForm] = useState({
    expense_id: null,
    mode: 'create',
    description: '',
    expense_date: new Date().toISOString().split('T')[0],
    volume: '',
    unit: '',
    unit_price: '',
  });

  const [feedForm, setFeedForm] = useState({
    expense_id: null,
    mode: 'create',
    feed_id: '',
    description: '',
    expense_date: new Date().toISOString().split('T')[0],
    volume: '',
    unit: '',
    unit_price: '',
  });

  const [feeds, setFeeds] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    // Load feed list for the feed expense modal
    const loadFeeds = async () => {
      try {
        const res = await fetch('/api/v1/fishery/feed/list');
        const json = await res.json();
        setFeeds(json.data || []);
      } catch (error) {
        console.error(error);
      }
    };

    loadFeeds();
  }, []);

  useEffect(() => {
    // If we already have the data (even empty), no need to fetch again
    if (expenses !== null) {
      setLoading(false);
      return;
    }

    const loadData = async () => {
      try {
        // Fetch expenses data
        const expensesRes = await fetch(`/api/v1/fishery/cycle/expense/${cycleId}`);
        const expensesJson = await expensesRes.json();
        const fetchedExpenses = expensesJson.data;

        // Pass up to the parent so it can cache them ([] means "loaded, empty")
        onDataLoaded(fetchedExpenses || []);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [expenses, cycleId, onDataLoaded]);

  function openExpenseModal() {
    setExpenseForm({
      mode: 'create',
      description: '',
      expense_date: new Date().toISOString().split('T')[0],
      volume: '',
      unit: '',
      unit_price: '',
    });
    setError('');
    setShowExpenseModal(true);
  }

  function openFeedModal() {
    setFeedForm({
      mode: 'create',
      feed_id: '',
      description: '',
      expense_date: new Date().toISOString().split('T')[0],
      volume: '',
      unit: '',
      unit_price: '',
    });
    setError('');
    setShowFeedModal(true);
  }

  function openEditModal(expense_id, category) {
    const s = expenses.find(e => e.id === expense_id)
    if (!s) return;

    if (category === 'pakan') {
      setFeedForm({
        expense_id: expense_id,
        mode: 'edit',
        feed_id: s.feed_id,
        description: s.description,
        expense_date: new Date(s.expense_date).toISOString().split('T')[0],
        volume: s.volume,
        unit: 'Sak',
        unit_price: s.unit_price,
      });
      setShowFeedModal(true);
    } else {
      setExpenseForm({
        expense_id: expense_id,
        mode: 'edit',
        description: s.description,
        expense_date: new Date(s.expense_date).toISOString().split('T')[0],
        volume: s.volume,
        unit: s.unit,
        unit_price: s.unit_price,
      });
      setShowExpenseModal(true);
    }

    setError('');
  }

  function closeExpenseModal() {
    setShowExpenseModal(false);
    setError('');
  }

  function closeFeedModal() {
    setShowFeedModal(false);
    setError('');
  }

  async function handleExpenseEditSubmit(e) {
    e.preventDefault();
    if (!expenseForm.description || !expenseForm.volume || !expenseForm.unit || !expenseForm.unit_price) {
      setError('Semua field harus diisi.');
      return;
    }

    try {
      const res = await fetch(`/api/v1/fishery/cycle/expense/edit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          expense_id: expenseForm.expense_id,
          pool_cycle_id: cycleId,
          category: 'umum',
          description: expenseForm.description,
          expense_date: expenseForm.expense_date,
          volume: Number(expenseForm.volume),
          unit: expenseForm.unit,
          unit_price: Number(expenseForm.unit_price),
        }),
      });
      const json = await res.json();

      if (!json.success) {
        setError(json.message || 'Gagal menyimpan biaya.');
        toast.error(json.message || 'Gagal menyimpan biaya.');
        return;
      }

      // Append the new expense to the cached list
      const newExpense = {
        id: json.data.expenseId,
        category: 'umum',
        description: expenseForm.description,
        expense_date: expenseForm.expense_date,
        volume: Number(expenseForm.volume),
        unit: expenseForm.unit,
        unit_price: Number(expenseForm.unit_price),
        amount: Number(expenseForm.volume) * Number(expenseForm.unit_price),
      };

      onDataLoaded([...(expenses || []), newExpense]);
      closeExpenseModal();
      toast.success('Biaya berhasil ditambahkan.');
    } catch (error) {
      console.error(error);
      setError('Terjadi kesalahan. Silakan coba lagi.');
      toast.error('Terjadi kesalahan. Silakan coba lagi.');
    }
  }

  async function handleExpenseSubmit(e) {
    e.preventDefault();
    if (!expenseForm.description || !expenseForm.volume || !expenseForm.unit || !expenseForm.unit_price) {
      setError('Semua field harus diisi.');
      return;
    }

    try {
      const res = await fetch('/api/v1/fishery/cycle/expense/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pool_cycle_id: cycleId,
          category: 'umum',
          description: expenseForm.description,
          expense_date: expenseForm.expense_date,
          volume: Number(expenseForm.volume),
          unit: expenseForm.unit,
          unit_price: Number(expenseForm.unit_price),
        }),
      });
      const json = await res.json();

      if (!json.success) {
        setError(json.message || 'Gagal menyimpan biaya.');
        toast.error(json.message || 'Gagal menyimpan biaya.');
        return;
      }

      // Append the new expense to the cached list
      const newExpense = {
        id: json.data.expenseId,
        category: 'umum',
        description: expenseForm.description,
        expense_date: expenseForm.expense_date,
        volume: Number(expenseForm.volume),
        unit: expenseForm.unit,
        unit_price: Number(expenseForm.unit_price),
        amount: Number(expenseForm.volume) * Number(expenseForm.unit_price),
      };

      onDataLoaded([...(expenses || []), newExpense]);
      closeExpenseModal();
      toast.success('Biaya berhasil ditambahkan.');
    } catch (error) {
      console.error(error);
      setError('Terjadi kesalahan. Silakan coba lagi.');
      toast.error('Terjadi kesalahan. Silakan coba lagi.');
    }
  }

  async function handleFeedSubmit(e) {
    e.preventDefault();
    console.log('a ', feedForm.feed_id)
    console.log('b ', feedForm.volume)
    // console.log('c ', feedForm.unit)
    console.log('d ', feedForm.unit_price)
    if (!feedForm.feed_id || !feedForm.volume || !feedForm.unit_price) {
      setError('Semua field harus diisi.');
      return;
    }

    const selectedFeed = feeds.find(f => String(f.id) === String(feedForm.feed_id));

    try {
      const res = await fetch('/api/v1/fishery/cycle/expense/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pool_cycle_id: cycleId,
          category: 'pakan',
          feed_id: Number(feedForm.feed_id),
          description: feedForm.description || (selectedFeed ? selectedFeed.name : 'Pakan'),
          expense_date: feedForm.expense_date,
          volume: Number(feedForm.volume),
          unit: 'Sak',
          unit_price: Number(feedForm.unit_price),
        }),
      });
      const json = await res.json();

      if (!json.success) {
        setError(json.message || 'Gagal menyimpan biaya pakan.');
        toast.error(json.message || 'Gagal menyimpan biaya pakan.');
        return;
      }

      // Append the new expense to the cached list
      const newExpense = {
        id: json.data.expenseId,
        category: 'pakan',
        feed_id: Number(feedForm.feed_id),
        description: feedForm.description || (selectedFeed ? selectedFeed.name : 'Pakan'),
        expense_date: feedForm.expense_date,
        volume: Number(feedForm.volume),
        unit: 'Sak',
        unit_price: Number(feedForm.unit_price),
        amount: Number(feedForm.volume) * Number(feedForm.unit_price),
      };

      onDataLoaded([...(expenses || []), newExpense]);
      closeFeedModal();
      toast.success('Biaya pakan berhasil ditambahkan.');
    } catch (error) {
      console.error(error);
      setError('Terjadi kesalahan. Silakan coba lagi.');
      toast.error('Terjadi kesalahan. Silakan coba lagi.');
    }
  }

  const categoryOrder = { bibit: 1, umum: 2, pakan: 3 };
  const categoryLabels = { bibit: 'Bibit', umum: 'Umum', pakan: 'Pakan' };

  function sortExpenses(expenses) {
    if (!expenses) return [];
    return [...expenses].sort((a, b) => {
      const catDiff = (categoryOrder[a.category] || 99) - (categoryOrder[b.category] || 99);
      if (catDiff !== 0) return catDiff;
      return new Date(a.expense_date) - new Date(b.expense_date);
    });
  }

  function totalExpenses(expenses) {
    if (!expenses || expenses?.length === 0) return 0;
    return expenses.reduce((sum, e) => sum + Number(e.volume) * Number(e.unit_price), 0);
  }


  return (
    <div className="fishery-detail-section">
      <div className="fishery-section-header">
        <h2 className="fishery-detail-section-title">Biaya</h2>
        <div>
          <button className="fishery-add-btn mr-10" onClick={openFeedModal}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            Pakan
          </button>
          <button className="fishery-add-btn" onClick={openExpenseModal}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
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
        ) : !expenses || expenses.length === 0 ? (
          <div className="fishery-detail-row">
            <span className="fishery-detail-label">Belum ada biaya tercatat.</span>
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
                  const isNewCategory = !prev || prev.category !== ex.category;
                  return (
                    <Fragment key={ex.id}>
                      {isNewCategory && (
                        <tr className="fishery-table-category-divider">
                          <td colSpan="5" className="fishery-table-category-label">
                            {categoryLabels[ex.category] || ex.category}
                          </td>
                        </tr>
                      )}
                      <tr key={ex.id} onClick={() => openEditModal(ex.id, ex.category)}>
                        <td>
                          {
                            ex.category === 'bibit' ? <Fish size={15}/> : ex.category === 'pakan' ? <PaperBag size={15} /> : <Package size={15}/>
                          }
                        </td>
                        <td className="fishery-table-desc">
                          <div>{ex.description}</div>
                          <div className="fishery-table-date">
                            {formatDateShort(ex.expense_date)}
                          </div>
                        </td>
                        <td className="fishery-table-date">
                          <div className="expense-volume">{formatStringToNumber(ex.volume)}</div>
                          <div className="expense-unit">{ex.unit}</div>
                        </td>
                        <td className="text-right">{formatCurrency(ex.unit_price)}</td>
                        <td className="text-right fishery-table-total">{formatCurrency(ex.volume * ex.unit_price)}</td>
                      </tr>
                    </Fragment>
                  );
                })}
              </tbody>
              <tfoot>
                <tr>
                  <td colSpan="4" className="text-right fishery-table-grand-label">Total</td>
                  <td className="text-right fishery-table-grand-total">{formatCurrency(totalExpenses(expenses))}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </div>

      {/* General Expense Modal */}
      {showExpenseModal && (
        <div className="fishery-modal-overlay" onClick={closeExpenseModal}>
          <div className="fishery-modal" onClick={e => e.stopPropagation()}>
            <div className="fishery-modal-header">
              {/* <h2>Tambah Biaya</h2> */}
              <h2>{expenseForm.mode === "create" ? "Tambah Biaya" : "Edit Biaya"}</h2>
              <button className="fishery-modal-close" onClick={closeExpenseModal}>&times;</button>
            </div>
            <form className="fishery-form" onSubmit={handleExpenseSubmit}>
              {error && <p className="fishery-error">{error}</p>}

              <div className="fishery-form-group">
                <label htmlFor="expense-desc">Keterangan</label>
                <input
                  id="expense-desc"
                  type="text"
                  value={expenseForm.description}
                  onChange={e => setExpenseForm({ ...expenseForm, description: e.target.value })}
                  placeholder="mis. Listrik, Transportasi, Boster"
                  required
                />
              </div>

              <div className="fishery-form-group">
                <label htmlFor="expense-date">Tanggal</label>
                <input
                  id="expense-date"
                  type="date"
                  value={expenseForm.expense_date}
                  onChange={e => setExpenseForm({ ...expenseForm, expense_date: e.target.value })}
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
                    step={0.1}
                    value={expenseForm.volume}
                    onChange={e => setExpenseForm({ ...expenseForm, volume: e.target.value })}
                    placeholder="mis. 10"
                    required
                  />
                </div>
                <div className="fishery-form-group">
                  <label htmlFor="expense-unit">Satuan</label>
                  <input
                    id="expense-unit"
                    type="text"
                    value={expenseForm.unit}
                    onChange={e => setExpenseForm({ ...expenseForm, unit: e.target.value })}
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
                  value={parseInt(expenseForm.unit_price)}
                  onChange={e => setExpenseForm({ ...expenseForm, unit_price: e.target.value })}
                  placeholder="mis. 150000"
                  required
                  step="1"
                />
              </div>

              <div className="fishery-form-actions">
                <button type="button" className="fishery-btn-secondary" onClick={closeExpenseModal}>
                  Batal
                </button>
                <button type="submit" className="fishery-add-btn">
                  Simpan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Feed Expense Modal */}
      {showFeedModal && (
        <div className="fishery-modal-overlay" onClick={closeFeedModal}>
          <div className="fishery-modal" onClick={e => e.stopPropagation()}>
            <div className="fishery-modal-header">
              {/* <h2>Tambah Biaya Pakan</h2> */}
              <h2>{feedForm.mode === "create" ? "Tambah Biaya Pakan" : "Edit Biaya Pakan"}</h2>
              <button className="fishery-modal-close" onClick={closeFeedModal}>&times;</button>
            </div>
            <form className="fishery-form" onSubmit={handleFeedSubmit}>
              {error && <p className="fishery-error">{error}</p>}

              <div className="fishery-form-group">
                <label htmlFor="feed-select">Jenis Pakan</label>
                <select
                  id="feed-select"
                  value={feedForm.feed_id}
                  onChange={e => setFeedForm({ ...feedForm, feed_id: e.target.value })}
                  required
                >
                  <option value="">-- Pilih Pakan --</option>
                  {feeds.map(feed => (
                    <option key={feed.id} value={feed.id}>{feed.name}</option>
                  ))}
                </select>
              </div>

              <div className="fishery-form-group">
                <label htmlFor="feed-date">Tanggal</label>
                <input
                  id="feed-date"
                  type="date"
                  value={feedForm.expense_date}
                  onChange={e => setFeedForm({ ...feedForm, expense_date: e.target.value })}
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
                    value={feedForm.volume}
                    onChange={e => setFeedForm({ ...feedForm, volume: e.target.value })}
                    placeholder="mis. 10"
                    step={0.1}
                    required
                  />
                </div>
                <div className="fishery-form-group">
                  <label htmlFor="feed-unit">Satuan</label>
                  <input
                    disabled
                    id="feed-unit"
                    type="text"
                    value="Sak"
                    // value={feedForm.unit}
                    // onChange={e => setFeedForm({ ...feedForm, unit: e.target.value })}
                    placeholder="mis. sak, kg"
                    required
                    style={{backgroundColor: '#F0F0F0'}}
                  />
                </div>
              </div>

              <div className="fishery-form-group">
                <label htmlFor="feed-price">Harga Satuan</label>
                <input
                  id="feed-price"
                  type="number"
                  min="0"
                  value={parseInt(feedForm.unit_price)}
                  onChange={e => setFeedForm({ ...feedForm, unit_price: e.target.value })}
                  placeholder="mis. 150000"
                  required
                  step="1"
                />
              </div>

              <div className="fishery-form-actions">
                <button type="button" className="fishery-btn-secondary" onClick={closeFeedModal}>
                  Batal
                </button>
                <button type="submit" className="fishery-add-btn">
                  Simpan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}