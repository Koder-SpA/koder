import { spawnSync } from 'node:child_process'

/**
 * The files of a small iOS app with a unit test, as Xcode 16 and later write them: each target takes
 * every file of its folder. There is no official command that creates one.
 */
export function xcodeApp(name: string): Record<string, string> {
  const id = (number: number): string => String(number).padStart(24, '0')
  const settings = (extra: string): string =>
    `CODE_SIGN_STYLE = Automatic; GENERATE_INFOPLIST_FILE = YES; IPHONEOS_DEPLOYMENT_TARGET = 18.0; PRODUCT_NAME = "$(TARGET_NAME)"; SDKROOT = iphoneos; SWIFT_VERSION = 6.0; TARGETED_DEVICE_FAMILY = "1,2"; ${extra}`
  const configuration = (list: number, item: number, extra: string): string =>
    `${id(item)} = {isa = XCBuildConfiguration; name = Debug; buildSettings = {${extra}};};
${id(list)} = {isa = XCConfigurationList; buildConfigurations = (${id(item)}); defaultConfigurationName = Debug;};`
  const target = (first: number, targetName: string, type: string, product: number, folder: number, dependencies: string): string =>
    `${id(first)} = {isa = PBXNativeTarget; name = ${targetName}; productName = ${targetName}; productType = "com.apple.product-type.${type}"; productReference = ${id(product)}; buildConfigurationList = ${id(first + 1)}; buildPhases = (${id(first + 3)}); buildRules = (); dependencies = (${dependencies}); fileSystemSynchronizedGroups = (${id(folder)});};
${id(first + 3)} = {isa = PBXSourcesBuildPhase; buildActionMask = 2147483647; files = (); runOnlyForDeploymentPostprocessing = 0;};`
  const tests = `${name}Tests`
  const objects = `
${id(1)} = {isa = PBXProject; buildConfigurationList = ${id(2)}; compatibilityVersion = "Xcode 16.0"; developmentRegion = en; knownRegions = (en, Base); mainGroup = ${id(4)}; productRefGroup = ${id(5)}; projectDirPath = ""; projectRoot = ""; targets = (${id(20)}, ${id(30)}); attributes = {TargetAttributes = {${id(30)} = {TestTargetID = ${id(20)};};};};};
${configuration(2, 3, 'ENABLE_TESTABILITY = YES; ONLY_ACTIVE_ARCH = YES; SWIFT_OPTIMIZATION_LEVEL = "-Onone";')}
${id(4)} = {isa = PBXGroup; children = (${id(6)}, ${id(7)}, ${id(5)}); sourceTree = "<group>";};
${id(5)} = {isa = PBXGroup; name = Products; children = (${id(8)}, ${id(9)}); sourceTree = "<group>";};
${id(6)} = {isa = PBXFileSystemSynchronizedRootGroup; path = ${name}; sourceTree = "<group>";};
${id(7)} = {isa = PBXFileSystemSynchronizedRootGroup; path = ${tests}; sourceTree = "<group>";};
${id(8)} = {isa = PBXFileReference; explicitFileType = wrapper.application; includeInIndex = 0; path = ${name}.app; sourceTree = BUILT_PRODUCTS_DIR;};
${id(9)} = {isa = PBXFileReference; explicitFileType = wrapper.cfbundle; includeInIndex = 0; path = ${tests}.xctest; sourceTree = BUILT_PRODUCTS_DIR;};
${target(20, name, 'application', 8, 6, '')}
${configuration(21, 22, settings('PRODUCT_BUNDLE_IDENTIFIER = com.example.app; INFOPLIST_KEY_UILaunchScreen_Generation = YES;'))}
${target(30, tests, 'bundle.unit-test', 9, 7, id(40))}
${configuration(31, 32, settings(`PRODUCT_BUNDLE_IDENTIFIER = com.example.app.tests; BUNDLE_LOADER = "$(TEST_HOST)"; TEST_HOST = "$(BUILT_PRODUCTS_DIR)/${name}.app/${name}";`))}
${id(40)} = {isa = PBXTargetDependency; target = ${id(20)}; targetProxy = ${id(41)};};
${id(41)} = {isa = PBXContainerItemProxy; containerPortal = ${id(1)}; proxyType = 1; remoteGlobalIDString = ${id(20)}; remoteInfo = ${name};};`
  return {
    [`${name}.xcodeproj/project.pbxproj`]: `// !$*UTF8*$!\n{archiveVersion = 1; classes = {}; objectVersion = 77; objects = {${objects}\n}; rootObject = ${id(1)};}\n`,
    [`${name}/${name}App.swift`]: `import SwiftUI\n\n@main\nstruct ${name}App: App {\n    var body: some Scene {\n        WindowGroup { Text(greeting) }\n    }\n}\n\nlet greeting = "Hello"\n`,
    [`${tests}/${tests}.swift`]: `import Testing\n@testable import ${name}\n\n@MainActor @Test func greets() {\n    #expect(greeting == "Hello")\n}\n`,
  }
}

/** True with Xcode and the simulator that the commands of koder name. */
export function hasSimulator(): boolean {
  if (process.platform !== 'darwin') return false
  const { status, stdout } = spawnSync('xcrun', ['simctl', 'list', 'devices', 'available'], { encoding: 'utf8', timeout: 60_000 })
  return status === 0 && /^\s+iPhone 17 \(/m.test(stdout)
}
