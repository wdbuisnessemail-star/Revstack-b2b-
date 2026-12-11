import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const dist = path.join(root, "dist");

const read = (file) =>
  fs.readFileSync(path.join(root, file), "utf8");

const tools = JSON.parse(read("data/tools.json"));
const categories = JSON.parse(read("data/categories.json"));

const csv = read("data/pseo/batch1.csv")
  .trim()
  .split(/\r?\n/);

function parseCSV(line) {
  const result = [];
  let value = "";
  let quoted = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];

    if (char === '"') {
      if (quoted && line[i + 1] === '"') {
        value += '"';
        i++;
      } else {
        quoted = !quoted;
      }
    } else if (char === "," && !quoted) {
      result.push(value);
      value = "";
    } else {
      value += char;
    }
  }

  result.push(value);
  return result;
}

const headers = parseCSV(csv.shift());

const pages = csv.map(line => {
  const values = parseCSV(line);

  return Object.fromEntries(
    headers.map((header, i) => [
      header,
      values[i] || ""
    ])
  );
});

if (pages.length !== 150) {
  throw new Error(
    `Expected 150 SEO pages, found ${pages.length}`
  );
}

const slugs = new Set();

for (const page of pages) {
  if (!page.slug || slugs.has(page.slug)) {
    throw new Error(`Duplicate or missing slug: ${page.slug}`);
  }

  slugs.add(page.slug);
}

fs.rmSync(dist, {
  recursive: true,
  force: true
});

fs.mkdirSync(dist, {
  recursive: true
});

fs.writeFileSync(
  path.join(dist, "assets.css"),
  read("src/styles.css")
);

fs.writeFileSync(
  path.join(dist, "assets.js"),
  read("src/main.js")
);

fs.cpSync(
  path.join(root, "public"),
  dist,
  { recursive: true }
);

function escapeHTML(value) {
  return String(value || "").replace(
    /[&<>"]/g,
    char => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;"
    })[char]
  );
}

function link(url, text) {
  return `<a href="${url}">${text}</a>`;
}

function layout(title, description, body) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHTML(title)} | NORDMEX</title>
<meta name="description" content="${escapeHTML(description)}">
<link rel="icon" href="/favicon.svg">
<link rel="stylesheet" href="/assets.css">
</head>
<body>

<header>
<div class="container nav">
<a class="brand" href="/">
<img src="/logo.svg" alt="">
NORDMEX
</a>

<nav class="navlinks">
${link("/#tools", "Tools")}
${link("/#categories", "Categories")}
${link("/about/", "About")}
${link("/faq/", "FAQ")}
${link("/contact/", "Contact")}
</nav>

<a class="nav-cta" href="/#tools">Explore tools</a>
</div>
</header>

${body}

<footer>
<div class="container">
<div class="footer-grid">

<div>
<a class="brand" href="/" style="color:white">
NORDMEX
</a>
<p>Smart Tools. Simple Solutions.</p>
</div>

<div>
<h4>Explore</h4>
${link("/#tools", "All Tools")}
${link("/faq/", "FAQ")}
</div>

<div>
<h4>Information</h4>
${link("/about/", "About")}
${link("/terms/", "Terms")}
${link("/privacy-policy/", "Privacy")}
${link("/disclaimer/", "Disclaimer")}
${link("/contact/", "Contact")}
</div>

</div>

<div class="copyright">
© ${new Date().getFullYear()} NORDMEX. All rights reserved.
</div>

</div>
</footer>

<script src="/assets.js" defer></script>
</body>
</html>`;
}

function createPage(route, content) {
  const file = path.join(dist, route);

  fs.mkdirSync(path.dirname(file), {
    recursive: true
  });

  fs.writeFileSync(file, content);
}

/* HOMEPAGE */

const categoryCards = categories.map(category => `
<a class="category"
href="/category/${category.slug}/">

<div class="icon">✦</div>

<h3>${escapeHTML(category.name)}</h3>

<p>${escapeHTML(category.description)}</p>

</a>
`).join("");

const toolCards = tools.map(tool => `
<article class="tool-card" data-searchable>

<span class="tag">
${escapeHTML(tool.category)}
</span>

<h3>${escapeHTML(tool.name)}</h3>

<p>${escapeHTML(tool.description)}</p>

<a class="more"
href="/tools/${tool.slug}/">
Open tool →
</a>

</article>
`).join("");

const homepage = `
<main>

<section class="hero">
<div class="container hero-grid">

<div>

<div class="eyebrow">
SMART TOOLS. SIMPLE SOLUTIONS.
</div>

<h1>
Everyday tools.<br>
Made simple.
</h1>

<p>
Get more done with fast, practical online tools.
No complicated setup — just simple solutions
for everyday work.
</p>

<form class="search" onsubmit="return false">

<input
data-tool-search
placeholder="Search calculators, converters, PDF tools..."
>

<button type="button"
onclick="location.href='#tools'">
Find a tool
</button>

</form>

</div>

<div class="hero-art">

<div class="device">

<div class="device-top"></div>

<div class="device-card">
<b>Tools that just work</b>
<span>Simple · Fast · Useful</span>
</div>

<div class="device-card">
<b>14 helpful tools</b>
<span>Calculators, text, PDF and more</span>
</div>

</div>

<div class="floating float-a">
✦ Simple solutions
</div>

<div class="floating float-b">
✓ Free to use
</div>

</div>
</div>
</section>

<section class="section alt" id="categories">

<div class="container">

<div class="section-head">
<div>
<h2>Explore by category</h2>
<p>Find the right tool for your task.</p>
</div>
</div>

<div class="grid">
${categoryCards}
</div>

</div>
</section>

<section class="section" id="tools">

<div class="container">

<div class="section-head">
<div>
<h2>Popular tools</h2>
<p>Useful tools, ready whenever you need them.</p>
</div>
</div>

<div class="grid">
${toolCards}
</div>

</div>
</section>

</main>
`;

createPage(
  "index.html",
  layout(
    "Online Tools",
    "Simple online calculators, converters, text tools and PDF utilities.",
    homepage
  )
);

/* TOOL PAGES */

const toolForms = {
  "percentage-calculator": `
<label>Percentage (%)</label>
<input name="a" type="number" value="20">

<label>Number</label>
<input name="b" type="number" value="150">
`,

  "discount-calculator": `
<label>Original price</label>
<input name="a" type="number" value="100">

<label>Discount (%)</label>
<input name="b" type="number" value="15">
`,

  "word-counter": `
<label>Your text</label>
<textarea name="text" rows="7"></textarea>
`,

  "case-converter": `
<label>Your text</label>
<textarea name="text" rows="5"></textarea>

<label>Conversion</label>
<select name="mode">
<option value="upper">UPPERCASE</option>
<option value="lower">lowercase</option>
<option value="title">Title Case</option>
<option value="sentence">Sentence case</option>
</select>
`,

  "space-cleaner": `
<label>Your text</label>
<textarea name="text" rows="6"></textarea>
`,

  "age-calculator": `
<label>Date of birth</label>
<input name="date" type="date">
`,

  "date-difference": `
<label>Start date</label>
<input name="date1" type="date">

<label>End date</label>
<input name="date2" type="date">
`,

  "reading-time": `
<label>Your text</label>
<textarea name="text" rows="6"></textarea>
`,

  "length-converter": `
<label>Value</label>
<input name="a" type="number" value="100">

<label>From</label>
<select name="from">
<option>cm</option>
<option>m</option>
<option>km</option>
<option>in</option>
<option>ft</option>
</select>

<label>To</label>
<select name="to">
<option>in</option>
<option>cm</option>
<option>m</option>
<option>km</option>
<option>ft</option>
</select>
`,

  "weight-converter": `
<label>Value</label>
<input name="a" type="number" value="1">

<label>From</label>
<select name="from">
<option>kg</option>
<option>g</option>
<option>lb</option>
<option>oz</option>
</select>

<label>To</label>
<select name="to">
<option>lb</option>
<option>kg</option>
<option>g</option>
<option>oz</option>
</select>
`,

  "temperature-converter": `
<label>Value</label>
<input name="a" type="number" value="25">

<label>From</label>
<select name="from">
<option>C</option>
<option>F</option>
<option>K</option>
</select>

<label>To</label>
<select name="to">
<option>F</option>
<option>C</option>
<option>K</option>
</select>
`,

  "salary-converter": `
<label>Pay amount</label>
<input name="a" type="number" value="25">

<label>Pay period</label>
<select name="period">
<option value="hour">Hourly</option>
<option value="week">Weekly</option>
<option value="month">Monthly</option>
<option value="year">Yearly</option>
</select>
`,

  "overtime-calculator": `
<label>Hourly rate</label>
<input name="a" type="number" value="20">

<label>Overtime hours</label>
<input name="b" type="number" value="5">
`,

  "pdf-merge": `
<label>Select PDF files</label>
<input
data-pdf-files
type="file"
accept="application/pdf"
multiple
>
`
};

for (const tool of tools) {
  const body = `
<section class="page-hero">
<div class="container">
<h1>${escapeHTML(tool.name)}</h1>
<p>${escapeHTML(tool.description)}</p>
</div>
</section>

<section class="container content">

<div class="tool-layout">

<form class="tool-panel"
data-tool-form
data-tool="${tool.slug}">

${toolForms[tool.slug] || ""}

<button class="button" type="submit">
Calculate / Convert
</button>

<div class="result" data-result>
Your result will appear here.
</div>

</form>

<aside class="tool-note">
<b>How to use this tool</b>
<p>
Enter your values and select the action button.
Your result will appear in the result box.
</p>
</aside>

</div>
</section>
`;

  createPage(
    `tools/${tool.slug}/index.html`,
    layout(tool.name, tool.description, body)
  );
}

/* CATEGORY PAGES */

for (const category of categories) {
  const categoryTools = tools.filter(
    tool => tool.category === category.slug
  );

  const cards = categoryTools.map(tool => `
<article class="tool-card">
<h3>${escapeHTML(tool.name)}</h3>
<p>${escapeHTML(tool.description)}</p>
<a class="more" href="/tools/${tool.slug}/">
Open tool →
</a>
</article>
`).join("");

  createPage(
    `category/${category.slug}/index.html`,
    layout(
      category.name,
      category.description,
      `
<section class="page-hero">
<div class="container">
<h1>${escapeHTML(category.name)}</h1>
<p>${escapeHTML(category.description)}</p>
</div>
</section>

<section class="container section">
<div class="grid">${cards}</div>
</section>
`
    )
  );
}

/* INFORMATION PAGES */

const information = {
  "about": {
    title: "About NORDMEX",
    text: "NORDMEX provides practical online tools designed to make everyday digital tasks easier. Our collection includes calculators, text utilities, converters and document tools. We aim to provide straightforward experiences across phones, tablets and desktop devices."
  },

  "faq": {
    title: "Frequently Asked Questions",
    text: "NORDMEX offers useful browser-based tools. Many tools can be used without creating an account. The website is designed for mobile and desktop devices. Results should be checked independently before being used for important decisions."
  },

  "terms": {
    title: "Terms and Conditions",
    text: "By using NORDMEX, you agree to use the website lawfully and responsibly. Tools and content are provided for general informational and productivity purposes. You are responsible for checking results before relying on them. We may update, modify or discontinue features. Nothing in these terms excludes rights that cannot legally be excluded under applicable law."
  },

  "privacy-policy": {
    title: "Privacy Policy",
    text: "NORDMEX aims to collect only information necessary to operate the website and respond to enquiries. Technical hosting logs may include browser and request information. Contact form details may be processed by the website operator and email delivery provider. Do not submit passwords, payment details or sensitive personal information. This policy must be reviewed against the services actually enabled on the live website."
  },

  "disclaimer": {
    title: "Disclaimer",
    text: "NORDMEX tools and articles are provided for general informational purposes. Outputs may depend on user inputs, assumptions, rounding and other factors. Check important calculations independently. The tools are not a substitute for professional financial, legal, medical or other specialist advice. Use the website at your own discretion, subject to rights that cannot be excluded by law."
  }
};

for (const [slug, page] of Object.entries(information)) {
  createPage(
    `${slug}/index.html`,
    layout(
      page.title,
      page.text,
      `
<section class="page-hero">
<div class="container">
<h1>${page.title}</h1>
</div>
</section>

<article class="container content">
<h2>${page.title}</h2>
<p>${page.text}</p>
</article>
`
    )
  );
}

/* CONTACT PAGE */

createPage(
  "contact/index.html",
  layout(
    "Contact",
    "Contact NORDMEX",
    `
<section class="page-hero">
<div class="container">
<h1>Contact NORDMEX</h1>
<p>Send us your questions and feedback.</p>
</div>
</section>

<section class="container content">

<form class="tool-panel"
method="POST"
action="/api/contact">

<label>Your name</label>
<input name="name" required maxlength="100">

<label>Your email</label>
<input name="email" type="email" required maxlength="200">

<label>Message</label>
<textarea name="message" rows="6" required maxlength="5000"></textarea>

<button class="button" type="submit">
Send message
</button>

</form>

</section>
`
  )
);

/* 150 PROGRAMMATIC SEO PAGES */

for (const page of pages) {
  const relatedTool = tools.find(
    tool => tool.name.toLowerCase() ===
    page.tool_name.toLowerCase()
  );

  const toolLink = relatedTool
    ? `/tools/${relatedTool.slug}/`
    : "/#tools";

  const body = `
<section class="page-hero">
<div class="container">
<h1>${escapeHTML(page.title)}</h1>
<p>Practical guidance from NORDMEX.</p>
</div>
</section>

<article class="container content">

<p>${escapeHTML(page.meta_description)}</p>

<h2>What this guide covers</h2>

<p>
This guide explains the main ideas, methods and practical
considerations related to ${escapeHTML(page.title)}.
</p>

<h2>How to approach it</h2>

<ol>
<li>Identify the information you already have.</li>
<li>Choose the correct method for your situation.</li>
<li>Enter your values carefully.</li>
<li>Review and verify your result.</li>
</ol>

<h2>Helpful example</h2>

<p>
Start with a simple example. Keep your units consistent
and avoid rounding too early.
</p>

<h2>Related NORDMEX tool</h2>

<p>
<a href="${toolLink}">Open the related tool →</a>
</p>

<h2>Frequently asked question</h2>

<p>
Always verify important results before using them
for financial, legal or business decisions.
</p>

</article>
`;

  createPage(
    `guides/${page.slug}/index.html`,
    layout(page.title, page.meta_description, body)
  );
}

/* SITEMAP */

const urls = [
  "/",
  "/about/",
  "/faq/",
  "/terms/",
  "/privacy-policy/",
  "/disclaimer/",
  "/contact/",
  ...tools.map(t => `/tools/${t.slug}/`),
  ...categories.map(c => `/category/${c.slug}/`),
  ...pages.map(p => `/guides/${p.slug}/`)
];

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(url => `
<url>
<loc>https://example.com${url}</loc>
</url>
`).join("")}
</urlset>`;

fs.writeFileSync(
  path.join(dist, "sitemap.xml"),
  sitemap
);

fs.writeFileSync(
  path.join(dist, "robots.txt"),
  "User-agent: *\nAllow: /\nSitemap: https://example.com/sitemap.xml\n"
);

console.log(
  `NORDMEX build complete: ${urls.length} pages generated.`
);
