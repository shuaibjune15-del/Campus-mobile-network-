document.addEventListener("DOMContentLoaded", function () {
  var carriers = ["Jio 5G", "Airtel 5G", "Jio 4G", "Airtel 4G"];
  var carrierIndex = 0;

  var state = {
    bars: 2,
    location: "indoor",
    crowd: "low",
    peakRush: false,
    activeSpotId: null
  };

  var dbmDescriptions = {
    0: "-115 dBm (No Tower Signal)",
    1: "-108 dBm (Very Weak)",
    2: "-95 dBm (Moderate)",
    3: "-85 dBm (Strong)",
    4: "-75 dBm (Full Strength)"
  };

  var campusSpots = [
    {
      id: "lab",
      name: "Ground Floor Lab",
      area: "Basement / Thick Walls",
      location: "indoor",
      baseBars: 1,
      rushBars: 0
    },
    {
      id: "fet",
      name: "FET Block",
      area: "2nd Floor Indoor",
      location: "indoor",
      baseBars: 2,
      rushBars: 1
    },
    {
      id: "library",
      name: "Library Corridor",
      area: "Open Walkway / Windows",
      location: "open",
      baseBars: 3,
      rushBars: 3
    },
    {
      id: "canteen",
      name: "Canteen Courtyard",
      area: "Outdoor Seating Area",
      location: "open",
      baseBars: 4,
      rushBars: 2
    }
  ];

  var carrierBtn = document.getElementById("carrierBtn");
  var clockText = document.getElementById("clockText");
  var headerBars = document.getElementById("headerBars").querySelectorAll("span");
  var headerBarText = document.getElementById("headerBarText");
  var dbmLabel = document.getElementById("dbmLabel");
  var barSlider = document.getElementById("barSlider");
  var decBtn = document.getElementById("decBtn");
  var incBtn = document.getElementById("incBtn");
  var bigMeterBars = document.getElementById("bigMeter").querySelectorAll(".meter-bar");
  var meterCaption = document.getElementById("meterCaption");

  var locOpenBtn = document.getElementById("locOpenBtn");
  var locIndoorBtn = document.getElementById("locIndoorBtn");
  var crowdLowBtn = document.getElementById("crowdLowBtn");
  var crowdHighBtn = document.getElementById("crowdHighBtn");

  var diagnosisCard = document.getElementById("diagnosisCard");
  var diagBadge = document.getElementById("diagBadge");
  var diagHeading = document.getElementById("diagHeading");
  var diagFormula = document.getElementById("diagFormula");
  var taskGrid = document.getElementById("taskGrid");
  var tipBox = document.getElementById("tipBox");

  var rushToggleBtn = document.getElementById("rushToggleBtn");
  var rushLabel = document.getElementById("rushLabel");
  var spotGrid = document.getElementById("spotGrid");

  function evaluateSignal(bars, location, crowd) {
    var required = 2;
    var parts = ["Base 2"];
    if (location === "indoor") {
      required += 1;
      parts.push("Indoor +1");
    }
    if (crowd === "high") {
      required += 1;
      parts.push("Peak Rush +1");
    }

    var status = "good";
    if (bars === 0) {
      status = "dead";
    } else if (bars < required) {
      status = "weak";
    }

    return {
      status: status,
      required: required,
      breakdown: parts.join(" + ")
    };
  }

  function renderUI() {
    var result = evaluateSignal(state.bars, state.location, state.crowd);

    for (var i = 0; i < headerBars.length; i++) {
      if (i < state.bars) {
        headerBars[i].classList.add("active");
      } else {
        headerBars[i].classList.remove("active");
      }
    }
    headerBarText.textContent = state.bars === 1 ? "1 Bar" : state.bars + " Bars";
    clockText.textContent = state.crowd === "high" ? "12:45 PM (Peak)" : "10:15 AM";

    barSlider.value = state.bars;
    dbmLabel.textContent = dbmDescriptions[state.bars];
    meterCaption.textContent = state.bars + " of 4 Bars";

    var colorClass = "lit-green";
    if (result.status === "dead") colorClass = "lit-red";
    else if (result.status === "weak") colorClass = "lit-amber";

    for (var j = 0; j < bigMeterBars.length; j++) {
      bigMeterBars[j].className = "meter-bar";
      if (j < state.bars) {
        bigMeterBars[j].classList.add(colorClass);
      }
    }

    locOpenBtn.classList.toggle("selected", state.location === "open");
    locIndoorBtn.classList.toggle("selected", state.location === "indoor");
    crowdLowBtn.classList.toggle("selected", state.crowd === "low");
    crowdHighBtn.classList.toggle("selected", state.crowd === "high");

    diagnosisCard.className = "diagnosis-card status-" + result.status;

    var tasks = [];
    if (result.status === "dead") {
      diagBadge.textContent = "No Signal — Dead Zone";
      diagHeading.textContent = "Phone Cannot Reach Mobile Tower";
      diagFormula.textContent = "Your Signal: 0 Bars • Required: " + result.required + " Bars (" + result.breakdown + ")";
      tasks = [
        { label: "WhatsApp Messages", state: "fail", mark: "✕" },
        { label: "UPI / FamPay QR", state: "fail", mark: "✕" },
        { label: "Attendance OTP", state: "fail", mark: "✕" },
        { label: "Voice & Video Call", state: "fail", mark: "✕" }
      ];
      tipBox.innerHTML = "<strong>Student Tip:</strong> Concrete walls or basement depth blocked all signal. Step out into the open corridor or connect to campus Wi-Fi before scanning UPI or requesting OTPs.";
    } else if (result.status === "weak") {
      diagBadge.textContent = "Weak Connection — Drop Risk";
      diagHeading.textContent = "Calls May Drop & Payments May Lag";
      diagFormula.textContent = "Your Signal: " + state.bars + " Bar" + (state.bars > 1 ? "s" : "") + " • Required: " + result.required + " Bars (" + result.breakdown + ")";
      tasks = [
        { label: "WhatsApp Messages", state: "ok", mark: "✓" },
        { label: "UPI / FamPay QR", state: "warn", mark: "!" },
        { label: "Attendance OTP", state: "warn", mark: "!" },
        { label: "Voice & Video Call", state: "fail", mark: "✕" }
      ];
      tipBox.innerHTML = "<strong>Student Tip:</strong> Plain text messages will send, but UPI payments and portal OTPs may time out. Move closer to a window or open walkway for +1 signal bar.";
    } else {
      diagBadge.textContent = "Good Connection — Reliable";
      diagHeading.textContent = "All Campus Tasks Work Smoothly";
      diagFormula.textContent = "Your Signal: " + state.bars + " Bars • Required: " + result.required + " Bars (" + result.breakdown + ")";
      tasks = [
        { label: "WhatsApp Messages", state: "ok", mark: "✓" },
        { label: "UPI / FamPay QR", state: "ok", mark: "✓" },
        { label: "Attendance OTP", state: "ok", mark: "✓" },
        { label: "Voice & Video Call", state: "ok", mark: "✓" }
      ];
      tipBox.innerHTML = "<strong>Student Tip:</strong> Your signal exceeds the minimum threshold for this location and crowd level. Calls, portal uploads, and UPI scans will complete without interruption.";
    }

    taskGrid.innerHTML = tasks.map(function (t) {
      return '<div class="task-item task-' + t.state + '">' +
        '<span class="task-icon">' + t.mark + '</span>' +
        '<span>' + t.label + '</span>' +
      '</div>';
    }).join("");

    renderSpots();
  }

  function renderSpots() {
    rushToggleBtn.classList.toggle("rush-on", state.peakRush);
    rushLabel.textContent = state.peakRush
      ? "Peak Lunch Rush: ON (Heavy Crowd)"
      : "Peak Lunch Rush: OFF (Quiet Hours)";

    var crowdMode = state.peakRush ? "high" : "low";

    spotGrid.innerHTML = campusSpots.map(function (spot) {
      var spotBars = state.peakRush ? spot.rushBars : spot.baseBars;
      var evalRes = evaluateSignal(spotBars, spot.location, crowdMode);
      var pillClass = "pill-good";
      var pillText = "Good";
      if (evalRes.status === "dead") {
        pillClass = "pill-dead";
        pillText = "Dead Zone";
      } else if (evalRes.status === "weak") {
        pillClass = "pill-weak";
        pillText = "Weak";
      }

      var activeClass = state.activeSpotId === spot.id ? " active-spot" : "";

      return '<div class="spot-card' + activeClass + '" data-spot-id="' + spot.id + '">' +
        '<div class="spot-top">' +
          '<span class="spot-pill ' + pillClass + '">' + pillText + '</span>' +
          '<span style="font-size:11.5px;font-weight:700;color:#475569;">' + spotBars + '/' + evalRes.required + ' Bars</span>' +
        '</div>' +
        '<div class="spot-name">' + spot.name + '</div>' +
        '<div class="spot-type">' + spot.area + '</div>' +
        '<div class="spot-footer">' +
          '<span>Tap to test spot</span>' +
          '<span>&rarr;</span>' +
        '</div>' +
      '</div>';
    }).join("");

    var cards = spotGrid.querySelectorAll(".spot-card");
    for (var k = 0; k < cards.length; k++) {
      cards[k].addEventListener("click", function () {
        var id = this.getAttribute("data-spot-id");
        for (var m = 0; m < campusSpots.length; m++) {
          if (campusSpots[m].id === id) {
            var chosen = campusSpots[m];
            state.activeSpotId = chosen.id;
            state.bars = state.peakRush ? chosen.rushBars : chosen.baseBars;
            state.location = chosen.location;
            state.crowd = state.peakRush ? "high" : "low";
            renderUI();
            break;
          }
        }
      });
    }
  }

  carrierBtn.addEventListener("click", function () {
    carrierIndex = (carrierIndex + 1) % carriers.length;
    carrierBtn.textContent = carriers[carrierIndex] + " (Switch)";
  });

  barSlider.addEventListener("input", function () {
    state.bars = parseInt(this.value, 10);
    state.activeSpotId = null;
    renderUI();
  });

  decBtn.addEventListener("click", function () {
    if (state.bars > 0) {
      state.bars -= 1;
      state.activeSpotId = null;
      renderUI();
    }
  });

  incBtn.addEventListener("click", function () {
    if (state.bars < 4) {
      state.bars += 1;
      state.activeSpotId = null;
      renderUI();
    }
  });

  locOpenBtn.addEventListener("click", function () {
    state.location = "open";
    state.activeSpotId = null;
    renderUI();
  });

  locIndoorBtn.addEventListener("click", function () {
    state.location = "indoor";
    state.activeSpotId = null;
    renderUI();
  });

  crowdLowBtn.addEventListener("click", function () {
    state.crowd = "low";
    state.activeSpotId = null;
    renderUI();
  });

  crowdHighBtn.addEventListener("click", function () {
    state.crowd = "high";
    state.activeSpotId = null;
    renderUI();
  });

  rushToggleBtn.addEventListener("click", function () {
    state.peakRush = !state.peakRush;
    if (state.activeSpotId) {
      for (var n = 0; n < campusSpots.length; n++) {
        if (campusSpots[n].id === state.activeSpotId) {
          state.bars = state.peakRush ? campusSpots[n].rushBars : campusSpots[n].baseBars;
          state.crowd = state.peakRush ? "high" : "low";
          break;
        }
      }
    }
    renderUI();
  });

  renderUI();
});
