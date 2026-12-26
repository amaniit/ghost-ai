export interface Project {
  id: string;
  name: string;
  /** True when the current user owns the project; false for shared/collaborator projects. */
  isOwner: boolean;
}

export interface Collaborator {
  email: string;
  name?: string;
  imageUrl?: string;
}
