// Latinate verb inflation (NW en.md: utilize / leverage / facilitate -> use / use / help). utilize is autofixed.
import { dictionaryRule } from "../../lib/common.js";
const USE = { utilize: "use", utilizes: "uses", utilized: "used", utilizing: "using", utilise: "use", utilises: "uses", utilised: "used", utilising: "using" };
const keepCase = (src, dst) => (src[0] === src[0].toUpperCase() ? dst[0].toUpperCase() + dst.slice(1) : dst);
export default dictionaryRule([
  { id: "utilize", re: /\butili[sz](e|es|ed|ing)\b/i, message: "use \"use\"", fix: (m) => keepCase(m, USE[m.toLowerCase()]) },
  { id: "corporate", re: /\b(leverag\w+|facilitat\w+|streamlin\w+|spearhead\w*|operationaliz\w+|actualiz\w+|optimiz\w+ your)\b/i, message: "corporate verb" },
]);
