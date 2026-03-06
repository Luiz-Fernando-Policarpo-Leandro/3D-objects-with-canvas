# Projeto Canvas – Cubos em Perspectiva

## Descrição

Este projeto foi desenvolvido como exercício da disciplina para praticar o uso de **HTML5 Canvas** na construção de desenhos com perspectiva.

O objetivo foi reproduzir uma cena composta por cubos e uma esfera utilizando apenas código, sem bibliotecas gráficas externas.

A cena utiliza um ponto de fuga para criar uma ilusão de profundidade em um plano 2D.

---

## Objetivo do exercício

Criar uma representação visual baseada em uma imagem fornecida pelo professor utilizando:

- HTML
- CSS
- JavaScript
- Canvas API

---

## Tecnologias utilizadas

- HTML5
- CSS3
- JavaScript
- Canvas API

---

## Estrutura do projeto

```
projeto/
│
├── index.html
├── style.css
└── javascript.js
```

### index.html
Define a estrutura da página e o elemento `<canvas>` utilizado para o desenho.

### style.css
Responsável pela estilização da página e do canvas.

### javascript.js
Contém toda a lógica de renderização dos objetos da cena.

---

## Conceitos implementados

### Projeção em perspectiva

O projeto utiliza um **ponto de fuga** para projetar vértices dos objetos no plano 2D.

Função responsável:

projeta(x, y, z)


Essa função desloca os pontos em direção ao ponto de fuga com base na profundidade (`z`).

---

### Cubos

Os cubos são formados por:

- face frontal
- face superior
- faces laterais
- face inferior

Cada face recebe uma variação de cor para simular iluminação.

---

### Ordenação de objetos

Os objetos são desenhados com base na posição `y` para simular profundidade.

Isso aplica o conceito de **Painter's Algorithm**, onde objetos mais distantes são desenhados primeiro.

---

## Como executar

1. Clone ou baixe o projeto

```bash
git clone https://github.com/Luiz-Fernando-Policarpo-Leandro/3D-objects-with-canvas
```

2. Abra o arquivo


`index.html`


em um navegador moderno.

---

## Resultado

A cena renderiza cubos coloridos organizados em perspectiva e uma esfera central.