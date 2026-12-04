/* Son du musée : un seul lecteur de narration, un seul AudioContext, un seul volume.
   Narration = fichiers enregistrés (audio/manifest.js), jamais de voix de synthèse. */
(function () {
  'use strict';
  var KEY = 'musee2046.son';
  var DEFAULTS = { muted: false, volume: 0.7, ambiance: false };
  var settings = load();
  var slots = [];
  var narrator = new Audio();
  var guided = false;
  var cur = null; // lecture en cours : { slot, audio, state, message }
  var ctx = null, master = null, amb = null, gestured = false;

  function load() {
    var s = {};
    try { s = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { s = {}; }
    return {
      muted: s.muted === true,
      volume: typeof s.volume === 'number' ? Math.min(1, Math.max(0, s.volume)) : DEFAULTS.volume,
      ambiance: s.ambiance === true
    };
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(settings)); } catch (e) { /* stockage indisponible */ } }
  function clipFor(id) {
    var clips = (window.MUSEE_AUDIO && window.MUSEE_AUDIO.clips) || {};
    return clips[id] || '';
  }
  function clock(t) {
    if (!isFinite(t) || t < 0) t = 0;
    var s = Math.floor(t % 60);
    return Math.floor(t / 60) + ':' + (s < 10 ? '0' : '') + s;
  }

  /* ---------------- Narration ---------------- */

  function stop() {
    if (!cur) return;
    var audio = cur.audio;
    cur = null; // les événements tardifs de cet élément sont désormais ignorés
    audio.onplaying = audio.onwaiting = audio.onpause = audio.onended = audio.onerror = null;
    audio.ontimeupdate = audio.ondurationchange = null;
    audio.pause();
    audio.removeAttribute('src');
    audio.load();
    renderAll();
    sync();
  }

  function pause() {
    if (cur && (cur.state === 'playing' || cur.state === 'loading')) {
      cur.state = 'paused';
      cur.audio.pause();
      renderAll();
      sync();
    }
  }

  function start(p) {
    p.state = 'loading';
    p.message = '';
    renderAll();
    sync();
    var promise = p.audio.play();
    if (promise) promise.catch(function (err) {
      if (cur !== p || p.state === 'paused') return;
      if (err && err.name === 'NotAllowedError') {
        p.state = 'paused';
        p.message = 'Le navigateur a retenu la lecture. Appuyez sur « Reprendre ».';
      } else p.state = 'error';
      renderAll();
      sync();
    });
  }

  function play(slot) {
    var src = clipFor(slot.id);
    if (!src) return;
    stop();
    var audio = narrator;
    var p = cur = { slot: slot, audio: audio, state: 'loading', message: '' };
    function on(type, fn) {
      audio['on' + type] = function () { if (cur === p) { fn(); renderAll(); sync(); } };
    }
    on('playing', function () { p.state = 'playing'; p.message = ''; });
    on('waiting', function () { if (p.state === 'playing') p.state = 'loading'; });
    on('pause', function () { if (audio.paused && !audio.ended && p.state !== 'error') p.state = 'paused'; });
    on('ended', function () { p.state = 'ended'; });
    on('error', function () { p.state = 'error'; });
    audio.ontimeupdate = function () { if (cur === p) renderProgress(slot); };
    audio.ondurationchange = function () { if (cur === p) renderProgress(slot); };
    audio.volume = settings.volume;
    audio.muted = settings.muted;
    audio.src = src;
    start(p);
  }

  function toggle(slot) {
    if (!cur || cur.slot !== slot || cur.state === 'error' || cur.state === 'ended') play(slot);
    else if (cur.state === 'paused') start(cur);
    else pause();
  }

  /* ---------------- Lecteur à l'écran ---------------- */

  function button(label, name) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'mn-btn';
    b.textContent = label;
    b.setAttribute('data-mn', name);
    return b;
  }
  function node(tag, className, text) {
    var n = document.createElement(tag);
    n.className = className;
    if (text) n.textContent = text;
    return n;
  }

  function release(host) {
    if (!host || !host._mn) return;
    var slot = host._mn;
    if (cur && cur.slot === slot) stop();
    slots.splice(slots.indexOf(slot), 1);
    host._mn = null;
    host.textContent = '';
  }

  /* options : { title, transcript } ; sans transcript, le texte est déjà affiché à côté. */
  function mount(host, id, options) {
    if (!host) return;
    if (host._mn && host._mn.original === id) { render(host._mn); return; }
    release(host);
    var base = id.replace(/-complet$/, '');
    var slot = { original: id, id: options.tour ? id : base + '-fr' };
    var box = node('div', 'mn-player');
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', 'Narration de Mnémo : ' + options.title);
    var controls = node('div', 'mn-controls');
    slot.toggle = button('Écouter', 'toggle');
    slot.stop = button('Arrêter', 'stop');
    slot.replay = button('Rejouer', 'replay');
    slot.mute = button('', 'mute');
    slot.mute.setAttribute('data-son', 'mute');
    controls.append(slot.toggle, slot.stop, slot.replay, slot.mute);
    var row = node('div', 'mn-progress');
    slot.range = document.createElement('input');
    slot.range.type = 'range';
    slot.range.min = 0;
    slot.range.step = 1;
    slot.range.setAttribute('aria-label', 'Position dans la narration');
    slot.time = node('span', 'mn-time');
    row.append(slot.range, slot.time);
    slot.status = node('p', 'mn-status');
    slot.status.setAttribute('role', 'status');
    var label = node('label', 'mn-label', 'Audioguide ');
    var select = document.createElement('select');
    [[base+'-fr','Récit en français'],[base+'-ar','Récit en arabe'],[id,options.tour?'Mnémo · visite guidée':'Mnémo · cartel intégral']].forEach(function (pair) {
      select.add(new Option(pair[1], pair[0]));
    });
    select.value = slot.id;
    label.append(select);
    var wave = node('span','mn-wave');
    wave.setAttribute('aria-hidden','true');
    for (var i=0;i<5;i++) wave.append(node('i',''));
    label.append(wave);
    box.append(label, controls, row, slot.status);
    var disclosure = document.createElement('details');
    var t = node('p','mn-transcript');
    disclosure.append(node('summary','','Transcription'),t);
    box.append(disclosure);
    function transcript() {
      t.lang = slot.id.endsWith('-ar') ? 'ar' : 'fr';
      t.dir = t.lang === 'ar' ? 'rtl' : 'ltr';
      t.textContent = window.MUSEE_AUDIO.transcripts[slot.id] || options.transcript;
    }
    transcript();
    select.onchange = function () {
      var playing = cur && cur.slot === slot && ['loading','playing'].includes(cur.state);
      stop();
      slot.id = select.value;
      transcript();
      render(slot);
      if (playing) play(slot);
    };
    slot.box = box;
    slot.toggle.addEventListener('click', function () { toggle(slot); });
    slot.stop.addEventListener('click', function () { if (cur && cur.slot === slot) stop(); });
    slot.replay.addEventListener('click', function () { if (cur && cur.slot === slot) play(slot); });
    slot.range.addEventListener('input', function () {
      if (cur && cur.slot === slot) { cur.audio.currentTime = Number(slot.range.value); renderProgress(slot); }
    });
    host.appendChild(box);
    host._mn = slot;
    slots.push(slot);
    if (options.tour && guided && audible() && document.documentElement.dataset.eco !== "on") play(slot);
    render(slot);
    renderMute();
  }

  function renderProgress(slot) {
    var mine = cur && cur.slot === slot;
    var total = mine && isFinite(cur.audio.duration) ? cur.audio.duration : 0;
    var at = mine ? cur.audio.currentTime : 0;
    slot.range.max = Math.ceil(total) || 0;
    slot.range.value = Math.floor(at);
    slot.range.disabled = !total;
    var text = clock(at) + ' / ' + (total ? clock(total) : '–:––');
    slot.range.setAttribute('aria-valuetext', text.replace('/', 'sur'));
    slot.time.textContent = text;
  }

  function render(slot) {
    var available = !!clipFor(slot.id);
    var mine = cur && cur.slot === slot;
    var state = !available ? 'unavailable' : mine ? cur.state : 'idle';
    slot.box.setAttribute('data-state', state);
    slot.toggle.disabled = !available;
    slot.toggle.textContent = state === 'playing' || state === 'loading' ? 'Pause' : state === 'paused' ? 'Reprendre' : state === 'error' ? 'Réessayer' : 'Écouter';
    // aria-disabled : le bouton garde le focus clavier après avoir été actionné.
    slot.stop.setAttribute('aria-disabled', String(!mine));
    slot.replay.setAttribute('aria-disabled', String(!mine));
    var message = {
      unavailable: 'Narration pas encore enregistrée. Le texte du guide reste à lire.',
      idle: '', loading: 'Chargement de la narration…', playing: 'Lecture en cours.',
      paused: 'En pause.', ended: 'Narration terminée.',
      error: 'Le fichier audio n’a pas pu être lu. Le texte du guide reste à lire.'
    }[state];
    if (mine && cur.message) message = cur.message;
    if (settings.muted && (state === 'playing' || state === 'loading')) message = 'Lecture en cours, son coupé.';
    if (slot.status.textContent !== message) slot.status.textContent = message;
    renderProgress(slot);
  }
  function renderAll() { slots.forEach(render); }

  /* ---------------- Web Audio : carillon et ambiance ---------------- */

  /* Tout passe par `master` : rien d'autre n'est relié à la sortie. */
  function unlock() {
    gestured = true;
    if (!cur && !narrator.src) {
      narrator.src = 'data:audio/wav;base64,UklGRsQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YaAAAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICA';
      narrator.play().catch(function () {});
    }
    if (document.documentElement.dataset.eco !== 'on') context();
  }
  document.addEventListener('click', unlock, { once:true, capture:true });
  function context() {
    if (!gestured) return null;
    if (!ctx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = settings.muted ? 0 : settings.volume;
      master.connect(ctx.destination);
    }
    if (ctx.state === 'suspended' && !document.hidden) ctx.resume().catch(function () {});
    return ctx;
  }

  function note(out, freq, at, length, level) {
    var osc = ctx.createOscillator(), gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0, at);
    gain.gain.linearRampToValueAtTime(level, at + length * 0.3);
    gain.gain.linearRampToValueAtTime(0, at + length);
    osc.connect(gain);
    gain.connect(out);
    osc.onended = function () { osc.disconnect(); gain.disconnect(); };
    osc.start(at);
    osc.stop(at + length);
  }

  function audible() { return !settings.muted && settings.volume > 0 && !document.hidden; }

  function chime() {
    if (!audible() || !context()) return;
    var t = ctx.currentTime + 0.02;
    note(master, 523.25, t, 0.7, 0.12);
    note(master, 783.99, t + 0.12, 0.9, 0.09);
  }

  function wantsAmbience() {
    var d = document.documentElement.dataset;
    return settings.ambiance && audible() && d.view === '3d' && d.motion !== 'reduced' && d.eco !== 'on' &&
      !(cur && (cur.state === 'playing' || cur.state === 'loading'));
  }

  /* Quelques notes douces, espacées de longs silences : aucun bourdon continu. */
  function startAmbience() {
    if (amb || !context()) return;
    var a = amb = { bus: ctx.createGain(), timer: 0, i: 0 };
    a.bus.connect(master);
    var scale = [261.63, 293.66, 329.63, 392, 440];
    (function phrase() {
      if (amb !== a) return;
      var t = ctx.currentTime + 0.1;
      note(a.bus, scale[(a.i * 2) % 5], t, 5, 0.035);
      note(a.bus, scale[(a.i * 2 + 3) % 5] / 2, t + 1.4, 6, 0.025);
      a.i++;
      a.timer = window.setTimeout(phrase, 11000);
    })();
  }

  function stopAmbience() {
    if (!amb) return;
    var a = amb;
    amb = null;
    window.clearTimeout(a.timer);
    a.bus.gain.setTargetAtTime(0, ctx.currentTime, 0.08);
    window.setTimeout(function () { a.bus.disconnect(); }, 500);
  }

  function sync() {
    if (master) master.gain.value = settings.muted ? 0 : settings.volume;
    if (cur) { cur.audio.volume = settings.volume; cur.audio.muted = settings.muted; }
    if (wantsAmbience()) startAmbience(); else stopAmbience();
  }

  /* ---------------- Réglages ---------------- */

  function renderMute() {
    document.querySelectorAll('[data-son="mute"]').forEach(function (b) {
      b.textContent = settings.muted ? 'Remettre le son' : 'Couper le son';
    });
  }
  function renderSettings() {
    renderMute();
    // Le bouton du palais n'apparaît que si une ambiance peut s'y faire entendre.
    var hud = document.getElementById('hud-sound');
    if (hud) hud.hidden = !settings.ambiance;
    var sw = document.querySelector('[data-son="muted-switch"]');
    if (sw) sw.setAttribute('aria-checked', String(settings.muted));
    var am = document.querySelector('[data-son="ambiance"]');
    if (am) am.setAttribute('aria-checked', String(settings.ambiance));
    var vol = document.querySelector('[data-son="volume"]');
    if (vol) {
      vol.value = Math.round(settings.volume * 100);
      vol.setAttribute('aria-valuetext', vol.value + ' %');
    }
  }
  function change(key, value) {
    settings[key] = value;
    save();
    renderSettings();
    sync();
    renderAll();
  }
  function reset() {
    settings = { muted: DEFAULTS.muted, volume: DEFAULTS.volume, ambiance: DEFAULTS.ambiance };
    save();
    renderSettings();
    sync();
    renderAll();
  }

  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-son]');
    if (!b) return;
    var kind = b.getAttribute('data-son');
    if (kind === 'mute' || kind === 'muted-switch') change('muted', !settings.muted);
    else if (kind === 'ambiance') change('ambiance', !settings.ambiance);
  });
  document.addEventListener('input', function (e) {
    if (e.target.getAttribute && e.target.getAttribute('data-son') === 'volume') change('volume', Number(e.target.value) / 100);
  });
  // Aucun contexte audio avant un geste du visiteur.
  ['pointerdown', 'keydown', 'click'].forEach(function (type) {
    document.addEventListener(type, function () { gestured = true; if (settings.ambiance) sync(); }, true);
  });
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) {
      pause();
      stopAmbience();
      if (ctx) ctx.suspend().catch(function () {});
    } else {
      if (ctx) ctx.resume().catch(function () {});
      sync();
    }
  });
  window.addEventListener('pagehide', stop);

  window.MuseeAudio = {
    setGuided: function (value) { guided = value; if (value) context(); else stop(); },
    resumeTour: function () { if (cur && cur.state === 'paused' && !settings.muted) start(cur); },
    mount: mount,
    release: release,
    stop: stop,
    pause: pause,
    busy: function () { return !!cur && cur.state !== 'ended' && cur.state !== 'error'; },
    chime: chime,
    sync: sync,
    reset: reset
  };
  renderSettings();
})();
