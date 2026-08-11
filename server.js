const express = require("express");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const app = express();
const PORT = process.env.PORT || 3000;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "troque-esta-senha";
const DATA_FILE = path.join(__dirname, "data", "results.json");

fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
if (!fs.existsSync(DATA_FILE)) fs.writeFileSync(DATA_FILE, "[]");

app.use(express.json({limit:"50kb"}));
app.use(express.urlencoded({extended:false}));
app.use(express.static(path.join(__dirname, "public")));

const QUESTIONS = [{"text": "Durante o patrulhamento, a guarnição do CHOQUE se depara com um indivíduo em atitude suspeita. Qual deve ser a primeira preocupação da equipe?", "options": ["Sacar imediatamente o armamento e ordenar que o indivíduo deite no chão.", "Avaliar a situação, manter segurança da equipe e realizar a abordagem conforme o nível de risco.", "Efetuar disparos para intimidar o indivíduo.", "Ignorar a situação e continuar o patrulhamento."], "correct": 1}, {"text": "Em uma abordagem policial, qual é a principal finalidade de realizar uma revista pessoal?", "options": ["Humilhar ou intimidar o abordado.", "Procurar qualquer objeto que possa gerar vantagem para a equipe.", "Localizar armas, objetos ilícitos ou elementos que possam representar risco à segurança.", "Aplicar uma punição a um indivíduo."], "correct": 2}, {"text": "Durante uma abordagem, o indivíduo permanece em silêncio e não responde aos comandos verbais do policial, porém não apresenta resistência física nem ameaça aparente. Qual é a conduta mais adequada?", "options": ["Considerar automaticamente o silêncio como resistência e utilizar força para obrigá-lo a cooperar.", "Efetuar a contenção física imediatamente, pois o não cumprimento verbal caracteriza ameaça.", "Manter o controle da situação, repetir os comandos de forma clara e avaliar continuamente o comportamento e o nível de risco apresentado.", "Liberar o indivíduo imediatamente, pois a ausência de resposta impede a continuidade da abordagem."], "correct": 2}, {"text": "Em uma ocorrência, um suspeito desarmado tenta fugir correndo após receber ordem de abordagem. Qual é a conduta mais adequada?", "options": ["Atirar no suspeito para impedir a fuga.", "Comunicar a fuga e realizar o acompanhamento conforme os procedimentos da unidade e o nível de ameaça.", "Abandonar imediatamente a ocorrência, pois a pé, não tem o porquê perseguir.", "Utilizar a força para conter a situação."], "correct": 1}, {"text": "Qual característica é especialmente importante para uma guarnição especializada do CHOQUE durante uma ocorrência de maior risco?", "options": ["Atuar individualmente para demonstrar iniciativa.", "Priorizar velocidade acima da segurança.", "Disciplina, controle, comunicação e atuação coordenada da equipe.", "Utilizar o armamento mais potente disponível em qualquer ocorrência."], "correct": 2}, {"text": "Durante uma ocorrência, um indivíduo inicialmente desarmado passa a ameaçar fisicamente um policial. Após a intervenção da equipe, ele é contido e deixa de oferecer resistência. O que deve ocorrer a partir desse momento?", "options": ["Manter o mesmo nível de força utilizado durante a resistência até que o indivíduo seja retirado completamente do local.", "Reduzir ou cessar a força conforme a ameaça ou resistência deixe de existir, mantendo o controle e a segurança da ocorrência.", "Aumentar o nível de força para garantir que o indivíduo não volte a resistir.", "Continuar utilizando força física até que o indivíduo demonstre verbalmente que está cooperando."], "correct": 1}, {"text": "Durante o patrulhamento, a guarnição recebe uma informação de que determinado indivíduo estaria envolvido em uma ocorrência. Ao localizar uma pessoa com características semelhantes às informadas, qual é a conduta mais adequada?", "options": ["Realizar a prisão imediatamente, pois as características coincidem com a denúncia.", "Considerar a pessoa suspeita, mas avaliar a situação e realizar a abordagem conforme os procedimentos, sem presumir automaticamente sua culpa.", "Ignorar a informação, pois uma denúncia não possui qualquer relevância para a abordagem.", "Conduzir a pessoa para averiguação obrigatoriamente, independentemente das circunstâncias encontradas."], "correct": 1}, {"text": "Em uma situação em que o indivíduo apresenta resistência física ativa durante a abordagem, o policial deve:", "options": ["Utilizar automaticamente força letal.", "Utilizar uma resposta compatível com a resistência apresentada, buscando controlar a situação de forma segura e proporcional.", "Desistir da abordagem imediatamente.", "Utilizar qualquer nível de força disponível até o indivíduo parar de resistir."], "correct": 1}, {"text": "Durante uma ocorrência, a guarnição recebe informações de que há um indivíduo possivelmente armado dentro de uma edificação. Qual deve ser a prioridade da equipe?", "options": ["Entrar imediatamente o mais rápido possível, para surpreender o suspeito.", "Avaliar o cenário, coletar informações, estabelecer comunicação e adotar a estratégia adequada ao risco da ocorrência.", "Dividir a equipe individualmente para procurar o suspeito mais rapidamente, cobrindo uma maior área.", "Efetuar disparos para obrigar o indivíduo a sair."], "correct": 1}, {"text": "Um dos princípios fundamentais durante a atuação policial é a utilização adequada da força. Qual alternativa melhor representa esse princípio?", "options": ["Quanto maior o risco percebido, maior deve ser sempre a força utilizada.", "A força deve ser utilizada de maneira indiscriminada para garantir o cumprimento da ordem.", "A resposta policial deve considerar as circunstâncias da ocorrência, o nível de resistência ou ameaça e buscar o controle da situação dentro dos procedimentos estabelecidos.", "O policial deve evitar qualquer utilização de força, mesmo diante de ameaça grave."], "correct": 2}];

function readResults() {
  try { return JSON.parse(fs.readFileSync(DATA_FILE, "utf8")); }
  catch { return []; }
}
function writeResults(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}
function token() { return crypto.randomBytes(24).toString("hex"); }

app.get("/api/start", (req,res) => {
  const name = String(req.query.name || "").trim();
  const id = String(req.query.id || "").trim();
  if (!name || !id) return res.status(400).json({error:"Informe nome e ID."});
  const results = readResults();
  const session = {
    token: token(), name, id,
    current: 0, answers: [], score: 0,
    startedAt: new Date().toISOString(), finishedAt: null
  };
  results.push(session);
  writeResults(results);
  res.json({token: session.token, total: QUESTIONS.length});
});

function getSession(req) {
  const t = req.headers["x-session-token"];
  if (!t) return null;
  return readResults().find(x => x.token === t);
}

app.get("/api/question", (req,res) => {
  const s = getSession(req);
  if (!s) return res.status(401).json({error:"Sessão inválida."});
  if (s.finishedAt) return res.status(409).json({error:"Questionário já finalizado."});
  const q = QUESTIONS[s.current];
  if (!q) return res.status(409).json({error:"Questionário finalizado."});
  res.json({number:s.current+1,total:QUESTIONS.length,text:q.text,options:q.options});
});

app.post("/api/answer", (req,res) => {
  const token = req.headers["x-session-token"];
  const answer = Number(req.body.answer);
  const results = readResults();
  const idx = results.findIndex(x => x.token === token);
  if (idx < 0) return res.status(401).json({error:"Sessão inválida."});
  const s = results[idx];
  if (s.finishedAt) return res.status(409).json({error:"Questionário já finalizado."});
  if (!Number.isInteger(answer) || answer < 0 || answer > 3) return res.status(400).json({error:"Resposta inválida."});
  const q = QUESTIONS[s.current];
  s.answers.push({question:s.current+1, answer});
  if (answer === q.correct) s.score++;
  s.current++;
  let finished = false;
  if (s.current >= QUESTIONS.length) {
    s.finishedAt = new Date().toISOString();
    finished = true;
  }
  results[idx] = s;
  writeResults(results);
  res.json({finished, next: s.current+1});
});

function admin(req,res,next) {
  const supplied = req.headers["x-admin-password"];
  if (!supplied || supplied !== ADMIN_PASSWORD) return res.status(401).json({error:"Não autorizado."});
  next();
}
app.get("/api/admin/results", admin, (req,res) => {
  const data = readResults().map(s => ({
    name:s.name,id:s.id,score:s.score,total:QUESTIONS.length,
    percentage:Math.round(s.score/QUESTIONS.length*100),
    status:s.finishedAt ? "Concluído" : "Em andamento",
    startedAt:s.startedAt,finishedAt:s.finishedAt,
    answers:s.answers
  }));
  res.json(data.reverse());
});
app.post("/api/admin/clear", admin, (req,res) => {
  writeResults([]);
  res.json({ok:true});
});

app.listen(PORT, () => console.log(`PM Anchieta CHOQUE em http://localhost:${PORT}`));
