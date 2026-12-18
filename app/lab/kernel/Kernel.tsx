"use client";

import Link from "next/link";
import { useState } from "react";
import { bootStages, columns, hex, palette, regions, rows, textCell } from "@/lib/lab/kernel";
import { Introduction, Options } from "../Controls";

const images = ["BIOS ready", "Missing i386-pc"] as const;
const colors = Object.keys(palette) as (keyof typeof palette)[];
const glyphs = ["H", "A", "#", "0", "!"] as const;

export function Kernel() {
  const [session, setSession] = useState(0);
  return (
    <>
      <Introduction title="Bootable x86 Kernel" reset={() => setSession(session + 1)}>
        Trace the boot of my first 32-bit kernel, then change a character on the emulated display by writing to video memory.
      </Introduction>
      <Boot key={session} />
      <section className="lab-note">
        <h3>How I built and debugged the kernel</h3>
        <p>I started with the OSDev Bare Bones example. I cross-assembled <code>boot.s</code> and compiled <code>kernel.cpp</code> for i686-elf.
          A linker script combined both object files into <code>myos</code>. The first link failed because the cross-compiler lacked its target <code>libgcc</code>. This small build linked without the helper library.</p>
        <p>I packaged the kernel and a GRUB menu into an ISO, then ran QEMU over SSH and watched the display through VNC.
          The first image had EFI support but lacked GRUB’s BIOS files. Installing the <code>i386-pc</code> modules and rebuilding the ISO got me to the greeting.
          I then added newline handling and scrolling to the terminal driver.</p>
        <div className="lab-links">
          <Link href="/blog/2026/05/30">Read the build log and see QEMU output →</Link>
          <a href="https://wiki.osdev.org/Bare_Bones">OSDev Bare Bones ↗</a>
        </div>
      </section>
    </>
  );
}

function Boot() {
  const [image, setImage] = useState<typeof images[number]>("BIOS ready");
  const [index, setIndex] = useState(0);
  const stage = bootStages[index];
  const blocked = image === "Missing i386-pc";
  const last = index === bootStages.length - 1;

  function selectImage(value: typeof images[number]) {
    setImage(value);
    setIndex(0);
  }

  return (
    <>
      <section className="lab-panel boot-panel" aria-label="Boot sequence">
        <header>
          <Options label="Boot image" choices={images} value={image} onChange={selectImage} />
          <p>Simulated boot · QEMU / i386</p>
        </header>
        <ol className="boot-stages">
          {bootStages.map((item, i) => (
            <li key={item.label}>
              <button type="button" disabled={blocked && i > 0} aria-current={i === index ? "step" : undefined}
                data-done={i < index} onClick={() => setIndex(i)}>
                <span>{i < index ? "✓" : i + 1}</span>{item.label}
              </button>
            </li>
          ))}
        </ol>
        <div className="boot-overview" aria-live="polite">
          <div>
            <h3>{blocked ? "The BIOS cannot boot this image" : stage.title}</h3>
            <p>{blocked ? "This ISO lacks the GRUB modules for a BIOS boot. The kernel never gets control. Rebuild the image with BIOS support to continue." : stage.detail}</p>
          </div>
          <figure className="boot-terminal" data-blocked={blocked}>
            <figcaption>{blocked ? "Boot stopped" : last ? "VGA output" : "Stage summary"}</figcaption>
            <code>{blocked ? "No bootable device." : stage.output}</code>
          </figure>
        </div>
        <div className="boot-transport">
          <button type="button" className="lab-reset" disabled={!index} onClick={() => setIndex(index - 1)}>← Back</button>
          {blocked ? (
            <button type="button" className="lab-action" onClick={() => selectImage("BIOS ready")}>Rebuild ISO</button>
          ) : (
            <button type="button" className="lab-action" onClick={() => setIndex(last ? 0 : index + 1)}>
              {last ? "Restart boot" : "Next step →"}
            </button>
          )}
        </div>
      </section>
      <section className="lab-section">
        <h3>Memory layout</h3>
        <p>Step through boot to highlight the key regions at each stage. The diagram follows the Bare Bones linker layout.
          The section sizes and load addresses depend on the build. VGA memory has a fixed address in this display mode.</p>
        <ul className="boot-memory lab-panel">
          {regions.map(region => {
            const active = !blocked && region.stages.includes(index);
            return (
              <li key={region.location} data-active={active}>
                <code>{region.location}</code><strong>{region.name}</strong>
                <span>{region.use}</span>
                {active && <small>In use</small>}
              </li>
            );
          })}
        </ul>
      </section>
      <Display />
    </>
  );
}

function Display() {
  const [row, setRow] = useState(4);
  const [col, setCol] = useState(12);
  const [color, setColor] = useState<typeof colors[number]>("Aqua");
  const [glyph, setGlyph] = useState<typeof glyphs[number]>("H");
  const cell = textCell(row, col, glyph, color);

  return (
    <section className="lab-section">
      <h3>Write one VGA cell</h3>
      <p>Try a single write on a blank 80 × 25 display. Choose a cell on the screen or move the sliders. Coordinates start at zero.</p>
      <div className="lab-panel lab-split vga-panel">
        <div className="lab-controls">
          <label>Row <span>{row}</span>
            <input type="range" aria-label="Row" min={0} max={rows - 1} value={row} onChange={e => setRow(e.target.valueAsNumber)} />
          </label>
          <label>Column <span>{col}</span>
            <input type="range" aria-label="Column" min={0} max={columns - 1} value={col} onChange={e => setCol(e.target.valueAsNumber)} />
          </label>
          <Options label="Character" choices={glyphs} value={glyph} onChange={setGlyph} />
          <Options label="Text color" choices={colors} value={color} onChange={setColor} />
        </div>
        <div className="vga-output">
          <svg viewBox="0 0 800 400" role="img" aria-label={`${color} ${glyph} at row ${row}, column ${col}`}
            onClick={event => {
              const box = event.currentTarget.getBoundingClientRect();
              setCol(Math.min(columns - 1, Math.max(0, Math.floor((event.clientX - box.left) * columns / box.width))));
              setRow(Math.min(rows - 1, Math.max(0, Math.floor((event.clientY - box.top) * rows / box.height))));
            }}>
            <defs><pattern id="vga-grid" width="10" height="16" patternUnits="userSpaceOnUse">
              <path d="M10 0H0V16" stroke="#2b343e" strokeWidth="1.4" fill="none" />
            </pattern></defs>
            <rect width="800" height="400" fill="url(#vga-grid)" />
            <rect x={col*10} width="10" height="400" fill="white" opacity=".06" />
            <rect y={row*16} width="800" height="16" fill="white" opacity=".06" />
            <text x={col*10 + 5} y={row*16 + 13} textAnchor="middle" fontSize="17" fontWeight="bold" data-color={color}>{glyph}</text>
          </svg>
          <div className="vga-bytes" aria-live="polite">
            <span className="vga-zoom" data-color={color} aria-hidden="true">{glyph}</span>
            <p>0xB8000 + 2 × ({row} × 80 + {col}) = <strong>{hex(cell.address, 5)}</strong></p>
            <p>{hex(cell.character, 2)} character · {hex(cell.attribute, 2)} color · <strong>{hex(cell.word, 4)}</strong> word</p>
          </div>
        </div>
      </div>
      <p>Each cell takes two bytes. The character goes at the displayed address, followed by its color attribute. On little-endian x86 the color occupies the high byte of the 16-bit word.</p>
    </section>
  );
}
