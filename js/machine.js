(function (orbium, undefined) {
  const HIT_POINTS = 10;
  const FIRST_ATTEMPT_POINTS = 5;
  const STREAK_POINTS = 15;
  const STREAK_INTERVAL = 3;
  const KEY_COMPLETION_POINTS = 50;

  orbium.Machine = function () {
    var points = 0;
    var streak = 0;
    var missedObjectives = new Set();
    var keyCompleted = false;

    this.lane = null;
    this.tiles = null;
    this.marbles = null;
    this.last = null;
    this.loaded = null;
    this.levnr = null;

    this.xorg = null;
    this.yorg = null;

    this.counter = null;
    this.clock = null;
    this.announcer = null;
    this.matcher = null;
    this.sequencer = null;

    this.paused = null;
    this.first = null;

    this.nextColor = null;
    this.difficulty = 1;

    this.construct = function () {
      this.tiles = [];

      this.marbles = [];
      this.last = new Date().getTime();
      this.loaded = false;
      this.levnr = -1;

      this.xorg = null;
      this.yorg = null;

      this.paused = true;
      this.first = true;

      // Read the level we played last. Devolve null se não existir,
      // estiver corrompido ou fora das fases disponíveis
      if (orbium.storage !== undefined) {
        this.levnr = orbium.storage.readInt("lastlevel", 0,
          orbium.level.length - 1);
      }

      // If not set start at level -1, else decr level with one
      if (this.levnr === null) {
        this.levnr = -1;
      } else if (this.levnr > -1) {
        this.levnr--;
      }
    };

    this.gotoLevel = function (levnr) {
      if (levnr < 0 || levnr > orbium.level.length - 1) {
        return;
      }

      this.levnr = levnr - 1;
      this.nextLevel();
    };

    this.nextLevel = function () {
      if (this.levnr >= orbium.level.length - 1) {
        return;
      }

      this.levnr++;
      missedObjectives.clear();
      keyCompleted = false;

      // O cronômetro recomeça a cada fase carregada ou reiniciada
      if (orbium.stopwatch !== undefined) {
        orbium.stopwatch.reset();
      }

      if (this.lane !== null) {
        this.lane.destruct();
      }

      for (var i = 0, j = this.tiles.length; i < j; i++) {
        this.tiles[i].destruct();
      }
      this.tiles.length = 0;

      for (i = 0, j = this.marbles.length; i < j; i++) {
        this.marbles[i].destruct();
      }
      this.marbles.length = 0;

      // Set special tiles to null
      this.counter = null;
      this.clock = null;
      this.announcer = null;
      this.matcher = null;
      this.sequencer = null;

      // Add tiles
      var count = 0;
      for (var ynr = 0; ynr < orbium.Machine.vertTiles; ynr++) {
        for (var xnr = 0; xnr < orbium.Machine.horizTiles; xnr++) {
          var symbol = orbium.level[this.levnr][count];

          this.createTile(symbol, count, xnr, ynr);

          count++;
        }
      }

      // Set the correct base for tiles
      this.calculateBases();

      this.lane = new orbium.Lane();

      // Save level progress
      this.saveLevel(this.levnr);
      this.updateLevelProgress();
    };

    this.createTile = function (symbol, count, xnr, ynr) {
      var prefix = symbol.substring(0, 1);
      var middle = symbol.substring(1, 2);
      var suffix = symbol.substring(2, 3);

      var variant = parseInt(middle);
      var color = parseInt(suffix);

      if (prefix === "E") {
        var emptytile = new orbium.EmptyTile(count, xnr, ynr);
        orbium.Util.setArrayElement(count, this.tiles, emptytile);
      } else if (prefix === "R") {
        var rotator = new orbium.Rotator(count, xnr, ynr);
        orbium.Util.setArrayElement(count, this.tiles, rotator);
      } else if (prefix === "H") {
        var horiztile = new orbium.HorizTile(count, xnr, ynr);
        orbium.Util.setArrayElement(count, this.tiles, horiztile);
      } else if (prefix === "V") {
        var verttile = new orbium.VertTile(count, xnr, ynr);
        orbium.Util.setArrayElement(count, this.tiles, verttile);
      } else if (prefix === "X") {
        var crosstile = new orbium.CrossTile(count, xnr, ynr);
        orbium.Util.setArrayElement(count, this.tiles, crosstile);
      } else if (prefix === "I") {
        var inspector = new orbium.Inspector(count, xnr, ynr,
          variant, color);
        orbium.Util.setArrayElement(count, this.tiles, inspector);
      } else if (prefix === "P") {
        var teleporter = new orbium.Teleporter(count, xnr, ynr,
          variant);
        orbium.Util.setArrayElement(count, this.tiles, teleporter);
      } else if (prefix === "T") {
        var transformer = new orbium.Transformer(count, xnr, ynr,
          variant, color);
        orbium.Util.setArrayElement(count, this.tiles, transformer);
      } else if (prefix === "D") {
        var director = new orbium.Director(count, xnr, ynr, variant);
        orbium.Util.setArrayElement(count, this.tiles, director);
      } else if (prefix === "N") {
        this.counter = new orbium.Counter(count, xnr, ynr);
        orbium.Util.setArrayElement(count, this.tiles, this.counter);
      } else if (prefix === "C") {
        this.clock = new orbium.Clock(count, xnr, ynr);
        orbium.Util.setArrayElement(count, this.tiles, this.clock);
      } else if (prefix === "M") {
        this.matcher = new orbium.Matcher(count, xnr, ynr);
        orbium.Util.setArrayElement(count, this.tiles, this.matcher);
      } else if (prefix === "S") {
        this.sequencer = new orbium.Sequencer(count, xnr, ynr, color);
        orbium.Util.setArrayElement(count, this.tiles, this.sequencer);
      } else if (prefix === "F") {
        var falltile = new orbium.FallTile(count, xnr, ynr);
        orbium.Util.setArrayElement(count, this.tiles, falltile);
      } else if (prefix === "A") {
        this.announcer = new orbium.Announcer(count, xnr, ynr);
        orbium.Util.setArrayElement(count, this.tiles, this.announcer);
      } else {
        var unknown = new orbium.EmptyTile(count, xnr, ynr);
        orbium.Util.setArrayElement(count, this.tiles, unknown);
      }
    };

    this.calculateBases = function () {
      // Set the correct base for tiles
      for (var i = 0, j = this.tiles.length; i < j; i++) {
        this.tiles[i].setBase();
      }
    };

    this.saveLevel = function (levnr) {
      if (!orbium.Machine.editorMode && orbium.storage !== undefined) {
        // Remember this is the level we played last
        orbium.storage.writeValue("lastlevel", levnr);

        // Read the level we have reached
        // Null se não existir ou estiver corrompido
        var reached = orbium.storage.readInt("reachedlevel", 0);

        // Save reached level if higher than ever before
        if (reached === null || levnr > reached) {
          orbium.storage.writeValue("reachedlevel", levnr);
        }

        var rl = orbium.level.length - 1;

        // If reached level is higher than available levels, write
        // available levels as reached
        if (reached !== null && reached > rl) {
          orbium.storage.writeValue("reachedlevel", rl);
        }
      }
    };

    this.resetLevel = function () {
      this.levnr--;
      this.nextLevel();
    };

    this.startLevel = function (continueGame) {
      if (!continueGame) {
        points = 0;
        streak = 0;
        missedObjectives.clear();
      }

      this.paused = false;
      updateScore();
      this.updateLevelProgress();
      this.lane.injectMarble();

      if (orbium.stats !== undefined) {
        orbium.stats.startAttempt(this.levnr);
      }
    };

    this.resetLaneTimer = function () {
      this.lane.resetTimer();
    };

    this.injectMarble = function () {
      this.lane.injectMarble();
    };

    this.setTimerStage = function (step) {
      this.lane.setTimerStage(step);
    };

    this.isLaunchAllowed = function () {
      return this.counter.isLaunchAllowed();
    };

    this.isFallAllowed = function () {
      return this.counter.isFallAllowed();
    };

    this.countActiveMarbles = function () {
      this.counter.countActiveMarbles();
    };

    this.restartLevel = function () {
      this.resetLevel();
      this.startLevel();
    };

    this.failLevel = function (msg) {
      this.paused = true;
      this.updateLevelProgress();

      if (orbium.stats !== undefined) {
        orbium.stats.fail();
      }

      if (orbium.menu !== undefined) {
        orbium.menu.fail(msg);
      }
    };

    this.isPaused = function () {
      return this.paused;
    };

    this.pause = function () {
      this.paused = true;
      this.updateLevelProgress();
    };

    this.resume = function () {
      this.paused = false;
      this.updateLevelProgress();
    };

    this.getColorCount = function () {
      var tiers = orbium.Machine.colorTiers;
      var colors = tiers[0].colors;

      for (var i = 0, j = tiers.length; i < j; i++) {
        if (this.levnr >= tiers[i].fromLevel) {
          colors = tiers[i].colors;
        }
      }

      return colors;
    };

    this.randomizeNextColor = function () {
      // generateRandomIndex(max) returns a value from 0 to max inclusive
      this.nextColor =
        orbium.Util.generateRandomIndex(this.getColorCount() - 1);

      if (this.announcer !== null) {
        this.announcer.announceNextColor(this.nextColor);
      }
    };

    this.updateLevelProgress = function () {
      if (typeof document === "undefined") {
        return;
      }

      var progress = document.getElementById("level-progress");
      if (!progress) {
        return;
      }

      var total = 0;
      var completed = 0;
      for (var i = 0; i < this.tiles.length; i++) {
        if (this.tiles[i] instanceof orbium.Rotator) {
          total++;
          if (this.tiles[i].broken) {
            completed++;
          }
        }
      }

      progress.style.visibility = this.paused ? "hidden" : "visible";
      var maximum = this.levnr === orbium.level.length - 1;
      progress.setAttribute("aria-valuemax", total);
      progress.setAttribute("aria-valuenow", completed);
      document.getElementById("level-progress-fill").style.width =
        (total ? completed / total * 100 : 100) + "%";
      var label = "Nível " + (this.levnr + 1) + " · " + completed + "/" + total;
      if (maximum) {
        label += completed === total ? " · Concluído" : " · Último nível";
      }
      document.getElementById("level-progress-label").textContent = label;
      progress.setAttribute("aria-valuetext", label);
    };

    var isLevelComplete = function () {
      for (var i = 0; i < that.tiles.length; i++) {
        var tile = that.tiles[i];
        if (tile instanceof orbium.Rotator && !tile.broken) {
          return false;
        }
      }

      return true;
    };

    var updateScore = function () {
      if (typeof document === "undefined") {
        return;
      }

      var score = document.getElementById("game-score");
      if (score) {
        document.getElementById("score-points").textContent = points;
        document.getElementById("score-streak").textContent = streak;
        score.style.visibility = "visible";
      }
    };

    this.recordMiss = function (objective) {
      missedObjectives.add(objective);
      streak = 0;
      updateScore();
    };

    this.recordHit = function (objective, rotator) {
      points += HIT_POINTS;
      if (!missedObjectives.delete(objective)) {
        points += FIRST_ATTEMPT_POINTS;
      }
      missedObjectives.delete(rotator);

      streak++;
      if (streak % STREAK_INTERVAL === 0) {
        points += STREAK_POINTS;
      }

      if (!keyCompleted && isLevelComplete()) {
        keyCompleted = true;
        points += KEY_COMPLETION_POINTS;
      }

      updateScore();
    };

    this.checkLevelComplete = function () {
      if (isLevelComplete()) {
        this.paused = true;
        this.updateLevelProgress();

        if (orbium.stats !== undefined) {
          orbium.stats.complete(this.levnr);
        }

        orbium.menu.showCompl();
      }
    };

    // Ponto (clientX/clientY) do evento de mouse ou toque. No touchend a lista
    // touches já está vazia, então usa changedTouches.
    var pointerPoint = function (e) {
      var source = e;

      if (e.touches && e.touches.length) {
        source = e.touches[0];
      } else if (e.changedTouches && e.changedTouches.length) {
        source = e.changedTouches[0];
      }

      if (typeof source.clientX === "number") {
        return {x: source.clientX, y: source.clientY};
      }

      // Navegadores antigos sem clientX: converte de página para viewport
      return {
        x: (source.pageX || 0) - (window.pageXOffset || 0),
        y: (source.pageY || 0) - (window.pageYOffset || 0)
      };
    };

    // Converte o ponto do ponteiro para pixels internos do canvas. A posição e
    // o tamanho exibido vêm de getBoundingClientRect(), que já considera a
    // centralização, o transform: scale() do palco, o zoom e a rolagem.
    var canvasPoint = function (e) {
      var point = pointerPoint(e);
      var rect = orbium.canv.getBoundingClientRect();
      var scaleX = rect.width ? orbium.canv.width / rect.width : 1;
      var scaleY = rect.height ? orbium.canv.height / rect.height : 1;

      return {
        x: (point.x - rect.left) * scaleX,
        y: (point.y - rect.top) * scaleY
      };
    };

    this.findXPos = function (e) {
      return canvasPoint(e).x;
    };

    this.findYPos = function (e) {
      return canvasPoint(e).y;
    };

    this.checkMouse = function (xtap, ytap) {
      var launched = false;

      // Check if a dockee should be launched
      for (var i = 0, j = this.tiles.length; i < j; i++) {
        var tile = this.tiles[i];

        if (tile instanceof orbium.Rotator) {
          if (tile.triggerLaunchPosition(xtap, ytap)) {
            launched = true;
          }
        }
      }

      // If no dockee was launched, rotate
      if (!launched) {
        this.checkTap(xtap, ytap);
      }
    };

    this.checkTap = function (xtap, ytap) {
      var idx = Math.floor(xtap / orbium.Tile.size);
      var idy = Math.floor((ytap - orbium.Bar.height) / orbium.Tile.size);
      var count = idy * orbium.Machine.horizTiles + idx;

      var target = this.tiles[count];

      if (target && !this.paused) {
        target.tap(xtap, ytap);
      }

      if (orbium.editor.haveSelected()) {
        if (target instanceof orbium.Counter) {
          orbium.editor.showEdit();
        } else {
          target.destruct();
          this.createTile(orbium.editor.selected, count, idx, idy);
          this.calculateBases();
          this.lane.calculateSinks();
        }
      }
    };

    this.checkDrag = function (xtap, ytap, dir) {
      for (var i = 0, j = this.tiles.length; i < j; i++) {
        var tile = this.tiles[i];

        if (tile instanceof orbium.Rotator) {
          if (tile.triggerLaunchDirection(xtap, ytap, dir)) {
            return true;
          }
        }
      }

      return false;
    };

    this.mouseDown = function (e) {
      if (!e) {e = window.event;}
      e.cancelBubble = true;
      if (e.stopPropagation) {e.stopPropagation();}

      var xmouse = this.findXPos(e);
      var ymouse = this.findYPos(e);

      this.checkMouse(xmouse, ymouse);
    };

    this.startDrag = function (e) {
      e.stopPropagation();

      if (this.xorg === null && this.yorg === null) {
        this.xorg = this.findXPos(e);
        this.yorg = this.findYPos(e);
      }
    };

    this.moveDrag = function (e) {
      e.stopPropagation();

      if (this.xorg !== null && this.yorg !== null) {
        var xcur = this.findXPos(e);
        var ycur = this.findYPos(e);

        var dx = xcur - this.xorg;
        var dy = ycur - this.yorg;

        // Check wich direction the drag was and launch accordingly
        if (dx < -orbium.Marble.size) {
          if (this.checkDrag(this.xorg, this.yorg, 3)) {
            this.xorg = null;
            this.yorg = null;
          }
        } else if (dx > orbium.Marble.size) {
          if (this.checkDrag(this.xorg, this.yorg, 1)) {
            this.xorg = null;
            this.yorg = null;
          }
        } else if (dy < -orbium.Marble.size) {
          if (this.checkDrag(this.xorg, this.yorg, 0)) {
            this.xorg = null;
            this.yorg = null;
          }
        } else if (dy > orbium.Marble.size) {
          if (this.checkDrag(this.xorg, this.yorg, 2)) {
            this.xorg = null;
            this.yorg = null;
          }
        }
      }
    };

    this.endDrag = function (e) {
      e.stopPropagation();

      if (this.xorg !== null && this.yorg !== null) {
        this.checkTap(this.xorg, this.yorg);
        this.xorg = null;
        this.yorg = null;
      }
    };

    this.showProgress = function (pct) {
      orbium.ctx.fillStyle = "#808080";
      orbium.ctx.fillRect(0, 0, orbium.width, 10);
      orbium.ctx.fillStyle = "#ffffff";
      orbium.ctx.fillRect(1, 1, Math.round(orbium.width * pct - 2), 8);
    };

    this.hideProgress = function () {
      var pane = document.getElementById("pane");
      pane.style.visibility = "visible";
    };

    this.checkRotatorsFull = function () {
      var again = true;

      while (again) {
        again = false;

        for (var i = 0, j = this.tiles.length; i < j; i++) {
          var tile = this.tiles[i];

          if (tile instanceof orbium.Rotator) {
            if (tile.checkFull()) {
              again = true;
            }
          }
        }
      }
    };

    this.rotateRotator = function (count) {
      var tile = this.tiles[count];

      if (tile instanceof orbium.Rotator) {
        tile.rotate(false);
      }
    };

    this.launchRotator = function (count, dir) {
      var tile = this.tiles[count];

      if (tile instanceof orbium.Rotator) {
        tile.launchDirection(dir, false);
      }
    };

    this.getState = function () {
      var state = {
        rotators: [],
        marbles: []
      };

      // Rotators
      for (var i = 0, j = this.tiles.length; i < j; i++) {
        var tile = this.tiles[i];

        if (tile.getState !== undefined) {
          var rotatorsDist = tile.getState();
          orbium.Util.addArrayElement(state.rotators, rotatorsDist);
        }
      }

      // Marbles
      for (i = 0, j = this.marbles.length; i < j; i++) {
        var marble = this.marbles[i];

        if (!marble.stale) {
          var marblesDist = marble.getState();
          orbium.Util.addArrayElement(state.marbles, marblesDist);
        }
      }

      return state;
    };

    this.setState = function (state) {
      // Marbles
      for (var i = 0, j = this.marbles.length; i < j; i++) {
        this.marbles[i].destruct();
      }
      this.marbles.length = 0;

      for (i = 0, j = state.marbles.length; i < j; i++) {
        var marb = state.marbles[i];

        var xp = marb.xpos * (orbium.Tile.size / 128);
        var yp = marb.ypos * (orbium.Tile.size / 128);

        var marble = new orbium.Marble(
          xp,
          yp,
          marb.color,
          marb.frame,
          marb.direction,
          marb.fresh);

        orbium.Util.addArrayElement(this.marbles, marble);
      }

      // Rotators
      for (i = 0, j = state.rotators.length; i < j; i++) {
        var rotator = state.rotators[i];

        var tile = this.tiles[rotator.count];

        if (tile instanceof orbium.Rotator) {
          tile.setState(rotator);
        }
      }
    };

    var updateTiles = function (dt) {
      for (var i = 0, j = that.tiles.length; i < j; i++) {
        that.tiles[i].update(dt);
      }
    };

    var updateMarbles = function (dt) {
      for (var i = 0, j = that.marbles.length; i < j; i++) {
        var marble = that.marbles[i];

        if (marble.fresh) {
          that.lane.update(dt, marble);

          var idx = Math.floor(marble.xpos / orbium.Tile.size);

          if (idx >= 0 && idx < orbium.Machine.horizTiles) {
            that.tiles[idx].influence(marble);
          }
        } else {
          var x1 = marble.xpos;
          var y1 = marble.ypos - orbium.Bar.height;
          var idx1 = Math.floor(x1 / orbium.Tile.size);
          var idy1 = Math.floor(y1 / orbium.Tile.size);
          var count1 = idy1 * orbium.Machine.horizTiles + idx1;

          var x2 = marble.xpos + orbium.Marble.size;
          var y2 = marble.ypos + orbium.Marble.size - orbium.Bar.height;
          var idx2 = Math.floor(x2 / orbium.Tile.size);
          var idy2 = Math.floor(y2 / orbium.Tile.size);
          var count2 = idy2 * orbium.Machine.horizTiles + idx2;

          var tile1 = that.tiles[count1];

          if (tile1 !== undefined) {
            tile1.invalidate();
            tile1.influence(marble);
          } else { // The marble is on top of lane
            that.lane.update(dt, marble);
          }

          if (count1 !== count2) {
            var tile2 = that.tiles[count2];

            if (tile2 !== undefined) {
              tile2.invalidate();
              tile2.influence(marble);
            }
          }
        }

        marble.update(dt);
      }
    };

    var removeStaleMarbles = function () {
      for (var i = 0, j = that.marbles.length; i < j; i++) {
        var checkMarble = that.marbles[i];

        if (checkMarble !== undefined && checkMarble.stale) {
          checkMarble.destruct();
          orbium.Util.removeArrayElement(that.marbles, checkMarble);
          that.counter.countActiveMarbles();

          // Send full state to all clients here, after stale marbles
          // has been removed
          if (orbium.server !== undefined) {
            var state = orbium.machine.getState();
            orbium.server.broadcast(state, undefined);
          }
        }
      }
    };

    var updateSigns = function (dt) {
      if (orbium.sign !== undefined) {
        orbium.sign.update(dt);
      }

      if (orbium.tutorial !== undefined) {
        orbium.tutorial.update(dt);
      }

      if (orbium.perf !== undefined) {
        orbium.perf.update(dt);
      }

      if (orbium.stopwatch !== undefined) {
        orbium.stopwatch.update(dt);
      }
    };

    var drawTilesFirstPass = function () {
      for (var i = 0, j = that.tiles.length; i < j; i++) {
        var tile = that.tiles[i];

        tile.draw(0);
        tile.draw(1);
      }
    };

    var drawMarbles = function () {
      for (var i = 0, j = that.marbles.length; i < j; i++) {
        that.marbles[i].draw(0);
      }
    };

    var drawTilesSecondPass = function () {
      for (var i = 0, j = that.tiles.length; i < j; i++) {
        that.tiles[i].draw(2);
      }
    };

    this.run = function () {
      if (this.loaded) {
        var curr = new Date().getTime();
        var dt = (curr - this.last) / 1000;
        this.last = curr;

        //orbium.ctx.clearRect(0, 0, orbium.width, orbium.height);

        // Sometimes there can be a scheduling delay resulting in a
        // large delta time, we want to filter those ticks out.
        // This also happens if browser supports requestAnimationFrame
        // and the user swithces to another tab.
        // It can also happen if the fps is very low. 100 ms (10 fps)
        if (dt < 0.1) {
          // Only update if not paused
          if (!this.paused) {
            updateTiles(dt);
            updateMarbles(dt);
            removeStaleMarbles();
            updateSigns(dt);

            if (orbium.stats !== undefined) {
              orbium.stats.tick(dt);
            }
          }

          this.lane.draw();
          drawTilesFirstPass();
          drawMarbles();
          drawTilesSecondPass();

          if (this.first) {
            this.first = false;

            this.hideProgress();

            if (orbium.stopwatch !== undefined) {
              orbium.stopwatch.show();
            }

            orbium.menu.showMain();
          }
        }
      } else {
        var num = 0;
        for (var i = 0, j = orbium.loader.props.length; i < j; i++) {
          var prop = orbium.loader.props[i];

          if (orbium.loader[prop].complete ||
            orbium.loader[prop].failure) {
            num++;
          }
        }

        var len = orbium.loader.props.length;
        var pct = num / len;
        this.showProgress(pct);

        if (num === len) {
          this.loaded = true;
        }
      }
    };

    var that = this; this.construct.apply(this, arguments);
  };

  // Number of marble colors drawn per level range (fromLevel is the
  // 0-based level index). Colors: 0 purple, 1 orange, 2 blue,
  // 3 green, 4 red, 5 cyan.
  orbium.Machine.colorTiers = [
    {fromLevel: 0, colors: 4},  // Levels 1-40
    {fromLevel: 40, colors: 5}, // Levels 41-70
    {fromLevel: 70, colors: 6}  // Levels 71+
  ];
})(typeof window == "object" ? window.orbium = window.orbium || {} : orbium);
