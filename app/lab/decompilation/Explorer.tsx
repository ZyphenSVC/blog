"use client";

import { useState } from "react";
import listings from "@/lib/lab/listings.json";
import { Introduction, Options } from "../Controls";

const functions = ["days", "cap", "even", "total"] as const;
const levels = ["O0", "O2"] as const;
type Example = (typeof functions)[number];
type Level = (typeof levels)[number];

const examples = {
  days: {
    label: "Weeks to days",
    source: [2, 3],
    O0: {
      assembly: [4, 6], kuna: [3],
      note: "The compiler stores 7 on the stack and multiplies with imul. Kuna recovers the factor directly, but the local name perWeek is gone.",
    },
    O2: {
      assembly: [1, 2], kuna: [3],
      note: "The multiply instruction disappears. Clang computes eight times the input and subtracts the input once. Kuna recognizes 8x − x as 7x.",
    },
  },
  cap: {
    label: "Volume cap",
    source: [2, 3, 5],
    O0: {
      assembly: [4, 5, 6, 8], kuna: [5],
      note: "Kuna combines the two return paths into a conditional expression. Hexadecimal 0x65 is 101, the first integer greater than 100.",
    },
    O2: {
      assembly: [1, 2, 3], kuna: [3, 4, 5],
      note: "Clang replaces the branch with a conditional move. Kuna includes 100 in the upper branch. At exactly 100, both branches return the same value.",
    },
  },
  even: {
    label: "Parity check",
    source: [4],
    O0: {
      assembly: [5, 6, 7], kuna: [3],
      note: "The low bit carries the parity. Kuna infers a Boolean result from the comparison, while the original function returned an int. The Count alias is absent.",
    },
    O2: {
      assembly: [2, 3], kuna: [3],
      note: "Clang inverts the bits, then keeps only the lowest bit. The result is 1 for even inputs and 0 for odd inputs. Kuna recovers the bit operations without the original remainder expression.",
    },
  },
  total: {
    label: "Running sum",
    source: [3, 4, 5],
    O0: {
      assembly: [7, 8, 10, 13, 15], kuna: [7, 8, 9],
      note: "The jump back to the comparison gives Kuna enough structure to recover a loop. It names the counter v1 and the running sum v2.",
    },
    O2: {
      assembly: [3, 4, 5, 6, 7, 8], kuna: [3, 4],
      note: "The loop is gone. For positive inputs here, the instructions compute (n − 1)(n − 2)/2 + n − 1, the sum of the integers from 0 through n − 1. Zero has a separate return path.",
    },
  },
};

// Color tokens in the fixed listings without injecting HTML or interpreting the code.
function tokens(line: string, assembly: boolean) {
  return line.split(/(\/\/.*|\b(?:0x[\da-f]+|\d+|[a-zA-Z]\w*)\b)/g).map((word, i) => {
    if (word.startsWith("//")) return <span key={i} className="syntax-comment">{word}</span>;
    if (/^\d/.test(word)) return <span key={i} className="syntax-number">{word}</span>;
    if (assembly ? i === 1 : /^(return|if|for|typedef)$/.test(word)) {
      return <span key={i} className="syntax-keyword">{word}</span>;
    }
    if (/^(unsigned|int|bool|long|Count|[er](?:[abcd]x|[sb]p|[sd]i)|al)$/.test(word)) {
      return <span key={i} className="syntax-type">{word}</span>;
    }
    return word;
  });
}

function Listing({ title, code, lines, assembly = false }: {
  title: string; code: string; lines: number[]; assembly?: boolean;
}) {
  return (
    <section className="lab-listing">
      <h3>{title}</h3>
      <pre><code>{code.split("\n").map((line, i) => (
        <span key={i} className="lab-line" data-focus={lines.includes(i + 1)}>
          <span className="lab-line-number" aria-hidden="true">{i + 1}</span>
          <span>{tokens(line, assembly)}{"\n"}</span>
        </span>
      ))}</code></pre>
    </section>
  );
}

export function Explorer() {
  const [name, setName] = useState<Example>("days");
  const [level, setLevel] = useState<Level>("O2");
  const [index, setIndex] = useState(3);
  const [highlight, setHighlight] = useState(true);
  const sample = listings[name];
  const notes = examples[name];
  const focus = notes[level];

  function selectExample(example: Example) {
    setName(example);
    setIndex(3);
  }

  return (
    <>
      <Introduction title="What does a decompiler recover?" reset={() => {
        selectExample("days");
        setLevel("O2");
        setHighlight(true);
      }}>
        Follow a C function through Clang and Kuna. Switch between unoptimized (−O0) and optimized (−O2) builds.
      </Introduction>
      <div className="lab-build-controls">
        <Options label="Example" value={name} choices={functions} format={key => examples[key].label} onChange={selectExample} />
        <Options label="Optimization" value={level} choices={levels} format={key => "-" + key} onChange={setLevel} />
      </div>
      <div className="lab-panel">
        <div className="lab-listings" data-highlight={highlight}>
          <Listing title="C source" code={sample.source} lines={notes.source} />
          <Listing title="x86-64 assembly" code={sample[level].assembly} lines={focus.assembly} assembly />
          <Listing title="Kuna output" code={sample[level].kuna} lines={focus.kuna} />
        </div>
        <div className="lab-observation">
          <label><input type="checkbox" checked={highlight} onChange={event => setHighlight(event.target.checked)} /> Highlight related lines</label>
          <p aria-live="polite">{focus.note}</p>
        </div>
      </div>
      <section className="lab-section">
        <h3>Compare return values</h3>
        <p>Pick a recorded input to compare the original C with the recompiled Kuna output.</p>
        <div className="lab-samples">
          <Options label="Function input" value={sample.inputs[index]} choices={sample.inputs} onChange={n => setIndex(sample.inputs.indexOf(n))} />
          <div className="lab-returns" aria-live="polite">
            <div>Original C <strong>{sample.outputs[index]}</strong></div>
            <div>Kuna C <strong>{sample[level].outputs[index]}</strong></div>
          </div>
        </div>
      </section>
      <div className="lab-note">
        <h3>How I made these examples</h3>
        <p>I compiled the four functions for x86-64 Linux with Clang 21.1.8, kept the function symbols, and left out debug information.
          The middle column shows LLVM’s Intel-syntax disassembly with address columns omitted. Kuna 1.1022 produced the C on the right.</p>
        <p>I compiled the source and both reconstructions on macOS with Apple Clang 17, then checked their results on the inputs shown.
          All 46 comparisons matched. These spot checks don’t establish equivalence for other inputs or prove that the recovered types are correct.</p>
        <div className="lab-links">
          <a href="https://kuna.noelo.org/">Kuna at Noelo Lab ↗</a>
          <a href="https://github.com/Noelo-Lab/kuna/releases/tag/v1.1022">Kuna release ↗</a>
        </div>
      </div>
    </>
  );
}
