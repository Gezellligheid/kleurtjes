import type { Config } from "vike/types";
import vikeVue from "vike-vue/config";
// pages/+config.js

import vikePhoton from "vike-photon/config";

export default {
  title: "Gezellig — Color Palette Generator",
  description: "Create beautiful color palettes for your designs.",
  extends: [vikeVue, vikePhoton],
} as Config;
