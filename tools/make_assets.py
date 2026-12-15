#!/usr/bin/env python3
"""Gera assets/print.png e assets/demo.gif do ARA 681 (PIL, offline).

Desenha o cardápio encadernado: capa de couro marrom, página creme,
pratos-endpoints com pontinhos até o método-preço; no GIF, a busca
por "pedidos" destaca os pratos um a um.
"""
import os

from PIL import Image, ImageDraw, ImageFont

RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
W, H = 1200, 800
COURO = (74, 44, 20)
CREME = (247, 239, 219)
MARROM = (74, 44, 20)
OURO = (201, 163, 92)
SUAVE = (122, 90, 51)

SECOES = [
    ("pedidos v2", [("POST /pedidos", "Cria um pedido"), ("GET /pedidos/{id}", "Detalha um pedido"),
                    ("DELETE /pedidos/{id}", "Cancela um pedido")]),
    ("cardapios v1", [("GET /restaurantes", "Busca restaurantes"),
                      ("GET /restaurantes/{id}/pratos", "Pratos de um restaurante")]),
    ("entregas v3", [("GET /entregas/{pedido_id}/posicao", "Posição do entregador"),
                     ("POST /entregas/janelas", "Reserva janela de entrega")]),
]


def fonte(tamanho, negrito=False, mono=False):
    nomes = []
    if mono:
        nomes.append("/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf")
    nomes.append("/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf" if negrito
                 else "/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf")
    for c in nomes:
        if os.path.exists(c):
            return ImageFont.truetype(c, tamanho)
    return ImageFont.load_default()


def desenhar(destacados=(), legenda=""):
    img = Image.new("RGB", (W, H), COURO)
    d = ImageDraw.Draw(img)
    d.rounded_rectangle([70, 36, W - 70, H - 36], 16, fill=CREME, outline=OURO, width=3)
    d.rounded_rectangle([88, 54, W - 88, H - 54], 12, outline=OURO, width=1)
    d.text((W / 2, 78), "ARA 681 · Catálogo de APIs", font=fonte(40, True),
           fill=MARROM, anchor="ma")
    d.text((W / 2, 128), "APIs descobertas, documentadas e testáveis",
           font=fonte(23), fill=SUAVE, anchor="ma")
    y = 176
    for secao, pratos in SECOES:
        d.text((W / 2, y), f"— {secao} —", font=fonte(27, True), fill=MARROM, anchor="ma")
        y += 44
        for caminho, resumo in pratos:
            metodo, resto = caminho.split(" ", 1)
            if caminho in destacados:
                d.rounded_rectangle([130, y - 4, W - 130, y + 52], 8, fill=(240, 222, 178))
            d.text((150, y), resto, font=fonte(22, mono=True), fill=MARROM)
            largura = d.textlength(resto, font=fonte(22, mono=True))
            x = 160 + largura
            while x < W - 260:
                d.ellipse([x, y + 20, x + 4, y + 24], fill=(185, 141, 79))
                x += 16
            d.text((W - 150, y), metodo, font=fonte(23, True), fill=(138, 90, 43), anchor="ra")
            d.text((150, y + 30), resumo, font=fonte(19), fill=SUAVE)
            y += 62
        y += 14
    if legenda:
        d.text((W / 2, H - 84), legenda, font=fonte(23, True), fill=(138, 90, 43), anchor="ma")
    return img


def main():
    os.makedirs(os.path.join(RAIZ, "assets"), exist_ok=True)
    desenhar(legenda="cada prato é um endpoint · o preço é o método HTTP").save(
        os.path.join(RAIZ, "assets", "print.png"))
    ordem = ["POST /pedidos", "GET /pedidos/{id}", "DELETE /pedidos/{id}"]
    quadros = [desenhar(legenda="cardápio da plataforma fictícia — 3 APIs, 8 endpoints")]
    for i in range(1, len(ordem) + 1):
        quadros.append(desenhar(destacados=ordem[:i],
                                legenda=f'busca "pedidos": {i} prato(s) na mesa'))
    quadros.append(desenhar(destacados=ordem,
                            legenda="provar = teste simulado offline, sem chamar a API"))
    quadros[0].save(os.path.join(RAIZ, "assets", "demo.gif"), save_all=True,
                    append_images=quadros[1:], duration=1100, loop=0)
    print("assets gerados: print.png, demo.gif")


if __name__ == "__main__":
    main()
