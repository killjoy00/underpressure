# QA only. Attach a UI-test runner to Capacitor's generated project; do not change app source.
require 'xcodeproj'
require 'fileutils'
root = 'ios/App'
project_path = "#{root}/App.xcodeproj"
project = Xcodeproj::Project.open(project_path)
app = project.targets.find { |t| t.name == 'App' } or abort 'Missing Capacitor App target'
test = project.new_target(:ui_test_bundle, 'DeepTroubleUITests', :ios, '15.0')
test.add_dependency(app)
test.build_configurations.each do |config|
  config.build_settings.merge!({
    'PRODUCT_NAME' => test.name,
    'PRODUCT_BUNDLE_IDENTIFIER' => 'com.rsm.underpressure.uitests',
    'GENERATE_INFOPLIST_FILE' => 'YES',
    'SWIFT_VERSION' => '5.0',
    'TEST_TARGET_NAME' => app.name,
    'TARGETED_DEVICE_FAMILY' => '1,2',
    'CODE_SIGNING_ALLOWED' => 'NO'
  })
end
FileUtils.mkdir_p("#{root}/DeepTroubleUITests")
FileUtils.cp('scripts/ios-runtime-qa.swift', "#{root}/DeepTroubleUITests/RuntimeTests.swift")
group = project.main_group.new_group('DeepTroubleUITests', 'DeepTroubleUITests')
test.add_file_references([group.new_file('RuntimeTests.swift')])
project.save
scheme = Xcodeproj::XCScheme.new
scheme.configure_with_targets(app, test, launch_target: true)
scheme.save_as(project_path, 'DeepTroubleRuntimeQA', true)
