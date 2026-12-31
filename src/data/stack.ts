import { SKILLS } from './about'

/** Each tool's usual color, for its sticker and its place on the card */
export const TOOL_COLORS: Record<string, string> = {
  React: '#5CC8E8',
  TypeScript: '#3473BF',
  Python: '#F2C94C',
  Java: '#D9603B',
  'C++': '#2A5C9A',
  Supabase: '#3FBF86',
  Tailwind: '#35B3C9',
  Git: '#E4552F',
  Linux: '#ECE6DA',
  HTML: '#DE6A3C',
  CSS: '#4B79D1',
}

export const TOOLS = SKILLS.map(({ name }) => ({ name, color: TOOL_COLORS[name] }))
