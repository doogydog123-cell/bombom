import { session } from './checkpoint.js';
export async function defense(game, active) {
  const api = await session({ active });
  api.start();
  return (win, round, difficulty, points) => {
    if (!Number.isInteger(round) || round <= 0 || round > 85 || !Number.isInteger(difficulty)) return;
    const value = (win ? 100 : 0) + round;
    const extra = (difficulty + 1) * 1000000 + Math.min(999999, Math.max(0, Math.floor(points)));
    api.season(game, value, extra, value * 100000000 + extra);
    api.sync();
  };
}
