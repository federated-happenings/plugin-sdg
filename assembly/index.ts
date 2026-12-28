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

/** What the language model says. It should follow the schema in the manifest but may not, and
 * parsing the wrong type would crash, so both stay as they came. */
@json
class Answer {
  goals: JSON.Raw = new JSON.Raw("[]");
  reason: JSON.Raw = new JSON.Raw('""');
}

@json
class Input {
  event: Event = new Event();
  model: bool = false;
  answer: Answer | null = null;
}

@json
class Tag {
  id: string = "";
  label: string = "";
}

@json
class Badge {
  icon: string = "";
  text: string = "";
}

@json
class Note {
  text: string = "";
  tags: Tag[] = [];
  badge: Badge = new Badge();
}

/** Place for `size` bytes of input. */
export function alloc(size: i32): usize {
  return heap.alloc(size);
}

/** Every field is there and is text; what an event does not have is empty.
 * UTF-8 JSON in, UTF-8 JSON out: address in the upper half of the result, length in the lower. */
export function run(at: usize, size: i32): u64 {
  const input = JSON.parse<Input>(String.UTF8.decodeUnsafe(at, size));
  const out = String.UTF8.encode(answer(input));
  return ((changetype<usize>(out) as u64) << 32) | (out.byteLength as u64);
}

/** The model decides where there is one. Without it, the list of words has to do. */
function answer(input: Input): string {
  const said = input.answer;
  if (said != null) return fromModel(said);
  if (input.model) return '{"ask":true}';
  return fromWords(input.event);
}

/** Two goals at most, and only ones that exist: models invent things. */
function fromModel(said: Answer): string {
  const goals: Goal[] = [];
  const list = said.goals.data.trim();
  const numbers = list.startsWith("[") ? list.slice(1, -1).split(",") : [];
  for (let i = 0; i < numbers.length && goals.length < 2; i++) {
    for (let k = 0; k < GOALS.length; k++) {
      const goal = GOALS[k];
      if (goal.number.toString() == numbers[i].trim() && !goals.includes(goal)) goals.push(goal);
    }
  }
  if (goals.length == 0) return "null";
  const why = said.reason.data.trim();
  const reason = why.startsWith('"') ? shorten(JSON.parse<string>(why).trim(), 180) : "";
  return note(goals, reason.length > 0 ? ". " + reason : "");
}

class Hit {
  constructor(public goal: Goal, public score: i32, public words: string[]) {}
}

function fromWords(e: Event): string {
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

  const goals: Goal[] = [];
  const words: string[] = [];
  for (let i = 0; i < min(hits.length, 3); i++) {
    const h = hits[i];
    goals.push(h.goal);
    for (let k = 0; k < h.words.length; k++) {
      if (!words.includes(h.words[k]) && words.length < 4) words.push(h.words[k]);
    }
  }
  return note(goals, ". Erkannt an: " + words.join(", "));
}

/** The strongest goal comes first and gets the badge. */
function note(goals: Goal[], why: string): string {
  const note = new Note();
  const names: string[] = [];
  for (let i = 0; i < goals.length; i++) {
    const tag = new Tag();
    tag.id = "sdg:" + goals[i].number.toString();
    tag.label = goals[i].number.toString() + " " + goals[i].name;
    note.tags.push(tag);
    names.push(tag.label);
  }
  note.badge.icon = "ziel" + goals[0].number.toString();
  note.badge.text = goals[0].badge;
  note.text = "Thema: Ziel " + names.join(", ") + why;
  return JSON.stringify(note);
}

function shorten(s: string, most: i32): string {
  if (s.length <= most) return s;
  const space = s.lastIndexOf(" ", most - 1);
  return space > 0 ? s.substring(0, space) + "…" : "";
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
