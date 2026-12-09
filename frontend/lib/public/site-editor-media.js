export function coverPath(photo) {
  return typeof photo?.url === 'string' && /^\/uploads\/[\p{L}\p{N}_-]+\.(?:png|jpe?g|webp)$/u.test(photo.url) ? photo.url : null;
}

export function editorialPhoto(photo, title) {
  const path = coverPath(photo);
  return path ? { path, width: photo.width, height: photo.height, alt: title, unoptimized: true } : null;
}
