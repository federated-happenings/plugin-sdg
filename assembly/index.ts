// The three things happenings expects from a plugin: memory, `alloc`, and `run`. No imports:
// the module cannot reach a network, a clock or a file, only what is handed to it.

import { JSON } from "json-as";
import { GOALS, Goal } from "./goals";

@json
class Event {
  title: string = "";
  description: string = "";
  type: string = "";
}

@json
class Input {
  event: Event = new Event();
}

@json
class Tag {
  id: string = "";
  label: string = "";
}

@json
class Note {
  text: string = "";
  tags: Tag[] = [];
}

/** Place for `size` bytes of input. */
export function alloc(size: i32): usize {
  return heap.alloc(size);
}

/** Every field is there and is text; what an event does not have is empty.
 * UTF-8 JSON in, UTF-8 JSON out: address in the upper half of the result, length in the lower. */
export function run(at: usize, size: i32): u64 {
  const input = JSON.parse<Input>(String.UTF8.decodeUnsafe(at, size));
  const out = String.UTF8.encode(answer(input.event));
  return ((changetype<usize>(out) as u64) << 32) | (out.byteLength as u64);
}

class Hit {
  constructor(public goal: Goal, public score: i32, public words: string[]) {}
}

function answer(e: Event): string {
  const title = " " + plain(e.title) + " ";
  const text = " " + plain(e.description) + " ";
  const hits: Hit[] = [];
  for (let i = 0; i < GOALS.length; i++) {
    const goal = GOALS[i];
    let score = 0;
    const words: string[] = [];
    for (let k = 0; k < goal.words.length; k++) {
      const word = goal.words[k];
      // The title says what it is about; a text may mention things in passing.
      const n = title.includes(word) ? 2 : text.includes(word) ? 1 : 0;
      if (n > 0) {
        score += n;
        words.push(word.trim());
      }
    }
    if (score >= 2) hits.push(new Hit(goal, score, words));
  }
  if (hits.length == 0) return "null";
  hits.sort((a, b) => b.score - a.score || a.goal.number - b.goal.number);

  const note = new Note();
  const names: string[] = [];
  const words: string[] = [];
  for (let i = 0; i < min(hits.length, 3); i++) {
    const h = hits[i];
    const tag = new Tag();
    tag.id = "sdg:" + h.goal.number.toString();
    tag.label = h.goal.number.toString() + " " + h.goal.name;
    note.tags.push(tag);
    names.push(tag.label);
    for (let k = 0; k < h.words.length; k++) {
      if (!words.includes(h.words[k]) && words.length < 4) words.push(h.words[k]);
    }
  }
  note.text = "Thema: Ziel " + names.join(", ") + ". Erkannt an: " + words.join(", ");
  return JSON.stringify(note);
}

/** Lower case, and one space for everything between words. */
function plain(s: string): string {
  const lower = s.toLowerCase();
  const out = new Uint16Array(lower.length);
  let n = 0;
  let gap = false;
  for (let i = 0; i < lower.length; i++) {
    const c = lower.charCodeAt(i);
    if (c == 0xad) continue; // a soft hyphen divides nothing
    if ((c >= 97 && c <= 122) || (c >= 48 && c <= 57) || c > 191 || c == 45) {
      if (gap && n > 0) out[n++] = 32;
      out[n++] = c;
      gap = false;
    } else {
      gap = true;
    }
  }
  return String.UTF16.decodeUnsafe(out.dataStart, n << 1);
}
