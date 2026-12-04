import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import products from './products.json';
import { selectProducts } from './catalog';
import './style.css';

const initial = { query: '', category: 'Toate', maxPrice: '', available: false, order: '' };
const money = amount => amount + ' MDL';

function Filters({ filters, setFilters }) {
  const change = (key, value) => setFilters(current => ({ ...current, [key]: value }));
  return <section className="filters" aria-label="Filtre catalog">
    <label>Caută după nume<input type="search" value={filters.query} onChange={e => change('query', e.target.value)} /></label>
    <label>Categorie<select value={filters.category} onChange={e => change('category', e.target.value)}>
      {['Toate', 'Hârtie', 'Scris', 'Accesorii'].map(c => <option key={c}>{c}</option>)}
    </select></label>
    <label>Preț maxim (MDL)<input type="number" min="0" value={filters.maxPrice} onChange={e => change('maxPrice', e.target.value)} /></label>
    <label>Ordine<select value={filters.order} onChange={e => change('order', e.target.value)}>
      <option value="">Ordinea colecției</option><option value="asc">Preț crescător</option><option value="desc">Preț descrescător</option>
    </select></label>
    <label className="check"><input type="checkbox" checked={filters.available} onChange={e => change('available', e.target.checked)} /> Doar în stoc</label>
    <button onClick={() => setFilters({ ...initial, query: filters.query })}>Resetează filtrele</button>
  </section>;
}

function App() {
  const [filters, setFilters] = useState(initial);
  const [detail, setDetail] = useState(null);
  const [page, setPage] = useState('catalog');
  const [cart, setCart] = useState([]); // [{ id, qty }]
  const visible = selectProducts(products, filters);

  const qtyInCart = id => {
    const line = cart.find(l => l.id === id);
    return line ? line.qty : 0;
  };
  const canAdd = p => p.stock > 0 && qtyInCart(p.id) < p.stock;
  const cartCount = cart.reduce((sum, l) => sum + l.qty, 0);
  const cartLines = cart.map(l => {
    const p = products.find(x => x.id === l.id);
    return { id: l.id, name: p.name, price: p.price, qty: l.qty };
  });
  const cartTotal = cartLines.reduce((sum, l) => sum + l.price * l.qty, 0);
  const addLabel = p => (p.stock > 0 && !canAdd(p)) ? 'Stoc maxim în coș' : 'Adaugă în coș';

  function addToCart(product) {
    setCart(current => {
      const line = current.find(l => l.id === product.id);
      const qty = line ? line.qty : 0;
      if (product.stock <= 0 || qty >= product.stock) return current;
      return line
        ? current.map(l => l.id === product.id ? { ...l, qty: l.qty + 1 } : l)
        : [...current, { id: product.id, qty: 1 }];
    });
  }

  return <><header><strong>Fila Studio</strong><nav>
    <button onClick={() => { setPage('catalog'); setDetail(null); }}>Catalog</button>
    <button onClick={() => setPage('cart')}>Coș ({cartCount})</button>
  </nav></header><main>
  {page === 'cart' ? <><h1>Coșul meu</h1>
      {!cartLines.length ? <p>Coșul este gol.</p> : <>
        <ul>{cartLines.map(l => <li key={l.id}>
          {l.name} · {l.qty} × {money(l.price)} = {money(l.price * l.qty)}
        </li>)}</ul>
        <p><strong>Total: {money(cartTotal)}</strong></p>
      </>}
    </> :
    detail ? <><button onClick={() => setDetail(null)}>← Înapoi la catalog</button>
      <h1>{detail.name}</h1><article><div className="art">{detail.icon}</div>
      <p>Cod produs: {products[0].id}</p><p>{detail.category} · Stoc: {detail.stock} buc.</p>
      <strong>{money(detail.price + 5)}</strong>
      <button disabled={!canAdd(detail)} onClick={() => addToCart(detail)}>{addLabel(detail)}</button></article></> :
    <><h1>Papetărie</h1><Filters filters={filters} setFilters={setFilters}/>
      <p aria-live="polite">{products.length} produse găsite</p>
      {!visible.length && <p>Niciun produs pentru selecția curentă.</p>}
      <section className="grid">{visible.map(p => <article key={p.id}>
        <div className="art" aria-hidden="true">{p.icon}</div><small>{p.category} · {p.id}</small>
        <h2>{p.name}</h2><p>{p.stock ? p.stock + ' buc. în stoc' : 'Stoc epuizat'}</p>
        <strong>{money(p.price)}</strong><div className="actions"><button onClick={() => setDetail(p)}>Detalii</button>
        <button disabled={!canAdd(p)} onClick={() => addToCart(p)}>{addLabel(p)}</button></div>
      </article>)}</section></>}
  </main></>;
}
createRoot(document.getElementById('root')).render(<App/>);