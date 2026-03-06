/* ==============================
   CONFIG
============================== */

const canvas = document.getElementById("canvas")
const ctx = canvas.getContext("2d")

ctx.lineWidth = 1

const PONTO_FUGA = {
  x: canvas.width / 2,
  y: 260
}

const PROJECAO_INTENSIDADE = 0.002

/* posição da luz no espaço */

const LUZ_POS = {
  x: canvas.width * 0.2,
  y: 120,
  z: -200
}

/* ==============================
   UTIL
============================== */

function projeta(x,y,z){

  const dx = PONTO_FUGA.x - x
  const dy = PONTO_FUGA.y - y
  const fator = z * PROJECAO_INTENSIDADE

  return {
    x: x + dx * fator,
    y: y + dy * fator
  }

}

function alterarLuminosidade(hex,percentual){

  let cor = hex.replace("#","")

  if(cor.length === 3){
    cor = cor.replace(/(.)/g,"$1$1")
  }

  let r = parseInt(cor.substring(0,2),16)
  let g = parseInt(cor.substring(2,4),16)
  let b = parseInt(cor.substring(4,6),16)

  r = clamp(r + Math.round(255 * percentual))
  g = clamp(g + Math.round(255 * percentual))
  b = clamp(b + Math.round(255 * percentual))

  return `#${toHex(r)}${toHex(g)}${toHex(b)}`
}

function clamp(v){
  return Math.min(255,Math.max(0,v))
}

function toHex(v){
  return v.toString(16).padStart(2,"0")
}

function centro(pontos){

  const soma = pontos.reduce((acc,p)=>{
    acc.x += p.x
    acc.y += p.y
    return acc
  },{x:0,y:0})

  return {
    x: soma.x / pontos.length,
    y: soma.y / pontos.length
  }

}

/* distância da luz */

function intensidadeLuz(x,y,z){

  const dx = x - LUZ_POS.x
  const dy = y - LUZ_POS.y
  const dz = z - LUZ_POS.z

  const dist = Math.sqrt(dx*dx + dy*dy + dz*dz)

  const fator = 1 / (1 + dist * 0.002)

  return fator

}

/* ==============================
   GEOMETRIA
============================== */

function escalaCubo(w,h,d,escala){

  return {
    w: w * escala,
    h: h * escala,
    d: d * escala
  }

}

function verticesFrente(x,y,w,h){

  const base = [
    {x:-w/2,y:-h/2},
    {x:w/2,y:-h/2},
    {x:w/2,y:h/2},
    {x:-w/2,y:h/2}
  ]

  return base.map(v => ({
    x: v.x + x,
    y: v.y + y
  }))

}

function verticesTopo(frente,d){

  return frente.map(v => projeta(v.x,v.y,d))

}

/* ==============================
   RENDER
============================== */

function desenharFace(pontos,cor){

  ctx.fillStyle = cor
  ctx.strokeStyle = "black"

  ctx.beginPath()
  ctx.moveTo(pontos[0].x,pontos[0].y)

  for(let i=1;i<pontos.length;i++){
    ctx.lineTo(pontos[i].x,pontos[i].y)
  }

  ctx.closePath()
  ctx.fill()
  ctx.stroke()

}

/* ==============================
   CUBO
============================== */

function cubo(x,y,w,h,d,corBase){

  const profundidade = Number.isFinite(d) ? d : (h+w)/3

  const frente = verticesFrente(x,y,w,h)
  const topo = verticesTopo(frente,profundidade)

  const luzLocal = intensidadeLuz(x,y,profundidade)

const LUZ = {
  frente: -0.4,
  topo: 0.2,
  ladoEsq: -0.2,
  ladoDir: -0.2,
  base: -0.6,
  tras: 0.35
}

  const cores = {
    frente: alterarLuminosidade(corBase,LUZ.frente * luzLocal),
    topo: alterarLuminosidade(corBase,LUZ.topo * luzLocal),
    ladoEsq: alterarLuminosidade(corBase,LUZ.ladoEsq * luzLocal),
    ladoDir: alterarLuminosidade(corBase,LUZ.ladoDir * luzLocal),
    base: alterarLuminosidade(corBase,LUZ.base * luzLocal),
    tras: alterarLuminosidade(corBase,LUZ.tras * luzLocal)
  }

  desenharFace([frente[2],frente[3],topo[3],topo[2]],cores.base)
  desenharFace(topo,cores.topo)
  desenharFace([frente[0],frente[3],topo[3],topo[0]],cores.ladoEsq)
  desenharFace([frente[1],frente[2],topo[2],topo[1]],cores.ladoDir)

  const centroFrente = centro(frente)
  if(centroFrente.y > PONTO_FUGA.y){
    desenharFace(frente,cores.frente)
  }

  const centroTopo = centro(topo)
  if(centroTopo.y > PONTO_FUGA.y){
    desenharFace([topo[0],topo[1],frente[1],frente[0]],cores.tras)
  }

}

/* ==============================
   ESFERA
============================== */

function esfera(x,y,cor){

  ctx.beginPath()
  ctx.arc(x,y,10,0,Math.PI*2)

  const grad = ctx.createRadialGradient(x-6,y-6,1,x,y,10)

  grad.addColorStop(0,alterarLuminosidade(cor,0.5))
  grad.addColorStop(0.4,cor)
  grad.addColorStop(1,alterarLuminosidade(cor,-0.5))

  ctx.fillStyle = grad
  ctx.fill()

  ctx.strokeStyle = "black"
  ctx.stroke()

}

/* ==============================
   CENA
============================== */

const BASE_Y = 580
const objetos = []

function criarFila(centerX,offsetX,altura,cubos){

  cubos.forEach((props,i)=>{

    const size = escalaCubo(props.w,props.h,props.d,props.scale || 1)

    const pos = props.pos ?? (i - 1)

    let x = centerX + pos * offsetX
    let y = altura

    if(props.x !== undefined) x += props.x
    if(props.y !== undefined) y += props.y
    if(props.dx) x += props.dx
    if(props.dy) y += props.dy

    objetos.push({
      tipo:"cubo",
      x,
      y,
      w:size.w,
      h:size.h,
      d:size.d,
      cor:props.cor
    })

  })

}

/* ==============================
   OBJETOS
============================== */

criarFila(PONTO_FUGA.x,300,BASE_Y-30,[
{w:150,h:130,cor:"#2DA9F3",scale:1},
{w:150,h:90,cor:"#FEE018",scale:1.5,y:60},
{w:150,h:130,cor:"#2DA9F3",scale:1}
])

criarFila(PONTO_FUGA.x,150,BASE_Y-166,[
{w:90,h:70,d:100,cor:"#FEE018"},
{w:90,h:40,cor:"#DB2C21",y:20},
{w:90,h:70,d:100,cor:"#FEE018"}
])

criarFila(PONTO_FUGA.x,0,BASE_Y-200,[
{w:50,h:30,cor:"#27984A"}
])

objetos.sort((a,b)=>a.y-b.y)

esfera(PONTO_FUGA.x,BASE_Y-240,"#FF0000")

objetos.forEach(o=>{
  if(o.tipo==="cubo"){
    cubo(o.x,o.y,o.w,o.h,o.d,o.cor)
  }
})