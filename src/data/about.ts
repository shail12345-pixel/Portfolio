// Shown on the classic site and on the cards in the drum room

export const BIO = [
  "I'm a sophomore at Morris Hills High School in New Jersey, and I like building things people actually use. Most of what I'm into sits where computer science, cybersecurity, and economics meet.",
  "I code in Java, C++, and Python, and I've built web apps with React and TypeScript. I care about design too. If a tool is ugly or confusing, nobody uses it, no matter how good the code is.",
  'Off the screen, I ski, play drums, and travel whenever I get the chance.',
  "If you're building something interesting, I'd love to hear about it.",
]

export const FACTS = [
  ['Based in', 'New Jersey'],
  ['School', 'Morris Hills HS, Class of 2029'],
  ['Currently', 'CyberPatriot season + building this site'],
  ['Open to', 'Summer programs, research, internships'],
]

// Logos come from Devicon, a free library of programming logos
export const SKILLS = [
  { name: 'Java', icon: 'java' },
  { name: 'C++', icon: 'cplusplus' },
  { name: 'Python', icon: 'python' },
  { name: 'HTML', icon: 'html5' },
  { name: 'CSS', icon: 'css3' },
  { name: 'React', icon: 'react' },
  { name: 'TypeScript', icon: 'typescript' },
  { name: 'Tailwind', icon: 'tailwindcss' },
  { name: 'Supabase', icon: 'supabase' },
  { name: 'Git', icon: 'git' },
  { name: 'Linux', icon: 'linux' },
]

export const iconUrl = (icon: string) =>
  `https://cdn.jsdelivr.net/npm/devicon@2.16.0/icons/${icon}/${icon}-original.svg`
