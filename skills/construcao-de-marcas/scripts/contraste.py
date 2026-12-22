#!/usr/bin/env python3
"""Mede o contraste WCAG entre cores.

Uso:
  python contraste.py "#17161B" "#F7F3EC"            um par
  python contraste.py "#17161B" "#F7F3EC" "#F0532D"  todos os pares da paleta
"""
import re
import sys
from itertools import combinations


def rgb(cor):
    h = cor.strip().lstrip("#")
    if re.fullmatch(r"[0-9a-fA-F]{3}", h):
        h = "".join(c * 2 for c in h)
    if not re.fullmatch(r"[0-9a-fA-F]{6}", h):
        sys.exit(f"Cor inválida: {cor}. Use #RGB ou #RRGGBB.")
    return [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]


def luminancia(cor):
    r, g, b = (c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in rgb(cor))
    return 0.2126 * r + 0.7152 * g + 0.0722 * b


def contraste(a, b):
    claro, escuro = sorted((luminancia(a), luminancia(b)), reverse=True)
    return (claro + 0.05) / (escuro + 0.05)


def main():
    cores = sys.argv[1:]
    if len(cores) < 2:
        sys.exit(__doc__)
    for a, b in combinations(cores, 2):
        c = contraste(a, b)
        uso = "serve para texto" if c >= 4.5 else "só texto grande e ícones" if c >= 3 else "não use para texto"
        # Trunca em vez de arredondar: 4,499 não pode aparecer como 4,50.
        print(f"{a} x {b}: {int(c * 100) / 100:.2f}:1  {uso}")


if __name__ == "__main__":
    main()
