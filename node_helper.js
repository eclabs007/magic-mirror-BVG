const NodeHelper = require("node_helper");
const { createClient } = require("hafas-client");
const { profile: bvgProfile } = require("hafas-client/p/bvg"); // named import

const hafas = createClient(bvgProfile, "MMBus197Dorfstr");

module.exports = NodeHelper.create({

  start: function () {
    console.log("MMBus197Dorfstr dynamic departures module started");
  },

  socketNotificationReceived: async function (notification, payload) {

    if (notification === "INIT_CONFIG") {
      this.config = payload;
    }

    if (notification === "FETCH_DEPARTURES") {
      this.fetchDepartures();
    }
  },

  async fetchDepartures() {

    const stopId = "900153503"; // Tierheim Berlin/Dorfstr.

    try {

      const response = await hafas.departures(stopId, {
        duration: 60
      });

      const departures = response.departures || [];
      const now = Date.now();

      const grouped = {};

      departures.forEach(dep => {

        if (!dep.line || dep.line.name !== "197") return;

        const realtime = dep.when
          ? new Date(dep.when).getTime()
          : new Date(dep.plannedWhen).getTime();

        const minutes = Math.round((realtime - now) / 60000);
        if (minutes < 0) return;

        const delay = dep.delay ? Math.round(dep.delay / 60) : 0;
        const destination = dep.destination?.name || dep.direction || "Unknown";

        const entry = {
          minutes,
          delay,
          cancelled: dep.cancelled || false
        };

        if (!grouped[destination]) {
          grouped[destination] = [];
        }

        grouped[destination].push(entry);

      });

      Object.keys(grouped).forEach(dest => {

        grouped[dest].sort((a, b) => a.minutes - b.minutes);

        if (grouped[dest].length > 8) {
          grouped[dest] = grouped[dest].slice(0, 8);
        }
      });

      this.sendSocketNotification("DEPARTURES_DATA", grouped);

    } catch (error) {
      console.error("HAFAS error:", error);
    }
  }

});
