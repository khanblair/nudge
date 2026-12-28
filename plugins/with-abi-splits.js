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

// Some libraries ship x86 code ready built, which the universal APK would pick up. React
// Native marks several "pick first", which beats a packaging exclude, so they are removed
// once the native libraries are merged.
tasks.matching { it.name ==~ /merge.*NativeLibs/ }.configureEach {
    doLast {
        outputs.files.each { root ->
            ["x86", "x86_64"].each { abi -> new File(root, "lib/\${abi}").deleteDir() }
        }
    }
}
`;

module.exports = (config) =>
  withAppBuildGradle(config, (mod) => {
    if (!mod.modResults.contents.includes(MARKER)) mod.modResults.contents += SPLITS;
    return mod;
  });
