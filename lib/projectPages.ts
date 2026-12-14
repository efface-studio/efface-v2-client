/** Public detail URLs reuse the project's existing localized popup content. */
export const projectKeys = ["hwaso", "rooti", "hinest"] as const;
export type ProjectKey = (typeof projectKeys)[number];

export function isPublicProject(key: string): key is ProjectKey {
  return projectKeys.some((project) => project === key);
}

export function projectPath(key: ProjectKey) {
  return `/work/${key}` as const;
}
