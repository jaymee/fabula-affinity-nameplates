export function displayObjectVisible(object) {
  if (!object || object.destroyed || !object.parent) return false;
  for (let current = object; current; current = current.parent) {
    if (current.visible === false || current.renderable === false || current.alpha === 0 || current.destroyed) return false;
  }
  return true;
}

export function tokenVisible(token, user = globalThis.game?.user) {
  if (!token || token.destroyed || token.isVisible === false || token.isFilteredOut === true ||
      token.document?.isSecret === true || (token.document?.hidden && !user?.isGM) || !displayObjectVisible(token)) return false;
  // V14 can retain an out-of-level token as a location indicator. Its affinity
  // plate belongs only on a level which actually includes the token.
  const level = globalThis.canvas?.level;
  return !level || typeof token.document?.includedInLevel !== "function" || token.document.includedInLevel(level) !== false;
}
