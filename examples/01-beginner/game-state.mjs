export function createState() {
  return { collected: 0, target: 3 };
}

export function isWon(state) {
  return state.collected >= state.target;
}

export function step(state, command) {
  if (command === 'reset') return createState();
  if (command !== 'collect' || isWon(state)) return state;
  return { ...state, collected: state.collected + 1 };
}
