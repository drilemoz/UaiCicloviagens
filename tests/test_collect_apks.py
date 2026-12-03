import importlib.util
import json
import tempfile
import unittest
import zipfile
from pathlib import Path

spec = importlib.util.spec_from_file_location('collect_apks', Path(__file__).resolve().parents[1] / 'scripts/collect-apks.py')
module = importlib.util.module_from_spec(spec)
spec.loader.exec_module(module)

class CollectTests(unittest.TestCase):
    def fixture(self, root, native=True):
        entries = []
        for abi in sorted(module.ABIS):
            filename = f'gradle-{abi}.apk'
            with zipfile.ZipFile(root / filename, 'w') as z:
                z.writestr('AndroidManifest.xml', 'fixture')
                z.writestr('classes.dex', 'fixture')
                if native:
                    for a in (module.ABIS - {'universal'} if abi == 'universal' else {abi}):
                        z.writestr(f'lib/{a}/libtest.so', 'fixture')
            entries.append({'outputFile': filename, 'filters': [] if abi == 'universal' else [{'filterType':'ABI','value':abi}]})
        (root / 'output-metadata.json').write_text(json.dumps({'elements': entries}))
        return entries

    def test_three_outputs(self):
        for native in (True, False):
            with tempfile.TemporaryDirectory() as tmp:
                root = Path(tmp)
                self.fixture(root, native)
                module.collect(root, root/'out', '0.1.0-alpha.3', 'debug')
                self.assertEqual({p.name for p in (root/'out').iterdir()}, {f'UaiCicloviagem-v0.1.0-alpha.3-{a}-debug.apk' for a in module.ABIS})

    def test_missing_abi(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            entries = self.fixture(root)
            (root/'output-metadata.json').write_text(json.dumps({'elements': entries[:-1]}))
            with self.assertRaises(ValueError):
                module.collect(root, root/'out', '0.1.0-alpha.3', 'release')

    def test_wrong_native_abi(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            self.fixture(root)
            with zipfile.ZipFile(root/'gradle-armeabi-v7a.apk', 'a') as z:
                z.writestr('lib/arm64-v8a/libwrong.so', 'fixture')
            with self.assertRaises(ValueError):
                module.collect(root, root/'out', '0.1.0-alpha.3', 'release')

if __name__ == '__main__':
    unittest.main()
