"""uv run --with 'mcp>=1,<2' tools/realm/studio.py build [asset]"""
import asyncio, sys, subprocess, json, os
from mcp.types import ToolAnnotations
from pathlib import Path
from mcp import ClientSession, StdioServerParameters
from mcp.client.stdio import stdio_client
from mcp.server.fastmcp import FastMCP, Image
from tempfile import TemporaryDirectory
from typing import Literal

root=Path(__file__).resolve().parents[2]
assets=('keeper-heirlooms','forest-craft','measure-post','winter-gifts','blanket-bell','waymark','trail-loot','cottage','beacon','oath','post','arlen','infirmary','font','college','iven','quill','bound','rime','belfry','lanework','measure','footway','snowhare','cast','still','spring','chimes','resin','loom','knight')
server=FastMCP('Eclipse Atelier')

# These meshes are looked up by name at runtime. Validate the entire export
# (including the street companion to trail loot) before replacing any GLB.
prop_meshes={
    'keeper-heirlooms':'CopperKettle MendedBoots BridgeBoots Bitters CitrusRibbon ScarletSpool RootSample HearthMasonry',
    'forest-craft':'Feverfew SunTokens Apothecary Pestle PitchPail PooledAmber Bobbins NoteKeys IceSong Hone Sheaf WindowHerbs',
    'measure-post':'TwelveWinters KnotFringe PracticeBindings',
    'winter-gifts':'LoafLeft LoafRight LooseEnds RainWool StarDarn Willow',
    'blanket-bell':'BlanketCup KeeperCage Tongue WovenTie',
    'waymark':'Hazel HearthToken',
    'trail-loot':'berry cfish cinder coin cooked ember essence fish gel hide iron meat pepper stone tonic wood',
    'street-loot':'basket books cans cargoTray grocery lunch parcel satchel toolbox',
}

def validate_prop(path):
    data=path.read_bytes()
    if data[:8]!=b'glTF\x02\0\0\0' or int.from_bytes(data[8:12],'little')!=len(data):
        raise ValueError(f'Incomplete GLB for {path.stem}')
    doc=json.loads(data[20:20+int.from_bytes(data[12:16],'little')])
    parts={n['name']:doc['meshes'][n['mesh']] for n in doc['nodes'] if 'mesh' in n}
    if set(parts)!=set(prop_meshes[path.stem].split()):
        raise ValueError(f'Unexpected mesh names in {path.stem}: {list(parts)}')
    for name,mesh in parts.items():
        prim,=mesh['primitives']
        if not {'POSITION','NORMAL','COLOR_0'}<=prim['attributes'].keys():
            raise ValueError(f'Missing painted surface on {name}')

@server.tool()
def render_realm(asset:str)->str:
    """Build one editable Blender scene and its GLB mesh using the project recipe."""
    if asset not in assets:
        raise ValueError('Expected '+', '.join(assets))
    target=root/'models/eclipse'/(('growth' if asset=='cast' else asset)+'.glb')
    # Keep the live game asset intact until packing and validation succeed.
    with TemporaryDirectory(dir=target.parent,prefix='.atelier-') as directory:
        staged=Path(directory)/target.name
        env=os.environ.copy()
        if asset in prop_meshes:env['REALM_PROP_STAGE']=directory
        if asset=='knight':env['REALM_KNIGHT_STAGE']=str(staged)
        result=subprocess.run(['blender','-b','--factory-startup','--python-exit-code','1','-P',
             f'tools/{asset}.py' if asset in prop_meshes else 'tools/stations.py' if asset in ('loom','chimes','still','spring') else 'tools/resin.py' if asset=='resin' else 'tools/realm/knight.py' if asset=='knight' else 'tools/realm/cast.py' if asset=='cast' else 'tools/realm/keepers.py' if asset in ('iven','quill','bound','rime','belfry','lanework','measure','footway','snowhare') else 'tools/realm/model.py','--',asset],cwd=root,env=env,capture_output=True,text=True,timeout=480)
        if result.returncode:
            raise RuntimeError((result.stdout+result.stderr)[-1200:])
        if asset in prop_meshes:
            outputs=[staged]
            if asset=='trail-loot':outputs.append(staged.with_name('street-loot.glb'))
            if asset=='keeper-heirlooms':
                subprocess.run(['node','tools/realm/pack.mjs',str(staged)],cwd=root,check=True)
            for path in outputs:validate_prop(path)
            for path in outputs:path.replace(target.parent/path.name)
        if asset=='knight':
            subprocess.run(['node','tools/realm/pack.mjs',str(staged)],cwd=root,check=True)
            staged.replace(target)
    return f'{asset}: {target.stat().st_size} bytes'

@server.tool(annotations=ToolAnnotations(readOnlyHint=True,openWorldHint=False))
def inspect_cast()->dict[str,list[dict[str,object]]]:
    """Inspect the saved adult and childhood Blender rigs for invalid weights and exposed upper scalp."""
    result=subprocess.run(['blender','-b','--factory-startup','--disable-autoexec',
        'models/eclipse/knight.blend','--python-exit-code','1','-P','tools/realm/inspect_cast.py'],
        cwd=root,capture_output=True,text=True,timeout=180)
    for line in result.stdout.splitlines():
        if not result.returncode and line.startswith('ECLIPSE_CHECK '):
            return {'actors':json.loads(line.split(' ',1)[1])}
    raise RuntimeError((result.stdout+result.stderr)[-1200:])

@server.tool(annotations=ToolAnnotations(readOnlyHint=True,openWorldHint=False))
def clay_portrait(actor:str,yaw:int=32,view:Literal['head','shoulders','boots','knees','waist','helm']='head')->Image:
    """Inspect a Blender bind-pose head, shoulders, knees, waist, Shibu's helmet or boots without textures. Use an inspect_cast actor name and angle in degrees."""
    if not actor or actor.startswith('-') or not -180<=yaw<=180:
        raise ValueError('Expected actor name and yaw from -180 to 180')
    with TemporaryDirectory(prefix='realm-clay-') as directory:
        output=Path(directory)/'portrait.png'
        result=subprocess.run(['blender','-b','--disable-autoexec','models/eclipse/knight.blend',
            '--python-exit-code','1','-P','tools/realm/portrait.py','--',actor,str(yaw),str(output),view],
            cwd=root,capture_output=True,text=True,timeout=90)
        if result.returncode:raise RuntimeError((result.stdout+result.stderr)[-1200:])
        return Image(data=output.read_bytes(),format='png')

@server.tool()
def preview_cast(view:Literal['cast','faces','forest','back','profiles','youth','nape','run','youth-run']='faces')->Image:
    """Render six heroes together using the actual WebKit materials. Requires the game on localhost port 8175."""
    with TemporaryDirectory(prefix='eclipse-') as directory:
        result=subprocess.run(['node','tools/lineup.cjs','http://127.0.0.1:8175',view,directory],
            cwd=root,capture_output=True,text=True,timeout=90)
        if result.returncode:
            raise RuntimeError((result.stdout+result.stderr)[-1200:])
        return Image(data=(Path(directory)/('eclipse-'+view+'.png')).read_bytes(),format='png')

async def build():
    env={k:os.environ[k] for k in ('NODE_PATH','PLAYWRIGHT_BROWSERS_PATH') if k in os.environ}
    params=StdioServerParameters(command=sys.executable,args=[str(Path(__file__).resolve())],env=env)
    async with stdio_client(params) as pipes, ClientSession(*pipes) as session:
        await session.initialize()
        if sys.argv[1] in ('preview','clay'):
            import base64
            view=sys.argv[2] if len(sys.argv)>2 else 'faces'
            if sys.argv[1]=='clay':
                result=await session.call_tool('clay_portrait',{'actor':sys.argv[2],'yaw':int(sys.argv[3]) if len(sys.argv)>3 else 32,'view':sys.argv[4] if len(sys.argv)>4 else 'head'})
            else:result=await session.call_tool('preview_cast',{'view':view})
            if result.isError:raise RuntimeError(result.content[0].text)
            sys.stdout.buffer.write(base64.b64decode(result.content[0].data))
            return
        if sys.argv[1]=='inspect':
            result=await session.call_tool('inspect_cast',{})
            if result.isError:raise RuntimeError(result.content[0].text)
            actors=result.structuredContent['actors']
            for actor in actors:print(json.dumps(actor))
            if any(a['invalid_vertices'] or a['misses'] or a['exposed'] for a in actors):
                raise RuntimeError('Inspect rig or scalp in Blender')
            return
        for asset in sys.argv[2:] or assets:
            result=await session.call_tool('render_realm',{'asset':asset})
            if result.isError: raise RuntimeError(result.content[0].text)
            print(result.content[0].text,flush=True)

if __name__=='__main__':
    if len(sys.argv)>1 and sys.argv[1] in ('build','inspect','preview','clay'): asyncio.run(build())
    else: server.run()
