// English helpers shared by rules/en.
export const words = (s) => s.match(/[A-Za-z][A-Za-z'’-]*/g) || [];
export const FIRST_PERSON_EN = /\b(I|I'm|I've|I'd|my|me|we|we're|we've|our|us)\b/;
export const EXPERIENCE_EN = /\b(I|we) (tried|ran|found|noticed|measured|switched|moved|broke|fixed|wrote|built|spent|learned|realized|hit|got|saw|ended up|gave up)\b|\bturned out\b|\bit (broke|failed|crashed)\b/i;
// Capitalised phrase that is not sentence-initial, not "I", and not a 2-3 letter generic acronym (API/URL/SQL).
// Consecutive capitalised tokens (e.g. Title Case) count as one phrase.
export function properNouns(sentence) {
  const ws = sentence.trim().split(/\s+/).slice(1);
  let count = 0;
  let prevCap = false;
  for (const raw of ws) {
    const clean = raw.replace(/^[^A-Za-z0-9]+|[^A-Za-z0-9'.+-]+$/g, "");
    const isCap = /^[A-Z][A-Za-z0-9.+-]+$/.test(clean)
      && !/^(I|I'm|I've|I'd|I'll)$/.test(clean)
      && !/^[A-Z]{2,3}$/.test(clean);
    if (isCap && !prevCap) count++;
    prevCap = isCap;
  }
  return count;
}
