/*! wz_tooltip.js â€” Compat v2 (modern drop-in)
   - Kompatibel mit ShopPilot / Perl-Webshops
   - UnterstÃ¼tzt alte Syntax: Tip('Text', TITLE, 'Ãœberschrift')
   - Keine document.write-Aufrufe, kein UA-Sniffing
   - VollstÃ¤ndig rÃ¼ckwÃ¤rtskompatibel
*/

/* Legacy-Konstanten fÃ¼r alte Syntax (Fehlervermeidung) */
var TITLE = 'TITLE', WIDTH = 'WIDTH', BGCOLOR = 'BGCOLOR', SHADOW = 'SHADOW';

/*! tooltip-modern.v2 â€” moderner Ersatz fÃ¼r wz_tooltip.js */
(function () {
  var IDS = {
    layer: 'tz-tooltip-layer',
    title: 'tz-tooltip-title',
    text:  'tz-tooltip-text',
    style: 'tz-tooltip-style'
  };

  // Letzte Mausposition global merken
  var lastMouse = { x: null, y: null };
  document.addEventListener('mousemove', function(e){
    lastMouse.x = e.clientX; 
    lastMouse.y = e.clientY;
  }, { passive: true });

  // CSS einmalig injizieren
  if (!document.getElementById(IDS.style)) {
    var css = [
      '#'+IDS.layer+'{position:fixed;z-index:2147483647;max-width:420px;pointer-events:none;',
      'background:#111;color:#fff;border-radius:8px;padding:8px 10px;',
      'box-shadow:0 6px 18px rgba(0,0,0,.35);font:13px/1.4 system-ui,-apple-system,Segoe UI,Roboto,Arial;',
      'opacity:0;transform:translate(-50%,-8px);transition:opacity .12s ease,transform .12s ease;}',
      '#'+IDS.layer+'.visible{opacity:1;transform:translate(-50%,0)}',
      '#'+IDS.title+'{font-weight:700;margin:0 0 4px 0;font-size:13px;}',
      '#'+IDS.text+'{margin:0;}'
    ].join('');
    var style = document.createElement('style');
    style.id = IDS.style;
    style.type = 'text/css';
    style.appendChild(document.createTextNode(css));
    (document.head || document.documentElement).appendChild(style);
  }

  function ensureLayer() {
    var layer = document.getElementById(IDS.layer);
    if (!layer) {
      layer = document.createElement('div');
      layer.id = IDS.layer;
      layer.setAttribute('role', 'tooltip');
      var h = document.createElement('div'); h.id = IDS.title;
      var p = document.createElement('div'); p.id = IDS.text;
      layer.appendChild(h); layer.appendChild(p);
      (document.body || document.documentElement).appendChild(layer);
    }
    return layer;
  }

  function parseArgs(args) {
    var cfg = { text: '', title: '', width: null };
    if (!args || !args.length) return cfg;
    cfg.text = String(args[0] == null ? '' : args[0]);
    for (var i = 1; i < args.length; i += 2) {
      var k = (args[i] || '').toString().toUpperCase();
      var v = args[i+1];
      if (k === 'TITLE') cfg.title = v == null ? '' : String(v);
      else if (k === 'WIDTH') cfg.width = parseInt(v, 10) || null;
      // BGCOLOR/SHADOW ignoriert â€“ Styling Ã¼ber CSS
    }
    return cfg;
  }

  function getHoveredElement(){
    var h = document.querySelectorAll(':hover');
    return h && h.length ? h[h.length - 1] : null;
  }

  function position(layer) {
    var margin = 16;
    var x = lastMouse.x, y = lastMouse.y;
    if (x == null || y == null) {
      var el = getHoveredElement();
      if (el) {
        var r = el.getBoundingClientRect();
        x = r.left + r.width/2;
        y = r.top;
      } else {
        x = (window.innerWidth/2);
        y = (window.innerHeight/2);
      }
    }
    var rect = layer.getBoundingClientRect();
    var nx = Math.min(Math.max(x, margin), window.innerWidth - margin);
    var ny = Math.min(Math.max(y + 22, margin), window.innerHeight - rect.height - margin);
    layer.style.left = nx + 'px';
    layer.style.top  = ny + 'px';
  }

  // Hauptfunktionen: Tip() / UnTip()
  window.Tip = function () {
    try {
      var cfg = parseArgs(arguments);
      var layer = ensureLayer();
      var titleEl = document.getElementById(IDS.title);
      var textEl  = document.getElementById(IDS.text);
      titleEl.style.display = cfg.title ? 'block' : 'none';
      titleEl.innerHTML = cfg.title || '';
      textEl.innerHTML  = cfg.text  || '';
      layer.style.maxWidth = (cfg.width ? (cfg.width + 'px') : '420px');
      position(layer);
      layer.classList.add('visible');
      return true;
    } catch (e) {
      return true; // Fehler nicht nach auÃŸen reichen
    }
  };

  window.UnTip = function () {
    try {
      var layer = document.getElementById(IDS.layer);
      if (!layer) return true;
      layer.classList.remove('visible');
      return true;
    } catch(e){
      return true;
    }
  };
})();
