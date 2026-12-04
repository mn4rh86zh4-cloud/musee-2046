"""Régénère les narrations de Mnémo : par socle, une courte (visites) et une complète (cartels).
Nécessite aussi Node (cartels.mjs lit les textes dans app.js). Usage : python tools/generer_voix.py, puis node tools/build.mjs

Nécessite `pip install edge-tts==7.4.2` (outil non officiel) et le réseau : le texte est envoyé
au service vocal de Microsoft. La page, elle, n'appelle aucun service.
Les voix alternent homme / femme dans l'ordre des socles du palais."""
import asyncio
import json
import re
import subprocess
from pathlib import Path

import edge_tts

ROOT = Path(__file__).resolve().parent.parent / 'musee-2046'
HOMME, FEMME = 'fr-FR-HenriNeural', 'fr-FR-DeniseNeural'
FICTION = ('C’est un souvenir imaginé : rien de cette scène n’est encore arrivé.', '-8%', '-4Hz')

# Dans l'ordre des socles. Chaque segment : (texte dit, débit, hauteur).
# La ponctuation guide le jeu ; les mots restent ceux de la transcription (vérifié plus bas).
LINES = {
    'jwst': [('Dix-huit miroirs, et pas un seul pour se recoiffer !', '+4%', '+10Hz'),
             ('Celui-ci nous renvoie la lumière… des premières galaxies.', '-14%', '-4Hz')],
    'artha': [('Ces lunettes confient au dos ce que la caméra aperçoit.', '-4%', '+6Hz'),
              ('Le corps a plus d’une manière… de lire une rue.', '-12%', '-3Hz')],
    'ocean': [('Avant de chercher une bouteille au large,', '+2%', '+4Hz'),
              ('essayons de lui donner rendez-vous… sur le fleuve !', '-4%', '+9Hz')],
    'off': [('Levez un paquet de biscuits !', '+6%', '+10Hz'),
            ('Son étiquette peut rejoindre une enquête menée à plusieurs millions de mains.', '+0%', '+3Hz')],
    'crispr': [('Une bactérie gardait ces ciseaux dans sa boîte à outils.', '+4%', '+7Hz'),
               ('Deux chercheuses ont compris le parti qu’on pouvait en tirer.', '-8%', '+0Hz')],
    'petase': [('Près d’un site de recyclage, une bactérie s’était mise à table devant des bouteilles.', '+0%', '+6Hz'),
               ('Son enzyme a ensuite été affûtée… presque par hasard !', '-6%', '+10Hz')],
    'fusion': [('Le Soleil a laissé ici un anneau de lumière.', '-10%', '+2Hz'),
               ('Les aimants lui demandent poliment de garder ses distances.', '+0%', '+8Hz'), FICTION],
    'ia': [('Écoutez cette puce au repos…', '-16%', '-5Hz'),
           ('Elle a appris le geste le plus économe du cerveau : attendre.', '-14%', '-3Hz'), FICTION],
    'vaccin': [('Dans ce souvenir, chaque ordonnance commence par une histoire singulière,', '-6%', '+0Hz'),
               ('celle d’une tumeur.', '-12%', '-4Hz'), FICTION],
    'basalte': [('Voici le souvenir le moins pressé de la collection.', '-14%', '+0Hz'),
                ('Le carbone y prend, littéralement, racine dans la pierre.', '-12%', '+3Hz'), FICTION],
    'eau': [('La gourde semblait vide…', '-10%', '-2Hz'),
            ('L’air du désert avait pourtant de quoi la remplir !', '+0%', '+9Hz'), FICTION],
    'lisa': [('Pour entendre frémir l’espace,', '-14%', '-3Hz'),
             ('écartez les oreilles… de deux millions et demi de kilomètres !', '-10%', '+6Hz'), FICTION],
}


def words(text):
    return re.findall(r'\w+', text.lower())


def check_transcripts():
    """L'audio doit dire exactement le texte affiché par app.js (guideText)."""
    app = (ROOT / 'app.js').read_text(encoding='utf-8')
    block = re.search(r'const voix = \{(.*?)\n  \};', app, re.S).group(1)
    shown = dict(re.findall(r"(\w+):'([^']*)'", block))
    assert set(shown) == set(LINES), set(shown) ^ set(LINES)
    for key, parts in LINES.items():
        expected = shown[key] + (' ' + FICTION[0] if FICTION in parts else '')
        assert words(' '.join(p[0] for p in parts)) == words(expected), f'Texte différent pour {key}'


async def segment(text, voice, rate, pitch):
    data = b''
    async for chunk in edge_tts.Communicate(text, voice, rate=rate, pitch=pitch).stream():
        if chunk['type'] == 'audio':
            data += chunk['data']
    assert len(data) > 2000, f'Audio vide : {text}'
    return data


# Écritures que la voix lirait mal.
PRONONCIATION = [('CO₂', 'C O 2'), ('Q = 10', 'Q égale 10')]
TITRE, CORPS = ('-10%', '-2Hz'), ('-3%', '+0Hz')


def cartels():
    run = subprocess.run(['node', str(Path(__file__).parent / 'cartels.mjs')], capture_output=True, check=True)
    return {p['id']: p for p in json.loads(run.stdout.decode('utf-8'))}


def details(p):
    """Les rubriques du cartel, dans l'ordre de l'écran, sans les sources."""
    future = p['futur']
    sections = [('Souvenir imaginé, une fiction située en 2046.' if future else 'Pourquoi c’est décisif.', [p['texte']])]
    if future:
        sections.append(('Ce qui reste imaginé.', [p['imagine']]))
    sections += [('Ce qui est établi en 2026.' if future else 'Les faits documentés.', p['faits']),
                 ('À garder en tête.', [p['nuance']]),
                 ('Comment les Nuitudiants peuvent le bâtir.', [p['bati']])]
    for titre, lignes in sections:
        yield (titre, *TITRE)
        text = ' '.join(l if l.rstrip().endswith(('.', '!', '?', '…')) else l + '.' for l in lignes)
        for written, spoken in PRONONCIATION:
            text = text.replace(written, spoken)
        yield (text, *CORPS)


async def main():
    check_transcripts()
    pieces = cartels()
    for index, (key, parts) in enumerate(LINES.items()):
        voice = HOMME if index % 2 == 0 else FEMME
        # Segments MP3 de même format : ils se mettent bout à bout.
        data = b''.join([await segment(text, voice, rate, pitch) for text, rate, pitch in parts])
        (ROOT / 'audio' / f'{key}.mp3').write_bytes(data)
        full = data + b''.join([await segment(text, voice, rate, pitch) for text, rate, pitch in details(pieces[key])])
        (ROOT / 'audio' / f'{key}-complet.mp3').write_bytes(full)
        print(f'{key:8} {voice:20} {len(data) // 1000} ko, complet {len(full) // 1000} ko')


asyncio.run(main())
