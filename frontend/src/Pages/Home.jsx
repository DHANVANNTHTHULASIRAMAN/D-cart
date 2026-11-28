import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import ProductCard from '../Components/ProductCard'
import { ErrorMessage, Loader } from '../Components/Loader'
import { TruckIcon, LockIcon, ReturnIcon } from '../Components/Icons'
import { useApi } from '../hooks/useApi'
import { useStore } from '../context/useStore'
import { imageOf, listPrice, money } from '../utils'

function Hero({ deals }) {
  const [index, setIndex] = useState(0)
  useEffect(() => {
    if (deals.length < 2) return
    const timer = setInterval(() => setIndex((i) => (i + 1) % deals.length), 5000)
    return () => clearInterval(timer)
  }, [deals.length])

  const slide = deals.length ? deals[index % deals.length] : null
  return (
    <section className="hero">
      <div className="hero-inner">
        <div className="hero-copy">
          <span className="hero-tag">{slide ? "Today's top deal" : 'Welcome to Dcart'}</span>
          <h1>{slide ? slide.name : 'Everything you need, delivered to your door'}</h1>
          {slide ? (
            <p>
              Save {slide.discount}% - now <strong>{money(slide.price)}</strong>{' '}
              <s>{money(listPrice(slide))}</s>
            </p>
          ) : (
            <p>Shop phones, laptops, audio and more at great prices.</p>
          )}
          <Link to={slide ? `/product/${slide._id}` : '/search'} className="btn btn-primary btn-lg">
            {slide ? 'Shop this deal' : 'Start shopping'}
          </Link>
        </div>
        {slide && (
          <Link to={`/product/${slide._id}`} className="hero-img" aria-label={slide.name}>
            <img src={imageOf(slide)} alt="" />
          </Link>
        )}
      </div>
      {deals.length > 1 && (
        <div className="hero-dots">
          {deals.map((d, i) => (
            <button
              key={d._id}
              type="button"
              aria-label={`Show deal ${i + 1}`}
              className={i === index % deals.length ? 'active' : ''}
              onClick={() => setIndex(i)}
            />
          ))}
        </div>
      )}
    </section>
  )
}

function Section({ title, to, linkText = 'See all', children }) {
  return (
    <section className="home-section">
      <div className="section-head">
        <h2>{title}</h2>
        {to && <Link to={to}>{linkText}</Link>}
      </div>
      {children}
    </section>
  )
}

function Products({ state, filter = (list) => list, scroll = false }) {
  if (state.loading) return <Loader />
  if (state.error) return <ErrorMessage error={state.error} onRetry={state.reload} />
  const list = filter(state.data.products)
  if (!list.length) return <p className="muted">Nothing to show here yet.</p>
  return (
    <div className={scroll ? 'product-row' : 'product-grid'}>
      {list.map((p) => <ProductCard key={p._id} product={p} />)}
    </div>
  )
}

export default function Home() {
  const { categories } = useStore()
  const deals = useApi('/products?sort=discount&limit=6')
  const best = useApi('/products?sort=bestselling&limit=5')
  const top = useApi('/products?sort=rating&limit=5')
  const onlyDeals = (list) => list.filter((p) => p.discount > 0)
  const heroDeals = deals.data ? onlyDeals(deals.data.products).slice(0, 3) : []

  return (
    <main className="home">
      <Hero deals={heroDeals} />

      <div className="page home-body">
        <ul className="perks">
          <li><TruckIcon /> Free shipping over ₹500</li>
          <li><ReturnIcon /> Easy returns</li>
          <li><LockIcon /> Secure checkout</li>
        </ul>

        {categories.length > 0 && (
          <Section title="Shop by category">
            <div className="category-grid">
              {categories.map((c) => (
                <Link key={c.name} to={`/search?category=${encodeURIComponent(c.name)}`} className="category-tile">
                  <div className="category-img"><img src={imageOf({ images: [{ image: c.image }] })} alt="" loading="lazy" /></div>
                  <strong>{c.name}</strong>
                  <span>{c.count} {c.count === 1 ? 'item' : 'items'}</span>
                </Link>
              ))}
            </div>
          </Section>
        )}

        <Section title="Today's Deals" to="/search?sort=discount" linkText="See all deals">
          <Products state={deals} filter={onlyDeals} scroll />
        </Section>

        <Section title="Best Sellers" to="/search?sort=bestselling">
          <Products state={best} />
        </Section>

        <Section title="Recommended for you" to="/search?sort=rating" linkText="See more">
          <Products state={top} />
        </Section>
      </div>
    </main>
  )
}
