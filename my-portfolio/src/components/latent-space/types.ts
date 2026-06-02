export type ClusterId = "education" | "experience" | "research" | "projects" | "interests";

export type Palette = {
  // Used as the accent color for "primary clusters" (education + research).
  primary: string;
  // Used as the accent color for "secondary clusters" (experience + projects).
  secondary: string;
  // Dimmed variants for background/secondary emphasis.
  primaryDim: string;
  secondaryDim: string;
};

export type ClusterInfo = {
  id: ClusterId;
  title: string;
  tagline: string;
  // Camera destination anchor for the cluster.
  // These are used only by the MVP scene; later iterations can refine them.
  cameraOffset: [number, number, number];
};

