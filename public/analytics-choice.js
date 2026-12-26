// Asks visitors in Europe and the UK before Google Analytics counts them, and
// lets anyone change their answer from the "Analytics choice" footer button.
//
// Analytics runs in Cloudflare Zaraz on the server. Its blocking triggers read
// the ka_analytics cookie: "no" always blocks, and in the countries below
// anything but "yes" blocks. Keep COUNTRIES in step with the Zaraz trigger
// "Analytics: not yet allowed in Europe".
(function () {
  var COUNTRIES = ('AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE ' +
    'IS LI NO GB CH AX GF GP MQ RE YT MF GI GG JE IM XX T1').split(' ');
  var bar = null;
  var opener = null;

  function answer() {
    var match = /(?:^|; )ka_analytics=(yes|no)/.exec(document.cookie);
    return match ? match[1] : null;
  }

  function save(value) {
    var before = answer();
    document.cookie = 'ka_analytics=' + value + '; Path=/; Max-Age=15552000; SameSite=Lax; Secure';
    if (value === 'no') {
      ['cfz_google-analytics_v4', 'cfzs_google-analytics_v4'].forEach(function (name) {
        document.cookie = name + '=; Path=/; Max-Age=0; Secure';
        document.cookie = name + '=; Path=/; Domain=' + location.hostname + '; Max-Age=0; Secure';
      });
    }
    close();
    return before;
  }

  function close() {
    if (!bar) return;
    bar.remove();
    bar = null;
    document.body.style.paddingBottom = '';
    if (opener) opener.focus();
    opener = null;
  }

  function button(label, onClick) {
    var el = document.createElement('button');
    el.type = 'button';
    el.textContent = label;
    el.style.cssText = 'font:600 15px/1.2 system-ui,sans-serif;min-height:44px;padding:0 18px;border-radius:8px;' +
      'border:1px solid #fcd34d;background:#451a03;color:#fef3c7;cursor:pointer;flex:1 1 140px';
    el.addEventListener('click', onClick);
    return el;
  }

  function show() {
    if (bar) return;
    bar = document.createElement('div');
    bar.id = 'ka-analytics-choice';
    bar.setAttribute('role', 'region');
    bar.setAttribute('aria-label', 'Analytics choice');
    bar.style.cssText = 'position:fixed;left:0;right:0;bottom:0;z-index:60;background:#1c1917;color:#fef3c7;' +
      'border-top:2px solid #b45309;padding:16px;font:16px/1.45 system-ui,sans-serif;text-align:left';
    var inner = document.createElement('div');
    inner.style.cssText = 'max-width:960px;margin:0 auto;display:flex;flex-wrap:wrap;gap:12px 24px;align-items:center';
    var text = document.createElement('p');
    text.style.cssText = 'margin:0;flex:1 1 320px';
    text.append('May we count your visit with Google Analytics? What you write here is never included. ');
    var link = document.createElement('a');
    link.href = '/privacy/';
    link.textContent = 'Privacy policy';
    link.style.cssText = 'color:#fcd34d;text-decoration:underline';
    text.append(link);
    var buttons = document.createElement('div');
    buttons.style.cssText = 'display:flex;flex-wrap:wrap;gap:12px;flex:1 1 300px';
    buttons.append(
      button('No thanks', function () { save('no'); }),
      button('Allow analytics', function () {
        // Count the page they are on, which was held back until now.
        if (save('yes') !== 'yes' && asked && window.zaraz && window.zaraz.track) window.zaraz.track('Pageview');
      })
    );
    inner.append(text, buttons);
    bar.append(inner);
    var style = document.createElement('style');
    // An open form has its Save button where the bar sits, so the bar waits.
    style.textContent = '@media print{#ka-analytics-choice{display:none}}' +
      'body:has([aria-modal="true"]) #ka-analytics-choice{display:none}';
    bar.append(style);
    document.body.append(bar);
    document.body.style.paddingBottom = bar.offsetHeight + 'px';
  }

  var asked = false;

  document.addEventListener('click', function (event) {
    var target = event.target.closest && event.target.closest('[data-analytics-choice]');
    if (!target) return;
    show();
    opener = target;
    bar.querySelector('button').focus();
  });

  if (answer()) return;
  fetch('/cdn-cgi/trace')
    .then(function (response) { return response.text(); })
    .then(function (text) { return (/^loc=(\w+)$/m.exec(text) || [])[1]; })
    .catch(function () { return undefined; })
    .then(function (country) {
      // Unknown places are asked too.
      if (country && COUNTRIES.indexOf(country) === -1) return;
      asked = true;
      show();
    });
})();
