"""Collect actual Gradle outputs by ABI metadata, without fabricating splits."""
import argparse
import json
import shutil
import zipfile
from pathlib import Path

ABIS = {'armeabi-v7a', 'arm64-v8a', 'universal'}

def collect(source, destination, version, variant):
    source, destination = Path(source), Path(destination)
    data = json.loads((source / 'output-metadata.json').read_text())
    expected = {}
    for element in data['elements']:
        filters = element.get('filters', [])
        abi_filters = [f['value'] for f in filters if f['filterType'] == 'ABI']
        if len(abi_filters) > 1 or len(filters) != len(abi_filters):
            raise ValueError(f'Filtros inesperados: {filters}')
        abi = abi_filters[0] if abi_filters else 'universal'
        if abi not in ABIS or abi in expected:
            raise ValueError(f'ABI inesperada ou duplicada: {abi}')
        apk = source / element['outputFile']
        if apk.suffix != '.apk' or not apk.is_file():
            raise ValueError(f'APK ausente: {apk}')
        with zipfile.ZipFile(apk) as archive:
            names = archive.namelist()
            if 'AndroidManifest.xml' not in names or 'classes.dex' not in names:
                raise ValueError(f'APK inválido: {apk}')
            native = {n.split('/')[1] for n in names if n.startswith('lib/') and n.endswith('.so') and len(n.split('/')) >= 3}
            if native and (not native <= (ABIS - {'universal'} if abi == 'universal' else {abi})):
                raise ValueError(f'Bibliotecas incompatíveis: {apk}: {native}')
            if abi == 'universal' and native and native != ABIS - {'universal'}:
                raise ValueError(f'APK universal sem as duas ABIs: {native}')
            expected[abi] = (apk, native)
    if set(expected) != ABIS:
        raise ValueError(f'Saídas Gradle incompletas: {set(expected)}; esperado: {ABIS}')
    # A pure Java/JS APK may contain no native libraries, and is ABI-neutral.
    for abi in ABIS - {'universal'}:
        if expected['universal'][1] and expected[abi][1] != {abi}:
            raise ValueError(f'APK {abi} sem bibliotecas nativas correspondentes')
    destination.mkdir(parents=True, exist_ok=True)
    for abi, (apk, native) in sorted(expected.items()):
        suffix = '-debug' if variant == 'debug' else ''
        target = destination / f'UaiCicloviagem-v{version}-{abi}{suffix}.apk'
        shutil.copyfile(apk, target)
        print(f'{target.name}: {target.stat().st_size} bytes; ABI nativa: {sorted(native) or "nenhuma (Java/JS)"}')

if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('source')
    parser.add_argument('destination')
    parser.add_argument('version')
    parser.add_argument('variant', choices=['debug', 'release'])
    args = parser.parse_args()
    collect(args.source, args.destination, args.version, args.variant)
