import fs from 'fs';

const html = fs.readFileSync('dfcc.html', 'utf-8');

const regex = /"title":"([^"]+)","content":({[^}]+})/g;
let match;
const rates = [];

while ((match = regex.exec(html)) !== null) {
  try {
    const title = match[1];
    const content = JSON.parse(match[2]);
    if (content.time_period && (content.aer || content.annual || content.monthly || content.at_maturity)) {
      rates.push({ title, content });
    }
  } catch (e) {
    // console.log("JSON parse error for snippet");
  }
}

console.log(JSON.stringify(rates, null, 2));
