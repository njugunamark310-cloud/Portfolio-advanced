import Chatbot from './chatbot/Chatbot'

import SaturnScene from './three/SaturnScene'
import './App.css'

const projects = [
  {
    number: '01',
    name: 'MACHINA',
    category: 'Automotive Technology',
    description:
       'An interactive automotive engineering platform exploring engines, transmissions, simulation and AI.',
    technologies: ['Three.js', 'JavaScript', 'Ollama'],
    link: 'https://github.com/njugunamark310-cloud/Machina',
    livesitelink: 'https://njugunamark310-cloud.github.io/Machina/',
  },
  {
    number: '02',
    name: 'StudyFlow',
    category: 'Productivity Application',
    description:
     'A study dashboard for organising subjects, managing tasks and tracking learning progress.',
    technologies: ['React', 'Vite', 'CSS'],
    link: 'https://github.com/njugunamark310-cloud/StudyFlow',
    livesitelink: 'https://njugunamark310-cloud.github.io/StudyFlow/',
  },
  {
    number: '03',
    name: 'Coffee R Us',
    category: 'E-commerce',
    description:
      'A coffee shopping experience with product management, filtering and an admin dashboard.',
    technologies: ['React', 'Tailwind CSS', 'React Router'],
    link: 'https://github.com/njugunamark310-cloud/coffee-r-us',
    livesitelink: 'https://coffee-r-us.vercel.app/',
  },
  {
    number: '04',
    name: 'ChipicarsKE',
    category: 'Automotive Marketplace',
    description:
      'A Kenyan vehicle marketplace for discovering, comparing and managing vehicles.',
    technologies: ['JavaScript', 'HTML', 'CSS'],
    link: 'https://github.com/njugunamark310-cloud/ChipicarsKE',
    livesitelink: 'https://njugunamark310-cloud.github.io/ChipicarsKE/',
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
        <div className="hero-content">
          <p className="eyebrow">
            SOFTWARE ENGINEER <span>.</span> CREATIVE DEVELOPER
          </p>

          <h1>
            MARK
            <br />
            NJUGUNA<span>.</span>
          </h1>

          <p className="hero-description">
            I'm driven by curiosity and enjoy building useful projects.
            I like cars, technology and creating digital experiences at the
            intersection of creativity and engineering.
          </p>

          <a href="#projects" className="explore-button">
            Explore my work <span>↓</span>
          </a>
        </div>

        <div className="saturn-container">
          <SaturnScene />
        </div>

        <div className="hero-caption">
          <span>01 / THE JOURNEY BEGINS</span>
          <span>Explore the digital universe</span>
        </div>

        <div className="scroll-indicator">
          <span />
          SCROLL TO EXPLORE
        </div>
      </section>

      <section id="about" className="about-section">
        <div className="section-heading">
          <p>01-ABOUT ME</p>
          <span>THE PERSON BEHIND THE CODE</span>
        </div>

        <div className="about-content">
          <h2>
            Curious mind.
            <br />
            <span>Builder at heart.</span>
          </h2>

          <div className="about-description">
            <p>
              I'm Mark Njuguna, a developer interested in building
              useful digital products and exploring how technology
              can solve real-world problems.
            </p>
            <p>
              My interests span web development, interactive 3D
              experiences, automotive technology and artificial
              intelligence. I enjoy learning by building and
              turning ideas into working projects.
            </p>

            <a
              href="https://github.com/njugunamark310-cloud"
              target="_blank"
              rel="noreferrer"
              className="text-link"
            >
              Explore my GitHub <span>↗</span>
            </a>
          </div>
        </div>

        <div className="about-footer">
          <span>Based in Kenya</span>
          <span>ALWAYS LEARNING · ALWAYS BUILDING</span>
        </div>
      </section>

      <section id="projects" className="projects-section">
        <div className="section-heading">
          <p>02-SELECTED WORK</p>
          <span>A COLLECTION OF THINGS I'VE BUILT</span>
        </div>

        <div className="projects-intro">
          <h2>
            ideas turned
            <br />
            <span>into reality.</span>
          </h2>
          <p>
            A selection of experiments, applications and
            products I've worked on.
          </p>
        </div>

        <div className="projects-grid">
          {projects.map((project) => (
            <article className="project-card" key={project.number}>
              <div className="project-top">
                <span>{project.number} / 05</span>
                <span>{project.category}</span>
              </div>

              <h3>{project.name}</h3>
              <p>{project.description}</p>

              <div className="project-bottom">
                <div className="tech-list">
                  {project.technologies.map((tech) => (
                    <span key={tech}>{tech}</span>
                  ))}
                </div>

                <div className="project-links">
                  <a
                    href={project.link}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`View ${project.name} on GitHub`}
                  >
                    Code ↗
                  </a>

                  <a
                    href={project.livesitelink}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Live ↗
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>

        <a
          href="https://github.com/njugunamark310-cloud"
          target="_blank"
          rel="noreferrer"
          className="all-projects-link"
        >
          View all repositories <span>↗</span>
        </a>
      </section>

      <section id="github" className="github-section">
        <div className="section-heading">
          <p>03 — OPEN SOURCE</p>
          <span>THE CODE BEHIND THE IDEAS</span>
        </div>

        <div className="github-content">
          <p className="github-eyebrow">BUILD. EXPERIMENT. SHARE.</p>

          <h2>
            Explore my
            <br />
            <span>GitHub.</span>
          </h2>

          <p className="github-description">
            Take a closer look at my projects, explore the code,
            and follow my journey as I continue building and learning.
          </p>

          <a
            href="https://github.com/njugunamark310-cloud"
            target="_blank"
            rel="noreferrer"
            className="github-button"
          >
            <span>Explore my GitHub</span>
            <span className="github-arrow">↗</span>
          </a>
        </div>
      </section>

      <section id="contact" className="contact-section">
        <div className="section-heading">
          <p>04 — CONTACT</p>
          <span>HAVE AN IDEA?</span>
        </div>

        <h2>
          Let's build
          <br />
          <span>something meaningful.</span>
        </h2>

        <a
          href="mailto:njugunamark310@gmail.com"
          className="contact-button"
        >
          Get in touch <span>↗</span>
        </a>

        <footer className="site-footer">
          <a href="#home" className="brand">MN.</a>
          <span>DESIGNED & BUILT BY MARK NJUGUNA</span>
          <a
            href="https://github.com/njugunamark310-cloud"
            target="_blank"
            rel="noreferrer"
          >
                 
          </a>
        </footer>
      </section>
          <Chatbot />
    </main>
  )
}

export default App
