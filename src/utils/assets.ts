// Public assets are served from the base path, so the same build works
// locally ("/") and on GitHub Pages ("/novapaws/").
export const asset = (file: string) =>
  `${import.meta.env.BASE_URL}images/${file}`;

// The contract stores URIs as "images/<dog>.png"; make them resolvable
// whatever base path the app is served from.
export const resolveTokenUri = (uri: string) => {
  if (/^(https?:)?\/\//.test(uri) || uri.startsWith("data:")) return uri;
  return `${import.meta.env.BASE_URL}${uri.replace(/^\.?\//, "")}`;
};
