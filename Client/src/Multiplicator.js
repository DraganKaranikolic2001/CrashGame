const K = 0.06;

export const Multiplier = (serverTime, startedAt) => {
  if (!startedAt) return 1;
  const t = Math.max(0, (serverTime - startedAt) / 1000); 
  // ukoliko servertime bude manje od startedAt, t je negativno ,i exp vrati manje od 1

  return Math.floor(Math.exp (K * t)*100)/100;
};
