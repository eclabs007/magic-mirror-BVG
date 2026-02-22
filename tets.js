import { createClient } from "hafas-client";
import { profile as bvgProfile } from "hafas-client/p/bvg/index.js";

const hafas = createClient(bvgProfile, "debug-client");

(async () => {
  try {
    const deps = await hafas.departures("900153503", {
      duration: 30
    });

    console.log(JSON.stringify(deps, null, 2));
  } catch (err) {
    console.error(err);
  }
})();
