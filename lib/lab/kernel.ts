export const bootStages = [
  {
    label: "BIOS",
    title: "Start the machine",
    detail: "QEMU starts the emulated PC. The BIOS looks for a bootable entry on myos.iso and begins loading the BIOS version of GRUB.",
    output: "Booting from CD-ROM…",
  },
  {
    label: "GRUB",
    title: "Load the kernel",
    detail: "GRUB reads the boot menu, recognizes the Multiboot header in myos and loads the executable into memory. It jumps to the assembly entry point.",
    output: "myos.iso  →  /boot/myos.bin  →  _start",
  },
  {
    label: "Assembly",
    title: "Prepare a stack",
    detail: "The entry code in boot.s points the stack pointer at the top of the reserved stack. A call can now save a return address before entering C++.",
    output: "_start  →  stack_top  →  kernel_main",
  },
  {
    label: "C++",
    title: "Initialize the terminal",
    detail: "I used C linkage so the name kernel_main matches the symbol in boot.s. The terminal driver clears the VGA text buffer, sets a color and starts the cursor at the top left.",
    output: "kernel_main()  →  terminal_initialize()",
  },
  {
    label: "VGA",
    title: "Print the first line",
    detail: "The driver writes a character and a color attribute into each successive cell. The emulated display reads those bytes and draws the greeting.",
    output: "Hello, kernel world!",
  },
] as const;

export const regions = [
  { name: "VGA text buffer", location: "0xB8000", use: "Visible characters and colors", stages: [3, 4] },
  { name: "Instructions", location: ".text", use: "Entry code and compiled functions", stages: [1, 2, 3, 4] },
  { name: "Read-only data", location: ".rodata", use: "Constants such as the greeting", stages: [1, 4] },
  { name: "Initialized data", location: ".data", use: "Writable initial values", stages: [1] },
  { name: "Zeroed storage", location: ".bss", use: "Reserved stack and uninitialized globals", stages: [1, 2, 3, 4] },
];

export const columns = 80;
export const rows = 25;
export const vgaBase = 0xb8000;
export const palette = { White: 0x0f, Aqua: 0x0b, Gold: 0x0e } as const;

export function hex(n: number, width: number) {
  return "0x" + n.toString(16).toUpperCase().padStart(width, "0");
}

export function textCell(row: number, column: number, glyph: string, color: keyof typeof palette) {
  if (!Number.isInteger(row) || !Number.isInteger(column) || row < 0 || column < 0 || row >= rows || column >= columns) {
    throw new RangeError("Cell outside the 80 × 25 display");
  }
  if (!/^[ -~]$/.test(glyph)) throw new RangeError("Choose one printable ASCII character");
  const index = row * columns + column;
  const address = vgaBase + 2 * index;
  const character = glyph.charCodeAt(0);
  const attribute = palette[color];
  return { index, address, character, attribute, word: (attribute << 8) | character };
}
