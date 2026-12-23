// Единственный слой доступа к данным: для сервера замените эти методы на fetch()
const Store = {
  key: 'clinic.v1',
  load() {
    try { const d = JSON.parse(localStorage.getItem(this.key)); if (d && Array.isArray(d.items)) return d; } catch (e) {}
    return null;
  },
  save(data) {
    try { localStorage.setItem(this.key, JSON.stringify(data)); return true; } catch (e) { return false; }
  }
};
