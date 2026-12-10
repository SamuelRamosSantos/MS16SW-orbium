(function (orbium, undefined) {
  orbium.has_touch_screen = false;
  orbium.lastTouchTime = 0;

  orbium.stage = null;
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
  orbium.scale = 1;

  orbium.gfx_path = null;

  orbium.resize = function () {
    if (!orbium.width || !orbium.height) {
      return;
    }

    var availWidth = window.innerWidth ||
      (document.documentElement && document.documentElement.clientWidth) ||
      orbium.width;
    var availHeight = window.innerHeight ||
      (document.documentElement && document.documentElement.clientHeight) ||
      orbium.height;

    var w = orbium.Util.getRequestParameter("w");
    var h = orbium.Util.getRequestParameter("h");

    if (w !== undefined && h !== undefined) {
      var parsedW = parseInt(w, 10);
      var parsedH = parseInt(h, 10);

      if (!isNaN(parsedW) && parsedW > 0 && !isNaN(parsedH) && parsedH > 0) {
        availWidth = parsedW;
        availHeight = parsedH;
      }
    }

    availWidth = Math.max(1, availWidth);
    availHeight = Math.max(1, availHeight);

    // Escala proporcional uniforme (letterboxing) mantendo o aspect ratio 1152x784
    orbium.scale = Math.min(
      availWidth / orbium.width,
      availHeight / orbium.height
    );

    var scaledWidth = orbium.width * orbium.scale;
    var scaledHeight = orbium.height * orbium.scale;

    orbium.xpos = Math.round((availWidth - scaledWidth) / 2);
    orbium.ypos = Math.round((availHeight - scaledHeight) / 2);

    var scaleTransform = "scale(" + orbium.scale + ")";

    if (orbium.stage) {
      orbium.stage.style.width = orbium.width + "px";
      orbium.stage.style.height = orbium.height + "px";
      orbium.stage.style.left = orbium.xpos + "px";
      orbium.stage.style.top = orbium.ypos + "px";
      orbium.stage.style.transformOrigin = "0 0";
      orbium.stage.style.webkitTransformOrigin = "0 0";
      orbium.stage.style.transform = scaleTransform;
      orbium.stage.style.webkitTransform = scaleTransform;

      if (orbium.pane) {
        orbium.pane.style.width = orbium.width + "px";
        orbium.pane.style.height = orbium.height + "px";
        orbium.pane.style.left = "0px";
        orbium.pane.style.top = "0px";
      }
    } else if (orbium.pane) {
      orbium.pane.style.width = orbium.width + "px";
      orbium.pane.style.height = orbium.height + "px";
      orbium.pane.style.left = orbium.xpos + "px";
      orbium.pane.style.top = orbium.ypos + "px";
      orbium.pane.style.transformOrigin = "0 0";
      orbium.pane.style.webkitTransformOrigin = "0 0";
      orbium.pane.style.transform = scaleTransform;
      orbium.pane.style.webkitTransform = scaleTransform;
    }

    var progress = document.getElementById("level-progress");
    if (progress) {
      progress.style.setProperty(
        "--board-right",
        Math.round(orbium.xpos + scaledWidth) + "px"
      );
      progress.style.setProperty(
        "--board-width",
        Math.round(scaledWidth) + "px"
      );
    }
  };

  orbium.init = function () {
    if (window.matchMedia && window.matchMedia("(pointer: coarse)").matches) {
      orbium.has_touch_screen = true;
    } else if ("ontouchstart" in window &&
      (!window.matchMedia || !window.matchMedia("(pointer: fine)").matches)) {
      orbium.has_touch_screen = true;
    }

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

    orbium.stage = document.getElementById("stage");
    orbium.pane = document.getElementById("pane");

    // Create a canvas element with fixed internal 1152x784 buffer
    orbium.canv = document.getElementById("canv");
    orbium.canv.style.visibility = "visible";
    orbium.canv.width = orbium.width;
    orbium.canv.height = orbium.height;
    orbium.ctx = orbium.canv.getContext("2d");

    var vp = document.getElementById("vp");
    if (vp) {
      vp.setAttribute(
        "content",
        "width=device-width, initial-scale=1.0, viewport-fit=cover"
      );
    }

    orbium.resize();
    window.addEventListener("resize", orbium.resize);
    window.addEventListener("orientationchange", function () {
      orbium.resize();
      setTimeout(orbium.resize, 100);
    });
    if (window.visualViewport) {
      window.visualViewport.addEventListener("resize", orbium.resize);
    }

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

    orbium.Util.attachListener(orbium.pane, "touchstart", function (e) {
      if (e && e.isTrusted !== false) {
        orbium.lastTouchTime = new Date().getTime();
        orbium.has_touch_screen = true;
      }
      orbium.input.pointerUsed();
      orbium.machine.startDrag(e);
    });
    orbium.Util.attachListener(orbium.pane, "touchend", function (e) {
      if (e && e.isTrusted !== false) {
        orbium.lastTouchTime = new Date().getTime();
      }
      orbium.machine.endDrag(e);
    });
    orbium.Util.attachListener(orbium.pane, "touchmove", function (e) {
      orbium.machine.moveDrag(e);
    });
    orbium.Util.attachListener(orbium.pane, "touchcancel", function (e) {
      orbium.machine.cancelDrag(e);
    });
    orbium.Util.attachListener(orbium.pane, "mousedown", function (e) {
      if (e && e.isTrusted !== false && orbium.lastTouchTime &&
        (new Date().getTime() - orbium.lastTouchTime) < 500) {
        return;
      }
      if (e && e.isTrusted !== false) {
        orbium.has_touch_screen = false;
      }
      orbium.input.pointerUsed();
      orbium.machine.mouseDown(e);
    });

    orbium.menu.setupEvents();

    orbium.editor = new orbium.Editor();

    // Keyboard is always available, also on devices with touch screen
    orbium.input = new orbium.Input();
    orbium.Util.attachListener(window, "keydown", function (e) {
      orbium.input.keyDown(e);
    });

    (function animloop() {
      orbium.machine.run();
      orbium.input.update();
      window.requestAnimationFrame(animloop);
    })();
  };
})(typeof window == "object" ? window.orbium = window.orbium || {} : orbium);
