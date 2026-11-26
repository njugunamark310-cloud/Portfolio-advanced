
import SaturnScene from './three/SaturnScene'
import './App.css'
import { link } from 'motion/react-client'
import { number } from 'motion'

const projects = [
  {
    number: '01',
    name: 'MACHINA',
    cartegory: 'Automotive Technology',
    description:
       'An interactive automotive engineering platform exploring engines, transmissions, simulation and AI.',
    technologies: ['Three.js', 'JavaScript', 'Ollama'],
    link: 'https://github.com/njugunamark310-cloud/Machina',
    livesitelink: 'https://njugunamark310-cloud.github.io/Machina/',

  },
  {
    number: '02',
    name: 'StudyFlow',
    cartegory: 'Productivity Application',
    description:
     'A study dashboard for organising subjects, managing tasks and tracking learning progress.',  
    technologies: ['React', 'Vite', 'CSS'],
    link:  'https://github.com/njugunamark310-cloud/StudyFlow',
    livesitelink: 'https://njugunamark310-cloud.github.io/StudyFlow/',
  },
  {
    number: '03',
    name: "Cofee R Us",
    cartegory: 'E-commerce',
    description:
      'A coffee shopping experience with product management, filtering and an admin dashboard.',
    technologies:  ['React', 'Tailwind CSS', 'React Router'],
    link: 'https://github.com/njugunamark310-cloud/coffee-r-us',
    livesitelink: 'https://coffee-r-us.vercel.app/',
  },
  {
    number: '04',
    name: 'ChipicarsKE',
    cartegory: 'Automotive Marketplace',
    description:
      'A Kenyan vehicle marketplace for discovering, comparing and managing vehicles.',
    technologies: ['JavaScript', 'HTML', 'CSS'],
    link: 'https://github.com/njugunamark310-cloud/ChipicarsKE',
    livesitelink: ' https://njugunamark310-cloud.github.io/ChipicarsKE/',
  },
  {
  number: '05',
  name: 'BMW',
  category: 'Automotive Showcase',
  description:
    'A BMW-focused digital experience exploring automotive design, performance and engineering.',
  technologies: ['HTML', 'CSS', 'JavaScript'],
  link: 'https://github.com/njugunamark310-cloud/German-Timeless-designs',
  livesitelink: 'https://njugunamark310-cloud.github.io/German-Timeless-designs/',
},
]

function App() {
  return (
    <main className="portfolio">
      <nav className="navbar">
        <a href="#home" className="brand">MN</a>

        <div className="nav-links">
          <a href="#about">About</a>
          <a href="#projects">Projects</a>
          <a href="#contact">Contact</a>
        </div>

        <a href="#contact" className="nav-button">
          Let's talk <span></span>
        </a>
      </nav>

      <section id="home" className="hero-section">
        
      </section>
    </main>
  )
}