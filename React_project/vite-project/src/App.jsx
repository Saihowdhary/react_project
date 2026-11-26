import React from 'react';
import './App.css';
import './components/Form.jsx';
import Form from './components/Form.jsx';

function MovieCard({ title, image, rating }){
  return (
    <div className="movie-card">
      <img className="movie-card-img" src={image} alt={title} />
      <div className="movie-card-rating">⭐ {rating}</div>
      <div className="movie-card-body">
        <h3 className="movie-card-title">{title}</h3>
        <p className="movie-card-sub">Action &middot; Adventure</p>
      </div>
    </div>
  )
}

const sampleMovies = [
  { title: "Galaxy Raiders", rating: "8.4", image: "https://www.bing.com/th/id/OIP.4QfcMdyG3KlfkFJDdM6oFAHaE7?w=193&h=135&c=8&rs=1&qlt=90&o=6&dpr=1.5&pid=ImgAns&rm=2" },
  { title: "Midnight Chase", rating: "7.9", image: "https://www.bing.com/th/id/OIP.4QfcMdyG3KlfkFJDdM6oFAHaE7?w=193&h=135&c=8&rs=1&qlt=90&o=6&dpr=1.5&pid=ImgAns&rm=2" },
  { title: "Silent Echo", rating: "8.1", image: "https://www.bing.com/th/id/OIP.4QfcMdyG3KlfkFJDdM6oFAHaE7?w=193&h=135&c=8&rs=1&qlt=90&o=6&dpr=1.5&pid=ImgAns&rm=2" },
  { title: "Crimson Tide 2", rating: "7.5", image: "https://www.bing.com/th/id/OIP.4QfcMdyG3KlfkFJDdM6oFAHaE7?w=193&h=135&c=8&rs=1&qlt=90&o=6&dpr=1.5&pid=ImgAns&rm=2" },
];

function SearchBar(){
  return (
    <div className="movie-search">
      <span className="movie-search-icon">🔍</span>
      <input type="text" placeholder="Search movies, shows, actors..." className="movie-search-input" />
    </div>
  )
}

function MovieHeader(){
  return (
    <header className="movie-header">
      <div className="movie-header-left">
        <span className="movie-logo">🎬 CINEVERSE</span>
        <nav className="movie-nav">
          <a href="#" className="movie-nav-link active">Home</a>
          <a href="#" className="movie-nav-link">Movies</a>
          <a href="#" className="movie-nav-link">TV Shows</a>
          <a href="#" className="movie-nav-link">My List</a>
        </nav>
      </div>
      <div className="movie-header-right">
        <SearchBar />
        <div className="movie-avatar">U</div>
      </div>
    </header>
  )
}

function App(){
  return (
    <div className="movie-app">
      <MovieHeader />
      <section className="movie-hero">
        <h1 className="movie-hero-title">Unlimited Movies, TV Shows & More</h1>
        <p className="movie-hero-sub">Watch anywhere. Cancel anytime.</p>
      </section>
      <section className="movie-section">
        <h2 className="movie-section-title">Trending Now</h2>
        <div className="movie-grid">
          {sampleMovies.map((movie) => (
            <MovieCard key={movie.title} {...movie} />
          ))}
        </div>
      </section>
    </div>
  )
}
export default App;