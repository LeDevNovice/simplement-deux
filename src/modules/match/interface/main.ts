import { playInTerminal } from "./terminal.ts";

// `pnpm play`: the game on the terminal.
await playInTerminal(process.stdin, (line) => process.stdout.write(`${line}\n`));
