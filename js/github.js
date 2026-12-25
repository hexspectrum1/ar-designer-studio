/* Saves the product list and photos to the website's GitHub repository.
   Everything in one publish becomes a single commit, so the live site is never half updated. */
window.GitHubStore = ({ repo, branch = "main", token, fetcher = fetch.bind(window) }) => {
  const FILE = "data/products.json";
  async function api(path, method = "GET", body) {
    const r = await fetcher(`https://api.github.com/${path}`, {
      method, cache: "no-store", body: body && JSON.stringify(body),
      headers: { Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28", Authorization: `Bearer ${token}` },
    });
    if (r.ok) return r.json();
    throw new Error({
      401: "GitHub didn't accept this key. It may be mistyped or expired.",
      403: "This key isn't allowed to do that. Check that Contents is set to Read and write.",
      404: "This key can't see the website's repository. Check that ar-designer-studio is selected.",
      409: "Someone else published at the same moment. Try again.",
      422: "Someone else published at the same moment. Try again.",
    }[r.status] || `GitHub returned an error (${r.status}). Try again in a minute.`);
  }
  const git = (p, m, b) => api(`repos/${repo}/git/${p}`, m, b);
  const file = (ref) => api(`repos/${repo}/contents/${FILE}?ref=${ref}`);
  return {
    user: () => api("user"),
    async load() {
      const f = await file(branch);
      const bytes = Uint8Array.from(atob(f.content.replace(/\s/g, "")), (c) => c.charCodeAt(0));
      return { sha: f.sha, data: JSON.parse(new TextDecoder().decode(bytes)) };
    },
    /* photos: [{ path, base64 }]. baseSha: version the edits started from. */
    async publish({ data, photos, baseSha, message, user }) {
      const head = (await git(`ref/heads/${branch}`)).object.sha;
      if ((await file(head)).sha !== baseSha) throw new Error("The product list was changed somewhere else since you opened it. Note your changes, reload this page and make them again.");
      const base = (await git(`commits/${head}`)).tree.sha;
      const tree = [];
      for (const p of photos) tree.push({ path: p.path, mode: "100644", type: "blob", sha: (await git("blobs", "POST", { content: p.base64, encoding: "base64" })).sha });
      const json = await git("blobs", "POST", { content: JSON.stringify(data, null, 2) + "\n", encoding: "utf-8" });
      tree.push({ path: FILE, mode: "100644", type: "blob", sha: json.sha });
      const next = await git("trees", "POST", { base_tree: base, tree });
      // GitHub's private address, so no real email lands in the public history
      const author = { name: user.login, email: `${user.id}+${user.login}@users.noreply.github.com` };
      const commit = await git("commits", "POST", { message, tree: next.sha, parents: [head], author, committer: author });
      await git(`refs/heads/${branch}`, "PATCH", { sha: commit.sha });
      return json.sha;
    },
  };
};
