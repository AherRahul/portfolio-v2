// ── Projects ──────────────────────────────────────────────────
// A project in data/profile.json either has a page of its own (the creative
// pieces, link "/projects/tajmahal") or is a card on /projects (the AI
// products, link "/projects#askboard"). Having a cover "image" says nothing
// about which: the built AI products show a screenshot too.
export function hasOwnPage(project) {
  return !project.link.includes('#')
}
