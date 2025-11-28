import { Unpack, Deck } from "anki-apkg-parser";
import minimist from "minimist";
import fs from "node:fs";

const args = minimist(process.argv.slice(2));

const input = args._[0];
if (!input || typeof input !== "string" || !input.endsWith(".apkg")) {
  console.error("Please provide the path to an Anki .apkg file.");
  process.exit(1);
}

const outputFile = args.o || args.output || "output.json";

const unpack = new Unpack();

await unpack.unpack(input, "/tmp/anki-unpacked");

const deck = new Deck("/tmp/anki-unpacked");

const db = await deck.dbOpen();

const notes = await db.getNotes();

console.log(notes);

const cards = Object.keys(notes)
  .map((key) => notes[key]!.flds)
  .map((flds) => ({
    front: flds.split("\u001F")[0],
    back: flds.split("\u001F")[1],
  }));

console.log(cards);

await db.close();

fs.writeFileSync(outputFile, JSON.stringify(cards, null, 2));

process.exit(0);
