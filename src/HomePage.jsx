
import { Link } from 'react-router-dom'

function HomePage() {
  return (
    <main
      style={{
        backgroundColor: '#090909',
        color: '#F5F0E7',
        minHeight: '100vh',
        fontFamily: 'Arial, sans-serif',
      }}
    >
      {/* HEADER */}
      <header
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '20px 6%',
          borderBottom: '1px solid #333',
          flexWrap: 'wrap',
          gap: '15px',
        }}
      >
        <h2 style={{ color: '#C5A66A', margin: 0 }}>
          FWNG
        </h2>

        <nav style={{ display: 'flex', gap: '22px' }}>
          <Link to="/" style={navStyle}>Home</Link>
          <Link to="/products" style={navStyle}>Shop</Link>
          <Link to="/cart" style={navStyle}>Cart</Link>
        </nav>
      </header>

      {/* BRAND BANNER */}
      <section>
        <img
          src="/images/fwng-banner.png"
          alt="Fashion World NG"
          style={{
            width: '100%',
            display: 'block',
            maxHeight: '420px',
            objectFit: 'cover',
          }}
        />
      </section>

      {/* HERO SECTION */}
      <section
        style={{
          minHeight: '480px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          textAlign: 'center',
          padding: '70px 20px',
          background:
            'linear-gradient(135deg, #090909, #201b12, #090909)',
        }}
      >
        <p
          style={{
            color: '#C5A66A',
            letterSpacing: '5px',
            fontSize: '13px',
          }}
        >
          WELCOME TO FASHION WORLD NG
        </p>

        <h1
          style={{
            color: '#F5F0E7',
            fontSize: 'clamp(35px, 6vw, 65px)',
            margin: '15px 0',
            letterSpacing: '2px',
          }}
        >
          LUXURY. STYLE. ELEGANCE.
        </h1>

        <p
          style={{
            color: '#d0c7b7',
            fontSize: '17px',
            lineHeight: 1.8,
            maxWidth: '600px',
          }}
        >
          Discover a world of timeless fashion,
          premium style and elegance.
          Find your perfect look with Fashion World NG.
        </p>

        <Link
          to="/products"
          style={{
            display: 'inline-block',
            marginTop: '30px',
            padding: '16px 42px',
            backgroundColor: '#C5A66A',
            color: '#090909',
            textDecoration: 'none',
            fontWeight: 'bold',
            letterSpacing: '2px',
            borderRadius: '4px',
          }}
        >
          SHOP NOW
        </Link>
      </section>

      {/* BRAND MESSAGE */}
      <section
        style={{
          textAlign: 'center',
          padding: '55px 20px',
          backgroundColor: '#F5F0E7',
          color: '#090909',
        }}
      >
        <h2 style={{ color: '#9B793F' }}>
          STYLE THAT SPEAKS
        </h2>

        <p style={{ maxWidth: '650px', margin: '15px auto', lineHeight: 1.8 }}>
          Fashion is more than what you wear.
          It is how you express yourself.
          Explore our collection and discover your style.
        </p>

        <Link
          to="/products"
          style={{
            color: '#9B793F',
            fontWeight: 'bold',
            textDecoration: 'none',
          }}
        >
          EXPLORE OUR COLLECTION →
        </Link>
      </section>

      {/* FOOTER */}
      <footer
        style={{
          padding: '30px 20px',
          textAlign: 'center',
          backgroundColor: '#090909',
          color: '#C5A66A',
        }}
      >
        <h3>FASHION WORLD NG</h3>
        <p style={{ fontSize: '13px', color: '#F5F0E7' }}>
          LUXURY • STYLE • ELEGANCE
        </p>
        <p style={{ fontSize: '12px', color: '#aaa' }}>
          © {new Date().getFullYear()} Fashion World NG. All rights reserved.
        </p>
      </footer>
    </main>
  )
}

const navStyle = {
  color: '#F5F0E7',
  textDecoration: 'none',
  fontSize: '14px',
}

export default HomePage
