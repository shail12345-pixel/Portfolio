import { projects } from '../data/projects'
import { ExternalLink } from './links'
import { isTouch } from './quality'

type ProjectsCardProps = {
  /** The one on the monitor */
  current: number
  onChange: (index: number) => void
}

/** The list of projects, which works as a remote control for the monitor */
export default function ProjectsCard({ current, onChange }: ProjectsCardProps) {
  const { name, status, description, tech, link, github } = projects[current]
  const step = (by: number) => onChange((current + by + projects.length) % projects.length)

  return (
    <>
      <ul className="dk-list dk-project-list">
        {projects.map((project, i) => (
          <li key={project.name}>
            <button
              className="dk-item"
              data-current={i === current || undefined}
              aria-pressed={i === current}
              onClick={() => onChange(i)}
            >
              {project.name}
            </button>
          </li>
        ))}
      </ul>
      <div className="dk-flip">
        <button onClick={() => step(-1)} aria-label="Previous project">
          <Arrow />
        </button>
        <button onClick={() => step(1)} aria-label="Next project">
          <Arrow flipped />
        </button>
        <span>
          {current + 1} of {projects.length}
          {!isTouch && ', or use the arrow keys'}
        </span>
      </div>
      <div className="dk-project" aria-live="polite">
        <h3>
          {name} <span>{status}</span>
        </h3>
        <p>{description}</p>
        <p className="dk-tech">{tech.join(', ')}</p>
        {link && <ExternalLink href={link}>Visit {name}</ExternalLink>}
        {github && <ExternalLink href={github}>See the code for {name}</ExternalLink>}
      </div>
    </>
  )
}

function Arrow({ flipped = false }: { flipped?: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      style={flipped ? { rotate: '180deg' } : undefined}
    >
      <path d="M19 12H5m6-6-6 6 6 6" />
    </svg>
  )
}
