export type Release = {
  repo: string;
  name: string;
  url: string;
  publishedAt: string;
};

type GitHubRelease = {
  name: string | null;
  tag_name: string;
  html_url: string;
  published_at: string | null;
  draft: boolean;
  prerelease: boolean;
};

/** How long GitHub's answer is reused. The /releases page is rebuilt on the same interval. */
const SECONDS = 6 * 60 * 60;

async function releasesOf(repo: string): Promise<Release[]> {
  // Only "owner/name", so a typo can't turn into a request for something else
  if (!/^[\w.-]+\/[\w.-]+$/.test(repo)) return [];
  try {
    const token = process.env.GITHUB_TOKEN;
    const response = await fetch(`https://api.github.com/repos/${repo}/releases?per_page=30`, {
      headers: {
        Accept: "application/vnd.github+json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      next: { revalidate: SECONDS },
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) {
      console.warn(`releases: GitHub answered ${response.status} for ${repo}`);
      return [];
    }
    const list = (await response.json()) as GitHubRelease[];
    return list.flatMap((release) =>
      release.draft || release.prerelease || !release.published_at
        ? []
        : [
            {
              repo,
              name: release.name?.trim() || release.tag_name,
              url: release.html_url,
              publishedAt: release.published_at,
            },
          ],
    );
  } catch {
    console.warn(`releases: couldn't reach GitHub for ${repo}`);
    return [];
  }
}

/** The newest releases across `repos`. A repository that can't be read is left out. */
export async function getLatestReleases(repos: string[], limit: number) {
  const all = (await Promise.all(repos.map(releasesOf))).flat();
  return all.sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt)).slice(0, limit);
}
