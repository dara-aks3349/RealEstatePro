import Header from '../components/layout/Header'
import Footer from '../components/layout/Footer'
import useStore from '../store/useStore'
import PropertyCard from '../components/ui/PropertyCard'
import { Link } from 'react-router-dom'

function FavoritesPage() {
  const properties = useStore((state) => state.properties)
  const favorites = useStore((state) => state.favorites)

  const favProperties = properties.filter((p) => favorites.includes(p.id))

  if (favProperties.length === 0) {
    return (
      <>
        <Header />
        <div className="favorites-page">
          <div className="container">
            <div className="empty-state">
              <div className="empty-state-icon">❤️</div>
              <h2 className="empty-state-title">Избранное пусто</h2>
              <p className="empty-state-text">
                Добавляйте понравившиеся объекты в избранное,<br />
                чтобы не потерять их и вернуться позже.
              </p>
              <Link to="/catalog" className="empty-state-link">
                Перейти в каталог
              </Link>
            </div>
          </div>
        </div>
        <Footer />
      </>
    )
  }

  return (
    <>
      <Header />
      <div className="favorites-page">
        <div className="container">
          <h1>Избранное</h1>
          <div className="products-grid">
            {favProperties.map((p) => (
              <PropertyCard key={p.id} property={p} />
            ))}
          </div>
        </div>
      </div>
      <Footer />
    </>
  )
}

export default FavoritesPage