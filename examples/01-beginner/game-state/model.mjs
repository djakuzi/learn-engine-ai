export function createState() {
  return { score: 0, collected: [], total: 3 };
}

export function collectCrystal(state, crystalId) {
  if (!Number.isInteger(crystalId) || crystalId < 1 || crystalId > state.total || state.collected.includes(crystalId)) {
    return state;
  }
  return {
    ...state,
    score: state.score + 1,
    collected: [...state.collected, crystalId],
  };
}

export function isWon(state) {
  return state.score === state.total;
}
