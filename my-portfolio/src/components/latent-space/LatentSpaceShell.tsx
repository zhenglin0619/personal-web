"use client";

import { useEffect, useMemo, useState, type CSSProperties } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import { ChevronLeft, ChevronRight, FileText, Github, Linkedin, Mail, User } from "lucide-react";
import LatentSpaceScene from "./LatentSpaceScene";
import type { ClusterId, Palette } from "./types";

/** Painting images for the Interests → Painting carousel. */
const PAINTING_IMAGES = [
  { src: "/paintings/painting_vege.png", alt: "Vegetables and produce", title: "Four-Season Vegetables" },
  { src: "/paintings/painting_plant.png", alt: "Tropical plants", title: "Tropical Plants" },
  { src: "/paintings/painting_building1.png", alt: "Gongtan Tian Family Watchtower", title: "Gongtan Ancient Town" },
  { src: "/paintings/painting_building2.png", alt: "Traditional Chinese village", title: "Gongtan Tian‘s Attic" },
];

/** Brief intro shown in the profile modal. */
const BRIEF_INTRO = (
  <>
    <p className="mb-4">
      Hi, I&apos;m Zhenglin Wang, a senior at Boston University, majoring in Applied Mathematics and minoring in Computer Science. I&apos;ve worked on projects involving machine learning, statistical analysis, and database systems using tools like Python, R, and SQL.
    </p>
    <p>
      Outside of work and studies, I enjoy traveling around the world, watching movies, playing games, and listening to music. If you have any questions or just want to chat, don&apos;t hesitate to reach out at zhenglin0619@gmail.com!
    </p>
  </>
);

/** Update these URLs to match your profiles and files. */
const CONTACT_BAR = {
  github: "https://github.com/zhenglin0619",
  linkedin: "https://www.linkedin.com/in/zhenglin-wang",
  email: "mailto:zlwang@bu.edu",
  resume: "/wang_zhenglin_cv.pdf",
};

const DEFAULT_PALETTE: Palette = {
  primary: "#0070f3",
  secondary: "#00ff41",
  primaryDim: "#0048a8",
  secondaryDim: "#007e2a",
};

type ClusterContent = {
  title: string;
  tagline: string;
  description: string;
  details?: string[];
  itemNodes?: Array<{
    label: string;
    summary: string;
    details?: string[];
  }>;
};

const clusterContent: Record<ClusterId, ClusterContent> = {
  education: {
    title: "Education",
    tagline: "",
    description:
      "Boston University — Bachelor of Arts in Applied Mathematics, Minor in Computer Science.",
    itemNodes: [
      {
        label: "Boston University",
        summary:
          "Bachelor of Arts in Applied Mathematics with a Minor in Computer Science (Jan 2023 - May 2026)",
        details: [
          "GPA: 3.92/4.00 · Major GPA: 4.00/4.00",
          "Honors: Dean's List",
          "Coursework: Multivariate Calculus, Linear Algebra, Differential Equations, Probability Theory, Mathematical Statistics, Real Analysis, Complex Analysis, Stochastic Processes, Optimization Methods, Advanced Statistical Analysis, Machine Learning, Data Structures, Algorithms, Database Systems, Artificial Intelligence",
        ],
      },
    ],
  },
  experience: {
    title: "Experiences",
    tagline: "",
    description: "Professional experience across teaching support, analytics, and aviation data systems.",
    itemNodes: [
      {
        label: "Teaching Assistant",
        summary:
          "Department of Mathematics & Statistics at Boston University (Sep 2025 - Dec 2025) · Boston, MA",
        details: [
          "Undergraduate Teaching Assistant for CAS MA121 Calculus for the Life and Social Sciences I",
          "Helped professors prepare and deliver course materials for a class of 120 students, improving performance and comprehension",
          "Organized 5 weekly tutorial sessions, offering customized academic support and sharing learning strategies",
          "Specialized in preparing and designing focused review sessions before each exam",
        ],
      },
      {
        label: "Data Analyst, Blockfish",
        summary: "Data Analyst Intern at Blockfish (June 2025 - Aug 2025) · San Jose, CA",
        details: [
          "Built SQL query logic and partnered with front-end teammates to design a dashboard monitoring system",
          "Contributed to Scrum process with two-week sprint cycles, including backlog tracking and task prioritization",
          "Established SSH remote connections to GPU nodes to monitor real-time status of the MetaY GPU platform, including temperature, power consumption, and load rate",
          "Reviewed cutting-edge LLM research papers, attended Web 3.0 and AI industry networking events to promote products, and assisted in competitive research",
        ],
      },
      {
        label: "Data Analyst, Wangyi",
        summary: "Data Analyst Intern at Chongqing Wangyi Air Tickets Services Co. (July 2024 - Sep 2024) · Chongqing, China",
        details: [
          "Participated in development of an internal website for forecasting flight delay rates and delay risk levels",
          "Integrated and cleaned multi-source data including ticketing system data (8,000 daily), historical flight database, weather information, and airport operational data",
          "Designed three statistical algorithms for delay forecasting based on historical patterns",
          "Reduced annual data procurement costs by approximately 30% - 35% for the company",
        ],
      },
    ],
  },
  research: {
    title: "Researches",
    tagline: "",
    description: "Independent research in robust machine learning and explainable tree-based prediction systems.",
    itemNodes: [
      {
        label: "Noise-Resistant k-NN",
        summary:
          "Research under supervision of Dr. Matthew Neil Moore (Sep 2025 - Present)",
        details: [
          "Developed a noise-resistant extension of k-nearest neighbors by introducing reliability-weighted neighbor aggregation, reducing the influence of mislabeled and atypical training observations",
          "Designed a Reliability-Weighted All-Neighbors (RWAN) framework that replaces hard majority voting with a soft weighting scheme based on both distance and observation reliability",
          "Analyzed methodological strengths and limitations, including robustness, interpretability, computational tradeoffs, and sensitivity to model assumptions",
          "Implemented experiments and visualizations in R, and documented methodology, results, and theoretical motivation in a formal research thesis",
          "Delivered a 15-minute presentation at the MAA Northeastern Section academic conference at Sacred Heart University, titled \"A Noise-Resistant k-Nearest Neighbors Classification\"",
        ],
      },
      {
        label: "Flight Delay Prediction",
        summary:
          "Research under supervision of Professor Shlomo Ta'asan (Aug 2025 - Oct 2025)",
        details: [
          "Proposed a machine learning pipeline for flight delay prediction at Boston Logan Airport (BOS), centered on four tree-based models: Decision Tree, Random Forest, AdaBoost, and XGBoost",
          "Used scikit-learn to train tree ensembles with time-aware cross-validation, applied isotonic calibration, and evaluated performance with ROC-AUC and Brier score to set decision thresholds",
          "Found that XGBoost provided strongest discrimination with ROC-AUC of 0.94 and F1-score of 0.88, while maintaining good probability calibration with Brier score of 0.087",
          "Explained model behavior with SHAP visualization, identifying wind speed and temporal factors as dominant drivers, providing actionable insights for staffing, incident management, and passenger alerts",
        ],
      },
    ],
  },
  interests: {
    title: "Interests",
    tagline: "",
    description: "Hobbies and activities outside of work and studies.",
    itemNodes: [
      {
        label: "Movies",
        summary: "Pending",
        details: [
        ],
      },
      {
        label: "Music",
        summary: "Pending",
        details: [
        ],
      },
      {
        label: "Travel",
        summary: "Pending",
        details: [
        ],
      },
      {
        label: "Painting",
        summary: "Pending",
        details: [
        ],
      },
      {
        label: "Piano",
        summary: "Pending",
        details: [
        ],
      },
    ],
  },
  art: {
    title: "Projects",
    tagline: "",
    description: "Course and personal projects in machine learning, recommendation systems, and interactive applications.",
    itemNodes: [
      {
        label: "Travel Agent Engine",
        summary: "",
        details: [
          "Built a parser to expand travel history strings into per (user, destination) rating rows, merged with destination attributes for data preprocessing",
          "Implemented seven base classifiers (k-NN, Decision Tree, Random Forest, SVM, KMC, LightGBM, XGBoost) and combined them via stacking with a MLR meta-learner for optimal model weighting",
          "Designed an interaction layer to assist users in filtering preferred destinations post-recommendation",
        ],
      },
      {
        label: "Personal Website",
        summary: "",
        details: [
          "Developed and deployed a personal portfolio website using Next.js, React, TypeScript, and Tailwind CSS, with componentized sections for education, experience, research, and projects",
          "Designed an interactive latent-space style 3D scene and node navigation to let visitors explore profile content, with smooth motion transitions and responsive interaction behavior",
          "Engineered reusable detail modals and dynamic content rendering logic so each record can present specific titles, descriptions, logos, and external links without duplicating UI code",
        ],
      },
    ],
  },
};

const clusterColors: Record<ClusterId, string> = {
  education: "#7dc8ff", // brighter blue
  experience: "#00ff41", // green
  research: "#ff3b30", // red
  art: "#ffd84d", // yellow
  interests: "#a855f7", // purple
};

const clusterNodes: Array<{ id: ClusterId; nodeClassName: string; label: string }> = [
  {
    id: "education",
    nodeClassName: "right-[20%] top-40",
    label: "Education",
  },
  {
    id: "experience",
    nodeClassName: "right-[16%] top-[56%] -translate-y-1/2",
    label: "Experiences",
  },
  {
    id: "research",
    nodeClassName: "left-[20%] top-35",
    label: "Researches",
  },
  {
    id: "art",
    nodeClassName: "left-[15%] top-[45%] -translate-y-1/2",
    label: "Projects",
  },
  {
    id: "interests",
    nodeClassName: "left-[17%] top-[61%] -translate-y-1/2",
    label: "Interests",
  },
];

type CSSVarStyle = CSSProperties & Record<`--${string}`, string>;

export default function LatentSpaceShell() {
  const [activeCluster, setActiveCluster] = useState<ClusterId | null>(null);
  const [hasSelectedCluster, setHasSelectedCluster] = useState(false);
  const [selectedItemIndex, setSelectedItemIndex] = useState<number | null>(null);
  const [showIntroModal, setShowIntroModal] = useState(false);
  const [now, setNow] = useState<Date | null>(null);
  const [greetingAlt, setGreetingAlt] = useState(false);
  const [paintingIndex, setPaintingIndex] = useState(0);
  /** Scales 3D point-cloud spread (cluster spatial size). */
  const [clusterSpread, setClusterSpread] = useState(1.25);

  const cssVars = useMemo(() => {
    return {
      "--accent-blue": DEFAULT_PALETTE.primary,
      "--accent-green": DEFAULT_PALETTE.secondary,
      "--accent-blue-dim": DEFAULT_PALETTE.primaryDim,
      "--accent-green-dim": DEFAULT_PALETTE.secondaryDim,
      background: "var(--background)",
    } satisfies CSSVarStyle;
  }, []);

  const effectiveCluster = activeCluster ?? "education";
  const activeContent = clusterContent[effectiveCluster];
  const activeClusterColor = clusterColors[effectiveCluster];

  useEffect(() => {
    const id = window.setInterval(() => {
      setNow(new Date());
    }, 1000);

    return () => {
      window.clearInterval(id);
    };
  }, []);

  useEffect(() => {
    const id = window.setInterval(() => {
      setGreetingAlt((prev) => !prev);
    }, 3000);

    return () => window.clearInterval(id);
  }, []);

  const currentTimeText = now
    ? now.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
      })
    : "--:--:--";

  const selectedItem = selectedItemIndex !== null ? activeContent.itemNodes?.[selectedItemIndex] : null;
  const showBostonLogo =
    !!selectedItem &&
    ((activeCluster === "education" && selectedItem.label === "Boston University") ||
      (activeCluster === "experience" && selectedItem.label === "Teaching Assistant"));
  const showBlockfishLogo =
    !!selectedItem && activeCluster === "experience" && selectedItem.label.includes("Blockfish");
  const showWangyiLogo =
    !!selectedItem && activeCluster === "experience" && selectedItem.label.includes("Wangyi");

  const clusterSpreadPct = (clusterSpread - 0.35) / (2.4 - 0.35);
  // Thumb position 5%–95% so it stays inside track (avoids overflow on mobile)
  const thumbLeftPct = 5 + clusterSpreadPct * 90;

  return (
    <div className="relative w-screen h-screen overflow-hidden" style={cssVars}>
      <div
        className="absolute inset-0"
        onClick={() => {
          setActiveCluster(null);
          setHasSelectedCluster(false);
          setSelectedItemIndex(null);
        }}
      >
        <LatentSpaceScene
          activeCluster={activeCluster}
          palette={DEFAULT_PALETTE}
          clusterSpreadMultiplier={clusterSpread}
        />
      </div>

      {/* UI overlay */}
      <div className="absolute inset-0 pointer-events-none">
        {/* Contact bar: vertical pill */}
        <div className="absolute left-4 top-4 md:left-8 md:top-8 z-20 flex pointer-events-auto">
          <div className="flex flex-col items-center gap-0.5 md:gap-1 rounded-full border-2 border-white/25 bg-neutral-900 px-1.5 py-2 md:px-2.5 md:py-3 shadow-[0_8px_30px_rgba(0,0,0,0.4)]">
            <button
              type="button"
              onClick={() => setShowIntroModal(true)}
              className="flex h-9 w-9 md:h-12 md:w-12 items-center justify-center rounded-full text-white transition-colors hover:bg-white/10"
              aria-label="Brief intro about me"
            >
              <User className="h-4 w-4 md:h-6 md:w-6" strokeWidth={1.75} />
            </button>
            <a
              href={CONTACT_BAR.github}
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-9 w-9 md:h-12 md:w-12 items-center justify-center rounded-full text-white transition-colors hover:bg-white/10"
              aria-label="GitHub"
            >
              <Github className="h-4 w-4 md:h-6 md:w-6" strokeWidth={1.75} />
            </a>
            <a
              href={CONTACT_BAR.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-9 w-9 md:h-12 md:w-12 items-center justify-center rounded-full text-white transition-colors hover:bg-white/10"
              aria-label="LinkedIn"
            >
              <Linkedin className="h-4 w-4 md:h-6 md:w-6" strokeWidth={1.75} />
            </a>
            <a
              href={CONTACT_BAR.email}
              className="flex h-9 w-9 md:h-12 md:w-12 items-center justify-center rounded-full text-white transition-colors hover:bg-white/10"
              aria-label="Email"
            >
              <Mail className="h-4 w-4 md:h-6 md:w-6" strokeWidth={1.75} />
            </a>
            <a
              href={CONTACT_BAR.resume}
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-9 w-9 md:h-12 md:w-12 items-center justify-center rounded-full text-white transition-colors hover:bg-white/10"
              aria-label="Resume"
            >
              <FileText className="h-4 w-4 md:h-6 md:w-6" strokeWidth={1.75} />
            </a>
          </div>
        </div>

        {/* Top center greeting */}
        <div className="absolute top-14 left-4 right-4 md:top-10 md:left-1/2 md:right-auto md:-translate-x-1/2 pointer-events-none text-center min-h-[2.5rem] md:min-h-[3rem] flex items-center justify-center">
          <AnimatePresence mode="wait">
            <motion.span
              key={greetingAlt ? "click" : "hi"}
              className="block text-xl md:text-3xl font-semibold tracking-wide text-white/95"
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 4 }}
              transition={{ duration: 0.3 }}
            >
              {greetingAlt ? "Click Nodes to Explore!" : "Hi, I'm Zhenglin!"}
            </motion.span>
          </AnimatePresence>
        </div>

        {/* Nodes: floating around scene (same layout on all screen sizes) */}
        <div className="absolute inset-0 pointer-events-none">
          {clusterNodes.map((node, idx) => {
            const isActive = activeCluster !== null && node.id === activeCluster;
            const accent = clusterColors[node.id];
            const color = isActive ? accent : "rgba(255,255,255,0.95)";
            const borderColor = isActive ? accent : "rgba(255,255,255,0.55)";
            const outlineGlow = isActive ? `0 0 20px rgba(255,255,255,0.28)` : "none";

            return (
              <motion.button
                key={node.id}
                type="button"
                onClick={() => {
                  setActiveCluster(node.id);
                  setHasSelectedCluster(true);
                  setSelectedItemIndex(null);
                }}
                className={`pointer-events-auto absolute ${node.nodeClassName} rounded-full border-2 px-3 py-1.5 md:px-4 md:py-2 backdrop-blur-md text-xs md:text-sm font-semibold tracking-wide`}
                style={{
                  color,
                  borderColor,
                  background: isActive ? "rgba(0,0,0,0.55)" : "rgba(0,0,0,0.42)",
                  boxShadow: outlineGlow,
                  opacity: 1,
                }}
                animate={{ y: [0, -10, 0], scale: isActive ? 1.06 : 1 }}
                transition={{
                  y: { duration: 2.5, repeat: Infinity, repeatType: "reverse", delay: idx * 0.3 },
                  scale: { type: "spring", stiffness: 400, damping: 17 },
                }}
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.98 }}
              >
                {node.label}
              </motion.button>
            );
          })}
        </div>

        {/* Current time: top-right on desktop, below greeting on mobile */}
        <div className="absolute right-4 top-4 md:right-8 md:top-8 pointer-events-auto">
          <div className="rounded-lg md:rounded-xl border-2 border-white/30 bg-black/30 backdrop-blur-md px-2 py-1.5 md:px-4 md:py-3">
            <div className="text-[9px] md:text-[11px] font-medium tracking-[0.15em] md:tracking-[0.2em] text-white/60 uppercase">Time</div>
            <div className="text-sm md:text-lg font-semibold text-white/95 tabular-nums">{currentTimeText}</div>
          </div>
        </div>

        {/* Cluster size slider — mobile: horizontal bottom center; desktop: vertical bottom right */}
        <div className="md:hidden absolute left-1/2 -translate-x-1/2 bottom-6 z-10 pointer-events-auto">
          <div className="flex flex-row items-center gap-2 rounded-md border border-white/25 bg-black/40 px-2.5 py-1.5 shadow-lg backdrop-blur-md">
            <span className="text-[8px] font-semibold uppercase tracking-[0.1em] text-white/55 whitespace-nowrap">
              Size
            </span>
            <div className="relative flex h-6 w-28 items-center">
              <div className="pointer-events-none absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-white/12" />
              <div
                className="pointer-events-none absolute left-0 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-[#7dc8ff]/70"
                style={{ width: `${clusterSpreadPct * 100}%` }}
              />
              <input
                type="range"
                min={0.35}
                max={2.4}
                step={0.02}
                value={clusterSpread}
                onChange={(e) => setClusterSpread(Number(e.target.value))}
                aria-label="Cluster size"
                className="absolute inset-0 z-10 w-full h-full cursor-pointer opacity-0"
              />
              <div
                className="pointer-events-none absolute top-1/2 z-[5] h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-sm border border-white/90 bg-[#121212] shadow-md"
                style={{ left: `${thumbLeftPct}%` }}
              />
            </div>
            <span className="text-[9px] tabular-nums text-white/80 min-w-[2rem]">{clusterSpread.toFixed(2)}×</span>
          </div>
        </div>
        <div className="hidden md:block absolute bottom-8 right-8 z-10 pointer-events-auto">
          <div className="flex flex-col items-center gap-1 rounded-lg border-2 border-white/30 bg-black/40 px-2 py-2 shadow-lg backdrop-blur-md">
            <span className="flex flex-col items-center text-[9px] font-semibold uppercase tracking-[0.15em] text-white/55">
              <span>Cluster</span>
              <span>Size</span>
            </span>
            <span className="text-[10px] tabular-nums text-white/80">{clusterSpread.toFixed(2)}×</span>
            <div className="relative flex h-52 w-8 items-center justify-center">
              <div className="pointer-events-none absolute inset-y-0 left-1/2 w-2 -translate-x-1/2 rounded-full bg-white/12" />
              <div
                className="pointer-events-none absolute bottom-0 left-1/2 w-2 -translate-x-1/2 rounded-full bg-[#7dc8ff]/70"
                style={{ height: `${clusterSpreadPct * 100}%` }}
              />
              <input
                type="range"
                min={0.35}
                max={2.4}
                step={0.02}
                value={clusterSpread}
                onChange={(e) => setClusterSpread(Number(e.target.value))}
                aria-label="Cluster size"
                className="absolute left-1/2 top-1/2 z-10 h-8 w-52 -translate-x-1/2 -translate-y-1/2 -rotate-90 cursor-pointer opacity-0"
              />
              <div
                className="pointer-events-none absolute left-1/2 z-[5] h-2.5 w-2.5 -translate-x-1/2 translate-y-1/2 rounded-md border-2 border-white/90 bg-[#121212] shadow-md"
                style={{ bottom: `${clusterSpreadPct * 100}%` }}
              />
            </div>
          </div>
        </div>

        {/* Content panel — hidden when clicking outside nodes */}
        {hasSelectedCluster ? (
        <div className="absolute inset-x-0 md:inset-x-auto md:left-1/2 md:right-auto bottom-20 md:bottom-10 md:w-[min(720px,90vw)] md:-translate-x-1/2 pointer-events-auto">
          <motion.div
            className="rounded-2xl border-2 border-white/30 bg-black/30 backdrop-blur-md px-4 py-4 md:px-6 md:py-5 origin-bottom md:scale-100 scale-[0.82]"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
          >
            <div className="flex items-baseline justify-between gap-6">
              <div>
                <div
                  className="text-xs uppercase tracking-[0.25em] text-white/60"
                  style={{
                    color: activeClusterColor,
                  }}
                >
                  CLUSTER
                </div>
                <h1 className="mt-2 text-xl md:text-2xl font-semibold text-white/95">{activeContent.title}</h1>
                {activeContent.tagline ? <p className="mt-1 text-sm text-white/65">{activeContent.tagline}</p> : null}
              </div>
              <div className="hidden sm:block">
                <div className="text-xs text-white/55">
                  Drag your mouse · Click nodes
                </div>
              </div>
            </div>

            {hasSelectedCluster ? (
              <div className="mt-4 flex flex-wrap items-center gap-2">
                {activeContent.itemNodes?.map((item, index) => {
                  const isSelected = selectedItemIndex === index;
                  return (
                    <motion.button
                      key={item.label}
                      type="button"
                      onClick={() => setSelectedItemIndex(index)}
                      className="rounded-md border-2 px-3 py-1.5 text-xs font-semibold tracking-wide ring-1 ring-white/10"
                      style={{
                        borderColor: isSelected ? activeClusterColor : "rgba(255,255,255,0.45)",
                        color: isSelected ? activeClusterColor : "rgba(255,255,255,0.85)",
                        background: isSelected ? "rgba(0,0,0,0.48)" : "rgba(0,0,0,0.3)",
                      }}
                      whileHover={{ scale: 1.05 }}
                      transition={{ type: "spring", stiffness: 400, damping: 17 }}
                    >
                      {item.label}
                    </motion.button>
                  );
                })}
              </div>
            ) : null}

            <AnimatePresence mode="wait">
              <motion.div
                key={`${activeCluster}-${selectedItemIndex ?? "none"}`}
                className="mt-4"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 6 }}
                transition={{ duration: 0.2 }}
              >
                {!hasSelectedCluster || selectedItemIndex === null ? (
                  <p className="text-sm leading-relaxed text-white/75">
                    Please select a record node above to open details.
                  </p>
                ) : null}

                {hasSelectedCluster && selectedItemIndex !== null ? (
                  <p className="text-sm leading-relaxed text-white/75">
                    A pop-up window is open with detailed information.
                  </p>
                ) : null}
              </motion.div>
            </AnimatePresence>
          </motion.div>
        </div>
        ) : null}

        {/* Pop-up window */}
        <AnimatePresence onExitComplete={() => setPaintingIndex(0)}>
          {hasSelectedCluster && selectedItemIndex !== null && activeContent.itemNodes?.[selectedItemIndex] ? (
            <motion.div
              className="absolute inset-0 pointer-events-auto flex items-center justify-center bg-black/55 px-4 z-40"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <motion.div
                className={`overflow-auto rounded-2xl border-2 border-white/40 bg-[#0d0d0d]/98 backdrop-blur-md shadow-[0_0_40px_rgba(0,0,0,0.6)] ring-2 ring-white/15 p-4 md:p-6 flex flex-col ${
                  activeCluster === "interests" && selectedItem?.label === "Painting"
                    ? "w-[min(1200px,98vw)] max-h-[94vh] md:max-h-[92vh]"
                    : activeCluster === "interests" && selectedItem?.label === "Piano"
                      ? "w-[min(920px,98vw)] max-h-[94vh] md:max-h-[90vh]"
                      : "w-[min(760px,95vw)] max-h-[85vh] md:max-h-[78vh]"
                }`}
                initial={{ y: 10, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: 10, opacity: 0 }}
                transition={{ duration: 0.18 }}
              >
                {activeCluster === "interests" && selectedItem?.label === "Piano" ? (
                  /* Piano video pop-up */
                  <>
                    <div className="flex items-center justify-between gap-3 mb-4">
                      <h2 className="text-[19px] md:text-[22px] font-semibold" style={{ color: activeClusterColor }}>
                        Piano
                      </h2>
                      <button
                        type="button"
                        onClick={() => setSelectedItemIndex(null)}
                        className="rounded-md border-2 border-white/35 px-4 py-2 text-sm font-semibold tracking-wide text-white/90 hover:bg-white/15 shrink-0"
                      >
                        Close
                      </button>
                    </div>
                    <div className="relative flex justify-center items-center min-h-[70vh]">
                      <video
                        src="/piano.mp4"
                        controls
                        className="max-w-full max-h-[60vh] w-auto rounded-lg"
                        playsInline
                      >
                        Your browser does not support the video tag.
                      </video>
                    </div>
                    <div className="mt-0 text-center">
                      <div className="text-xl font-medium text-white/95">&quot;Greatest Works of Art&quot; by Jay Chou</div>
                    </div>
                    <div className="mt-6 sm:hidden flex justify-center">
                      <button
                        type="button"
                        onClick={() => setSelectedItemIndex(null)}
                        className="w-fit rounded border border-white/35 px-3 py-2 text-xs font-semibold tracking-wide text-white/90 hover:bg-white/15"
                      >
                        Close
                      </button>
                    </div>
                  </>
                ) : activeCluster === "interests" && selectedItem?.label === "Painting" ? (
                  /* Painting carousel pop-up */
                  <>
                    <div className="flex items-center justify-between gap-3 mb-4">
                      <h2 className="text-[19px] md:text-[22px] font-semibold" style={{ color: activeClusterColor }}>
                        Painting
                      </h2>
                      <button
                        type="button"
                        onClick={() => { setPaintingIndex(0); setSelectedItemIndex(null); }}
                        className="rounded-md border-2 border-white/35 px-4 py-2 text-sm font-semibold tracking-wide text-white/90 hover:bg-white/15 shrink-0"
                      >
                        Close
                      </button>
                    </div>
                    <div className="relative flex items-center justify-center gap-2 min-h-[70vh]">
                      <button
                        type="button"
                        onClick={() => setPaintingIndex((i) => (i === 0 ? PAINTING_IMAGES.length - 1 : i - 1))}
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-white/40 bg-black/50 text-white/95 hover:bg-white/20 transition-colors"
                        aria-label="Previous painting"
                      >
                        <ChevronLeft className="h-6 w-6" />
                      </button>
                      <div className={`relative flex-1 flex justify-center items-center overflow-hidden ${paintingIndex >= 2 ? "max-h-[70vh]" : "max-h-[85vh]"}`}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={PAINTING_IMAGES[paintingIndex].src}
                          alt={PAINTING_IMAGES[paintingIndex].alt}
                          className={`max-w-full w-auto object-contain ${paintingIndex >= 2 ? "max-h-[68vh]" : "max-h-[85vh]"}`}
                          loading="eager"
                          draggable={false}
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => setPaintingIndex((i) => (i === PAINTING_IMAGES.length - 1 ? 0 : i + 1))}
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-white/40 bg-black/50 text-white/95 hover:bg-white/20 transition-colors"
                        aria-label="Next painting"
                      >
                        <ChevronRight className="h-6 w-6" />
                      </button>
                    </div>
                    <div className="mt-1.5 text-center space-y-1">
                      <div className="text-xl font-medium text-white/95">
                        {PAINTING_IMAGES[paintingIndex].title}
                      </div>
                      <div className="text-sm text-white/70">
                        {paintingIndex + 1} / {PAINTING_IMAGES.length}
                      </div>
                    </div>
                    <div className="mt-6 sm:hidden flex justify-center">
                      <button
                        type="button"
                        onClick={() => { setPaintingIndex(0); setSelectedItemIndex(null); }}
                        className="w-fit rounded border border-white/35 px-3 py-2 text-xs font-semibold tracking-wide text-white/90 hover:bg-white/15"
                      >
                        Close
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-3">
                    <h2 className="text-[19px] md:text-[22px] font-semibold" style={{ color: activeClusterColor }}>
                      {activeCluster === "art" && selectedItem?.label === "Travel Agent Engine"
                        ? "Travel Agent Engine with Recommender System"
                        : activeCluster === "research" && selectedItem?.label === "Flight Delay Prediction"
                          ? "Flight Delay Prediction with Tree Models"
                          : activeCluster === "research" && selectedItem?.label === "Noise-Resistant k-NN"
                            ? "Noise-Resistant k-NN for Medical Applications"
                          : activeCluster === "experience" && selectedItem?.label === "Data Analyst, Blockfish"
                            ? "Data Analyst Intern at Blockfish"
                          : activeCluster === "experience" && selectedItem?.label === "Data Analyst, Wangyi"
                            ? "Data Analyst Intern at Wangyi Air Tickets"
                          : activeContent.itemNodes[selectedItemIndex].label}
                    </h2>
                    {showBostonLogo ? (
                      <Image
                        src={
                          activeCluster === "experience" && selectedItem?.label === "Teaching Assistant"
                            ? "/bu-math-stats.png"
                            : "/boston-university-logo.png"
                        }
                        alt={
                          activeCluster === "experience" && selectedItem?.label === "Teaching Assistant"
                            ? "BU Arts & Sciences Mathematics & Statistics logo"
                            : "Boston University logo"
                        }
                        width={280}
                        height={84}
                        className="h-14 w-auto rounded-sm border-2 border-white/30"
                        priority
                      />
                    ) : null}
                    {showBlockfishLogo ? (
                      <Image
                        src="/blockfish-logo.png"
                        alt="Blockfish logo"
                        width={72}
                        height={72}
                        className="h-12 w-auto rounded-sm border-2 border-white/30"
                        priority
                      />
                    ) : null}
                    {showWangyiLogo ? (
                      <Image
                        src="/wangyi-logo-new.png"
                        alt="Wangyi Air Tickets logo"
                        width={72}
                        height={72}
                        className="h-12 w-auto rounded-sm border-2 border-white/30"
                        priority
                      />
                    ) : null}
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedItemIndex(null)}
                    className="hidden sm:block w-fit rounded-md border-2 border-white/35 px-4 py-2 text-sm font-semibold tracking-wide text-white/90 hover:bg-white/15 shrink-0"
                  >
                    Close
                  </button>
                </div>

                <p className="mt-4 text-[15px] leading-relaxed text-white/90">
                  {activeCluster === "education" && selectedItem?.label === "Boston University" ? (
                    <>
                      <strong>Bachelor of Arts in Applied Mathematics with a Minor in Computer Science</strong>
                      <br />
                      {"Jan 2023 - May 2026"}
                    </>
                  ) : activeCluster === "experience" &&
                    selectedItem?.label === "Teaching Assistant" ? (
                    <>
                      {"Sep 2025 - Dec 2025 · Boston, MA"}
                    </>
                  ) : activeCluster === "experience" && selectedItem?.label === "Data Analyst, Blockfish" ? (
                    <>
                      {"June 2025 - Aug 2025 · San Jose, CA"}
                    </>
                  ) : activeCluster === "experience" &&
                    selectedItem?.label === "Data Analyst, Wangyi" ? (
                    <>
                      {"July 2024 - Sep 2024 · Chongqing, China"}
                    </>
                  ) : activeCluster === "research" &&
                    selectedItem?.label === "Noise-Resistant k-NN" ? (
                    <>
                      <strong>Research under supervision of Dr. Matthew Neil Moore</strong>
                      {" (Sep 2025 - Present)"}
                    </>
                  ) : activeCluster === "research" &&
                    selectedItem?.label === "Flight Delay Prediction" ? (
                    <>
                      <strong>Research under supervision of Professor Shlomo Ta&apos;asan</strong>
                      {" (Aug 2025 - Oct 2025)"}
                    </>
                  ) : (
                    activeContent.itemNodes[selectedItemIndex].summary
                  )}
                </p>

                {activeContent.itemNodes[selectedItemIndex].details ? (
                  <ul className="mt-4 space-y-2 text-[15px] leading-relaxed text-white/90 list-disc list-inside">
                    {activeContent.itemNodes[selectedItemIndex].details?.map((detail) => (
                      <li key={detail}>
                        {detail.includes("MAA Northeastern Section") &&
                        detail.includes("A Noise-Resistant k-Nearest Neighbors Classification") ? (
                          <>
                            {detail.split("MAA Northeastern Section")[0]}
                            <a
                              href="https://www.northeastern.maa.org/"
                              target="_blank"
                              rel="noopener noreferrer"
                              className="underline decoration-white/75 underline-offset-2 hover:text-white"
                            >
                              MAA Northeastern Section
                            </a>
                            {detail
                              .split("MAA Northeastern Section")[1]
                              .split("A Noise-Resistant k-Nearest Neighbors Classification")[0]}
                            <a
                              href="/maa_ppt.pdf"
                              target="_blank"
                              rel="noopener noreferrer"
                              className="underline decoration-white/75 underline-offset-2 hover:text-white"
                            >
                              A Noise-Resistant k-Nearest Neighbors Classification
                            </a>
                            {
                              detail
                                .split("MAA Northeastern Section")[1]
                                .split("A Noise-Resistant k-Nearest Neighbors Classification")[1]
                            }
                          </>
                        ) : detail.includes("MAA Northeastern Section") ? (
                          <>
                            {detail.split("MAA Northeastern Section")[0]}
                            <a
                              href="https://www.northeastern.maa.org/"
                              target="_blank"
                              rel="noopener noreferrer"
                              className="underline decoration-white/75 underline-offset-2 hover:text-white"
                            >
                              MAA Northeastern Section
                            </a>
                            {detail.split("MAA Northeastern Section")[1]}
                          </>
                        ) : detail.includes("A Noise-Resistant k-Nearest Neighbors Classification") ? (
                          <>
                            {detail.split("A Noise-Resistant k-Nearest Neighbors Classification")[0]}
                            <a
                              href="/maa_ppt.pdf"
                              target="_blank"
                              rel="noopener noreferrer"
                              className="underline decoration-white/75 underline-offset-2 hover:text-white"
                            >
                              A Noise-Resistant k-Nearest Neighbors Classification
                            </a>
                            {detail.split("A Noise-Resistant k-Nearest Neighbors Classification")[1]}
                          </>
                        ) : (
                          detail
                        )}
                      </li>
                    ))}
                  </ul>
                ) : null}

                {activeCluster === "research" &&
                selectedItem?.label === "Flight Delay Prediction" ? (
                  <div className="mt-5">
                    <a
                      href="https://dl.acm.org/doi/10.1145/3786484.3786539"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center rounded-md border-2 border-white/40 bg-black/50 px-4 py-2 text-[15px] font-semibold tracking-wide text-white/95 hover:bg-white/15"
                    >
                      Navigate to the Publication
                    </a>
                  </div>
                ) : null}

                {activeCluster === "art" &&
                selectedItem?.label === "Travel Agent Engine" ? (
                  <div className="mt-5">
                    <a
                      href="https://github.com/zhenglin0619/ma685_travel_agent"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center rounded-md border-2 border-white/40 bg-black/50 px-4 py-2 text-[15px] font-semibold tracking-wide text-white/95 hover:bg-white/15"
                    >
                      View in Detail
                    </a>
                  </div>
                ) : null}

                {activeCluster === "art" &&
                selectedItem?.label === "Personal Website" ? (
                  <div className="mt-5">
                    <a
                      href="https://zhenglin.netlify.app/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center rounded-md border-2 border-white/40 bg-black/50 px-4 py-2 text-[15px] font-semibold tracking-wide text-white/95 hover:bg-white/15"
                    >
                      View in Detail
                    </a>
                  </div>
                ) : null}

                <div className="mt-6 sm:hidden flex justify-center">
                  <button
                    type="button"
                    onClick={() => setSelectedItemIndex(null)}
                    className="w-fit rounded border border-white/35 px-3 py-2 text-xs font-semibold tracking-wide text-white/90 hover:bg-white/15"
                  >
                    Close
                  </button>
                </div>
                  </>
                )}
              </motion.div>
            </motion.div>
          ) : null}
        </AnimatePresence>

        {/* Brief intro modal */}
        <AnimatePresence>
          {showIntroModal ? (
            <motion.div
              className="absolute inset-0 pointer-events-auto flex items-center justify-center bg-black/55 px-4 z-40"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowIntroModal(false)}
            >
              <motion.div
                className="w-[min(560px,94vw)] rounded-2xl border-2 border-white/40 bg-[#0d0d0d]/98 backdrop-blur-md shadow-[0_0_40px_rgba(0,0,0,0.6)] ring-2 ring-white/15 p-4 md:p-6 max-h-[90vh] overflow-auto flex flex-col"
                initial={{ y: 10, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: 10, opacity: 0 }}
                transition={{ duration: 0.18 }}
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-start justify-between gap-4">
                  <h2 className="text-[27px] font-semibold text-white/95">About Me (~^o^~)</h2>
                  <button
                    type="button"
                    onClick={() => setShowIntroModal(false)}
                    className="hidden md:block w-fit rounded-md border-2 border-white/35 px-4 py-2 text-sm font-semibold tracking-wide text-white/90 hover:bg-white/15 shrink-0"
                  >
                    Close
                  </button>
                </div>
                <div className="mt-4 text-[17px] leading-relaxed text-white/90">
                  {BRIEF_INTRO}
                  <p className="mt-4 pt-4 border-t border-white/20 text-white/80">Languages: English, Mandarin</p>
                </div>
                <div className="mt-6 md:hidden flex justify-center">
                  <button
                    type="button"
                    onClick={() => setShowIntroModal(false)}
                    className="w-fit rounded border border-white/35 px-3 py-2 text-xs font-semibold tracking-wide text-white/90 hover:bg-white/15"
                  >
                    Close
                  </button>
                </div>
              </motion.div>
            </motion.div>
          ) : null}
        </AnimatePresence>

      </div>
    </div>
  );
}

