const skillBank = [
  "javascript",
  "typescript",
  "react",
  "next.js",
  "node",
  "express",
  "python",
  "fastapi",
  "flask",
  "postgresql",
  "mysql",
  "mongodb",
  "sql",
  "rest api",
  "graphql",
  "authentication",
  "jwt",
  "docker",
  "aws",
  "testing",
  "jest",
  "cypress",
  "git",
  "ci/cd",
  "tailwind",
  "responsive design",
  "accessibility",
  "openai api",
  "data visualization",
  "redux",
];

const skillCategories = {
  Frontend: ["javascript", "typescript", "react", "next.js", "redux", "tailwind", "responsive design", "accessibility"],
  Backend: ["node", "express", "python", "fastapi", "flask", "rest api", "graphql", "authentication", "jwt"],
  Database: ["postgresql", "mysql", "mongodb", "sql"],
  Delivery: ["docker", "aws", "testing", "jest", "cypress", "git", "ci/cd"],
  AI: ["openai api", "data visualization"],
};

const baseResume = `Full Stack Developer with experience building responsive web applications using JavaScript, React, Python, Flask, SQL, and REST APIs.
Created authentication workflows with JWT, designed PostgreSQL schemas, and built dashboards with data visualization.
Comfortable with Git, testing fundamentals, responsive design, and deploying projects with Docker.`;

const presets = {
  fullstack: {
    resume: baseResume,
    job: `We are hiring a Junior Full Stack Developer to build customer-facing SaaS features.
Requirements: JavaScript, TypeScript, React, Node, Express, PostgreSQL, REST API design, authentication, testing, Git, Docker, CI/CD, and strong responsive design skills.
Nice to have: OpenAI API experience, accessibility, and dashboard data visualization.`,
  },
  frontend: {
    resume: `${baseResume}
Built component-based interfaces with React, Tailwind, responsive design, and dashboard data visualization.`,
    job: `Frontend Developer needed for a product team building modern web dashboards.
Requirements: JavaScript, TypeScript, React, Next.js, Redux, Tailwind, accessibility, responsive design, testing, Jest, Cypress, Git, and REST API integration.`,
  },
  backend: {
    resume: `${baseResume}
Designed REST API endpoints, authentication flows, SQL queries, and database-backed features with Flask and PostgreSQL.`,
    job: `Backend Developer needed to build reliable APIs and data services.
Requirements: Python, FastAPI, Flask, Node, Express, PostgreSQL, SQL, REST API design, authentication, JWT, Docker, AWS, testing, CI/CD, and Git.`,
  },
  ai: {
    resume: `${baseResume}
Created a resume matching prototype with JavaScript logic and dashboard data visualization for job search workflows.`,
    job: `AI Product Developer needed to build intelligent workflow tools.
Requirements: JavaScript, React, Python, FastAPI, PostgreSQL, OpenAI API, authentication, REST API design, data visualization, testing, Docker, Git, and responsive design.`,
  },
};

const resumeInput = document.querySelector("#resumeInput");
const jobInput = document.querySelector("#jobInput");
const matchForm = document.querySelector("#matchForm");
const loadSampleBtn = document.querySelector("#loadSampleBtn");
const clearBtn = document.querySelector("#clearBtn");
const presetButtons = document.querySelectorAll("[data-preset]");
const scoreValue = document.querySelector("#scoreValue");
const scorePercent = document.querySelector("#scorePercent");
const scoreRing = document.querySelector("#scoreRing");
const matchedSkills = document.querySelector("#matchedSkills");
const missingSkills = document.querySelector("#missingSkills");
const matchedCount = document.querySelector("#matchedCount");
const missingCount = document.querySelector("#missingCount");
const suggestions = document.querySelector("#suggestions");
const averageMatch = document.querySelector("#averageMatch");
const topGap = document.querySelector("#topGap");
const summaryText = document.querySelector("#summaryText");
const categoryList = document.querySelector("#categoryList");
const categoryCount = document.querySelector("#categoryCount");

function normalize(text) {
  return text.toLowerCase().replace(/\s+/g, " ").trim();
}

function findSkills(text) {
  const normalized = normalize(text);
  return skillBank.filter((skill) => normalized.includes(skill));
}

function renderChips(container, skills, emptyText) {
  container.innerHTML = "";

  if (!skills.length) {
    const empty = document.createElement("span");
    empty.className = "empty-state";
    empty.textContent = emptyText;
    container.appendChild(empty);
    return;
  }

  skills.forEach((skill) => {
    const chip = document.createElement("span");
    chip.className = "chip";
    chip.textContent = skill;
    container.appendChild(chip);
  });
}

function titleCase(value) {
  return value
    .split(" ")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function renderCategories(matches, jobSkills) {
  categoryList.innerHTML = "";

  const usedCategories = Object.entries(skillCategories)
    .map(([name, skills]) => {
      const required = skills.filter((skill) => jobSkills.includes(skill));
      const covered = required.filter((skill) => matches.includes(skill));
      const percent = required.length ? Math.round((covered.length / required.length) * 100) : 0;
      return { name, required, covered, percent };
    })
    .filter((category) => category.required.length);

  categoryCount.textContent = `${usedCategories.length} categories`;

  if (!usedCategories.length) {
    categoryList.innerHTML = '<p class="summary-text">No known categories detected yet.</p>';
    return;
  }

  usedCategories.forEach((category) => {
    const item = document.createElement("div");
    item.className = "category-item";
    item.innerHTML = `
      <div>
        <strong>${category.name}</strong>
        <span>${category.covered.length}/${category.required.length} skills matched</span>
      </div>
      <div class="category-meter" style="--meter: ${category.percent}%">
        <span></span>
      </div>
    `;
    categoryList.appendChild(item);
  });
}

function buildSummary(score, matches, gaps) {
  if (!matches.length && !gaps.length) {
    return "Paste a resume and job description to generate a role-specific positioning summary.";
  }

  if (score >= 80) {
    return `Strong fit. The resume already reflects the role's core requirements, especially ${matches.slice(0, 3).map(titleCase).join(", ")}.`;
  }

  if (score >= 55) {
    return `Good baseline. The resume has relevant experience, but it should more clearly address ${gaps.slice(0, 3).map(titleCase).join(", ")}.`;
  }

  return `Needs stronger targeting. Prioritize proof of ${gaps.slice(0, 3).map(titleCase).join(", ")} before applying to this role.`;
}

function buildSuggestions(matches, gaps) {
  const primaryMatches = matches.slice(0, 3).map(titleCase).join(", ");
  const primaryGaps = gaps.slice(0, 3).map(titleCase);
  const items = [];

  if (primaryMatches) {
    items.push(`Highlight recent project work that proves hands-on experience with ${primaryMatches}.`);
  }

  if (primaryGaps.length) {
    items.push(`Add a focused project, course, or feature that demonstrates ${primaryGaps.join(", ")}.`);
    items.push(`Rewrite one resume bullet to show measurable impact related to ${titleCase(gaps[0])}.`);
  }

  items.push("Add a short technical summary that mirrors the role's most repeated requirements.");
  return items;
}

function analyzeMatch(event) {
  event.preventDefault();

  const resumeSkills = findSkills(resumeInput.value);
  const jobSkills = findSkills(jobInput.value);
  const matches = jobSkills.filter((skill) => resumeSkills.includes(skill));
  const gaps = jobSkills.filter((skill) => !resumeSkills.includes(skill));
  const score = jobSkills.length ? Math.round((matches.length / jobSkills.length) * 100) : 0;

  scoreValue.textContent = score >= 80 ? "Strong" : score >= 55 ? "Good" : "Needs Work";
  scorePercent.textContent = `${score}%`;
  scoreRing.style.setProperty("--score", score);
  averageMatch.textContent = `${Math.round((72 + score) / 2)}%`;
  topGap.textContent = gaps[0] ? titleCase(gaps[0]) : "None";
  summaryText.textContent = buildSummary(score, matches, gaps);

  matchedCount.textContent = `${matches.length} found`;
  missingCount.textContent = `${gaps.length} missing`;
  renderChips(matchedSkills, matches, "No matching skills found yet.");
  renderChips(missingSkills, gaps, "No gaps found from the known skill list.");
  renderCategories(matches, jobSkills);

  suggestions.innerHTML = "";
  buildSuggestions(matches, gaps).forEach((text) => {
    const item = document.createElement("li");
    item.textContent = text;
    suggestions.appendChild(item);
  });
}

loadSampleBtn.addEventListener("click", () => {
  resumeInput.value = presets.fullstack.resume;
  jobInput.value = presets.fullstack.job;
  matchForm.requestSubmit();
});

presetButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const preset = presets[button.dataset.preset];
    resumeInput.value = preset.resume;
    jobInput.value = preset.job;
    presetButtons.forEach((presetButton) => presetButton.classList.remove("active"));
    button.classList.add("active");
    matchForm.requestSubmit();
  });
});

clearBtn.addEventListener("click", () => {
  resumeInput.value = "";
  jobInput.value = "";
  scoreValue.textContent = "--";
  scorePercent.textContent = "0%";
  scoreRing.style.setProperty("--score", 0);
  matchedCount.textContent = "0 found";
  missingCount.textContent = "0 missing";
  categoryCount.textContent = "0 categories";
  summaryText.textContent = "Run an analysis to see the strongest positioning for this role.";
  categoryList.innerHTML = "";
  matchedSkills.innerHTML = "";
  missingSkills.innerHTML = "";
  suggestions.innerHTML = "<li>Run an analysis to generate tailored bullet points.</li>";
  presetButtons.forEach((presetButton) => presetButton.classList.remove("active"));
});

matchForm.addEventListener("submit", analyzeMatch);
