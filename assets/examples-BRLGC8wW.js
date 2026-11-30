import{D as o}from"./index-CaRGzbmU.js";const a=[{id:"hello-world",title:"Hello, World!",level:1,description:"The classic first program: print a '$'-terminated string with DOS function 09h, then exit with 4Ch.",tags:["INT 21h / AH=09h","'$'-terminated string","mov ds, @data","Exit with 4Ch"],watch:["ax","dx"],expect:'Prints "Hello, World!"',checkStdout:`Hello, World!\r
`,code:`; Hello, World!
; The classic first program. DOS function 09h prints a string that ends
; with a '$' character; function 4Ch returns to DOS.

.MODEL SMALL
.STACK 100h

.DATA
msg  DB 'Hello, World!', 13, 10, '$'   ; 13,10 = CR,LF (new line), '$' = end

.CODE
main PROC
    mov  ax, @data          ; DS must point at our data segment
    mov  ds, ax

    mov  dx, OFFSET msg     ; DS:DX -> the string
    mov  ah, 09h            ; DOS function 09h: print string
    int  21h

    mov  ax, 4C00h          ; DOS function 4Ch: exit, return code 0
    int  21h
main ENDP

END main
`},{id:"sum-loop",title:"Sum 1..N with a Loop",level:1,description:"Add 5 + 4 + 3 + 2 + 1 into AX, counting CX down with DEC and looping with JNZ. The program the editor starts with.",tags:["MOV immediate","ADD accumulator","DEC + JNZ loop","HLT to stop"],watch:["ax","cx"],expect:"AX = 15 (5+4+3+2+1)",check:{ax:15,cx:0},code:o},{id:"registers-mov",title:"Registers & MOV",level:1,description:"Copy values between registers and see how AX splits into AH (high byte) and AL (low byte).",tags:["MOV reg, imm","8-bit halves AH/AL","Hex numbers 1234h","XCHG"],watch:["ax","bx","cx","dx"],expect:"AX = 0041h, BX = 1234h, CX = AB34h, DX = 1234h",check:{ax:65,bx:4660,cx:43828,dx:4660},code:`; Registers & MOV
; The 8086 has four 16-bit general registers: AX, BX, CX and DX.
; Each one can also be used as two 8-bit halves:
;   AX = AH (high byte) : AL (low byte)    e.g. AX = 1234h -> AH = 12h, AL = 34h
; MOV copies the source (right) into the destination (left).

.MODEL SMALL
.STACK 100h

.CODE
main PROC
    mov  ax, 1234h      ; AX = 1234h  (AH = 12h, AL = 34h)
    mov  bl, al         ; BL = 34h    copy the low half
    mov  bh, ah         ; BH = 12h    -> BX = 1234h
    mov  cx, ax         ; CX = 1234h  register to register
    mov  ch, 0ABh       ; only the high half changes -> CX = AB34h
                        ; (a hex number starting with a letter needs a leading 0)
    mov  dx, 100        ; decimal 100 = 0064h
    mov  dl, 'A'        ; a character is just a number: 'A' = 41h -> DX = 0041h
    xchg ax, dx         ; swap: AX = 0041h, DX = 1234h
    hlt
main ENDP

END main
`},{id:"add-sub-flags",title:"ADD, SUB & Flags",level:1,description:"Watch the carry, zero, sign and overflow flags light up as additions and subtractions go out of range.",tags:["CF = unsigned carry","ZF = result zero","SF = negative","OF = signed overflow"],watch:["ax","bx","cx","dx"],expect:"AL = 4 (CF=1), BX = 0 (ZF=1), CL = FEh (SF=1), DL = 80h (OF=1)",check:{ax:4,bx:0,cx:254,dx:128},code:`; ADD, SUB & Flags
; After every arithmetic instruction the CPU sets FLAGS that describe the result:
;   CF carry    - an unsigned result did not fit (or a borrow happened)
;   ZF zero     - the result is 0
;   SF sign     - the top bit of the result is 1 (negative as a signed number)
;   OF overflow - a signed result did not fit (e.g. 127 + 1 in 8 bits)
; Step through and watch the FLAGS group in the debugger.

.MODEL SMALL
.STACK 100h

.CODE
main PROC
    mov  ax, 250        ; AL = 250 (FAh), AH = 0
    add  al, 10         ; 8-bit: 250 + 10 = 260 does not fit -> AL = 4, CF = 1

    mov  bx, 5
    sub  bx, 5          ; 5 - 5 = 0 -> BX = 0, ZF = 1

    mov  cx, 3
    sub  cl, 5          ; 3 - 5 = -2 -> CL = FEh, SF = 1, CF = 1 (borrow)

    mov  dx, 127
    add  dl, 1          ; 127 + 1 = 128 = 80h -> OF = 1 (too big for a signed byte)
    hlt
main ENDP

END main
`},{id:"print-digits",title:"Print the Digits 0–9",level:1,description:"Print one character at a time with DOS function 02h inside a LOOP. Characters are just numbers: '0' + 1 = '1'.",tags:["INT 21h / AH=02h","LOOP with CX","ASCII arithmetic","CR LF new line"],watch:["cx","dx"],expect:'Prints "0123456789"',checkStdout:`0123456789\r
`,code:`; Print the Digits 0-9
; DOS function 02h prints the single character in DL.
; ASCII codes of the digits are consecutive: '0' = 30h, '1' = 31h ... '9' = 39h,
; so INC DL moves to the next digit.

.MODEL SMALL
.STACK 100h

.CODE
main PROC
    mov  cx, 10         ; 10 digits -> loop counter
    mov  dl, '0'        ; first character to print

print_digit:
    mov  ah, 02h        ; DOS: print the character in DL
    int  21h
    inc  dl             ; next digit
    loop print_digit    ; CX = CX - 1, repeat while CX != 0

    mov  dl, 13         ; carriage return
    mov  ah, 02h
    int  21h
    mov  dl, 10         ; line feed
    mov  ah, 02h
    int  21h

    mov  ax, 4C00h      ; exit to DOS
    int  21h
main ENDP

END main
`},{id:"hello-com-nasm",title:"Hello from a .COM File (NASM)",level:1,description:"The same idea in NASM syntax: a tiny .COM program with org 100h, where CS = DS and labels are addresses.",tags:["NASM syntax","org 100h","section .text / .data","No OFFSET needed"],watch:["ax","dx"],expect:'Prints "Hello from NASM!"',checkStdout:`Hello from NASM!\r
`,code:`; Hello from a .COM file - NASM syntax
; A .COM program is one 64 KB segment loaded at offset 100h (after the PSP).
; CS = DS = ES = SS when it starts, so there is no need to load DS.
; In NASM a label means its ADDRESS: "mov dx, msg" (no OFFSET keyword).

bits 16
org 100h

section .text
start:
    mov  dx, msg        ; DX = address of the string
    mov  ah, 09h        ; DOS: print '$'-terminated string
    int  21h

    mov  ax, 4C00h      ; DOS: exit with code 0
    int  21h

section .data
msg  db 'Hello from NASM!', 13, 10, '$'
`},{id:"multiply-divide",title:"Multiply & Divide",level:2,description:"MUL multiplies AX by a register into DX:AX; DIV divides DX:AX, leaving the quotient in AX and the remainder in DX.",tags:["MUL → DX:AX","DIV quotient / remainder","Clear DX before DIV","Implicit AX operand"],watch:["ax","bx","cx","dx"],expect:"CX = 300 (25×12), AX = 142, DX = 6 (1000 ÷ 7)",check:{ax:142,bx:7,cx:300,dx:6},code:`; Multiply & Divide
; MUL src   (16-bit):  DX:AX = AX * src      - the result can be 32 bits wide
; DIV src   (16-bit):  AX = DX:AX / src,  DX = remainder
; Both always use AX (and DX) - you only name the other operand.
; Forgetting to clear DX before DIV is the #1 beginner bug (divide overflow!).

.MODEL SMALL
.STACK 100h

.CODE
main PROC
    ; ---- multiply ----
    mov  ax, 25
    mov  bx, 12
    mul  bx             ; DX:AX = 25 * 12 = 300 -> AX = 300, DX = 0
    mov  cx, ax         ; keep the product in CX

    ; ---- divide ----
    mov  ax, 1000       ; dividend (low word)
    xor  dx, dx         ; dividend (high word) = 0  <- important!
    mov  bx, 7
    div  bx             ; 1000 / 7 -> AX = 142 (quotient), DX = 6 (remainder)
    hlt
main ENDP

END main
`},{id:"compare-jumps",title:"Compare & Conditional Jumps",level:2,description:"Turn a test score into a letter grade with a chain of CMP + JAE — the assembly version of if / else if / else.",tags:["CMP sets flags","JAE (unsigned ≥)","if / else-if chain","Print a character"],watch:["ax","dx"],expect:'Prints "Grade: C" for a score of 73',checkStdout:`Grade: C\r
`,code:`; Compare & Conditional Jumps
; CMP a, b computes a - b only to set the flags. The following jump decides:
;   JAE / JB  -> unsigned  >= / <        JGE / JL -> signed >= / <
;   JE  / JNE -> equal / not equal
; Here a chain of comparisons picks a grade letter:
;   score >= 90 -> A, >= 80 -> B, >= 70 -> C, >= 60 -> D, else F

.MODEL SMALL
.STACK 100h

.DATA
score  DB 73
label1 DB 'Grade: $'
crlf   DB 13, 10, '$'

.CODE
main PROC
    mov  ax, @data
    mov  ds, ax

    mov  dx, OFFSET label1
    mov  ah, 09h
    int  21h            ; print "Grade: "

    mov  al, score      ; AL = 73
    mov  dl, 'A'
    cmp  al, 90
    jae  show           ; score >= 90
    mov  dl, 'B'
    cmp  al, 80
    jae  show           ; score >= 80
    mov  dl, 'C'
    cmp  al, 70
    jae  show           ; score >= 70  <- taken for 73
    mov  dl, 'D'
    cmp  al, 60
    jae  show
    mov  dl, 'F'        ; nothing matched

show:
    mov  ah, 02h        ; print the letter in DL
    int  21h

    mov  dx, OFFSET crlf
    mov  ah, 09h
    int  21h

    mov  ax, 4C00h
    int  21h
main ENDP

END main
`},{id:"factorial",title:"Factorial (Loop)",level:2,description:"Compute 7! = 7×6×5×4×3×2×1 by multiplying AX with the LOOP counter CX.",tags:["MUL in a loop","LOOP counts CX down","Accumulator pattern"],watch:["ax","cx","dx"],expect:"AX = 5040 (7!)",check:{ax:5040,cx:0,dx:0},code:`; Factorial (iterative)
; n! = n * (n-1) * ... * 1.  CX counts n, n-1, ... 1 and LOOP stops at 0.
; 8! = 40320 is the largest factorial that fits in 16 bits.

.MODEL SMALL
.STACK 100h

.CODE
main PROC
    mov  cx, 7          ; n
    mov  ax, 1          ; result starts at 1

fact_loop:
    mul  cx             ; DX:AX = AX * CX
    loop fact_loop      ; CX = 6, 5, 4, 3, 2, 1, then 0 -> stop

    hlt                 ; AX = 5040
main ENDP

END main
`},{id:"fibonacci",title:"Fibonacci Numbers",level:2,description:"Generate the first 10 Fibonacci numbers into an array: each value is the sum of the previous two.",tags:["DW array with DUP","Store with [DI]","Rolling registers","LOOP"],watch:["ax","bx","dx","di"],expect:"fib = 0 1 1 2 3 5 8 13 21 34, AX = 55",check:{ax:55,bx:89,cx:0,dx:89},code:`; Fibonacci Numbers
; F(0) = 0, F(1) = 1, F(n) = F(n-1) + F(n-2)
; AX holds the current number, BX the next one. Each step stores AX
; into the array and slides the pair forward.
; Open the MEMORY tab of the debugger to see the array fill up.

.MODEL SMALL
.STACK 100h

.DATA
fib  DW 10 DUP(0)       ; room for 10 words

.CODE
main PROC
    mov  ax, @data
    mov  ds, ax

    mov  ax, 0          ; F(0)
    mov  bx, 1          ; F(1)
    mov  di, OFFSET fib ; DI -> first element
    mov  cx, 10

next_fib:
    mov  [di], ax       ; store the current number
    add  di, 2          ; next word in the array
    mov  dx, ax
    add  dx, bx         ; DX = AX + BX (the one after next)
    mov  ax, bx         ; slide forward
    mov  bx, dx
    loop next_fib

    hlt                 ; fib = 0,1,1,2,3,5,8,13,21,34   AX = 55
main ENDP

END main
`},{id:"print-decimal",title:"Print a Number in Decimal",level:2,description:"Convert a binary number to text: divide by 10 repeatedly, PUSH each remainder, then POP them to print in the right order.",tags:["DIV by 10","Remainder = digit","PUSH / POP reverses order","digit + '0' = ASCII"],watch:["ax","cx","dx"],expect:'Prints "12345"',checkStdout:`12345\r
`,code:`; Print a Number in Decimal
; The CPU stores numbers in binary. To print one we need its decimal digits:
;   12345 / 10 = 1234 remainder 5
;    1234 / 10 =  123 remainder 4   ... and so on.
; The digits come out right-to-left, so we PUSH them and POP them back
; (the stack reverses the order).

.MODEL SMALL
.STACK 100h

.DATA
number  DW 12345

.CODE
main PROC
    mov  ax, @data
    mov  ds, ax

    mov  ax, number     ; value to print
    mov  bx, 10         ; divisor
    xor  cx, cx         ; CX = how many digits we pushed

split:
    xor  dx, dx         ; DX:AX / BX
    div  bx             ; AX = quotient, DX = remainder (0..9)
    push dx             ; save the digit
    inc  cx
    test ax, ax         ; anything left?
    jnz  split

print_digit:
    pop  dx             ; most significant digit first
    add  dl, '0'        ; 0..9 -> '0'..'9'
    mov  ah, 02h
    int  21h
    loop print_digit

    mov  dl, 13
    mov  ah, 02h
    int  21h
    mov  dl, 10
    mov  ah, 02h
    int  21h

    mov  ax, 4C00h
    int  21h
main ENDP

END main
`},{id:"read-key-echo",title:"Read a Key and Echo It",level:2,description:"Wait for key presses with DOS function 08h and print each one in UPPERCASE until Enter is pressed.",tags:["INT 21h / AH=08h","Waiting for input","Uppercase by SUB 32","Loop until Enter"],watch:["ax","dx"],expect:"Echoes what you type in uppercase; Enter stops",interactive:!0,code:`; Read a Key and Echo It
; DOS function 08h waits for a key and returns it in AL (without printing it).
; We print it ourselves with function 02h - converted to uppercase.
; Run the program, click the OUTPUT window and type. Press Enter to finish.

.MODEL SMALL
.STACK 100h

.DATA
prompt  DB 'Type something (Enter = stop): $'
crlf    DB 13, 10, '$'
bye     DB 'Bye!', 13, 10, '$'

.CODE
main PROC
    mov  ax, @data
    mov  ds, ax

    mov  dx, OFFSET prompt
    mov  ah, 09h
    int  21h

read_key:
    mov  ah, 08h        ; wait for a key (no echo)
    int  21h            ; AL = character
    cmp  al, 13         ; Enter?
    je   finished

    mov  dl, al
    cmp  dl, 'a'        ; lowercase letter?
    jb   echo
    cmp  dl, 'z'
    ja   echo
    sub  dl, 32         ; 'a' (61h) - 32 = 'A' (41h)
echo:
    mov  ah, 02h        ; print DL
    int  21h
    jmp  read_key

finished:
    mov  dx, OFFSET crlf
    mov  ah, 09h
    int  21h
    mov  dx, OFFSET bye
    mov  ah, 09h
    int  21h

    mov  ax, 4C00h
    int  21h
main ENDP

END main
`},{id:"uppercase-string",title:"Uppercase a String",level:2,description:"Walk a string in memory with SI and change every 'a'..'z' to 'A'..'Z' in place, then print it.",tags:["SI as pointer","Range check with JB / JA","Modify memory in place","ASCII case bit"],watch:["ax","si"],expect:'Prints "HELLO, ASSEMBLY!"',checkStdout:`HELLO, ASSEMBLY!\r
`,code:`; Uppercase a String
; Lowercase and uppercase letters differ by exactly 32 (20h):
;   'a' = 61h, 'A' = 41h.  Subtracting 32 converts a lowercase letter.
; Characters outside 'a'..'z' are left alone.

.MODEL SMALL
.STACK 100h

.DATA
text  DB 'hello, assembly!', 13, 10, '$'

.CODE
main PROC
    mov  ax, @data
    mov  ds, ax

    mov  si, OFFSET text    ; SI -> first character
next_char:
    mov  al, [si]           ; read a character
    cmp  al, '$'            ; end of string?
    je   done
    cmp  al, 'a'
    jb   skip               ; below 'a' -> not a lowercase letter
    cmp  al, 'z'
    ja   skip               ; above 'z' -> not a lowercase letter
    sub  al, 32             ; convert to uppercase
    mov  [si], al           ; write it back
skip:
    inc  si
    jmp  next_char

done:
    mov  dx, OFFSET text
    mov  ah, 09h
    int  21h

    mov  ax, 4C00h
    int  21h
main ENDP

END main
`},{id:"reverse-string",title:"Reverse a String",level:2,description:'Push every character on the stack, then pop them off: last in, first out turns "stressed" into "desserts".',tags:["Stack is LIFO","PUSH / POP words","$ - text = length","EQU constant"],watch:["ax","cx","dx","sp"],expect:'Prints "desserts"',checkStdout:`desserts\r
`,code:`; Reverse a String
; The stack is "last in, first out": what you PUSH last comes back first.
; Push the characters of a word, pop them, and you get it backwards.
; The stack only stores 16-bit words, so we push AX (character in AL).

.MODEL SMALL
.STACK 100h

.DATA
text      DB 'stressed'
TEXT_LEN  EQU $ - text      ; $ = current address -> length = 8

.CODE
main PROC
    mov  ax, @data
    mov  ds, ax

    mov  si, OFFSET text
    mov  cx, TEXT_LEN
push_chars:
    mov  al, [si]
    push ax                 ; watch SP go down by 2 each time
    inc  si
    loop push_chars

    mov  cx, TEXT_LEN
pop_chars:
    pop  dx                 ; DL = character (last one first)
    mov  ah, 02h
    int  21h
    loop pop_chars

    mov  dl, 13
    mov  ah, 02h
    int  21h
    mov  dl, 10
    mov  ah, 02h
    int  21h

    mov  ax, 4C00h
    int  21h
main ENDP

END main
`},{id:"bit-tricks",title:"Bit Tricks",level:2,description:"Multiply and divide with shifts, mask with AND, set bits with OR, flip them with XOR, and count 1-bits with SHR + ADC.",tags:["SHL = ×2, SHR = ÷2","AND masks","OR sets, XOR flips","TEST + ADC popcount"],watch:["ax","bx","cx","dx"],expect:"AX = 52, BX = 7Bh, CX = 6 (one-bits in 7Bh)",check:{ax:52,bx:123,cx:6,dx:0},code:`; Bit Tricks
; Open the ALU / BITS tab while stepping to see every bit change.
;   SHL x, n  = x * 2^n        SHR x, n = x / 2^n (unsigned)
;   AND       keeps the bits that are 1 in the mask
;   OR        forces bits to 1,   XOR flips bits
; On the 8086 a shift count other than 1 must be in CL.

.MODEL SMALL
.STACK 100h

.CODE
main PROC
    mov  ax, 13         ; 0000 0000 0000 1101b
    mov  cl, 3
    shl  ax, cl         ; x8 -> AX = 104
    shr  ax, 1          ; /2 -> AX = 52 = 0011 0100b

    mov  bx, ax         ; BX = 0011 0100b
    and  bx, 0Fh        ; keep the low nibble  -> 0000 0100b = 4
    or   bx, 80h        ; set bit 7            -> 1000 0100b = 84h
    xor  bx, 0FFh       ; flip the low 8 bits  -> 0111 1011b = 7Bh

    ; count the 1-bits in BX (population count)
    mov  dx, bx
    xor  cx, cx         ; CX = counter
count_bits:
    test dx, dx         ; any 1-bits left?  (TEST = AND without saving)
    jz   bits_done
    shr  dx, 1          ; lowest bit falls into CF
    adc  cx, 0          ; CX = CX + 0 + CF
    jmp  count_bits
bits_done:
    hlt                 ; CX = 6
main ENDP

END main
`},{id:"print-hex",title:"Print a Number in Hex",level:2,description:"A reusable procedure that prints AX as four hex digits: ROL brings each nibble to the bottom, then 0–15 becomes 0–9/A–F.",tags:["ROL by CL = 4","AND 0Fh nibble","+7 for 'A'..'F'","PROC preserving registers"],watch:["ax","cx","dx"],expect:"Prints BEEFh, 07E8h, 00FFh",checkStdout:`BEEFh\r
07E8h\r
00FFh\r
`,code:`; Print a Number in Hex
; Every hex digit is exactly 4 bits (a nibble). Rotating AX left by 4 moves
; the top nibble to the bottom, where AND 0Fh isolates it.
; 0..9 -> '0'..'9' (add 30h);  10..15 -> 'A'..'F' (add 7 more, because
; there are 7 characters between '9' and 'A' in the ASCII table).

.MODEL SMALL
.STACK 100h

.DATA
values  DW 0BEEFh, 2024, 255
suffix  DB 'h', 13, 10, '$'

.CODE
main PROC
    mov  ax, @data
    mov  ds, ax

    mov  si, OFFSET values
    mov  cx, 3              ; three numbers
next_value:
    mov  ax, [si]
    call print_hex          ; preserves all registers
    mov  dx, OFFSET suffix
    mov  ah, 09h
    int  21h
    add  si, 2
    loop next_value

    mov  ax, 4C00h
    int  21h
main ENDP

; print_hex: prints AX as 4 hex digits. Changes no registers.
print_hex PROC
    push ax
    push cx
    push dx
    mov  ch, 4              ; 4 digits
    mov  cl, 4              ; rotate by 4 bits
ph_next:
    rol  ax, cl             ; top nibble -> bottom
    mov  dl, al
    and  dl, 0Fh            ; 0..15
    add  dl, '0'
    cmp  dl, '9'
    jbe  ph_print
    add  dl, 7              ; ':' -> 'A'
ph_print:
    push ax                 ; INT 21h/02h changes AL
    mov  ah, 02h
    int  21h
    pop  ax
    dec  ch
    jnz  ph_next
    pop  dx
    pop  cx
    pop  ax
    ret
print_hex ENDP

END main
`},{id:"text-colours",title:"Text Colours (INT 10h)",level:2,description:"Write characters with a colour attribute using BIOS INT 10h function 09h, positioning the cursor with function 02h.",tags:["INT 10h / AH=09h","Attribute = bg×16 + fg","INT 10h / AH=02h cursor","0-terminated strings"],watch:["bx","dx","si"],expect:"A rainbow title and two coloured labels in text mode",check:{bx:78,dx:2560},code:`; Text Colours with INT 10h
; BIOS function 09h writes the character in AL with the colour attribute in BL:
;   attribute = background * 16 + foreground     e.g. 1Fh = white (F) on blue (1)
; It does NOT move the cursor, so we place it ourselves with function 02h.
; Colours: 0 black 1 blue 2 green 3 cyan 4 red 5 magenta 6 brown 7 grey
;          8-15 = the bright versions (9 light blue ... 14 yellow, 15 white)

.MODEL SMALL
.STACK 100h

.DATA
rainbowMsg DB 'RAINBOW TEXT WITH INT 10h', 0
label2     DB ' White on blue ', 0
label3     DB ' Yellow on red ', 0

.CODE
main PROC
    mov  ax, @data
    mov  ds, ax

    mov  ax, 0003h          ; 80x25 colour text mode (clears the screen)
    int  10h

    ; ---- a different colour for every character ----
    mov  si, OFFSET rainbowMsg
    mov  dh, 3              ; row
    mov  dl, 27             ; column
    mov  bl, 9              ; first colour: light blue
rainbow:
    mov  al, [si]
    cmp  al, 0
    je   rainbow_done
    call put_char
    inc  si
    inc  dl                 ; next column
    inc  bl                 ; next colour
    cmp  bl, 16
    jb   rainbow
    mov  bl, 9              ; wrap around to the bright colours
    jmp  rainbow
rainbow_done:

    ; ---- whole strings in one attribute ----
    mov  si, OFFSET label2
    mov  dh, 5
    mov  dl, 32
    mov  bl, 1Fh            ; white on blue
    call put_string

    mov  si, OFFSET label3
    mov  dh, 7
    mov  dl, 32
    mov  bl, 4Eh            ; yellow on red
    call put_string

    mov  ah, 02h            ; park the cursor at row 10, column 0
    mov  bh, 0
    mov  dx, 0A00h
    int  10h
    hlt
main ENDP

; put_char: AL = character, BL = attribute, DH = row, DL = column
put_char PROC
    push ax
    push bx
    push cx
    push ax                 ; keep the character
    mov  ah, 02h            ; set cursor position
    mov  bh, 0              ; page 0
    int  10h
    pop  ax
    mov  ah, 09h            ; write character + attribute
    mov  cx, 1              ; once
    int  10h
    pop  cx
    pop  bx
    pop  ax
    ret
put_char ENDP

; put_string: DS:SI -> 0-terminated text, BL = attribute, DH/DL = row/column
put_string PROC
    push ax
    push dx
    push si
ps_next:
    mov  al, [si]
    cmp  al, 0
    je   ps_done
    call put_char
    inc  si
    inc  dl
    jmp  ps_next
ps_done:
    pop  si
    pop  dx
    pop  ax
    ret
put_string ENDP

END main
`},{id:"count-vowels-tasm",title:"Count Vowels (TASM Ideal)",level:2,description:"TASM IDEAL-mode syntax: scan a sentence and count its vowels, using REPNE SCASB to search a table of vowels.",tags:["TASM IDEAL mode","DATASEG / CODESEG","REPNE SCASB lookup","AAM-style digit split"],watch:["ax","bx","cx","si","di"],expect:'Prints "Vowels: 11"',checkStdout:`Vowels: 11\r
`,code:`; Count Vowels - Turbo Assembler IDEAL mode
; IDEAL mode is TASM's stricter syntax: memory operands ALWAYS use [brackets]
; and segments are opened with DATASEG / CODESEG.
; For every character we search the 10-byte vowel table with REPNE SCASB:
; it compares AL with ES:[DI] and stops on a match (ZF = 1) or when CX = 0.

IDEAL
MODEL small
STACK 100h

DATASEG
sentence DB "Assembly language is awesome", 0
vowels   DB "aeiouAEIOU"
NVOWELS  EQU 10
msg      DB "Vowels: $"
crlf     DB 13, 10, "$"

CODESEG
start:
    mov  ax, @data
    mov  ds, ax
    mov  es, ax             ; SCASB uses ES:DI

    mov  si, OFFSET sentence
    xor  bx, bx             ; BX = vowel counter
    cld                     ; string instructions move forward
next_char:
    mov  al, [si]
    cmp  al, 0
    je   counted
    mov  di, OFFSET vowels
    mov  cx, NVOWELS
    repne scasb             ; search AL in the vowel table
    jne  not_vowel          ; ZF = 0 -> not found
    inc  bx
not_vowel:
    inc  si
    jmp  next_char

counted:
    mov  dx, OFFSET msg
    mov  ah, 09h
    int  21h

    mov  ax, bx             ; count (0..99)
    mov  bl, 10
    div  bl                 ; AL = tens, AH = ones
    add  ax, 3030h          ; both digits -> ASCII
    mov  bx, ax
    mov  dl, bl             ; tens digit
    mov  ah, 02h
    int  21h
    mov  dl, bh             ; ones digit
    mov  ah, 02h
    int  21h

    mov  dx, OFFSET crlf
    mov  ah, 09h
    int  21h

    mov  ax, 4C00h
    int  21h
END start
`},{id:"average-tasm",title:"Average of Marks (TASM Ideal)",level:2,description:"Add five byte-sized marks with ADD + ADC into a 16-bit sum, then divide by 5. Written in TASM IDEAL mode.",tags:["TASM IDEAL mode","PROC main / ENDP main","ADC carries into AH","DIV r8: AL = quotient"],watch:["ax","bx","cx"],expect:"AL = 78 (average), AH = 4 (remainder of 394 ÷ 5)",check:{ax:1102,bx:5,cx:0},code:`; Average of Marks - Turbo Assembler IDEAL mode
; The marks are bytes, but their sum (394) does not fit in a byte.
; ADD AL, ... sets CF when the byte overflows; ADC AH, 0 adds that carry
; into AH, so AX holds the full 16-bit sum.
; DIV BL (8-bit form) divides AX by BL: AL = quotient, AH = remainder.

IDEAL
MODEL small
STACK 100h

DATASEG
marks  DB 78, 92, 65, 88, 71
COUNT  EQU 5

CODESEG
PROC main
    mov  ax, @data
    mov  ds, ax

    xor  ax, ax             ; AX = sum
    xor  bx, bx             ; BX = index
    mov  cx, COUNT
sum_loop:
    add  al, [marks + bx]   ; IDEAL mode: memory operands in brackets
    adc  ah, 0              ; carry into the high byte
    inc  bx
    loop sum_loop           ; AX = 394

    mov  bl, COUNT
    div  bl                 ; AL = 78, AH = 4
    hlt
ENDP main

END main
`},{id:"array-sum",title:"Array Sum",level:3,description:"Walk an array in .data using BX as a pointer, summing each word.",tags:["section .data","DW array","BX as pointer","[BX] indirect addressing","Pointer arithmetic +2"],watch:["ax","bx","cx"],expect:"AX = 150 (10+20+30+40+50)",check:{ax:150,cx:0},code:`; Array Sum - NASM syntax (.COM program)
; BX holds the ADDRESS of the current element; [bx] reads the word stored
; there. Words are 2 bytes, so the pointer advances by 2 each time.

bits 16
org 100h

section .text
start:
    mov  bx, array      ; BX -> first element (NASM: label = address)
    mov  cx, 5          ; number of elements
    xor  ax, ax         ; AX = running total

sum_loop:
    add  ax, [bx]       ; AX += word at DS:BX
    add  bx, 2          ; next word (+2 bytes)
    loop sum_loop       ; CX--, repeat while CX != 0

    hlt                 ; AX = 150

section .data
array  dw 10, 20, 30, 40, 50
`},{id:"array-max",title:"Array Maximum",level:3,description:"Scan an array to find the largest value. Classic linear scan.",tags:["Tracking a running maximum","JGE to skip update","Array traversal with pointer"],watch:["ax","bx","cx"],expect:"AX = 93 (the largest element)",check:{ax:93,cx:0},code:`; Array Maximum
; Keep the biggest value seen so far in AX. For every other element:
; if AX >= element, skip; otherwise the element becomes the new maximum.

.MODEL SMALL
.STACK 100h

.DATA
nums   DW 17, 42, 8, 93, 61, 25, 70
COUNT  EQU 7

.CODE
main PROC
    mov  ax, @data
    mov  ds, ax

    mov  bx, OFFSET nums    ; BX -> first element
    mov  ax, [bx]           ; max = first element
    mov  cx, COUNT - 1      ; elements still to check

scan:
    add  bx, 2              ; next word
    cmp  ax, [bx]           ; max >= element ?
    jge  skip               ; yes -> keep the current max (signed compare)
    mov  ax, [bx]           ; no  -> new maximum
skip:
    loop scan

    hlt                     ; AX = 93
main ENDP

END main
`},{id:"string-length",title:"String Length",level:3,description:"Walk a '$'-terminated string byte-by-byte and count characters.",tags:["DB byte arrays","Byte-size [BX] access","Null-terminated iteration","INC pointer"],watch:["bx","cx"],expect:'CX = 5 (length of "Hello")',check:{cx:5},code:`; String Length
; A string is just bytes in memory. We look at one byte at a time until we
; reach the terminator ('$'), counting as we go.
; BYTE PTR tells the assembler to compare a single byte at [BX].

.MODEL SMALL
.STACK 100h

.DATA
msg  DB 'Hello$'

.CODE
main PROC
    mov  ax, @data
    mov  ds, ax

    mov  bx, OFFSET msg     ; BX -> first character
    xor  cx, cx             ; CX = length

count_loop:
    cmp  BYTE PTR [bx], '$' ; terminator?
    je   done
    inc  cx                 ; one more character
    inc  bx                 ; next byte
    jmp  count_loop

done:
    hlt                     ; CX = 5
main ENDP

END main
`},{id:"gcd",title:"GCD (Euclidean Algorithm)",level:3,description:"Classic GCD via repeated division. Remainder becomes the new divisor each iteration.",tags:["DIV instruction","DX as remainder","Euclidean algorithm","While-loop pattern"],watch:["ax","bx","dx"],expect:"AX = 6 (GCD of 48 and 18)",check:{ax:6,bx:0,dx:0},code:`; GCD - Euclidean algorithm
;   gcd(a, b) = gcd(b, a mod b),  and gcd(a, 0) = a
;   48 mod 18 = 12  ->  18 mod 12 = 6  ->  12 mod 6 = 0  ->  answer 6

.MODEL SMALL
.STACK 100h

.CODE
main PROC
    mov  ax, 48         ; a
    mov  bx, 18         ; b

gcd_loop:
    cmp  bx, 0          ; while (b != 0)
    je   done
    xor  dx, dx         ; dividend = DX:AX
    div  bx             ; AX = a / b, DX = a mod b
    mov  ax, bx         ; a = b
    mov  bx, dx         ; b = remainder
    jmp  gcd_loop

done:
    hlt                 ; AX = 6
main ENDP

END main
`},{id:"stack-swap",title:"Stack-based Swap",level:3,description:"Use the stack to swap two register values without a third register.",tags:["PUSH/POP as swap","SP tracking","Stack as temporary storage"],watch:["ax","bx","sp"],expect:"AX = 200, BX = 100 (swapped)",check:{ax:200,bx:100},code:`; Stack-based Swap
; PUSH stores a word at SS:SP after SP -= 2; POP reads it back and SP += 2.
; Because the stack is last-in-first-out, popping in the SAME order we
; pushed swaps the two values. Watch SP and the STACK panel.

.MODEL SMALL
.STACK 100h

.CODE
main PROC
    mov  ax, 100
    mov  bx, 200

    push ax             ; stack: 100
    push bx             ; stack: 100, 200 (top)
    pop  ax             ; AX = 200
    pop  bx             ; BX = 100

    hlt
main ENDP

END main
`},{id:"write-read-memory",title:"Write & Read Memory",level:3,description:"Store a computed value in memory, then read it back. Good for watching the Memory Heatmap.",tags:["MOV to/from memory","Direct address operand","Memory as storage"],watch:["ax","bx"],expect:"BX = 42 (value written then read back)",check:{ax:0,bx:42},code:`; Write & Read Memory
; Registers are fast but few. Variables in the data segment hold values
; for as long as you need them. "mov result, ax" writes AX into the word
; called result (a direct memory address); "mov bx, result" reads it back.

.MODEL SMALL
.STACK 100h

.DATA
result  DW ?            ; one word of storage

.CODE
main PROC
    mov  ax, @data
    mov  ds, ax

    mov  ax, 6
    mov  cx, 7
    mul  cx             ; AX = 42
    mov  result, ax     ; WRITE: memory <- AX
    xor  ax, ax         ; wipe AX - the value now only lives in memory
    mov  bx, result     ; READ:  BX <- memory

    hlt                 ; BX = 42
main ENDP

END main
`},{id:"sprite-data",title:"Sprite from Data Section",level:3,description:"Stores an 8×8 sprite as bytes in section .data, then draws it at any (X, Y) using LODSB to walk the table. Colour 0 = transparent.",tags:["section .data for sprite tables","LODSB walks DS:SI automatically","Transparency by skipping colour 0","CALL with register args"],watch:["ax","bx","cx","dx","si","di"],expect:"",check:{bx:0,cx:270,dx:0,di:50830},code:`; Sprite from Data Section - NASM syntax (.COM)
; A sprite is a small picture stored as colour bytes, row after row.
; draw_sprite walks the 64 bytes with LODSB (AL = [DS:SI], then SI + 1)
; and writes each non-zero byte to video memory. Colour 0 is "transparent".
;   in:  CX = X, DX = Y (top-left corner), ES = A000h

bits 16
org 100h

section .text
start:
    mov  ax, 0013h          ; mode 13h: 320x200, 256 colours
    int  10h
    mov  ax, 0A000h
    mov  es, ax             ; ES -> video memory

    mov  cx, 40             ; X
    mov  dx, 40             ; Y
    call draw_sprite
    mov  cx, 156
    mov  dx, 96
    call draw_sprite
    mov  cx, 270
    mov  dx, 150
    call draw_sprite

    hlt                     ; leave the picture on the screen

draw_sprite:
    mov  ax, 320
    mul  dx                 ; AX = Y * 320  (DX becomes 0)
    add  ax, cx             ; + X
    mov  di, ax             ; DI = offset of the top-left pixel
    mov  si, sprite         ; DS:SI -> sprite data
    mov  bh, 8              ; 8 rows
ds_row:
    mov  bl, 8              ; 8 pixels per row
ds_pixel:
    lodsb                   ; AL = next colour byte, SI + 1
    cmp  al, 0
    je   ds_skip            ; transparent -> keep the background
    mov  [es:di], al        ; plot the pixel
ds_skip:
    inc  di
    dec  bl
    jnz  ds_pixel
    add  di, 320 - 8        ; down one row, back to the left edge
    dec  bh
    jnz  ds_row
    ret

section .data
; 8x8 smiley: 0 = transparent, 14 = yellow, 1 = blue eyes, 4 = red mouth
sprite:
    db  0, 0,14,14,14,14, 0, 0
    db  0,14,14,14,14,14,14, 0
    db 14,14, 1,14,14, 1,14,14
    db 14,14,14,14,14,14,14,14
    db 14, 4,14,14,14,14, 4,14
    db 14,14, 4, 4, 4, 4,14,14
    db  0,14,14,14,14,14,14, 0
    db  0, 0,14,14,14,14, 0, 0
`},{id:"enter-mode13h",title:"Enter Graphics Mode 13h",level:3,description:"Switch the display into 320×200 256-colour VGA mode (Mode 13h) using INT 10h, then return to text mode before halting.",tags:["INT 10h AH=00h sets video mode","AL=13h = 320×200×256","AL=03h restores 80×25 text"],watch:["ax"],expect:"",interactive:!0,code:`; Enter Graphics Mode 13h
; INT 10h with AH = 00h sets the video mode given in AL:
;   AL = 13h -> 320x200 pixels, 256 colours. Video memory starts at A000:0000,
;               one byte per pixel, row after row (320 bytes per row).
;   AL = 03h -> the normal 80x25 colour text screen.
; We paint 200 stripes (colour = row number), wait for a key, and go back.
; Click the OUTPUT window and press any key when you have seen the stripes.

.MODEL SMALL
.STACK 100h

.DATA
msg  DB 'Back in text mode (mode 03h).', 13, 10, '$'

.CODE
main PROC
    mov  ax, @data
    mov  ds, ax

    mov  ah, 00h            ; set video mode ...
    mov  al, 13h            ; ... 13h
    int  10h

    mov  ax, 0A000h
    mov  es, ax             ; ES -> video memory
    xor  di, di             ; offset 0 = top-left pixel
    xor  dx, dx             ; DX = row
fill_row:
    mov  al, dl             ; colour = row number
    mov  cx, 320            ; one row = 320 bytes
    rep  stosb              ; ES:[DI] = AL, DI + 1, CX times
    inc  dx
    cmp  dx, 200
    jb   fill_row

    mov  ah, 00h            ; wait for a key press
    int  16h

    mov  ah, 00h            ; set video mode ...
    mov  al, 03h            ; ... back to 80x25 text
    int  10h

    mov  dx, OFFSET msg
    mov  ah, 09h
    int  21h
    hlt
main ENDP

END main
`},{id:"draw-pixel",title:"Draw Pixel Subroutine",level:3,description:"Reusable CALL-able routine that plots a single pixel in Mode 13h. Pass X in CX, Y in DX, colour in BL.",tags:["Pixel offset formula Y*320+X","ES segment for VGA","Reusable drawing subroutine"],watch:["ax","bx","cx","dx"],expect:"",check:{ax:40960,cx:160,dx:100,di:32160},code:`; Draw Pixel Subroutine
; In mode 13h the pixel (X, Y) is the byte at A000:(Y * 320 + X).
; draw_pixel:  in:  CX = X (0..319), DX = Y (0..199), BL = colour, ES = A000h
;              out: DI = offset of the pixel. AX and DX are preserved.

.MODEL SMALL
.STACK 100h

.CODE
main PROC
    mov  ax, 0013h          ; 320x200, 256 colours
    int  10h
    mov  ax, 0A000h
    mov  es, ax             ; ES -> video memory (draw_pixel needs it)

    ; diagonal line (60,40) -> (159,139) in yellow
    mov  cx, 60
    mov  dx, 40
    mov  bl, 14
diagonal:
    call draw_pixel
    inc  cx
    inc  dx
    cmp  cx, 160
    jb   diagonal

    ; rainbow line at Y = 150: colour = X
    mov  cx, 60
    mov  dx, 150
rainbow:
    mov  bl, cl
    call draw_pixel
    inc  cx
    cmp  cx, 260
    jb   rainbow

    ; one white pixel in the middle of the screen
    mov  cx, 160
    mov  dx, 100
    mov  bl, 15
    call draw_pixel         ; DI = 100 * 320 + 160 = 32160
    hlt
main ENDP

draw_pixel PROC
    push ax
    push dx
    mov  ax, 320
    mul  dx                 ; DX:AX = Y * 320 (DX becomes 0)
    add  ax, cx             ; + X
    mov  di, ax             ; DI = Y * 320 + X
    mov  es:[di], bl        ; write the colour into video memory
    pop  dx
    pop  ax
    ret
draw_pixel ENDP

END main
`},{id:"draw-car",title:"Draw a Car (Sprite)",level:3,description:"Draw a 16×8 sprite scaled ×4 on a sky-and-road background. Every sprite byte becomes a 4×4 block drawn by a fill-rectangle routine.",tags:["Sprite table in .DATA","Scaling ×4","REP STOSB rectangle fill","Nested row/column loops"],watch:["cx","si","di"],expect:"A red car with black wheels on a grey road under a blue sky",check:{bx:4,cx:0,dx:4,di:47456},code:`; Draw a Car (Sprite)
; The car is a 16x8 table of colour numbers. Every entry is drawn as a
; SCALE x SCALE square, so the car appears 64x32 pixels big.
; 0 = transparent; colour 16 is black in the default VGA palette.

.MODEL SMALL
.STACK 100h

.DATA
CAR_W  EQU 16
CAR_H  EQU 8
SCALE  EQU 4
CAR_X  EQU 96
CAR_Y  EQU 116
car  DB  0, 0, 0, 0, 4, 4, 4, 4, 4, 4, 4, 0, 0, 0, 0, 0
     DB  0, 0, 0, 4,11,11, 4,11,11,11, 4, 4, 0, 0, 0, 0
     DB  0, 0, 4, 4,11,11, 4,11,11,11,11, 4, 4, 0, 0, 0
     DB  4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4,14
     DB  4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4
     DB  4, 4,16,16,16, 4, 4, 4, 4, 4, 4,16,16,16, 4, 4
     DB  0,16,16, 7,16,16, 0, 0, 0, 0,16,16, 7,16,16, 0
     DB  0, 0,16,16,16, 0, 0, 0, 0, 0, 0,16,16,16, 0, 0

.CODE
main PROC
    mov  ax, @data
    mov  ds, ax
    mov  ax, 0013h
    int  10h
    mov  ax, 0A000h
    mov  es, ax

    ; ---- background ----
    mov  al, 9              ; sky: light blue, rows 0..139
    xor  di, di
    mov  bx, 320
    mov  dx, 140
    call fill_rect
    mov  al, 8              ; road: dark grey, rows 140..199
    mov  di, 140 * 320
    mov  dx, 60
    call fill_rect
    mov  al, 14             ; sun
    mov  di, 16 * 320 + 262
    mov  bx, 28
    mov  dx, 28
    call fill_rect
    mov  al, 15             ; dashed centre line
    mov  di, 178 * 320 + 8
    mov  bx, 24
    mov  dx, 3
    mov  cx, 7
dash:
    call fill_rect
    add  di, 48
    loop dash

    ; ---- the car ----
    mov  bx, SCALE          ; every sprite byte = SCALE x SCALE block
    mov  dx, SCALE
    mov  si, OFFSET car
    mov  di, CAR_Y * 320 + CAR_X
    mov  ch, CAR_H          ; rows left
car_row:
    push di                 ; start of this block row
    mov  cl, CAR_W          ; columns left
car_col:
    lodsb                   ; AL = colour, SI + 1
    cmp  al, 0
    je   car_skip           ; transparent
    call fill_rect
car_skip:
    add  di, SCALE          ; next block to the right
    dec  cl
    jnz  car_col
    pop  di
    add  di, 320 * SCALE    ; next block row
    dec  ch
    jnz  car_row

    hlt
main ENDP

; fill_rect: AL = colour, ES:DI = top-left pixel, BX = width, DX = height
; Preserves CX, DX, DI.
fill_rect PROC
    push cx
    push dx
    push di
fr_row:
    push di
    mov  cx, bx
    rep  stosb              ; one row of BX pixels
    pop  di
    add  di, 320            ; next row
    dec  dx
    jnz  fr_row
    pop  di
    pop  dx
    pop  cx
    ret
fill_rect ENDP

END main
`},{id:"draw-soldier",title:"Draw a Soldier (Stick Figure)",level:3,description:"Combine horizontal, vertical and diagonal line routines to draw a stick-figure soldier with a helmet and a rifle.",tags:["hline / vline / diagonal","Shared pixel-offset helper","Signed step in SI (±1)","Parameters in registers"],watch:["cx","dx","bx","si","di"],expect:"A white stick figure with a green helmet and a brown rifle",check:{bx:40,cx:187,dx:58,si:1},code:`; Draw a Soldier (Stick Figure)
; Three small line routines share one helper that computes DI = Y*320 + X.
;   hline: CX = x, DX = y, BX = length, AL = colour   (left to right)
;   vline: same parameters                               (top to bottom)
;   diag:  same + SI = +1 (down-right) or -1 (down-left)

.MODEL SMALL
.STACK 100h

.CODE
main PROC
    mov  ax, 0013h
    int  10h
    mov  ax, 0A000h
    mov  es, ax

    mov  al, 2              ; green ground
    mov  cx, 100
    mov  dx, 146
    mov  bx, 121
    call hline

    mov  al, 15             ; white body
    mov  cx, 160
    mov  dx, 66
    mov  bx, 50
    call vline              ; (160,66) -> (160,115)
    mov  cx, 136            ; arms
    mov  dx, 80
    mov  bx, 49
    call hline              ; (136,80) -> (184,80)

    mov  cx, 160            ; legs
    mov  dx, 116
    mov  bx, 30
    mov  si, -1
    call diag               ; down-left
    mov  si, 1
    call diag               ; down-right

    mov  cx, 152            ; head: 16x16 square outline
    mov  dx, 50
    mov  bx, 16
    call hline              ; top
    mov  dx, 65
    call hline              ; bottom
    mov  dx, 50
    call vline              ; left
    mov  cx, 167
    call vline              ; right

    mov  bx, 1              ; eyes
    mov  cx, 156
    mov  dx, 55
    call hline
    mov  cx, 163
    call hline
    mov  bx, 6              ; mouth
    mov  cx, 157
    mov  dx, 61
    call hline

    mov  al, 2              ; green helmet: rows 45..48 ...
    mov  cx, 152
    mov  dx, 45
    mov  bx, 16
helmet:
    call hline
    inc  dx
    cmp  dx, 49
    jb   helmet
    mov  cx, 148            ; ... and a wider brim on row 49
    mov  bx, 24
    call hline

    mov  al, 6              ; brown rifle, 2 pixels wide
    mov  cx, 186
    mov  dx, 58
    mov  bx, 40
    call vline
    mov  cx, 187
    call vline
    hlt
main ENDP

; pix_offset: DI = DX * 320 + CX   (keeps AX and DX)
pix_offset PROC
    push ax
    push dx
    mov  ax, 320
    mul  dx
    add  ax, cx
    mov  di, ax
    pop  dx
    pop  ax
    ret
pix_offset ENDP

hline PROC
    push cx
    push di
    call pix_offset
    mov  cx, bx
    rep  stosb              ; BX pixels to the right
    pop  di
    pop  cx
    ret
hline ENDP

vline PROC
    push bx
    push di
    call pix_offset
vl_next:
    mov  es:[di], al
    add  di, 320            ; one row down
    dec  bx
    jnz  vl_next
    pop  di
    pop  bx
    ret
vline ENDP

diag PROC
    push bx
    push di
    call pix_offset
dg_next:
    mov  es:[di], al
    add  di, 320            ; one row down ...
    add  di, si             ; ... and one column left or right
    dec  bx
    jnz  dg_next
    pop  di
    pop  bx
    ret
diag ENDP

END main
`},{id:"palette-demo",title:"Colour Palette Demo",level:3,description:"Paint all 256 colours of the default VGA palette as a 16×16 grid. Row = high hex digit, column = low hex digit of the colour number.",tags:["256-colour palette","16×16 grid of cells","Nested loops with DH/DL","Colour = row×16 + column"],watch:["ax","dx","di"],expect:"A 16×16 grid showing colours 00h–FFh",check:{ax:40960,dx:0,di:62721},code:`; Colour Palette Demo
; Mode 13h shows 256 colours at once. Colours 0-15 are the classic CGA/EGA
; colours, 16-31 a grey ramp, 32-103 rainbow hues in three brightnesses,
; and the rest darker shades. Each cell here is 18x10 pixels.

.MODEL SMALL
.STACK 100h

.CODE
main PROC
    mov  ax, 0013h
    int  10h
    mov  ax, 0A000h
    mov  es, ax

    mov  al, 0              ; AL = colour number 0..255
    mov  di, 4 * 320 + 1    ; top-left of the first cell
    mov  dh, 16             ; rows of cells
grid_row:
    push di
    mov  dl, 16             ; cells in this row
grid_cell:
    call cell
    add  di, 20             ; next cell (18 px + 2 px gap)
    inc  al                 ; next colour
    dec  dl
    jnz  grid_cell
    pop  di
    add  di, 12 * 320       ; next row of cells (10 px + 2 px gap)
    dec  dh
    jnz  grid_row
    hlt
main ENDP

; cell: fill an 18x10 rectangle with colour AL at ES:DI (registers preserved)
cell PROC
    push cx
    push dx
    push di
    mov  dx, 10
cell_row:
    mov  cx, 18
    rep  stosb
    add  di, 320 - 18
    dec  dx
    jnz  cell_row
    pop  di
    pop  dx
    pop  cx
    ret
cell ENDP

END main
`},{id:"palette-gradient",title:"Custom Palette (DAC Ports)",level:3,description:"Reprogram 64 colours through the VGA DAC ports 3C8h/3C9h to build a smooth blue-to-red gradient, then draw it as vertical bars.",tags:["OUT to port 3C8h / 3C9h","R, G, B values 0..63","Auto-increment index","Mode set resets palette"],watch:["ax","bx","dx","di"],expect:"64 bars fading smoothly from blue to red",check:{bx:0,cx:0,dx:0,di:64e3},code:`; Custom Palette with the VGA DAC
; A colour number is only an index into a 256-entry table of (R, G, B)
; values, each 0..63. To change entries:
;   out 3C8h, first_index      then for every colour:
;   out 3C9h, red / green / blue   (the index moves on automatically)
; Setting the video mode resets the palette, so do it AFTER INT 10h.

.MODEL SMALL
.STACK 100h

.CODE
main PROC
    mov  ax, 0013h
    int  10h

    mov  dx, 3C8h
    mov  al, 0
    out  dx, al             ; start writing at colour 0
    inc  dx                 ; DX = 3C9h (data port)
    xor  bx, bx             ; BL = i = 0..63
set_colour:
    mov  al, bl
    out  dx, al             ; red   = i
    xor  al, al
    out  dx, al             ; green = 0
    mov  al, 63
    sub  al, bl
    out  dx, al             ; blue  = 63 - i
    inc  bl
    cmp  bl, 64
    jb   set_colour

    ; draw 64 vertical bars of 5 pixels: colour = x / 5
    mov  ax, 0A000h
    mov  es, ax
    xor  di, di
    mov  dx, 200            ; rows
draw_row:
    xor  al, al             ; first bar = colour 0
    mov  bx, 64
draw_bar:
    mov  cx, 5
    rep  stosb
    inc  al
    dec  bx
    jnz  draw_bar
    dec  dx
    jnz  draw_row
    hlt
main ENDP

END main
`},{id:"bubble-sort",title:"Bubble Sort",level:3,description:"Sort an array of words by repeatedly swapping neighbours that are out of order, then print the result with a decimal-print procedure.",tags:["Nested loops (PUSH CX)","Swap with XCHG","Signed compare JLE","print_num PROC"],watch:["ax","cx","si"],expect:'Prints "3 11 12 22 25 64 90"',checkStdout:`3 11 12 22 25 64 90\r
`,code:`; Bubble Sort
; Compare each pair of neighbours and swap them if they are in the wrong
; order. After pass 1 the largest value has "bubbled" to the end, so each
; pass can compare one pair fewer. Use the MEMORY tab to watch the array.

.MODEL SMALL
.STACK 100h

.DATA
arr  DW 64, 25, 12, 22, 11, 90, 3
N    EQU 7

.CODE
main PROC
    mov  ax, @data
    mov  ds, ax

    mov  cx, N - 1          ; passes (also the pairs to compare in pass 1)
outer:
    push cx                 ; save the outer counter
    mov  si, OFFSET arr
inner:
    mov  ax, [si]
    cmp  ax, [si+2]         ; compare neighbours
    jle  no_swap            ; already in order
    xchg ax, [si+2]         ; AX <-> second element
    mov  [si], ax           ; first element = old second element
no_swap:
    add  si, 2
    loop inner              ; CX pairs in this pass
    pop  cx
    loop outer              ; next pass: one pair fewer

    ; ---- print the sorted array ----
    mov  si, OFFSET arr
    mov  cx, N
print_all:
    mov  ax, [si]
    call print_num
    cmp  cx, 1              ; no space after the last number
    je   no_space
    mov  dl, ' '
    mov  ah, 02h
    int  21h
no_space:
    add  si, 2
    loop print_all

    mov  dl, 13
    mov  ah, 02h
    int  21h
    mov  dl, 10
    mov  ah, 02h
    int  21h

    mov  ax, 4C00h
    int  21h
main ENDP

; print_num: print AX as an unsigned decimal number (registers preserved)
print_num PROC
    push ax
    push bx
    push cx
    push dx
    mov  bx, 10
    xor  cx, cx
pn_split:
    xor  dx, dx
    div  bx                 ; AX = AX / 10, DX = digit
    push dx
    inc  cx
    test ax, ax
    jnz  pn_split
pn_print:
    pop  dx
    add  dl, '0'
    mov  ah, 02h
    int  21h
    loop pn_print
    pop  dx
    pop  cx
    pop  bx
    pop  ax
    ret
print_num ENDP

END main
`},{id:"procedures-stack",title:"Procedures & the Stack",level:3,description:"Pass parameters on the stack and read them through BP. Shows caller clean-up (ADD SP) and callee clean-up (RET n).",tags:["PUSH parameters","BP stack frame","[BP+4] = first param","RET n"],watch:["ax","bx","cx","sp","bp"],expect:"CX = 60 (10+20+30), BX = 42 (6×7), SP back where it started",check:{ax:42,bx:42,cx:60,dx:0},code:`; Procedures & the Stack
; The caller pushes the parameters, then CALL pushes the return address.
; Inside, "push bp / mov bp, sp" makes a fixed reference point:
;   [bp+0] old BP   [bp+2] return address   [bp+4] 1st param   [bp+6] 2nd ...
; Somebody must remove the parameters afterwards:
;   add3    -> the caller does "add sp, 6"
;   product -> the procedure does "ret 4"

.MODEL SMALL
.STACK 100h

.CODE
main PROC
    ; ---- add3(10, 20, 30) ----
    mov  ax, 30
    push ax                 ; 3rd parameter
    mov  ax, 20
    push ax                 ; 2nd parameter
    mov  ax, 10
    push ax                 ; 1st parameter (pushed last)
    call add3               ; AX = 60
    add  sp, 6              ; caller removes 3 words
    mov  cx, ax

    ; ---- product(6, 7) ----
    mov  ax, 7
    push ax                 ; 2nd parameter
    mov  ax, 6
    push ax                 ; 1st parameter
    call product            ; AX = 42, parameters removed by RET 4
    mov  bx, ax
    hlt
main ENDP

; add3: AX = [bp+4] + [bp+6] + [bp+8]
add3 PROC
    push bp
    mov  bp, sp
    mov  ax, [bp+4]
    add  ax, [bp+6]
    add  ax, [bp+8]
    pop  bp
    ret
add3 ENDP

; product: DX:AX = [bp+4] * [bp+6]
product PROC
    push bp
    mov  bp, sp
    mov  ax, [bp+4]
    mul  WORD PTR [bp+6]
    pop  bp
    ret  4                  ; return AND drop 2 parameters
product ENDP

END main
`},{id:"recursion",title:"Recursion: Factorial",level:3,description:"A procedure that calls itself: fact(n) = n × fact(n−1). Each call saves its own n on the stack until the base case returns.",tags:["Recursive CALL","Base case","Stack grows per call","MUL on the way back"],watch:["ax","bx","sp"],expect:"AX = 120 (5!)",check:{ax:120,bx:5,dx:0},code:`; Recursion: Factorial
;   fact(n) = 1              if n <= 1
;   fact(n) = n * fact(n-1)  otherwise
; Every call pushes its own n and a return address, so the stack grows
; 4 bytes per level - watch SP and the STACK panel while stepping.

.MODEL SMALL
.STACK 100h

.CODE
main PROC
    mov  ax, 5              ; n
    call fact               ; AX = 5!
    hlt                     ; AX = 120
main ENDP

; fact: in AX = n, out AX = n!
fact PROC
    cmp  ax, 1
    jbe  fact_base          ; 0! = 1! = 1
    push ax                 ; remember n
    dec  ax                 ; n - 1
    call fact               ; AX = (n-1)!
    pop  bx                 ; BX = n
    mul  bx                 ; AX = n * (n-1)!
    ret
fact_base:
    mov  ax, 1
    ret
fact ENDP

END main
`},{id:"macros",title:"Macros",level:3,description:"Define MACROs with parameters to print strings and characters. The assembler pastes the body in at each use — no CALL/RET.",tags:["MACRO / ENDM","Macro parameters","Expansion at assembly time","vs. PROC"],watch:["ax","dx"],expect:"Prints two lines and three stars",checkStdout:`Macros save typing\r
and keep code readable\r
***\r
`,code:`; Macros
; A MACRO is a named piece of SOURCE code. Writing its name pastes the body
; in place (with the arguments substituted). Unlike a PROC there is no
; CALL/RET at run time - but every use makes the program bigger.

.MODEL SMALL
.STACK 100h

print_str MACRO text
    mov  dx, OFFSET text
    mov  ah, 09h
    int  21h
ENDM

print_chr MACRO char_code
    mov  dl, char_code
    mov  ah, 02h
    int  21h
ENDM

.DATA
line1  DB 'Macros save typing', 13, 10, '$'
line2  DB 'and keep code readable', 13, 10, '$'

.CODE
main PROC
    mov  ax, @data
    mov  ds, ax

    print_str line1
    print_str line2
    print_chr '*'
    print_chr '*'
    print_chr '*'
    print_chr 13
    print_chr 10

    mov  ax, 4C00h
    int  21h
main ENDP

END main
`},{id:"timer-delay",title:"Timer Delay (INT 1Ah)",level:3,description:"Count down 5…1 with a one-second pause between numbers, timed with the BIOS tick counter (18.2 ticks per second).",tags:["INT 1Ah / AH=00h ticks","18.2 Hz timer","Elapsed = now − start","Real-time delay"],watch:["bx","dx","si"],expect:"Prints 5... 4... 3... 2... 1... GO! one second apart",interactive:!0,code:`; Timer Delay with INT 1Ah
; The BIOS counts timer ticks since midnight: 18.2 per second (one every
; ~55 ms). INT 1Ah / AH = 00h returns the count in CX:DX.
; To wait N ticks: remember the start, then loop until now - start >= N.
; Unlike a busy loop, this takes the same time on every computer.

.MODEL SMALL
.STACK 100h

.DATA
dots  DB '... $'
go    DB 'GO!', 13, 10, '$'

.CODE
main PROC
    mov  ax, @data
    mov  ds, ax

    mov  bl, '5'
countdown:
    mov  dl, bl
    mov  ah, 02h
    int  21h                ; print the digit
    mov  dx, OFFSET dots
    mov  ah, 09h
    int  21h

    push bx
    mov  bx, 18             ; 18 ticks = about 1 second
    call wait_ticks
    pop  bx

    dec  bl
    cmp  bl, '0'
    ja   countdown

    mov  dx, OFFSET go
    mov  ah, 09h
    int  21h
    mov  ax, 4C00h
    int  21h
main ENDP

; wait_ticks: wait BX timer ticks (registers preserved)
wait_ticks PROC
    push ax
    push cx
    push dx
    push si
    mov  ah, 00h
    int  1Ah                ; CX:DX = tick count
    mov  si, dx             ; start (the low word is enough)
wt_loop:
    mov  ah, 00h
    int  1Ah
    mov  ax, dx
    sub  ax, si             ; elapsed ticks
    cmp  ax, bx
    jb   wt_loop
    pop  si
    pop  dx
    pop  cx
    pop  ax
    ret
wait_ticks ENDP

END main
`},{id:"beep",title:"Beep with the PC Speaker",level:3,description:"Play a C-major scale on the PC speaker by programming timer channel 2 (ports 43h/42h) and switching the speaker on and off through port 61h.",tags:["OUT 43h / 42h (PIT)","Divisor = 1193180 ÷ Hz","Port 61h bits 0-1","Busy-wait delay"],watch:["ax","cx","si"],expect:'Plays 8 notes, then prints "Played 8 notes."',checkStdout:`Played 8 notes.\r
`,code:`; Beep with the PC Speaker
; The speaker is driven by channel 2 of the PIT timer chip:
;   1. out 43h, 0B6h            select channel 2, square wave, low+high byte
;   2. out 42h, low / high      divisor = 1 193 180 / frequency (Hz)
;   3. port 61h bits 0 and 1 = 1 connect the timer to the speaker (sound on)
;   4. wait, then clear bits 0 and 1 (sound off)
; Turn on sound in Options if you hear nothing.

.MODEL SMALL
.STACK 100h

.DATA
;          C4    D4    E4    F4    G4    A4    B4    C5
notes   DW 4561, 4063, 3620, 3417, 3044, 2712, 2416, 2280
NNOTES  EQU 8
doneMsg DB 'Played 8 notes.', 13, 10, '$'

.CODE
main PROC
    mov  ax, @data
    mov  ds, ax

    mov  al, 0B6h           ; PIT: channel 2, mode 3, low byte then high byte
    out  43h, al

    mov  si, OFFSET notes
    mov  cx, NNOTES
play:
    mov  ax, [si]           ; divisor for this note
    out  42h, al            ; low byte
    mov  al, ah
    out  42h, al            ; high byte

    in   al, 61h
    or   al, 03h            ; speaker ON
    out  61h, al

    call delay

    in   al, 61h
    and  al, 0FCh           ; speaker OFF
    out  61h, al

    add  si, 2
    loop play

    mov  dx, OFFSET doneMsg
    mov  ah, 09h
    int  21h
    mov  ax, 4C00h
    int  21h
main ENDP

; delay: busy-wait about 790 000 instructions (~0.25 s at the default speed).
; A busy loop depends on the CPU speed - see "Timer Delay" for the proper way.
delay PROC
    push cx
    mov  cx, 12
d_outer:
    push cx
    mov  cx, 0FFFFh
d_inner:
    loop d_inner
    pop  cx
    loop d_outer
    pop  cx
    ret
delay ENDP

END main
`},{id:"file-io",title:"File Write & Read",level:3,description:"Create TEST.TXT with INT 21h, write a line into it, close it, open it again, read it back into a buffer and print it.",tags:["3Ch create / 3Dh open","40h write / 3Fh read","File handles","CF = error flag"],watch:["ax","bx","cx","dx"],expect:"Prints the line read back from TEST.TXT",checkStdout:`Wrote TEST.TXT, reading it back:\r
Hello from a file!\r
`,code:`; File Write & Read
; DOS identifies an open file by a HANDLE (a small number in AX).
;   3Ch create  (DS:DX = name)  -> AX = handle
;   40h write   (BX = handle, CX = count, DS:DX = data)
;   3Eh close   (BX = handle)
;   3Dh open    (AL = 0 read)   -> AX = handle
;   3Fh read    (BX, CX, DS:DX) -> AX = bytes read
; Every call sets CF = 1 on error. Handle 1 is the screen (stdout).
; The file appears in Options -> Files (the virtual disk).

.MODEL SMALL
.STACK 100h

.DATA
fname    DB 'TEST.TXT', 0           ; ASCIIZ = 0-terminated name
text     DB 'Hello from a file!', 13, 10
TEXT_LEN EQU $ - text
info     DB 'Wrote TEST.TXT, reading it back:', 13, 10, '$'
errMsg   DB 'File error!', 13, 10, '$'
handle   DW ?
buffer   DB 64 DUP(0)

.CODE
main PROC
    mov  ax, @data
    mov  ds, ax

    mov  ah, 3Ch            ; 1) create
    xor  cx, cx             ;    normal attributes
    mov  dx, OFFSET fname
    int  21h
    jc   error
    mov  handle, ax

    mov  bx, ax             ; 2) write
    mov  ah, 40h
    mov  cx, TEXT_LEN
    mov  dx, OFFSET text
    int  21h
    jc   error

    mov  ah, 3Eh            ; 3) close
    mov  bx, handle
    int  21h

    mov  dx, OFFSET info
    mov  ah, 09h
    int  21h

    mov  ax, 3D00h          ; 4) open for reading
    mov  dx, OFFSET fname
    int  21h
    jc   error
    mov  handle, ax

    mov  bx, ax             ; 5) read up to 64 bytes
    mov  ah, 3Fh
    mov  cx, 64
    mov  dx, OFFSET buffer
    int  21h
    jc   error
    mov  si, ax             ;    SI = bytes actually read

    mov  ah, 3Eh            ; 6) close
    mov  bx, handle
    int  21h

    mov  ah, 40h            ; 7) print the buffer: write to handle 1
    mov  bx, 1
    mov  cx, si
    mov  dx, OFFSET buffer
    int  21h

    mov  ax, 4C00h
    int  21h

error:
    mov  dx, OFFSET errMsg
    mov  ah, 09h
    int  21h
    mov  ax, 4C01h          ; exit code 1
    int  21h
main ENDP

END main
`},{id:"keyboard-pixel",title:"Keyboard-Controlled Pixel",level:4,description:"Steer a pixel around the mode 13h screen with the arrow keys or W/A/S/D. It leaves a rainbow trail; Esc quits.",tags:["INT 16h / AH=00h","Scan codes 48h 50h 4Bh 4Dh","Variables for X / Y","Edge clamping"],watch:["ax","bx"],expect:"Interactive: arrow keys / WASD draw, Esc quits",interactive:!0,code:`; Keyboard-Controlled Pixel
; INT 16h / AH = 00h waits for a key: AH = scan code, AL = ASCII character.
; Arrow keys have AL = 0 and scan codes 48h up, 50h down, 4Bh left, 4Dh right.
; Click the OUTPUT window first so it receives your key presses.

.MODEL SMALL
.STACK 100h

.DATA
x       DW 160
y       DW 100
colour  DB 40

.CODE
main PROC
    mov  ax, @data
    mov  ds, ax
    mov  ax, 0013h
    int  10h
    mov  ax, 0A000h
    mov  es, ax

game_loop:
    mov  bl, 15             ; white cursor
    call plot
    mov  ah, 00h            ; wait for a key
    int  16h
    push ax
    mov  bl, colour         ; leave a coloured trail
    call plot
    pop  ax

    cmp  al, 27             ; Esc
    je   quit
    cmp  ah, 48h            ; up arrow
    je   go_up
    cmp  al, 'w'
    je   go_up
    cmp  ah, 50h            ; down arrow
    je   go_down
    cmp  al, 's'
    je   go_down
    cmp  ah, 4Bh            ; left arrow
    je   go_left
    cmp  al, 'a'
    je   go_left
    cmp  ah, 4Dh            ; right arrow
    je   go_right
    cmp  al, 'd'
    je   go_right
    jmp  game_loop          ; any other key: ignore

go_up:
    cmp  y, 0
    je   moved              ; already at the edge
    dec  y
    jmp  moved
go_down:
    cmp  y, 199
    je   moved
    inc  y
    jmp  moved
go_left:
    cmp  x, 0
    je   moved
    dec  x
    jmp  moved
go_right:
    cmp  x, 319
    je   moved
    inc  x
moved:
    inc  colour             ; next trail colour
    cmp  colour, 56
    jb   game_loop
    mov  colour, 32         ; stay in the bright rainbow 32..55
    jmp  game_loop

quit:
    mov  ax, 0003h          ; back to text mode
    int  10h
    mov  ax, 4C00h
    int  21h
main ENDP

; plot: colour BL at (x, y)
plot PROC
    push ax
    push dx
    push di
    mov  ax, 320
    mul  y                  ; DX:AX = y * 320
    add  ax, x
    mov  di, ax
    mov  es:[di], bl
    pop  di
    pop  dx
    pop  ax
    ret
plot ENDP

END main
`},{id:"mouse-paint",title:"Mouse Paint (INT 33h)",level:4,description:"A tiny paint program: read the mouse with INT 33h, paint 3×3 dots while the left button is held, right-click to change colour, any key quits.",tags:["INT 33h AX=0/1/2/3","Buttons in BX","x ÷ 2 in mode 13h","Edge detection of clicks"],watch:["bx","cx","dx"],expect:"Interactive: hold the left button to paint",interactive:!0,code:`; Mouse Paint with INT 33h
;   AX = 0  reset the driver (AX = FFFFh if a mouse is present)
;   AX = 1  show the pointer          AX = 2  hide the pointer
;   AX = 3  BX = buttons (bit 0 left, bit 1 right), CX = x, DX = y
; In mode 13h the driver reports x as 0..639, so we halve it.
; Left button = paint, right click = next colour, any key = quit.

.MODEL SMALL
.STACK 100h

.DATA
colour   DB 40
lastBtn  DW 0

.CODE
main PROC
    mov  ax, @data
    mov  ds, ax
    mov  ax, 0013h
    int  10h
    mov  ax, 0A000h
    mov  es, ax

    xor  ax, ax             ; reset the mouse
    int  33h
    mov  ax, 1              ; show the pointer
    int  33h
    call show_colour

main_loop:
    mov  ah, 01h            ; key pressed? (does not wait)
    int  16h
    jnz  quit

    mov  ax, 3              ; read the mouse
    int  33h
    shr  cx, 1              ; 0..639 -> 0..319

    test bx, 2              ; right button down?
    jz   right_done
    test lastBtn, 2         ; ... and it was up last time? (a new click)
    jnz  right_done
    inc  colour
    cmp  colour, 56
    jb   colour_ok
    mov  colour, 32
colour_ok:
    call show_colour
right_done:
    mov  lastBtn, bx

    test bx, 1              ; left button held?
    jz   main_loop
    mov  ax, 2              ; hide the pointer while drawing
    int  33h
    call brush
    mov  ax, 1
    int  33h
    jmp  main_loop

quit:
    mov  ah, 00h            ; remove the key from the buffer
    int  16h
    mov  ax, 0003h
    int  10h
    mov  ax, 4C00h
    int  21h
main ENDP

; brush: 3x3 dot of the current colour centred on (CX, DX)
brush PROC
    push ax
    push cx
    push dx
    push di
    cmp  cx, 1
    jb   br_done
    cmp  cx, 318
    ja   br_done
    cmp  dx, 1
    jb   br_done
    cmp  dx, 198
    ja   br_done
    dec  dx                 ; top row of the dot
    mov  ax, 320
    mul  dx
    add  ax, cx
    dec  ax                 ; left column
    mov  di, ax
    mov  al, colour
    mov  es:[di], al
    mov  es:[di+1], al
    mov  es:[di+2], al
    mov  es:[di+320], al
    mov  es:[di+321], al
    mov  es:[di+322], al
    mov  es:[di+640], al
    mov  es:[di+641], al
    mov  es:[di+642], al
br_done:
    pop  di
    pop  dx
    pop  cx
    pop  ax
    ret
brush ENDP

; show_colour: 10x10 swatch of the current colour in the top-left corner
show_colour PROC
    push ax
    push cx
    push di
    mov  al, colour
    mov  di, 2 * 320 + 2
    mov  cx, 10
sc_row:
    push cx
    mov  cx, 10
    rep  stosb
    pop  cx
    add  di, 320 - 10
    loop sc_row
    pop  di
    pop  cx
    pop  ax
    ret
show_colour ENDP

END main
`},{id:"bouncing-ball",title:"Bouncing Ball",level:4,description:"Endless animation loop: erase, move, bounce off the edges by negating the speed, draw, wait for the next timer tick. Any key stops it.",tags:["Animation loop","NEG to bounce","Signed JL / JG edges","Frame pacing with INT 1Ah"],watch:["ax","di"],expect:"Interactive: a yellow ball bounces until you press a key",interactive:!0,code:`; Bouncing Ball
; Every frame: erase the ball (draw it in the background colour), move it,
; reverse the speed when it would leave the screen, draw it again, then wait
; for the next BIOS timer tick (18.2 frames per second).
; Press any key (with the OUTPUT window focused) to stop.

.MODEL SMALL
.STACK 100h

.DATA
BALL    EQU 8               ; ball size in pixels
BG      EQU 1               ; background colour (blue)
ballX   DW 40
ballY   DW 30
speedX  DW 4
speedY  DW 3

.CODE
main PROC
    mov  ax, @data
    mov  ds, ax
    mov  ax, 0013h
    int  10h
    mov  ax, 0A000h
    mov  es, ax

    xor  di, di             ; paint the background
    mov  al, BG
    mov  cx, 64000
    rep  stosb

next_frame:
    mov  al, BG             ; erase
    call draw_ball

    mov  ax, ballX          ; move horizontally
    add  ax, speedX
    cmp  ax, 0
    jl   bounce_x           ; past the left edge
    cmp  ax, 320 - BALL
    jg   bounce_x           ; past the right edge
    mov  ballX, ax
    jmp  move_y
bounce_x:
    neg  speedX             ; reverse direction
move_y:
    mov  ax, ballY          ; move vertically
    add  ax, speedY
    cmp  ax, 0
    jl   bounce_y
    cmp  ax, 200 - BALL
    jg   bounce_y
    mov  ballY, ax
    jmp  paint
bounce_y:
    neg  speedY
paint:
    mov  al, 14             ; yellow ball
    call draw_ball

    call wait_tick
    mov  ah, 01h            ; key pressed?
    int  16h
    jz   next_frame

    mov  ah, 00h            ; consume the key
    int  16h
    mov  ax, 0003h
    int  10h
    mov  ax, 4C00h
    int  21h
main ENDP

; draw_ball: BALL x BALL square of colour AL at (ballX, ballY)
draw_ball PROC
    push ax
    push cx
    push dx
    push di
    push ax                 ; MUL destroys AX - keep the colour
    mov  ax, 320
    mul  ballY
    add  ax, ballX
    mov  di, ax
    pop  ax
    mov  dx, BALL
db_row:
    mov  cx, BALL
    rep  stosb
    add  di, 320 - BALL
    dec  dx
    jnz  db_row
    pop  di
    pop  dx
    pop  cx
    pop  ax
    ret
draw_ball ENDP

; wait_tick: wait until the BIOS tick counter changes (~55 ms)
wait_tick PROC
    push ax
    push bx
    push cx
    push dx
    mov  ah, 00h
    int  1Ah
    mov  bx, dx
wt_again:
    mov  ah, 00h
    int  1Ah
    cmp  dx, bx
    je   wt_again
    pop  dx
    pop  cx
    pop  bx
    pop  ax
    ret
wait_tick ENDP

END main
`},{id:"catch-blocks",title:"Catch the Falling Blocks",level:4,description:"A complete mini game: move the paddle with ←/→ (or A/D) to catch falling blocks. Random positions, score, 3 lives, speed-up and a game-over screen.",tags:["Game loop","Non-blocking keys (INT 16h/01h)","Random numbers (LCG)","Collision test","HUD with INT 10h/0Eh"],watch:["ax","bx","dx"],expect:"Interactive game: catch blocks, Esc quits",interactive:!0,code:`; Catch the Falling Blocks
; Game loop (18 frames per second, paced by the BIOS timer):
;   1. erase paddle + block   2. read ALL waiting keys (does not block)
;   3. move the block down    4. caught? missed?   5. draw again
; Random block positions come from a linear congruential generator:
;   seed = seed * 25173 + 13849   (seeded from the clock)
; Click the OUTPUT window, then use the left/right arrows or A/D. Esc quits.

.MODEL SMALL
.STACK 200h

.DATA
PADDLE_W  EQU 40
PADDLE_Y  EQU 186
BLOCK     EQU 10
paddleX   DW 140
blockX    DW 100
blockY    DW 10
blockClr  DB 40
fallSpeed DW 4
score     DW 0
lives     DB 3
seed      DW 1234
txtScore  DB 'SCORE ', 0
txtLives  DB '    LIVES ', 0
txtOver   DB 'GAME OVER!  Your score: ', 0
txtBye    DB 13, 10, 'Thanks for playing.', 13, 10, '$'

.CODE
main PROC
    mov  ax, @data
    mov  ds, ax
    mov  ax, 0013h
    int  10h
    mov  ax, 0A000h
    mov  es, ax

    mov  ah, 00h            ; seed the random generator with the clock
    int  1Ah
    mov  seed, dx
    call new_block
    call draw_hud

game_loop:
    call wait_tick

    mov  al, 0              ; 1) erase (draw in black)
    call draw_paddle
    call draw_block

read_keys:                  ; 2) handle every key in the buffer
    mov  ah, 01h
    int  16h
    jz   keys_done          ; ZF = 1 -> no key waiting
    mov  ah, 00h
    int  16h
    cmp  al, 27             ; Esc
    je   game_over
    cmp  ah, 4Bh            ; left arrow
    je   key_left
    cmp  al, 'a'
    je   key_left
    cmp  ah, 4Dh            ; right arrow
    je   key_right
    cmp  al, 'd'
    je   key_right
    jmp  read_keys
key_left:
    sub  paddleX, 12
    jns  read_keys          ; still >= 0
    mov  paddleX, 0
    jmp  read_keys
key_right:
    add  paddleX, 12
    cmp  paddleX, 320 - PADDLE_W
    jbe  read_keys
    mov  paddleX, 320 - PADDLE_W
    jmp  read_keys
keys_done:

    mov  ax, fallSpeed      ; 3) fall
    add  blockY, ax

    cmp  blockY, PADDLE_Y - BLOCK   ; 4) reached the paddle row?
    jb   draw_all
    mov  ax, blockX         ; overlap test:
    add  ax, BLOCK          ;   blockX + BLOCK > paddleX
    cmp  ax, paddleX
    jbe  missed
    mov  ax, paddleX        ;   blockX < paddleX + PADDLE_W
    add  ax, PADDLE_W
    cmp  blockX, ax
    jae  missed
    inc  score              ; caught!
    cmp  fallSpeed, 10
    jae  caught_done
    inc  fallSpeed          ; a little faster every time
caught_done:
    call new_block
    call draw_hud
    jmp  draw_all
missed:
    dec  lives
    call new_block
    call draw_hud
    cmp  lives, 0
    je   game_over

draw_all:                   ; 5) draw
    mov  al, 15
    call draw_paddle
    mov  al, blockClr
    call draw_block
    jmp  game_loop

game_over:
    mov  ax, 0003h          ; text mode
    int  10h
    mov  si, OFFSET txtOver
    call puts
    mov  ax, score
    call put_num
    mov  dx, OFFSET txtBye
    mov  ah, 09h
    int  21h
    mov  ax, 4C00h
    int  21h
main ENDP

; new_block: random X, back to the top, random colour
new_block PROC
    push ax
    push bx
    push dx
    mov  ax, seed           ; seed = seed * 25173 + 13849
    mov  bx, 25173
    mul  bx
    add  ax, 13849
    mov  seed, ax
    xor  dx, dx             ; blockX = seed mod (320 - BLOCK)
    mov  bx, 320 - BLOCK
    div  bx
    mov  blockX, dx
    mov  blockY, 10
    mov  ax, seed           ; colour 32..47 from the high byte
    mov  al, ah
    and  al, 15
    add  al, 32
    mov  blockClr, al
    pop  dx
    pop  bx
    pop  ax
    ret
new_block ENDP

; draw_paddle / draw_block: colour in AL
draw_paddle PROC
    push bx
    push dx
    push di
    mov  di, PADDLE_Y * 320
    add  di, paddleX
    mov  bx, PADDLE_W
    mov  dx, 4
    call rect
    pop  di
    pop  dx
    pop  bx
    ret
draw_paddle ENDP

draw_block PROC
    push ax
    push bx
    push dx
    push di
    push ax
    mov  ax, 320
    mul  blockY
    add  ax, blockX
    mov  di, ax
    pop  ax
    mov  bx, BLOCK
    mov  dx, BLOCK
    call rect
    pop  di
    pop  dx
    pop  bx
    pop  ax
    ret
draw_block ENDP

; rect: AL = colour, ES:DI = top-left, BX = width, DX = height
rect PROC
    push cx
    push dx
    push di
rect_row:
    push di
    mov  cx, bx
    rep  stosb
    pop  di
    add  di, 320
    dec  dx
    jnz  rect_row
    pop  di
    pop  dx
    pop  cx
    ret
rect ENDP

; draw_hud: "SCORE n    LIVES n" on the top line
draw_hud PROC
    push ax
    push bx
    push cx
    push dx
    push si
    push di
    xor  di, di             ; clear the top 8 pixel rows
    mov  al, 0
    mov  cx, 8 * 320
    rep  stosb
    mov  ah, 02h            ; cursor -> row 0, column 1
    mov  bh, 0
    mov  dx, 0001h
    int  10h
    mov  si, OFFSET txtScore
    call puts
    mov  ax, score
    call put_num
    mov  si, OFFSET txtLives
    call puts
    mov  al, lives
    add  al, '0'
    call putc
    pop  di
    pop  si
    pop  dx
    pop  cx
    pop  bx
    pop  ax
    ret
draw_hud ENDP

; putc: print AL with BIOS teletype (works in text and graphics modes)
putc PROC
    push ax
    push bx
    mov  ah, 0Eh
    mov  bh, 0
    mov  bl, 15             ; white (graphics modes)
    int  10h
    pop  bx
    pop  ax
    ret
putc ENDP

; puts: print the 0-terminated string at DS:SI
puts PROC
    push ax
    push si
puts_next:
    mov  al, [si]
    cmp  al, 0
    je   puts_done
    call putc
    inc  si
    jmp  puts_next
puts_done:
    pop  si
    pop  ax
    ret
puts ENDP

; put_num: print AX in decimal
put_num PROC
    push ax
    push bx
    push cx
    push dx
    mov  bx, 10
    xor  cx, cx
pn_split:
    xor  dx, dx
    div  bx
    push dx
    inc  cx
    test ax, ax
    jnz  pn_split
pn_out:
    pop  ax
    add  al, '0'
    call putc
    loop pn_out
    pop  dx
    pop  cx
    pop  bx
    pop  ax
    ret
put_num ENDP

; wait_tick: wait for the next BIOS timer tick (~55 ms)
wait_tick PROC
    push ax
    push bx
    push cx
    push dx
    mov  ah, 00h
    int  1Ah
    mov  bx, dx
wt_again:
    mov  ah, 00h
    int  1Ah
    cmp  dx, bx
    je   wt_again
    pop  dx
    pop  cx
    pop  bx
    pop  ax
    ret
wait_tick ENDP

END main
`}];a.sort((e,t)=>e.level-t.level);function r(e){return a.find(t=>t.id===e)}function s(e){return/^\s*IDEAL\b/im.test(e.code)?"TASM":/^\s*(bits\s+16|org\s+100h|section\s+\.)/im.test(e.code)?"NASM":"MASM"}export{a as E,s as e,r as f};
