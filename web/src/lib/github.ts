/** Public data of the ZForge releases on GitHub, read from the browser. */

/** Owner and name of the repository. */
export const REPOSITORY = "Zerik-Official/ZForge";
/** Address of the repository on GitHub. */
export const REPOSITORY_URL = `https://github.com/${REPOSITORY}`;
/** REST API root of the repository. */
const API = `https://api.github.com/repos/${REPOSITORY}`;

/** A file attached to a release. */
export interface ReleaseAsset {
  /** File name, such as `ZForge_0.0.1_x64-setup.exe`. */
  name: string;
  /** Size in bytes. */
  size: number;
  /** Direct download address. */
  browser_download_url: string;
}

/** The fields of a GitHub release the site uses. */
export interface Release {
  /** Numeric id of the release. */
  id: number;
  /** Tag of the version, such as `v0.0.1`. */
  tag_name: string;
  /** Title of the release, when it has one. */
  name: string | null;
  /** Release notes in Markdown. */
  body: string | null;
  /** Page of the release on GitHub. */
  html_url: string;
  /** ISO 8601 date of publication. */
  published_at: string | null;
  /** Whether it is marked as a pre-release. */
  prerelease: boolean;
  /** Whether it is an unpublished draft. */
  draft: boolean;
  /** Files attached to the release. */
  assets: ReleaseAsset[];
}

/** Outcome of a request to GitHub. */
export type Loaded<T> = { state: "loading" } | { state: "ready"; data: T } | { state: "error" };

/**
 * The latest published release.
 *
 * @returns The release, or `null` when there is none yet.
 * @throws When GitHub answers with an error other than 404.
 */
export async function fetchLatestRelease(): Promise<Release | null> {
  const response = await fetch(`${API}/releases/latest`, { headers: { Accept: "application/vnd.github+json" } });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`GitHub answered ${response.status}`);
  return (await response.json()) as Release;
}

/**
 * Every published release, newest first; drafts are left out.
 *
 * @returns Up to 50 releases.
 * @throws When GitHub answers with an error.
 */
export async function fetchReleases(): Promise<Release[]> {
  const response = await fetch(`${API}/releases?per_page=50`, { headers: { Accept: "application/vnd.github+json" } });
  if (!response.ok) throw new Error(`GitHub answered ${response.status}`);
  const releases = (await response.json()) as Release[];
  return releases.filter((release) => !release.draft);
}

/**
 * The Windows installer of a release (the NSIS `-setup.exe`).
 *
 * @param release - Release to look in.
 * @returns The installer, or `null` when the release has none.
 */
export function installerOf(release: Release): ReleaseAsset | null {
  return release.assets.find((asset) => /-setup\.exe$/i.test(asset.name)) ?? null;
}

/**
 * Size in megabytes with one decimal.
 *
 * @param bytes - Size in bytes.
 * @returns Text such as `8.4 MB`.
 */
export function formatSize(bytes: number): string {
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

/**
 * Date in the reader's language, such as "30 November 2026".
 *
 * @param iso - ISO 8601 date, or `null`.
 * @param lang - Language to write it in.
 * @returns The formatted date, or an empty text when there is no date.
 */
export function formatDate(iso: string | null, lang: string): string {
  if (!iso) return "";
  return new Intl.DateTimeFormat(lang, { day: "numeric", month: "long", year: "numeric" }).format(new Date(iso));
}
