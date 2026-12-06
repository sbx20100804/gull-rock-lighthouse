// dialogue.js — the speech bar: queues lines, types them out letter by letter,
// and lets the player click to finish a line or move to the next.
export class DialogueBar {
  constructor(boxEl, speakerEl, lineEl, onDone) {
    this.box = boxEl;
    this.speakerEl = speakerEl;
    this.lineEl = lineEl;
    this.onDone = onDone;
    this.queue = [];
    this.current = null;
    this.timer = null;
    this.typing = false;
    this.box.addEventListener('click', () => this.advance());
  }

  say(lines) {
    this.queue.push(...lines);
    if (!this.current) this.next();
  }

  next() {
    this.current = this.queue.shift() || null;
    if (!this.current) {
      this.box.hidden = true;
      if (this.onDone) this.onDone();
      return;
    }
    this.box.hidden = false;
    this.speakerEl.textContent = this.current.speaker;
    this.lineEl.textContent = '';
    this.typing = true;
    const full = this.current.text;
    let i = 0;
    clearInterval(this.timer);
    this.timer = setInterval(() => {
      i += 2;
      this.lineEl.textContent = full.slice(0, i);
      if (i >= full.length) {
        clearInterval(this.timer);
        this.typing = false;
      }
    }, 18);
  }

  advance() {
    if (this.typing && this.current) {
      clearInterval(this.timer);
      this.lineEl.textContent = this.current.text;
      this.typing = false;
      return;
    }
    this.next();
  }

  // Show the current line whole at once (used by screenshot states).
  reveal() {
    if (!this.current) return;
    clearInterval(this.timer);
    this.lineEl.textContent = this.current.text;
    this.typing = false;
  }

  busy() {
    return this.current !== null || this.queue.length > 0;
  }

  clear() {
    clearInterval(this.timer);
    this.queue = [];
    this.current = null;
    this.box.hidden = true;
  }
}
