/* The Pause: a guided stop, breathe, name it, control, choose flow. Reachable from every screen. */
window.MV = window.MV || {};
(function (MV) {
  'use strict';
  var el = MV.el, D = MV.data;
  var root = null, timers = [], state = null, openerEl = null;

  var FEELS = ['Angry', 'Anxious', 'Hurt', 'Embarrassed', 'Overwhelmed', 'Frustrated', 'Sad', 'Jealous', 'Disappointed', 'Not sure'];
  var RESP = ['Wait a little longer', 'Speak calmly', 'Ask a question', 'Set a boundary', 'Walk away for now', 'Let it go'];
  var LAST = 4;
  var X = '<svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M4 4l10 10M14 4L4 14"/></svg>';

  function clear() { timers.forEach(clearTimeout); timers = []; }
  function later(fn, ms) { timers.push(setTimeout(fn, ms)); }

  function chips(list, current, onPick) {
    var wrap = el('div', { class: 'pchips2' });
    list.forEach(function (name) {
      var b = el('button', { type: 'button', class: 'chip' + (current === name ? ' on' : ''), 'aria-pressed': current === name ? 'true' : 'false', text: name });
      b.addEventListener('click', function () {
        var on = !b.classList.contains('on');
        Array.prototype.forEach.call(wrap.children, function (x) { x.classList.remove('on'); x.setAttribute('aria-pressed', 'false'); });
        if (on) { b.classList.add('on'); b.setAttribute('aria-pressed', 'true'); }
        onPick(on ? name : '');
      });
      wrap.appendChild(b);
    });
    return wrap;
  }

  function breathe(cue, count, next) {
    var n = 0, TOTAL = 3;
    function cycle() {
      if (!root || root.hidden) return;
      if (n >= TOTAL) {
        cue.textContent = 'Well done. Continue when you are ready.';
        count.textContent = '';
        next.classList.add('pulse');
        return;
      }
      n++;
      count.textContent = 'Breath ' + n + ' of ' + TOTAL;
      cue.textContent = 'Breathe in';
      later(function () { cue.textContent = 'Breathe out'; }, 4000);
      later(cycle, 10000);
    }
    cycle();
  }

  function render() {
    clear();
    root.textContent = '';
    var dots = el('div', { class: 'pdots2', 'aria-hidden': 'true' });
    for (var i = 0; i <= LAST; i++) dots.appendChild(el('i', { class: i < state.step ? 'seen' : i === state.step ? 'now' : '' }));
    var closeBtn = el('button', { type: 'button', class: 'pclose', 'aria-label': 'Close the pause', onclick: close });
    closeBtn.innerHTML = X;
    root.appendChild(el('div', { class: 'ptop' }, [el('span', { class: 'plabel', text: 'The pause' }), dots, closeBtn]));

    var body = el('div', { class: 'pbody' });
    var foot = el('div', { class: 'pfoot' });
    root.appendChild(body);
    root.appendChild(foot);

    var back = el('button', { type: 'button', class: 'btn', text: 'Back' });
    var next = el('button', { type: 'button', class: 'btn solid', text: 'Continue' });
    back.addEventListener('click', function () { go(state.step - 1); });
    next.addEventListener('click', function () { go(state.step + 1); });
    if (state.step > 0 && state.step < LAST) foot.appendChild(back);
    if (state.step < LAST) foot.appendChild(next);

    var h = el('h2', { class: 'ph2', tabindex: '-1' });
    body.appendChild(h);

    if (state.step === 0) {
      h.textContent = 'Stop.';
      body.appendChild(el('p', { class: 'pp', text: 'Whatever just happened, you do not have to react yet.' }));
      body.appendChild(el('div', { class: 'pwar', 'aria-hidden': 'true' }, [MV.warrior.make({})]));
      body.appendChild(el('p', { class: 'wname', text: 'The Ancient Warrior' }));
      var cue = el('p', { class: 'pcue', 'aria-live': 'polite', text: 'Breathe in' });
      var count = el('p', { class: 'pcount', text: 'Breath 1 of 3' });
      body.appendChild(cue);
      body.appendChild(count);
      breathe(cue, count, next);
    } else if (state.step === 1) {
      h.textContent = 'Name it.';
      body.appendChild(el('p', { class: 'pp', text: 'What am I feeling right now? A name takes the edge off.' }));
      body.appendChild(chips(FEELS, state.feel, function (v) { state.feel = v; }));
    } else if (state.step === 2) {
      h.textContent = 'What is in my control?';
      body.appendChild(el('p', { class: 'pp', text: 'What can I influence here, and what is not mine to carry? Writing is optional.' }));
      var ta = el('textarea', { class: 'field', id: 'pause-ctl', rows: 4, placeholder: 'In my control: ... Not in my control: ...' });
      ta.value = state.ctl;
      ta.addEventListener('input', function () { state.ctl = ta.value; });
      body.appendChild(ta);
    } else if (state.step === 3) {
      h.textContent = 'Choose your response.';
      body.appendChild(el('p', { class: 'pp', text: 'What would the person I am becoming do next?' }));
      body.appendChild(chips(RESP, state.resp, function (v) { state.resp = v; }));
      next.textContent = 'Finish';
    } else {
      h.textContent = 'You paused.';
      if (!state.logged) { D.addPause(state.feel, state.resp, state.ctl); state.logged = true; MV.toast('Pause logged. That is the skill.'); }
      body.appendChild(el('div', { class: 'pwar small', 'aria-hidden': 'true' }, [MV.warrior.make({})]));
      body.appendChild(el('p', { class: 'pbub show', text: 'Well done. You used the space between feeling and acting.' }));
      body.appendChild(el('p', { class: 'pp', text: 'Between what happens and what you do, there is a space. You just used it.' }));
      var bits = [];
      if (state.feel) bits.push('Feeling: ' + state.feel);
      if (state.resp) bits.push('Chosen response: ' + state.resp);
      if (bits.length) body.appendChild(el('p', { class: 'psum', text: bits.join('. ') + '.' }));
      body.appendChild(el('p', { class: 'pcount', text: 'Pauses taken so far: ' + D.pauseCount() }));
      body.appendChild(el('div', { class: 'pfoot' }, [
        el('button', { type: 'button', class: 'btn', text: 'Write about it', onclick: function () { close(); MV.go.view('journal'); } }),
        el('button', { type: 'button', class: 'btn solid', text: 'Done', onclick: close })
      ]));
    }
    requestAnimationFrame(function () { h.focus({ preventScroll: true }); });
  }

  function go(n) {
    state.step = Math.max(0, Math.min(LAST, n));
    render();
  }

  function open() {
    if (!root || !root.hidden) return;
    MV.stopPlayers();
    MV.tip.hide();
    openerEl = document.activeElement;
    state = { step: 0, feel: '', resp: '', ctl: '', logged: false };
    root.hidden = false;
    render();
  }
  function close() {
    if (!root || root.hidden) return;
    clear();
    var logged = state && state.logged;
    root.hidden = true;
    root.textContent = '';
    state = null;
    if (openerEl && openerEl.focus) { try { openerEl.focus({ preventScroll: true }); } catch (e) {} }
    if (logged) MV.emit('paused');
  }

  MV.pause = {
    init: function () {
      root = document.getElementById('pause');
      document.getElementById('pausebtn').addEventListener('click', open);
    },
    open: open,
    close: close,
    isOpen: function () { return !!root && !root.hidden; }
  };
})(window.MV);
