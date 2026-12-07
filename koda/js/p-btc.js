// 10 · BTC Tracker — the BTC 15-minute recorder, embedded from btc.html
K.register({
  id: 'btc', title: 'BTC Tracker', cls: 'btc',
  init(el) {
    el.style.background = '#121419';
    const f = K.h('iframe', { src: 'btc.html', title: 'BTC 15-minute recorder', style: 'border:0;width:100%;height:100%;display:block' });
    el.appendChild(f);
    return () => {};
  }
});
