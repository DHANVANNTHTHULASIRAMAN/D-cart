import { useSearchParams } from 'react-router-dom'
import { useState } from 'react'
import ProductCard from '../Components/ProductCard'
import Rating from '../Components/Rating'
import { ErrorMessage, Loader } from '../Components/Loader'
import { FilterIcon } from '../Components/Icons'
import { useApi } from '../hooks/useApi'
import { useStore } from '../context/useStore'

const SORT_OPTIONS = [
  ['', 'Featured'],
  ['price_asc', 'Price: Low to High'],
  ['price_desc', 'Price: High to Low'],
  ['rating', 'Avg. Customer Rating'],
  ['discount', 'Biggest Discount'],
  ['bestselling', 'Best Sellers'],
  ['newest', 'Newest Arrivals'],
]

// Remounted (via key) whenever the URL changes, so the price boxes always match it.
function Filters({ params, setParam, setMany, clear }) {
  const { categories } = useStore()
  const [min, setMin] = useState(params.get('minPrice') || '')
  const [max, setMax] = useState(params.get('maxPrice') || '')
  const category = params.get('category') || 'All'
  const rating = params.get('rating') || ''

  return (
    <div className="filters">
      <h3>Category</h3>
      <ul>
        {['All', ...categories.map((c) => c.name)].map((name) => (
          <li key={name}>
            <button type="button" className={category === name ? 'active' : ''} onClick={() => setParam('category', name === 'All' ? '' : name)}>
              {name}
            </button>
          </li>
        ))}
      </ul>

      <h3>Customer Review</h3>
      <ul>
        {[4, 3, 2].map((r) => (
          <li key={r}>
            <button type="button" className={rating === String(r) ? 'active' : ''} onClick={() => setParam('rating', rating === String(r) ? '' : r)}>
              <Rating value={r} /> &amp; Up
            </button>
          </li>
        ))}
      </ul>

      <h3>Price</h3>
      <form className="price-filter" onSubmit={(e) => { e.preventDefault(); setMany({ minPrice: min, maxPrice: max }) }}>
        <input type="number" min="0" placeholder="Min" aria-label="Minimum price" value={min} onChange={(e) => setMin(e.target.value)} />
        <input type="number" min="0" placeholder="Max" aria-label="Maximum price" value={max} onChange={(e) => setMax(e.target.value)} />
        <button type="submit" className="btn btn-secondary btn-sm">Go</button>
      </form>

      <button type="button" className="link-btn" onClick={clear}>Clear all filters</button>
    </div>
  )
}

export default function Products() {
  const [params, setParams] = useSearchParams()
  const [showFilters, setShowFilters] = useState(false)
  const { data, error, loading, reload } = useApi(`/products?${params.toString()}`)

  const setMany = (changes) => {
    const next = new URLSearchParams(params)
    Object.entries(changes).forEach(([k, v]) => (v === '' || v == null ? next.delete(k) : next.set(k, v)))
    setParams(next)
  }
  const setParam = (k, v) => setMany({ [k]: v })

  const keyword = params.get('keyword')
  const category = params.get('category')
  const heading = keyword ? `Results for "${keyword}"` : category || 'All Products'

  return (
    <main className="page search-page">
      <aside className={`filters-panel ${showFilters ? 'open' : ''}`}>
        <Filters key={params.toString()} params={params} setParam={setParam} setMany={setMany} clear={() => setParams({})} />
      </aside>

      <section className="results">
        <div className="results-bar">
          <div>
            <h1>{heading}</h1>
            {data && <p className="muted">{data.count} {data.count === 1 ? 'result' : 'results'}</p>}
          </div>
          <div className="results-tools">
            <button type="button" className="btn btn-secondary btn-sm filters-toggle" onClick={() => setShowFilters((s) => !s)}>
              <FilterIcon width={16} height={16} /> Filters
            </button>
            <label>
              Sort by{' '}
              <select value={params.get('sort') || ''} onChange={(e) => setParam('sort', e.target.value)}>
                {SORT_OPTIONS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
            </label>
          </div>
        </div>

        {loading && <Loader />}
        {error && <ErrorMessage error={error} onRetry={reload} />}
        {data && data.products.length === 0 && (
          <div className="empty">
            <h2>No results found</h2>
            <p>Try checking your spelling, or use fewer or different filters.</p>
            <button type="button" className="btn btn-primary" onClick={() => setParams({})}>Clear filters</button>
          </div>
        )}
        {data && data.products.length > 0 && (
          <div className="product-grid">
            {data.products.map((p) => <ProductCard key={p._id} product={p} />)}
          </div>
        )}
      </section>
    </main>
  )
}
