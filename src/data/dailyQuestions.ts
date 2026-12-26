import type { StartedMemory } from '../utils/startLinks';

// One question a day, in the spirit of the guides in public/.
const QUESTIONS: [string, StartedMemory['category'], string][] = [
  ['What did your house sound like in the morning?', 'Wisdom', 'Grandparents'],
  ['What were you known for in your family?', 'Wisdom', 'Grandparents'],
  ['What was the first money that was yours, and what did you do with it?', 'Milestone', 'Grandparents'],
  ['Which dish does everyone ask you to make, and who taught you?', 'Heirloom Recipe', 'Grandparents'],
  ["What did your mother's kitchen smell like?", 'Wisdom', 'Grandparents'],
  ['Where did you go when you wanted to be alone?', 'Wisdom', 'Parents'],
  ['Who helped you when things were hard?', 'Wisdom', 'Parents'],
  ['How did you two meet?', 'Milestone', 'Parents'],
  ['What did you want to be before you were anything else?', 'Wisdom', 'Parents'],
  ['Which tradition did our family make up?', 'Tradition', 'Current Gen'],
  ["What was your grandmother's full name, and what did people call her?", 'Milestone', 'Grandparents'],
  ['What was your first job, and what did it teach you?', 'Achievement', 'Grandparents'],
  ['What is the best advice you ignored?', 'Wisdom', 'Parents'],
  ['Where did the family live before you were born, and why did they leave?', 'Milestone', 'Grandparents'],
  ['What did you argue about at the dinner table?', 'Wisdom', 'Parents'],
  ['Which family story does everyone tell differently?', 'Tradition', 'Current Gen'],
  ['What are you proud of that nobody ever asks about?', 'Achievement', 'Grandparents'],
  ['What did a holiday look like when you were seven?', 'Tradition', 'Grandparents'],
  ['Who taught you to drive, and how did it go?', 'Milestone', 'Parents'],
  ['Which song takes you straight back, and to where?', 'Wisdom', 'Parents'],
  ['What did you do on the day I was born?', 'Milestone', 'Parents'],
  ['What have you kept the longest, and why?', 'Wisdom', 'Grandparents'],
  ['Who in the family do I remind you of?', 'Wisdom', 'Grandparents'],
  ['What was the first place of your own like?', 'Milestone', 'Parents'],
  ['Which sayings did your parents repeat?', 'Wisdom', 'Grandparents'],
  ['What did you get in trouble for?', 'Wisdom', 'Parents'],
  ['Who was your best friend at ten, and where are they now?', 'Wisdom', 'Grandparents'],
  ['What would you cook if everyone were coming home tonight?', 'Heirloom Recipe', 'Parents'],
  ['What changed the most in your lifetime?', 'Wisdom', 'Grandparents'],
  ['What made this week worth remembering?', 'Milestone', 'Current Gen'],
  ['What do you hope the family still does in fifty years?', 'Tradition', 'Grandparents'],
];

// The same question all day, and a different one tomorrow. `today` is the
// visitor's date, such as "2026-12-26".
export function questionFor(today: string): StartedMemory {
  const days = Math.floor(Date.parse(`${today}T00:00:00Z`) / 86400000);
  const [title, category, generation] = QUESTIONS[days % QUESTIONS.length];
  return { title, category, generation };
}
