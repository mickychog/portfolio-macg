"use client";

import {
  FormEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import Image from "next/image";
import { FaGithub, FaLinkedin, FaWhatsapp } from "react-icons/fa";
import {
  FaArrowUp,
  FaBrain,
  FaCertificate,
  FaChartLine,
  FaCheck,
  FaCloud,
  FaCode,
  FaCompassDrafting,
  FaDatabase,
  FaFlaskVial,
  FaFolderOpen,
  FaGaugeHigh,
  FaGlobe,
  FaGraduationCap,
  FaLayerGroup,
  FaMagnifyingGlass,
  FaMicrochip,
  FaPeopleGroup,
  FaPenRuler,
  FaServer,
  FaShieldHalved,
  FaToolbox,
  FaTrophy,
} from "react-icons/fa6";
import { SiGmail } from "react-icons/si";
import type { IconType } from "react-icons";
import {
  approach,
  certificates,
  contributions,
  copy,
  education,
  experiences,
  heroTechnologies,
  localizeCertificate,
  projects,
  skillGroups,
  talks,
  talkTopics,
  type Locale,
  type Certificate,
  type Project,
  type ProjectEvidence,
} from "@/lib/portfolio-data";
import { MotionEffects } from "./MotionEffects";
import { MeteorCanvas } from "./MeteorCanvas";

type Theme = "light" | "dark";

const navigationIds = [
  "inicio",
  "stack",
  "sobre-mi",
  "proyectos",
  "experiencia",
  "formacion",
  "charlas",
  "contacto",
];
const canonicalFilters = [
  "Todos",
  "Backend",
  "Full Stack",
  "IA y datos",
  "Cloud & DevOps",
];
const whatsappMessages: Record<Locale, string> = {
  es: "https://wa.me/59172084428?text=Hola%20Miguel%2C%20vi%20tu%20portafolio%20y%20me%20gustar%C3%ADa%20conversar%20contigo.",
  en: "https://wa.me/59172084428?text=Hi%20Miguel%2C%20I%20saw%20your%20portfolio%20and%20would%20like%20to%20connect.",
};
const profileImagePath = "/images/profile.webp";
const cardIcons: Record<string, IconType> = {
  frontend: FaCode,
  backend: FaServer,
  data: FaDatabase,
  cloud: FaCloud,
  quality: FaShieldHalved,
  systems: FaMicrochip,
  fullstack: FaLayerGroup,
  architecture: FaCompassDrafting,
  ai: FaBrain,
  performance: FaGaugeHigh,
  discover: FaMagnifyingGlass,
  design: FaPenRuler,
  build: FaCode,
  validate: FaFlaskVial,
  measure: FaChartLine,
  projects: FaFolderOpen,
  education: FaGraduationCap,
  certificate: FaCertificate,
  tools: FaToolbox,
  teamwork: FaPeopleGroup,
};

const metricVisuals = [
  { icon: FaTrophy, tone: "gold" },
  { icon: FaGaugeHigh, tone: "cyan" },
  { icon: FaShieldHalved, tone: "violet" },
  { icon: FaGraduationCap, tone: "blue" },
] as const;

function CardIcon({ name }: { name: string }) {
  const Icon = cardIcons[name] ?? FaCode;
  return <Icon className="card-icon" aria-hidden="true" />;
}

export function Portfolio() {
  const [locale, setLocale] = useState<Locale>("es");
  const [theme, setTheme] = useState<Theme>(() =>
    typeof document !== "undefined"
      ? ((document.documentElement.dataset.theme as Theme) ?? "dark")
      : "dark",
  );
  const [filterIndex, setFilterIndex] = useState(0);
  const [selectedCertificate, setSelectedCertificate] =
    useState<Certificate | null>(null);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [evidenceCategory, setEvidenceCategory] = useState<
    "all" | ProjectEvidence["category"]
  >("all");
  const [activeEvidenceIndex, setActiveEvidenceIndex] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [formStatus, setFormStatus] = useState("");
  const [formStatusType, setFormStatusType] = useState<
    "idle" | "sending" | "success" | "error"
  >("idle");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [profileImageLoaded, setProfileImageLoaded] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const caseStudyDialogRef = useRef<HTMLDialogElement>(null);
  const t = copy[locale];
  const featuredTalk = talks[0];
  const whatsappUrl = whatsappMessages[locale];

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const savedTheme = localStorage.getItem(
        "portfolio-theme",
      ) as Theme | null;
      const savedLocale = localStorage.getItem(
        "portfolio-locale",
      ) as Locale | null;
      const nextTheme =
        savedTheme ??
        (matchMedia("(prefers-color-scheme: light)").matches
          ? "light"
          : "dark");
      const nextLocale = savedLocale ?? "es";
      setTheme(nextTheme);
      setLocale(nextLocale);
      document.documentElement.dataset.theme = nextTheme;
      document.documentElement.lang = nextLocale;
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    let ticking = false;
    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const totalHeight =
            document.documentElement.scrollHeight - window.innerHeight;
          const currentProgress =
            totalHeight > 0 ? window.scrollY / totalHeight : 0;
          setScrollProgress(Math.min(Math.max(currentProgress, 0), 1));
          setShowScrollTop(window.scrollY > 380);
          ticking = false;
        });
        ticking = true;
      }
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText("mickychog@gmail.com");
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2200);
    } catch {
      window.location.href = "mailto:mickychog@gmail.com";
    }
  };

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (selectedCertificate) {
      if (!dialog.open) dialog.showModal();
    } else {
      if (dialog.open) dialog.close();
    }
  }, [selectedCertificate]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if ("closedBy" in HTMLDialogElement.prototype) return;
    const isOutside = (event: PointerEvent) => {
      const rect = dialog.getBoundingClientRect();
      return (
        event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom
      );
    };
    let pressedOutside = false;
    const onPointerDown = (event: PointerEvent) => {
      pressedOutside = isOutside(event);
    };
    const onPointerUp = (event: PointerEvent) => {
      if (pressedOutside && isOutside(event)) {
        dialog.close();
      }
      pressedOutside = false;
    };
    dialog.addEventListener("pointerdown", onPointerDown);
    dialog.addEventListener("pointerup", onPointerUp);
    return () => {
      dialog.removeEventListener("pointerdown", onPointerDown);
      dialog.removeEventListener("pointerup", onPointerUp);
    };
  }, []);

  useEffect(() => {
    const dialog = caseStudyDialogRef.current;
    if (!dialog) return;
    if (selectedProject) {
      if (!dialog.open) dialog.showModal();
    } else {
      if (dialog.open) dialog.close();
    }
  }, [selectedProject]);

  useEffect(() => {
    const dialog = caseStudyDialogRef.current;
    if (!dialog) return;
    if ("closedBy" in HTMLDialogElement.prototype) return;
    const isOutside = (event: PointerEvent) => {
      const rect = dialog.getBoundingClientRect();
      return (
        event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom
      );
    };
    let pressedOutside = false;
    const onPointerDown = (event: PointerEvent) => {
      pressedOutside = isOutside(event);
    };
    const onPointerUp = (event: PointerEvent) => {
      if (pressedOutside && isOutside(event)) {
        dialog.close();
      }
      pressedOutside = false;
    };
    dialog.addEventListener("pointerdown", onPointerDown);
    dialog.addEventListener("pointerup", onPointerUp);
    return () => {
      dialog.removeEventListener("pointerdown", onPointerDown);
      dialog.removeEventListener("pointerup", onPointerUp);
    };
  }, []);

  const onDialogClose = useCallback(() => setSelectedCertificate(null), []);
  const onCaseStudyClose = useCallback(() => setSelectedProject(null), []);

  const openCaseStudy = (project: Project) => {
    setEvidenceCategory("all");
    setActiveEvidenceIndex(0);
    setSelectedProject(project);
  };

  const filteredEvidences = useMemo(() => {
    const list = selectedProject?.caseStudy?.evidences ?? [];
    return evidenceCategory === "all"
      ? list
      : list.filter((item) => item.category === evidenceCategory);
  }, [selectedProject, evidenceCategory]);

  const activeEvidence =
    filteredEvidences[activeEvidenceIndex] ?? filteredEvidences[0] ?? null;

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as HTMLElement | null;
      if (!target?.closest(".site-header")) {
        setMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("pointerdown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("pointerdown", onPointerDown);
    };
  }, [menuOpen]);

  const changeTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.dataset.theme = next;
    localStorage.setItem("portfolio-theme", next);
  };

  const changeLocale = () => {
    const next = locale === "es" ? "en" : "es";
    setLocale(next);
    document.documentElement.lang = next;
    localStorage.setItem("portfolio-locale", next);
  };

  const filteredProjects = useMemo(() => {
    const active = canonicalFilters[filterIndex];
    return active === "Todos"
      ? projects
      : projects.filter((project) => project.type === active);
  }, [filterIndex]);

  const allCertificates = certificates.map((item) =>
    localizeCertificate(item, locale),
  );

  const submitContact = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormStatus(locale === "es" ? "Enviando…" : "Sending…");
    setFormStatusType("sending");
    setIsSubmitting(true);
    const form = event.currentTarget;
    const payload = Object.fromEntries(new FormData(form).entries()) as Record<
      string,
      FormDataEntryValue
    >;
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = (await response.json()) as {
        message?: string;
        error?: string;
        fallback?: boolean;
      };
      if (response.ok) {
        setFormStatus(
          locale === "es"
            ? "¡Mensaje enviado correctamente! Gracias por contactarme."
            : "Message sent successfully! Thank you for contacting me.",
        );
        setFormStatusType("success");
        form.reset();
        return;
      }
      setFormStatus(
        result.error ??
          (locale === "es" ? "No se pudo enviar." : "Could not send."),
      );
      setFormStatusType("error");
      if (result.fallback) {
        window.location.href = `mailto:mickychog@gmail.com?subject=${encodeURIComponent(String(payload.subject ?? "Contacto desde el portafolio"))}&body=${encodeURIComponent(String(payload.message ?? ""))}`;
      }
    } catch {
      setFormStatus(
        locale === "es"
          ? "No se pudo conectar. Inténtalo nuevamente."
          : "Could not connect. Try again.",
      );
      setFormStatusType("error");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main>
      <MotionEffects />
      <div
        className="scroll-progress-bar"
        style={{ transform: `scaleX(${scrollProgress})` }}
        aria-hidden="true"
      />
      <div className="ambient-background" aria-hidden="true">
        <span className="ambient-orb orb-a" />
        <span className="ambient-orb orb-b" />
        <span className="ambient-orb orb-c" />
        <span className="ambient-grid" />
      </div>

      <header className="site-header">
        <a
          className="brand"
          href="#inicio"
          aria-label={locale === "es" ? "Ir al inicio" : "Go to home"}
        >
          <span className="brand-mark">MC</span>
          <span>Miguel A. Choque</span>
        </a>
        <nav
          className={menuOpen ? "nav-open" : ""}
          aria-label={
            locale === "es" ? "Navegación principal" : "Main navigation"
          }
        >
          {navigationIds.map((id, index) => (
            <a key={id} href={`#${id}`} onClick={() => setMenuOpen(false)}>
              {t.nav[index]}
            </a>
          ))}
        </nav>
        <div className="header-actions">
          <button
            className="quiet-button has-tooltip"
            data-tooltip={t.tooltips.language}
            type="button"
            onClick={changeLocale}
            aria-label={t.tooltips.language}
          >
            {locale.toUpperCase()}
          </button>
          <button
            className="icon-button has-tooltip"
            data-tooltip={t.tooltips.theme}
            type="button"
            onClick={changeTheme}
            aria-label={t.tooltips.theme}
          >
            <span aria-hidden="true">{theme === "dark" ? "☼" : "◐"}</span>
          </button>
          <button
            className="menu-button"
            type="button"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label={locale === "es" ? "Abrir menú" : "Open menu"}
          >
            {menuOpen ? "×" : "≡"}
          </button>
        </div>
      </header>

      <section className="hero" id="inicio">
        <MeteorCanvas />
        <div className="hero-copy hero-enter">
          <p className="eyebrow">
            <span /> {t.available}
          </p>
          <h1>
            <span className="hero-kicker">{t.heroKicker}</span>
            <strong>{t.heroTitle}</strong>
          </h1>
          <p className="hero-description">{t.intro}</p>
          <ul
            className="hero-tech"
            aria-label={
              locale === "es" ? "Tecnologías principales" : "Core technologies"
            }
          >
            {heroTechnologies.map((technology) => (
              <li key={technology}>{technology}</li>
            ))}
          </ul>
          <div className="hero-actions">
            <a
              className="primary-button has-tooltip"
              data-tooltip={t.tooltips.projects}
              href="#proyectos"
            >
              {t.projectsButton} <span aria-hidden="true">↗</span>
            </a>
            <a
              className="secondary-button has-tooltip"
              data-tooltip={t.tooltips.contact}
              href="#contacto"
            >
              {t.contactButton}
            </a>
            <a
              className="text-button has-tooltip"
              data-tooltip={t.tooltips.cv}
              href="/cv-miguel-choque.pdf"
              target="_blank"
              rel="noreferrer"
            >
              {t.download}
            </a>
          </div>
          <div className="social-row">
            <span>{t.findMe}</span>
            <a
              className="has-tooltip"
              data-tooltip={t.tooltips.github}
              href="https://github.com/mickychog"
              target="_blank"
              rel="noreferrer"
            >
              <FaGithub className="brand-icon" aria-hidden="true" />
              GitHub
            </a>
            <a
              className="has-tooltip"
              data-tooltip={t.tooltips.linkedin}
              href="https://linkedin.com/in/miguel-choque-garcia"
              target="_blank"
              rel="noreferrer"
            >
              <FaLinkedin className="brand-icon" aria-hidden="true" />
              LinkedIn
            </a>
            <button
              className={`copy-email-btn has-tooltip ${copiedEmail ? "is-copied" : ""}`}
              data-tooltip={
                copiedEmail
                  ? locale === "es"
                    ? "¡Copiado!"
                    : "Copied!"
                  : locale === "es"
                    ? "Copiar correo"
                    : "Copy email"
              }
              type="button"
              onClick={copyEmail}
              aria-label={copiedEmail ? "Email copied" : "Copy email"}
            >
              {copiedEmail ? (
                <FaCheck aria-hidden="true" />
              ) : (
                <SiGmail className="brand-icon" aria-hidden="true" />
              )}
              <span>
                {copiedEmail
                  ? locale === "es"
                    ? "¡Copiado!"
                    : "Copied!"
                  : "Gmail"}
              </span>
            </button>
          </div>
        </div>
        <div
          className="portrait-stage hero-enter hero-enter-delay"
          aria-label={
            locale === "es"
              ? "Tarjeta profesional de Miguel"
              : "Miguel's professional card"
          }
        >
          <div className="portrait-halo" aria-hidden="true" />
          <div className="portrait-card">
            <div
              className={`portrait-photo${profileImageLoaded ? " is-loaded" : ""}`}
            >
              <Image
                className="portrait-photo-image"
                src={profileImagePath}
                alt={
                  locale === "es"
                    ? "Fotografía profesional de Miguel Angel Choque Garcia"
                    : "Professional portrait of Miguel Angel Choque Garcia"
                }
                fill
                priority
                sizes="(max-width: 720px) 92vw, 370px"
                onLoad={() => setProfileImageLoaded(true)}
                onError={() => setProfileImageLoaded(false)}
              />
              <span className="portrait-initials" aria-hidden="true">
                MC
              </span>
            </div>
            <span className="portrait-status">{t.identityRole}</span>
            <div className="portrait-identity">
              <strong>
                Miguel Angel
                <br />
                Choque Garcia
              </strong>
              <span>{t.identityLine}</span>
            </div>
            <small>{t.photoPending}</small>
          </div>
          <span className="floating-chip chip-one">Frontend</span>
          <span className="floating-chip chip-two">Backend</span>
          <span className="floating-chip chip-three">DevOps</span>
        </div>
        <dl
          className="metrics"
          aria-label={
            locale === "es" ? "Logros destacados" : "Selected outcomes"
          }
        >
          {t.metrics.map(([value, label], index) => {
            const visual = metricVisuals[index] ?? metricVisuals[0];
            const MetricIcon = visual.icon;

            return (
              <div
                className="metric-card"
                data-tone={visual.tone}
                key={label}
                data-reveal
                data-delay={String((index % 4) + 1)}
              >
                <span className="metric-icon" aria-hidden="true">
                  <MetricIcon />
                </span>
                <dt>{value}</dt>
                <dd>{label}</dd>
              </div>
            );
          })}
        </dl>
      </section>

      <section
        className="section stack-section"
        id="stack"
        aria-labelledby="stack-title"
      >
        <div className="section-heading" data-reveal>
          <div>
            <p className="section-index">Stack & Skills</p>
            <h2 id="stack-title">{t.stackTitle}</h2>
            <p className="section-lead">{t.stackLead}</p>
          </div>
        </div>
        <div className="skill-grid">
          {skillGroups.map((group, index) => (
            <article
              className="skill-card"
              key={group.title.es}
              data-reveal
              data-delay={String((index % 3) + 1)}
            >
              <div className="skill-card-head">
                <span>
                  <CardIcon name={group.icon} />
                </span>
                <div>
                  <h3>{group.title[locale]}</h3>
                  <p>{group.lead[locale]}</p>
                </div>
              </div>
              <ul>
                {group.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
        <div className="secondary-skills">
          <article data-reveal data-delay="1">
            <header>
              <CardIcon name="tools" />
              <span className="category">{t.alsoWork}</span>
            </header>
            <div>
              {[
                "Go",
                "Java",
                "Python",
                "PHP",
                "C++",
                "Firebase",
                "Swagger",
              ].map((item) => (
                <small key={item}>{item}</small>
              ))}
            </div>
          </article>
          <article data-reveal data-delay="2">
            <header>
              <CardIcon name="teamwork" />
              <span className="category">{t.teamwork}</span>
            </header>
            <div>
              {[
                "Scrum",
                "Agile",
                "Git",
                "Clean Code",
                "Jira",
                "Remote",
                "Documentation",
              ].map((item) => (
                <small key={item}>{item}</small>
              ))}
            </div>
          </article>
        </div>
      </section>

      <section
        className="section about-section"
        id="sobre-mi"
        aria-labelledby="about-title"
      >
        <div className="about-intro" data-reveal>
          <div>
            <p className="section-index">
              {locale === "es" ? "Sobre mí" : "About"}
            </p>
            <h2 id="about-title">{t.aboutTitle}</h2>
          </div>
          <div className="about-copy">
            {t.aboutText.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
            <div className="focus-row">
              <span>{t.currentFocus}</span>
              {["Full Stack", "Cloud & DevOps", "Applied AI"].map((item) => (
                <small key={item}>{item}</small>
              ))}
            </div>
          </div>
        </div>
        <div className="contribution-block">
          <h3 data-reveal>{t.contributionTitle}</h3>
          <div className="contribution-grid">
            {contributions.map((item, index) => (
              <article
                key={item.title.es}
                data-reveal
                data-delay={String((index % 3) + 1)}
              >
                <span>
                  <CardIcon name={item.icon} />
                </span>
                <h4>{item.title[locale]}</h4>
                <p>{item.text[locale]}</p>
              </article>
            ))}
          </div>
        </div>
        <div className="approach-block" data-reveal>
          <h3>{t.approachTitle}</h3>
          <ol>
            {approach.map((step, index) => (
              <li key={step.n} data-reveal data-delay={String(index + 1)}>
                <div className="approach-step-head">
                  <span className="approach-step-number">{step.n}</span>
                  <CardIcon name={step.icon} />
                </div>
                <strong>{step[locale]}</strong>
                <p>{step.text[locale]}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section
        className="section"
        id="proyectos"
        aria-labelledby="projects-title"
      >
        <div className="section-heading" data-reveal>
          <div>
            <p className="section-index">
              {locale === "es" ? "Trabajo" : "Work"}
            </p>
            <h2 id="projects-title">{t.projectsTitle}</h2>
            <p className="section-lead">{t.projectsLead}</p>
          </div>
        </div>
        <div
          className="filter-tabs"
          data-reveal
          role="group"
          aria-label={locale === "es" ? "Filtrar proyectos" : "Filter projects"}
        >
          {t.filters.map((label, index) => (
            <button
              type="button"
              className={filterIndex === index ? "active" : ""}
              onClick={() => setFilterIndex(index)}
              key={label}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="project-grid">
          {filteredProjects.map((project, index) => (
            <article
              className="project-card"
              key={project.name}
              data-reveal
              data-delay={String((index % 3) + 1)}
            >
              <div className="card-corner-icon">
                <CardIcon
                  name={
                    project.type === "Backend"
                      ? "backend"
                      : project.type === "IA y datos"
                        ? "ai"
                        : project.type === "Cloud & DevOps"
                          ? "cloud"
                          : "fullstack"
                  }
                />
              </div>
              <p className="project-role">{project.role[locale]}</p>
              <h3>{project.name}</h3>
              <p>{project.description[locale]}</p>
              <strong>{project.result[locale]}</strong>
              <ul className="tag-list" aria-label="Technologies">
                {project.stack.map((tag) => (
                  <li key={tag}>{tag}</li>
                ))}
              </ul>
              <div className="project-card-actions">
                {project.caseStudy && (
                  <button
                    type="button"
                    className="project-code-link project-case-btn has-tooltip"
                    data-tooltip={`${t.viewCaseStudy}: ${project.name}`}
                    onClick={() => openCaseStudy(project)}
                  >
                    <FaFolderOpen aria-hidden="true" />
                    {t.viewCaseStudy}
                    <span aria-hidden="true">↗</span>
                  </button>
                )}
                {project.liveUrl && (
                  <a
                    className="project-code-link has-tooltip"
                    data-tooltip={`${t.visitPage}: ${project.name}`}
                    href={project.liveUrl}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`${t.visitPage}: ${project.name}`}
                  >
                    <FaGlobe aria-hidden="true" />
                    {t.visitPage}
                    <span aria-hidden="true">↗</span>
                  </a>
                )}
                {project.codeUrl && (
                  <a
                    className="project-code-link has-tooltip"
                    data-tooltip={`${t.viewCode}: ${project.name}`}
                    href={project.codeUrl}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`${t.viewCode}: ${project.name}`}
                  >
                    <FaGithub aria-hidden="true" />
                    {t.viewCode}
                    <span aria-hidden="true">↗</span>
                  </a>
                )}
              </div>
            </article>
          ))}
        </div>
        {!filteredProjects.length && (
          <p className="empty-state">
            {locale === "es"
              ? "No hay proyectos publicados en esta categoría todavía."
              : "No projects have been published in this category yet."}
          </p>
        )}
      </section>

      <section
        className="section"
        id="experiencia"
        aria-labelledby="experience-title"
      >
        <p className="section-index" data-reveal>
          {locale === "es" ? "Trayectoria" : "Journey"}
        </p>
        <h2 id="experience-title" data-reveal>
          {t.experienceTitle}
        </h2>
        <div className="timeline">
          {experiences.map((experience) => (
            <article
              className="timeline-item"
              key={`${experience.company}-${experience.period.es}`}
              data-reveal
            >
              <time>{experience.period[locale]}</time>
              <div className="timeline-dot" />
              <div>
                <span className="category">{experience.category}</span>
                <h3>{experience.role[locale]}</h3>
                <h4>{experience.company}</h4>
                <p>{experience.description[locale]}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section
        className="section"
        id="formacion"
        aria-labelledby="education-title"
      >
        <p className="section-index" data-reveal>
          {locale === "es" ? "Aprendizaje" : "Learning"}
        </p>
        <h2 id="education-title" data-reveal>
          {t.educationTitle}
        </h2>
        <div className="education-grid">
          {education.map((item, index) => (
            <article
              className="education-card"
              key={item.degree.es}
              data-reveal
              data-delay={String((index % 2) + 1)}
            >
              <div className="card-heading-icon">
                <CardIcon name="education" />
                <span>{item.period}</span>
              </div>
              <h3>{item.degree[locale]}</h3>
              <p>{item.institution}</p>
              <strong>{item.status[locale]}</strong>
            </article>
          ))}
        </div>
        <div className="certificate-grid">
          {allCertificates.map((certificate, index) => (
            <article
              className="certificate-card"
              key={`${certificate.title}-${index}`}
              data-reveal
              data-delay={String((index % 3) + 1)}
            >
              <div>
                <div className="card-heading-icon">
                  <CardIcon name="certificate" />
                  <span>{certificate.organization}</span>
                </div>
                <h3>{certificate.title}</h3>
                <p>{certificate.period}</p>
              </div>
              <button
                className="has-tooltip"
                data-tooltip={certificate.summary}
                type="button"
                onClick={() => setSelectedCertificate(certificate)}
              >
                {t.certificate} <span aria-hidden="true">↗</span>
              </button>
            </article>
          ))}
        </div>
      </section>

      <section
        className="section talks-section"
        id="charlas"
        aria-labelledby="talks-title"
      >
        <MeteorCanvas />
        <div className="talks-heading" data-reveal>
          <div>
            <p className="section-index">
              {locale === "es" ? "Charlas y comunidad" : "Speaking & community"}
            </p>
            <h2 id="talks-title">{t.talksTitle}</h2>
            <p className="section-lead">{t.talksLead}</p>
            <a
              className="secondary-button has-tooltip"
              data-tooltip={t.tooltips.linkedin}
              href="https://linkedin.com/in/miguel-choque-garcia"
              target="_blank"
              rel="noreferrer"
            >
              {t.talksCta} ↗
            </a>
          </div>
          <article className="talk-feature" data-reveal>
            <Image
              className="talk-feature-image"
              src={featuredTalk.image}
              alt={featuredTalk.imageAlt[locale]}
              fill
              sizes="(max-width: 920px) 100vw, 42vw"
            />
            <span className="talk-feature-badge">{t.talksDelivered}</span>
            <div className="talk-feature-content">
              <small>{featuredTalk.event}</small>
              <h3>{featuredTalk.title[locale]}</h3>
              <p>{featuredTalk.description[locale]}</p>
              <div
                className="talk-feature-tags"
                aria-label={
                  locale === "es"
                    ? "Tecnologías de la charla"
                    : "Talk technologies"
                }
              >
                {featuredTalk.tags.map((tag) => (
                  <span key={tag}>{tag}</span>
                ))}
              </div>
              <div className="talk-feature-footer">
                <span>
                  {featuredTalk.date[locale]} · {featuredTalk.location}
                </span>
                <a
                  className="talk-feature-link has-tooltip"
                  data-tooltip={t.tooltips.talkPost}
                  href={featuredTalk.postUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  {t.talksViewPost} ↗
                </a>
              </div>
            </div>
          </article>
        </div>
        <p className="talk-more-label" data-reveal>
          {t.talksMore}
        </p>
        <div className="talk-grid">
          {talkTopics.map((topic, index) => (
            <article
              key={topic.title.es}
              data-reveal
              data-delay={String((index % 3) + 1)}
            >
              <span>
                <CardIcon name={topic.icon} />
              </span>
              <div>
                <h3>{topic.title[locale]}</h3>
                <p>{topic.text[locale]}</p>
              </div>
              <small>{t.talksTopic}</small>
            </article>
          ))}
        </div>
      </section>

      <section
        className="contact section"
        id="contacto"
        aria-labelledby="contact-title"
      >
        <div className="contact-copy" data-reveal>
          <p className="section-index">
            {locale === "es" ? "Contacto" : "Contact"}
          </p>
          <h2 id="contact-title">{t.contactTitle}</h2>
          <p className="section-lead">{t.contactLead}</p>
          <div className="contact-links" data-reveal>
            <button
              className={`copy-email-btn has-tooltip ${copiedEmail ? "is-copied" : ""}`}
              data-tooltip={
                copiedEmail
                  ? locale === "es"
                    ? "¡Copiado!"
                    : "Copied!"
                  : locale === "es"
                    ? "Copiar al portapapeles"
                    : "Copy to clipboard"
              }
              type="button"
              onClick={copyEmail}
              aria-label={copiedEmail ? "Email copied" : "Copy email"}
            >
              {copiedEmail ? (
                <FaCheck aria-hidden="true" />
              ) : (
                <SiGmail className="brand-icon" aria-hidden="true" />
              )}
              <span>
                {copiedEmail
                  ? locale === "es"
                    ? "¡Copiado!"
                    : "Copied!"
                  : "mickychog@gmail.com"}
              </span>
            </button>
            <a
              className="has-tooltip"
              data-tooltip={t.tooltips.linkedin}
              href="https://linkedin.com/in/miguel-choque-garcia"
              target="_blank"
              rel="noreferrer"
            >
              <FaLinkedin className="brand-icon" aria-hidden="true" />
              LinkedIn
            </a>
            <a
              className="has-tooltip"
              data-tooltip={t.tooltips.whatsapp}
              href={whatsappUrl}
              target="_blank"
              rel="noreferrer"
            >
              <FaWhatsapp className="brand-icon" aria-hidden="true" />
              +591 72084428
            </a>
          </div>
        </div>
        <form className="contact-form" onSubmit={submitContact} data-reveal>
          <label>
            {t.form[0]}
            <input required name="name" autoComplete="name" />
          </label>
          <label>
            {t.form[1]}
            <input required name="email" type="email" autoComplete="email" />
          </label>
          <label>
            {t.form[2]}
            <input required name="subject" />
          </label>
          <label>
            {t.form[3]}
            <textarea required name="message" rows={5} minLength={20} />
          </label>
          <input
            name="website"
            className="honeypot"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
          />
          <button
            className="primary-button has-tooltip"
            data-tooltip={
              locale === "es"
                ? "Enviar el mensaje a mi correo"
                : "Send the message to my email"
            }
            type="submit"
            disabled={isSubmitting}
          >
            {t.form[4]} <span aria-hidden="true">↗</span>
          </button>
          <p
            className={`form-status ${formStatus ? "is-visible" : ""} ${formStatusType === "success" ? "is-success" : ""} ${formStatusType === "error" ? "is-error" : ""}`}
            role="status"
            aria-live="polite"
          >
            {formStatusType === "success" && <FaCheck aria-hidden="true" />}
            {formStatus}
          </p>
        </form>
      </section>

      <footer className="site-footer">
        <div className="footer-main">
          <div className="footer-identity">
            <span className="brand-mark">MC</span>
            <h2>
              Miguel Angel
              <br />
              Choque Garcia
            </h2>
            <p>{t.footerRole}</p>
            <span>{t.footerLine}</span>
          </div>
          <div className="footer-group">
            <strong>{t.footerSocial}</strong>
            <a
              href="https://github.com/mickychog"
              target="_blank"
              rel="noreferrer"
            >
              <FaGithub className="brand-icon" aria-hidden="true" />
              GitHub
            </a>
            <a
              href="https://linkedin.com/in/miguel-choque-garcia"
              target="_blank"
              rel="noreferrer"
            >
              <FaLinkedin className="brand-icon" aria-hidden="true" />
              LinkedIn
            </a>
            <a href="mailto:mickychog@gmail.com">
              <SiGmail className="brand-icon" aria-hidden="true" />
              Gmail
            </a>
            <a href={whatsappUrl} target="_blank" rel="noreferrer">
              <FaWhatsapp className="brand-icon" aria-hidden="true" />
              WhatsApp
            </a>
          </div>
          <div className="footer-group">
            <strong>{t.footerNav}</strong>
            {navigationIds.slice(1).map((id, index) => (
              <a href={`#${id}`} key={id}>
                {t.nav[index + 1]}
              </a>
            ))}
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} Miguel Angel Choque Garcia</span>
          <span>{t.footerMade} 🇧🇴</span>
          <a href="#inicio">
            {locale === "es" ? "Volver arriba" : "Back to top"} ↑
          </a>
        </div>
      </footer>

      <button
        className={`scroll-top-button has-tooltip ${showScrollTop ? "is-visible" : ""}`}
        data-tooltip={locale === "es" ? "Volver arriba" : "Back to top"}
        type="button"
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        aria-label={locale === "es" ? "Volver arriba" : "Back to top"}
      >
        <FaArrowUp aria-hidden="true" />
      </button>

      <dialog
        ref={dialogRef}
        className="certificate-dialog"
        aria-labelledby="certificate-title"
        onClose={onDialogClose}
        {...({ closedby: "any" } as Record<string, string>)}
      >
        {selectedCertificate && (
          <div className="certificate-modal">
            <button
              className="modal-close"
              type="button"
              onClick={() => setSelectedCertificate(null)}
              aria-label={t.close}
            >
              ×
            </button>
            <p className="section-index">
              {locale === "es" ? "Credencial" : "Credential"}
            </p>
            <h2 id="certificate-title">{selectedCertificate.title}</h2>
            <h3>{selectedCertificate.organization}</h3>
            <p>{selectedCertificate.summary}</p>
            <ul className="tag-list">
              {selectedCertificate.tags.map((tag) => (
                <li key={tag}>{tag}</li>
              ))}
            </ul>
            {selectedCertificate.preview?.type === "image" && (
              <div className="certificate-image-wrap">
                <Image
                  src={selectedCertificate.preview.src}
                  alt={`${selectedCertificate.title} — ${selectedCertificate.organization}`}
                  width={1400}
                  height={900}
                />
              </div>
            )}
            {selectedCertificate.preview?.type === "pdf" && (
              <div className="certificate-document-wrap">
                <iframe
                  src={selectedCertificate.preview.src}
                  title={`${selectedCertificate.title} — PDF`}
                  loading="lazy"
                />
              </div>
            )}
            {selectedCertificate.preview?.type === "embed" && (
              <div className="certificate-document-wrap">
                <iframe
                  src={selectedCertificate.preview.src}
                  title={`${selectedCertificate.title} — ${selectedCertificate.organization}`}
                  loading="lazy"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allow="fullscreen"
                />
              </div>
            )}
            {!selectedCertificate.preview &&
              !selectedCertificate.credentialUrl && (
                <div className="certificate-preview">
                  <span aria-hidden="true">◇</span>
                  <p>
                    {locale === "es"
                      ? "La vista previa verificable del certificado estará disponible próximamente."
                      : "The verifiable certificate preview will be available soon."}
                  </p>
                </div>
              )}
            {selectedCertificate.credentialUrl && (
              <a
                className="primary-button"
                href={selectedCertificate.credentialUrl}
                target="_blank"
                rel="noreferrer"
              >
                {locale === "es"
                  ? "Ver credencial verificada"
                  : "View verified credential"}
                <span aria-hidden="true">↗</span>
              </a>
            )}
          </div>
        )}
      </dialog>

      <dialog
        ref={caseStudyDialogRef}
        className="case-study-dialog"
        aria-labelledby="case-study-title"
        onClose={onCaseStudyClose}
        {...({ closedby: "any" } as Record<string, string>)}
      >
        {selectedProject?.caseStudy && (
          <div className="case-study-modal">
            <button
              className="modal-close"
              type="button"
              onClick={() => setSelectedProject(null)}
              aria-label={t.close}
            >
              ×
            </button>
            <p className="section-index">
              {selectedProject.caseStudy.badge[locale]}
            </p>
            <h2 id="case-study-title">{selectedProject.name}</h2>
            <p className="case-study-subtitle">
              {selectedProject.caseStudy.subtitle[locale]}
            </p>
            <p className="case-study-overview">
              {selectedProject.caseStudy.overview[locale]}
            </p>

            <div className="case-study-privacy" role="note">
              <FaShieldHalved aria-hidden="true" />
              <span>{selectedProject.caseStudy.privacyNote[locale]}</span>
            </div>

            <dl className="case-study-metrics">
              {selectedProject.caseStudy.metrics.map((metric) => (
                <div key={metric.value}>
                  <dt>{metric.value}</dt>
                  <dd>{metric.label[locale]}</dd>
                </div>
              ))}
            </dl>

            <div className="case-study-gallery-head">
              <h3>{t.caseStudyGallery}</h3>
              <div
                className="case-study-tabs"
                role="group"
                aria-label={t.caseStudyGallery}
              >
                {(
                  [
                    ["all", t.caseStudyTabs.all],
                    ["interface", t.caseStudyTabs.interface],
                    ["architecture", t.caseStudyTabs.architecture],
                    ["benchmarks", t.caseStudyTabs.benchmarks],
                  ] as const
                ).map(([key, label]) => {
                  const count =
                    key === "all"
                      ? selectedProject.caseStudy!.evidences.length
                      : selectedProject.caseStudy!.evidences.filter(
                          (item) => item.category === key,
                        ).length;
                  if (count === 0) return null;
                  return (
                    <button
                      key={key}
                      type="button"
                      className={evidenceCategory === key ? "active" : ""}
                      onClick={() => {
                        setEvidenceCategory(key);
                        setActiveEvidenceIndex(0);
                      }}
                    >
                      {label} <span>{count}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {activeEvidence && (
              <div className="case-study-stage">
                <div
                  className={`case-study-image-frame${
                    activeEvidence.category === "architecture"
                      ? " is-light-canvas"
                      : ""
                  }`}
                >
                  <Image
                    src={activeEvidence.src}
                    alt={`${selectedProject.name} — ${activeEvidence.title[locale]}`}
                    width={activeEvidence.width}
                    height={activeEvidence.height}
                    sizes="(max-width: 920px) 92vw, 960px"
                  />
                </div>
                <div className="case-study-caption-bar">
                  <div>
                    <strong>{activeEvidence.title[locale]}</strong>
                    <p>{activeEvidence.caption[locale]}</p>
                  </div>
                  {filteredEvidences.length > 1 && (
                    <div className="case-study-nav">
                      <span>
                        {activeEvidenceIndex + 1} / {filteredEvidences.length}
                      </span>
                      <button
                        type="button"
                        aria-label={t.caseStudyPrev}
                        onClick={() =>
                          setActiveEvidenceIndex((prev) =>
                            prev === 0
                              ? filteredEvidences.length - 1
                              : prev - 1,
                          )
                        }
                      >
                        ←
                      </button>
                      <button
                        type="button"
                        aria-label={t.caseStudyNext}
                        onClick={() =>
                          setActiveEvidenceIndex((prev) =>
                            prev === filteredEvidences.length - 1
                              ? 0
                              : prev + 1,
                          )
                        }
                      >
                        →
                      </button>
                    </div>
                  )}
                </div>

                {filteredEvidences.length > 1 && (
                  <div className="case-study-thumbs">
                    {filteredEvidences.map((item, idx) => (
                      <button
                        key={item.src}
                        type="button"
                        className={`case-study-thumb${
                          idx === activeEvidenceIndex ? " is-active" : ""
                        }`}
                        onClick={() => setActiveEvidenceIndex(idx)}
                      >
                        <Image
                          src={item.src}
                          alt={item.title[locale]}
                          width={240}
                          height={140}
                        />
                        <span>{item.title[locale]}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            <div className="case-study-highlights">
              <h3>{t.caseStudyHighlights}</h3>
              <ul>
                {selectedProject.caseStudy.highlights[locale].map((point) => (
                  <li key={point}>
                    <FaCheck aria-hidden="true" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            <ul className="tag-list" aria-label="Technologies">
              {selectedProject.stack.map((tag) => (
                <li key={tag}>{tag}</li>
              ))}
            </ul>
          </div>
        )}
      </dialog>
    </main>
  );
}
