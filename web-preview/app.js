"use strict";

const internships = [
  {
    id: "frontend-codomax",
    title: "Frontend Developer Intern",
    company: "Codomax",
    domain: "Web Development",
    mode: "Remote",
    location: "India",
    duration: "3 months",
    stipend: "₹8,000 / month",
    description: "Help build friendly, accessible experiences for real users.",
    skills: ["HTML", "CSS", "JavaScript"]
  },
  {
    id: "python-tech-solutions",
    title: "Python Developer Intern",
    company: "Tech Solutions",
    domain: "Python",
    mode: "Hybrid",
    location: "Chennai",
    duration: "2 months",
    stipend: "₹6,000 / month",
    description: "Work with a team building practical data-driven tools.",
    skills: ["Python", "SQL", "Machine Learning"]
  },
  {
    id: "data-minds",
    title: "AI & Data Science Intern",
    company: "Data Minds",
    domain: "AI & Data Science",
    mode: "Remote",
    location: "India",
    duration: "4 months",
    stipend: "₹10,000 / month",
    description: "Explore datasets and turn useful insights into prototypes.",
    skills: ["Python", "Data Analysis", "AI"]
  },
  {
    id: "creative-studio",
    title: "UI/UX Design Intern",
    company: "Creative Studio",
    domain: "UI/UX Design",
    mode: "On-site",
    location: "Bangalore",
    duration: "3 months",
    stipend: "₹7,000 / month",
    description: "Help shape clear, thoughtful product experiences.",
    skills: ["Figma", "Wireframing", "UI Design"]
  },
  {
    id: "securetech",
    title: "Cybersecurity Intern",
    company: "SecureTech",
    domain: "Cybersecurity",
    mode: "Remote",
    location: "India",
    duration: "3 months",
    stipend: "₹9,000 / month",
    description: "Learn security fundamentals alongside experienced mentors.",
    skills: ["Networking", "Security", "Linux"]
  },
  {
    id: "web-innovations",
    title: "Full Stack Developer Intern",
    company: "Web Innovations",
    domain: "Web Development",
    mode: "Hybrid",
    location: "Chennai",
    duration: "6 months",
    stipend: "₹12,000 / month",
    description: "Contribute to features across a modern web application.",
    skills: ["JavaScript", "Node.js", "SQL"]
  }
];

const searchInput = document.getElementById("searchInput");
const domainFilter = document.getElementById("domainFilter");
const resetButton = document.getElementById("resetButton");
const resultCount = document.getElementById("resultCount");
const internshipGrid = document.getElementById("internshipGrid");
const applicationDialog = document.getElementById("applicationDialog");
const applicationForm = document.getElementById("applicationForm");
const selectedRole = document.getElementById("selectedRole");
const internshipId = document.getElementById("internshipId");
const formMessage = document.getElementById("formMessage");
const apiStatus = document.getElementById("apiStatus");

function createElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function openApplication(internship) {
  applicationForm.reset();
  internshipId.value = internship.id;
  selectedRole.textContent = internship.title + " · " + internship.company;
  formMessage.textContent = "";
  applicationDialog.showModal();
  document.getElementById("fullName").focus();
}

function renderInternship(internship) {
  const card = createElement("article", "internship-card");
  const meta = createElement("div", "card-meta");
  meta.append(
    createElement("span", "domain-tag", internship.domain),
    createElement("span", "mode-tag", internship.mode)
  );

  const title = createElement("h3", "", internship.title);
  const company = createElement("p", "company-name", internship.company);
  const description = createElement("p", "card-description", internship.description);
  const details = createElement("div", "card-details");
  details.append(
    createElement("span", "", "⌖ " + internship.location),
    createElement("span", "", internship.duration),
    createElement("span", "", internship.stipend)
  );

  const skills = createElement("div", "skill-list");
  internship.skills.forEach(skill => {
    skills.appendChild(createElement("span", "skill-chip", skill));
  });

  const applyButton = createElement("button", "apply-button", "Apply now");
  applyButton.type = "button";
  applyButton.setAttribute("aria-label", "Apply for " + internship.title);
  applyButton.addEventListener("click", () => openApplication(internship));

  card.append(meta, title, company, description, details, skills, applyButton);
  return card;
}

function renderInternships() {
  const query = searchInput.value.trim().toLowerCase();
  const selectedDomain = domainFilter.value;
  const filtered = internships.filter(internship => {
    const searchableText = [
      internship.title,
      internship.company,
      internship.domain,
      internship.location,
      internship.description,
      ...internship.skills
    ].join(" ").toLowerCase();

    return searchableText.includes(query) &&
      (selectedDomain === "all" || internship.domain === selectedDomain);
  });

  internshipGrid.replaceChildren();
  internshipGrid.setAttribute("aria-busy", "false");
  resultCount.textContent = filtered.length +
    (filtered.length === 1 ? " opportunity found" : " opportunities found");

  if (filtered.length === 0) {
    const empty = createElement("div", "empty-state");
    empty.append(
      createElement("h3", "", "No opportunities found"),
      createElement("p", "", "Try another search or reset your filters.")
    );
    internshipGrid.appendChild(empty);
    return;
  }

  filtered.forEach(internship => {
    internshipGrid.appendChild(renderInternship(internship));
  });
}

searchInput.addEventListener("input", renderInternships);
domainFilter.addEventListener("change", renderInternships);

resetButton.addEventListener("click", () => {
  searchInput.value = "";
  domainFilter.value = "all";
  renderInternships();
  searchInput.focus();
});

document.getElementById("closeDialog").addEventListener("click", () => {
  applicationDialog.close();
});

applicationDialog.addEventListener("click", event => {
  if (event.target === applicationDialog) applicationDialog.close();
});

applicationForm.addEventListener("submit", event => {
  event.preventDefault();
  formMessage.textContent =
    "Preview only: this demo does not send or save applications.";
});

apiStatus.lastChild.textContent = " Preview data · applications are not connected";
renderInternships();
