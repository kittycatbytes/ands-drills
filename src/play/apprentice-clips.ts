const loaded = import.meta.glob('./clips/apprentice/*.{gif,png,webp}', {
  eager: true,
  query: '?url',
  import: 'default',
})

/** Filename order. Drop another clip in clips/apprentice and it joins the rotation. */
export const apprenticeClips = Object.entries(loaded)
  .sort(([a], [b]) => a.localeCompare(b, undefined, { numeric: true }))
  .map((entry) => String(entry[1]))
