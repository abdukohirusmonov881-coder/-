const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const bars = (title, rows) => { const max = Math.max(1, ...rows.map(r => r[1]));
  return `<div class="card"><h3>${title}</h3>${rows.map(([l, v]) => `<div class="bar"><span>${l}</span><div><i style="display:block;width:${v / max * 100}%"></i></div><b>${v}</b></div>`).join('')}</div>`; };
function renderAdmin() {
  const all = db.items, count = f => all.filter(f).length;
  $('#stats').innerHTML = [['Пациентов', new Set(all.map(a => a.phone)).size], ['Записей на сегодня', count(a => a.date === today() && a.status !== 'cancelled')], ['Ожидают', count(a => a.status === 'waiting')]]
    .map(([l, v]) => `<div class="card">${l}<div class="num">${v}</div></div>`).join('');
  $('#charts').innerHTML = bars('По врачам', DOCTORS.map(d => [d.spec, count(a => a.doctor === d.id && a.status !== 'cancelled')]))
    + bars('По статусам', Object.entries(STATUS).map(([k, l]) => [l, count(a => a.status === k)]));
  const q = $('#fText').value.trim().toLowerCase(), date = $('#fDate').value, doc = $('#fDoc').value;
  $('#slotMap').innerHTML = date && doc !== '' ? timesOf(DOCTORS[doc]).map(t => {
    const busy = isBusy(+doc, date, t); return `<span class="slot ${busy ? 'busy' : ''}">${t} ${busy ? 'занято' : freeTimes(DOCTORS[doc], date).includes(t) ? 'свободно' : 'недоступно'}</span>`; }).join('')
    : '<p>Выберите дату и врача, чтобы увидеть свободные и занятые слоты.</p>';
  const rows = all.filter(a => (a.name + a.phone).toLowerCase().includes(q) && (!date || a.date === date) && (doc === '' || a.doctor === +doc))
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  $('#table').innerHTML = '<tr><th>№</th><th>Пациент</th><th>Врач</th><th>Дата и время</th><th>Статус</th><th></th></tr>' + (rows.map(a =>
    `<tr><td>${esc(a.number)}</td><td>${esc(a.name)}<br>${esc(a.phone)}</td><td>${DOCTORS[a.doctor].name}</td><td>${a.date} ${a.time}</td>
    <td><select data-status="${a.id}">${Object.entries(STATUS).map(([k, l]) => `<option value="${k}" ${k === a.status ? 'selected' : ''}>${l}</option>`).join('')}</select></td>
    <td><button class="btn ghost" data-del="${a.id}">Удалить</button></td></tr>`).join('') || '<tr><td colspan="6">Записей не найдено. Измените фильтры.</td></tr>');
}
