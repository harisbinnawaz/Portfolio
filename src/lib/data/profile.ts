export const profileLabels = {
  display_name: "Display name",
  initials: "Navigation initials",
  role: "Professional title",
  intro: "Introduction",
  resume_url: "Résumé URL",
  degree: "Degree",
  university: "University",
  cgpa: "CGPA (optional)",
  github_url: "GitHub URL",
  linkedin_url: "LinkedIn URL",
  contact_email: "Public contact email",
  work_heading: "Experience heading",
  mechanics_heading: "Project gallery heading",
  mechanics_intro: "Project gallery introduction",
  achievements_heading: "Achievements heading",
  skills_heading: "Skills heading",
} as const;

export type PortfolioProfile = Record<keyof typeof profileLabels, string>;

export const defaultProfile: PortfolioProfile = {
  display_name: "",
  initials: "",
  role: "Associate Software Engineer at Finz Games",
  intro: "I build and optimise games for mobile and web using Unity, C# and TypeScript.",
  resume_url: "",
  degree: "BS Software Engineering",
  university: "COMSATS University Islamabad, Lahore Campus",
  cgpa: "",
  github_url: "https://github.com/harisbinnawaz",
  linkedin_url: "",
  contact_email: "",
  work_heading: "Experience",
  mechanics_heading: "Mechanics & Systems",
  mechanics_intro: "",
  achievements_heading: "Recognition",
  skills_heading: "Technical Skills",
};
