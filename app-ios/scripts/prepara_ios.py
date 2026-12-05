# Prepara il progetto Xcode generato da Capacitor: notifiche push, entitlements, Info.plist.
import re, pathlib, plistlib
app = pathlib.Path('ios/App/App')
# 1. AppDelegate: inoltra a Capacitor il token delle notifiche
ad = app / 'AppDelegate.swift'
s = ad.read_text()
if 'capacitorDidRegisterForRemoteNotifications' not in s:
    extra = '''
    func application(_ application: UIApplication, didRegisterForRemoteNotificationsWithDeviceToken deviceToken: Data) {
        NotificationCenter.default.post(name: .capacitorDidRegisterForRemoteNotifications, object: deviceToken)
    }

    func application(_ application: UIApplication, didFailToRegisterForRemoteNotificationsWithError error: Error) {
        NotificationCenter.default.post(name: .capacitorDidFailToRegisterForRemoteNotifications, object: error)
    }
'''
    i = s.rstrip().rfind('}')
    s = s[:i] + extra + '}\n'
    ad.write_text(s)
# 2. Entitlements per le notifiche (produzione)
(app / 'App.entitlements').write_text('''<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict><key>aps-environment</key><string>production</string></dict></plist>
''')
pb = pathlib.Path('ios/App/App.xcodeproj/project.pbxproj')
t = pb.read_text()
if 'CODE_SIGN_ENTITLEMENTS' not in t:
    t = t.replace('INFOPLIST_FILE = App/Info.plist;', 'CODE_SIGN_ENTITLEMENTS = App/App.entitlements;\n\t\t\t\tINFOPLIST_FILE = App/Info.plist;')
    pb.write_text(t)
# 3. Info.plist: nome, niente crittografia non standard, solo verticale su iPhone
ip = app / 'Info.plist'
d = plistlib.loads(ip.read_bytes())
d['CFBundleDisplayName'] = 'Confronta Vacanze'
d['ITSAppUsesNonExemptEncryption'] = False
d['UISupportedInterfaceOrientations'] = ['UIInterfaceOrientationPortrait']
d['UIStatusBarStyle'] = 'UIStatusBarStyleLightContent'
ip.write_bytes(plistlib.dumps(d))
# 4. iOS minimo 15 (richiesto dalle versioni recenti di Xcode), anche per le librerie (Pods)
pb = pathlib.Path('ios/App/App.xcodeproj/project.pbxproj')
t = re.sub(r'IPHONEOS_DEPLOYMENT_TARGET = 1[0-4]\.0;', 'IPHONEOS_DEPLOYMENT_TARGET = 15.0;', pb.read_text())
pb.write_text(t)
pf = pathlib.Path('ios/App/Podfile')
if pf.exists():
    p = re.sub(r"platform :ios, '1[0-4]\.0'", "platform :ios, '15.0'", pf.read_text())
    if 'CV_TARGET_15' not in p:
        p = p.replace('post_install do |installer|', '''post_install do |installer|
  # CV_TARGET_15
  installer.pods_project.targets.each do |t|
    t.build_configurations.each { |c| c.build_settings['IPHONEOS_DEPLOYMENT_TARGET'] = '15.0' }
  end''', 1)
    pf.write_text(p)
print('Progetto iOS pronto')
