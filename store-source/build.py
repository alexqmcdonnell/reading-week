"""Buildable, completely static store preview and exact archive inventory."""
from pathlib import Path
import sys, os, json, shutil, zlib, re, html, hashlib
from PIL import Image
source=Path(__file__).resolve().parent
stage=source/'dist'
assets=source.parent/'site'/'store'
assert stage.name=='dist'
stage.mkdir(exist_ok=True)
for name in ('art','shots','thumbs','film'):
    (stage/name).mkdir(exist_ok=True)
    for f in sorted((assets/name).iterdir()):
        if f.name.startswith("."):continue
        assert f.suffix in ['.jpg','.png','.icns','.ico','.bin','.mp4']
        shutil.copyfile(f,stage/name/f.name)
local=stage/'text'
local.mkdir(exist_ok=True)
for name in ['index.html','page.css','display.js','bundle.mjs']:
    shutil.copy(source/'store'/name,stage/name.replace('.mjs','.js'))
for name,file in [('Attribution','attribution'),('Before submitting','checklist')]:
    shutil.copy(source/'upload'/(name+'.txt'),local/(file+'.txt'))
shutil.copy(source/'upload/Sound.txt',local/'sound.txt')
shots=[
 ('stroll','Rush hour','Cyclists pass a student on a crowded pedestrian street below the clock tower.'),
 ('signal','High ropes','A striped paper glider sails over the treetops.'),
 ('stamp','Post for you','A folded letter opens its wings in front of Jubilee Hall.'),
 ('skating','MacLeod Ice','Partners carve a path between glowing stars at an outdoor rink.'),
 ('kick','Off the beaten track','A borrowed bike clears a rooftop against the blue sky.'),
 ('portrait','Class photo','Five friends pose between the department banners and autumn trees.'),
 ('sail','Follow the wind','A small boat comes about as a sailboat crosses the bay.'),
 ('orchard','Three, par four','A gold disc just reaches the chains on the third hole.'),
 ('hearth','A little warmer','Two friends share cocoa by the rink as a classmate plays the guitar.'),
 ('wreck','Through the porthole','A diver examines a sunken boat in clear green water.'),
 ('ribbon','By a whisker','A cyclist crosses a chequered finish line in a shower of leaves.'),
 ('answer','Written in the sky','A hand-drawn constellation shines above a snow-covered lighthouse.')]
films=[
 dict(code='week',id='landing',title='A very busy week off',track='Travel Light',alt='The island stretches out ahead as a student leaps from a grassy hill.',scenes=[
 'Over bright guitar and game sounds, a student in a red toque runs downhill towards a campus on Lake Superior.',
 'A paper invitation folds into a plane in a shower of maple leaves.',
 'Two cyclists bound through the grass together. A bell rings.',
 'A pack of riders races along the lakeshore.',
 'The bike soars through the air above a low roof.',
 'A student leaps between platforms on the ropes course.',
 'A striped glider opens over the autumn canopy.',
 'In spring, a goose takes exception to a passing student.',
 'Teammates run for a pass on the football field.',
 'A gold disc makes for the basket on hole three.',
 'Wind fills a little sail as another boat passes off the bow.',
 'A diver swims alongside an old vessel underwater.',
 'A rider crosses the finish line to a burst of leaves.',
 'Above the quad, a great bronze bell swings and rings out.',
 'The student takes flight from the tower.']),
 dict(code='wish',id='fee',title='Wish you were here',track='Autumn Sunset',alt='A student flashes a peace sign with a chickadee on their shoulder.',scenes=[
 'A gentle instrumental and game sounds accompany a tiny bird perched on a student’s shoulder.',
 'Bikes slip past between crowded shops and a fox trots by.',
 'A bespectacled owl takes shape on the surface of a drink.',
 'The owl gets a close-up on a cinema screen.',
 'On a sewing table, red stitches trace a design.',
 'On the hill, a friend tries on the handmade scarf.',
 'A group poses for a class photo beneath the banners.',
 'A fox leaps headfirst into the snow.',
 'Two skaters trace a glowing line on a pond.',
 'Guitar and a crackling fire keep a winter get-together warm.',
 'A student joins stars on a chart at the observatory.',
 'Fireflies trace the same shape over the fen at dusk.',
 'Two loons meet at the water’s surface with a chick.',
 'Moonlight, the aurora and the constellation over a lighthouse.',
 'A rider on a giant loon sails above the sparkling island at night.'])]
def txt(name,body):(local/(name+'.txt')).write_text(body.strip()+'\n',encoding='utf8')
body=(stage/'index.html').read_text()
short=html.unescape(re.search('<p id="short">([^<]+)</p>',body)[1])
assert len(short)<301
plain='\n\n'.join(html.unescape(t) for t in re.findall('<(?:p|h3)>([^<]+)</(?:p|h3)>',body.split('<div id="about">')[1].split('<div id="requirements">')[0]))
txt('listing',f"""READING WEEK
Store page copy

SHORT DESCRIPTION

{short}


ABOUT THIS GAME

{plain}


TRAILER MUSIC

Music by Jason Shaw (Audionautix), CC BY 4.0. Excerpts mixed for the trailers.


SUGGESTED METADATA

Genre – Adventure, Indie
Tags – Exploration, Open World, Third Person, Cozy, Cycling, Singleplayer, Character Customization, Minigames, Nature
Language – English interface and on-screen dialogue
Perspective – Third person
Players – Single-player
Setting – Fictional university island on Lake Superior, Ontario
Current version – Browser game with local saving
Feature claims for a Steam build depend on platform validation.


GALLERY SEQUENCE AND IMAGE DESCRIPTIONS

"""+'\n\n'.join('%02d  %s\n%s'%(i,title,alt) for i,(_,title,alt) in enumerate(shots,1)))
txt('transcripts','READING WEEK\nGameplay trailers  •  Descriptive transcripts\n\n'+'\n\n'.join(t['title']+'\nMusic by Audionautix.com  •  '+t['track']+' by Jason Shaw (CC BY 4.0)\n'+'\n'.join('0:%02d  %s'%(2*i,row) for i,row in enumerate(t['scenes'])) for t in films)+'\n\nSee Attribution.txt for source links and licence terms.')
def cue(line):return re.sub(r'\s+',' ',line.strip())
def safe(name):
    name.encode('ascii')
    assert re.fullmatch(r"[A-Za-z0-9 ,.()/_-]+",name)
    return name
records=[]
def file(src,name,group,title,desc='',key=None,thumb=None,dims=None,check=None):
    data=b''.join((stage/p).read_bytes() for p in ([src] if type(src)==str else src))
    if check:assert hashlib.sha256(data).hexdigest()==check
    if dims:
        with Image.open(stage/src) as im:
            assert im.size==dims,(src,im.size)
            im.verify()
        if not desc:desc='%d × %d  ·  %s'%(*dims,src.split('.')[-1].upper())
    rec=dict(src=src,name=safe(name),size=len(data),crc32=zlib.crc32(data),group=group,title=title,desc=desc)
    if key:rec['key']=key
    if thumb:rec['thumb']=thumb
    records.append(rec)
for t,hash0 in zip(films,['7f760a7ef804e463653cc9636ac8095d1c6523951a13c71204471dbfd6fb343c','8e48146776fff8cb29718eb30040ad62788e392e1d2ac4b71a9305e7d99165cd']):
    title=t['title']
    file(['film/'+t['code']+'-'+v+'.bin' for v in 'ab'],'Trailers/'+title+'.mp4','movie',title,key=t['id'],check=hash0)
    file('film/'+t['id']+'.jpg','Trailers/'+title+' - Poster.jpg','poster',title+' · Poster',key=t['id'],dims=(1920,1080))
for key,folder,title,w,h in [
 ('header','Store','Header capsule',920,430),('small','Store','Small capsule',462,174),
 ('main','Store','Main capsule',1232,706),('vertical','Store','Vertical capsule',748,896),
 ('background','Store','Page background',1438,810),('header','Library','Library header',920,430),
 ('library','Library','Library capsule',600,900),('hero','Library','Library hero',3840,1240),
 ('library_logo','Library','Library logo',1188,720)]:
    ext='.png' if key=='library_logo' else '.jpg'
    file('art/'+key+ext,folder+'/'+title+ext,'art',title,dims=(w,h),thumb='thumbs/hero.jpg' if key=='hero' else None)
for name,title,desc,use in [
 ('app_icon.jpg','Community and app','184 × 184  ·  JPG',None),
 ('app_icon_256.png','Site icon','256 × 256  ·  PNG',None),
 ('shortcut_256.png','Shortcut','256 × 256  ·  PNG',None),
 ('shortcut_512.png','Shortcut, large','512 × 512  ·  PNG',None),
 ('shortcut.ico','Windows shortcut','8 sizes  ·  ICO','art/shortcut_256.png'),
 ('mac_icon.icns','Mac icon','11 variants  ·  ICNS','art/shortcut_256.png')]:
    file('art/'+name,'Icons/'+name,'icon',title,desc,thumb=use)
for i,(key,title,alt) in enumerate(shots,1):
    file('shots/'+key+'.jpg','Screenshots/%02d - %s.jpg'%(i,key),'shot',title,key=key,thumb='thumbs/'+key+'.jpg',dims=(1920,1080))
for code,title in [('listing','Store copy'),('transcripts','Descriptive transcripts'),('attribution','Attribution'),('sound','In-game sound credits'),('checklist','Before submitting')]:
    file('text/'+code+'.txt',title+'.txt','copy',title,'Plain text')
assert len(set(r['name'].lower() for r in records))==len(records)
manifest=dict(files=records,films=films,shots=[dict(id=i,title=t,alt=a) for i,t,a in shots])
(stage/'inventory.js').write_text('export const inventory='+json.dumps(manifest,ensure_ascii=False),encoding='utf8')
print('Press kit',len(records),'items totaling',sum(f['size'] for f in records),'bytes')
print('Website',len(list(stage.rglob('*'))),sum(f.stat().st_size for f in stage.rglob('*') if f.is_file()),'bytes')

