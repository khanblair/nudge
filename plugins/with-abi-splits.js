// One build, three APKs: each ARM processor type on its own, plus one with both.
const { withAppBuildGradle } = require('expo/config-plugins');

const MARKER = '// nudge: abi splits';
const SPLITS = `
${MARKER}
android {
    splits {
        abi {
            enable true
            reset()
            include "arm64-v8a", "armeabi-v7a"
            universalApk true
        }
    }
}
`;

module.exports = (config) =>
  withAppBuildGradle(config, (mod) => {
    if (!mod.modResults.contents.includes(MARKER)) mod.modResults.contents += SPLITS;
    return mod;
  });
