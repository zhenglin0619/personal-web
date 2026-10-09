"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import { ChevronLeft, ChevronRight, FileText, Github, Linkedin, Mail, Pause, Play, User } from "lucide-react";
import LatentSpaceScene from "./LatentSpaceScene";
import type { ClusterId, Palette } from "./types";

/** Artists for the Interests → Music carousel. */
const MUSIC_ARTISTS: Array<{ name: string; image?: string; description?: string; audioSrc?: string }> = [
  {
    name: "Jay Chou",
    image: "/music/jay-chou-fantasy.jpg",
    audioSrc: "/music/jay-chou.mp3",
    description:
      "Jay Chou is a Chinese (Taiwan) singer, songwriter, composer, actor, and director widely known as the \"King of Mandopop.\" Debuting in 2000, he transformed Chinese pop music by blending R&B, hip-hop, classical, and traditional Chinese styles. His influential albums, distinctive voice, and songwriting have made him a major cultural icon worldwide.",
  },
  { 
    name: "JJ Lin",
    image: "/music/jj-lin-she-say.jpg",
    audioSrc: "/music/jj-lin.mp3",
    description:
      "JJ Lin is a Singaporean singer, songwriter, and music producer celebrated in Mandopop for his expressive vocals and heartfelt songwriting. Debuting in 2003, he gained fame through hit albums and award-winning songs. Known for emotional ballads and strong musical versatility, he remains one of the most influential Asian pop artists.",
  },
  { 
    name: "Eason Chen",
    image: "/music/eason-chen.jpg",
    audioSrc: "/music/eason-chen.mp3",
    description:
      "Eason Chan is a Hong Kong singer and actor widely regarded as one of the greatest voices in Cantopop. Known for his emotional range, versatile style, and powerful live performances, he has released many acclaimed albums in Cantonese and Mandarin, earning lasting influence across the Chinese-speaking music world.",
  },
  { 
    name: "Joker Xue",
    image: "/music/joker-xue.jpg",
    audioSrc: "/music/joker-xue.mp3",
    description:
      "Joker Xue is a Chinese singer-songwriter, producer, and entertainer known for his emotional ballads and witty personality. Rising to fame in the 2000s, he built a loyal fanbase through heartfelt lyrics, memorable melodies, and a distinctive blend of humor, vulnerability, and musical sincerity.",
  },
  { 
    name: "David Tao",
    image: "/music/david-tao.jpg",
    audioSrc: "/music/david-tao.mp3",
    description:
      "David Tao is a Chinese (Taiwan) singer-songwriter, producer, and composer often credited with shaping modern Mandopop. Blending R&B, rock, soul, and pop, he became known for his rich vocals and thoughtful songwriting. Since the late 1990s, his influential albums and musical innovation have earned him lasting acclaim across Asia.",
  },
  { 
    name: "Crowd Lu",
    image: "/music/crowd-lu.jpg",
    audioSrc: "/music/crowd-lu.mp3",
    description:
      "Crowd Lu is a Chinese (Taiwan) singer-songwriter, composer, and actor known for his warm voice, poetic lyrics, and indie folk-pop style. Rising to fame in the late 2000s, he won praise for his heartfelt storytelling and gentle melodies, becoming a beloved figure in Mandarin music for his sincerity and artistic charm.",
  },
  { 
    name: "Fujii Kaze",
    image: "/music/fujii-kaze.jpg",
    audioSrc: "/music/fujii-kaze.mp3",
    description:
      "Fujii Kaze is a Japanese singer-songwriter, pianist, and producer known for his soulful voice, genre-blending sound, and natural musicality. Emerging from online piano covers to major success, he gained acclaim for songs that mix pop, jazz, R&B, and Japanese influences. His expressive style has earned a devoted global following.",
  },
];

/** Playback volume for Music pop-up audio (0–1). */
const MUSIC_AUDIO_VOLUME = 0.2;

/** Movies for the Interests → Movies carousel. */
const MOVIE_PICKS: Array<{
  title: string;
  image?: string;
  description?: string;
  /** When both set, opening phrase is italic; remainder is normal (for descriptions). */
  descriptionItalicLead?: string;
  descriptionRest?: string;
  /** When both set, only `titleItalicLead` is italic; `titleRest` is normal. */
  titleItalicLead?: string;
  titleRest?: string;
}> = [
  {
    title: "The Avengers (2012)",
    titleItalicLead: "The Avengers",
    titleRest: " (2012)",
    image: "/movies/avengers.gif",
    descriptionItalicLead: "The Avengers",
    descriptionRest:
      " is a Marvel superhero film directed by Joss Whedon. It brings together Iron Man, Captain America, Thor, Hulk, Black Widow, and Hawkeye as they unite to stop Loki's invasion of Earth. Blending humor, action, and teamwork, it became a landmark blockbuster in modern superhero cinema.",
  },
  {
    title: "Guardians of the Galaxy Vol. 3 (2023)",
    titleItalicLead: "Guardians of the Galaxy Vol. 3",
    titleRest: " (2023)",
    image: "/movies/guardians-of-the-galaxy-vol-3.jpg",
    descriptionItalicLead: "Guardians of the Galaxy Vol. 3",
    descriptionRest:
      " is a heartfelt and action-packed sci-fi adventure that follows the beloved misfit team as they confront Rocket’s painful past. Blending humor, emotion, and spectacular visuals, the film explores friendship, loss, and redemption while delivering a powerful conclusion to this chapter of the Guardians’ journey.",
  },
  {
    title: "Spider-Man: No Way Home (2021)",
    titleItalicLead: "Spider-Man: No Way Home",
    titleRest: " (2021)",
    image: "/movies/spider-man.jpg",
    descriptionItalicLead: "Spider-Man: No Way Home",
    descriptionRest:
      " is a thrilling superhero film that follows Peter Parker as he faces the consequences of his identity being revealed to the world. With emotional stakes, multiverse chaos, and memorable returning characters, the movie explores sacrifice, responsibility, and what it truly means to be Spider-Man.",
  },
  {
    title: "Deadpool & Wolverine (2024)",
    titleItalicLead: "Deadpool & Wolverine",
    titleRest: " (2024)",
    image: "/movies/deadpool.jpeg",
    descriptionItalicLead: "Deadpool & Wolverine",
    descriptionRest:
      " throws Marvel’s most chaotic antihero together with its most iconic mutant in a violent, self-aware, and darkly funny adventure. Packed with sharp banter, multiverse stakes, and brutal action, the film blends nostalgia and irreverence while exploring friendship, redemption, and the collision of two clashing legends.",
  },
  {
    title: "Interstellar (2014)",
    titleItalicLead: "Interstellar",
    titleRest: " (2014)",
    image: "/movies/interstellar.png",
    descriptionItalicLead: "Interstellar",
    descriptionRest:
      " is a visually stunning science fiction film that follows a former pilot who journeys through space to find a new home for humanity. Blending love, survival, and time-bending science, the movie explores human endurance, sacrifice, and the deep emotional bond between parent and child.",
  },
  {
    title: "Coco (2017)",
    titleItalicLead: "Coco",
    titleRest: " (2017)",
    image: "/movies/coco.jpg",
    descriptionItalicLead: "Coco",
    descriptionRest:
      " is a vibrant animated film that follows young Miguel as he journeys through the Land of the Dead to uncover his family’s hidden past. Filled with music, color, and emotion, the movie explores memory, family, and the importance of honoring those who came before us.",
  },
];

/** Painting images for the Interests → Painting carousel. */
const PAINTING_IMAGES = [
  { src: "/paintings/painting_vege.png", alt: "Vegetables and produce", title: "Four-Season Vegetables" },
  { src: "/paintings/painting_plant.png", alt: "Tropical plants", title: "Tropical Plants" },
  { src: "/paintings/painting_building1.png", alt: "Gongtan Tian Family Watchtower", title: "Gongtan Ancient Town" },
  { src: "/paintings/painting_building2.png", alt: "Traditional Chinese village", title: "Gongtan Attic House" },
];

/** Brief intro shown in the profile modal. */
const BRIEF_INTRO = (
  <>
    <p className="mb-4">
      Hi, I'm Zhenglin Wang, a graduate student in the Machine Learning and Data Science (MLDS) program at Northwestern University. I earned my Bachelor's Degree in Applied Mathematics with Honors and minored in Computer Science from Boston University. Building on that foundation, I explore machine learning, statistical analysis, and database systems through coursework and hands-on projects, using Python, R, and SQL to turn data into practical insights.
    </p>
    <p>
      Outside of work and studies, I enjoy traveling around the world, watching movies, and listening to music, and I'm also a big fan of Marvel Studios. If you have any questions or just want to chat, don&apos;t hesitate to reach out at zhenglin0619@gmail.com!
    </p>
  </>
);

/** Update these URLs to match your profiles and files. */
const CONTACT_BAR = {
  github: "https://github.com/zhenglin0619",
  linkedin: "https://www.linkedin.com/in/zhenglin-wang",
  email: "mailto:zhenglin0619@gmail.com",
  resume: "/wang_zhenglin_resume.pdf",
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
    popupTitle?: string;
    details?: string[];
  }>;
};

function parseResearchSupervision(summary: string): { supervisor: string; dates: string } | null {
  const match = summary.match(/^Research under supervision of (.+) \((.+)\)$/);
  if (!match) return null;
  return { supervisor: match[1], dates: match[2] };
}

const clusterContent: Record<ClusterId, ClusterContent> = {
  education: {
    title: "Education",
    tagline: "",
    description:
      "Boston University and Northwestern University — academic background in applied mathematics and computer science.",
    itemNodes: [
      {
        label: "Boston University",
        summary:
          "Bachelor of Arts in Applied Mathematics with Honors · Minor in Computer Science (Jan 2023 - May 2026)",
        details: [
          "GPA: 3.93/4.00 | Major GPA: 4.00/4.00",
          "Honors: Magna Cum Laude",
          "Coursework: Multivariate Calculus, Linear Algebra, Differential Equations, Probability Theory, Mathematical Statistics, Real Analysis, Complex Analysis, Optimization Methods, Stochastic Processes, Advanced Statistical Analysis, Machine Learning, Data Structures, Algorithms, Database Systems",
        ],
      },
      {
        label: "Northwestern University",
        summary:
          "Master of Science in Machine Learning and Data Science (Sep 2026 - Dec 2027)",
        details: [
          "GPA: pending",
          "Coursework: Machine Learning, Deep Learning, Data Engineering, Data Mining, Databases and Information Retrieval, Generative AI, Cloud Engineering, Analytics for Big Data, Text Analytics, Data Warehousing and Visualization",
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
        label: "Data Analyst, Wangyi",
        summary: "Data Analyst Intern at Chongqing Wangyi Air Tickets Services Co. (July 2024 - Sep 2024) · Chongqing, China",
        details: [
          "Integrated and cleaned multi-source data, including approximately 8,000 daily ticketing transactions, historical flight records, weather conditions, and airport operational data to support downstream statistical analysis",
          "Built statistical forecasting algorithms by analyzing historical flight patterns, contributing to the development of an internal decision-support website for estimating flight delay probabilities and risk levels",
          "Contributed to an internal analytics platform that reduced approximately 30% – 35% monthly data procurement costs",
        ],
      },
      {
        label: "Data Analyst, Blockfish",
        summary: "Data Analyst Intern at Blockfish (June 2025 - Aug 2025) · San Jose, CA",
        details: [
          "Designed core SQL queries to support a dashboard monitoring system, collaborating with front-end engineers to visualize GPU rental activity, resource utilization, and operational performance metrics",
          "Established an SSH remote connection to GPU nodes to monitor the real-time operational status of the MetaY GPU computing platform, including temperature, power consumption, and load rate",
          "Collaborated with cross-functional engineering teams in Agile sprints, contributing to feature development, backlog management, and task prioritization for the GPU platform",
          "Reviewed cutting-edge LLM research papers, attended Web 3.0 and AI industry networking events to promote products, and assisted in competitive research",
        ],
      },
      {
        label: "Teaching Assistant",
        summary:
          "Department of Mathematics & Statistics at Boston University (Sep 2025 - Dec 2025) · Boston, MA",
        details: [
          "Undergraduate Teaching Assistant for CAS MA121 Calculus for the Life and Social Sciences I",
          "Helping professors prepare and deliver courses materials for the MA121 Calculus class of 120 students, improving students’ performance and comprehension",
          "Led five weekly calculus tutorial sessions, explaining mathematical concepts and designing exam review materials",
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
        label: "Flight Delay Prediction",
        popupTitle: "Flight Delay Prediction with Tree Models",
        summary:
          "Research under supervision of Professor Shlomo Ta'asan (Aug 2025 - Oct 2025)",
        details: [
          "Developed an end-to-end flight delay prediction pipeline using 150,000+ flight records for Boston Logan International Airport (BOS), benchmarking Decision Tree, Random Forest, AdaBoost, and XGBoost with time-aware cross-validation",
          "Applied isotonic regression to calibrate predicted probabilities and evaluated model discrimination and prediction reliability, achieving 0.94 ROC-AUC, 0.88 F1-score, and 0.087 Brier score with XGBoost",
          "Interpreted model predictions using SHAP, identifying wind speed and temporal factors as key predictors to inform operational planning and passenger alerts",
        ],
      },
      {
        label: "Noise-Resistant k-NN",
        popupTitle: "Noise-Resistant k-Nearest Neighbors (k-NN)",
        summary:
          "Research under supervision of Dr. Matthew N. Moore (Sep 2025 - Jan 2026)",
        details: [
          "Developed a noise-resistant extension of k-nearest neighbors by introducing reliability-weighted neighbor aggregation, reducing the influence of mislabeled and atypical training observations",
          "Designed a Reliability-Weighted All-Neighbors (RWAN) framework that replaces hard majority voting with a soft weighting scheme based on both distance and observation reliability",
          "Analyzed methodological strengths and limitations, including robustness, interpretability, computational tradeoffs, and sensitivity to model assumptions",
          "Implemented experiments and visualizations in R, and documented methodology, results, and theoretical motivation in a formal research thesis",
          "Delivered a 15-minute presentation at the MAA Northeastern Section academic conference at Sacred Heart University, titled \"A Noise-Resistant k-Nearest Neighbors Classification\"",
        ],
      },
      {
        label: "Manifold-Based k-MC",
        popupTitle: "Manifold-Based k-Means Clustering (k-MC)",
        summary: 
          "Research under supervision of Dr. Matthew N. Moore (Jan 2026 - May 2026)",
        details: [
          "Developed a novel clustering initialization framework, Diffusion-Map Density-Coverage (DMDC), that leverages manifold learning to improve centroid selection in k-means clustering",
          "Formulated an adaptive coverage objective based on diffusion-space density estimation and greedy optimization, providing a geometry-aware alternative to conventional random initialization methods",
          "Implemented the full algorithmic pipeline in R, and applied techniques from spectral graph theory, manifold learning, and optimization to construct representative and nonredundant initial centroids that better capture intrinsic data geometry",
          "Conducted extensive experimental studies on healthcare and behavioral datasets, demonstrating improved cluster quality, stability, and downstream predictive performance, and developed extensions for post-clustering classification and regression using cluster-derived latent variables",
          "Delivered a 15-minute presentation at the Hudson River Undergraduate Mathematics Conference at Vassar College, titled \"Diffusion-Map Density Coverage Initialization for k-Means Clustering\"",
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
  projects: {
    title: "Projects",
    tagline: "",
    description: "Course and personal projects in machine learning, recommendation systems, and interactive applications.",
    itemNodes: [
      {
        label: "Travel Agent Engine",
        summary: "December 2025",
        details: [
          "Developed a travel recommendation engine by preprocessing user travel histories and destination attributes to construct personalized preference datasets",
          "Implemented seven machine learning models and a stacking ensemble with a linear regression meta-learner to generate personalized destination recommendations",
          "Designed an interaction layer to assist users in filtering preferred destinations post-recommendation",
        ],
      },
      {
        label: "Personal Website",
        summary: "March 2026",
        details: [
          "Developed and deployed a personal portfolio website using Next.js, React, TypeScript, and Tailwind CSS, with componentized sections for education, experience, research, and projects",
          "Designed an interactive latent-space style 3D scene and node navigation to let visitors explore profile content, with smooth motion transitions and responsive interaction behavior",
          "Engineered reusable detail modals and dynamic content rendering logic so each record can present specific titles, descriptions, logos, and external links without duplicating UI code",
        ],
      },
      {
        label: "LET'S GO",
        popupTitle: "LET’S GO: A Travel Analytics Journal App",
        summary: "June 2026",
        details: [
          "Developed and deployed a full-stack travel analytics application using Next.js, TypeScript, and PostgreSQL, designing a relational database schema to manage trips, hotels, restaurants, and collaborative records",
          "Engineered an interactive KPI dashboard using SQL-based data aggregation to track unique destinations, hotel stays, and spending across 10 currencies through standardized data processing",
          "Implemented geospatial visualizations using Leaflet and Mapbox, integrating PostgreSQL row-level security, collaborative sharing, and bilingual English/Chinese support",
        ],
      }
    ],
  },
};

const clusterColors: Record<ClusterId, string> = {
  education: "#7dc8ff", // brighter blue
  experience: "#00ff41", // green
  research: "#ff3b30", // red
  projects: "#ffd84d", // yellow
  interests: "#F4A6A6", // pastel coral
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
    id: "projects",
    nodeClassName: "left-[15%] top-[43%] -translate-y-1/2",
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
  const [movieIndex, setMovieIndex] = useState(0);
  const [musicIndex, setMusicIndex] = useState(0);
  const [playingMusicIndex, setPlayingMusicIndex] = useState<number | null>(null);
  const musicAudioRef = useRef<HTMLAudioElement>(null);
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

  // Pause audio when switching to another artist in the Music carousel
  useEffect(() => {
    setPlayingMusicIndex(null);
    musicAudioRef.current?.pause();
  }, [musicIndex]);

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
  const showNorthwesternLogo =
    !!selectedItem && activeCluster === "education" && selectedItem.label === "Northwestern University";
  const showBlockfishLogo =
    !!selectedItem && activeCluster === "experience" && selectedItem.label.includes("Blockfish");
  const showWangyiLogo =
    !!selectedItem && activeCluster === "experience" && selectedItem.label.includes("Wangyi");
  const researchSupervision =
    activeCluster === "research" && selectedItem?.summary
      ? parseResearchSupervision(selectedItem.summary)
      : null;

  const clusterSpreadPct = (clusterSpread - 0.5) / (2.4 - 0.5);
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
          <div className="flex flex-row items-center gap-2 rounded-md border border-white/25 bg-black/40 px-2.5 pt-1.5 pb-2.5 shadow-lg backdrop-blur-md">
            <span className="text-[8px] font-semibold uppercase tracking-[0.1em] text-white/55 whitespace-nowrap">
              Size
            </span>
            <div className="relative flex h-6 w-24 items-center">
              <div className="pointer-events-none absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-white/12" />
              <div
                className="pointer-events-none absolute left-0 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-[#7dc8ff]/70"
                style={{ width: `${clusterSpreadPct * 100}%` }}
              />
              <input
                type="range"
                min={0.5}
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
          <div className="flex flex-col items-center gap-1 rounded-lg border-2 border-white/30 bg-black/40 px-2 pt-2 pb-4 shadow-lg backdrop-blur-md">
            <span className="flex flex-col items-center text-[9px] font-semibold uppercase tracking-[0.15em] text-white/55">
              <span>Cluster</span>
              <span>Size</span>
            </span>
            <span className="text-[10px] tabular-nums text-white/80">{clusterSpread.toFixed(2)}×</span>
            <div className="relative flex h-44 w-8 items-center justify-center">
              <div className="pointer-events-none absolute inset-y-0 left-1/2 w-2 -translate-x-1/2 rounded-full bg-white/12" />
              <div
                className="pointer-events-none absolute bottom-0 left-1/2 w-2 -translate-x-1/2 rounded-full bg-[#7dc8ff]/70"
                style={{ height: `${clusterSpreadPct * 100}%` }}
              />
              <input
                type="range"
                min={0.5}
                max={2.4}
                step={0.02}
                value={clusterSpread}
                onChange={(e) => setClusterSpread(Number(e.target.value))}
                aria-label="Cluster size"
                className="absolute left-1/2 top-1/2 z-10 h-8 w-44 -translate-x-1/2 -translate-y-1/2 -rotate-90 cursor-pointer opacity-0"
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

            <p className="mt-4 text-sm leading-relaxed text-white/75">
              please select a record node above to open details
            </p>
          </motion.div>
        </div>
        ) : null}

        {/* Pop-up window */}
        <AnimatePresence onExitComplete={() => { setPaintingIndex(0); setMovieIndex(0); setMusicIndex(0); setPlayingMusicIndex(null); musicAudioRef.current?.pause(); }}>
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
                    : (activeCluster === "interests" && selectedItem?.label === "Piano") ||
                      (activeCluster === "interests" && selectedItem?.label === "Music") ||
                      (activeCluster === "interests" && selectedItem?.label === "Movies")
                      ? "w-[min(920px,98vw)] max-h-[94vh] md:max-h-[90vh]"
                      : "w-[min(760px,95vw)] max-h-[85vh] md:max-h-[78vh]"
                }`}
                initial={{ y: 10, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: 10, opacity: 0 }}
                transition={{ duration: 0.18 }}
              >
                {activeCluster === "interests" && selectedItem?.label === "Movies" ? (
                  /* Movies carousel pop-up */
                  <>
                    <div className="flex items-center justify-between gap-3 mb-4">
                      <h2 className="text-[19px] md:text-[22px] font-semibold" style={{ color: activeClusterColor }}>
                        Movies
                      </h2>
                      <button
                        type="button"
                        onClick={() => { setMovieIndex(0); setSelectedItemIndex(null); }}
                        className="rounded-md border-2 border-white/35 px-4 py-2 text-sm font-semibold tracking-wide text-white/90 hover:bg-white/15 shrink-0"
                      >
                        Close
                      </button>
                    </div>
                    <div className="relative flex items-center justify-center gap-2 min-h-[40vh] py-8">
                      <button
                        type="button"
                        onClick={() => setMovieIndex((i) => (i === 0 ? MOVIE_PICKS.length - 1 : i - 1))}
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-white/40 bg-black/50 text-white/95 hover:bg-white/20 transition-colors"
                        aria-label="Previous movie"
                      >
                        <ChevronLeft className="h-6 w-6" />
                      </button>
                      <div className="flex-1 flex flex-col justify-center items-center gap-3 md:gap-4 max-w-5xl w-full min-w-0">
                        {MOVIE_PICKS[movieIndex].image ? (
                          <>
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={MOVIE_PICKS[movieIndex].image}
                              alt={MOVIE_PICKS[movieIndex].title}
                              className="max-w-[min(550px,96vw)] w-full rounded-lg border-2 border-white/25 object-cover aspect-video"
                            />
                          </>
                        ) : null}
                        <div className="text-2xl md:text-3xl font-semibold text-white/95 text-center px-2">
                          {MOVIE_PICKS[movieIndex].titleItalicLead != null &&
                          MOVIE_PICKS[movieIndex].titleRest != null ? (
                            <>
                              <span className="italic">{MOVIE_PICKS[movieIndex].titleItalicLead}</span>
                              <span className="not-italic">{MOVIE_PICKS[movieIndex].titleRest}</span>
                            </>
                          ) : (
                            MOVIE_PICKS[movieIndex].title
                          )}
                        </div>
                        {MOVIE_PICKS[movieIndex].descriptionItalicLead != null &&
                        MOVIE_PICKS[movieIndex].descriptionRest != null ? (
                          <p className="text-[12px] leading-snug md:text-[15px] md:leading-relaxed text-white/85 text-center mt-1 px-1 md:px-2">
                            <span className="italic">{MOVIE_PICKS[movieIndex].descriptionItalicLead}</span>
                            <span className="not-italic">{MOVIE_PICKS[movieIndex].descriptionRest}</span>
                          </p>
                        ) : MOVIE_PICKS[movieIndex].description ? (
                          <p className="text-[12px] leading-snug md:text-[15px] md:leading-relaxed text-white/85 text-center mt-1 px-1 md:px-2">
                            {MOVIE_PICKS[movieIndex].description}
                          </p>
                        ) : null}
                      </div>
                      <button
                        type="button"
                        onClick={() => setMovieIndex((i) => (i === MOVIE_PICKS.length - 1 ? 0 : i + 1))}
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-white/40 bg-black/50 text-white/95 hover:bg-white/20 transition-colors"
                        aria-label="Next movie"
                      >
                        <ChevronRight className="h-6 w-6" />
                      </button>
                    </div>
                    <div className="mt-1.5 text-center text-sm text-white/70">
                      {movieIndex + 1} / {MOVIE_PICKS.length}
                    </div>
                    <div className="mt-6 sm:hidden flex justify-center">
                      <button
                        type="button"
                        onClick={() => { setMovieIndex(0); setSelectedItemIndex(null); }}
                        className="w-fit rounded border border-white/35 px-3 py-2 text-xs font-semibold tracking-wide text-white/90 hover:bg-white/15"
                      >
                        Close
                      </button>
                    </div>
                  </>
                ) : activeCluster === "interests" && selectedItem?.label === "Music" ? (
                  /* Music artist carousel pop-up */
                  <>
                    <div className="flex items-center justify-between gap-3 mb-3 md:mb-4">
                      <h2 className="text-[17px] md:text-[22px] font-semibold" style={{ color: activeClusterColor }}>
                        Music
                      </h2>
                      <button
                        type="button"
                        onClick={() => { setMusicIndex(0); setSelectedItemIndex(null); }}
                        className="rounded-md border-2 border-white/35 px-4 py-2 text-sm font-semibold tracking-wide text-white/90 hover:bg-white/15 shrink-0"
                      >
                        Close
                      </button>
                    </div>
                    <div className="relative flex items-center justify-center gap-1.5 md:gap-2 min-h-0 py-4 md:min-h-[40vh] md:py-8">
                      <button
                        type="button"
                        onClick={() => setMusicIndex((i) => (i === 0 ? MUSIC_ARTISTS.length - 1 : i - 1))}
                        className="flex h-9 w-9 md:h-10 md:w-10 shrink-0 items-center justify-center rounded-full border-2 border-white/40 bg-black/50 text-white/95 hover:bg-white/20 transition-colors"
                        aria-label="Previous artist"
                      >
                        <ChevronLeft className="h-5 w-5 md:h-6 md:w-6" />
                      </button>
                      <div className="flex-1 flex flex-col justify-center items-center gap-2 md:gap-4 max-w-2xl min-w-0">
                        {MUSIC_ARTISTS[musicIndex].image ? (
                          <>
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={MUSIC_ARTISTS[musicIndex].image}
                              alt={MUSIC_ARTISTS[musicIndex].name}
                              className="max-w-[min(200px,78vw)] md:max-w-[min(280px,90vw)] w-full rounded-lg border-2 border-white/25 object-cover aspect-square"
                            />
                            <div className="flex items-center justify-center gap-2 md:gap-4">
                              <div className="text-lg md:text-3xl font-semibold text-white/95 text-center">
                                {MUSIC_ARTISTS[musicIndex].name}
                              </div>
                              {MUSIC_ARTISTS[musicIndex].audioSrc ? (
                                <>
                                  <audio
                                    ref={musicAudioRef}
                                    src={MUSIC_ARTISTS[musicIndex].audioSrc}
                                    onLoadedMetadata={(e) => {
                                      e.currentTarget.volume = MUSIC_AUDIO_VOLUME;
                                    }}
                                    onPlay={() => setPlayingMusicIndex(musicIndex)}
                                    onPause={() => setPlayingMusicIndex(null)}
                                    onEnded={() => setPlayingMusicIndex(null)}
                                  />
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const audio = musicAudioRef.current;
                                      if (audio) {
                                        if (playingMusicIndex === musicIndex) {
                                          audio.pause();
                                        } else {
                                          audio.volume = MUSIC_AUDIO_VOLUME;
                                          audio.play().catch(() => {});
                                        }
                                      }
                                    }}
                                    className="flex h-8 w-8 md:h-9 md:w-9 shrink-0 items-center justify-center rounded-full border-2 border-white/40 bg-black/50 text-white/95 hover:bg-white/20 transition-colors"
                                    aria-label={playingMusicIndex === musicIndex ? "Pause music" : "Play music"}
                                  >
                                    {playingMusicIndex === musicIndex ? <Pause className="h-4 w-4 md:h-5 md:w-5 fill-current" strokeWidth={1.5} /> : <Play className="h-4 w-4 md:h-5 md:w-5 fill-current" strokeWidth={1.5} />}
                                  </button>
                                </>
                              ) : null}
                            </div>
                            {MUSIC_ARTISTS[musicIndex].description ? (
                              <p className="text-[12px] leading-snug md:text-[15px] md:leading-relaxed text-white/85 text-center mt-1 md:mt-2 px-0.5">
                                {MUSIC_ARTISTS[musicIndex].description}
                              </p>
                            ) : null}
                          </>
                        ) : (
                          <div className="text-lg md:text-3xl font-semibold text-white/95 text-center">
                            {MUSIC_ARTISTS[musicIndex].name}
                          </div>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => setMusicIndex((i) => (i === MUSIC_ARTISTS.length - 1 ? 0 : i + 1))}
                        className="flex h-9 w-9 md:h-10 md:w-10 shrink-0 items-center justify-center rounded-full border-2 border-white/40 bg-black/50 text-white/95 hover:bg-white/20 transition-colors"
                        aria-label="Next artist"
                      >
                        <ChevronRight className="h-5 w-5 md:h-6 md:w-6" />
                      </button>
                    </div>
                    <div className="mt-1.5 text-center text-xs md:text-sm text-white/70">
                      {musicIndex + 1} / {MUSIC_ARTISTS.length}
                    </div>
                    <div className="mt-6 sm:hidden flex justify-center">
                      <button
                        type="button"
                        onClick={() => { setMusicIndex(0); setSelectedItemIndex(null); }}
                        className="w-fit rounded border border-white/35 px-3 py-2 text-xs font-semibold tracking-wide text-white/90 hover:bg-white/15"
                      >
                        Close
                      </button>
                    </div>
                  </>
                ) : activeCluster === "interests" && selectedItem?.label === "Piano" ? (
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
                    <div className="relative flex justify-center items-center min-h-[60vh]">
                      <video
                        src="/piano.mp4"
                        controls
                        className="max-w-full max-h-[55vh] w-auto rounded-lg"
                        playsInline
                      >
                        Your browser does not support the video tag.
                      </video>
                    </div>
                    <div className="-mt-1 text-center">
                      <div className="text-xl md:text-2xl font-medium text-white/95">&quot;Greatest Works of Art&quot; by Jay Chou</div>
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
                    <div className="relative flex items-center justify-center gap-2 min-h-[65vh]">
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
                  <div className={`flex flex-wrap items-center ${showBostonLogo || showBlockfishLogo ? "gap-5" : "gap-3"}`}>
                    <div className={`flex items-center min-w-0 ${showNorthwesternLogo ? "gap-4" : ""}`}>
                      <h2 className="text-[19px] md:text-[22px] font-semibold shrink-0" style={{ color: activeClusterColor }}>
                        {activeCluster === "projects" && selectedItem?.label === "Travel Agent Engine"
                          ? "Travel Agent Engine with Recommender System"
                          : selectedItem?.popupTitle
                            ? selectedItem.popupTitle
                            : activeCluster === "experience" && selectedItem?.label === "Data Analyst, Blockfish"
                              ? "Data Analyst Intern at Blockfish"
                            : activeCluster === "experience" && selectedItem?.label === "Data Analyst, Wangyi"
                              ? "Data Analyst Intern at Wangyi Air Tickets"
                            : activeContent.itemNodes[selectedItemIndex].label}
                      </h2>
                      {showNorthwesternLogo ? (
                        <Image
                          src="/northwestern-mccormick-logo.png"
                          alt="Northwestern University McCormick School of Engineering logo"
                          width={200}
                          height={48}
                          className="h-11 w-auto shrink-0 rounded-sm border border-white/30 bg-white px-0.5"
                          priority
                        />
                      ) : null}
                    </div>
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
                  {activeCluster === "education" && selectedItem?.label === "Northwestern University" ? (
                    <>
                      <strong>Master of Science in Machine Learning and Data Science</strong>
                      <br />
                      {"Sep 2026 - Dec 2027"}
                    </>
                  ) : activeCluster === "education" && selectedItem?.label === "Boston University" ? (
                    <>
                      <strong>Bachelor of Arts in Applied Mathematics with Honors</strong> and Minor in Computer Science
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
                  ) : researchSupervision ? (
                    <>
                      <strong>Advisor: {researchSupervision.supervisor}</strong>
                      <br />
                      {researchSupervision.dates}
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
                              href="https://www.northeastern.maa.org/fall2025"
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
                        ) : detail.includes("Hudson River Undergraduate Mathematics Conference") &&
                        detail.includes("Diffusion-Map Density Coverage Initialization for k-Means Clustering") ? (
                          <>
                            {detail.split("Hudson River Undergraduate Mathematics Conference")[0]}
                            <a
                              href="https://www.northeastern.maa.org/events/lcail7s16gppbm6nnm0d7vz8p45wjy"
                              target="_blank"
                              rel="noopener noreferrer"
                              className="underline decoration-white/75 underline-offset-2 hover:text-white"
                            >
                              Hudson River Undergraduate Mathematics Conference
                            </a>
                            {detail
                              .split("Hudson River Undergraduate Mathematics Conference")[1]
                              .split("Diffusion-Map Density Coverage Initialization for k-Means Clustering")[0]}
                            <a
                              href="/hrumc_ppt.pdf"
                              target="_blank"
                              rel="noopener noreferrer"
                              className="underline decoration-white/75 underline-offset-2 hover:text-white"
                            >
                              Diffusion-Map Density Coverage Initialization for k-Means Clustering
                            </a>
                            {
                              detail
                                .split("Hudson River Undergraduate Mathematics Conference")[1]
                                .split("Diffusion-Map Density Coverage Initialization for k-Means Clustering")[1]
                            }
                          </>
                        ) : detail.includes("Hudson River Undergraduate Mathematics Conference") ? (
                          <>
                            {detail.split("Hudson River Undergraduate Mathematics Conference")[0]}
                            <a
                              href="https://www.northeastern.maa.org/events/lcail7s16gppbm6nnm0d7vz8p45wjy"
                              target="_blank"
                              rel="noopener noreferrer"
                              className="underline decoration-white/75 underline-offset-2 hover:text-white"
                            >
                              Hudson River Undergraduate Mathematics Conference
                            </a>
                            {detail.split("Hudson River Undergraduate Mathematics Conference")[1]}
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

                {activeCluster === "education" &&
                selectedItem?.label === "Boston University" ? (
                  <div className="mt-5">
                    <a
                      href="/honors_thesis.pdf"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center rounded-md border-2 border-white/40 bg-black/50 px-4 py-2 text-[15px] font-semibold tracking-wide text-white/95 hover:bg-white/15"
                    >
                      Navigate to the Honors Thesis
                    </a>
                  </div>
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

                {activeCluster === "projects" &&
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

                {activeCluster === "projects" &&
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

                {activeCluster === "projects" && selectedItem?.label === "LET'S GO" ? (
                  <div className="mt-5">
                    <a
                      href="https://letsgo-journal.vercel.app/"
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
                className="w-[min(880px,94vw)] rounded-2xl border-2 border-white/40 bg-[#0d0d0d]/98 backdrop-blur-md shadow-[0_0_40px_rgba(0,0,0,0.6)] ring-2 ring-white/15 p-4 md:p-6 max-h-[90vh] overflow-auto flex flex-col"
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
                <div className="mt-4 flex flex-col sm:flex-row gap-5 sm:gap-6 items-start">
                  <div className="min-w-0 flex-1 text-[17px] leading-relaxed text-white/90">
                    {BRIEF_INTRO}
                    <p className="mt-4 pt-4 border-t border-white/20 text-white/80">Languages: English, Mandarin</p>
                  </div>
                  <div className="shrink-0 mx-auto sm:mx-0">
                    <Image
                      src="/about-me-graduation.png"
                      alt="Zhenglin Wang at Boston University graduation"
                      width={300}
                      height={400}
                      className="w-[min(280px,76vw)] h-auto rounded-xl border-2 border-white/30 object-cover"
                      priority
                    />
                  </div>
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

