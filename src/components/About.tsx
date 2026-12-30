import { useEffect, useRef } from 'react'
import type { CSSProperties } from 'react'
import { BIO, FACTS, SKILLS, iconUrl } from '../data/about'

function About() {
  const sectionRef = useRef<HTMLElement>(null)

  // Start the word-by-word reveal the first time the section scrolls into view
  useEffect(() => {
    const section = sectionRef.current
    if (!section) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          section.classList.add('is-visible')
          observer.disconnect()
        }
      },
      { threshold: 0.2 },
    )

    observer.observe(section)
    return () => observer.disconnect()
  }, [])

  let wordIndex = 0 // counts words across all paragraphs so they light up in order

  return (
    <section className="section section-wide about" id="about" ref={sectionRef}>
      <p className="section-label">Who I am</p>
      <h2 className="section-title">About</h2>

      <div className="about-grid">
        <div className="about-photo-frame">
          <img className="about-photo" src="/about/me.jpg" alt="Sahil Indoria" />
        </div>

        <div>
          {BIO.map((paragraph, p) => (
            <p className="about-p" key={p}>
              {paragraph.split(' ').map((word, w) => {
                const i = wordIndex++
                return (
                  <span className="word" key={w} style={{ '--i': i } as CSSProperties}>
                    {word}{' '}
                  </span>
                )
              })}
            </p>
          ))}

          <dl className="facts">
            {FACTS.map(([label, value]) => (
              <div className="fact" key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      <h3 className="about-sub">Tools I use</h3>
      <ul className="skills">
        {SKILLS.map((skill) => (
          <li className="skill" key={skill.name}>
            <img src={iconUrl(skill.icon)} alt="" />
            <span className="skill-name">{skill.name}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default About