# ASM-VISUALIZER — 8086 assembly emulator & visualizer

A learning environment for 16-bit Intel 8086 assembly under DOS. Write code, run it, and watch step by step what the
CPU does: registers, flags, ALU, jumps, interrupts, stack, memory. VGA 320×200 graphics work too.
Everything runs locally in the browser; no internet connection is needed.

Interface languages: **English / Русский / עברית** (globe icon in the top bar).

---

## Contents
1. [Getting started](#1-getting-started)
2. [Interface](#2-interface)
3. [Your first program](#3-your-first-program)
4. [Run and Debug](#4-run-and-debug)
5. [Debugger](#5-debugger)
6. [Machine Flow — visualization](#6-machine-flow--visualization)
7. [Output window: screen, keyboard, mouse](#7-output-window-screen-keyboard-mouse)
8. [Syntax: MASM, TASM, NASM](#8-syntax-masm-tasm-nasm)
9. [What the emulator supports](#9-what-the-emulator-supports)
10. [Library, Docs, Snippets, Notes](#10-library-docs-snippets-notes)
11. [Settings and DOS files](#11-settings-and-dos-files)
12. [Keyboard shortcuts](#12-keyboard-shortcuts)
13. [Common errors](#13-common-errors)
14. [Limitations](#14-limitations)
15. [For developers](#15-for-developers)

---

## 1. Getting started

**Easiest way:** double-click the **ASM-VISUALIZER** shortcut on the desktop
(or the `start.bat` file in the project folder).

- A local server starts (its console window is minimized) and the browser opens http://localhost:5173 by itself.
- If the site is already running, a new tab simply opens.
- **To stop the server**, close the "ASM-VISUALIZER server" console window in the taskbar.

**From a terminal:**
```
npm install      (first time only)
npm run dev
```

Requires [Node.js](https://nodejs.org) 18 or newer.

Your code, breakpoints, settings and notes are saved automatically in the browser (localStorage).

---

## 2. Interface

```
┌──────────────────────────── top bar ────────────────────────────┐
│ ASM  main.asm ▾   Editor · Library · Docs   MASM ▾  🌐 EN  ▶ 🐞 ■ ⚙ │
├──┬────────────────────────────┬──────────────────────────────────┤
│  │                            │                                  │
│t │          Editor            │          Machine Flow            │
│o │                            │   (Instruction, ALU, Jumps …)    │
│o │                            │                                  │
│l ├────────────────────────────┴──────────────────────────────────┤
│s │  Debugger: registers & flags · Trace · Memory · Watches       │
│  │                                                               │
└──┴───────────────────────────────────────────────────────────────┘
```

- **Top bar:**
  - file name with a menu: new file, open, save, share;
  - pages Editor / Library / Docs;
  - dialect (Auto / MASM / TASM / NASM);
  - language;
  - buttons ▶ Run, 🐞 Debug, ■ Stop;
  - status ("Step 3 · line 15");
  - full screen, settings.
- **Left icon strip** shows and hides panels: Editor, Machine Flow, Debugger, Output, Snippets, Notes.
  At the bottom: the keyboard shortcuts list.
- **Editor** on the left, **Machine Flow** on the right, **Debugger** as the bottom panel (drag to resize its height).
- **Output** (the program's screen) is a floating window. You can move it, resize it and dock it into the bottom panel.

---

## 3. Your first program

On first launch the editor already contains a program that computes 5+4+3+2+1:

```asm
.MODEL SMALL
.STACK 100h
.CODE
main PROC
    mov  cx, 5          ; counter
    mov  ax, 0          ; sum
loop_start:
    add  ax, cx         ; ax += cx
    dec  cx             ; cx--
    jnz  loop_start     ; repeat while cx != 0
    hlt                 ; AX = 15 (0x000F)
main ENDP
END main
```

Press **F8** (or F10) a few times and watch AX, CX and the flags change.

**You can skip the boilerplate.** Even this works:
```asm
mov ax, 5
mov cx, 3
add ax, cx
hlt
```
The emulator sets up the segments, the stack and DS by itself.

**Printing text on the screen (DOS):**
```asm
.MODEL SMALL
.STACK 100h
.DATA
msg DB 'Hello!$'          ; strings for INT 21h/09h end with a $ character
.CODE
main PROC
    mov ax, @data
    mov ds, ax
    mov ah, 09h
    mov dx, OFFSET msg
    int 21h
    mov ax, 4C00h         ; return to DOS with exit code 0
    int 21h
main ENDP
END main
```
> Tip: use Latin characters in strings. The DOS screen uses the CP437 code page, so Cyrillic and Hebrew letters are not displayed.

---

## 4. Run and Debug

| Mode | How to start | What happens |
|---|---|---|
| **Run** | ▶ or **F5** | The program runs at full speed (~3 million instructions/s by default, like DOSBox). The **Output** window opens. No trace is recorded, which keeps it fast. Best for games and graphics. |
| **Debug** | 🐞, **F8** or **F10** | Step-by-step execution. Every instruction is recorded in the trace, all visualizations work, and you can step back. |

- If a program running in Run mode reaches a **breakpoint**, the emulator switches to Debug mode on that line automatically.
- **Stop** (Shift+F5) ends the session.
- A program ends on `HLT`, `INT 20h`, `INT 21h / AH=4Ch`, or `RET` from `main`.
- If execution "runs away" past the end of the program, you get the error *"Execution ran past the end of the program"*.
  It means you forgot `hlt` or the exit to DOS.

---

## 5. Debugger

The bottom panel. Buttons in its header:

| Button | Key | Action |
|---|---|---|
| ◁ Step back | **F7** | Undo the last instruction. Memory, registers and the screen go back to how they were. |
| Step | **F8 / F10** | Execute one instruction |
| ×10 | — | Execute 10 instructions |
| Resume / Pause | **F5** | Run continuously while recording the trace, until a breakpoint or pause |
| Stop | **Shift+F5** | Stop |
| Restart | — | Start over |

On the right: the step number, the next line and the cycle count.

**Debugger tabs:**
- **Registers & flags:**
  - AX, BX, CX, DX, SI, DI, BP, SP, CS, DS, ES, SS, IP and the flags ZF, CF, SF, OF, PF, AF, DF, IF;
  - values changed by the last step are highlighted;
  - click a register to switch the view: hex / binary / high and low byte (AH/AL);
  - next to them, the **stack**: SS:SP and the words above it.
- **Trace:** a list of every executed instruction, with filters (INT, jumps, calls, memory, stack).
  - Click a row to see the state at that step and jump to that line of code.
  - The ▸ arrow expands the details: what changed in registers, flags and memory.
- **Memory:** a hex dump of memory.
  - Choose the segment: DS / ES / SS / CS, or an address such as `2000:0010`, `0x10`, or a variable name.
  - Bytes that were just written are highlighted.
  - **Double-click a byte to change it.**
- **Watches:** watch expressions.
  - You can write: `ax`, `al`, `sum`, `arr+2`, `arr[4]`, `[0x10]`, `ds:0010`.
  - The "break on change" option stops the program when the value changes.

**Breakpoints:** click to the left of a line number or press **F9**. A red dot means execution stops before that line.

**Hints:** if 💡 lights up at the bottom of the editor, the assembler found something to improve.
For example, `MOV AX, 0` can be replaced with `XOR AX, AX`. The **Apply** button fixes the code for you.

---

## 6. Machine Flow — visualization

The right panel has 7 tabs. It shows the current step, or the step selected in the trace.

| Tab | What it shows |
|---|---|
| **Instruction** | What the instruction does, its operands (from → to, values) and which flags it can change. Also the **bus**: 20-bit address, data, and the RD / WR / M/IO / ALE signals. |
| **ALU / Bits** | Operand A, operand B and the result bit by bit, with changed bits highlighted. The result flags, with explanations. Hover a bit to see its index and weight. |
| **Jumps** | Whether the jump was taken, on which condition (e.g. ZF = 0) and why. Below, a table of **all** conditional jumps: which ones would jump with the current flags. |
| **Interrupts** | Every INT call in the program: the function, its inputs and its result. A reference of INT 10h / 16h / 21h / 33h functions and the interrupt vector table. |
| **Flowchart** | A flowchart of the code. Built from the **selected lines** in the editor, otherwise from the current procedure. The orange dashed line is the path the program actually took. Mouse wheel zooms, dragging pans, clicking a block jumps to its line. Can be downloaded as SVG or PNG. |
| **Register history** | A graph of each register's value over the steps. Click a point to go to that step. |
| **Memory heatmap** | A heatmap of memory reads and writes: data segment, stack, video memory, or any address. Variable names are labelled. |

---

## 7. Output window: screen, keyboard, mouse

- Shows the program's screen: **80×25 text mode** or **graphics** (VGA 13h 320×200 with 256 colours, and other modes).
- **For the program to receive keys, click on the Output screen.** A label appears saying the keyboard is captured.
  Arrows, WASD, Enter, Esc and F1–F10 go to the program.
- The mouse over the screen works for programs that use `INT 33h`.
- Buttons: zoom (1×–4×), download a PNG screenshot, and a **Screen / Console** toggle.
  Console mode shows all the text the program printed through DOS, and you can copy it.
- PC speaker sound (ports 42h / 43h / 61h) plays through the browser. It can be turned off in the settings.

---

## 8. Syntax: MASM, TASM, NASM

The dialect is **detected automatically** (Auto); you don't need to choose it. You can fix it in the top-bar menu.

**MASM** (the default):
```asm
.MODEL SMALL / .STACK 100h / .DATA / .CODE
name PROC ... name ENDP
END main
mov ax, var          ; load the variable's VALUE
mov ax, OFFSET var   ; load its ADDRESS
mov byte ptr [bx], 5
```

**TASM** (including IDEAL mode, as used in school projects):
```asm
IDEAL
MODEL small
STACK 100h
DATASEG
  score dw 0
CODESEG
proc draw_block
    mov bx, [score]
    ret
endp draw_block
start:
    mov ax, @data
    mov ds, ax
    call draw_block
exit:
    mov ax, 4C00h
    int 21h
END start
```
`P186`, `JUMPS` (long conditional jumps), `LOCALS` and `@@loop` labels are supported.

**NASM** (.COM programs):
```asm
org 100h
section .text
    mov dx, msg      ; in NASM a bare name is the ADDRESS
    mov ah, 9
    int 21h
    ret
section .data
msg db 'Hello$'
```

**Common to all dialects:**
- numbers: `10`, `0Ah`, `0x0A`, `1010b`, `17o`, `'A'`;
- expressions: `+ - * / MOD SHL SHR AND OR XOR NOT`, `$`;
- `DB / DW / DD`, `DUP`, `?`, `EQU`, `=`;
- macros `MACRO / ENDM` with `LOCAL`, `REPT`;
- `.STARTUP / .EXIT`;
- 80186 instructions: `shl ax, 4`, `push 5`, `pusha / popa`, `enter / leave`.

**How a program is laid out in memory:**

| Program type | Segments | Initial values |
|---|---|---|
| EXE | CS = `1000h`, DS = ES = `@data` = `2000h`, SS = `3000h` | SP = size from `.STACK` |
| COM (`org 100h`) | all segments = `1000h` | IP = `100h`, SP = `FFFEh` |

DS is already set up at start, but writing `mov ax, @data / mov ds, ax` is still correct: real DOS needs it.

---

## 9. What the emulator supports

- **CPU:**
  - every 8086 instruction plus the 80186 additions;
  - exact flags and every addressing mode;
  - REP prefixes and segment-override prefixes;
  - approximate cycle counts.
- **INT 21h (DOS):**
  - character and string input/output: 01, 02, 06, 07, 08, 09, 0A;
  - exit: 4C, 00;
  - date and time: 2A, 2C;
  - interrupt vectors: 25, 35;
  - **files**: 3C, 3D, 3E, 3F, 40, 41, 42, 4E, 4F, 56 and more;
  - memory: 48–4A.
- **INT 10h (BIOS video):**
  - modes 03h (text) and **13h (320×200×256)**, as well as 00–07, 0D, 0E, 10, 12;
  - cursor, scrolling, characters, pixels (0C / 0D), teletype 0Eh;
  - DAC palette (10h), write string (13h).
- **INT 16h** — keyboard (wait for a key, check for a key, Shift / Ctrl).
- **Port 60h** — scan codes. You can also install your own INT 9 handler.
- **INT 1Ah, INT 15h / 86h** — timer and delays. The timer runs in real time, so games run at the right speed.
- **INT 8 / INT 1Ch** — you can hook the timer with your own handler.
- **INT 33h** — mouse.
- **Ports:** VGA (3C8h / 3C9h palette, 3DAh vertical retrace), PIT and the PC speaker.
- **Video memory:** direct writes to `A000:0000` (graphics) and `B800:0000` (text).

---

## 10. Library, Docs, Snippets, Notes

- **Library** — 43 ready-made examples, levels 1–4:
  - from "Hello World" and loops to sorting, recursion and working with files;
  - 13h graphics and the game "Catch the Falling Blocks".
  - **Open** opens an example in the editor; **Debug** opens it and starts debugging right away.
  - Each example lists which registers to watch and what result to expect.
- **Docs** — a reference:
  - every instruction with its flags and examples;
  - interrupts and directives;
  - articles on registers, addressing, the stack, 13h graphics and the keyboard;
  - an ASCII table and common mistakes.
  - There is a search.
- **Snippets** — ready-made pieces of code: program templates, printing a number, a delay, a pixel, a rectangle, a random number, sound, files.
  The "Insert" button inserts a piece at the cursor position.
- **Notes** — personal notes (with simple markdown). Stored in the browser.

---

## 11. Settings and DOS files

⚙ in the top bar opens the settings:

- font size, minimap, word wrap, hints;
- **Run speed:** ~4.77 MHz (like a real 8086), "like DOSBox" (the default), 10 million/s, maximum;
- the delay between steps when resuming in the debugger (to watch an "animation");
- Output screen zoom, sound, trace limit;
- **DOS files:** upload any file (for example `PIC.BMP` or `DATA.TXT`) and your program can open it with `INT 21h / 3Dh`.
  Files the program creates show up here too, and you can download them.

**Sharing code:** file menu → Share. You get a link that contains the whole code.
You can also save or open `.asm` files there (**Ctrl+S / Ctrl+O**).

---

## 12. Keyboard shortcuts

| Key | Action |
|---|---|
| **F5** | Run. In a debug session: resume or pause |
| **Shift+F5** | Stop |
| **F8 / F10** | Step (starts debugging if it isn't running) |
| **F7** | Step back |
| **F9** | Breakpoint on the cursor line |
| **Ctrl+S / Ctrl+O** | Save / open .asm |
| **Ctrl+F** | Search in the code |
| **F11** | Full screen (browser) |

---

## 13. Common errors

| Message | Cause and fix |
|---|---|
| `Operand size mismatch: AL (8-bit) vs BX (16-bit)` | Registers of different sizes. Use a pair of the same size (AL + BL or AX + BX). |
| `Operand size unknown — use BYTE PTR or WORD PTR` | In `inc [bx]` it isn't clear whether it's a byte or a word. Write `inc byte ptr [bx]`. |
| `Cannot move memory to memory` | `mov a, b` between two variables isn't allowed. Go through a register: `mov ax, b` / `mov a, ax`. |
| `Undefined symbol 'x'` | A typo in a label or variable name. |
| `Jump out of range` | `LOOP` / `JCXZ` reach no further than 127 bytes. Use `dec cx` + `jnz`. |
| `Divide overflow` | Division by 0, or the quotient doesn't fit in AL / AX. Clear DX before `div bx`. |
| `No hlt — program may run past end of code` | There's no `hlt` or exit (`mov ax, 4C00h` / `int 21h`) at the end. |
| The program "hangs" | It's most likely waiting for a key (status "Waiting for input…"). Click the Output window and press a key. |

---

## 14. Limitations

- `HLT` **always ends the program**. To wait, use delays via INT 1Ah or INT 15h.
- No VGA "Mode X" or VESA modes, no FPU (8087), no running other programs (INT 21h / 4Bh).
- TASM / MASM `STRUC`, `RECORD`, `PROC USES / ARG / LOCAL` and `INCLUDE` are not supported.
- Cyrillic and Hebrew letters are not displayed on the DOS screen (CP437 code page).
- Cycle counts are approximate.

---

## 15. For developers

```
npm test          — tests for the assembler, the emulator and every example
npm run build     — build into dist/
npm run typecheck — type check
```

**Structure:**

| Folder | Contents |
|---|---|
| `src/core/asm/` | Assembler (MASM / TASM / NASM → 8086 machine code) |
| `src/core/cpu/`, `src/core/machine/` | CPU emulator, BIOS, DOS, VGA, keyboard, timer |
| `src/state/store.ts` | Application state |
| `src/ui/` | User interface (React + Monaco) |
| `src/content/` | Examples, reference, snippets |
| `src/i18n/` | Translations |
