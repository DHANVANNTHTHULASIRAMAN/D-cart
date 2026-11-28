import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { SearchIcon } from './Icons'
import { useStore } from '../context/useStore'

export default function Search() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const { categories } = useStore()
  const [keyword, setKeyword] = useState(params.get('keyword') || '')
  const [category, setCategory] = useState(params.get('category') || 'All')

  function submit(e) {
    e.preventDefault()
    const qs = new URLSearchParams()
    if (keyword.trim()) qs.set('keyword', keyword.trim())
    if (category !== 'All') qs.set('category', category)
    navigate(`/search${qs.toString() ? `?${qs}` : ''}`)
  }

  return (
    <form className="search" role="search" onSubmit={submit}>
      <select
        className="search-category"
        aria-label="Search category"
        value={category}
        onChange={(e) => setCategory(e.target.value)}
      >
        <option value="All">All</option>
        {categories.map((c) => (
          <option key={c.name} value={c.name}>{c.name}</option>
        ))}
      </select>
      <input
        type="search"
        className="search-input"
        placeholder="Search Dcart"
        aria-label="Search products"
        value={keyword}
        onChange={(e) => setKeyword(e.target.value)}
      />
      <button type="submit" className="search-btn" aria-label="Search">
        <SearchIcon />
      </button>
    </form>
  )
}
