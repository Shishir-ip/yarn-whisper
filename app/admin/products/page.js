'use client';
import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { adm, ImagePicker, Toggle } from '@/components/AdminBits';
import { useCart } from '@/components/CartContext';
import { effectivePrice, tk } from '@/lib/utils';
import { Icon } from '@/components/Icons';
import Empty from '@/components/Empty';

const EMPTY = { name: '', category: 'Flowers', price: '', discount_percent: 0, stock: '', description: '', material: '', size: '', care: '', images: [], variants: [], active: true, featured: false };
const BASE_CATS = ['Flowers', 'Clips', 'Keychains', 'Amigurumi', 'Home Decor', 'Accessories', 'Bag Charms', 'Hair Clips', 'Hair Flowers', 'Gajra', 'Wearables', 'Baby', 'Other'];

export default function AdminProducts() {
  const { toast } = useCart();
  const [list, setList] = useState(null);
  const [editing, setEditing] = useState(null);
  const [busy, setBusy] = useState(false);
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('All');
  const [status, setStatus] = useState('all');
  const [sort, setSort] = useState('new');

  const load = () => adm('products').then(setList).catch(e => toast(e.message));
  useEffect(() => { load(); }, []);

  useEffect(() => {
    if (!editing) return;
    document.body.style.overflow = 'hidden';
    const onKey = e => { if (e.key === 'Escape' && !busy) setEditing(null); };
    document.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = ''; document.removeEventListener('keydown', onKey); };
  }, [editing, busy]);

  const cats = useMemo(() => {
    if (!list) return [];
    const counts = {};
    list.forEach(p => { const c = p.category || 'Other'; counts[c] = (counts[c] || 0) + 1; });
    return Object.entries(counts).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  }, [list]);

  const catOptions = useMemo(() => {
    const set = new Set([...BASE_CATS, ...(list || []).map(p => p.category || 'Other')]);
    return [...set].sort();
  }, [list]);

  const shown = useMemo(() => {
    if (!list) return [];
    const s = q.trim().toLowerCase();
    let r = list.filter(p => {
      if (cat !== 'All' && (p.category || 'Other') !== cat) return false;
      if (status === 'live' && !p.active) return false;
      if (status === 'hidden' && p.active) return false;
      if (s && !((p.name || '').toLowerCase().includes(s) || (p.category || '').toLowerCase().includes(s) || (p.description || '').toLowerCase().includes(s))) return false;
      return true;
    });
    const price = p => Number(effectivePrice(p)) || 0;
    if (sort === 'name') r = [...r].sort((a, b) => a.name.localeCompare(b.name));
    else if (sort === 'price-asc') r = [...r].sort((a, b) => price(a) - price(b));
    else if (sort === 'price-desc') r = [...r].sort((a, b) => price(b) - price(a));
    else if (sort === 'category') r = [...r].sort((a, b) => (a.category || '').localeCompare(b.category || '') || a.name.localeCompare(b.name));
    else r = [...r].sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0));
    return r;
  }, [list, q, cat, status, sort]);

  const filtered = q.trim() || cat !== 'All' || status !== 'all';
  const clearFilters = () => { setQ(''); setCat('All'); setStatus('all'); };

  const save = async () => {
    if (!editing.name.trim()) { toast('Product name is required'); return; }
    if (!Number(editing.price)) { toast('Enter a price'); return; }
    setBusy(true);
    try {
      const body = { ...editing, category: editing.category.trim() || 'Other', variants: editing.variants.filter(v => v.name && v.options.length) };
      if (editing.id) await adm('products/' + editing.id, { method: 'PUT', body });
      else await adm('products', { method: 'POST', body });
      toast(editing.id ? 'Product updated' : 'Product added');
      setEditing(null); load();
    } catch (e) { toast(e.message); }
    finally { setBusy(false); }
  };

  const del = async (p) => {
    if (!confirm(`Delete "${p.name}"? This cannot be undone.`)) return;
    try { await adm('products/' + p.id, { method: 'DELETE' }); toast('Deleted'); load(); }
    catch (e) { toast(e.message); }
  };

  const toggleActive = async (p) => {
    setList(l => l.map(x => x.id === p.id ? { ...x, active: !x.active } : x));
    try {
      await adm('products/' + p.id, { method: 'PUT', body: { ...p, active: !p.active } });
      toast(!p.active ? `"${p.name}" is now live` : `"${p.name}" hidden from shop`);
    } catch (e) { toast(e.message); load(); }
  };

  const setV = (i, patch) => setEditing(e => ({ ...e, variants: e.variants.map((v, k) => k === i ? { ...v, ...patch } : v) }));
  const setVP = (i, opt, val) => setEditing(e => ({
    ...e,
    variants: e.variants.map((v, k) => {
      if (k !== i) return v;
      const prices = { ...(v.prices || {}) };
      if (val === '') delete prices[opt]; else prices[opt] = val;
      return { ...v, prices };
    }),
  }));
  const openEdit = (p) => setEditing({ ...p, stock: p.stock ?? '', variants: p.variants || [], images: p.images || [] });

  return (
    <>
      <div className="admin-head">
        <h1>Products {list ? `(${list.length})` : ''}</h1>
        <button className="btn btn-sm" onClick={() => setEditing({ ...EMPTY })}><Icon name="plus" size={15} /> Add Product</button>
      </div>

      <div className="p-toolbar">
        <div className="p-search">
          <Icon name="search" size={16} />
          <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search by name, category or description…" aria-label="Search products" />
          {q && <button className="p-search-x" onClick={() => setQ('')} aria-label="Clear search"><Icon name="close" size={14} /></button>}
        </div>
        <select className="p-sort" value={sort} onChange={e => setSort(e.target.value)} aria-label="Sort products">
          <option value="new">Newest first</option>
          <option value="name">Name A–Z</option>
          <option value="price-asc">Price: low to high</option>
          <option value="price-desc">Price: high to low</option>
          <option value="category">By category</option>
        </select>
      </div>

      <div className="p-filters">
        <div className="chips-scroll" role="group" aria-label="Filter by category">
          <button className={'chip' + (cat === 'All' ? ' on' : '')} onClick={() => setCat('All')}>All{list ? ` · ${list.length}` : ''}</button>
          {cats.map(([c, n]) => (
            <button key={c} className={'chip' + (cat === c ? ' on' : '')} onClick={() => setCat(cat === c ? 'All' : c)}>{c} · {n}</button>
          ))}
        </div>
        <div className="chips-scroll" role="group" aria-label="Filter by status">
          <button className={'chip' + (status === 'all' ? ' on' : '')} onClick={() => setStatus('all')}>Any status</button>
          <button className={'chip' + (status === 'live' ? ' on' : '')} onClick={() => setStatus(status === 'live' ? 'all' : 'live')}>Live</button>
          <button className={'chip' + (status === 'hidden' ? ' on' : '')} onClick={() => setStatus(status === 'hidden' ? 'all' : 'hidden')}>Hidden</button>
        </div>
      </div>

      {list && (
        <div className="p-result-line">
          <span>Showing {shown.length} of {list.length} products</span>
          {filtered && <button className="see-all" onClick={clearFilters}>Clear filters <Icon name="close" size={13} /></button>}
        </div>
      )}

      {!list ? <Empty icon="yarn" title="Loading…" /> : list.length === 0 ? (
        <Empty icon="needle" title="No products yet">Add your first creation with the button above.</Empty>
      ) : shown.length === 0 ? (
        <Empty icon="search" title="Nothing matches">Try a different search or clear the filters.</Empty>
      ) : (
        <div className="table-wrap">
          <table className="adm p-table">
            <thead><tr><th></th><th>Product</th><th>Category</th><th>Price</th><th>Stock</th><th>Status</th><th></th></tr></thead>
            <tbody>
              {shown.map(p => (
                <tr key={p.id} className="p-row" onClick={() => openEdit(p)} title="Click to edit">
                  <td><img className="thumb" src={p.images?.[0] || '/logo.jpg'} alt="" loading="lazy" /></td>
                  <td data-label="Product">
                    <strong>{p.name}</strong>
                    {p.featured && <span title="Featured" style={{ color: 'var(--gold)', verticalAlign: '-2px' }}> <Icon name="star" size={14} /></span>}
                    {p.variants?.length > 0 && <span className="p-var-note">{p.variants.length} variant{p.variants.length > 1 ? 's' : ''}</span>}
                  </td>
                  <td data-label="Category"><span className="p-cat-tag">{p.category || 'Other'}</span></td>
                  <td data-label="Price">{tk(effectivePrice(p))}{p.discount_percent > 0 && <span style={{ color: 'var(--terra)', fontSize: '.8rem' }}> (-{p.discount_percent}%)</span>}</td>
                  <td data-label="Stock">{p.stock === null ? 'Made to order' : p.stock}</td>
                  <td data-label="Status">
                    <button className={'status-pill p-toggle ' + (p.active ? 'st-delivered' : 'st-cancelled')}
                      onClick={e => { e.stopPropagation(); toggleActive(p); }}
                      title={p.active ? 'Click to hide from shop' : 'Click to make live'}>
                      {p.active ? 'Live' : 'Hidden'}
                    </button>
                  </td>
                  <td data-label="" style={{ whiteSpace: 'nowrap' }}>
                    <button className="btn btn-ghost btn-sm" onClick={e => { e.stopPropagation(); openEdit(p); }}><Icon name="edit" size={14} /> Edit</button>{' '}
                    <button className="btn btn-danger btn-sm" onClick={e => { e.stopPropagation(); del(p); }} aria-label={'Delete ' + p.name}><Icon name="trash" size={14} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {editing && createPortal(
        <div className="modal-veil" onClick={() => !busy && setEditing(null)}>
          <div className="modal-panel" onClick={e => e.stopPropagation()} role="dialog" aria-modal="true" aria-label={editing.id ? 'Edit product' : 'New product'}>
            <div className="modal-head">
              <h3>{editing.id ? 'Edit Product' : 'New Product'}</h3>
              <button className="modal-x" onClick={() => !busy && setEditing(null)} aria-label="Close"><Icon name="close" size={20} /></button>
            </div>
            <div className="modal-body">
              <div className="form-grid">
                <div className="field full"><label>Name *</label><input value={editing.name} onChange={e => setEditing({ ...editing, name: e.target.value })} placeholder="Crochet Rose Bouquet" /></div>
                <div className="field"><label>Category</label>
                  <input list="cat-options" value={editing.category} onChange={e => setEditing({ ...editing, category: e.target.value })} placeholder="Pick or type a new category" />
                  <datalist id="cat-options">{catOptions.map(c => <option key={c} value={c} />)}</datalist>
                </div>
                <div className="field"><label>Price (৳) *</label><input type="number" min="0" inputMode="numeric" value={editing.price} onChange={e => setEditing({ ...editing, price: e.target.value })} placeholder="450" /></div>
                <div className="field"><label>Discount %</label><input type="number" min="0" max="95" inputMode="numeric" value={editing.discount_percent} onChange={e => setEditing({ ...editing, discount_percent: e.target.value })} />
                  {Number(editing.discount_percent) > 0 && Number(editing.price) > 0 && <div className="hint">Customer pays {tk(effectivePrice(editing))}</div>}
                </div>
                <div className="field"><label>Stock (empty = made to order)</label><input type="number" min="0" inputMode="numeric" value={editing.stock ?? ''} onChange={e => setEditing({ ...editing, stock: e.target.value })} placeholder="∞" /></div>
                <div className="field full" style={{ display: 'flex', gap: 22, alignItems: 'center', flexWrap: 'wrap' }}>
                  <Toggle checked={editing.active} onChange={v => setEditing({ ...editing, active: v })} label="Visible in shop" />
                  <Toggle checked={editing.featured} onChange={v => setEditing({ ...editing, featured: v })} label="Featured" />
                </div>
                <div className="field full"><label>Photos (upload directly, or paste links to save database storage)</label>
                  <ImagePicker images={editing.images} onChange={imgs => setEditing({ ...editing, images: imgs })} toast={toast} />
                </div>
                <div className="field full"><label>Description</label><textarea value={editing.description} onChange={e => setEditing({ ...editing, description: e.target.value })} placeholder="Tell the story of this piece…" /></div>
                <div className="field"><label>Material (optional)</label><input value={editing.material || ''} onChange={e => setEditing({ ...editing, material: e.target.value })} placeholder="Premium soft cotton blend" /></div>
                <div className="field"><label>Size (optional)</label><input value={editing.size || ''} onChange={e => setEditing({ ...editing, size: e.target.value })} placeholder="Approx. 25 cm tall" /></div>
                <div className="field full"><label>Care instructions (optional — a sensible default is shown if empty)</label><textarea value={editing.care || ''} onChange={e => setEditing({ ...editing, care: e.target.value })} placeholder="Hand wash gently in cool water…" style={{ minHeight: 60 }} /></div>
                <div className="field full">
                  <label>Variants (e.g. Colour, Size)</label>
                  {editing.variants.map((v, i) => (
                    <div key={i} className="p-variant-block">
                      <div className="p-variant-row">
                        <input placeholder="Colour" value={v.name} onChange={e => setV(i, { name: e.target.value })} />
                        <input placeholder="Options, comma separated: Red, Pink, White" value={v.options.join(', ')} onChange={e => setV(i, { options: e.target.value.split(',').map(s => s.trim()).filter(Boolean) })} />
                        <button className="btn btn-danger btn-sm" onClick={() => setEditing({ ...editing, variants: editing.variants.filter((_, k) => k !== i) })} aria-label="Remove variant"><Icon name="close" size={14} /></button>
                      </div>
                      {v.options.length > 0 && (
                        <div className="p-variant-prices">
                          <span className="hint">Option prices (৳) — optional. Empty = base price above. Shown on the product page and used at checkout.</span>
                          <div className="p-vp-grid">
                            {v.options.map(o => (
                              <label key={o} className="p-vp-item">
                                <span>{o}</span>
                                <input type="number" min="0" inputMode="numeric" placeholder={String(editing.price || 'base')}
                                  value={v.prices?.[o] ?? ''} onChange={e => setVP(i, o, e.target.value)} />
                              </label>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                  <button className="btn btn-ghost btn-sm" onClick={() => setEditing({ ...editing, variants: [...editing.variants, { name: '', options: [] }] })}>+ Add Variant</button>
                </div>
              </div>
            </div>
            <div className="modal-foot">
              <button className="btn" disabled={busy} onClick={save}>{busy ? 'Saving…' : 'Save Product'}</button>
              <button className="btn btn-ghost" disabled={busy} onClick={() => setEditing(null)}>Cancel</button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </>
  );
}
