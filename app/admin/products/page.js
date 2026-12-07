'use client';
import { useEffect, useState } from 'react';
import { adm, ImagePicker, Toggle } from '@/components/AdminBits';
import { useCart } from '@/components/CartContext';
import { effectivePrice, tk } from '@/lib/utils';
import { Icon } from '@/components/Icons';
import Empty from '@/components/Empty';

const EMPTY = { name: '', category: 'Flowers', price: '', discount_percent: 0, stock: '', description: '', material: '', size: '', care: '', images: [], variants: [], active: true, featured: false };
const CATS = ['Flowers', 'Clips', 'Keychains', 'Amigurumi', 'Home Decor', 'Accessories', 'Other'];

export default function AdminProducts() {
  const { toast } = useCart();
  const [list, setList] = useState(null);
  const [editing, setEditing] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = () => adm('products').then(setList).catch(e => toast(e.message));
  useEffect(() => { load(); }, []);

  const save = async () => {
    if (!editing.name.trim()) { toast('Product name is required'); return; }
    if (!Number(editing.price)) { toast('Enter a price'); return; }
    setBusy(true);
    try {
      const body = { ...editing, variants: editing.variants.filter(v => v.name && v.options.length) };
      if (editing.id) await adm('products/' + editing.id, { method: 'PUT', body });
      else await adm('products', { method: 'POST', body });
      toast(editing.id ? 'Product updated ✓' : 'Product added ✓');
      setEditing(null); load();
    } catch (e) { toast(e.message); }
    finally { setBusy(false); }
  };

  const del = async (p) => {
    if (!confirm(`Delete "${p.name}"? This cannot be undone.`)) return;
    try { await adm('products/' + p.id, { method: 'DELETE' }); toast('Deleted'); load(); }
    catch (e) { toast(e.message); }
  };

  const setV = (i, patch) => setEditing(e => ({ ...e, variants: e.variants.map((v, k) => k === i ? { ...v, ...patch } : v) }));

  return (
    <>
      <div className="admin-head">
        <h1>Products {list ? `(${list.length})` : ''}</h1>
        <button className="btn btn-sm" onClick={() => setEditing({ ...EMPTY })}>+ Add Product</button>
      </div>

      {editing && (
        <div className="adm-form">
          <h3>{editing.id ? 'Edit Product' : 'New Product'}</h3>
          <div className="form-grid">
            <div className="field"><label>Name *</label><input value={editing.name} onChange={e => setEditing({ ...editing, name: e.target.value })} placeholder="Crochet Rose Bouquet" /></div>
            <div className="field"><label>Category</label>
              <select value={editing.category} onChange={e => setEditing({ ...editing, category: e.target.value })}>
                {CATS.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div className="field"><label>Price (৳) *</label><input type="number" min="0" value={editing.price} onChange={e => setEditing({ ...editing, price: e.target.value })} placeholder="450" /></div>
            <div className="field"><label>Discount %</label><input type="number" min="0" max="95" value={editing.discount_percent} onChange={e => setEditing({ ...editing, discount_percent: e.target.value })} />
              {Number(editing.discount_percent) > 0 && Number(editing.price) > 0 && <div className="hint">Customer pays {tk(effectivePrice(editing))}</div>}
            </div>
            <div className="field"><label>Stock (empty = made to order)</label><input type="number" min="0" value={editing.stock ?? ''} onChange={e => setEditing({ ...editing, stock: e.target.value })} placeholder="∞" /></div>
            <div className="field" style={{ display: 'flex', gap: 22, alignItems: 'center', paddingTop: 26 }}>
              <Toggle checked={editing.active} onChange={v => setEditing({ ...editing, active: v })} label="Visible in shop" />
              <Toggle checked={editing.featured} onChange={v => setEditing({ ...editing, featured: v })} label="Featured" />
            </div>
            <div className="field full"><label>Description</label><textarea value={editing.description} onChange={e => setEditing({ ...editing, description: e.target.value })} placeholder="Tell the story of this piece…" /></div>
            <div className="field"><label>Material (optional)</label><input value={editing.material || ''} onChange={e => setEditing({ ...editing, material: e.target.value })} placeholder="Premium soft cotton blend" /></div>
            <div className="field"><label>Size (optional)</label><input value={editing.size || ''} onChange={e => setEditing({ ...editing, size: e.target.value })} placeholder="Approx. 25 cm tall" /></div>
            <div className="field full"><label>Care instructions (optional — a sensible default is shown if empty)</label><textarea value={editing.care || ''} onChange={e => setEditing({ ...editing, care: e.target.value })} placeholder="Hand wash gently in cool water…" style={{ minHeight: 60 }} /></div>
            <div className="field full"><label>Photos (upload directly, or paste links to save database storage)</label>
              <ImagePicker images={editing.images} onChange={imgs => setEditing({ ...editing, images: imgs })} toast={toast} />
            </div>
            <div className="field full">
              <label>Variants (e.g. Colour, Size)</label>
              {editing.variants.map((v, i) => (
                <div key={i} style={{ display: 'flex', gap: 8, marginBottom: 8, flexWrap: 'wrap' }}>
                  <input style={{ width: 140, background: 'var(--paper)', border: '1.5px solid var(--line)', borderRadius: 10, padding: '8px 12px' }} placeholder="Colour" value={v.name} onChange={e => setV(i, { name: e.target.value })} />
                  <input style={{ flex: 1, minWidth: 200, background: 'var(--paper)', border: '1.5px solid var(--line)', borderRadius: 10, padding: '8px 12px' }} placeholder="Options, comma separated: Red, Pink, White" value={v.options.join(', ')} onChange={e => setV(i, { options: e.target.value.split(',').map(s => s.trim()).filter(Boolean) })} />
                  <button className="btn btn-danger btn-sm" onClick={() => setEditing({ ...editing, variants: editing.variants.filter((_, k) => k !== i) })}>✕</button>
                </div>
              ))}
              <button className="btn btn-ghost btn-sm" onClick={() => setEditing({ ...editing, variants: [...editing.variants, { name: '', options: [] }] })}>+ Add Variant</button>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button className="btn" disabled={busy} onClick={save}>{busy ? 'Saving…' : 'Save Product'}</button>
            <button className="btn btn-ghost" onClick={() => setEditing(null)}>Cancel</button>
          </div>
        </div>
      )}

      {!list ? <Empty icon="yarn" title="Loading…" /> : list.length === 0 ? (
        <Empty icon="needle" title="No products yet">Add your first creation with the button above.</Empty>
      ) : (
        <div className="table-wrap">
          <table className="adm">
            <thead><tr><th></th><th>Name</th><th>Category</th><th>Price</th><th>Stock</th><th>Status</th><th></th></tr></thead>
            <tbody>
              {list.map(p => (
                <tr key={p.id}>
                  <td><img className="thumb" src={p.images?.[0] || '/logo.jpg'} alt="" /></td>
                  <td data-label="Name"><strong>{p.name}</strong>{p.featured && <span title="Featured" style={{ color: 'var(--gold)', verticalAlign: '-2px' }}> <Icon name="star" size={14} /></span>}</td>
                  <td data-label="Category">{p.category}</td>
                  <td data-label="Price">{tk(effectivePrice(p))}{p.discount_percent > 0 && <span style={{ color: 'var(--terra)', fontSize: '.8rem' }}> (-{p.discount_percent}%)</span>}</td>
                  <td data-label="Stock">{p.stock === null ? '∞' : p.stock}</td>
                  <td data-label="Status"><span className={'status-pill ' + (p.active ? 'st-delivered' : 'st-cancelled')}>{p.active ? 'Live' : 'Hidden'}</span></td>
                  <td data-label="" style={{ whiteSpace: 'nowrap' }}>
                    <button className="btn btn-ghost btn-sm" onClick={() => setEditing({ ...p, stock: p.stock ?? '' })}>Edit</button>{' '}
                    <button className="btn btn-danger btn-sm" onClick={() => del(p)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}