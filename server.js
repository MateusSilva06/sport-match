'use strict';
// Servidor opcional de coleta: Node.js 20+; sem dependências externas.
const http = require('node:http');
const fs = require('node:fs/promises');
const path = require('node:path');
const ROOT = __dirname;
const DATA = path.resolve(process.env.SPORT_MATCH_DATA || path.join(ROOT, 'private-data'));
const DB = path.join(DATA, 'responses.jsonl');
const PORT = Number(process.env.PORT || 3000);
const columns = ['createdAt','kind','profile','name','venue','email','phone','city','sport','frequency','venueType','consent','answer','maxMonthly','benefit'];
const sports = ['Futebol','Vôlei','Basquete','Tênis','Futsal','Beach tennis','Tênis de mesa','Corrida','Ciclismo','Skate','Handebol','Outros'];
const choices = {athlete:['0','5','10','15','20','other','unsure'], partner:['0','20','40','60','100','other','unsure']};
const files = new Map([['/','index.html'],['/index.html','index.html'],['/style.css','style.css'],['/script.js','script.js'],['/assets/logo.webp','assets/logo.webp'],['/assets/mapa.webp','assets/mapa.webp'],['/assets/quadra.webp','assets/quadra.webp']]);
const types = {'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.webp':'image/webp'};
function fail() { throw new Error('Dados inválidos'); }
function field(data,key,max,required=false) {
  const value = data[key] ?? '';
  if (typeof value !== 'string' || value.length > max || (required && !value.trim())) fail();
  return value.trim();
}
function selectField(data,key,choices,required=false) {
  const value = field(data,key,160,required);
  if (value && !choices.includes(value)) fail();
  return value;
}
function validate(body) {
  if (!body || !['athlete','partner'].includes(body.profile) || !['interest','price'].includes(body.kind) || !body.data || typeof body.data !== 'object') fail();
  const {kind,profile,data} = body;
  let clean;
  if (kind === 'interest') {
    clean = {name:field(data,'name',120,true),email:field(data,'email',160,true),phone:field(data,'phone',30),city:field(data,'city',100,true),sport:selectField(data,'sport',sports,true),consent:data.consent};
    if (clean.consent !== true || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean.email)) fail();
    if (profile === 'partner') {clean.venue=field(data,'venue',160,true);clean.venueType=selectField(data,'venueType',['Quadra / arena privada','Clube','Ginásio','Outro espaço esportivo'],true);}
    else clean.frequency=selectField(data,'frequency',['Diariamente','Semanalmente','Mensalmente','Raramente','Ainda não pratico']);
  } else {
    const answer = selectField(data,'answer',choices[profile],true);
    const maxMonthly = data.maxMonthly;
    if (answer === 'unsure' ? maxMonthly !== null : typeof maxMonthly !== 'number' || !Number.isFinite(maxMonthly) || maxMonthly < 0 || maxMonthly > 10000 || (answer === 'other' ? maxMonthly <= 0 : maxMonthly !== Number(answer))) fail();
    const benefits = profile === 'athlete' ? ['Estatísticas avançadas','Alterações adicionais de modalidades','Organização de ligas e equipes','Convites prioritários','Nenhum / outro'] : ['Mais visibilidade na região','Preencher horários ociosos','Divulgar preços e horários','Receber contatos de novos clientes','Nenhum / outro'];
    clean = {answer,maxMonthly,benefit:selectField(data,'benefit',benefits)};
  }
  return {createdAt:new Date().toISOString(),kind,profile,data:clean};
}
function json(res,status,payload) {res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify(payload));}
function csvCell(value) {let str=String(value??'');if (/^[\s]*[=+@-]/.test(str)) str="'"+str;return '"'+str.replaceAll('"','""')+'"';}
async function exportCsv() {
  let raw=''; try {raw=await fs.readFile(DB,'utf8');} catch(error) {if(error.code!=='ENOENT')throw error;}
  const records=raw.split('\n').filter(Boolean).map(JSON.parse).map(row=>({...row,...row.data}));
  await fs.mkdir(DATA,{recursive:true,mode:0o700});
  const target=path.join(DATA,'responses.csv');
  await fs.writeFile(target,'\uFEFF'+[columns.join(';'),...records.map(row=>columns.map(col=>csvCell(row[col])).join(';'))].join('\r\n'),{mode:0o600});
  console.log(`${records.length} registros exportados em ${target}`);
}
async function start() {
  await fs.mkdir(DATA,{recursive:true,mode:0o700});
  const server=http.createServer(async(req,res)=>{
    res.setHeader('X-Content-Type-Options','nosniff');
    res.setHeader('Referrer-Policy','no-referrer');
    res.setHeader('X-Frame-Options','DENY');
    const pathname=(req.url||'/').split('?')[0];
    if(req.method==='GET' && pathname==='/api/status') return json(res,200,{sportMatch:true});
    if(req.method==='POST' && pathname==='/api/responses') {
      if (!String(req.headers['content-type']||'').startsWith('application/json')) return json(res,415,{error:'Formato inválido'});
      if(req.headers.origin){try {if(new URL(req.headers.origin).host!==req.headers.host) return json(res,403,{error:'Origem inválida'});} catch {return json(res,403,{error:'Origem inválida'});}}
      let raw='';
      try {
        for await (const chunk of req) {raw+=chunk.toString();if(Buffer.byteLength(raw)>16000)return json(res,413,{error:'Dados muito grandes'});}
        const record=validate(JSON.parse(raw));
        await fs.appendFile(DB,JSON.stringify(record)+'\n',{mode:0o600});
        return json(res,201,{ok:true});
      } catch(error) {return json(res,error instanceof SyntaxError||error.message==='Dados inválidos'?400:500,{error:'Não foi possível registrar'});}
    }
    if(req.method==='GET' && files.has(pathname)) {
      const file=files.get(pathname);
      try {const content=await fs.readFile(path.join(ROOT,file));res.writeHead(200,{'Content-Type':types[path.extname(file)]});return res.end(content);} catch {return json(res,404,{error:'Arquivo não encontrado'});}
    }
    return json(res,404,{error:'Não encontrado'});
  });
  server.listen(PORT,process.env.HOST||'127.0.0.1',()=>console.log(`Sport Match: http://localhost:${PORT}`));
}
(process.argv.includes('--export')?exportCsv():start()).catch(error=>{console.error(error);process.exitCode=1;});
