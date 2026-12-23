const iso = (shift = 0) => { const d = new Date(); d.setDate(d.getDate() + shift);
  return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, '0')).join('-'); };
const today = () => iso();
const STATUS = { waiting: 'Ожидает', done: 'Принят', cancelled: 'Отменена' };
let db = Store.load();
const persist = () => { if (!Store.save(db)) toast('Браузер не даёт сохранить данные'); };
const isBusy = (doctor, date, time, skip) => db.items.some(a =>
  a.id !== skip && a.doctor === doctor && a.date === date && a.time === time && a.status !== 'cancelled');
function freeTimes(d, date) {
  if (!date || date < today() || new Date(date + 'T12:00').getDay() === 0) return [];
  const now = new Date().toTimeString().slice(0, 5);
  return timesOf(d).filter(t => !isBusy(d.id, date, t) && (date > today() || t > now));
}
function addAppointment(data) {
  db = Store.load() || db;
  if (!freeTimes(DOCTORS[data.doctor], data.date).includes(data.time)) return null;
  const n = ++db.counter;
  const item = { ...data, id: n, number: 'Т-' + String(n).padStart(3, '0'), status: 'waiting' };
  db.items.push(item); persist(); return item;
}
if (!db) {
  db = { counter: 0, items: [] };
  ['Али Шарипов', 'Зарина Алиева', 'Бахтиёр Собиров', 'Малика Ҳасанова', 'Сорбон Олимов', 'Гулнора Аҳмадова'].forEach((name, i) => {
    const n = ++db.counter;
    db.items.push({ id: n, number: 'Т-00' + n, name, phone: '+99290000000' + i, doctor: i, date: iso(i < 4 ? 0 : 1), time: timesOf(DOCTORS[i])[2], status: i ? 'waiting' : 'done' });
  });
  Store.save(db);
}
