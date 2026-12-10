(function (orbium, undefined) {
  orbium.Menu = function () {
    var shadowFactor = 17;
    var textFactor = 2.5;

    var menu = null;

    var main = null;
    var lvl = null;
    var sett = null;
    var abo = null;
    var creds = null;
    var fail = null;
    var compl = null;

    var start = null;
    var startFunc = null;
    var resumable = false; // True while START shows RESUME
    var select = null;
    var settings = null;
    var about = null;

    var support = null;
    var credits = null;
    var filler5 = null;
    var abob = null;
    var copy = null;
    var filler6 = null;

    var pack = null;
    var nr = null;
    var edit = null;
    var grid = null;
    var thumbnail = null;
    var play = null;
    var lvlb = null;

    var sound = null;
    var tutorial = null;
    var limits = null;
    var stats = null;
    var filler0 = null;

    var stat = null;
    var statsum = null;
    var statlist = null;
    var statb = null;

    var debug = null;
    var logo = null;
    var settb = null;

    var dbg = null;
    var reset = null;
    var unlock = null;
    var editoron = null;
    var perfon = null;
    var connecton = null;

    var lgo = null;
    var lgob = null;
    var loading = null;
    var copyright = null;

    var info = null;
    var credb = null;

    var fai = null;
    var filler3 = null;
    var filler4 = null;
    var retry = null;
    var failb = null;

    var comp = null;
    var nextl = null;
    var compb = null;

    var contact = null;
    var gfx = null;

    this.construct = function () {
      menu = document.getElementById("menu");

      main = document.getElementById("main");
      lvl = document.getElementById("lvl");
      sett = document.getElementById("sett");
      abo = document.getElementById("abo");
      creds = document.getElementById("creds");
      fail = document.getElementById("fail");
      compl = document.getElementById("compl");

      start = document.getElementById("start");
      select = document.getElementById("select");
      settings = document.getElementById("settings");
      about = document.getElementById("about");

      support = document.getElementById("support");
      credits = document.getElementById("credits");
      filler5 = document.getElementById("filler5");
      abob = document.getElementById("abob");
      copy = document.getElementById("copy");
      filler6 = document.getElementById("filler6");

      pack = document.getElementById("pack");
      nr = document.getElementById("nr");
      edit = document.getElementById("edit");
      grid = document.getElementById("grid");
      play = document.getElementById("play");
      lvlb = document.getElementById("lvlb");

      sound = document.getElementById("sound");
      tutorial = document.getElementById("tutorial");
      limits = document.getElementById("limits");
      stats = document.getElementById("stats");
      filler0 = document.getElementById("filler0");

      stat = document.getElementById("stat");
      statsum = document.getElementById("statsum");
      statlist = document.getElementById("statlist");
      statb = document.getElementById("statb");

      debug = document.getElementById("debug");
      logo = document.getElementById("logo");
      settb = document.getElementById("settb");

      dbg = document.getElementById("dbg");
      reset = document.getElementById("reset");
      unlock = document.getElementById("unlock");
      editoron = document.getElementById("editoron");
      perfon = document.getElementById("perfon");
      connecton = document.getElementById("connecton");

      lgo = document.getElementById("lgo");
      lgob = document.getElementById("lgob");
      loading = document.getElementById("loading");
      copyright = document.getElementById("copyright");

      info = document.getElementById("info");
      credb = document.getElementById("credb");

      fai = document.getElementById("fai");
      filler3 = document.getElementById("filler3");
      filler4 = document.getElementById("filler4");
      retry = document.getElementById("retry");
      failb = document.getElementById("failb");

      comp = document.getElementById("comp");
      nextl = document.getElementById("nextl");
      compb = document.getElementById("compb");

      contact = document.getElementById("contact");
      gfx = document.getElementById("gfx");

      var difficulties = document.querySelectorAll(".difficulty select");
      for (var i = 0; i < difficulties.length; i++) {
        difficulties[i].onchange = function () {
          orbium.machine.difficulty = Number(this.value);
          for (var k = 0; k < orbium.machine.marbles.length; k++) {
            var marble = orbium.machine.marbles[k];
            marble.speed = marble.baseSpeed * orbium.machine.difficulty;
          }
          for (var j = 0; j < difficulties.length; j++) {
            difficulties[j].value = this.value;
          }
        };
      }

      var left = orbium.xpos + orbium.Marble.size;
      var top = orbium.ypos + orbium.Marble.size;
      var width = orbium.width - orbium.Marble.size * 2;
      var height = orbium.height - orbium.Marble.size * 2;
      var textShadow = Math.round(orbium.Tile.size / shadowFactor);

      menu.style.visibility = "hidden";
      menu.style.left = "" + left + "px";
      menu.style.top = "" + top + "px";
      menu.style.width = "" + width + "px";
      menu.style.height = "" + height + "px";
      menu.style.fontSize = orbium.Tile.size + "px";
      menu.style.textShadow = "0px 0px " + textShadow + "px #ffffff";

      var fontSize = Math.round(orbium.Tile.size / textFactor);

      support.style.fontSize = "" + fontSize + "px";
      credits.style.fontSize = "" + fontSize + "px";
      filler5.style.fontSize = "" + fontSize + "px";
      abob.style.fontSize = "" + fontSize + "px";
      copy.style.fontSize = "" + fontSize + "px";
      filler6.style.fontSize = "" + fontSize + "px";

      pack.style.fontSize = "" + fontSize + "px";
      nr.style.fontSize = "" + fontSize + "px";
      edit.style.fontSize = "" + fontSize + "px";
      play.style.fontSize = "" + fontSize + "px";
      lvlb.style.fontSize = "" + fontSize + "px";

      // Level select: header row, scrollable thumbnail grid, footer row
      var gridTop = Math.round(fontSize * 1.4);
      var footerHeight = Math.round(fontSize * 1.5);
      var gridHeight = Math.round(height * 0.94) - gridTop - footerHeight;
      var footerTop = gridTop + gridHeight + Math.round(fontSize * 0.3);

      grid.style.top = "" + gridTop + "px";
      grid.style.height = "" + gridHeight + "px";
      grid.style.fontSize = "" + Math.round(fontSize / 2) + "px";
      edit.style.top = "" + footerTop + "px";
      play.style.top = "" + footerTop + "px";
      lvlb.style.top = "" + footerTop + "px";
      var difficulty = document.getElementById("map-difficulty");
      difficulty.style.top = "" + footerTop + "px";
      difficulty.style.fontSize = "" + fontSize + "px";

      thumbnail = new orbium.Thumbnail();

      sound.style.fontSize = "" + fontSize + "px";
      tutorial.style.fontSize = "" + fontSize + "px";
      limits.style.fontSize = "" + fontSize + "px";
      stats.style.fontSize = "" + fontSize + "px";
      filler0.style.fontSize = "" + fontSize + "px";

      var smallFontSize = Math.round(fontSize / 2);

      statsum.style.fontSize = "" + smallFontSize + "px";
      statlist.style.fontSize = "" + smallFontSize + "px";
      statlist.style.height = "" + Math.round(orbium.Tile.size * 2.2) + "px";
      statb.style.fontSize = "" + fontSize + "px";

      debug.style.fontSize = "" + fontSize + "px";
      logo.style.fontSize = "" + fontSize + "px";
      settb.style.fontSize = "" + fontSize + "px";

      reset.style.fontSize = "" + fontSize + "px";
      unlock.style.fontSize = "" + fontSize + "px";
      editoron.style.fontSize = "" + fontSize + "px";
      perfon.style.fontSize = "" + fontSize + "px";
      connecton.style.fontSize = "" + fontSize + "px";

      info.style.fontSize = "" + fontSize + "px";
      credb.style.fontSize = "" + fontSize + "px";

      fai.style.fontSize = "" + fontSize + "px";
      filler3.style.fontSize = "" + fontSize + "px";
      filler4.style.fontSize = "" + fontSize + "px";
      retry.style.fontSize = "" + fontSize + "px";
      failb.style.fontSize = "" + fontSize + "px";

      comp.style.fontSize = "" + fontSize + "px";
      nextl.style.fontSize = "" + fontSize + "px";
      compb.style.fontSize = "" + fontSize + "px";
    };

    this.setupTouchEvents = function () {
      orbium.Util.attachListener(start, "touchstart",
                startFunc = function() {orbium.menu.start();});
      orbium.Util.attachListener(select, "touchstart", function() {orbium.menu.select();});
      orbium.Util.attachListener(settings, "touchstart", function() {orbium.menu.settings();});
      orbium.Util.attachListener(about, "touchstart", function() {orbium.menu.about();});

      orbium.Util.attachListener(pack, "touchstart", function() {orbium.menu.changePack();});
      orbium.Util.attachListener(edit, "touchstart", function() {orbium.editor.edit();});
      orbium.Util.attachListener(play, "touchstart", function() {orbium.menu.start();});
      orbium.Util.attachListener(lvlb, "touchstart", function() {orbium.menu.lvlb();});

      orbium.Util.attachListener(support, "touchstart", function() {orbium.menu.support();});
      orbium.Util.attachListener(credits, "touchstart", function() {orbium.menu.credits();});
      orbium.Util.attachListener(abob, "touchstart", function() {orbium.menu.abob();});

      orbium.Util.attachListener(sound, "touchstart", function() {orbium.menu.toggleSound();});
      orbium.Util.attachListener(tutorial, "touchstart", function() {orbium.menu.toggleTutorial();});
      orbium.Util.attachListener(limits, "touchstart", function() {orbium.menu.toggleLimits();});
      orbium.Util.attachListener(stats, "touchstart", function() {orbium.menu.stats();});
      orbium.Util.attachListener(statb, "touchstart", function() {orbium.menu.statb();});
      orbium.Util.attachListener(settb, "touchstart", function() {orbium.menu.settb();});

      orbium.Util.attachListener(debug, "touchstart", function() {orbium.menu.debug();});
      orbium.Util.attachListener(reset, "touchstart", function() {orbium.menu.reset();});
      orbium.Util.attachListener(unlock, "touchstart", function() {orbium.menu.unlock();});
      orbium.Util.attachListener(editoron, "touchstart", function() {orbium.menu.editoron();});
      orbium.Util.attachListener(perfon, "touchstart", function() {orbium.menu.perfon();});
      orbium.Util.attachListener(connecton, "touchstart", function() {orbium.menu.connecton();});

      orbium.Util.attachListener(logo, "touchstart", function() {orbium.menu.logo();});

      orbium.Util.attachListener(credb, "touchstart", function() {orbium.menu.credb();});

      orbium.Util.attachListener(retry, "touchstart", function() {orbium.menu.retry();});
      orbium.Util.attachListener(failb, "touchstart", function() {orbium.menu.failb();});

      orbium.Util.attachListener(nextl, "touchstart", function() {orbium.menu.playNext();});
      orbium.Util.attachListener(compb, "touchstart", function() {orbium.menu.compb();});

      orbium.Util.attachListener(contact, "touchstart", function() {orbium.menu.contact();});
      orbium.Util.attachListener(gfx, "touchstart", function() {orbium.menu.gfx();});

      this.updateStart();
      this.updateSound();
      this.updateTutorial();
      this.updateLimits();
    };

    this.setupMouseEvents = function () {
      orbium.Util.attachListener(start, "mousedown", startFunc = function() {orbium.menu.start();});
      orbium.Util.attachListener(select, "mousedown", function() {orbium.menu.select();});
      orbium.Util.attachListener(settings, "mousedown", function() {orbium.menu.settings();});
      orbium.Util.attachListener(about, "mousedown", function() {orbium.menu.about();});

      orbium.Util.attachListener(pack, "mousedown", function() {orbium.menu.changePack();});
      orbium.Util.attachListener(edit, "mousedown", function() {orbium.editor.edit();});
      orbium.Util.attachListener(play, "mousedown", function() {orbium.menu.start();});
      orbium.Util.attachListener(lvlb, "mousedown", function() {orbium.menu.lvlb();});

      orbium.Util.attachListener(support, "mousedown", function() {orbium.menu.support();});
      orbium.Util.attachListener(credits, "mousedown", function() {orbium.menu.credits();});
      orbium.Util.attachListener(abob, "mousedown", function() {orbium.menu.abob();});

      orbium.Util.attachListener(sound, "mousedown", function() {orbium.menu.toggleSound();});
      orbium.Util.attachListener(tutorial, "mousedown", function() {orbium.menu.toggleTutorial();});
      orbium.Util.attachListener(limits, "mousedown", function() {orbium.menu.toggleLimits();});
      orbium.Util.attachListener(stats, "mousedown", function() {orbium.menu.stats();});
      orbium.Util.attachListener(statb, "mousedown", function() {orbium.menu.statb();});
      orbium.Util.attachListener(settb, "mousedown", function() {orbium.menu.settb();});

      orbium.Util.attachListener(debug, "mousedown", function() {orbium.menu.debug();});
      orbium.Util.attachListener(reset, "mousedown", function() {orbium.menu.reset();});
      orbium.Util.attachListener(unlock, "mousedown", function() {orbium.menu.unlock();});
      orbium.Util.attachListener(editoron, "mousedown", function() {orbium.menu.editoron();});
      orbium.Util.attachListener(perfon, "mousedown", function() {orbium.menu.perfon();});
      orbium.Util.attachListener(connecton, "mousedown", function() {orbium.menu.connecton();});

      orbium.Util.attachListener(logo, "mousedown", function() {orbium.menu.logo();});

      orbium.Util.attachListener(credb, "mousedown", function() {orbium.menu.credb();});

      orbium.Util.attachListener(retry, "mousedown", function() {orbium.menu.retry();});
      orbium.Util.attachListener(failb, "mousedown", function() {orbium.menu.failb();});

      orbium.Util.attachListener(nextl, "mousedown", function() {orbium.menu.playNext();});
      orbium.Util.attachListener(compb, "mousedown", function() {orbium.menu.compb();});

      orbium.Util.attachListener(contact, "mousedown", function() {orbium.menu.contact();});
      orbium.Util.attachListener(gfx, "mousedown", function() {orbium.menu.gfx();});

      this.updateStart();
      this.updateSound();
      this.updateTutorial();
      this.updateLimits();
    };

    this.showMain = function () {
      menu.style.opacity = "0.8";
      menu.style.filter = "alpha(opacity=80)";

      menu.style.visibility = "visible";
      main.style.visibility = "visible";
    };

    this.hideMain = function () {
      if (document.activeElement && document.activeElement.tagName === "SELECT") {
        document.activeElement.blur();
      }

      menu.style.visibility = "hidden";
      main.style.visibility = "hidden";
    };

    this.showLvl = function () {
      orbium.machine.resetLevel();

      menu.style.opacity = "0.9";
      menu.style.visibility = "visible";

      if (orbium.Machine.editorMode) {
        pack.style.visibility = "visible";
        edit.style.visibility = "visible";

        // Editor levels can change, never trust cached thumbnails
        thumbnail.clear();
      } else {
        pack.style.visibility = "hidden";
        edit.style.visibility = "hidden";
      }

      this.setPackName();
      this.setLvlNr();
      this.buildGrid();

      lvl.style.visibility = "visible";
      lvl.style.top = "3%";

      this.scrollToCurrent();
    };

    this.hideLvl = function () {
      thumbnail.cancel();

      lvl.style.visibility = "hidden";
      edit.style.visibility = "hidden";
      pack.style.visibility = "hidden";
    };

    this.showCreds = function () {
      menu.style.visibility = "visible";
      creds.style.visibility = "visible";
    };

    this.hideCreds = function () {
      menu.style.visibility = "hidden";
      creds.style.visibility = "hidden";
    };

    this.showSett = function () {
      menu.style.visibility = "visible";

      sett.style.visibility = "visible";
      sett.style.top = "30%";
    };

    this.hideSett = function () {
      menu.style.visibility = "hidden";
      sett.style.visibility = "hidden";
    };

    this.showStat = function () {
      this.renderStats();

      menu.style.visibility = "visible";

      stat.style.visibility = "visible";
      stat.style.top = "8%";
    };

    this.hideStat = function () {
      menu.style.visibility = "hidden";
      stat.style.visibility = "hidden";
    };

    this.renderStats = function () {
      var summary = orbium.stats.getSummary();
      var format = orbium.Stats.formatTime;

      statsum.innerHTML =
        "TOTAL TIME: " + format(summary.totalTime) + "<br>" +
        "ATTEMPTS: " + summary.attempts +
        " &nbsp; COMPLETED: " + summary.completions +
        " &nbsp; RATE: " + Math.round(summary.completionRate * 100) + "%<br>" +
        "EXPLOSIONS: " + summary.explosions;

      if (summary.levels.length === 0) {
        statlist.innerHTML = "<p align=\"center\">NO LEVELS PLAYED YET</p>";
        return;
      }

      var html = "<table><tr><th>LEVEL</th><th>ATTEMPTS</th>" +
        "<th>COMPLETED</th><th>BEST TIME</th></tr>";

      for (var i = 0, j = summary.levels.length; i < j; i++) {
        var lvl = summary.levels[i];
        var nr = lvl.levnr + 1;

        html += "<tr><td>" + (nr < 10 ? "0" + nr : nr) + "</td>" +
          "<td>" + lvl.attempts + "</td>" +
          "<td>" + lvl.completions + "</td>" +
          "<td>" + format(lvl.bestTime) + "</td></tr>";
      }

      statlist.innerHTML = html + "</table>";
    };

    this.showAbout = function () {
      menu.style.visibility = "visible";

      abo.style.visibility = "visible";
      abo.style.top = "20%";

      support.innerHTML = "SUPPORT";
    };

    this.hideAbout = function () {
      menu.style.visibility = "hidden";
      abo.style.visibility = "hidden";
    };

    this.showDbg = function () {
      menu.style.visibility = "visible";

      dbg.style.visibility = "visible";
      dbg.style.top = "30%";
    };

    this.hideDbg = function () {
      menu.style.visibility = "hidden";
      dbg.style.visibility = "hidden";
    };

    this.showLgo = function () {
      menu.style.visibility = "visible";
      menu.style.left = "" + orbium.xpos + "px";
      menu.style.top = "" + orbium.ypos + "px";
      menu.style.width = "" + orbium.width + "px";
      menu.style.height = "" + orbium.height + "px";
      menu.style.height = "" + orbium.height + "px";
      menu.style.webkitBorderRadius = "0px";
      menu.style.mozBorderRadius = "0px";

      lgob.style.left = "" + Math.round(orbium.Tile.size * 1.6) + "px";
      lgob.style.fontSize = "" + Math.round(orbium.Tile.size * 1.1) + "px";
      lgob.style.letterSpacing = "" +
        Math.round(orbium.Tile.size / 14) + "px";

      loading.style.left = "" + Math.round(orbium.Tile.size * 1.7) + "px";
      loading.style.fontSize = "" + Math.round(orbium.Tile.size / 4) + "px";
      loading.style.letterSpacing = "" +
        Math.round(orbium.Tile.size / 3) + "px";

      copyright.style.left = "" + Math.round(orbium.Tile.size * 2.13) + "px";
      copyright.style.top = "" + Math.round(orbium.Tile.size * 3.12) + "px";
      copyright.style.fontSize = "" + Math.round(orbium.Tile.size / 9) + "px";
      copyright.style.letterSpacing = "" +
        Math.round(orbium.Tile.size / 14) + "px";

      lgo.style.visibility = "visible";
      lgo.style.top = "39%";
    };

    this.showFail = function (msg) {
      menu.style.visibility = "visible";
      fail.style.visibility = "visible";
      fail.style.top = "35%";

      this.updateFail(msg);
    };

    this.hideFail = function () {
      menu.style.visibility = "hidden";
      fail.style.visibility = "hidden";
    };

    this.showCompl = function () {
      if (orbium.machine.levnr === orbium.level.length - 1) {
        compl.style.top = "35%";
        comp.innerHTML = "CONGRATULATIONS, YOU COMPLETED ALL LEVELS!";
        nextl.innerHTML = "START";
      } else {
        // Save level progress, set the level after just completed
        orbium.machine.saveLevel(orbium.machine.levnr + 1);

        compl.style.top = "35%";
        comp.innerHTML = "LEVEL COMPLETE!";
        nextl.innerHTML = "NEXT";
      }

      menu.style.visibility = "visible";
      compl.style.visibility = "visible";
    };

    this.hideCompl = function () {
      menu.style.visibility = "hidden";
      compl.style.visibility = "hidden";
    };

    this.updateStart = function (continueGame) {
      if (orbium.has_touch_screen) {
        orbium.Util.detachListener(start, "touchstart", startFunc);
        orbium.Util.attachListener(start, "touchstart", startFunc = function() {orbium.menu.start(continueGame);});
      } else {
        orbium.Util.detachListener(start, "mousedown", startFunc);
        orbium.Util.attachListener(start, "mousedown", startFunc = function() {orbium.menu.start(continueGame);});
      }

      start.innerHTML = "START";
      resumable = false;
    };

    this.updateRestart = function () {
      if (orbium.has_touch_screen) {
        orbium.Util.detachListener(start, "touchstart", startFunc);
        orbium.Util.attachListener(start, "touchstart", startFunc = function() {orbium.menu.restart();});
      } else {
        orbium.Util.detachListener(start, "mousedown", startFunc);
        orbium.Util.attachListener(start, "mousedown", startFunc = function() {orbium.menu.restart();});
      }

      start.innerHTML = "START";
      resumable = false;
    };

    this.updateResume = function () {
      if (orbium.has_touch_screen) {
        orbium.Util.detachListener(start, "touchstart", startFunc);
        orbium.Util.attachListener(start, "touchstart", startFunc = function() {orbium.menu.resume();});
      } else {
        orbium.Util.detachListener(start, "mousedown", startFunc);
        orbium.Util.attachListener(start, "mousedown", startFunc = function() {orbium.menu.resume();});
      }

      start.innerHTML = "RESUME";
      resumable = true;
    };

    this.updateSound = function () {
      // If not set set it to false
      var soundEnabled = orbium.storage.readValue("sound");
      if (soundEnabled === null) {
        orbium.storage.writeValue("sound", false);
      }

      // Read again
      soundEnabled = orbium.storage.readValue("sound");
      soundEnabled = soundEnabled === "true";

      if (soundEnabled) {
        sound.innerHTML = "SOUND: ON";
        orbium.player.muted = false;
      } else {
        sound.innerHTML = "SOUND: OFF";
        orbium.player.muted = true;
      }
    };

    this.updateTutorial = function () {
      if (orbium.tutorial.checkDisableTutorial()) {
        tutorial.innerHTML = "TUTORIAL: N/A";

        var textShadow = Math.round(orbium.Tile.size / shadowFactor);

        tutorial.style.cursor = "default";
        tutorial.style.color = "#444444";
        tutorial.style.webkitTextStrokeColor = "#666666";
        tutorial.style.textShadow = "0px 0px " + textShadow + "px #666666";
      } else {
        // If not set set it to true
        var tutorialEnabled = orbium.storage.readValue("tutorial");
        if (tutorialEnabled === null) {
          orbium.storage.writeValue("tutorial", true);
        }

        // Read again
        tutorialEnabled = orbium.storage.readValue("tutorial");
        tutorialEnabled = tutorialEnabled === "true";

        if (tutorialEnabled) {
          tutorial.innerHTML = "TUTORIAL: ON";
        } else {
          tutorial.innerHTML = "TUTORIAL: OFF";
        }
      }
    };

    this.updateLimits = function () {
      // If not set set it to true
      var limitsEnabled = orbium.storage.readValue("limits");
      if (limitsEnabled === null) {
        orbium.storage.writeValue("limits", true);
      }

      // Read again
      limitsEnabled = orbium.storage.readValue("limits");
      limitsEnabled = limitsEnabled === "true";

      if (limitsEnabled) {
        limits.innerHTML = "TIME LIMITS: ON";
        orbium.Machine.timeLimits = true;
      } else {
        limits.innerHTML = "TIME LIMITS: OFF";
        orbium.Machine.timeLimits = false;
      }
    };

    this.updateFail = function (msg) {
      fai.innerHTML = msg;
    };

    this.setPackName = function () {
      pack.innerHTML = "LEVELS: " + orbium.packs[orbium.pack_idx].name;
    };

    // Highest level the player may select
    var reachedLevel = function () {
      var last = orbium.level.length - 1;

      if (orbium.Machine.editorMode) {
        return last;
      }

      var reached = parseInt(orbium.storage.readValue("reachedlevel"));
      if (isNaN(reached) || reached < 0) {
        reached = 0;
      }

      return Math.min(reached, last);
    };

    var pad = function (n) {
      return n < 10 ? "0" + n : "" + n;
    };

    this.setLvlNr = function () {
      nr.innerHTML = pad(orbium.machine.levnr + 1) + "/" +
        pad(reachedLevel() + 1);
    };

    this.buildGrid = function () {
      thumbnail.cancel();
      grid.innerHTML = "";

      var reached = reachedLevel();

      for (var i = 0, j = orbium.level.length; i < j; i++) {
        var card = document.createElement("div");
        var label = document.createElement("span");

        card.className = "thumb";

        if (i > reached) {
          var placeholder = document.createElement("div");
          placeholder.className = "placeholder";
          card.appendChild(placeholder);

          card.className += " locked";
          label.innerHTML = "LOCKED";
        } else {
          var preview = thumbnail.createTarget();
          card.appendChild(preview);

          label.innerHTML = pad(i + 1);

          if (i === orbium.machine.levnr) {
            card.className += " current";
          }

          thumbnail.request(i, preview);

          // Click also fires for a tap, but not when the finger scrolls
          orbium.Util.attachListener(card, "click", selectFunc(i));
        }

        card.appendChild(label);
        grid.appendChild(card);
      }
    };

    var selectFunc = function (levnr) {
      return function () {
        orbium.menu.selectLevel(levnr);
      };
    };

    this.scrollToCurrent = function () {
      var current = grid.children[orbium.machine.levnr];

      if (current !== undefined) {
        grid.scrollTop = current.offsetTop - grid.clientHeight / 2 +
          current.offsetHeight / 2;
      }
    };

    // Jump straight to a level and start playing it
    this.selectLevel = function (levnr) {
      if (levnr > reachedLevel()) {
        return;
      }

      orbium.machine.gotoLevel(levnr);
      this.start();
    };

    this.start = function (continueGame) {
      orbium.editor.selected = null;

      this.hideMain();
      this.hideLvl();
      this.hideCompl();
      orbium.editor.hideEdit();

      orbium.tutorial.reset();
      orbium.machine.startLevel(continueGame);
      orbium.sign.show();
    };

    this.restart = function () {
      orbium.editor.selected = null;

      this.hideMain();
      this.hideLvl();
      this.hideCompl();
      orbium.editor.hideEdit();

      orbium.tutorial.reset();
      orbium.machine.restartLevel();
      orbium.sign.show();
    };

    this.pause = function () {
      if (!orbium.machine.isPaused()) {
        orbium.machine.pause();
        orbium.stats.flush();

        orbium.sign.hide();
        orbium.tutorial.hide();

        if (orbium.Machine.editorMode) {
          orbium.editor.edit();
        } else {
          this.updateResume();
          this.showMain();
        }
      }
    };

    this.resume = function () {
      this.hideMain();
      orbium.machine.resume();
      orbium.sign.show();
    };

    // True when the main menu is showing RESUME for a paused game
    this.canResume = function () {
      return resumable && main.style.visibility === "visible";
    };

    // Go back from the open submenu, same as its BACK/MENU button.
    // Returns false if no submenu with a way back is open.
    this.back = function () {
      var screens = [
        [stat, this.statb],
        [creds, this.credb],
        [dbg, function () { this.hideDbg(); this.showSett(); }],
        [sett, this.settb],
        [abo, this.abob],
        [lvl, this.lvlb]
      ];

      for (var i = 0, j = screens.length; i < j; i++) {
        if (screens[i][0].style.visibility === "visible") {
          screens[i][1].call(this);
          return true;
        }
      }

      return false;
    };

    this.select = function () {
      this.hideMain();
      this.showLvl();
    };

    this.lvlb = function () {
      this.hideLvl();
      this.updateStart();
      this.showMain();
    };

    this.settings = function () {
      this.hideMain();
      this.showSett();
    };

    this.debug = function () {
      this.hideSett();
      this.showDbg();
    };

    this.logo = function () {
      this.hideSett();
      this.showLgo();
    };

    this.settb = function () {
      this.hideSett();
      this.showMain();
    };

    this.stats = function () {
      this.hideSett();
      this.showStat();
    };

    this.statb = function () {
      this.hideStat();
      this.showSett();
    };

    this.toggleSound = function () {
      var soundEnabled = orbium.storage.readValue("sound");
      soundEnabled = soundEnabled === "true";

      if (soundEnabled) {
        orbium.storage.writeValue("sound", false);
        orbium.player.muted = true;
      } else {
        orbium.storage.writeValue("sound", true);
        orbium.player.muted = false;
      }

      this.updateSound();
    };

    this.toggleTutorial = function () {
      var tutorialEnabled = orbium.storage.readValue("tutorial");
      tutorialEnabled = tutorialEnabled === "true";

      if (tutorialEnabled) {
        orbium.storage.writeValue("tutorial", false);
      } else {
        orbium.storage.writeValue("tutorial", true);
      }

      this.updateTutorial();
    };

    this.toggleLimits = function () {
      var limitsEnabled = orbium.storage.readValue("limits");
      limitsEnabled = limitsEnabled === "true";

      if (limitsEnabled) {
        orbium.storage.writeValue("limits", false);
      } else {
        orbium.storage.writeValue("limits", true);
      }

      this.updateLimits();
    };

    this.reset = function () {
      orbium.machine.levnr = -1;
      orbium.machine.nextLevel();

      orbium.storage.deleteValue("lastlevel");
      orbium.storage.deleteValue("reachedlevel");

      orbium.stats.reset();

      this.hideDbg();
      this.updateStart();
      this.showMain();
    };

    this.unlock = function () {
      orbium.storage.writeValue("reachedlevel", orbium.level.length - 1);

      this.hideDbg();
      this.updateStart();
      this.showMain();
    };

    this.editoron = function () {
      orbium.Machine.editorMode = true;
      orbium.pack_idx = 1;

      orbium.packs[orbium.pack_idx] = {
        id: orbium.Util.generateUniqeString(),
        name: "NEW",
        level: eval(
          "[[" +
          "'E00', 'E00', 'E00', 'E00', 'E00', 'E00', 'E00', 'E00'," +
          "'E00', 'E00', 'E00', 'E00', 'E00', 'E00', 'E00', 'E00'," +
          "'E00', 'E00', 'E00', 'E00', 'E00', 'E00', 'E00', 'E00'," +
          "'E00', 'E00', 'E00', 'E00', 'E00', 'E00', 'E00', 'E00'," +
          "'E00', 'E00', 'E00', 'E00', 'E00', 'E00', 'E00', 'N00'," +
          "0, 20, 10" +
          "]]"
        )
      };

      orbium.level = orbium.packs[orbium.pack_idx].level;

      orbium.machine.levnr = -1;
      orbium.machine.nextLevel();

      this.hideDbg();
      this.updateStart();
      this.showMain();
    };

    this.perfon = function () {
      orbium.perf.show();

      this.hideDbg();
      this.updateStart();
      this.showMain();
    };

    this.connecton = function () {
      orbium.client = new orbium.Client("ws://192.168.0.100:1991");

      this.hideDbg();
      this.updateStart();
      this.showMain();
    };

    this.credits = function () {
      this.hideAbout();
      this.showCreds();
    };

    this.abob = function () {
      this.hideAbout();
      this.showMain();
    };

    this.support = function () {
      window.location.href = "mailto:bnilsson@me.com";
    };

    this.about = function () {
      this.hideMain();
      this.showAbout();
    };

    this.credb = function () {
      this.hideCreds();
      this.showAbout();
    };

    this.fail = function (msg) {
      this.showFail(msg);
    };

    this.failb = function () {
      this.hideFail();
      this.updateRestart();
      this.showMain();
    };

    this.retry = function () {
      this.hideFail();

      orbium.tutorial.reset();
      orbium.machine.restartLevel();
      orbium.sign.show();
    };

    this.playNext = function () {
      var continueGame = orbium.machine.levnr < orbium.level.length - 1;
      if (!continueGame) {
        orbium.machine.levnr = -1;
      }

      orbium.machine.nextLevel();
      this.start(continueGame);
    };

    this.compb = function () {
      this.hideCompl();

      var continueGame = orbium.machine.levnr < orbium.level.length - 1;
      if (!continueGame) {
        orbium.machine.levnr = -1;
      }

      orbium.machine.nextLevel();
      this.updateStart(continueGame);
      this.showMain();
    };

    this.contact = function () {
      window.location.href = "mailto:bnilsson@me.com";
    };

    this.gfx = function () {
      window.location.href = "http://www.theairtightgarage.net";
    };

    this.changePack = function () {
      if (orbium.pack_idx < orbium.packs.length - 1) {
        orbium.pack_idx++;
      } else {
        orbium.pack_idx = 0;
      }

      orbium.level = orbium.packs[orbium.pack_idx].level;

      this.setPackName();

      // The new pack may have fewer levels than the current level number
      orbium.machine.gotoLevel(
        Math.min(Math.max(orbium.machine.levnr, 0), orbium.level.length - 1));

      this.setLvlNr();
      this.buildGrid();
      this.scrollToCurrent();
    };

    this.construct.apply(this, arguments);
  };
})(typeof window == "object" ? window.orbium = window.orbium || {} : orbium);
