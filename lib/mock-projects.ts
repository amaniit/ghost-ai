import type { Project } from "@/types/project";

/** Mock data only — replaced by real data once the API exists. */
export const MOCK_PROJECTS: Project[] = [
  { id: "mock-1", name: "Payments Platform", isOwner: true },
  { id: "mock-2", name: "Realtime Chat Backend", isOwner: true },
  { id: "mock-3", name: "Data Warehouse Pipeline", isOwner: false },
];
