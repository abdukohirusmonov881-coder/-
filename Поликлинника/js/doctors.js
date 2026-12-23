const DOCTORS = [
  ['Фарзона Раҳимова', 'Терапевт', 8, 14],
  ['Далер Назаров', 'Кардиолог', 9, 15],
  ['Мадина Саидова', 'Педиатр', 8, 13],
  ['Рустам Каримов', 'Невролог', 12, 17],
  ['Нигина Юсупова', 'Офтальмолог', 9, 14],
  ['Фирдавс Ҳакимов', 'Стоматолог', 10, 16]
].map(([name, spec, from, to], id) => ({ id, name, spec, from, to }));
const timesOf = d => Array.from({ length: (d.to - d.from) * 2 }, (_, i) =>
  String(d.from + Math.floor(i / 2)).padStart(2, '0') + (i % 2 ? ':30' : ':00'));
const doctorCard = d => `<article class="card"><div class="ava">${d.name.split(' ').map(w => w[0]).join('')}</div>
  <h3>${d.name}</h3><p>${d.spec}<br>Пн–Сб, ${d.from}:00–${d.to}:00<br>Свободно сегодня: ${freeTimes(d, today()).slice(0, 3).join(', ') || 'нет'}</p>
  <button class="btn" data-book="${d.id}">Записаться</button></article>`;
