export const STATES = {
  IDLE: 'IDLE',
  BET_PLACED: 'BET_PLACED',
  IN_FLIGHT: 'IN_FLIGHT',
  CASHED_OUT: 'CASHED_OUT',
  LOST: 'LOST',
};
export const REASONS = {
  INVALID_AMOUNT: 'INVALID_AMOUNT',
  INVALID_AUTO_CASHOUT: 'INVALID_AUTO_CASHOUT',
  INSUFFICIENT_BALANCE: 'INSUFFICIENT_BALANCE',
  BET_ALREADY_PLACED: 'BET_ALREADY_PLACED',
  NO_ACTIVE_BET: 'NO_ACTIVE_BET',
};
export const PlayerStore = () => {
  const players = new Map ();

  function addPlayer (playerId, balance) {
    if (players.has (playerId)) throw Error ('Igrac vec postoji');
    players.set (playerId, {
      balance: balance,
      state: STATES.IDLE,
      amount: 0,
      autoCashoutAt: null,
    });
  }
  function getPlayer (playerId) {
    const player = players.get (playerId);
    if (!player) throw Error ('Nepostoji taj igrac');
    return {...player};
  }
  function requirePlayer (playerId) {
    const player = players.get (playerId);
    if (!player) throw new Error (`Nepostoji taj igrac sa id : ${playerId}`);
    return player;
  }
  function placeBet (playerId, {amount, autoCashoutAt = null} = {}) {
    const player = requirePlayer (playerId);
    if (!Number.isInteger (amount) || amount <= 0)
      return {ok: false, reason: REASONS.INVALID_AMOUNT};
    if (player.state !== STATES.IDLE)
      return {ok: false, reason: REASONS.BET_ALREADY_PLACED};
    if (player.balance < amount)
      return {ok: false, reason: REASONS.INSUFFICIENT_BALANCE};
    if (
      autoCashoutAt !== null &&
      !(Number.isFinite (autoCashoutAt) && autoCashoutAt > 1)
    )
      return {ok: false, reason: REASONS.INVALID_AUTO_CASHOUT};
    player.balance -= amount;
    player.amount = amount;
    player.autoCashoutAt = autoCashoutAt;
    player.state = STATES.BET_PLACED;
    return {ok: true, balance: player.balance};
  }
  function startFlight () {
    for (const player of players.values ()) {
      if (player.state === STATES.BET_PLACED) player.state = STATES.IN_FLIGHT;
    }
  }
  function cashout (playerId, multiplier) {
    const player = requirePlayer (playerId);
    if (player.state !== STATES.IN_FLIGHT)
      return {ok: false, reason: REASONS.NO_ACTIVE_BET};
    const payout = Math.floor (
      player.amount * Math.round (multiplier * 100) / 100
    );
    player.balance += payout;
    player.state = STATES.CASHED_OUT;
    return {ok: true, payout: payout, balance: player.balance, multiplier};
  }
  function collectAutoCashout (multiplier) {
    const result = [];
    for (const [id, p] of players) {
      if (
        p.autoCashoutAt !== null &&
        p.autoCashoutAt <= multiplier &&
        p.state === STATES.IN_FLIGHT
      ) {
        const payout = Math.floor (
          p.amount * Math.round (p.autoCashoutAt * 100) / 100
        );
        p.balance += payout;
        p.state = STATES.CASHED_OUT;
        result.push ({
          playerId: id,
          payout,
          balance: p.balance,
          multiplier: p.autoCashoutAt,
        });
      }
    }
    return result;
  }
  function settleCrash () {
    for (const player of players.values ()) {
      if (
        player.state === STATES.IN_FLIGHT ||
        player.state === STATES.BET_PLACED
      ) {
        player.state = STATES.LOST;
      }
    }
  }

  function resetRound () {
    for (const player of players.values ()) {
      if (player.state === STATES.CASHED_OUT || player.state === STATES.LOST) {
        player.state = STATES.IDLE;
        player.amount = 0;
        player.autoCashoutAt = null;
      }
    }
  }

  function removePlayer (playerId) {
    players.delete (playerId);
  }

  return {
    getPlayer,
    addPlayer,
    placeBet,
    startFlight,
    collectAutoCashout,
    cashout,
    removePlayer,
    resetRound,
    settleCrash
  };
};
