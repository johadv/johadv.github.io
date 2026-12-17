document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("terminal-form");
  const input = document.getElementById("terminal-input");
  const output = document.getElementById("terminal-output");

  if (!form || !input || !output) return;

  const skills = [
    { title: "Cloud & Infrastructure", items: ["AWS", "Azure", "GCP", "Terraform", "Linux", "Docker", "Kubernetes"] },
    { title: "CI/CD & Automation", items: ["CI/CD", "GitHub Actions", "Jenkins", "Git", "Infrastructure as Code"] },
    { title: "Application Development", items: ["TypeScript", "JavaScript", "React", "Next.js", "Tailwind CSS", "Flutter"] },
    { title: "Backend & APIs", items: ["Node.js", "Python", "PHP", "Laravel", "FastAPI", "REST APIs", "WebSockets"] },
    { title: "Data & Storage", items: ["PostgreSQL", "Supabase", "Prisma", "Drizzle", "MongoDB"] },
    { title: "AI & Integrations", items: ["OpenAI API", "LLM Integration", "RAG", "Stripe", "Twilio"] },
    { title: "Security & Testing", items: ["Cloud Security", "IAM", "RBAC", "Network Security", "SIEM (Chronicle)", "Cypress", "Jest"] },
  ];

  const projects = {
    property: {
      title: "Property Budget App",
      summary: "A cross-platform property management application for owners, tenants, and managers, built with Flutter, a Node.js/Express API, PostgreSQL/TimescaleDB, and AWS infrastructure provisioned with Terraform.",
      stack: "Flutter · Node.js · Express · PostgreSQL · TimescaleDB · AWS · Terraform",
      links: [{ label: "Open the case study", href: "property-app.html" }],
    },
    lupausvahti: {
      title: "Lupausvahti",
      summary: "A political transparency platform connecting election promises with parliamentary decisions and public records. It uses human-reviewed source workflows and includes an experimental source-grounded RAG assistant.",
      stack: "Next.js · React · TypeScript · Supabase · PostgreSQL · OpenAI API · Eduskunta Open Data API",
    },
    fileconpro: {
      title: "FileConPro",
      summary: "A published bilingual document conversion service with eight PDF, Word, Excel, and CSV conversion workflows.",
      stack: "Next.js · TypeScript · Prisma · Supabase PostgreSQL · Vercel",
      links: [{ label: "Visit FileConPro", href: "https://fileconpro.xyz/", external: true }],
    },
  };

  const commands = [
    "help", "about", "cat", "skills", "projects", "project", "exp", "experience",
    "education", "certifications", "certs", "contact", "resume", "cv",
    "neofetch", "pwd", "ls", "history", "clear",
  ];
  const commandHistory = [];
  let historyIndex = 0;

  function appendCommand(command) {
    const row = document.createElement("p");
    row.className = "terminal-command-line";

    const prompt = document.createElement("span");
    prompt.className = "terminal-prompt-output";
    prompt.textContent = "joni@portfolio:~$ ";

    const value = document.createElement("span");
    value.textContent = command;

    row.append(prompt, value);
    output.append(row);
    return row;
  }

  function appendText(text, className = "") {
    const pre = document.createElement("pre");
    pre.className = `terminal-response ${className}`.trim();
    pre.textContent = text;
    output.append(pre);
  }

  function appendLinks(links = []) {
    if (!links.length) return;
    const row = document.createElement("p");
    row.className = "terminal-response-links";

    links.forEach((link, index) => {
      if (index > 0) row.append(" · ");
      const anchor = document.createElement("a");
      anchor.href = link.href;
      anchor.textContent = link.label;
      if (link.external) {
        anchor.target = "_blank";
        anchor.rel = "noopener noreferrer";
      }
      row.append(anchor);
    });

    output.append(row);
  }

  function scrollToCommand(row) {
    if (!row?.isConnected) return;
    const outputTop = output.getBoundingClientRect().top;
    const commandTop = row.getBoundingClientRect().top;
    const top = output.scrollTop + commandTop - outputTop - 16;
    output.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
  }

  function showHelp() {
    appendText([
      "Available commands",
      "  about                 About me and my current focus",
      "  cat <file>            Read a portfolio text file (e.g. cat about.txt)",
      "  skills                Show skills grouped by category",
      "  projects              List selected projects",
      "  project <name>        Show project details",
      "  exp                   Show IT internship experience",
      "  education             Show education",
      "  certifications        Show completed certificates and training",
      "  contact               Show contact links",
      "  resume <fi|en>        Open a CV",
      "  neofetch              Show portfolio profile summary",
      "  pwd / ls              Show this demo's simulated location and files",
      "  history               Show commands entered in this session",
      "  clear                 Clear the terminal output",
      "",
      "Examples: project lupausvahti · project fileconpro · resume en",
    ].join("\n"));
  }

  function runCommand(rawCommand) {
    const parts = rawCommand.trim().split(/\s+/);
    const name = (parts.shift() || "").toLowerCase();
    const argument = (parts[0] || "").toLowerCase();

    switch (name) {
      case "help":
        showHelp();
        break;
      case "about":
        appendText([
          "Joni Haarala — Cloud & DevOps Engineer | Full Stack Developer",
          "",
          "ICT Web Developer graduate with a background in construction and industrial production.",
          "I focus on cloud and DevOps engineering, full stack development, and AI integration.",
          "Open to remote and hybrid opportunities in Finland and across Europe.",
        ].join("\n"));
        break;
      case "cat": {
        const files = {
          "about.txt": [
            "Joni Haarala — Cloud & DevOps Engineer | Full Stack Developer",
            "",
            "ICT Web Developer graduate with a background in construction and industrial production.",
            "I focus on cloud and DevOps engineering, full stack development, and AI integration.",
            "Open to remote and hybrid opportunities in Finland and across Europe.",
          ].join("\n"),
          "experience.txt": [
            "IT EXPERIENCE",
            "i4ware Software — Internship",
            "  PHP and Python SDK development",
            "  OpenAI API integration",
            "  Agile collaboration",
          ].join("\n"),
          "education.txt": [
            "EDUCATION",
            "Tampereen Tredu — Web Developer (ICT), graduated January 2026",
            "Tavastia — Construction, 2003–2005",
          ].join("\n"),
          "contact.txt": [
            "CONTACT",
            "  Email:    joni.haarala@protonmail.com",
            "  GitHub:   github.com/johadv",
            "  LinkedIn: linkedin.com/in/johadv",
          ].join("\n"),
        };
        if (!argument) {
          appendText("Usage: cat <file>\nExample: cat about.txt", "terminal-error");
        } else if (files[argument]) {
          appendText(files[argument]);
        } else {
          appendText(`cat: ${argument}: file not found\nTry: ls`, "terminal-error");
        }
        break;
      }
      case "skills":
        appendText(skills.map((group) => `${group.title.toUpperCase()}\n  ${group.items.join(" · ")}`).join("\n\n"));
        break;
      case "projects":
        appendText([
          "Selected projects",
          "  property      Property Budget App — cross-platform property management",
          "  lupausvahti   Political transparency platform with reviewed sources and RAG pilot",
          "  fileconpro    Published bilingual document conversion service",
          "",
          "Details: project <name>",
        ].join("\n"));
        break;
      case "project": {
        const aliases = { "property-app": "property", "property-budget-app": "property", "file-con-pro": "fileconpro" };
        const projectKey = aliases[argument] || argument;
        const project = projects[projectKey];
        if (!project) {
          appendText("Usage: project <property|lupausvahti|fileconpro>\nType `projects` to see the list.", "terminal-error");
          break;
        }
        appendText(`${project.title}\n\n${project.summary}\n\nTechnology: ${project.stack}`);
        appendLinks(project.links);
        break;
      }
      case "exp":
      case "experience":
        appendText([
          "IT EXPERIENCE",
          "i4ware Software — Internship",
          "  PHP and Python SDK development",
          "  OpenAI API integration",
          "  Agile collaboration",
          "",
          "For independent work, type: projects",
        ].join("\n"));
        break;
      case "education":
        appendText([
          "EDUCATION",
          "Tampereen Tredu — Web Developer (ICT), graduated January 2026",
          "Tavastia — Construction, 2003–2005",
        ].join("\n"));
        break;
      case "certifications":
      case "certs":
        appendText([
          "COMPLETED CERTIFICATES",
          "  Google IT Support Specialist",
          "  Google Cybersecurity Professional",
          "",
          "ADDITIONAL TRAINING",
          "  Linux Foundation: DevOps & SRE, OpenTelemetry, and OpenFeature",
        ].join("\n"));
        break;
      case "contact":
        appendText([
          "CONTACT",
          "  Email:    joni.haarala@protonmail.com",
          "  GitHub:   github.com/johadv",
          "  LinkedIn: linkedin.com/in/johadv",
        ].join("\n"));
        appendLinks([
          { label: "Send email", href: "mailto:joni.haarala@protonmail.com" },
          { label: "GitHub", href: "https://github.com/johadv", external: true },
          { label: "LinkedIn", href: "https://linkedin.com/in/johadv", external: true },
        ]);
        break;
      case "resume":
      case "cv": {
        const language = argument;
        const cv = language === "fi"
          ? { label: "Download Finnish CV", href: "assets/Joni_Haarala_CV_FI.pdf", filename: "Joni_Haarala_CV_FI.pdf" }
          : language === "en"
            ? { label: "Download English CV", href: "assets/Joni_Haarala_CV_EN.pdf", filename: "Joni_Haarala_CV_EN.pdf" }
            : null;
        if (!cv) {
          appendText("Usage: resume fi\n       resume en", "terminal-error");
          break;
        }
        appendText(`CV (${language.toUpperCase()}) is ready.`);
        const link = document.createElement("p");
        link.className = "terminal-response-links";
        const anchor = document.createElement("a");
        anchor.href = cv.href;
        anchor.download = cv.filename;
        anchor.textContent = cv.label;
        link.append(anchor);
        output.append(link);
        break;
      }
      case "neofetch":
        appendText([
          "       .---.       joni@portfolio",
          "      /     \\      ----------------",
          "     |  o o  |     Role: Cloud & DevOps Engineer",
          "      \\  ^  /      Focus: Cloud · DevOps · Full Stack · AI integration",
          "       '---'       Site: Static HTML, CSS, and JavaScript",
          "                    Host: GitHub Pages",
        ].join("\n"));
        break;
      case "pwd":
        appendText("/home/joni/portfolio  (simulated path)");
        break;
      case "ls":
        appendText("about.txt  skills/  projects/  experience.txt  education.txt  contact.txt  resume/\n\nUse: cat about.txt");
        break;
      case "history":
        appendText(commandHistory.map((command, index) => `${String(index + 1).padStart(2, " ")}  ${command}`).join("\n") || "No commands yet.");
        break;
      case "clear":
        output.replaceChildren();
        break;
      default:
        appendText([
          `[SIMULATED SECURITY ALERT] Nice try 😄`,
          `Unknown command: ${name}`,
          "This portfolio terminal is a simulation. No command was executed and no IP address was collected.",
          "Type 'help' to see the available commands.",
        ].join("\n"), "terminal-error");
    }
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const command = input.value.trim();
    if (!command) return;

    commandHistory.push(command);
    historyIndex = commandHistory.length;
    const commandRow = appendCommand(command);
    runCommand(command);
    input.value = "";
    scrollToCommand(commandRow);
  });

  input.addEventListener("keydown", (event) => {
    if (event.key === "ArrowUp") {
      event.preventDefault();
      if (historyIndex > 0) historyIndex -= 1;
      input.value = commandHistory[historyIndex] || "";
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      if (historyIndex < commandHistory.length) historyIndex += 1;
      input.value = commandHistory[historyIndex] || "";
    } else if (event.key === "Tab") {
      event.preventDefault();
      const prefix = input.value.trim().toLowerCase();
      const matches = commands.filter((command) => command.startsWith(prefix));
      if (matches.length === 1) input.value = matches[0];
    }
  });

  document.querySelectorAll("[data-terminal-command]").forEach((button) => {
    button.addEventListener("click", () => {
      input.value = button.dataset.terminalCommand;
      form.requestSubmit();
      if (window.matchMedia("(pointer: fine)").matches) input.focus();
    });
  });

  document.querySelector(".terminal-window")?.addEventListener("click", (event) => {
    if (!event.target.closest("a, button")) input.focus();
  });
});
