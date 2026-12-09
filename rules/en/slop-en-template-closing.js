// Template closings (NW en.md: In conclusion / strike the balance / only time will tell)
import { dictionaryRule } from "../../lib/common.js";
export default dictionaryRule([
  { id: "in-conclusion", re: /^(In conclusion|To (sum|wrap) (it )?up|In summary|All in all|Overall|To summarize),/i, message: "summary closing" },
  { id: "hope", re: /\b(I hope (this|you found)|Hopefully,? this (article|post|guide)|Happy (coding|hacking)!?|Thanks for reading|Feel free to (reach out|leave a comment)|Let me know in the comments)\b/i, message: "template sign-off" },
  { id: "give-it-a-try", re: /\b(give it a (try|shot)|try it (out )?(yourself|today))\b/i, message: "template call to action" },
]);
