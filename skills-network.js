document.addEventListener("DOMContentLoaded", () => {
  const root = document.getElementById("skills-network");
  const canvas = document.getElementById("skills-network-canvas");
  const title = document.getElementById("skills-network-title");
  const status = document.getElementById("skills-network-status");
  const related = document.getElementById("skills-network-related");
  const certificates = document.getElementById("skills-network-certificates");
  const skillList = document.getElementById("skills-network-list");
  const autoButton = document.getElementById("skills-auto-demo");
  const resetButton = document.getElementById("skills-reset");

  if (!root || !canvas || !title || !status || !related || !certificates || !skillList || !autoButton || !resetButton) return;

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const CATS = [
    { name: "Cloud & Infrastructure", shortName: "Cloud & Infra", color: "#22d3ee", skills: ["AWS", "Azure", "GCP", "Terraform", "Linux", "Docker", "Kubernetes"] },
    { name: "CI/CD & Automation", shortName: "CI/CD", color: "#a3e635", skills: ["CI/CD", "GitHub Actions", "Jenkins", "Git", "Infrastructure as Code"] },
    { name: "Application Development", shortName: "Applications", color: "#f472b6", skills: ["TypeScript", "JavaScript", "React", "Next.js", "Tailwind CSS", "Flutter"] },
    { name: "Backend & APIs", shortName: "Backend", color: "#fbbf24", skills: ["Node.js", "Python", "PHP", "Laravel", "FastAPI", "REST APIs", "WebSockets"] },
    { name: "Data & Storage", shortName: "Data", color: "#818cf8", skills: ["PostgreSQL", "Supabase", "Prisma", "Drizzle", "MongoDB"] },
    { name: "AI & Integrations", shortName: "AI & APIs", color: "#c084fc", skills: ["OpenAI API", "LLM Integration", "RAG", "Stripe", "Twilio"] },
    { name: "Security & Testing", shortName: "Security", color: "#fb7185", skills: ["Cloud Security", "IAM", "RBAC", "Network Security", "SIEM (Chronicle)", "Cypress", "Jest"] },
  ];

  // Each relationship is listed once; the graph mirrors it in both directions.
  const REL = {
    Terraform: ["AWS", "Azure", "GCP", "Infrastructure as Code", "CI/CD", "GitHub Actions", "Cloud Security"],
    AWS: ["Docker", "Kubernetes", "IAM", "Cloud Security", "Node.js", "Linux"],
    Azure: ["Kubernetes", "IAM", "CI/CD", "Cloud Security"],
    GCP: ["Kubernetes", "IAM", "Docker"],
    Kubernetes: ["Docker", "Linux", "CI/CD", "RBAC", "Network Security"],
    Docker: ["Linux", "CI/CD", "GitHub Actions", "Node.js", "PostgreSQL"],
    Linux: ["Network Security", "Git", "Python"],
    "CI/CD": ["GitHub Actions", "Jenkins", "Git", "Infrastructure as Code"],
    "GitHub Actions": ["Git", "Cloud Security"],
    Jenkins: ["Git", "Linux"],
    "Infrastructure as Code": ["Git"],
    TypeScript: ["JavaScript", "React", "Next.js", "Node.js", "Prisma", "Drizzle", "Jest", "Cypress"],
    JavaScript: ["React", "Node.js", "WebSockets", "Jest", "Cypress"],
    React: ["Next.js", "Tailwind CSS", "REST APIs"],
    "Next.js": ["Tailwind CSS", "Supabase", "Stripe", "REST APIs"],
    Flutter: ["REST APIs", "Supabase"],
    "Node.js": ["REST APIs", "WebSockets", "MongoDB", "PostgreSQL", "Stripe", "Jest"],
    Python: ["FastAPI", "OpenAI API", "RAG", "LLM Integration", "SIEM (Chronicle)"],
    PHP: ["Laravel"],
    Laravel: ["PostgreSQL", "REST APIs"],
    FastAPI: ["REST APIs", "PostgreSQL", "OpenAI API"],
    "REST APIs": ["IAM", "Twilio", "Stripe"],
    WebSockets: ["Node.js"],
    PostgreSQL: ["Supabase", "Prisma", "Drizzle", "RAG"],
    Supabase: ["RBAC", "IAM"],
    Prisma: ["PostgreSQL"],
    Drizzle: ["PostgreSQL"],
    MongoDB: ["Prisma", "RAG"],
    "OpenAI API": ["LLM Integration", "RAG"],
    "LLM Integration": ["RAG", "REST APIs"],
    RAG: ["PostgreSQL", "MongoDB"],
    Stripe: ["REST APIs"],
    Twilio: ["REST APIs"],
    "Cloud Security": ["IAM", "RBAC", "Network Security", "SIEM (Chronicle)"],
    IAM: ["RBAC"],
    RBAC: ["Network Security"],
    "SIEM (Chronicle)": ["Network Security"],
    Cypress: ["JavaScript"],
    Jest: ["JavaScript"],
  };

  const CREDLY_PROFILE = "";
  const CERTS = [
    { name: "Google Cybersecurity Professional Certificate", state: "earned", url: "https://www.credly.com/badges/c960028f-766c-4e09-b649-c34d10d8ce02/public_url", skills: ["Cloud Security", "Network Security", "Linux", "Python", "IAM"] },
    { name: "Google IT Support Professional Certificate", state: "earned", url: "https://www.credly.com/badges/aa904e39-32d7-4f49-a9b1-44cc3e5aaa46/public_url", skills: ["Linux", "Network Security"] },
    { name: "AWS Solutions Architect Associate (SAA-C03)", state: "progress", url: "", skills: ["AWS", "IAM", "Cloud Security"] },
    { name: "HashiCorp Terraform Associate", state: "progress", url: "", skills: ["Terraform", "Infrastructure as Code"] },
    { name: "KCNA (Kubernetes and Cloud Native Associate)", state: "progress", url: "", skills: ["Kubernetes", "Docker"] },
    { name: "KCSA (Kubernetes and Cloud Native Security Associate)", state: "progress", url: "", skills: ["Kubernetes", "Cloud Security", "RBAC"] },
  ];
  const certificateStates = {
    earned: { color: "#4ade80", label: "Earned" },
    progress: { color: "#fbbf24", label: "In progress" },
    planned: { color: "#94a3b8", label: "Planned" },
  };

  const allNodes = [];
  const nodesByName = new Map();
  const groups = CATS.map((category, categoryIndex) => ({ ...category, index: categoryIndex, nodes: [] }));
  let width = 0;
  let height = 0;
  let pixelRatio = 1;
  let center = { x: 0, y: 0 };
  let selectedNode = null;
  let hoveredNode = null;
  let connectedNodes = [];
  let selectedAt = 0;
  let animationFrame = 0;
  let autoTimer = 0;
  let autoIndex = 0;
  let visible = false;

  CATS.forEach((category, categoryIndex) => {
    category.skills.forEach((name, skillIndex) => {
      const node = {
        name,
        categoryIndex,
        skillIndex,
        skillCount: category.skills.length,
        color: category.color,
        phase: Math.random() * Math.PI * 2,
        neighbors: new Set(),
        x: 0,
        y: 0,
        baseX: 0,
        baseY: 0,
      };
      groups[categoryIndex].nodes.push(node);
      allNodes.push(node);
      nodesByName.set(name, node);
    });
  });

  Object.entries(REL).forEach(([name, linkedNames]) => {
    const node = nodesByName.get(name);
    linkedNames.forEach((linkedName) => {
      const linkedNode = nodesByName.get(linkedName);
      if (node && linkedNode) {
        node.neighbors.add(linkedNode);
        linkedNode.neighbors.add(node);
      }
    });
  });

  function layout() {
    const bounds = canvas.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    width = bounds.width;
    height = bounds.height;
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

    const compact = width < 560;
    center = { x: width / 2, y: height / 2 };
    const radiusX = width * (compact ? 0.32 : 0.34);
    const radiusY = height * (compact ? 0.31 : 0.34);
    const groupRadius = Math.max(26, Math.min(radiusX, radiusY) * (compact ? 0.27 : 0.28));

    groups.forEach((group) => {
      const angle = group.index * (Math.PI * 2 / groups.length) - Math.PI / 2;
      group.angle = angle;
      group.x = center.x + Math.cos(angle) * radiusX;
      group.y = center.y + Math.sin(angle) * radiusY;
      group.radius = groupRadius + Math.max(0, group.nodes.length - 5) * (compact ? 2 : 3);

      group.nodes.forEach((node) => {
        const nodeAngle = node.skillIndex * (Math.PI * 2 / node.skillCount) + angle + Math.PI / 2;
        node.baseX = group.x + Math.cos(nodeAngle) * group.radius;
        node.baseY = group.y + Math.sin(nodeAngle) * group.radius;
        node.x = node.baseX;
        node.y = node.baseY;
      });
    });
  }

  function renderCertificateRows(node) {
    certificates.replaceChildren();
    if (!node) return;
    const matches = CERTS.filter((certificate) => certificate.skills.includes(node.name));
    const heading = document.createElement("div");
    heading.className = "skills-network-cert-heading";
    heading.textContent = "Certifications & learning path";
    certificates.append(heading);

    if (!matches.length) {
      const empty = document.createElement("div");
      empty.className = "skills-network-cert-status";
      empty.textContent = "No directly related certification listed.";
      certificates.append(empty);
      return;
    }

    matches.forEach((certificate) => {
      const row = document.createElement("div");
      row.className = "skills-network-cert-row";
      const dot = document.createElement("i");
      dot.setAttribute("aria-hidden", "true");
      dot.style.cssText = `width:8px;height:8px;border-radius:50%;background:${certificateStates[certificate.state].color};flex:none`;
      const name = document.createElement("span");
      name.className = "skills-network-cert-name";
      name.textContent = certificate.name;
      const state = document.createElement("span");
      state.className = "skills-network-cert-status";
      state.textContent = certificateStates[certificate.state].label;
      const details = document.createElement("div");
      details.className = "skills-network-cert-details";
      const meta = document.createElement("div");
      meta.className = "skills-network-cert-meta";
      meta.append(state);
      row.append(dot, details);
      details.append(name, meta);

      const link = certificate.state === "earned" ? (certificate.url || CREDLY_PROFILE) : "";
      if (link) {
        const anchor = document.createElement("a");
        anchor.className = "skills-network-cert-link";
        anchor.href = link;
        anchor.target = "_blank";
        anchor.rel = "noopener noreferrer";
        anchor.textContent = "View badge ↗";
        anchor.setAttribute("aria-label", `View ${certificate.name} on Credly`);
        meta.append(anchor);
      }
      certificates.append(row);
    });
  }

  function selectNode(node) {
    selectedNode = node;
    selectedAt = performance.now();
    connectedNodes = node
      ? [...node.neighbors].sort((a, b) => Math.hypot(a.baseX - node.baseX, a.baseY - node.baseY) - Math.hypot(b.baseX - node.baseX, b.baseY - node.baseY))
      : [];

    const accent = node?.color || "#22d3ee";
    root.style.setProperty("--skill-accent", accent);
    title.textContent = node?.name || "Skills network online";
    status.textContent = node
      ? `${CATS[node.categoryIndex].name} · ${connectedNodes.length} connected skills`
      : "Choose a node to explore related skills and relevant training.";
    related.replaceChildren();

    connectedNodes.forEach((linkedNode) => {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = linkedNode.name;
      button.setAttribute("aria-label", `Explore ${linkedNode.name}`);
      button.addEventListener("click", () => selectManually(linkedNode));
      related.append(button);
    });
    renderCertificateRows(node);

    skillList.querySelectorAll("button[data-skill]").forEach((button) => {
      button.setAttribute("aria-pressed", String(button.dataset.skill === node?.name));
    });
  }

  function makeAccessibleSkillList() {
    groups.forEach((group) => {
      const section = document.createElement("section");
      section.className = "skills-network-list-group";
      const heading = document.createElement("h4");
      heading.textContent = group.name;
      const buttons = document.createElement("div");
      group.nodes.forEach((node) => {
        const button = document.createElement("button");
        button.type = "button";
        button.dataset.skill = node.name;
        button.textContent = node.name;
        button.setAttribute("aria-pressed", "false");
        button.addEventListener("click", () => selectManually(node));
        buttons.append(button);
      });
      section.append(heading, buttons);
      skillList.append(section);
    });
  }

  function drawCurve(from, to, progress, bend) {
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const controlX = (from.x + to.x) / 2 - dy * bend;
    const controlY = (from.y + to.y) / 2 + dx * bend;
    const steps = Math.max(2, Math.ceil(24 * progress));
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    for (let step = 1; step <= steps; step += 1) {
      const t = (step / steps) * progress;
      const inverse = 1 - t;
      const x = inverse * inverse * from.x + 2 * inverse * t * controlX + t * t * to.x;
      const y = inverse * inverse * from.y + 2 * inverse * t * controlY + t * t * to.y;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  const easeOut = (value) => 1 - Math.pow(1 - Math.min(1, Math.max(0, value)), 3);

  function wrapLabel(text, x, y, maxWidth, lineHeight) {
    const words = text.split(" ");
    const lines = [];
    let line = "";
    words.forEach((word) => {
      const candidate = line ? `${line} ${word}` : word;
      if (line && ctx.measureText(candidate).width > maxWidth) {
        lines.push(line);
        line = word;
      } else {
        line = candidate;
      }
    });
    if (line) lines.push(line);
    lines.forEach((value, index) => ctx.fillText(value, x, y + index * lineHeight, maxWidth));
  }

  function drawFrame(now) {
    animationFrame = 0;
    if (!visible || document.hidden || !width || !height) return;

    const compact = width < 560;
    const dark = document.body.classList.contains("dark");
    const baseText = dark ? "#c3d4e4" : "#334155";
    const centerText = dark ? "#d8e6f3" : "#334155";
    ctx.clearRect(0, 0, width, height);

    // Fine grid and soft center glow echo the supplied HUD reference.
    ctx.save();
    ctx.strokeStyle = dark ? "rgba(83, 119, 158, 0.12)" : "rgba(82, 105, 135, 0.11)";
    ctx.lineWidth = 1;
    for (let x = 20; x < width; x += 32) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    for (let y = 20; y < height; y += 32) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }
    const glow = ctx.createRadialGradient(center.x, center.y, 4, center.x, center.y, Math.min(width, height) * 0.47);
    glow.addColorStop(0, dark ? "rgba(34, 211, 238, 0.09)" : "rgba(0, 123, 255, 0.06)");
    glow.addColorStop(1, "transparent");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();

    allNodes.forEach((node) => {
      node.x = node.baseX + Math.sin(now / 1700 + node.phase) * 2;
      node.y = node.baseY + Math.cos(now / 1900 + node.phase) * 2;
    });

    // The hub connects category clusters; each cluster fans out to its skills.
    groups.forEach((group) => {
      ctx.strokeStyle = group.color;
      ctx.globalAlpha = selectedNode ? 0.06 : 0.18;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(center.x, center.y);
      ctx.lineTo(group.x, group.y);
      ctx.stroke();
      group.nodes.forEach((node) => {
        ctx.globalAlpha = selectedNode ? 0.05 : 0.12;
        ctx.beginPath();
        ctx.moveTo(group.x, group.y);
        ctx.lineTo(node.x, node.y);
        ctx.stroke();
      });
    });

    // Selected skill connections draw in sequence, then carry small moving sparks.
    if (selectedNode) {
      const elapsed = now - selectedAt;
      connectedNodes.forEach((node, index) => {
        const progress = easeOut((elapsed - index * 90) / 520);
        if (progress <= 0) return;
        const gradient = ctx.createLinearGradient(selectedNode.x, selectedNode.y, node.x, node.y);
        gradient.addColorStop(0, selectedNode.color);
        gradient.addColorStop(1, node.color);
        ctx.globalAlpha = 0.9;
        ctx.strokeStyle = gradient;
        ctx.lineWidth = 1.8;
        ctx.shadowColor = node.color;
        ctx.shadowBlur = 7;
        drawCurve(selectedNode, node, progress, index % 2 ? 0.1 : -0.1);
        ctx.shadowBlur = 0;
        if (progress < 1) {
          const t = progress;
          const inverse = 1 - t;
          const x = inverse * inverse * selectedNode.x + 2 * inverse * t * ((selectedNode.x + node.x) / 2) + t * t * node.x;
          const y = inverse * inverse * selectedNode.y + 2 * inverse * t * ((selectedNode.y + node.y) / 2) + t * t * node.y;
          ctx.fillStyle = "#fff";
          ctx.globalAlpha = 1;
          ctx.beginPath();
          ctx.arc(x, y, 2.5, 0, Math.PI * 2);
          ctx.fill();
        }
      });
    }

    // Rotating rings mark the central skills hub.
    ctx.save();
    ctx.translate(center.x, center.y);
    ctx.rotate(now / 7500);
    ctx.setLineDash([3, 6]);
    ctx.strokeStyle = dark ? "#22d3ee" : "#007bff";
    ctx.globalAlpha = 0.42;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(0, 0, compact ? 19 : 23, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
    ctx.globalAlpha = 1;
    ctx.fillStyle = dark ? "#67e8f9" : "#007bff";
    ctx.beginPath();
    ctx.arc(center.x, center.y, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = centerText;
    ctx.font = `600 ${compact ? 8 : 9}px ui-monospace, SFMono-Regular, Menlo, monospace`;
    ctx.textAlign = "center";
    ctx.fillText("SKILLS", center.x, center.y + (compact ? 34 : 39));

    // Category nodes.
    groups.forEach((group) => {
      ctx.globalAlpha = selectedNode ? 0.62 : 0.9;
      ctx.fillStyle = group.color;
      ctx.shadowColor = group.color;
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(group.x, group.y, compact ? 4 : 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.globalAlpha = selectedNode ? 0.7 : 0.9;
      ctx.fillStyle = group.color;
      ctx.font = `600 ${compact ? 8 : 9}px ui-monospace, SFMono-Regular, Menlo, monospace`;
      ctx.textAlign = "center";
      const labelRadius = compact ? 17 : 20;
      const labelY = group.y + (Math.sin(group.angle) > 0.45 ? labelRadius : -labelRadius);
      wrapLabel(group.shortName, group.x, labelY, compact ? 90 : 140, compact ? 9 : 11);
    });

    // Skill nodes and labels.
    const fontSize = compact ? 8 : 10;
    ctx.font = `${fontSize}px ui-monospace, SFMono-Regular, Menlo, monospace`;
    ctx.textAlign = "center";
    allNodes.forEach((node) => {
      const isSelected = node === selectedNode;
      const isConnected = connectedNodes.includes(node);
      const isHovered = node === hoveredNode;
      ctx.globalAlpha = selectedNode ? (isSelected || isConnected ? 1 : 0.25) : 0.84;
      ctx.fillStyle = node.color;
      ctx.shadowColor = node.color;
      ctx.shadowBlur = isSelected || isConnected || isHovered ? 10 : 4;
      ctx.beginPath();
      ctx.arc(node.x, node.y, isSelected ? 6 : isHovered ? 5.5 : 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.globalAlpha = selectedNode ? (isSelected || isConnected ? 1 : 0.24) : 0.82;
      ctx.fillStyle = isSelected || isConnected ? (dark ? "#fff" : "#172033") : baseText;
      ctx.fillText(node.name, node.x, node.y + (compact ? 13 : 16));
    });
    ctx.globalAlpha = 1;
    if (visible && !document.hidden) animationFrame = window.requestAnimationFrame(drawFrame);
  }

  function startAnimation() {
    if (visible && !document.hidden && !animationFrame) animationFrame = window.requestAnimationFrame(drawFrame);
  }

  function pickNode(event) {
    const bounds = canvas.getBoundingClientRect();
    const x = event.clientX - bounds.left;
    const y = event.clientY - bounds.top;
    let closest = null;
    let distance = width < 560 ? 22 : 19;
    allNodes.forEach((node) => {
      const candidate = Math.hypot(node.x - x, node.y - y);
      if (candidate < distance) {
        distance = candidate;
        closest = node;
      }
    });
    return closest;
  }

  function stopAutoDemo() {
    if (autoTimer) {
      window.clearInterval(autoTimer);
      autoTimer = 0;
      autoButton.textContent = "Auto-demo";
    }
  }

  function selectManually(node) {
    stopAutoDemo();
    selectNode(node);
  }

  makeAccessibleSkillList();
  layout();
  selectNode(null);

  canvas.addEventListener("pointermove", (event) => {
    hoveredNode = pickNode(event);
    canvas.style.cursor = hoveredNode ? "pointer" : "crosshair";
  });
  canvas.addEventListener("pointerleave", () => {
    hoveredNode = null;
    canvas.style.cursor = "crosshair";
  });
  canvas.addEventListener("pointerdown", (event) => {
    const node = pickNode(event);
    selectManually(node && node !== selectedNode ? node : null);
  });
  resetButton.addEventListener("click", () => {
    stopAutoDemo();
    selectNode(null);
  });
  autoButton.addEventListener("click", () => {
    if (autoTimer) {
      stopAutoDemo();
      return;
    }
    const sequence = ["Terraform", "Kubernetes", "Docker", "Cloud Security", "Next.js", "PostgreSQL", "RAG", "IAM", "CI/CD"];
    autoButton.textContent = "Stop demo";
    selectNode(nodesByName.get(sequence[autoIndex % sequence.length]));
    autoIndex += 1;
    autoTimer = window.setInterval(() => {
      selectNode(nodesByName.get(sequence[autoIndex % sequence.length]));
      autoIndex += 1;
    }, 4200);
  });

  const resizeObserver = new ResizeObserver(() => {
    layout();
    startAnimation();
  });
  resizeObserver.observe(canvas);

  const visibilityObserver = new IntersectionObserver((entries) => {
    visible = entries.some((entry) => entry.isIntersecting);
    if (visible) startAnimation();
    else {
      window.cancelAnimationFrame(animationFrame);
      animationFrame = 0;
    }
  });
  visibilityObserver.observe(root);

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      window.cancelAnimationFrame(animationFrame);
      animationFrame = 0;
    } else startAnimation();
  });
});
