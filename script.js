'use strict';
// Cole aqui a URL pública do aplicativo da Web do Google Apps Script, terminada em /exec.
const apiUrl = 'https://script.google.com/macros/s/AKfycbxGOwab-UPGuGfbbmRBc6nOBQxmKaD9_4EmrsXbcAfzquaSGfJ2dihQHSzxDJoMfX2www/exec';
const apiConfigured = /^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(apiUrl);
const sports = ['Futebol', 'Vôlei', 'Basquete', 'Tênis', 'Futsal', 'Beach tennis', 'Tênis de mesa', 'Corrida', 'Ciclismo', 'Skate', 'Handebol', 'Outros'];
const icons = [
  '<circle cx="20" cy="20" r="15"/><path d="m20 13 6 4-2 7h-8l-2-7 6-4Zm0 0V5m6 12 8-3m-10 10 5 8m-13-8-5 8m3-15-8-3"/>',
  '<circle cx="20" cy="20" r="15"/><path d="M20 5c-7 8-7 15 0 15s14 5 14 7M7 13c12-2 17 2 17 9s-3 11-6 13M7 27c6-9 13-7 17-7s8-5 9-9"/>',
  '<circle cx="20" cy="20" r="15"/><path d="M5 20h30M20 5v30M9 10c14 5 14 15 0 20m22-20c-14 5-14 15 0 20"/>',
  '<circle cx="25" cy="15" r="10"/><path d="m18 22-12 12m0-4 4 4M18 10l12 12m-15-7 9 9m-3-15 9 9m-11 4 13-12"/>'
];
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const storageKey = 'sportMatchValidationV1';
const interestDialog = $('#interestDialog');
const privacyDialog = $('#privacyDialog');
const interestForm = $('#interestForm');
let currentProfile = 'athlete';
let lastTrigger;
let sportsIndex = 0;
const priceOptions = {
  athlete: [['0','Não pagaria'],['5','R$ 5'],['10','R$ 10'],['15','R$ 15'],['20','R$ 20'],['other','Outro valor'],['unsure','Ainda não sei']],
  partner: [['0','Não pagaria'],['20','R$ 20'],['40','R$ 40'],['60','R$ 60'],['100','R$ 100'],['other','Outro valor'],['unsure','Ainda não sei']]
};
$('#storageMode').textContent = apiConfigured
  ? 'Pesquisa acadêmica — envio ao Google Planilhas.'
  : 'Coleta temporariamente indisponível: integração ainda não configurada.';
// Mantém a exportação apenas para recuperar respostas antigas deste navegador.
try {
  $('#demoTools').hidden = localRecords().length === 0;
} catch {
  $('#demoTools').hidden = true;
}
function renderSports() {
  const list = $('#sportsList');
  list.replaceChildren();
  sports.slice(sportsIndex*4, sportsIndex*4+4).forEach((sport, index) => {
    const button = document.createElement('button');
    button.type = 'button'; button.className = 'sport';
    button.innerHTML = `<svg viewBox="0 0 40 40" aria-hidden="true">${icons[(sportsIndex*4+index)%icons.length]}</svg>`;
    const label = document.createElement('span'); label.textContent = sport; button.append(label);
    button.addEventListener('click', () => openInterest('athlete', button, sport));
    list.append(button);
  });
  $('#sportsPage').textContent = `${sportsIndex+1} de ${Math.ceil(sports.length/4)}`;
  $('#prevSport').disabled = sportsIndex === 0;
  $('#nextSport').disabled = sportsIndex === Math.ceil(sports.length/4)-1;
}
$('#prevSport').addEventListener('click', () => { sportsIndex--; renderSports(); });
$('#nextSport').addEventListener('click', () => { sportsIndex++; renderSports(); });
renderSports();
function inputField(label, name, type='text', required=true, extra='') {
  return `<label class="field">${label}${required?'':' <span>(opcional)</span>'}<input name="${name}" type="${type}" ${required?'required':''} ${extra}></label>`;
}
function sportField() {
  return `<label class="field">Modalidade esportiva principal<select name="sport" required><option value="">Selecione uma modalidade</option>${sports.map(sport => `<option>${sport}</option>`).join('')}</select></label>`;
}
function showStatus(form, message, isError=false) {
  const status = $('.form-status', form); status.textContent = message; status.classList.toggle('error', isError);
}
function openInterest(profile, trigger, sport='') {
  currentProfile = profile; lastTrigger = trigger;
  interestForm.reset(); showStatus(interestForm, '');
  const partner = profile === 'partner';
  $('#dialogTitle').textContent = partner ? 'Faça parceria com a gente' : 'Conte-nos mais sobre você';
  $('#dialogDescription').textContent = partner ? 'Deixe os dados do seu estabelecimento para avaliarmos possíveis parcerias de divulgação.' : 'Queremos conhecer seu perfil esportivo e poder avisar você sobre futuras etapas do projeto.';
  $('#interestFields').innerHTML = inputField(partner?'Nome do responsável':'Nome', 'name', 'text', true, 'autocomplete="name" maxlength="120"') +
    (partner ? inputField('Nome do estabelecimento','venue','text',true,'autocomplete="organization" maxlength="160"') : '') +
    inputField('E-mail','email','email',true,'autocomplete="email" maxlength="160"') +
    inputField('Telefone / WhatsApp','phone','tel',false,'autocomplete="tel" maxlength="30" placeholder="(00) 00000-0000"') +
    inputField('Cidade / UF','city','text',true,'maxlength="100" placeholder="Ex.: Diamantina / MG"') + sportField() +
    (partner ? '<label class="field">Tipo de espaço<select name="venueType" required><option value="">Selecione</option><option>Quadra / arena privada</option><option>Clube</option><option>Ginásio</option><option>Outro espaço esportivo</option></select></label>' : '<label class="field">Frequência de prática <span>(opcional)</span><select name="frequency"><option value="">Selecione</option><option>Diariamente</option><option>Semanalmente</option><option>Mensalmente</option><option>Raramente</option><option>Ainda não pratico</option></select></label>');
  if (sport) $('[name="sport"]', interestForm).value = sport;
  $('#dialogMode').textContent = apiConfigured
    ? 'Os dados serão enviados à planilha privada da equipe acadêmica.'
    : 'A coleta está indisponível no momento. Nenhum dado será registrado.';
  interestDialog.showModal();
}
$$('[data-open]').forEach(button => button.addEventListener('click', () => openInterest(button.dataset.open, button)));
$$('[data-close]').forEach(button => button.addEventListener('click', () => button.closest('dialog').close()));
interestDialog.addEventListener('close', () => lastTrigger?.focus());
$('#privacyButton').addEventListener('click', () => privacyDialog.showModal());
$('#privacyInForm').addEventListener('click', () => privacyDialog.showModal());
for (const dialog of [interestDialog, privacyDialog]) dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
function localRecords() { return JSON.parse(localStorage.getItem(storageKey) || '[]'); }
async function saveRecord(record) {
  if (!apiConfigured) {
    throw new Error('Coleta indisponível: a equipe ainda precisa configurar a integração com o Google Planilhas.');
  }
  let response;
  try {
    response = await fetch(apiUrl, {
      method: 'POST',
      headers: {'Content-Type': 'text/plain;charset=UTF-8'},
      redirect: 'follow',
      credentials: 'omit',
      body: JSON.stringify(record)
    });
  } catch {
    throw new Error('Não foi possível confirmar o envio. A resposta pode ter sido recebida; evite envios repetidos.');
  }
  if (!response.ok) {
    throw new Error('Não foi possível confirmar o envio (HTTP ' + response.status + ').');
  }
  let result;
  try {
    result = await response.json();
  } catch {
    throw new Error('O servidor não retornou uma confirmação válida. Verifique a implantação do Apps Script.');
  }
  if (result?.success !== true) {
    throw new Error('O servidor não confirmou o registro. Entre em contato com a equipe.');
  }
}
async function submitRecord(form, record) {
  const button = $('button[type="submit"]', form);
  if (button.disabled) return;
  button.disabled = true;
  showStatus(form, 'Enviando resposta…');
  try {
    await saveRecord(record);
    form.reset();
    if (form.dataset.price) toggleOther(form);
    showStatus(form, 'Resposta registrada. Obrigado por participar!');
  } catch (error) {
    showStatus(form, error.message || 'Não foi possível confirmar o registro.', true);
  } finally {
    button.disabled = false;
  }
}
interestForm.addEventListener('submit', event => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(interestForm));
  data.consent = data.consent === 'on';
  if (!data.consent) return;
  if (!data.name.trim() || !data.city.trim() || (currentProfile === 'partner' && !data.venue.trim())) { showStatus(interestForm, 'Preencha os campos obrigatórios com informações válidas.', true); return; }
  submitRecord(interestForm, {kind:'interest', profile:currentProfile, data});
});
function toggleOther(form) {
  const other = $('[name="otherPrice"]', form);
  const visible = $('[name="price"]:checked', form)?.value === 'other';
  other.closest('label').hidden = !visible; other.disabled = !visible; other.required = visible;
  if (!visible) other.value = '';
}
$$('[data-price]').forEach(form => {
  const profile = form.dataset.price;
  const options = $('[data-options]', form);
  for (const [value, label] of priceOptions[profile]) {
    const wrapper = document.createElement('label'); wrapper.className = 'option';
    const input = document.createElement('input'); input.type='radio'; input.name='price'; input.value=value; input.required=true;
    wrapper.append(input, document.createTextNode(label)); options.append(wrapper);
  }
  form.addEventListener('change', () => toggleOther(form));
  form.addEventListener('submit', event => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(form));
    const maxMonthly = data.price === 'unsure' ? null : Number(data.price === 'other' ? data.otherPrice : data.price);
    submitRecord(form, {kind:'price', profile, data:{answer:data.price, maxMonthly, benefit:data.benefit}});
  });
});
const columns = ['createdAt','kind','profile','name','venue','email','phone','city','sport','frequency','venueType','consent','answer','maxMonthly','benefit'];
function csvCell(value) {
  let str = String(value ?? '');
  if (/^[\s]*[=+@-]/.test(str)) str = "'" + str;
  return '"' + str.replaceAll('"','""') + '"';
}
$('#exportDemo').addEventListener('click', () => {
  try {
    const rows = localRecords().map(record => ({...record, ...record.data}));
    const csv = '\uFEFF' + [columns.join(';'), ...rows.map(row => columns.map(col => csvCell(row[col])).join(';'))].join('\r\n');
    const url = URL.createObjectURL(new Blob([csv], {type:'text/csv;charset=utf-8'}));
    const anchor = document.createElement('a'); anchor.href=url; anchor.download='sport-match-testes.csv'; anchor.click(); setTimeout(() => URL.revokeObjectURL(url),1000);
  } catch { $('#storageMode').textContent = 'Não foi possível exportar os registros locais.'; }
});
$('#clearDemo').addEventListener('click', () => {
  if (confirm('Apagar todas as respostas de teste deste navegador?')) {
    try { localStorage.removeItem(storageKey); $('#demoTools').hidden = true; }
    catch { $('#storageMode').textContent = 'Não foi possível apagar os registros locais.'; }
  }
});
