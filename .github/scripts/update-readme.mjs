// Refreshes the "Microsoft certified" and "Latest writing" sections of README.md from the portfolio's /site.json.
// Plain Node 20+, no dependencies. SITE_URL can point at a local copy for testing.
import { readFileSync, writeFileSync } from "node:fs";

const base = process.env.SITE_URL || "https://srs014.github.io";
const res = await fetch(`${base}/site.json`);
if (!res.ok) { console.error(`site.json: HTTP ${res.status}. README left unchanged.`); process.exit(0); }
const data = await res.json();

const fmt = (iso) => new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const credentials = [
  `**${data.credentials.active} active Microsoft certifications**, ${data.credentials.expert.length} at Expert level, and ${data.credentials.appliedSkills} Applied Skills.`,
  "",
  ...data.credentials.expert.map((c) => `- [${c.name}](${c.url}) (${c.exam}, valid until ${c.expires})`),
  "",
  `[See all certifications](${data.url}/certifications/)`,
].join("\n");
const posts = data.writing.slice(0, 5).map((w) => `- [${w.title}](${w.url}) · ${fmt(w.date)}`).join("\n") || "_New posts appear here._";

const swap = (text, tag, body) => {
  const re = new RegExp(`(<!-- ${tag}:START -->)[\\s\\S]*?(<!-- ${tag}:END -->)`);
  if (!re.test(text)) throw new Error(`Marker ${tag} not found in README.md`);
  return text.replace(re, `$1\n${body}\n$2`);
};
const before = readFileSync("README.md", "utf8");
const after = swap(swap(before, "CREDENTIALS", credentials), "POSTS", posts);
if (after !== before) { writeFileSync("README.md", after); console.log("README.md updated"); } else console.log("No change");
