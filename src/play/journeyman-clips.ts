const loaded = import.meta.glob('./clips/journeyman/*.{gif,png,webp}', {
  eager: true,
  query: '?url',
  import: 'default',
})

/** Filename order. Drop another clip in clips/journeyman and it joins the rotation. */
export const journeymanClips = Object.entries(loaded)
  .sort(([a], [b]) => a.localeCompare(b, undefined, { numeric: true }))
  .map((entry) => String(entry[1]))
