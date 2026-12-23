const $ = s => document.querySelector(s);
const form = $('#form'), field = n => form.elements[n];
let toastTimer;
function toast(text) { $('#toast').textContent = text; $('#toast').classList.add('on'); clearTimeout(toastTimer); toastTimer = setTimeout(() => $('#toast').classList.remove('on'), 3000); }
function modal(html, onYes) {
  const m = $('#modal'); $('#modalBody').innerHTML = html; $('#yes').hidden = !onYes; m.returnValue = '';
  m.onclose = () => { if (m.returnValue === 'yes' && onYes) onYes(); }; m.showModal();
}
const option = (v, t) => `<option value="${v}">${t}</option>`;
function fillDoctors() { field('doctor').innerHTML = DOCTORS.filter(d => d.spec === field('spec').value).map(d => option(d.id, d.name)).join(''); renderSlots(); }
function renderSlots() {
  const picked = form.querySelector('[name=time]:checked')?.value;
  $('#slots').innerHTML = freeTimes(DOCTORS[field('doctor').value], field('date').value).map(t =>
    `<label><input type="radio" name="time" value="${t}" ${t === picked ? 'checked' : ''}><span>${t}</span></label>`).join('') || 'Нет свободного времени. Выберите другую дату (воскресенье выходной).';
}
function render() {
  const q = $('#search').value.trim().toLowerCase();
  const cards = DOCTORS.filter(d => (d.name + d.spec).toLowerCase().includes(q)).map(doctorCard).join('') || '<p>Врач не найден. Измените запрос.</p>';
  $('#homeDocs').innerHTML = $('#allDocs').innerHTML = cards;
  $('#free').textContent = DOCTORS.reduce((s, d) => s + freeTimes(d, today()).length, 0);
  $('#myList').innerHTML = db.items.filter(a => a.mine).map(a => `<article class="card"><div class="num">${a.number}</div>
    <b>${esc(a.name)}</b><p>${DOCTORS[a.doctor].name}, ${DOCTORS[a.doctor].spec}<br>${a.date} в ${a.time}<br>Статус: ${STATUS[a.status]}</p>
    ${a.status === 'waiting' ? `<button class="btn ghost" data-cancel="${a.id}">Отменить запись</button>` : ''}</article>`).join('') || '<p>Записей пока нет. <a class="btn" href="#book">Записаться</a></p>';
  renderSlots(); renderAdmin();
}
function route() {
  const id = ['home', 'doctors', 'book', 'my', 'admin'].includes(location.hash.slice(1)) ? location.hash.slice(1) : 'home';
  document.querySelectorAll('section').forEach(s => s.classList.toggle('on', s.id === id));
  document.querySelectorAll('nav a').forEach(a => a.classList.toggle('on', a.hash === '#' + id));
  render(); window.scrollTo(0, 0);
}
form.onsubmit = e => {
  e.preventDefault();
  const name = field('name').value.trim(), phone = field('phone').value.replace(/[\s()-]/g, '');
  const time = form.querySelector('[name=time]:checked')?.value;
  const error = !/^\p{L}[\p{L}'’-]+(\s+\p{L}[\p{L}'’-]+)+$/u.test(name) ? 'Введите имя и фамилию буквами.'
    : !/^\+992\d{9}$/.test(phone) ? 'Телефон: +992 и ещё 9 цифр.' : !time ? 'Выберите дату и свободное время.' : '';
  $('#error').textContent = error; if (error) return;
  const a = addAppointment({ name, phone, doctor: +field('doctor').value, date: field('date').value, time, mine: true });
  if (!a) { $('#error').textContent = 'Это время уже занято. Выберите другое.'; return renderSlots(); }
  form.reset(); field('date').value = today(); fillDoctors(); render(); toast('Вы записаны');
  modal(`<h2>Ваш талон</h2><div class="num">${a.number}</div><p>${esc(a.name)}, ${esc(a.phone)}<br>${DOCTORS[a.doctor].name}, ${DOCTORS[a.doctor].spec}<br>${a.date} в ${a.time}</p>`);
};
document.addEventListener('click', e => {
  const { book, cancel, del } = e.target.dataset;
  if (book !== undefined) { field('spec').value = DOCTORS[book].spec; fillDoctors(); location.hash = 'book'; }
  if (cancel) modal('<p>Отменить эту запись?</p>', () => { db.items.find(a => a.id === +cancel).status = 'cancelled'; persist(); render(); toast('Запись отменена'); });
  if (del) modal('<p>Удалить запись без возможности восстановления?</p>', () => { db.items = db.items.filter(a => a.id !== +del); persist(); render(); toast('Запись удалена'); });
});
document.addEventListener('change', e => {
  const id = +e.target.dataset.status; if (!id) return;
  const a = db.items.find(x => x.id === id);
  if (e.target.value !== 'cancelled' && isBusy(a.doctor, a.date, a.time, id)) toast('Это время уже занято другим пациентом');
  else { a.status = e.target.value; persist(); toast('Статус изменён'); }
  render();
});
field('spec').innerHTML = [...new Set(DOCTORS.map(d => d.spec))].map(s => option(s, s)).join('');
$('#fDoc').innerHTML = option('', 'Все врачи') + DOCTORS.map(d => option(d.id, d.name)).join('');
field('date').min = field('date').value = today(); field('date').max = iso(30);
field('spec').onchange = fillDoctors; field('doctor').onchange = field('date').onchange = renderSlots;
$('#search').oninput = () => { if (!['#home', '#doctors'].includes(location.hash)) location.hash = 'doctors'; render(); };
$('#fText').oninput = $('#fDate').onchange = $('#fDoc').onchange = renderAdmin;
window.onhashchange = route; window.onstorage = () => { db = Store.load() || db; render(); };
fillDoctors(); route();
