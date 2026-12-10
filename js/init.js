(function (orbium, undefined) {
  orbium.has_touch_screen = false;

  orbium.pane = null;
  orbium.canv = null;
  orbium.ctx = null;

  orbium.loader = null;
  orbium.player = null;
  orbium.storage = null;
  orbium.menu = null;
  orbium.editor = null;
  orbium.sign = null;
  orbium.tutorial = null;
  orbium.machine = null;

  orbium.packs = null;
  orbium.pack_idx = null;
  orbium.level = null;

  orbium.xpos = 0;
  orbium.ypos = 0;
  orbium.width = 0;
  orbium.height = 0;

  // Palco (#stage) que agrupa o canvas e as camadas sobre o tabuleiro. Todo o
  // jogo trabalha em pixels lógicos (1152x784); orbium.resize() escala e
  // centraliza o palco na janela. Por isso orbium.xpos/ypos ficam sempre em 0:
  // as camadas são posicionadas em relação ao palco, não à página.
  orbium.stage = null;
  orbium.scale = 1;
  orbium.stageLeft = 0;
  orbium.stageTop = 0;

  orbium.gfx_path = null;

  // Área disponível na janela, em pixels CSS. No desktop ?w=...&h=... na URL
  // continua permitindo simular outro tamanho de tela.
  var getAvailableSize = function () {
    if (!orbium.has_touch_screen) {
      var w = parseInt(orbium.Util.getRequestParameter("w"));
      var h = parseInt(orbium.Util.getRequestParameter("h"));

      if (w > 0 && h > 0) {
        return {width: w, height: h};
      }
    }

    return {
      width: window.innerWidth || document.documentElement.clientWidth,
      height: window.innerHeight || document.documentElement.clientHeight
    };
  };

  // Recalcula escala e centralização do palco. Chamado na inicialização e a
  // cada redimensionamento da janela ou mudança de orientação do aparelho.
  orbium.resize = function () {
    if (orbium.stage === null || orbium.width === 0 || orbium.height === 0) {
      return;
    }

    var avail = getAvailableSize();

    // Reserva espaço para a barra de pontos/progresso abaixo do tabuleiro
    var status = document.getElementById("game-status");
    var statusSpace = status ? status.offsetHeight + 16 : 0;
    var boardSpace = Math.max(1, avail.height - statusSpace);

    // Escala uniforme: mantém a proporção 1152x784 e cabe na área disponível
    var scale = Math.min(avail.width / orbium.width, boardSpace / orbium.height);
    if (!isFinite(scale) || scale <= 0) {
      scale = 1;
    }

    var scaledWidth = orbium.width * scale;
    var scaledHeight = orbium.height * scale;

    // Centraliza; as sobras viram faixas pretas (letterboxing)
    var left = Math.max(0, Math.round((avail.width - scaledWidth) / 2));
    var top = Math.max(0, Math.round(Math.min((avail.height - scaledHeight) / 2,
      boardSpace - scaledHeight)));

    orbium.scale = scale;
    orbium.stageLeft = left;
    orbium.stageTop = top;

    orbium.stage.style.left = "" + left + "px";
    orbium.stage.style.top = "" + top + "px";
    orbium.stage.style.transform = "scale(" + scale + ")";

    if (status) {
      status.style.setProperty("--board-right", (left + scaledWidth) + "px");
    }
  };

  // Agrupa vários eventos seguidos em um único recálculo por quadro
  var resizePending = false;
  var scheduleResize = function () {
    if (resizePending) {
      return;
    }

    resizePending = true;
    window.requestAnimationFrame(function () {
      resizePending = false;
      orbium.resize();
    });
  };

  orbium.init = function () {
    // If touch API is available always use touch screen.
    if ("ontouchstart" in window) {
      orbium.has_touch_screen = true;
    }

    // As camadas do jogo usam sempre as dimensões de referência; o tamanho na
    // tela é dado só pela escala do palco (orbium.resize).
    var dimensions = orbium.dimensions_1152x784;

    orbium.Machine.timeLimits = true;
    orbium.Machine.editorMode = false;
    orbium.Machine.horizTiles = 8;
    orbium.Machine.vertTiles = 5;

    orbium.Tile.size = dimensions.tile_size;
    orbium.Marble.size = dimensions.marble_size;
    orbium.Bar.height = dimensions.bar_height;

    orbium.gfx_path = dimensions.gfx_path;

    var refMarbleSpeed = 48;
    var refRotatorSpeed = 60;
    var refTilesize = 36;
    orbium.Marble.speed =
      Math.round(orbium.Tile.size / refTilesize * refMarbleSpeed);
    orbium.Rotator.speed =
      Math.round(orbium.Tile.size / refTilesize * refRotatorSpeed);

    orbium.packs = [];
    orbium.pack_idx = 0;

    orbium.packs[orbium.pack_idx] = {
      id: "000000",
      name: "DEFAULT",
      level: null
    };

    if (orbium.levels !== undefined) {
      orbium.packs[orbium.pack_idx].level = orbium.levels;
    } else {
      return; // No levels was found
    }

    orbium.level = orbium.packs[orbium.pack_idx].level;

    orbium.width = orbium.Tile.size * orbium.Machine.horizTiles;
    orbium.height = orbium.Tile.size * orbium.Machine.vertTiles +
      orbium.Bar.height;

    // Camadas posicionadas em relação ao palco (ver comentário de orbium.stage)
    orbium.xpos = 0;
    orbium.ypos = 0;

    orbium.stage = document.getElementById("stage");
    orbium.stage.style.width = "" + orbium.width + "px";
    orbium.stage.style.height = "" + orbium.height + "px";

    orbium.pane = document.getElementById("pane");
    orbium.pane.style.width = "" + orbium.width + "px";
    orbium.pane.style.height = "" + orbium.height + "px";

    orbium.pane.style.left = "" + orbium.xpos + "px";
    orbium.pane.style.top = "" + orbium.ypos + "px";

    // Create a canvas element. A resolução interna é sempre a de referência;
    // o CSS do palco cuida do tamanho exibido.
    orbium.canv = document.getElementById("canv");
    orbium.canv.style.visibility = "visible";
    orbium.canv.width = orbium.width;
    orbium.canv.height = orbium.height;
    orbium.ctx = orbium.canv.getContext("2d");

    // Escala e centraliza agora e sempre que a janela mudar de tamanho ou o
    // aparelho for girado
    orbium.resize();
    window.addEventListener("resize", scheduleResize);
    window.addEventListener("orientationchange", function () {
      scheduleResize();
      // Alguns navegadores móveis só informam o novo tamanho um pouco depois
      window.setTimeout(scheduleResize, 300);
    });

    orbium.loader = new orbium.Loader();
    orbium.storage = new orbium.Storage(); // Before Player, which reads it
    orbium.stats = new orbium.Stats();
    orbium.player = new orbium.Player();
    orbium.menu = new orbium.Menu();
    orbium.sign = new orbium.Sign();
    orbium.perf = new orbium.Perf();
    orbium.stopwatch = new orbium.Stopwatch();
    orbium.tutorial = new orbium.Tutorial();
    orbium.machine = new orbium.Machine();
    orbium.machine.nextLevel();

    if (orbium.has_touch_screen) {
      orbium.Util.attachListener(orbium.pane, "touchstart", function(e) {orbium.machine.startDrag(e);});
      orbium.Util.attachListener(orbium.pane, "touchend", function(e) {orbium.machine.endDrag(e);});
      orbium.Util.attachListener(orbium.pane, "touchmove", function(e) {orbium.machine.moveDrag(e);});

      orbium.menu.setupTouchEvents();
    } else {
      orbium.Util.attachListener(orbium.pane, "mousedown", function(e) {orbium.machine.mouseDown(e);});

      orbium.menu.setupMouseEvents();
    }

    orbium.editor = new orbium.Editor();

    // Keyboard is always available, also on devices with touch screen
    orbium.input = new orbium.Input();
    orbium.Util.attachListener(window, "keydown", function(e) {orbium.input.keyDown(e);});
    orbium.Util.attachListener(orbium.pane, "mousedown", function() {orbium.input.pointerUsed();});
    orbium.Util.attachListener(orbium.pane, "touchstart", function() {orbium.input.pointerUsed();});

    (function animloop() {
      orbium.machine.run();
      orbium.input.update();
      window.requestAnimationFrame(animloop);
    })();
  };
})(typeof window == "object" ? window.orbium = window.orbium || {} : orbium);
