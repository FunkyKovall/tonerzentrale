if (typeof (Method) == 'undefined') {
  Method = {
  };
}
if (typeof (Method['bind']) == 'undefined') {
  Method.bind = function (method, object) {
    return function () {
      method.apply(object, arguments);
    }
  };
}
if (typeof (HTTP) == 'undefined') {
  HTTP = {
  };
}
if (typeof (HTTP.Request) == 'undefined') {
  HTTP.Request = function (options) {
    if (!options) options = {
    };
    this.options = {
    };
    for (var i in options) {
      this.setOption(i, options[i]);
    }
    if (this.getOption('method') == undefined) {
      this.setOption('method', 'post');
    }
    if (this.getOption('asynchronous') == undefined) {
      this.setOption('asynchronous', true);
    }
    if (this.getOption('parameters') == undefined) {
      this.setOption('parameters', '');
    }
    if (this.getOption('transport') == undefined) {
      this.setOption('transport', HTTP.Request.Transport);
    }
    if (this.getOption('uri')) this.request();
  };
  HTTP.Request.EventNames = [
    'uninitialized',
    'loading',
    'loaded',
    'interactive',
    'complete'
  ];
  HTTP.Request.prototype.getOption = function (name) {
    if (typeof (name) != 'string') {
      return;
    }
    return this.options[name.toLowerCase()];
  };
  HTTP.Request.prototype.setOption = function (name, value) {
    if (typeof (name) != 'string') {
      return;
    }
    name = name.toLowerCase();
    this.options[name] = value;
    if (name == 'method') {
      if (!(this.options.method == 'get' || this.options.method == 'post' || this.options.method == 'head')) {
        this.options.method = 'post';
      }
    }
    if (name == 'transport') {
      if (typeof (value) != 'function') {
        this.options.transport = HTTP.Request.Transport;
      }
    }
  };
  HTTP.Request.prototype.request = function (uri) {
    if (!uri) uri = this.getOption('uri');
    if (!uri) return;
    var parameters = this.getOption('parameters');
    if (parameters.length > 0) parameters += '&_=';
    var method = this.getOption('method');
    if (method == 'get') {
      uri += '?' + parameters;
    }
    this.transport = new (this.getOption('transport'))();
    var async = this.getOption('asynchronous');
    this.transport.open(method, uri, async);
    if (async) {
      this.transport.onreadystatechange = Method.bind(this.onStateChange, this);
      setTimeout(Method.bind(function () {
        this.respondToReadyState(1)
      }, this), 10);
    }
    this.setRequestHeaders();
    if (method == 'post') {
      var body = this.getOption('postbody');
      if (!body) body = parameters;
      this.transport.send(body);
    } else {
      this.transport.send(null);
    }
  };
  HTTP.Request.prototype.setRequestHeaders = function () {
    this.transport.setRequestHeader('X-Requested-With', 'HTTP.Request');
    this.transport.setRequestHeader('X-HTTP-Request-Version', HTTP.Request.VERSION);
    if (this.getOption('method') == 'post') {
      this.transport.setRequestHeader('Content-type', 'plain/text');
    }
  };
  HTTP.Request.prototype.isSuccess = function () {
    return this.transport.status == undefined || this.transport.status == 0 || (this.transport.status >= 200 && this.transport.status < 300);
  };
  HTTP.Request.prototype.onStateChange = function () {
    var readyState = this.transport.readyState;
    if (readyState != 1) {
      this.respondToReadyState(this.transport.readyState);
    }
  };
  HTTP.Request.prototype.respondToReadyState = function (readyState) {
    var event = HTTP.Request.EventNames[readyState];
    if (event == 'complete') {
      var func = this.getOption('on' + this.transport.status);
      if (!func) {
        if (this.isSuccess()) {
          func = this.getOption('onsuccess');
        } else {
          func = this.getOption('onfailure');
        }
      }
      if (func) {
        (func)(this.transport);
      }
    }
    if (this.getOption('on' + event)) (this.getOption('on' + event))(this.transport);
    if (event == 'complete') {
      this.transport.onreadystatechange = function () {
      };
    }
  };
  HTTP.Request.VERSION = 0.03;
}
if (typeof (HTTP.Request.Transport) == 'undefined') {
  if (window.XMLHttpRequest) {
    HTTP.Request.Transport = window.XMLHttpRequest;
  } else if (window.ActiveXObject && window.clipboardData) {
    var msxmls = new Array('Msxml2.XMLHTTP.5.0', 'Msxml2.XMLHTTP.4.0', 'Msxml2.XMLHTTP.3.0', 'Msxml2.XMLHTTP', 'Microsoft.XMLHTTP');
    for (var i = 0; i < msxmls.length; i++) {
      try {
        new ActiveXObject(msxmls[i]);
        HTTP.Request.Transport = function () {
          return new ActiveXObject(msxmls[i]);
        };
        break;
      } catch (e) {
      }
    }
  }
  if (typeof (HTTP.Request.Transport) == 'undefined') {
  }
  if (typeof (HTTP.Request.Transport) == 'undefined') {
    throw new Error('Unable to locate XMLHttpRequest or other HTTP transport mechanism');
  }
}
function intoCart(path, pgid, session, itemid, descr) {

  if (itemid) {
    var info = document.querySelector(".articleIntoCardBox-" + itemid + " .movedToCartInfo");
    var cartImage = document.querySelector(".articleIntoCardBox-" + itemid + " .cartImage");

    if (info) {
      info.style.opacity = 1;
    }

    if (cartImage) {
      cartImage.src = "../images/other/warenkorb_check.gif";
    }
  }

  var id = 'a__' + itemid;
  var anz = document.getElementById(id).value;
  if (!anz) {
    anz = 1;
  }
  var url = path + '?placecart' + pgid + '!0,' + session;
  try {
    req = new HTTP.Request({
      uri: url,
      postbody: 'a__' + itemid + '=' + anz,
      onSuccess: function (trans) {
        printCart(path, session);
      }
    });
  } catch (e) {
    return;
  }
}
function intoFav(path, pgid, session, itemid) {
  var date = new Date();
  var id = 'a__' + itemid;
  var url = path + '?favaddsearch' + pgid + ':00010000!0,' + session + ',' + itemid + ',0,' + date.getTime();
  try {
    req = new HTTP.Request({
      uri: url,
      postbody: itemid,
      onSuccess: function (trans) {
        ajaxShowFav(itemid);
      }
    });
  } catch (e) {
    return;
  }
}
function printCart(path, session) {
  try {
    req = new HTTP.Request({
      uri: path + '?show1200114983,' + session,
      postbody: session,
      onSuccess: function (trans) {
        ajaxShowWk('<p style="text-align: left; color: black; font-weight: bold;">Schnellansicht Warenkorb</p>' + trans.responseText);
      }
    });
  } catch (e) {
    return;
  }
}
if (!this.JSON) {
  this.JSON = {
  };
}
(function () {
  'use strict';
  function f(n) {
    return n < 10 ? '0' + n : n;
  }
  if (typeof Date.prototype.toJSON !== 'function') {
    Date.prototype.toJSON = function (key) {
      return isFinite(this.valueOf()) ? this.getUTCFullYear() + '-' + f(this.getUTCMonth() + 1) + '-' + f(this.getUTCDate()) + 'T' + f(this.getUTCHours()) + ':' + f(this.getUTCMinutes()) + ':' + f(this.getUTCSeconds()) + 'Z' : null;
    };
    String.prototype.toJSON = Number.prototype.toJSON = Boolean.prototype.toJSON = function (key) {
      return this.valueOf();
    };
  }
  var cx = /[\u0000\u00ad\u0600-\u0604\u070f\u17b4\u17b5\u200c-\u200f\u2028-\u202f\u2060-\u206f\ufeff\ufff0-\uffff]/g,
    escapable = /[\\\"\x00-\x1f\x7f-\x9f\u00ad\u0600-\u0604\u070f\u17b4\u17b5\u200c-\u200f\u2028-\u202f\u2060-\u206f\ufeff\ufff0-\uffff]/g,
    gap,
    indent,
    meta = {
      '': '\\b',
      '\t': '\\t',
      '\n': '\\n',
      '\f': '\\f',
      '\r': '\\r',
      '"': '\\"',
      '\\': '\\\\'
    },
    rep;
  function quote(string) {
    escapable.lastIndex = 0;
    return escapable.test(string) ? '"' + string.replace(escapable, function (a) {
      var c = meta[a];
      return typeof c === 'string' ? c : '\\u' + ('0000' + a.charCodeAt(0).toString(16)).slice(- 4);
    }) + '"' : '"' + string + '"';
  }
  function str(key, holder) {
    var i,
      k,
      v,
      length,
      mind = gap,
      partial,
      value = holder[key];
    if (value && typeof value === 'object' && typeof value.toJSON === 'function') {
      value = value.toJSON(key);
    }
    if (typeof rep === 'function') {
      value = rep.call(holder, key, value);
    }
    switch (typeof value) {
      case 'string':
        return quote(value);
      case 'number':
        return isFinite(value) ? String(value) : 'null';
      case 'boolean':
      case 'null':
        return String(value);
      case 'object':
        if (!value) {
          return 'null';
        }
        gap += indent;
        partial = [
        ];
        if (Object.prototype.toString.apply(value) === '[object Array]') {
          length = value.length;
          for (i = 0; i < length; i += 1) {
            partial[i] = str(i, value) || 'null';
          }
          v = partial.length === 0 ? '[]' : gap ? '[\n' + gap + partial.join(',\n' + gap) + '\n' + mind + ']' : '[' + partial.join(',') + ']';
          gap = mind;
          return v;
        }
        if (rep && typeof rep === 'object') {
          length = rep.length;
          for (i = 0; i < length; i += 1) {
            k = rep[i];
            if (typeof k === 'string') {
              v = str(k, value);
              if (v) {
                partial.push(quote(k) + (gap ? ': ' : ':') + v);
              }
            }
          }
        } else {
          for (k in value) {
            if (Object.hasOwnProperty.call(value, k)) {
              v = str(k, value);
              if (v) {
                partial.push(quote(k) + (gap ? ': ' : ':') + v);
              }
            }
          }
        }
        v = partial.length === 0 ? '{}' : gap ? '{\n' + gap + partial.join(',\n' + gap) + '\n' + mind + '}' : '{' + partial.join(',') + '}';
        gap = mind;
        return v;
    }
  }
  if (typeof JSON.stringify !== 'function') {
    JSON.stringify = function (value, replacer, space) {
      var i;
      gap = '';
      indent = '';
      if (typeof space === 'number') {
        for (i = 0; i < space; i += 1) {
          indent += ' ';
        }
      } else if (typeof space === 'string') {
        indent = space;
      }
      rep = replacer;
      if (replacer && typeof replacer !== 'function' && (typeof replacer !== 'object' || typeof replacer.length !== 'number')) {
        throw new Error('JSON.stringify');
      }
      return str('', {
        '': value
      });
    };
  }
  if (typeof JSON.parse !== 'function') {
    JSON.parse = function (text, reviver) {
      var j;
      function walk(holder, key) {
        var k,
          v,
          value = holder[key];
        if (value && typeof value === 'object') {
          for (k in value) {
            if (Object.hasOwnProperty.call(value, k)) {
              v = walk(value, k);
              if (v !== undefined) {
                value[k] = v;
              } else {
                delete value[k];
              }
            }
          }
        }
        return reviver.call(holder, key, value);
      }
      text = String(text);
      cx.lastIndex = 0;
      if (cx.test(text)) {
        text = text.replace(cx, function (a) {
          return '\\u' + ('0000' + a.charCodeAt(0).toString(16)).slice(- 4);
        });
      }
      if (/^[\],:{}\s]*$/.test(text.replace(/\\(?:["\\\/bfnrt]|u[0-9a-fA-F]{4})/g, '@').replace(/"[^"\\\n\r]*"|true|false|null|-?\d+(?:\.\d*)?(?:[eE][+\-]?\d+)?/g, ']').replace(/(?:^|:|,)(?:\s*\[)+/g, ''))) {
        j = eval('(' + text + ')');
        return typeof reviver === 'function' ? walk({
          '': j
        }, '') : j;
      }
      throw new SyntaxError('JSON.parse');
    };
  }
}());
function selectType() {
  "use strict";
  var element = document.getElementById("catselect");
  var val = element.options[element.selectedIndex].value;
  if (val === 'Alle_Typen_anzeigen') {
    $('.printercatboxes').css('display', 'block');
  }
  else {
    $('.printercatboxes').css('display', 'none');
    $('.printercatboxes_' + val).css('display', 'block');
  }
}

function testSearch(pattern) {
  var input = document.getElementById(pattern).value;
  if (input.length < 3 || !input) {
    return false;
  }
  else {
    return true;
  }
}
function win(url, name) {
  if (typeof name == 'undefined') {
    name = "Tonerzentrale";
  }
  var fenster = 0;
  fenster = window.open(url, name, "width=800,height=800,status=yes,scrollbars=yes,resizable=yes");
  fenster.focus();
}
function replaceString(pattern, b) {
  if (b == 1) {
    var input = document.getElementById(pattern).value;
    input = input.replace("-", "");
    input = input.replace("/", "");
    input = input.replace("\\", "");
    input = input.replace("&", "");
    input = input.replace(";", "");
    input = input.replace(".", "");
    input = input.replace(":", "");
    input = input.replace("!", "");
    input = input.replace("\"", "");
    input = input.replace("@", "");
    input = input.replace("$", "");
    input = input.replace("%", "");
    input = input.replace("(", "");
    input = input.replace(")", "");
    input = input.replace("=", "");
    input = input.replace("?", "");
    input = input.replace("'", "");
    input = input.replace("#", "");
    input = input.replace("*", "");
    input = input.replace("|", "");
    input = input.replace("@", "");
    input = input.replace("~", "");
    input = input.replace("<", "");
    input = input.replace(">", "");
    input = input.replace(",", "");
    input = input.replace("_", " ");
    document.getElementById(pattern).value = input;
  }
}

function ausblenden() {
  document.getElementById('ajaxWk').style.display = 'none';
}
function close_miniwk() {
  document.getElementById('pop_miniwk').style.display = 'none';
}
function close_ajaxCorb() {
  document.getElementById('ajaxKorb').style.display = 'none';
}
function ajaxShowWk(t) {
  document.getElementById('ajaxKorb').style.display = 'inline';
  document.getElementById('ajaxKorbinner').innerHTML = t;
  //window.setTimeout("ausblenden()", 10000);
}
function ajaxShowFav(d) {
  //Alles ausblenden
  //document.getElementById('ajaxWk').style.display='none';
  //document.getElementById('pop_miniwk').style.display='none';
  var test = d + ' wurde zu den Favoriten hinzugef&uuml;gt';
  document.getElementById('ajaxFav').style.display = 'inline';
  document.getElementById('ajaxFavinner').innerHTML = test;
  window.setTimeout("remAjaxShowFav ()", 5000);
}
function remAjaxShowFav() {
  document.getElementById('ajaxFav').style.display = 'none';
};

jQuery(document).ready(function () {
  jQuery('#catselect').change(function () {
    var val = jQuery('#catselect').val();
    if (val == 'Alle_Typen_anzeigen') {
      jQuery('.printercatboxes').css('display', 'block');
    }
    else {
      jQuery('.printercatboxes').css('display', 'none');
      jQuery('.printercatboxes_' + val).css('display', 'block');
    }
  });

  jQuery(".btn").click(function () {
    jQuery(".infotext").toggle();
    if (jQuery(".infotext").is(":visible")) {
      jQuery(".btn + span").html("-");
    }
    else {
      jQuery(".btn + span").html("+");
    }
  });

  jQuery("h2.liefertoggle").click(function () {

    jQuery(".lieferanschrift").toggle();
    if (jQuery(".lieferanschrift").is(":visible")) {
      jQuery("h2.liefertoggle").html('<input type="checkbox" name="checkLieferanschrift" checked> Abweichende Lieferadresse');
    }
    else {
      jQuery("h2.liefertoggle").html('<input type="checkbox" name="checkLieferanschrift"> Abweichende Lieferadresse');
    }
  });
});

$(document).ready(function () {
  $('[data-toggle="offcanvas"]').click(function () {
    $('.row-offcanvas').toggleClass('active');
  });

  $(".ampel").tooltip();
});