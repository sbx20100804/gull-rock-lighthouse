// inventory.js — the pack strip at the bottom of the screen: slots, selection,
// and the little painted icons. Selecting an item arms the cursor for use.
import { ITEMS } from './story.js';
import { drawIcon } from './art.js';

const MAX_SLOTS = 5;

export class InventoryBar {
  constructor(slotsEl, onSelect) {
    this.slotsEl = slotsEl;
    this.onSelect = onSelect;
    this.selected = null;
  }

  render(items) {
    this.slotsEl.innerHTML = '';
    for (let i = 0; i < MAX_SLOTS; i++) {
      const slot = document.createElement('div');
      slot.className = 'slot' + (i >= items.length ? ' empty' : '');
      const id = items[i];
      if (id) {
        const icon = document.createElement('canvas');
        icon.width = 46; icon.height = 46;
        drawIcon(icon, id);
        slot.appendChild(icon);
        const name = document.createElement('div');
        name.className = 'slot-name';
        name.textContent = ITEMS[id].name;
        slot.appendChild(name);
        slot.title = ITEMS[id].desc;
        if (this.selected === id) slot.classList.add('selected');
        slot.addEventListener('click', (ev) => {
          ev.stopPropagation();
          this.toggle(id);
        });
      }
      this.slotsEl.appendChild(slot);
    }
  }

  toggle(id) {
    this.selected = this.selected === id ? null : id;
    this.onSelect(this.selected);
  }

  clear() {
    this.selected = null;
  }
}
