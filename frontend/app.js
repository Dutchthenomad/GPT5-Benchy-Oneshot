const live = document.getElementById('live');
const gamesDiv = document.getElementById('games');
const socket = io();

socket.on('connect', () => {
  live.textContent = 'Connected to data service';
  socket.emit('subscribe', { channels: ['prices','god_candles'] });
});

socket.on('priceUpdate', (d) => {
  live.textContent = `Game ${d.gameId} — Price: ${d.price}x @ tick ${d.tickCount}`;
});

socket.on('god_candle', (ev) => {
  const el = document.createElement('div');
  el.className = 'god';
  el.textContent = `GOD CANDLE! Game ${ev.gameId} tick ${ev.tickIndex} x${ev.multiplier}`;
  gamesDiv.prepend(el);
});

document.getElementById('fetch').addEventListener('click', async () => {
  const res = await fetch('/api/games');
  const json = await res.json();
  gamesDiv.innerHTML = '';
  json.forEach(g => {
    const el = document.createElement('div');
    el.textContent = `[${g.start_time}] ${g.id} — peak ${g.peak_multiplier} rugged:${g.rugged}`;
    gamesDiv.appendChild(el);
  });
});
