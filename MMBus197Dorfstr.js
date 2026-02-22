Module.register("MMBus197Dorfstr", {

  defaults: {
    maxResults: 8,
    updateInterval: 30000
  },

  start: function () {
    this.departures = {};

    this.sendSocketNotification("INIT_CONFIG", this.config);
    this.sendSocketNotification("FETCH_DEPARTURES");

    setInterval(() => {
      this.sendSocketNotification("FETCH_DEPARTURES");
    }, this.config.updateInterval);
  },

  socketNotificationReceived: function (notification, payload) {
    if (notification === "DEPARTURES_DATA") {
      this.departures = payload;
      this.updateDom(300);
    }
  },

  getStyles: function () {
    return ["MMBus197Dorfstr.css"];
  },

  getDom: function () {

    const wrapper = document.createElement("div");
    wrapper.className = "busWrapper";

    const destinations = Object.keys(this.departures);

    if (!destinations.length) {
      wrapper.innerHTML = "No departures";
      return wrapper;
    }

    destinations.forEach(dest => {

      const col = document.createElement("div");
      col.className = "busCol";

      const header = document.createElement("div");
      header.className = "busHeader";
      header.innerHTML = `🚌 → ${dest}`;
      col.appendChild(header);

      this.departures[dest].forEach((bus, index) => {

        const line = document.createElement("div");

        if (bus.cancelled) {
          line.classList.add("cancelled");
          line.innerHTML = `197 • cancelled`;
          col.appendChild(line);
          return;
        }

        if (index === 0 && bus.minutes <= 3) {
          line.classList.add("urgent");
        }

        if (bus.delay >= 5) {
          line.classList.add("delayed");
        }

        if (bus.delay <= -2) {
          line.style.color = "#4fc3f7"; // early departure
        }

        const delayText =
          bus.delay > 0 ? ` ⏱ +${bus.delay}` :
          bus.delay < 0 ? ` ⏱ ${bus.delay}` :
          "";

        line.innerHTML = `197 • ${bus.minutes} min${delayText}`;
        col.appendChild(line);

      });

      wrapper.appendChild(col);

    });

    return wrapper;
  }

});
