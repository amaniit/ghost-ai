export interface Project {
  id: string;
  name: string;
  /** True when the current user owns the project; false for shared/collaborator projects. */
  isOwner: boolean;
  /** Only populated for the active room in the workspace. */
  collaborators?: Collaborator[];
}

export interface Collaborator {
  email: string;
  name?: string;
  imageUrl?: string;
}
