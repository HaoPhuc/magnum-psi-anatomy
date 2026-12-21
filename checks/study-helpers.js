// The assembled file must work without a server or a second checkout.
window.studyTest = {
  A: window.__app,
  by: id => document.getElementById(id),
  click: id => document.getElementById(id).click(),
  async settle() {
    await document.fonts.ready;
    const t = performance.now();
    do {
      await new Promise(resolve => requestAnimationFrame(resolve));
      if (performance.now() - t > 6000) throw Error('view did not settle');
    } while (!window.__app.still());
  }
};
